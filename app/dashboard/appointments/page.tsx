"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, List, X } from "lucide-react";
import { BusinessShell } from "@/components/BusinessShell";
import { DataTable, DataTableColumn } from "@/components/shared/DataTable";
import { apiRequest } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";

export default function BusinessAppointmentsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "calendar">("calendar");
  const [currentMonth, setCurrentMonth] = useState(() => new Date(2026, 11, 1));
  const [selectedAppt, setSelectedAppt] = useState<any | null>(null);

  useEffect(() => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ data: any[] }>("/business/dashboard/appointments");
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

  const updateStatus = async (id: number, status: string) => {
    try {
      await apiRequest(`/business/dashboard/appointments/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      notify.success("Appointment status updated");
      setSelectedAppt(null);
      load();
    } catch (err: any) {
      notify.error(err.message);
    }
  };

  const columns: DataTableColumn<any>[] = [
    { key: "business", label: "Business", render: (r) => r.business?.name || "-" },
    {
      key: "customer_name",
      label: "Customer",
      render: (r) => (
        <div className="text-xs">
          <p className="font-semibold">{r.customer_name}</p>
          <p className="text-slate-500">{r.customer_phone}</p>
        </div>
      ),
    },
    { key: "service", label: "Service", render: (r) => r.service?.name || "General" },
    { key: "appointment_date", label: "Date", render: (r) => String(r.appointment_date).slice(0, 10) },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <select
          value={r.status}
          onChange={(e) => updateStatus(r.id, e.target.value)}
          className="px-2 py-1 text-xs border border-slate-200 rounded bg-white"
        >
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      ),
    },
  ];

  // Calendar Grid Computation
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = currentMonth.toLocaleString("en-US", { month: "long", year: "numeric" });

  const cells: Array<number | null> = [
    ...Array.from({ length: firstDayOfWeek }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const appointmentsForDay = (day: number) => {
    const pad = (n: number) => String(n).padStart(2, "0");
    const dateStr = `${year}-${pad(month + 1)}-${pad(day)}`;
    return rows.filter((r) => String(r.appointment_date).slice(0, 10) === dateStr);
  };

  return (
    <BusinessShell
      title="Bookings & Appointments"
      subtitle="Switch between Calendar View and Table View"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView("calendar")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border ${
              view === "calendar"
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-700 border-slate-200"
            }`}
          >
            <CalendarIcon size={14} /> Calendar View
          </button>
          <button
            type="button"
            onClick={() => setView("list")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border ${
              view === "list"
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-700 border-slate-200"
            }`}
          >
            <List size={14} /> List View
          </button>
        </div>
      </div>

      {view === "list" ? (
        <DataTable data={rows} columns={columns} loading={loading} total={rows.length} currentPage={1} lastPage={1} />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">{monthLabel}</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 text-center">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-2.5">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
            {cells.map((day, idx) => {
              const dayAppts = day ? appointmentsForDay(day) : [];
              return (
                <div key={idx} className="min-h-[105px] p-2 bg-white">
                  {day && (
                    <>
                      <span className="text-xs font-semibold text-slate-500">{day}</span>
                      <div className="mt-1 space-y-1">
                        {dayAppts.map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => setSelectedAppt(a)}
                            className={`w-full text-left px-2 py-1 rounded text-[11px] font-medium truncate block ${
                              a.status === "confirmed"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : a.status === "cancelled"
                                ? "bg-red-50 text-red-700 border border-red-200"
                                : "bg-amber-50 text-amber-800 border border-amber-200"
                            }`}
                          >
                            {a.customer_name}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {selectedAppt && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-slate-900">{selectedAppt.customer_name}</h3>
                <p className="text-xs text-slate-500">{selectedAppt.customer_phone}</p>
              </div>
              <button type="button" onClick={() => setSelectedAppt(null)} className="p-1 text-slate-400">
                <X size={18} />
              </button>
            </div>
            <div className="text-xs space-y-1 text-slate-600">
              <p><strong>Business:</strong> {selectedAppt.business?.name}</p>
              <p><strong>Service:</strong> {selectedAppt.service?.name || "General"}</p>
              <p><strong>Date:</strong> {String(selectedAppt.appointment_date).slice(0, 10)}</p>
              {selectedAppt.notes && <p><strong>Notes:</strong> {selectedAppt.notes}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Update Status</label>
              <select
                value={selectedAppt.status}
                onChange={(e) => updateStatus(selectedAppt.id, e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </BusinessShell>
  );
}
