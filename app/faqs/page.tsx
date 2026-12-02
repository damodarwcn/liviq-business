"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { apiRequest } from "@/components/shared/apiClient";

export default function PublicFaqsPage() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    apiRequest<{ data: any[] }>("/shared/faqs?module=business")
      .then((res) => setFaqs(res.data || []))
      .catch(() => {});
  }, []);

  return (
    <PublicShell>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Frequently Asked Questions</h1>
        <p className="text-sm text-slate-500 mb-8">
          Find answers about business registration, verification, and appointments on Liviq.
        </p>

        <div className="space-y-3">
          {faqs.length === 0 ? (
            <div className="border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-400">
              No FAQs published yet.
            </div>
          ) : (
            faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id} className="border border-slate-200 rounded-xl bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between font-semibold text-sm text-slate-900"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${isOpen ? "rotate-180 text-[#5C3B85]" : ""}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 border-t border-slate-100 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </PublicShell>
  );
}
