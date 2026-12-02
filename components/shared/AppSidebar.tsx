"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, LogOut } from "lucide-react";

export interface SidebarItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string | number;
}

export interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}

interface AppSidebarProps {
  brandTitle: string;
  brandSubtitle?: string;
  brandLogo?: string;
  groups: SidebarGroup[];
  collapsed: boolean;
  onToggleCollapse: () => void;
  accent?: "red" | "neutral";
  onLogout?: () => void;
  headerSlot?: React.ReactNode;
}

export function AppSidebar({
  brandTitle,
  brandSubtitle,
  brandLogo,
  groups,
  collapsed,
  onToggleCollapse,
  accent = "red",
  onLogout,
  headerSlot,
}: AppSidebarProps) {
  const pathname = usePathname();

  const activeClasses =
    accent === "red"
      ? "bg-red-50 text-red-600 font-semibold"
      : "bg-slate-900 text-white font-semibold";

  const iconActiveClasses =
    accent === "red" ? "text-red-600" : "text-white";

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-white border-r border-slate-200 transition-all duration-200 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 shrink-0">
        {!collapsed && (
          <div className="min-w-0">
            {brandLogo ? (
              <img src={brandLogo} alt={brandTitle} className="h-8 w-auto object-contain" />
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block w-2.5 h-2.5 rounded-full ${
                      accent === "red" ? "bg-red-600" : "bg-slate-900"
                    }`}
                  />
                  <span className="font-bold text-slate-900 truncate text-base tracking-tight">
                    {brandTitle}
                  </span>
                </div>
                {brandSubtitle && (
                  <p className="text-[11px] text-slate-500 truncate pl-4">
                    {brandSubtitle}
                  </p>
                )}
              </>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition ml-auto"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Optional Module Switcher or Status Slot */}
      {!collapsed && headerSlot && (
        <div className="px-3 py-3 border-b border-slate-100 shrink-0">
          {headerSlot}
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto no-scrollbar py-4 px-2.5 space-y-5">
        {groups.map((group) => (
          <div key={group.title}>
            {!collapsed && (
              <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {group.title}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" &&
                    item.href !== "/dashboard" &&
                    pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                      isActive
                        ? activeClasses
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    } ${collapsed ? "justify-center" : ""}`}
                  >
                    <span
                      className={`shrink-0 ${
                        isActive ? iconActiveClasses : "text-slate-400"
                      }`}
                    >
                      {item.icon}
                    </span>
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.badge !== undefined && item.badge !== 0 && (
                          <span
                            className={`px-1.5 py-0.5 text-[11px] font-medium rounded-full ${
                              accent === "red"
                                ? "bg-red-100 text-red-700"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Logout */}
      {onLogout && (
        <div className="p-3 border-t border-slate-200 shrink-0">
          <button
            type="button"
            onClick={onLogout}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 transition ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <LogOut size={18} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      )}
    </aside>
  );
}
