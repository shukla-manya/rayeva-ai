"use client";

import { useState, useRef, useEffect } from "react";
import { WhatsAppSVG } from "@/components/svg/WhatsAppSVG";

type Message = { role: "user" | "assistant"; text: string; escalated?: boolean };

export function SupportSection() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text }]);
    setLoading(true);
    try {
      const res = await fetch("/api/support/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, conversationId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      if (data.conversationId) setConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.reply, escalated: data.escalated },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="support" className="py-20 px-6 scroll-mt-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-start gap-4 mb-12">
          <div className="rounded-2xl bg-forest-500/10 p-3.5 text-forest-600 transition-all duration-300 hover:scale-105 hover:bg-forest-500/15 shadow-soft">
            <WhatsAppSVG className="w-10 h-10 svg-hover" />
          </div>
          <div>
            <p className="section-label mb-1">Module 4</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-forest-800 tracking-tight">
              AI WhatsApp Support Bot
            </h2>
            <p className="text-sage-600 text-sm mt-1.5 leading-relaxed">
              Order status from DB, return policy, escalation for refunds/complaints. All conversations logged.
            </p>
          </div>
        </div>

        <div className="max-w-xl mx-auto rounded-2xl border border-earth-200/60 bg-white/80 backdrop-blur-sm shadow-card overflow-hidden">
          <div className="bg-forest-500/10 px-4 py-3 border-b border-earth-200/60">
            <p className="font-medium text-forest-800">Support chat</p>
            <p className="text-xs text-sage-600">Try: &quot;Where is my order ORD-1001?&quot; · &quot;Return policy?&quot; · &quot;I want a refund&quot;</p>
          </div>
          <div className="h-80 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <p className="text-sage-500 text-sm text-center py-4">Send a message to start. Order status uses real DB data.</p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                    m.role === "user"
                      ? "bg-forest-500 text-white"
                      : m.escalated
                        ? "bg-amber-100 text-amber-900 border border-amber-200"
                        : "bg-earth-100 text-sage-800"
                  }`}
                >
                  {m.text}
                  {m.escalated && <span className="block text-xs mt-1 font-medium">Escalated</span>}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-earth-100 rounded-xl px-3 py-2 text-sm text-sage-600">Thinking…</div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); send(); }}
            className="p-4 border-t border-earth-200/60 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message…"
              className="input-elegant flex-1"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()} className="btn-primary py-2 px-4">
              Send
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
