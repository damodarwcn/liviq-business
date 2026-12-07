"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Clock, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { BusinessShell } from "@/components/BusinessShell";
import { apiRequest, resolveMediaUrl } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";
import { NepaliAddressInput } from "@/components/shared/NepaliAddressInput";
import { formatServicePrice, getServiceConfigForCategory } from "@/lib/serviceCategoryFields";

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

  // New Service Form (Modal/Expanded per business)
  const [serviceBizId, setServiceBizId] = useState<number | null>(null);
  const [serviceName, setServiceName] = useState("");
  const [serviceDesc, setServiceDesc] = useState("");
  const [priceType, setPriceType] = useState<"fixed" | "range" | "negotiable">("fixed");
  const [servicePrice, setServicePrice] = useState("");
  const [servicePriceMax, setServicePriceMax] = useState("");
  const [servicePriceUnit, setServicePriceUnit] = useState("NPR");
  const [serviceDuration, setServiceDuration] = useState("");
  const [serviceImage, setServiceImage] = useState<File | null>(null);
  const [serviceImagePreview, setServiceImagePreview] = useState<string | null>(null);
  const [serviceMeta, setServiceMeta] = useState<Record<string, string>>({});
  const [savingService, setSavingService] = useState(false);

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

  const openServiceForm = (b: any) => {
    if (serviceBizId === b.id) {
      setServiceBizId(null);
      return;
    }
    const cfg = getServiceConfigForCategory(b.category?.name || b.custom_category_name);
    setServiceBizId(b.id);
    setServiceName("");
    setServiceDesc("");
    setPriceType("fixed");
    setServicePrice("");
    setServicePriceMax("");
    setServicePriceUnit(cfg.defaultUnit);
    setServiceDuration("");
    setServiceImage(null);
    setServiceImagePreview(null);
    setServiceMeta({});
  };

  const handleServiceImageChange = (file: File | null) => {
    setServiceImage(file);
    setServiceImagePreview(file ? URL.createObjectURL(file) : null);
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceBizId) return;
    if (priceType !== "negotiable" && servicePrice !== "" && Number(servicePrice) < 0) {
      notify.error("Price cannot be negative.");
      return;
    }
    if (
      priceType === "range" &&
      servicePrice !== "" &&
      servicePriceMax !== "" &&
      Number(servicePriceMax) < Number(servicePrice)
    ) {
      notify.error("Maximum price must be greater than or equal to minimum price.");
      return;
    }

    const fd = new FormData();
    fd.append("name", serviceName.trim());
    if (serviceDesc.trim()) fd.append("description", serviceDesc.trim());
    fd.append("price_type", priceType);
    if (priceType !== "negotiable" && servicePrice !== "") {
      fd.append("price", servicePrice);
    }
    if (priceType === "range" && servicePriceMax !== "") {
      fd.append("price_max", servicePriceMax);
    }
    fd.append("price_unit", servicePriceUnit);
    if (serviceDuration) fd.append("duration_minutes", serviceDuration);
    if (serviceImage) fd.append("image", serviceImage);
    fd.append("metadata", JSON.stringify(serviceMeta));

    setSavingService(true);
    try {
      await apiRequest(`/business/dashboard/businesses/${serviceBizId}/services`, {
        method: "POST",
        body: fd,
        isFormData: true,
      });
      setServiceBizId(null);
      notify.success("Service added!");
      load();
    } catch (err: any) {
      notify.error(err.message);
    } finally {
      setSavingService(false);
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
      subtitle="Manage multiple businesses, category-tailored services, and public review/appointment controls"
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
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#5C3B85] hover:bg-[#452669] text-white text-xs font-semibold rounded-lg transition"
        >
          <Plus size={15} /> Add Business
        </button>
      </form>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-400">Loading...</div>
      ) : (
        <div className="space-y-4">
          {businesses.map((b) => {
            const categoryLabel = b.category?.name || b.custom_category_name || "General";
            const serviceConfig = getServiceConfigForCategory(categoryLabel);

            return (
              <div key={b.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
                        {b.name}
                        {b.verification_status === "verified" && (
                          <BadgeCheck size={16} className="text-emerald-600" />
                        )}
                      </h3>
                      <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-[#F3EBF9] text-[#5C3B85]">
                        {categoryLabel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{b.full_address}</p>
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
                      onClick={() => openServiceForm(b)}
                      className="px-3 py-1.5 rounded-lg bg-[#5C3B85] hover:bg-[#452669] text-white font-semibold transition"
                    >
                      {serviceBizId === b.id ? "Close Form" : "+ Add Service"}
                    </button>
                  </div>
                </div>

                {serviceBizId === b.id && (
                  <form
                    onSubmit={handleAddService}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-800">
                        Add Service for <span className="text-[#5C3B85]">{b.name}</span> ({categoryLabel})
                      </p>
                      <button
                        type="button"
                        onClick={() => setServiceBizId(null)}
                        className="text-slate-400 hover:text-slate-700"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {serviceConfig.nameLabel} <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={serviceName}
                          onChange={(e) => setServiceName(e.target.value)}
                          placeholder={serviceConfig.namePlaceholder}
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Pricing Mode & Unit
                        </label>
                        <div className="flex gap-2">
                          <select
                            value={priceType}
                            onChange={(e) => setPriceType(e.target.value as any)}
                            className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                          >
                            <option value="fixed">Fixed Price</option>
                            <option value="range">Price Range (Min – Max)</option>
                            <option value="negotiable">Negotiable / On Request</option>
                          </select>
                          <select
                            value={servicePriceUnit}
                            onChange={(e) => setServicePriceUnit(e.target.value)}
                            className="w-32 px-2.5 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                          >
                            {serviceConfig.unitOptions.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {priceType !== "negotiable" && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            {priceType === "range" ? `Min Price (${servicePriceUnit})` : `Price (${servicePriceUnit})`}
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={servicePrice}
                            onKeyDown={(e) => {
                              if (e.key === "-" || e.key === "e" || e.key === "E") e.preventDefault();
                            }}
                            onChange={(e) => {
                              if (Number(e.target.value) < 0) return;
                              setServicePrice(e.target.value);
                            }}
                            placeholder="e.g. 500"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                          />
                        </div>
                      )}

                      {priceType === "range" && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Max Price ({servicePriceUnit})
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={servicePriceMax}
                            onKeyDown={(e) => {
                              if (e.key === "-" || e.key === "e" || e.key === "E") e.preventDefault();
                            }}
                            onChange={(e) => {
                              if (Number(e.target.value) < 0) return;
                              setServicePriceMax(e.target.value);
                            }}
                            placeholder="e.g. 1500"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                          />
                        </div>
                      )}

                      {serviceConfig.showDuration && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Duration (Minutes, Optional)
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={serviceDuration}
                            onChange={(e) => setServiceDuration(e.target.value)}
                            placeholder="e.g. 45"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                          />
                        </div>
                      )}

                      {/* Category-specific fields */}
                      {serviceConfig.fields.map((field) => (
                        <div key={field.key}>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            {field.label}
                          </label>
                          {field.type === "select" ? (
                            <select
                              value={serviceMeta[field.key] || ""}
                              onChange={(e) =>
                                setServiceMeta((prev) => ({ ...prev, [field.key]: e.target.value }))
                              }
                              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                            >
                              <option value="">Select {field.label}</option>
                              {(field.options || []).map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type="text"
                              value={serviceMeta[field.key] || ""}
                              onChange={(e) =>
                                setServiceMeta((prev) => ({ ...prev, [field.key]: e.target.value }))
                              }
                              placeholder={field.placeholder || ""}
                              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                            />
                          )}
                        </div>
                      ))}

                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Description
                        </label>
                        <textarea
                          rows={3}
                          value={serviceDesc}
                          onChange={(e) => setServiceDesc(e.target.value)}
                          placeholder="Describe what is included, benefits, or important details..."
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Service Image (Optional)
                        </label>
                        <div className="flex items-center gap-4">
                          {serviceImagePreview && (
                            <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-200 bg-white shrink-0">
                              <img
                                src={serviceImagePreview}
                                alt="Service preview"
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => handleServiceImageChange(null)}
                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center"
                              >
                                <X size={11} />
                              </button>
                            </div>
                          )}
                          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 hover:border-[#5C3B85] rounded-lg cursor-pointer text-slate-700">
                            <ImagePlus size={15} className="text-[#5C3B85]" />
                            {serviceImage ? serviceImage.name : "Upload Service Image"}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleServiceImageChange(e.target.files?.[0] || null)}
                            />
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => setServiceBizId(null)}
                        className="px-4 py-2 text-xs font-semibold border border-slate-200 bg-white rounded-lg text-slate-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingService}
                        className="px-4 py-2 bg-[#5C3B85] hover:bg-[#452669] disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition"
                      >
                        {savingService ? "Saving..." : "Save Service"}
                      </button>
                    </div>
                  </form>
                )}

                {(b.services || []).length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                    {b.services.map((s: any) => {
                      const imgUrl = resolveMediaUrl(s.image);
                      const priceLabel = formatServicePrice(s);
                      const metaEntries = Object.entries(s.metadata || {}).filter(
                        ([, v]) => v !== null && v !== ""
                      );

                      return (
                        <div
                          key={s.id}
                          className="border border-slate-200 rounded-xl p-3.5 flex flex-col justify-between gap-2 text-xs bg-white"
                        >
                          <div className="space-y-2">
                            {imgUrl && (
                              <img
                                src={imgUrl}
                                alt={s.name}
                                className="w-full h-32 object-cover rounded-lg border border-slate-100"
                              />
                            )}
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-bold text-sm text-slate-900">{s.name}</p>
                                {priceLabel && (
                                  <p className="text-[#5C3B85] font-semibold mt-0.5">{priceLabel}</p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteService(b.id, s.id)}
                                className="text-slate-400 hover:text-red-600 p-1"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            {s.duration_minutes && (
                              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                                <Clock size={12} /> {s.duration_minutes} mins
                              </p>
                            )}
                            {s.description && (
                              <p className="text-slate-600 line-clamp-3">{s.description}</p>
                            )}
                            {metaEntries.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-1">
                                {metaEntries.map(([k, v]) => (
                                  <span
                                    key={k}
                                    className="px-2 py-0.5 text-[10px] bg-slate-100 text-slate-700 rounded-md"
                                  >
                                    <strong>{k}:</strong> {String(v)}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </BusinessShell>
  );
}
