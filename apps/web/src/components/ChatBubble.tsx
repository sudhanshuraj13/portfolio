"use client";

import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";
import profile from "@/profile";
import { profileAnswer, relevantFacts, suggestions } from "./profileAnswers";
import { useChatStore } from "@/store/useChatStore";

export function ChatBubble() {
  const { messages, isOpen, isLoading, toggle, addMessage, setLoading } =
    useChatStore();
  const [input, setInput] = useState("");
  const [slow, setSlow] = useState(false);
  const sessionId = useRef("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setSlow(true), 4500);
    return () => clearTimeout(timer);
  }, [isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    addMessage({ role: "user", content: userMessage });
    const answer = profileAnswer(userMessage);
    if (answer) {
      addMessage({ role: "assistant", content: answer, source: "profile" });
      return;
    }

    setSlow(false);
    setLoading(true);
    const history = messages.filter((msg, i) =>
      msg.source !== "unavailable" && messages[i + 1]?.source !== "unavailable"
    ).slice(-8).map(({ role, content }) => ({ role, content }));
    const facts = relevantFacts(userMessage, history.at(-1)?.content);
    const grounded = "Current portfolio facts:\n" + facts + "\nQuestion: " + userMessage;
    const message = facts && grounded.length <= 1500 ? grounded : userMessage;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      // Older Fastify releases use a shared default session when this is omitted.
      sessionId.current ||= crypto.randomUUID();
      const res = await fetch("/api/chat", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history, sessionId: sessionId.current }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (typeof data.response !== "string" || !data.response.trim()) throw new Error();
      addMessage({ role: "assistant", content: data.response.trim() });
    } catch {
      addMessage({
        role: "assistant",
        source: "unavailable",
        content: (controller.signal.aborted ? "The AI reply timed out." : "AI replies are temporarily unavailable.") +
          "\n" + (facts || "You can also reach Sudhanshu at " + profile.email + "."),
      });
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  return (
    <>
      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 sm:right-6 w-[24rem] max-w-[calc(100vw-2rem)] h-[28rem] max-h-[calc(100vh-6rem)] bg-surface border border-border rounded-lg shadow-2xl shadow-black/50 flex flex-col z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface-alt">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-terminal-green shadow-[0_0_6px_rgba(34,197,94,0.5)]" />
              <span className="text-xs font-semibold text-primary">
                Sudhanshu Raj
              </span>
              <span className="text-xs font-mono text-dim">
                AI
              </span>
            </div>
            <button
              aria-label="Close assistant" onClick={toggle}
              className="text-dim hover:text-primary transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          {/* Messages */}
          <div
            aria-live="polite" ref={scrollRef}
            className="flex-1 overflow-y-auto p-3 space-y-3"
          >
            {messages.length === 0 && (
              <div className="text-center py-8 space-y-2">
                <div className="text-2xl">👨‍💻</div>
                <p className="text-sm text-muted">
                  Quick answers come from Sudhanshu’s profile. Other questions use Groq AI. Please leave out private details.
                </p>
                <div className="flex flex-wrap gap-1.5 justify-center pt-2">
                  {suggestions.map((q) => (
                    <button
                      key={q}
                      onClick={() => {
                        setInput(q);
                      }}
                      className="text-xs font-mono px-2 py-1 border border-border rounded text-muted hover:text-terminal-green hover:border-terminal-green/30 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line break-words px-3 py-2 rounded-lg text-sm leading-relaxed ${msg.role === "user"
                      ? "bg-terminal-green/15 text-terminal-green border border-terminal-green/20"
                      : "bg-surface-alt text-primary border border-border"
                    }`}
                >
                  {msg.source === "profile" && <span className="block text-xs text-terminal-green">From the portfolio</span>}
                  {msg.content}
                  {msg.source === "unavailable" && i === messages.length - 1 &&
                    <button type="button" className="block mt-2 text-terminal-green underline"
                      onClick={() => setInput(messages[i - 1].content)}>Edit and retry</button>}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div role="status" className="flex items-center gap-2 bg-surface-alt border border-border px-3 py-2 rounded-lg text-xs">
                  <Loader2 size={14} className="animate-spin text-amber" />
                  {slow ? "Still waiting for the AI response…" : "Preparing a reply…"}
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-border p-2 flex gap-2"
          >
            <input
              aria-label="Question" maxLength={1500} value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a project…"
              disabled={isLoading}
              className="min-w-0 flex-1 bg-base border border-border rounded px-3 py-1.5 text-xs text-primary placeholder-dim font-mono focus:outline-none focus:border-terminal-green/50 transition-colors disabled:opacity-50"
            />
            <button
              type="submit" aria-label="Send question"
              disabled={isLoading || !input.trim()}
              className="px-3 py-1.5 bg-terminal-green/15 border border-terminal-green/30 rounded text-terminal-green hover:bg-terminal-green/25 transition-colors disabled:opacity-30"
            >
              <Send size={12} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Bubble */}
      <button
        aria-label={isOpen ? "Hide chat" : "Ask about my work"}
        aria-expanded={isOpen}
        onClick={toggle}
        className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 bg-surface border border-terminal-green/30 rounded-full shadow-lg shadow-black/30 hover:border-terminal-green/60 hover:shadow-terminal-green/10 transition-all group"
      >
        {/* Pulse ring */}
        {!isOpen && (
          <span className="absolute inset-0 rounded-full border border-terminal-green/40 pulse-ring" />
        )}

        <MessageCircle
          size={19}
          className="text-terminal-green group-hover:scale-110 transition-transform"
        />
        <span className="text-xs font-mono text-muted group-hover:text-primary max-[1510px]:sr-only transition-colors">
          {isOpen ? "Close" : "Ask about my work"}
        </span>
      </button>
    </>
  );
}
