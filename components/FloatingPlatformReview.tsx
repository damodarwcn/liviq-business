"use client";

import React, { useEffect, useState } from "react";
import { Star, X } from "lucide-react";
import { apiRequest } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";

const STORAGE_KEY = "liviq_platform_review_dismissed_until";
const TEN_MINUTES_MS = 10 * 60 * 1000;

export function FloatingPlatformReview() {
  const [visible, setVisible] = useState(false);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const until = Number(localStorage.getItem(STORAGE_KEY) || "0");
      if (Date.now() >= until) {
        const timer = setTimeout(() => setVisible(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const dismissForTenMinutes = () => {
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now() + TEN_MINUTES_MS));
    } catch {
      // ignore
    }
    setVisible(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest("/shared/ratings", {
        method: "POST",
        body: JSON.stringify({
          module: "business",
          reviewer_name: name || "Visitor",
          rating,
          comment,
        }),
      });
      notify.success("Thank you for rating Liviq!");
      dismissForTenMinutes();
    } catch (err: any) {
      notify.error(err.message || "Failed to submit rating");
    } finally {
      setSubmitting(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40 w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-slate-900">Rate Your Experience</p>
          <p className="text-[11px] text-slate-500">How is Liviq Business working for you?</p>
        </div>
        <button
          type="button"
          onClick={dismissForTenMinutes}
          title="Close for 10 minutes"
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X size={15} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              className="p-0.5"
            >
              <Star
                size={20}
                className={n <= rating ? "text-amber-500 fill-amber-500" : "text-slate-300"}
              />
            </button>
          ))}
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your Name (optional)"
          className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#5C3B85]"
        />

        <textarea
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share quick feedback..."
          className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#5C3B85]"
        />

        <button
          type="submit"
          disabled={submitting}
          style={{ backgroundColor: "#7A3A74" }}
          className="w-full py-2 text-xs font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit Rating"}
        </button>
      </form>
    </div>
  );
}
