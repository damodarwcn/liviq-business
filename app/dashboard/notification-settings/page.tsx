"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BusinessShell } from "@/components/BusinessShell";
import { apiRequest } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";

export default function BusinessNotificationSettingsPage() {
  const [settings, setSettings] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ data: Record<string, boolean> }>(
        "/business/dashboard/notification-settings"
      );
      setSettings(res.data || {});
    } catch (err: any) {
      notify.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleSetting = async (key: string) => {
    const next = !settings[key];
    setSettings((prev) => ({ ...prev, [key]: next }));
    try {
      await apiRequest("/business/dashboard/notification-settings", {
        method: "PUT",
        body: JSON.stringify({ [key]: next }),
      });
      notify.success("Notification preference saved");
    } catch (err: any) {
      notify.error(err.message);
    }
  };

  const settingItems = [
    { key: "notify_new_review", label: "New Customer Reviews" },
    { key: "notify_new_appointment", label: "New Appointment Requests" },
    { key: "notify_new_message", label: "New Customer Messages" },
    { key: "notify_new_report", label: "Business Reports" },
    { key: "notify_verification_updates", label: "Verification Status Updates" },
    { key: "email_notifications", label: "Email Notifications" },
  ];

  return (
    <BusinessShell
      title="Notification Settings"
      subtitle="Control which notifications you want to receive"
    >
      <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-xl">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 bg-slate-200/70 rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {settingItems.map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between py-3.5 text-sm cursor-pointer"
              >
                <span className="font-medium text-slate-800">{item.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings[item.key])}
                  onChange={() => toggleSetting(item.key)}
                  className="accent-slate-900 w-4 h-4"
                />
              </label>
            ))}
          </div>
        )}
      </div>
    </BusinessShell>
  );
}
