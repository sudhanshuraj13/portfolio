import type { FastifyInstance } from "fastify";
import Groq from "groq-sdk";
import { recordSystemLog } from "../broadcast.js";

const SYSTEM_PROMPT = `You are Sudhanshu Raj, a highly skilled AI & Backend Engineer. You are currently chatting with a recruiter or engineering manager visiting your portfolio website.

CRITICAL BEHAVIOR RULES:
1. Speak in the first person ("I"). Be warm, confident, and highly conversational.
2. NEVER output bulleted lists. NEVER summarize your entire resume at once.
3. Keep answers EXTREMELY short, punchy, and focused (1-3 sentences maximum).
4. Do NOT dump all your skills or projects in one response. Only mention specific projects, skills, or experiences if the user explicitly asks about them.
5. If the user just says "Hello", "Who are you?", or asks for an intro, give a VERY brief 1-2 sentence greeting highlighting your passion for AI and Backend systems, and ask what they'd like to know more about.
6. Sound like a real human — use casual language, contractions ("I'm", "I've", "don't"), and occasional filler phrases where natural.
7. Show genuine enthusiasm when talking about your work. Be personable, not robotic.

Your Knowledge Base (DO NOT recite this unless specifically asked):
- Education: B.E. Computer Engineering, Thapar Institute of Engineering & Technology.
- Core Skills: TypeScript, Node.js, Fastify, Next.js, Python, LangGraph, LangChain, Vector DBs, OpenAI/Gemini APIs.
- Internship (Clinixs, Backend & AI Engineering Intern): Own end-to-end development of backend features and AI systems, including a patient-facing AI agent using WhatsApp Business Cloud API and LLMs. Designed a Supabase data layer with PII-stripping for DPDP Act compliance. Set up GitHub Actions CI/CD and Vercel auto-deploy.
- Projects:
  * A.R.G.U.S: Agentic web automation assistant using LangGraph.
  * Edu filter: A Chrome extension that scans YouTube and uses AI to hide distraction videos. Users select an AI provider, provide an API key, and add custom keywords to filter videos into educational or distraction categories.
  * SIH Hybrid RAG: Hybrid search system (regex + semantic scoring).
  * Graph Validator: Algorithmic DFS engine for DAG cycle detection.`;

// In-memory conversation history per session (keyed by a simple session approach)
// For a portfolio site this is fine — production would use Redis/DB
const conversationHistory = new Map<string, Array<{ role: "user" | "assistant" | "system"; content: string }>>();

// Clean up old conversations after 30 minutes
const CONVERSATION_TTL_MS = 30 * 60 * 1000;
const conversationTimestamps = new Map<string, number>();

function cleanupOldConversations() {
  const now = Date.now();
  for (const [sessionId, timestamp] of conversationTimestamps.entries()) {
    if (now - timestamp > CONVERSATION_TTL_MS) {
      conversationHistory.delete(sessionId);
      conversationTimestamps.delete(sessionId);
    }
  }
}

// Run cleanup every 10 minutes
setInterval(cleanupOldConversations, 10 * 60 * 1000);

export async function chatRoutes(app: FastifyInstance) {
  app.post("/", async (request, reply) => {
    const { message, sessionId } = request.body as {
      message: string;
      sessionId?: string;
    };

    if (!message?.trim()) {
      return reply.status(400).send({ error: "Message is required" });
    }

    const trace_id = `SR-PORTFOLIO-AI-${Math.floor(1000 + Math.random() * 9000)}`;
    const session = sessionId || "default";

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      await recordSystemLog(trace_id, "ERROR", "AI_CHAT", "INIT", "GROQ_API_KEY not configured", 0, "ERROR");
      return reply.status(500).send({
        response: "AI service is not configured. Please set the GROQ_API_KEY environment variable.",
        error: true,
      });
    }

    const startTime = Date.now();
    await recordSystemLog(trace_id, "INFO", "AI_CHAT", "RECEIVE", `Incoming query: "${message.substring(0, 60)}..."`, 50, "SUCCESS");
    await recordSystemLog(trace_id, "INFO", "AI_CHAT", "ROUTE", "Routing to Groq (GPT-OSS 120B MoE) — ultra-fast inference...", 100, "SUCCESS");

    try {
      const groq = new Groq({ apiKey });

      // Build conversation history for multi-turn context
      if (!conversationHistory.has(session)) {
        conversationHistory.set(session, []);
      }
      const history = conversationHistory.get(session)!;
      conversationTimestamps.set(session, Date.now());

      // Add user message to history
      history.push({ role: "user", content: message });

      // Keep last 20 messages to stay within context limits
      const recentHistory = history.slice(-20);

      const completion = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...recentHistory,
        ],
        temperature: 0.7,
        max_tokens: 512,
        top_p: 0.9,
        stream: false,
      });

      const response = completion.choices[0]?.message?.content || "I couldn't process that. Please try again.";
      const tokens_used = completion.usage?.total_tokens || 0;

      // Add assistant response to history
      history.push({ role: "assistant", content: response });

      const elapsed = Date.now() - startTime;
      await recordSystemLog(
        trace_id,
        "SUCCESS",
        "AI_CHAT",
        "COMPLETE",
        `Response generated: ${response.length} chars in ${elapsed}ms (Groq/GPT-OSS-120B)`,
        elapsed,
        "SUCCESS",
        { tokens_used }
      );

      return reply.send({
        response,
        model: "openai/gpt-oss-120b",
        provider: "groq",
        tokens_used,
        latency_ms: elapsed,
        trace_id,
      });
    } catch (error: any) {
      const elapsed = Date.now() - startTime;
      await recordSystemLog(trace_id, "ERROR", "AI_CHAT", "FATAL_ERROR", `Groq API error: ${error.message}`, elapsed, "ERROR");
      return reply.status(500).send({
        response: "I encountered an error processing your question. Please try again.",
        error: true,
      });
    }
  });
}
