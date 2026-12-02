"use client";

import React, { useEffect, useState } from "react";
import { BadgeCheck, Download, Printer } from "lucide-react";
import { BusinessShell } from "@/components/BusinessShell";
import { apiRequest } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";
import { CardsSkeleton } from "@/components/shared/Skeletons";

export default function BusinessReportPdfPage() {
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [owner, setOwner] = useState<any | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<{ data: { user: any } }>("/auth/me"),
      apiRequest<{ data: any[] }>("/business/dashboard/businesses"),
    ])
      .then(([meRes, bRes]) => {
        setOwner(meRes.data.user);
        const list = bRes.data || [];
        setBusinesses(list);
        if (list.length > 0) setSelectedId(list[0].id);
      })
      .catch((err) => notify.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const current = businesses.find((b) => b.id === selectedId) || businesses[0];

  const resolveUrl = (path?: string | null) =>
    !path ? null : path.startsWith("http") ? path : `http://localhost:8000${path}`;

  return (
    <BusinessShell
      title="Business Report & PDF"
      subtitle="Preview and download your complete business profile & services report as PDF"
    >
      <style>{`
        @media print {
          aside, header, .no-print { display: none !important; }
          body, main { background: #fff !important; padding: 0 !important; margin: 0 !important; }
          .print-area { border: none !important; box-shadow: none !important; }
        }
      `}</style>

      {loading ? (
        <CardsSkeleton count={2} />
      ) : !current ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
          No business found.
        </div>
      ) : (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">Select Business:</span>
              <select
                value={current.id}
                onChange={(e) => setSelectedId(Number(e.target.value))}
                className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                <Printer size={15} /> Print Preview
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#5C3B85] text-white rounded-lg hover:bg-[#452669]"
              >
                <Download size={15} /> Download PDF
              </button>
            </div>
          </div>

          {/* Printable A4 Report Preview */}
          <div className="print-area bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
            <div className="flex items-start justify-between border-b border-slate-200 pb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center shrink-0">
                  {resolveUrl(current.logo) ? (
                    <img src={resolveUrl(current.logo)!} alt={current.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl font-bold text-[#5C3B85]">{current.name?.charAt(0)}</span>
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-1.5">
                    {current.name}
                    {current.verification_status === "verified" && (
                      <BadgeCheck size={18} className="text-emerald-600" />
                    )}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {current.category?.name || current.custom_category_name || "Business"} • Status:{" "}
                    <strong className="uppercase">{current.verification_status}</strong>
                  </p>
                  <p className="text-xs text-slate-600 mt-1">{current.full_address || "Nepal"}</p>
                </div>
              </div>
              <div className="text-right text-xs text-slate-500">
                <p className="font-bold text-slate-900">Liviq Business Report</p>
                <p>PAN/VAT: {current.pan_vat_number || "-"}</p>
                <p>Reg No: {current.registration_number || "-"}</p>
              </div>
            </div>

            {/* Owner & Company Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="space-y-1.5">
                <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-1">
                  Owner Information
                </h3>
                <p><strong>Full Name:</strong> {owner?.name || "-"}</p>
                <p><strong>Email:</strong> {owner?.email || "-"}</p>
                <p><strong>Phone:</strong> {owner?.phone || "-"}</p>
                <p>
                  <strong>Location:</strong>{" "}
                  {[current.municipality_name, current.ward ? `Ward ${current.ward}` : null, current.district_name, current.province_name]
                    .filter(Boolean)
                    .join(", ") || "-"}
                </p>
                {current.latitude && current.longitude && (
                  <p><strong>Coordinates:</strong> {current.latitude}, {current.longitude}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-1">
                  Company Contact & Socials
                </h3>
                <p><strong>Official Email:</strong> {current.email || "-"}</p>
                <p><strong>Official Phone:</strong> {current.phone || "-"}</p>
                <p><strong>Website:</strong> {current.website || "-"}</p>
                {current.social_links && Object.keys(current.social_links).length > 0 && (
                  <p>
                    <strong>Socials:</strong>{" "}
                    {Object.entries(current.social_links)
                      .filter(([, v]) => Boolean(v))
                      .map(([k, v]) => `${k}: @${v}`)
                      .join(" | ")}
                  </p>
                )}
              </div>
            </div>

            {/* About */}
            {current.description && (
              <div>
                <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-1 mb-2">
                  About Business
                </h3>
                <div
                  className="prose prose-sm max-w-none text-slate-700"
                  dangerouslySetInnerHTML={{ __html: current.description }}
                />
              </div>
            )}

            {/* Services Table */}
            <div>
              <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-1 mb-3">
                Registered Services ({(current.services || []).length})
              </h3>
              {(current.services || []).length === 0 ? (
                <p className="text-xs text-slate-400">No services added yet.</p>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                      <th className="py-2 px-3">S.N.</th>
                      <th className="py-2 px-3">Service Name</th>
                      <th className="py-2 px-3">Description</th>
                      <th className="py-2 px-3 text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {current.services.map((s: any, idx: number) => (
                      <tr key={s.id}>
                        <td className="py-2 px-3">{idx + 1}</td>
                        <td className="py-2 px-3 font-semibold text-slate-900">{s.name}</td>
                        <td className="py-2 px-3 text-slate-600">{s.description || "-"}</td>
                        <td className="py-2 px-3 text-right font-semibold">
                          {s.price ? `${s.price_unit || "NPR"} ${s.price}` : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Signature Footer */}
            <div className="pt-8 flex justify-end">
              <div className="text-center w-48">
                {resolveUrl(current.signature) ? (
                  <img
                    src={resolveUrl(current.signature)!}
                    alt="Authorized Signature"
                    className="h-14 mx-auto object-contain mb-1"
                  />
                ) : (
                  <div className="h-12" />
                )}
                <div className="border-t border-slate-300 pt-1 text-xs font-semibold text-slate-700">
                  Authorized Signature
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </BusinessShell>
  );
}
