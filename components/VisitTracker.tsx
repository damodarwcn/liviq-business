"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { API_BASE_URL, getAuthToken } from "@/components/shared/apiClient";

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let sid = window.sessionStorage.getItem("liviq_visit_sid");
  if (!sid) {
    sid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem("liviq_visit_sid", sid);
  }
  return sid;
}

export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    const sessionId = getSessionId();
    const token = getAuthToken();
    const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");

    fetch(`${API_BASE_URL}/shared/analytics/track`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        module: "business",
        path: pathname,
        page_title: typeof document !== "undefined" ? document.title : null,
        referrer: typeof document !== "undefined" ? document.referrer || null : null,
        utm_source: params.get("utm_source"),
        utm_medium: params.get("utm_medium"),
        utm_campaign: params.get("utm_campaign"),
        session_id: sessionId,
      }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
