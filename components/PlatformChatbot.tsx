"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, MessageCircle, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { apiRequest } from "@/components/shared/apiClient";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm Liviq Assistant. Ask me anything about Liviq Business — finding businesses, claiming a listing, verification, booking appointments, categories, or your account.",
};

const QUICK_PROMPTS = [
  "How do I claim my business?",
  "How does verification work?",
  "What categories are available?",
  "How do I book an appointment?",
];

export function PlatformChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, sending]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setSending(true);

    try {
      const res = await apiRequest<{ data: { reply: string } }>("/shared/chatbot", {
        method: "POST",
        body: JSON.stringify({
          module: "business",
          message: trimmed,
          history: nextHistory
            .filter((m) => m.id !== "welcome")
            .slice(-10)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: res.data?.reply || "Sorry, I couldn't process that right now.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "I'm having trouble connecting right now. Please try again in a moment or visit /contact.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const renderContentWithLinks = (content: string) => {
    const parts = content.split(/(\/(?:businesses|categories|faqs|blogs|contact|auth|dashboard|pages)(?:\/[a-zA-Z0-9_-]+)?)/g);
    return parts.map((part, idx) => {
      if (/^\/(?:businesses|categories|faqs|blogs|contact|auth|dashboard|pages)(?:\/[a-zA-Z0-9_-]+)?$/.test(part)) {
        return (
          <Link
            key={idx}
            href={part}
            className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded bg-[#F3EBF9] text-[#5C3B85] font-semibold underline hover:bg-[#E7D8F5]"
          >
            {part}
          </Link>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#5C3B85] to-[#7A3A74] hover:from-[#452669] hover:to-[#5C3B85] text-white text-xs font-bold shadow-xl transition transform hover:scale-[1.02]"
        >
          <MessageCircle size={17} />
          <span>Ask Liviq</span>
        </button>
      ) : (
        <div className="w-[360px] max-w-[calc(100vw-2.5rem)] h-[500px] max-h-[80vh] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#452669] via-[#5C3B85] to-[#7A3A74] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                <Bot size={17} />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight flex items-center gap-1">
                  Liviq Assistant <Sparkles size={12} className="text-purple-200" />
                </h3>
                <p className="text-[11px] text-purple-100/90">Platform Guide & Support</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                title="Reset conversation"
                onClick={() => setMessages([INITIAL_MESSAGE])}
                className="p-1.5 rounded-lg hover:bg-white/15 text-purple-100 hover:text-white transition"
              >
                <RotateCcw size={14} />
              </button>
              <button
                type="button"
                title="Close chat"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 text-purple-100 hover:text-white transition"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-[#5C3B85] text-white rounded-br-sm"
                      : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-xs"
                  }`}
                >
                  {m.role === "assistant" ? renderContentWithLinks(m.content) : m.content}
                </div>
              </div>
            ))}

            {messages.length === 1 && !sending && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="text-[11px] font-medium px-2.5 py-1.5 rounded-full bg-white border border-[#DEC9EE] text-[#5C3B85] hover:bg-[#F3EBF9] transition text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-slate-500 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5C3B85] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5C3B85] animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5C3B85] animate-bounce [animation-delay:0.3s]" />
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Liviq Business..."
              className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#5C3B85]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="p-2 rounded-xl bg-[#5C3B85] hover:bg-[#452669] disabled:opacity-40 text-white transition"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
