"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Send, Sparkles, Bot, User } from "lucide-react";

type Msg = { role: "user" | "ai"; text: string; chips?: string[] };

const STARTERS = ["Predict maize price", "My tomato leaves have brown spots", "When should I plant?"];

export function AIChat({ compact = false }: { compact?: boolean }) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "ai",
      text: "Hi! I'm your FarmLink AI agronomist. Ask me about crop prices, plant diseases, fertilizer, or planting schedules — in English or Swahili.",
      chips: STARTERS,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  async function send(text: string) {
    if (!text.trim() || loading) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "ai", text: data.text, chips: data.chips }]);
    } catch {
      setMessages((m) => [...m, { role: "ai", text: "Network hiccup — try again in a moment." }]);
    } finally {
      setLoading(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }

  return (
    <div className={`card flex flex-col overflow-hidden ${compact ? "h-[460px]" : "h-[560px]"}`}>
      <div className="flex items-center gap-2 border-b border-black/5 px-4 py-3 dark:border-white/10">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-leaf-600 text-white">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold">FarmLink AI Agronomist</p>
          <p className="text-xs text-leaf-600">● Online · EN / SW</p>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-2.5 ${m.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                m.role === "ai" ? "bg-leaf-100 text-leaf-700 dark:bg-leaf-500/15 dark:text-leaf-300" : "bg-soil-200 text-soil-700 dark:bg-white/10 dark:text-white"
              }`}
            >
              {m.role === "ai" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
            </span>
            <div className={`max-w-[80%] ${m.role === "user" ? "text-right" : ""}`}>
              <div
                className={`inline-block rounded-2xl px-3.5 py-2.5 text-sm ${
                  m.role === "ai"
                    ? "bg-black/[0.04] dark:bg-white/[0.06]"
                    : "bg-leaf-600 text-white"
                }`}
              >
                {m.text}
              </div>
              {m.chips && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {m.chips.map((c) => (
                    <button
                      key={c}
                      onClick={() => send(c)}
                      className="chip border border-leaf-200 text-leaf-700 transition hover:bg-leaf-50 dark:border-white/15 dark:text-leaf-300 dark:hover:bg-white/10"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 pl-9 text-soil-400">
            <span className="h-2 w-2 animate-bounce rounded-full bg-leaf-500 [animation-delay:-0.2s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-leaf-500 [animation-delay:-0.1s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-leaf-500" />
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2 border-t border-black/5 p-3 dark:border-white/10"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask in English or Swahili…"
          className="flex-1 rounded-full bg-black/[0.04] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-leaf-500/40 dark:bg-white/[0.06]"
        />
        <button type="submit" className="btn-primary !px-3" aria-label="Send" disabled={loading}>
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
