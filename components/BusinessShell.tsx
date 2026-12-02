"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  Calendar,
  FileSpreadsheet,
  LayoutDashboard,
  LifeBuoy,
  MessageSquare,
  Sliders,
  UserCheck,
} from "lucide-react";
import { AppSidebar, SidebarGroup } from "@/components/shared/AppSidebar";
import { apiRequest, getAuthToken, setAuthToken } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { DashboardShellSkeleton } from "@/components/shared/Skeletons";

let cachedOwnerUser: { name: string; role: string } | null = null;
let cachedOwnerBusinesses: Array<{ id: number; name: string }> = [];

export function BusinessShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState<{ name: string; role: string } | null>(cachedOwnerUser);
  const [businesses, setBusinesses] = useState<Array<{ id: number; name: string }>>(cachedOwnerBusinesses);
  const [unread, setUnread] = useState(0);
  const [checking, setChecking] = useState(!cachedOwnerUser);
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    if (!getAuthToken()) {
      cachedOwnerUser = null;
      cachedOwnerBusinesses = [];
      router.replace("/auth");
      return;
    }

    (async () => {
      try {
        if (!cachedOwnerUser) {
          const [res, bRes] = await Promise.all([
            apiRequest<{ data: { user: { name: string; role: string } } }>("/auth/me"),
            apiRequest<{ data: Array<{ id: number; name: string }> }>("/business/dashboard/businesses"),
          ]);
          if (!["business", "superadmin"].includes(res.data.user.role)) {
            notify.error("Business account required");
            router.replace("/");
            return;
          }
          if (res.data.user.role === "business" && (bRes.data || []).length === 0) {
            router.replace("/auth?step=google_onboarding");
            return;
          }
          cachedOwnerUser = res.data.user;
          cachedOwnerBusinesses = bRes.data || [];
          setUser(res.data.user);
          setBusinesses(cachedOwnerBusinesses);
        }

        const nRes = await apiRequest<{ unread_count: number }>("/shared/notifications?module=business");
        setUnread(nRes.unread_count || 0);
      } catch {
        cachedOwnerUser = null;
        cachedOwnerBusinesses = [];
        setAuthToken(null);
        router.replace("/auth");
      } finally {
        setChecking(false);
      }
    })();
  }, [router]);

  const confirmLogout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    cachedOwnerUser = null;
    cachedOwnerBusinesses = [];
    setAuthToken(null);
    setLogoutOpen(false);
    router.replace("/auth");
  };

  const groups: SidebarGroup[] = [
    {
      title: "Overview",
      items: [
        { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard size={18} /> },
        { label: "Profile & Verify", href: "/dashboard/profile", icon: <UserCheck size={18} /> },
        { label: "My Businesses", href: "/dashboard/businesses", icon: <Building2 size={18} /> },
        { label: "Report & PDF", href: "/dashboard/report", icon: <FileSpreadsheet size={18} /> },
      ],
    },
    {
      title: "Customer Activity",
      items: [
        { label: "Appointments", href: "/dashboard/appointments", icon: <Calendar size={18} /> },
        { label: "Reviews", href: "/dashboard/reviews", icon: <MessageSquare size={18} /> },
      ],
    },
    {
      title: "Settings & Support",
      items: [
        { label: "Notification Settings", href: "/dashboard/notification-settings", icon: <Sliders size={18} /> },
        { label: "Support Tickets", href: "/dashboard/support", icon: <LifeBuoy size={18} /> },
      ],
    },
  ];

  if (checking) {
    return <DashboardShellSkeleton />;
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <AppSidebar
        brandTitle="Liviq Business"
        brandSubtitle="Owner Workspace"
        brandLogo="/logo.png"
        groups={groups}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        accent="neutral"
        onLogout={() => setLogoutOpen(true)}
      />

      <div className={`transition-all duration-200 ${collapsed ? "pl-20" : "pl-64"}`}>
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
          <div>
            <h1 className="text-lg font-bold text-slate-900">{title}</h1>
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-3">
            {businesses.length > 0 && (
              <Link
                href="/dashboard/businesses"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#5C3B85]/10 text-[#5C3B85] border border-[#5C3B85]/20"
              >
                <Building2 size={13} />
                {businesses.length === 1
                  ? businesses[0].name
                  : `${businesses[0].name} + ${businesses.length - 1} other business${
                      businesses.length - 1 > 1 ? "es" : ""
                    }`}
              </Link>
            )}
            <Link
              href="/dashboard/notifications"
              title="Notifications"
              className="relative p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition"
            >
              <Bell size={18} />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unread}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="p-6 max-w-6xl mx-auto">{children}</main>
      </div>

      <ConfirmModal
        open={logoutOpen}
        variant="logout"
        title="Sign Out?"
        description="You will be signed out of your Business Owner workspace."
        confirmLabel="Sign Out"
        onConfirm={confirmLogout}
        onCancel={() => setLogoutOpen(false)}
      />
    </div>
  );
}
