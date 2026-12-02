"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BusinessShell } from "@/components/BusinessShell";
import { DataTable, DataTableColumn } from "@/components/shared/DataTable";
import { apiRequest } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";

export default function BusinessReviewsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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
    await apiRequest(`/business/dashboard/reviews/${r.id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_visible: !r.is_visible }),
    });
    notify.success("Review visibility updated");
    load();
  };

  const handleReply = async (r: any) => {
    const reply = window.prompt("Enter your reply:", r.reply || "");
    if (reply === null) return;
    await apiRequest(`/business/dashboard/reviews/${r.id}`, {
      method: "PATCH",
      body: JSON.stringify({ reply }),
    });
    notify.success("Reply saved");
    load();
  };

  const columns: DataTableColumn<any>[] = [
    { key: "business", label: "Business", render: (r) => r.business?.name || "-" },
    { key: "user", label: "Customer", render: (r) => r.user?.name || "-" },
    { key: "rating", label: "Rating", render: (r) => `★ ${r.rating}/5` },
    { key: "comment", label: "Comment" },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => handleReply(r)}
            className="px-2.5 py-1 border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Reply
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
    </BusinessShell>
  );
}
