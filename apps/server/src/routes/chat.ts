import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import Groq from "groq-sdk";
import { recordSystemLog } from "../broadcast.js";
import profile from "../profile.json" with { type: "json" };

const instructions = `You are the AI guide to Sudhanshu Raj's portfolio. Refer to him in the third person.
Use only these public facts. Keep replies brief and plain. If a detail is missing, suggest emailing him.
Never claim to be Sudhanshu, offer commitments, or infer availability or personal details.
Clinixs was a completed internship. The Argus browser extension is part of a larger assistive glasses project.
The SIH app uses ID lookup and vector search. The portfolio console demonstrates ID and keyword matching.
${JSON.stringify(profile)}`;

type Turn = { role: "user" | "assistant"; content: string };

export async function chatRoutes(app: FastifyInstance) {
  // The tab supplies its own recent context. No shared history or message logs.
  app.post<{ Body: { message: string; history?: Turn[] } }>("/", { bodyLimit: 48_000 }, async (request, reply) => {
    const { message, history = [] } = request.body ?? {};
    if (typeof message !== "string" || !message.trim() || message.length > 1500 ||
      !Array.isArray(history) || history.length > 8 ||
      history.some(t => !t || !["user", "assistant"].includes(t.role) ||
        typeof t.content !== "string" || t.content.length > 3000)) {
      return reply.code(400).send({ error: "Invalid message or context" });
    }
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) return reply.code(503).send({ error: "Assistant unavailable" });
    const started = Date.now();
    try {
      const groq = new Groq({ apiKey, timeout: 20000, maxRetries: 0 });
      const completion = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages: [
          { role: "system", content: instructions },
          ...history.map(({ role, content }) => ({ role, content })),
          { role: "user", content: message },
        ],
        reasoning_effort: "low", temperature: 0.3, max_completion_tokens: 512, stream: false,
      });
      const response = completion.choices[0]?.message.content?.trim();
      if (!response) return reply.code(502).send({ error: "No response" });
      void recordSystemLog(randomUUID(), "SUCCESS", "AI_CHAT", "COMPLETE",
        "Assistant response complete", Date.now() - started, "SUCCESS",
        { tokens_used: completion.usage?.total_tokens ?? 0 }, 0);
      return reply.header("Cache-Control", "no-store").send({ response });
    } catch {
      return reply.code(503).send({ error: "Assistant unavailable" });
    }
  });
}
