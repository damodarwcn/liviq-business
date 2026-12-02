"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, Plus, X } from "lucide-react";
import { BusinessShell } from "@/components/BusinessShell";
import { DataTable, DataTableColumn } from "@/components/shared/DataTable";
import { apiRequest } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";

export default function BusinessSupportListPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any | null>(null);
  const [reply, setReply] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ data: any[]; last_page: number; total: number }>(
        `/shared/support-tickets?module=business&page=${page}`
      );
      setTickets(res.data || []);
      setLastPage(res.last_page || 1);
      setTotal(res.total || 0);
    } catch (err: any) {
      notify.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !reply.trim()) return;
    try {
      await apiRequest(`/shared/support-tickets/${selected.id}/reply`, {
        method: "POST",
        body: JSON.stringify({ message: reply }),
      });
      setReply("");
      notify.success("Reply sent");
      setSelected(null);
      load();
    } catch (err: any) {
      notify.error(err.message);
    }
  };

  const filtered = tickets.filter(
    (t) =>
      t.subject.toLowerCase().includes(search.toLowerCase()) ||
      t.ticket_number.toLowerCase().includes(search.toLowerCase())
  );

  const columns: DataTableColumn<any>[] = [
    {
      key: "ticket_number",
      label: "Ticket #",
      render: (r) => <span className="font-mono text-xs font-bold text-red-600">{r.ticket_number}</span>,
    },
    { key: "subject", label: "Subject" },
    {
      key: "priority",
      label: "Priority",
      render: (r) => {
        const colors: Record<string, string> = {
          low: "bg-slate-100 text-slate-600",
          medium: "bg-blue-50 text-blue-700",
          high: "bg-amber-50 text-amber-700",
          urgent: "bg-red-50 text-red-700",
        };
        return (
          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${colors[r.priority] || ""}`}>
            {r.priority}
          </span>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <span className="px-2 py-0.5 rounded-full text-xs font-semibold uppercase bg-slate-100 text-slate-700">
          {r.status}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Action",
      render: (r) => (
        <button
          type="button"
          onClick={() => setSelected(r)}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold border border-slate-200 rounded-lg hover:bg-slate-50"
        >
          <MessageSquare size={13} /> View
        </button>
      ),
    },
  ];

  return (
    <BusinessShell
      title="Support Tickets"
      subtitle="View your support requests or open a new ticket"
    >
      <DataTable
        data={filtered}
        columns={columns}
        loading={loading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search ticket # or subject..."
        currentPage={page}
        lastPage={lastPage}
        total={total}
        onPageChange={setPage}
        filterSlot={
          <Link
            href="/dashboard/support/create"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg"
          >
            <Plus size={15} /> Create Ticket
          </Link>
        }
      />

      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono text-red-600 font-bold">{selected.ticket_number}</span>
                <h3 className="text-base font-bold text-slate-900">{selected.subject}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto">
              {(selected.messages || []).map((m: any) => (
                <div
                  key={m.id}
                  className={`p-3 rounded-xl text-sm ${
                    m.is_admin_reply ? "bg-red-50 border border-red-100 mr-6" : "bg-slate-50 border border-slate-100 ml-6"
                  }`}
                >
                  <p className="text-[11px] font-semibold text-slate-500 mb-1">
                    {m.user?.name} {m.is_admin_reply ? "(Superadmin)" : "(You)"}
                  </p>
                  <div
                    className="prose prose-sm max-w-none text-slate-800"
                    dangerouslySetInnerHTML={{ __html: m.message }}
                  />
                </div>
              ))}
            </div>

            <form onSubmit={handleReply} className="space-y-2 pt-2 border-t border-slate-100">
              <textarea
                rows={2}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Write a reply..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg"
              >
                Send Reply
              </button>
            </form>
          </div>
        </div>
      )}
    </BusinessShell>
  );
}
