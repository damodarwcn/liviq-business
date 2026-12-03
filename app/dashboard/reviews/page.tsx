"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MessageSquare, X } from "lucide-react";
import { BusinessShell } from "@/components/BusinessShell";
import { DataTable, DataTableColumn } from "@/components/shared/DataTable";
import { apiRequest } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";

export default function BusinessReviewsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [replyTarget, setReplyTarget] = useState<any | null>(null);
  const [replyText, setReplyText] = useState("");
  const [savingReply, setSavingReply] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ data: any[] }>("/business/dashboard/reviews");
      setRows(res.data || []);
    } catch (err: any) {
      notify.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleVisibility = async (r: any) => {
    try {
      await apiRequest(`/business/dashboard/reviews/${r.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_visible: !r.is_visible }),
      });
      notify.success("Review visibility updated");
      load();
    } catch (err: any) {
      notify.error(err.message || "Failed to update visibility");
    }
  };

  const openReplyModal = (r: any) => {
    setReplyTarget(r);
    setReplyText(r.reply || "");
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTarget) return;
    setSavingReply(true);
    try {
      await apiRequest(`/business/dashboard/reviews/${replyTarget.id}`, {
        method: "PATCH",
        body: JSON.stringify({ reply: replyText.trim() }),
      });
      notify.success("Reply saved");
      setReplyTarget(null);
      setReplyText("");
      load();
    } catch (err: any) {
      notify.error(err.message || "Failed to save reply");
    } finally {
      setSavingReply(false);
    }
  };

  const columns: DataTableColumn<any>[] = [
    { key: "business", label: "Business", render: (r) => r.business?.name || "-" },
    { key: "user", label: "Customer", render: (r) => r.user?.name || "-" },
    { key: "rating", label: "Rating", render: (r) => `★ ${r.rating}/5` },
    {
      key: "comment",
      label: "Comment",
      render: (r) => (
        <div className="max-w-sm">
          <p className="text-xs text-slate-800">{r.comment || "-"}</p>
          {r.reply && (
            <p className="text-[11px] text-[#5C3B85] mt-1 font-medium">
              Reply: {r.reply}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => openReplyModal(r)}
            className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-200 rounded-lg hover:border-[#5C3B85] hover:text-[#5C3B85] transition"
          >
            <MessageSquare size={12} /> {r.reply ? "Edit Reply" : "Reply"}
          </button>
          <button
            type="button"
            onClick={() => toggleVisibility(r)}
            className="px-2.5 py-1 border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            {r.is_visible ? "Hide" : "Show"}
          </button>
        </div>
      ),
    },
  ];

  return (
    <BusinessShell title="Customer Reviews" subtitle="Reply to reviews or control visibility">
      <DataTable data={rows} columns={columns} loading={loading} />

      {replyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Reply to {replyTarget.user?.name || "Customer"}
                </h3>
                <p className="text-xs text-slate-500">
                  {replyTarget.business?.name} · ★ {replyTarget.rating}/5
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleReplySubmit} className="p-5 space-y-4">
              {replyTarget.comment && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700">
                  <span className="font-semibold text-slate-900 block mb-1">Customer Review:</span>
                  {replyTarget.comment}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Reply
                </label>
                <textarea
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a helpful, polite response to this review..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#5C3B85]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setReplyTarget(null)}
                  className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingReply}
                  className="px-4 py-2 text-xs font-semibold bg-[#5C3B85] hover:bg-[#452669] disabled:opacity-50 text-white rounded-lg transition"
                >
                  {savingReply ? "Saving..." : "Save Reply"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </BusinessShell>
  );
}
