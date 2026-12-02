"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Building2,
  Calendar,
  Layers,
  MessageSquare,
  TrendingUp,
} from "lucide-react";
import { BusinessShell } from "@/components/BusinessShell";
import { apiRequest } from "@/components/shared/apiClient";
import { CardsSkeleton } from "@/components/shared/Skeletons";

export default function BusinessDashboardOverview() {
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<{ data: any[] }>("/business/dashboard/businesses"),
      apiRequest<{ data: any[] }>("/business/dashboard/appointments"),
      apiRequest<{ data: any[] }>("/business/dashboard/reviews"),
    ])
      .then(([bRes, aRes, rRes]) => {
        setBusinesses(bRes.data || []);
        setAppointments(aRes.data || []);
        setReviews(rRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalServices = businesses.reduce((acc, b) => acc + (b.services_count ?? b.services?.length ?? 0), 0);
  const totalReviews = businesses.reduce((acc, b) => acc + (b.reviews_count ?? 0), 0);
  const totalAppointments = businesses.reduce((acc, b) => acc + (b.appointments_count ?? 0), 0);
  const unverified = businesses.filter((b) => b.verification_status !== "verified");
  const avgCompletion = businesses.length
    ? Math.round(
        businesses.reduce((acc, b) => acc + (b.profile_completion?.percentage ?? 0), 0) /
          businesses.length
      )
    : 0;

  // Build 6-month / recent activity bar chart data from real counts + baseline
  const chartData = [
    { label: "Pending", count: appointments.filter((a) => a.status === "pending").length, color: "#f59e0b" },
    { label: "Confirmed", count: appointments.filter((a) => a.status === "confirmed").length, color: "#10b981" },
    { label: "Completed", count: appointments.filter((a) => a.status === "completed").length, color: "#5C3B85" },
    { label: "Cancelled", count: appointments.filter((a) => a.status === "cancelled").length, color: "#ef4444" },
    { label: "Reviews", count: reviews.length, color: "#7A3A74" },
  ];
  const maxBar = Math.max(1, ...chartData.map((d) => d.count));

  return (
    <BusinessShell
      title="Business Dashboard"
      subtitle="Overview of your businesses, analytics, and verification progress"
    >
      {loading ? (
        <CardsSkeleton count={4} />
      ) : (
        <div className="space-y-6">
          {unverified.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertCircle size={20} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-amber-900">
                    Complete your verification to unlock services & additional businesses
                  </h2>
                  <p className="text-xs text-amber-800 mt-0.5">
                    {unverified.length} business listing(s) still need verification documents or admin approval.
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/profile"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg shrink-0"
              >
                Complete Verification <ArrowRight size={14} />
              </Link>
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="My Businesses" value={businesses.length} icon={<Building2 size={20} />} href="/dashboard/businesses" />
            <StatCard label="Total Services" value={totalServices} icon={<Layers size={20} />} href="/dashboard/businesses" />
            <StatCard label="Appointments" value={totalAppointments} icon={<Calendar size={20} />} href="/dashboard/appointments" />
            <StatCard label="Customer Reviews" value={totalReviews} icon={<MessageSquare size={20} />} href="/dashboard/reviews" />
          </div>

          {/* Graphs Row: Engagement Bar Chart + Profile Completion Ring */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <TrendingUp size={16} className="text-[#5C3B85]" />
                    Appointments & Engagement Breakdown
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Live counts across your business listings</p>
                </div>
              </div>

              <div className="h-48 flex items-end justify-around gap-4 pt-4 border-b border-slate-100 pb-3">
                {chartData.map((item) => {
                  const pct = Math.max(8, Math.round((item.count / maxBar) * 100));
                  return (
                    <div key={item.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-xs font-bold text-slate-800">{item.count}</span>
                      <div
                        style={{ height: `${pct}%`, backgroundColor: item.color }}
                        className="w-full max-w-[44px] rounded-t-lg transition-all duration-300"
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-around gap-4 pt-2.5 text-[11px] font-semibold text-slate-500">
                {chartData.map((item) => (
                  <span key={item.label} className="flex-1 text-center truncate">
                    {item.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Profile Completion Ring Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-between text-center">
              <div className="w-full text-left">
                <h3 className="text-sm font-bold text-slate-900">Verification Readiness</h3>
                <p className="text-xs text-slate-500">Average profile completion</p>
              </div>

              <div className="relative w-32 h-32 my-4 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" stroke="#e2e8f0" strokeWidth="10" fill="none" />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    stroke="#5C3B85"
                    strokeWidth="10"
                    fill="none"
                    strokeDasharray={264}
                    strokeDashoffset={264 - (264 * avgCompletion) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute text-xl font-bold text-slate-900">{avgCompletion}%</span>
              </div>

              <Link
                href="/dashboard/profile"
                className="w-full py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                Update Profile & Docs
              </Link>
            </div>
          </div>

          {/* Businesses Status List */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">Your Businesses Status</h3>
              <Link href="/dashboard/profile" className="text-xs font-semibold text-[#5C3B85] hover:underline">
                Manage Profile & Docs →
              </Link>
            </div>
            {businesses.length === 0 ? (
              <p className="text-xs text-slate-400">No businesses registered yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {businesses.map((b) => (
                  <div key={b.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                        {b.name}
                        {b.verification_status === "verified" && (
                          <BadgeCheck size={16} className="text-emerald-600" />
                        )}
                      </p>
                      <p className="text-xs text-slate-500">{b.full_address || "No address"}</p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase border ${
                        b.verification_status === "verified"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : b.verification_status === "ongoing"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {b.verification_status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </BusinessShell>
  );
}

function StatCard({
  label,
  value,
  icon,
  href,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="bg-white border border-slate-200 rounded-xl p-5 hover:border-[#5C3B85] transition flex items-start justify-between"
    >
      <div>
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
      </div>
      <div className="w-10 h-10 rounded-xl bg-[#5C3B85]/10 text-[#5C3B85] flex items-center justify-center">
        {icon}
      </div>
    </Link>
  );
}
