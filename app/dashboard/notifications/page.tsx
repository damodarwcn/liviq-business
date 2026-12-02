"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCheck } from "lucide-react";
import { BusinessShell } from "@/components/BusinessShell";
import { apiRequest } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";

export default function BusinessNotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);

  const load = useCallback(async () => {
    try {
      const res = await apiRequest<{ notifications: { data: any[] } }>(
        "/shared/notifications?module=business"
      );
      setNotifications(res.notifications?.data || []);
    } catch (err: any) {
      notify.error(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markAll = async () => {
    await apiRequest("/shared/notifications/read-all?module=business", { method: "POST" });
    notify.success("All notifications marked as read");
    load();
  };

  return (
    <BusinessShell
      title="Notifications"
      subtitle="Recent alerts for reviews, appointments, and verification updates"
    >
      <div className="flex justify-end mb-4">
        <button
          type="button"
          onClick={markAll}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-white"
        >
          <CheckCheck size={14} /> Mark All Read
        </button>
      </div>
      <div className="space-y-2.5">
        {notifications.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-400">
            No notifications yet.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`bg-white border rounded-xl p-4 ${
                n.is_read ? "border-slate-200" : "border-slate-900"
              }`}
            >
              <p className="text-sm font-semibold text-slate-900">{n.title}</p>
              <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
            </div>
          ))
        )}
      </div>
    </BusinessShell>
  );
}
