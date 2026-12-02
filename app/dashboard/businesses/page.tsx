"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Plus, Trash2 } from "lucide-react";
import { BusinessShell } from "@/components/BusinessShell";
import { apiRequest } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";
import { NepaliAddressInput } from "@/components/shared/NepaliAddressInput";

export default function MyBusinessesPage() {
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Business Form
  const [name, setName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [addressMeta, setAddressMeta] = useState<Record<string, any>>({});
  const [categoryId, setCategoryId] = useState("");
  const [customCategory, setCustomCategory] = useState("");

  // New Service Form
  const [serviceBizId, setServiceBizId] = useState<number | null>(null);
  const [serviceName, setServiceName] = useState("");
  const [servicePrice, setServicePrice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, cRes] = await Promise.all([
        apiRequest<{ data: any[] }>("/business/dashboard/businesses"),
        apiRequest<{ data: any[] }>("/shared/categories?module=business"),
      ]);
      setBusinesses(bRes.data || []);
      setCategories(cRes.data || []);
    } catch (err: any) {
      notify.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/business/dashboard/businesses", {
        method: "POST",
        body: JSON.stringify({
          name,
          full_address: fullAddress,
          ...(categoryId && categoryId !== "other" ? { category_id: Number(categoryId) } : {}),
          ...(categoryId === "other" ? { custom_category_name: customCategory } : {}),
          ...addressMeta,
        }),
      });
      setName("");
      setFullAddress("");
      notify.success("Business added!");
      load();
    } catch (err: any) {
      notify.error(err.message);
    }
  };

  const handleToggleControl = async (b: any, field: "reviews_enabled" | "appointments_enabled") => {
    try {
      await apiRequest(`/business/dashboard/businesses/${b.id}/controls`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: !b[field] }),
      });
      notify.success("Setting updated");
      load();
    } catch (err: any) {
      notify.error(err.message);
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceBizId) return;
    if (servicePrice !== "" && Number(servicePrice) < 0) {
      notify.error("Price cannot be negative.");
      return;
    }
    try {
      await apiRequest(`/business/dashboard/businesses/${serviceBizId}/services`, {
        method: "POST",
        body: JSON.stringify({
          name: serviceName,
          price: servicePrice ? Number(servicePrice) : null,
        }),
      });
      setServiceName("");
      setServicePrice("");
      setServiceBizId(null);
      notify.success("Service added!");
      load();
    } catch (err: any) {
      notify.error(err.message);
    }
  };

  const handleDeleteService = async (bizId: number, serviceId: number) => {
    try {
      await apiRequest(`/business/dashboard/businesses/${bizId}/services/${serviceId}`, {
        method: "DELETE",
      });
      notify.success("Service removed");
      load();
    } catch (err: any) {
      notify.error(err.message);
    }
  };

  return (
    <BusinessShell
      title="My Businesses & Services"
      subtitle="Manage multiple businesses, services, and public review/appointment controls"
    >
      <form
        onSubmit={handleAddBusiness}
        className="bg-white border border-slate-200 rounded-2xl p-5 mb-6 space-y-4"
      >
        <h2 className="text-sm font-bold text-slate-900">Add New Business</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Business Name *"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <NepaliAddressInput
            value={fullAddress}
            onChange={setFullAddress}
            onSelectSuggestion={(item) => setAddressMeta(item)}
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="">Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value="other">Other</option>
          </select>
        </div>
        {categoryId === "other" && (
          <input
            type="text"
            value={customCategory}
            onChange={(e) => setCustomCategory(e.target.value)}
            placeholder="Custom Category Name *"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg w-full max-w-sm"
          />
        )}
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg"
        >
          <Plus size={15} /> Add Business
        </button>
      </form>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-400">Loading...</div>
      ) : (
        <div className="space-y-4">
          {businesses.map((b) => (
            <div key={b.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
                    {b.name}
                    {b.verification_status === "verified" && (
                      <BadgeCheck size={16} className="text-emerald-600" />
                    )}
                  </h3>
                  <p className="text-xs text-slate-500">{b.full_address}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleToggleControl(b, "reviews_enabled")}
                    className={`px-3 py-1.5 rounded-lg border font-medium ${
                      b.reviews_enabled
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-500 border-slate-200"
                    }`}
                  >
                    Reviews: {b.reviews_enabled ? "Enabled" : "Disabled"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleControl(b, "appointments_enabled")}
                    className={`px-3 py-1.5 rounded-lg border font-medium ${
                      b.appointments_enabled
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-500 border-slate-200"
                    }`}
                  >
                    Appointments: {b.appointments_enabled ? "Enabled" : "Disabled"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setServiceBizId(serviceBizId === b.id ? null : b.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold"
                  >
                    + Add Service
                  </button>
                </div>
              </div>

              {serviceBizId === b.id && (
                <form onSubmit={handleAddService} className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-xl">
                  <input
                    type="text"
                    required
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    placeholder="Service Name *"
                    className="flex-1 min-w-[180px] px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={servicePrice}
                    onKeyDown={(e) => {
                      if (e.key === "-" || e.key === "e" || e.key === "E") {
                        e.preventDefault();
                      }
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (Number(val) < 0) return;
                      setServicePrice(val);
                    }}
                    placeholder="Price (NPR)"
                    className="w-36 px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-red-600 text-white text-xs font-semibold rounded-lg"
                  >
                    Save Service
                  </button>
                </form>
              )}

              {(b.services || []).length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
                  {b.services.map((s: any) => (
                    <div
                      key={s.id}
                      className="border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{s.name}</p>
                        {s.price && <p className="text-red-600 font-medium">NPR {s.price}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(b.id, s.id)}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </BusinessShell>
  );
}
