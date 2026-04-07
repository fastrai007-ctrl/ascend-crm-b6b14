"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, Send, User, Zap } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const QUICK_PROMPTS = [
  "Show active clients",
  "What campaigns are scheduled?",
  "Show new leads",
  "List active flows",
];

function getSessionId(): string {
  if (typeof window === "undefined") return "ssr";
  let id = localStorage.getItem("as-agent-session");
  if (!id) {
    id = `as-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem("as-agent-session", id);
  }
  return id;
}

function TypingIndicator() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 0" }}>
      <div style={{
        width: 30, height: 30, borderRadius: "50%",
        background: "rgba(18,110,222,0.12)",
        border: "1px solid rgba(18,110,222,0.2)",
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
      }}>
        <Bot size={14} color="var(--accent)" />
      </div>
      <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{
            width: 7, height: 7, borderRadius: "50%",
            background: "var(--accent)",
            animation: "bounce 1.2s ease-in-out infinite",
            animationDelay: `${i * 0.2}s`,
            opacity: 0.7,
          }} />
        ))}
      </div>
      <style>{`@keyframes bounce { 0%, 80%, 100% { transform: translateY(0); opacity: 0.5; } 40% { transform: translateY(-6px); opacity: 1; } }`}</style>
    </div>
  );
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flexDirection: isUser ? "row-reverse" : "row", marginBottom: 16 }}>
      <div style={{
        width: 30, height: 30, borderRadius: "50%", flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: isUser ? "rgba(18,110,222,0.2)" : "rgba(18,110,222,0.12)",
        border: `1px solid rgba(18,110,222,${isUser ? "0.3" : "0.2"})`,
      }}>
        {isUser ? <User size={14} color="var(--accent)" /> : <Bot size={14} color="var(--accent)" />}
      </div>
      <div style={{
        maxWidth: "75%", padding: "10px 14px",
        borderRadius: isUser ? "14px 4px 14px 14px" : "4px 14px 14px 14px",
        background: isUser ? "rgba(18,110,222,0.12)" : "rgba(17,21,48,0.9)",
        border: `1px solid ${isUser ? "rgba(18,110,222,0.2)" : "rgba(18,110,222,0.07)"}`,
        fontSize: 14, lineHeight: 1.6, color: "var(--text-primary)",
        whiteSpace: "pre-wrap", wordBreak: "break-word",
      }}>
        {msg.content}
      </div>
    </div>
  );
}

export function ScaleFlowAgentChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hey! I'm your Ascend Marketing assistant. I have full access to your clients, campaigns, flows, and leads. What do you need?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;
    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const sessionId = getSessionId();
      const res = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, sessionId }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply ?? data.error ?? "Something went wrong." }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Connection error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fade-up" style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 130px)" }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(18,110,222,0.12)", border: "1px solid rgba(18,110,222,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Bot size={18} color="var(--accent)" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>Ascend Agent</h1>
            <p style={{ margin: 0, fontSize: 12, color: "var(--text-secondary)" }}>AI assistant · Groq llama-3.3-70b · Live DB access</p>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {QUICK_PROMPTS.map((p) => (
          <button key={p} onClick={() => sendMessage(p)} disabled={loading} style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "6px 12px", borderRadius: 100,
            background: "rgba(18,110,222,0.06)", border: "1px solid rgba(18,110,222,0.14)",
            color: "rgba(18,110,222,0.8)", fontSize: 12, fontWeight: 500,
            cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.5 : 1,
          }}>
            <Zap size={11} /> {p}
          </button>
        ))}
      </div>

      <div className="card" style={{ flex: 1, overflowY: "auto", padding: "16px 18px", display: "flex", flexDirection: "column", marginBottom: 12 }}>
        {messages.map((msg, i) => <MessageBubble key={i} msg={msg} />)}
        {loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} style={{ display: "flex", gap: 10 }}>
        <input
          className="input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about clients, campaigns, flows, leads…"
          disabled={loading}
          style={{ flex: 1, fontSize: 14, padding: "12px 16px" }}
        />
        <button type="submit" disabled={loading || !input.trim()} className="btn-primary" style={{ padding: "0 18px", borderRadius: 12, flexShrink: 0 }}>
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
