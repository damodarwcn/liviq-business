"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileSpreadsheet,
  Globe,
  Share2,
  ShieldCheck,
  Upload,
  User,
  X,
} from "lucide-react";
import { BusinessShell } from "@/components/BusinessShell";
import { apiRequest } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";
import { RichTextEditor } from "@/components/shared/RichTextEditor";
import { CardsSkeleton } from "@/components/shared/Skeletons";
import { NepaliAddressInput } from "@/components/shared/NepaliAddressInput";
import { LeafletMapPicker } from "@/components/LeafletMapPicker";
import { SearchableSelect } from "@/components/SearchableSelect";

type TabKey = "profile" | "company" | "documents" | "social";

const SOCIAL_PLATFORMS = [
  { key: "facebook", label: "Facebook", domain: "facebook.com/", color: "#1877F2", short: "FB" },
  { key: "instagram", label: "Instagram", domain: "instagram.com/", color: "#E4405F", short: "IG" },
  { key: "x", label: "X (Twitter)", domain: "x.com/", color: "#0F172A", short: "X" },
  { key: "tiktok", label: "TikTok", domain: "tiktok.com/@", color: "#000000", short: "TT" },
  { key: "linkedin", label: "LinkedIn", domain: "linkedin.com/in/", color: "#0A66C2", short: "IN" },
  { key: "whatsapp", label: "WhatsApp", domain: "wa.me/", color: "#25D366", short: "WA" },
  { key: "youtube", label: "YouTube", domain: "youtube.com/@", color: "#FF0000", short: "YT" },
];

function extractUsername(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    if (trimmed.includes("://") || trimmed.includes(".com") || trimmed.includes("wa.me")) {
      const normalized = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
      const url = new URL(normalized);
      const parts = url.pathname.split("/").filter(Boolean);
      const last = parts[parts.length - 1] || "";
      return last.replace(/^@/, "");
    }
  } catch {
    // fallback
  }
  return trimmed.replace(/^@/, "");
}

export default function BusinessProfilePage() {
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [provinces, setProvinces] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [localBodies, setLocalBodies] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>("profile");

  // Track removed existing images
  const [removed, setRemoved] = useState<Record<string, boolean>>({});

  // Tab 1: Owner Profile & Location
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerPhoto, setOwnerPhoto] = useState<File | null>(null);
  const [provinceId, setProvinceId] = useState<string>("");
  const [districtId, setDistrictId] = useState<string>("");
  const [municipalityId, setMunicipalityId] = useState<string>("");
  const [ward, setWard] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  // Tab 2: Company
  const [businessName, setBusinessName] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [customCategory, setCustomCategory] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [website, setWebsite] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");
  const [companyPhone, setCompanyPhone] = useState("");
  const [description, setDescription] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  // Tab 3: Documents & Verifications
  const [panVatNumber, setPanVatNumber] = useState("");
  const [panPhoto, setPanPhoto] = useState<File | null>(null);
  const [citFront, setCitFront] = useState<File | null>(null);
  const [citBack, setCitBack] = useState<File | null>(null);
  const [nidFile, setNidFile] = useState<File | null>(null);
  const [regCertFile, setRegCertFile] = useState<File | null>(null);

  // Tab 4: Socials & Signature
  const [socials, setSocials] = useState<Record<string, string>>({});
  const [signatureFile, setSignatureFile] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);

  const syncForm = (b: any, user?: any) => {
    setRemoved({});
    setOwnerName(user?.name || b.owner?.name || "");
    setOwnerEmail(user?.email || b.owner?.email || "");
    setOwnerPhone(user?.phone || b.owner?.phone || "");
    setProvinceId(b.province_id ? String(b.province_id) : "");
    setDistrictId(b.district_id ? String(b.district_id) : "");
    setMunicipalityId(b.municipality_id ? String(b.municipality_id) : "");
    setWard(b.ward || "");
    setStreetAddress(b.street_address || "");
    setFullAddress(b.full_address || "");
    setLatitude(b.latitude ?? null);
    setLongitude(b.longitude ?? null);

    setBusinessName(b.name || "");
    setCategoryId(b.category_id ? String(b.category_id) : "");
    setCustomCategory(b.custom_category_name || "");
    setRegNumber(b.registration_number || "");
    setWebsite(b.website || "");
    setCompanyEmail(b.email || "");
    setCompanyPhone(b.phone || "");
    setDescription(b.description || "");
    setPanVatNumber(b.pan_vat_number || "");
    setSocials(b.social_links || {});
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [meRes, bRes, cRes, pRes] = await Promise.all([
        apiRequest<{ data: { user: any } }>("/auth/me"),
        apiRequest<{ data: any[] }>("/business/dashboard/businesses"),
        apiRequest<{ data: any[] }>("/shared/categories?module=business"),
        apiRequest<{ data: any[] }>("/shared/addresses/provinces"),
      ]);
      const list = bRes.data || [];
      setBusinesses(list);
      setCategories(cRes.data || []);
      setProvinces(pRes.data || []);

      if (list.length > 0) {
        const target = list.find((x) => x.id === selectedId) || list[0];
        setSelectedId(target.id);
        syncForm(target, meRes.data.user);
      }
    } catch (err: any) {
      notify.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const pid = Number(provinceId);
    if (!pid || Number.isNaN(pid)) {
      setDistricts([]);
      return;
    }
    apiRequest<{ data: any[] }>(`/shared/addresses/districts?province_id=${pid}`)
      .then((res) => setDistricts(res.data || []))
      .catch(() => {});
  }, [provinceId]);

  useEffect(() => {
    const did = Number(districtId);
    if (!did || Number.isNaN(did)) {
      setLocalBodies([]);
      return;
    }
    apiRequest<{ data: any[] }>(`/shared/addresses/local-bodies?district_id=${did}`)
      .then((res) => setLocalBodies(res.data || []))
      .catch(() => {});
  }, [districtId]);

  const current = businesses.find((b) => b.id === selectedId) || businesses[0];
  const completion = current?.profile_completion;

  const appendImageField = (fd: FormData, key: string, file: File | null) => {
    if (file) {
      fd.append(key, file);
    } else if (removed[key]) {
      fd.append(`remove_${key}`, "1");
    }
  };

  const submitFormData = async (fd: FormData, successMsg: string) => {
    if (!current) return;
    setSaving(true);
    try {
      await apiRequest(`/business/dashboard/businesses/${current.id}/complete-profile`, {
        method: "POST",
        body: fd,
        isFormData: true,
      });
      notify.success(successMsg);
      load();
    } catch (err: any) {
      notify.error(err.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfileTab = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("owner_name", ownerName);
    fd.append("owner_email", ownerEmail);
    fd.append("owner_phone", ownerPhone);

    const pid = Number(provinceId);
    if (pid > 0) {
      fd.append("province_id", String(pid));
      const p = provinces.find((x) => Number(x.id) === pid);
      if (p) fd.append("province_name", p.name);
    }
    const did = Number(districtId);
    if (did > 0) {
      fd.append("district_id", String(did));
      const d = districts.find((x) => Number(x.id) === did);
      if (d) fd.append("district_name", d.name);
    }
    const mid = Number(municipalityId);
    if (mid > 0) {
      fd.append("municipality_id", String(mid));
      const m = localBodies.find((x) => Number(x.id) === mid);
      if (m) fd.append("municipality_name", m.name);
    }

    fd.append("ward", ward);
    fd.append("street_address", streetAddress);
    fd.append("full_address", fullAddress);
    if (latitude !== null) fd.append("latitude", String(latitude));
    if (longitude !== null) fd.append("longitude", String(longitude));

    appendImageField(fd, "owner_photo", ownerPhoto);
    appendImageField(fd, "logo", logoFile);

    submitFormData(fd, "Owner profile & location saved!");
  };

  const handleSaveCompanyTab = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", businessName);
    if (categoryId && categoryId !== "other") {
      fd.append("category_id", categoryId);
    } else if (categoryId === "other" && customCategory.trim()) {
      fd.append("custom_category_name", customCategory.trim());
    }
    fd.append("registration_number", regNumber);
    fd.append("website", website);
    fd.append("email", companyEmail);
    fd.append("phone", companyPhone);
    fd.append("full_address", fullAddress);
    fd.append("description", description);
    appendImageField(fd, "logo", logoFile);
    appendImageField(fd, "cover_image", coverFile);

    submitFormData(fd, "Company information saved!");
  };

  const handleSaveDocumentsTab = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("pan_vat_number", panVatNumber);
    fd.append("registration_number", regNumber);
    appendImageField(fd, "pan_vat_photo", panPhoto);
    appendImageField(fd, "citizenship_front", citFront);
    appendImageField(fd, "citizenship_back", citBack);
    appendImageField(fd, "national_id_card", nidFile);
    appendImageField(fd, "registration_certificate", regCertFile);

    submitFormData(fd, "Documents submitted for verification!");
  };

  const handleSaveSocialTab = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("social_links", JSON.stringify(socials));
    appendImageField(fd, "signature", signatureFile);

    submitFormData(fd, "Social links & signature saved!");
  };

  const steps = [
    { key: "pending", label: "Pending", icon: <Clock size={15} /> },
    { key: "ongoing", label: "Ongoing Review", icon: <ShieldCheck size={15} /> },
    { key: "verified", label: "Verified", icon: <CheckCircle2 size={15} /> },
  ];
  const currentIdx = steps.findIndex((s) => s.key === current?.verification_status);

  return (
    <BusinessShell
      title="Profile & Verification"
      subtitle="Manage owner details, company profile, verification documents, socials & signature"
    >
      {loading ? (
        <CardsSkeleton count={3} />
      ) : !current ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
          No business found yet.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {businesses.length > 1 ? (
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
                <span className="text-xs font-semibold text-slate-600">Business:</span>
                <select
                  value={current.id}
                  onChange={(e) => {
                    const b = businesses.find((x) => x.id === Number(e.target.value));
                    if (b) {
                      setSelectedId(b.id);
                      syncForm(b);
                    }
                  }}
                  className="text-sm font-semibold text-slate-900 bg-transparent focus:outline-none"
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.verification_status})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div />
            )}

            <Link
              href="/dashboard/report"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#5C3B85] hover:bg-[#452669] text-white text-xs font-semibold rounded-xl transition"
            >
              <FileSpreadsheet size={15} /> Business Report & PDF
            </Link>
          </div>

          {/* Verification Stepper — hidden once verified */}
          {current.verification_status !== "verified" && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs text-slate-500">Verification Status</p>
                  <h2 className="text-base font-bold text-slate-900">{current.name}</h2>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${
                    current.verification_status === "ongoing"
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  {current.verification_status}
                </span>
              </div>

              <div className="flex items-center justify-between">
                {steps.map((st, idx) => {
                  const reached = currentIdx >= idx;
                  return (
                    <React.Fragment key={st.key}>
                      <div className="flex flex-col items-center gap-1.5 text-center">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition ${
                            reached
                              ? "bg-slate-900 border-slate-900 text-white"
                              : "bg-white border-slate-200 text-slate-400"
                          }`}
                        >
                          {st.icon}
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            reached ? "text-slate-900" : "text-slate-400"
                          }`}
                        >
                          {st.label}
                        </span>
                      </div>
                      {idx < steps.length - 1 && (
                        <div
                          className={`flex-1 h-0.5 mx-3 -mt-5 ${
                            currentIdx > idx ? "bg-slate-900" : "bg-slate-200"
                          }`}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}

          {completion && !completion.is_profile_complete && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900">
                <strong>Profile Completion: {completion.percentage}%</strong> — Remaining:{" "}
                {completion.remaining_steps.map((s: any) => s.label).join(", ")}
              </div>
            </div>
          )}

          {/* 4 Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { key: "profile", label: "Profile", icon: <User size={15} /> },
              { key: "company", label: "Company", icon: <Building2 size={15} /> },
              { key: "documents", label: "Documents & Verifications", icon: <FileCheck2 size={15} /> },
              { key: "social", label: "Social & Signature", icon: <Share2 size={15} /> },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key as TabKey)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl border transition ${
                  tab === t.key
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: OWNER PROFILE & LOCATION */}
          {tab === "profile" && (
            <form
              onSubmit={handleSaveProfileTab}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6"
            >
              <div className="flex flex-wrap items-center gap-8 pb-5 border-b border-slate-100">
                <CircularUpload
                  label="Owner Photo"
                  file={ownerPhoto}
                  existing={removed.owner_photo ? null : current.owner_photo}
                  onChange={(f) => {
                    setOwnerPhoto(f);
                    setRemoved((r) => ({ ...r, owner_photo: f === null }));
                  }}
                />
                <CircularUpload
                  label="Business Logo"
                  file={logoFile}
                  existing={removed.logo ? null : current.logo}
                  onChange={(f) => {
                    setLogoFile(f);
                    setRemoved((r) => ({ ...r, logo: f === null }));
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Province</label>
                  <SearchableSelect
                    options={provinces}
                    value={provinceId}
                    placeholder="Select Province"
                    onChange={(val) => {
                      setProvinceId(val);
                      setDistrictId("");
                      setMunicipalityId("");
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">District</label>
                  <SearchableSelect
                    options={districts}
                    value={districtId}
                    disabled={!provinceId}
                    placeholder={provinceId ? "Search District..." : "Select Province first"}
                    onChange={(val) => {
                      setDistrictId(val);
                      setMunicipalityId("");
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Municipality</label>
                  <SearchableSelect
                    options={localBodies}
                    value={municipalityId}
                    disabled={!districtId}
                    placeholder={districtId ? "Search Municipality..." : "Select District first"}
                    onChange={setMunicipalityId}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ward No.</label>
                  <input
                    type="text"
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    placeholder="e.g. 26"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Address Suggestions (Nepali Address)
                </label>
                <NepaliAddressInput
                  value={fullAddress}
                  onChange={setFullAddress}
                  onSelectSuggestion={(item) => {
                    if (item.province_id) setProvinceId(String(item.province_id));
                    if (item.district_id) setDistrictId(String(item.district_id));
                    if (item.municipality_id) setMunicipalityId(String(item.municipality_id));
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Pin Location on Map (Leaflet)
                </label>
                <LeafletMapPicker
                  latitude={latitude}
                  longitude={longitude}
                  onChange={(lat, lng, label) => {
                    setLatitude(lat);
                    setLongitude(lng);
                    if (label && !fullAddress) setFullAddress(label);
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg"
              >
                {saving ? "Saving..." : "Save Owner Profile & Location"}
              </button>
            </form>
          )}

          {/* TAB 2: COMPANY */}
          {tab === "company" && (
            <form
              onSubmit={handleSaveCompanyTab}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center gap-6 pb-4 border-b border-slate-100">
                <CircularUpload
                  label="Company Logo"
                  file={logoFile}
                  existing={removed.logo ? null : current.logo}
                  onChange={(f) => {
                    setLogoFile(f);
                    setRemoved((r) => ({ ...r, logo: f === null }));
                  }}
                />
                <div className="flex-1 min-w-[240px]">
                  <ImageUploadBox
                    label="Company Banner"
                    file={coverFile}
                    existing={removed.cover_image ? null : current.cover_image}
                    onChange={(f) => {
                      setCoverFile(f);
                      setRemoved((r) => ({ ...r, cover_image: f === null }));
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Business Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                    <option value="other">Other (Add Custom Category)</option>
                  </select>
                </div>

                {categoryId === "other" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Custom Category Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company Registration Number
                  </label>
                  <input
                    type="text"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Website URL</label>
                  <div className="relative">
                    <Globe size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="url"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://yourcompany.com"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company Official Email
                  </label>
                  <input
                    type="email"
                    value={companyEmail}
                    onChange={(e) => setCompanyEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company Official Phone Number
                  </label>
                  <input
                    type="text"
                    value={companyPhone}
                    onChange={(e) => setCompanyPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company Registered Address
                  </label>
                  <NepaliAddressInput value={fullAddress} onChange={setFullAddress} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">About Business</label>
                <RichTextEditor value={description} onChange={setDescription} minHeight="180px" />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg"
              >
                {saving ? "Saving..." : "Save Company Details"}
              </button>
            </form>
          )}

          {/* TAB 3: DOCUMENTS & VERIFICATIONS */}
          {tab === "documents" && (
            <form
              onSubmit={handleSaveDocumentsTab}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tax / PAN Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={panVatNumber}
                    onChange={(e) => setPanVatNumber(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company Registration Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <ImageUploadBox
                  label="Citizenship Front"
                  file={citFront}
                  existing={removed.citizenship_front ? null : current.citizenship_front}
                  onChange={(f) => {
                    setCitFront(f);
                    setRemoved((r) => ({ ...r, citizenship_front: f === null }));
                  }}
                />
                <ImageUploadBox
                  label="Citizenship Back"
                  file={citBack}
                  existing={removed.citizenship_back ? null : current.citizenship_back}
                  onChange={(f) => {
                    setCitBack(f);
                    setRemoved((r) => ({ ...r, citizenship_back: f === null }));
                  }}
                />
                <ImageUploadBox
                  label="National Identity Card (NID)"
                  file={nidFile}
                  existing={removed.national_id_card ? null : current.national_id_card}
                  onChange={(f) => {
                    setNidFile(f);
                    setRemoved((r) => ({ ...r, national_id_card: f === null }));
                  }}
                />
                <ImageUploadBox
                  label="PAN Certificate"
                  file={panPhoto}
                  existing={removed.pan_vat_photo ? null : current.pan_vat_photo}
                  onChange={(f) => {
                    setPanPhoto(f);
                    setRemoved((r) => ({ ...r, pan_vat_photo: f === null }));
                  }}
                />
                <ImageUploadBox
                  label="Company Registration Certificate"
                  file={regCertFile}
                  existing={removed.registration_certificate ? null : current.registration_certificate}
                  onChange={(f) => {
                    setRegCertFile(f);
                    setRemoved((r) => ({ ...r, registration_certificate: f === null }));
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg"
              >
                {saving ? "Submitting..." : "Submit Documents for Verification"}
              </button>
            </form>
          )}

          {/* TAB 4: SOCIAL & SIGNATURE */}
          {tab === "social" && (
            <form
              onSubmit={handleSaveSocialTab}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900">Social Media Links</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Enter your username only. If you paste a full URL, only the username will be extracted automatically.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SOCIAL_PLATFORMS.map((p) => (
                  <div key={p.key} className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">{p.label}</label>
                    <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50 focus-within:ring-2 focus-within:ring-[#5C3B85]/20 focus-within:border-[#5C3B85]">
                      <span
                        style={{ backgroundColor: p.color }}
                        className="px-2.5 py-2.5 text-[11px] font-bold text-white shrink-0"
                      >
                        {p.short}
                      </span>
                      <span className="px-2.5 text-xs text-slate-500 font-mono bg-slate-100 py-2.5 border-r border-slate-200 shrink-0">
                        {p.domain}
                      </span>
                      <input
                        type="text"
                        value={socials[p.key] || ""}
                        onChange={(e) => {
                          const username = extractUsername(e.target.value);
                          setSocials((prev) => ({ ...prev, [p.key]: username }));
                        }}
                        placeholder="username"
                        className="flex-1 px-3 py-2 text-sm bg-white focus:outline-none min-w-0"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="text-sm font-bold text-slate-900 mb-2">Authorized Business Signature</h3>
                <div className="max-w-sm">
                  <ImageUploadBox
                    label="Owner Signature Image"
                    file={signatureFile}
                    existing={removed.signature ? null : current.signature}
                    onChange={(f) => {
                      setSignatureFile(f);
                      setRemoved((r) => ({ ...r, signature: f === null }));
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg"
              >
                {saving ? "Saving..." : "Save Social Links & Signature"}
              </button>
            </form>
          )}
        </div>
      )}
    </BusinessShell>
  );
}

function CircularUpload({
  label,
  file,
  existing,
  onChange,
}: {
  label: string;
  file: File | null;
  existing?: string | null;
  onChange: (f: File | null) => void;
}) {
  const previewUrl = file
    ? URL.createObjectURL(file)
    : existing
    ? existing.startsWith("http")
      ? existing
      : `http://localhost:8000${existing}`
    : null;

  return (
    <div className="flex items-center gap-3.5">
      <div className="relative w-20 h-20 shrink-0">
        <div className="w-20 h-20 rounded-full border-2 border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
          {previewUrl ? (
            <img src={previewUrl} alt={label} className="w-full h-full object-cover" />
          ) : (
            <Upload size={18} className="text-slate-400" />
          )}
        </div>
        {previewUrl && (
          <button
            type="button"
            onClick={() => onChange(null)}
            title="Remove photo"
            className="absolute -top-1 -right-1 z-20 w-6 h-6 rounded-full bg-red-600 text-white border-2 border-white shadow flex items-center justify-center hover:bg-red-700"
          >
            <X size={12} />
          </button>
        )}
      </div>
      <div>
        <p className="text-xs font-bold text-slate-800">{label}</p>
        <label className="inline-block mt-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer">
          Choose Photo
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onChange(e.target.files?.[0] || null)}
          />
        </label>
      </div>
    </div>
  );
}

function ImageUploadBox({
  label,
  file,
  existing,
  onChange,
}: {
  label: string;
  file: File | null;
  existing?: string | null;
  onChange: (f: File | null) => void;
}) {
  const previewUrl = file
    ? URL.createObjectURL(file)
    : existing
    ? existing.startsWith("http")
      ? existing
      : `http://localhost:8000${existing}`
    : null;

  return (
    <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50">
      <p className="text-xs font-semibold text-slate-700 mb-2">{label}</p>
      {previewUrl ? (
        <div className="relative w-full h-24 border border-slate-200 bg-white">
          <img src={previewUrl} alt={label} className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange(null)}
            title="Remove image"
            className="absolute -top-2 -right-2 z-20 w-6 h-6 rounded-full bg-red-600 text-white border-2 border-white shadow flex items-center justify-center hover:bg-red-700"
          >
            <X size={12} />
          </button>
        </div>
      ) : (
        <label className="h-24 border-2 border-dashed border-slate-200 rounded-lg flex flex-col items-center justify-center gap-1 text-xs text-slate-400 cursor-pointer hover:border-slate-400 bg-white">
          <Upload size={16} />
          <span>Upload Image</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onChange(e.target.files?.[0] || null)}
          />
        </label>
      )}
    </div>
  );
}
