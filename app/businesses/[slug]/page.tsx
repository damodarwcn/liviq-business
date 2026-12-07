"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  BadgeCheck,
  Calendar,
  Flag,
  MapPin,
  Phone,
  ShieldAlert,
  Star,
} from "lucide-react";
import { API_BASE_URL, apiRequest, getAuthToken, resolveMediaUrl } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";
import { PublicShell } from "@/components/PublicShell";
import { formatServicePrice } from "@/lib/serviceCategoryFields";

const MEDIA_BASE = API_BASE_URL.replace(/\/api\/v1\/?$/, "");
const DUMMY_BANNER_IMAGE =
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80";

export default function BusinessDetailPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-400">Loading...</div>}>
      <BusinessDetailInner />
    </Suspense>
  );
}

function BusinessDetailInner() {
  const { slug } = useParams<{ slug: string }>();
  const [business, setBusiness] = useState<any | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Appointment form
  const [serviceId, setServiceId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [notes, setNotes] = useState("");

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  // Report & Claim modals
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Inaccurate Information");
  const [reportDesc, setReportDesc] = useState("");
  const [claimOpen, setClaimOpen] = useState(false);
  const [claimantName, setClaimantName] = useState("");
  const [claimantEmail, setClaimantEmail] = useState("");
  const [claimantPhone, setClaimantPhone] = useState("");
  const [businessRole, setBusinessRole] = useState("Owner");
  const [claimPanVat, setClaimPanVat] = useState("");
  const [claimRegNo, setClaimRegNo] = useState("");
  const [claimProof, setClaimProof] = useState<File | null>(null);
  const [claimNotes, setClaimNotes] = useState("");
  const [claiming, setClaiming] = useState(false);

  const loadBusiness = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ data: { business: any; reviews: { data: any[] } | null } }>(
        `/businesses/${slug}`
      );
      setBusiness(res.data.business);
      setReviews(res.data.reviews?.data || []);
    } catch (err: any) {
      notify.error(err.message || "Business not found");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadBusiness();
    if (getAuthToken()) {
      apiRequest<{ data: { user: { name?: string; email?: string; phone?: string } } }>("/auth/me")
        .then((res) => {
          const u = res.data?.user;
          if (u) {
            if (u.name) setClaimantName(u.name);
            if (u.email) setClaimantEmail(u.email);
            if (u.phone) setClaimantPhone(u.phone);
          }
        })
        .catch(() => {});
    }
  }, [loadBusiness]);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business) return;
    try {
      await apiRequest(`/businesses/${business.id}/appointments`, {
        method: "POST",
        body: JSON.stringify({
          service_id: serviceId ? Number(serviceId) : null,
          customer_name: customerName,
          customer_phone: customerPhone,
          appointment_date: appointmentDate,
          notes,
        }),
      });
      notify.success("Appointment requested!");
      setCustomerName("");
      setCustomerPhone("");
      setAppointmentDate("");
      setNotes("");
    } catch (err: any) {
      notify.error(err.message);
    }
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!getAuthToken()) {
      notify.error("Please sign in to leave a review");
      return;
    }
    try {
      await apiRequest(`/businesses/${business.id}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating, comment }),
      });
      notify.success("Review submitted!");
      setComment("");
      loadBusiness();
    } catch (err: any) {
      notify.error(err.message);
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest(`/businesses/${business.id}/report`, {
        method: "POST",
        body: JSON.stringify({ reason: reportReason, description: reportDesc }),
      });
      notify.success("Report submitted");
      setReportOpen(false);
      setReportDesc("");
    } catch (err: any) {
      notify.error(err.message);
    }
  };

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimantName.trim() || !claimantEmail.trim() || !claimantPhone.trim() || !claimNotes.trim()) {
      notify.error("Please fill in all required claim fields");
      return;
    }

    const fd = new FormData();
    fd.append("claimant_name", claimantName.trim());
    fd.append("claimant_email", claimantEmail.trim());
    fd.append("claimant_phone", claimantPhone.trim());
    fd.append("business_role", businessRole);
    if (claimPanVat.trim()) fd.append("pan_vat_number", claimPanVat.trim());
    if (claimRegNo.trim()) fd.append("registration_number", claimRegNo.trim());
    fd.append("notes", claimNotes.trim());
    if (claimProof) fd.append("proof_document", claimProof);

    setClaiming(true);
    try {
      const res = await apiRequest<{ message?: string }>(`/businesses/${business.id}/claim`, {
        method: "POST",
        body: fd,
        isFormData: true,
      });
      notify.success(
        res.message ||
          "Claim request submitted! Once Superadmin approves, this business will appear in your dashboard."
      );
      setClaimOpen(false);
      setClaimNotes("");
      setClaimProof(null);
    } catch (err: any) {
      notify.error(err.message);
    } finally {
      setClaiming(false);
    }
  };

  if (loading) {
    return (
      <PublicShell>
        <div className="max-w-6xl mx-auto p-6 space-y-4">
          <div className="h-48 bg-slate-200/70 rounded-2xl animate-pulse" />
          <div className="h-24 bg-slate-200/70 rounded-2xl animate-pulse" />
        </div>
      </PublicShell>
    );
  }

  if (!business) {
    return (
      <PublicShell>
        <div className="p-12 text-center text-sm text-slate-500">Business not found.</div>
      </PublicShell>
    );
  }

  const coverSrc = business.cover_image
    ? business.cover_image.startsWith("http")
      ? business.cover_image
      : `${MEDIA_BASE}${business.cover_image}`
    : DUMMY_BANNER_IMAGE;

  const logoSrc = business.logo
    ? business.logo.startsWith("http")
      ? business.logo
      : `${MEDIA_BASE}${business.logo}`
    : null;

  return (
    <PublicShell>
      {/* Banner & Overlapping Circular Logo Profile Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto pt-5 px-6">
          <div
            style={{
              backgroundColor: "#452669",
              backgroundImage: `url(${coverSrc})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
            className="h-48 sm:h-64 w-full relative z-0 rounded-2xl overflow-hidden shadow-sm"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#241138]/75 via-[#452669]/25 to-transparent" />
            <div className="absolute top-4 left-4 z-10">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-[#5C3B85] shadow-sm backdrop-blur-sm">
                {business.category?.name || business.custom_category_name || "Business"}
              </span>
            </div>
          </div>

          <div className="pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-2">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <div className="-mt-12 sm:-mt-14 relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-white bg-white shadow-lg overflow-hidden flex items-center justify-center shrink-0">
                  {logoSrc ? (
                    <img src={logoSrc} alt={business.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#5C3B85] to-[#7A3A74] flex items-center justify-center">
                      <span className="text-3xl font-bold text-white">
                        {business.name?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <div className="pt-2 sm:pt-3">
                  <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2 flex-wrap">
                    {business.name}
                    {business.verification_status === "verified" && (
                      <BadgeCheck size={20} className="text-emerald-600" />
                    )}
                    {!business.is_claimed && (
                      <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-[#F3EBF9] text-[#5C3B85] border border-[#DEC9EE]">
                        Unclaimed
                      </span>
                    )}
                  </h1>
                  <div className="flex flex-wrap gap-4 mt-1.5 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} className="text-[#5C3B85]" /> {business.full_address || "Nepal"}
                    </span>
                    {business.phone && (
                      <span className="flex items-center gap-1">
                        <Phone size={14} className="text-[#5C3B85]" /> {business.phone}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 sm:pt-0">
                {!business.is_claimed && (
                  <button
                    type="button"
                    onClick={() => setClaimOpen(true)}
                    className="px-4 py-2 text-xs font-semibold bg-[#5C3B85] hover:bg-[#452669] text-white rounded-lg transition shadow-sm"
                  >
                    Claim This Business
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold border border-slate-200 rounded-lg text-slate-600 hover:border-[#5C3B85] hover:text-[#5C3B85] transition"
                >
                  <Flag size={13} /> Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6">
            <h2 className="text-base font-bold text-slate-900 mb-2">About {business.name}</h2>
            <div
              className="text-sm text-slate-700 leading-relaxed prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{
                __html: business.description || "<p>No description provided yet.</p>",
              }}
            />
          </div>

          {/* Services */}
          <div className="bg-white p-6">
            <h2 className="text-lg font-bold mb-4">Services</h2>
            {(business.services || []).length === 0 ? (
              <p className="text-xs text-slate-400">No services listed yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {business.services.map((s: any) => {
                  const imgUrl = resolveMediaUrl(s.image);
                  const priceLabel = formatServicePrice(s);
                  const metaEntries = Object.entries(s.metadata || {}).filter(
                    ([, v]) => v !== null && v !== ""
                  );
                  return (
                    <div key={s.id} className="bg-slate-50/70 border border-slate-100 rounded-xl overflow-hidden flex flex-col">
                      {imgUrl && (
                        <img
                          src={imgUrl}
                          alt={s.name}
                          className="w-full h-36 object-cover"
                        />
                      )}
                      <div className="p-4 space-y-2 flex-1">
                        <div className="flex justify-between items-start gap-2">
                          <h3 className="font-semibold text-sm text-slate-900">{s.name}</h3>
                          {priceLabel && (
                            <span className="text-xs font-bold text-[#5C3B85] shrink-0">
                              {priceLabel}
                            </span>
                          )}
                        </div>
                        {s.duration_minutes && (
                          <p className="text-[11px] text-slate-500">Duration: {s.duration_minutes} mins</p>
                        )}
                        {s.description && (
                          <p className="text-xs text-slate-600 leading-relaxed">{s.description}</p>
                        )}
                        {metaEntries.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {metaEntries.map(([k, v]) => (
                              <span
                                key={k}
                                className="px-2 py-0.5 text-[10px] bg-white border border-slate-200 text-slate-700 rounded-md"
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

          {/* Reviews */}
          {business.reviews_enabled ? (
            <div className="bg-white p-6 space-y-5">
              <h2 className="text-lg font-bold">Customer Reviews</h2>
              <form onSubmit={handleReview} className="space-y-3 pb-5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold">Rating:</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className="p-0.5"
                    >
                      <Star
                        size={18}
                        className={n <= rating ? "text-amber-500 fill-amber-500" : "text-slate-300"}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold"
                >
                  Submit Review
                </button>
              </form>

              <div className="space-y-3">
                {reviews.length === 0 ? (
                  <p className="text-xs text-slate-400">No reviews yet.</p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="bg-slate-50/70 p-4">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <strong>{rev.user?.name || "Customer"}</strong>
                        <span className="text-amber-600 font-semibold">★ {rev.rating}/5</span>
                      </div>
                      <p className="text-sm text-slate-700">{rev.comment}</p>
                      {rev.reply && (
                        <div className="mt-2 p-2.5 bg-white text-xs text-slate-600">
                          <strong>Owner Reply:</strong> {rev.reply}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 text-xs text-slate-400">
              Reviews are disabled by the business owner.
            </div>
          )}
        </div>

        {/* Appointment Booking Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-6">
            <h2 className="text-base font-bold flex items-center gap-2 mb-4">
              <Calendar size={17} className="text-[#5C3B85]" /> Book an Appointment
            </h2>
            {business.appointments_enabled ? (
              <form onSubmit={handleBookAppointment} className="space-y-3">
                {business.services?.length > 0 && (
                  <select
                    value={serviceId}
                    onChange={(e) => setServiceId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="">General Inquiry / Any Service</option>
                    {business.services.map((s: any) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                )}
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Full Name *"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone Number *"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
                <input
                  type="date"
                  required
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Notes (optional)"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#5C3B85] hover:bg-[#452669] text-white text-sm font-semibold rounded-lg transition"
                >
                  Request Appointment
                </button>
              </form>
            ) : (
              <p className="text-xs text-slate-400">Appointments are disabled.</p>
            )}
          </div>
        </div>
      </main>

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleReport}
            className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 border border-slate-200"
          >
            <h3 className="font-bold flex items-center gap-2">
              <ShieldAlert size={18} className="text-[#5C3B85]" /> Report Business
            </h3>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            >
              <option>Inaccurate Information</option>
              <option>Spam or Fake Listing</option>
              <option>Inappropriate Content</option>
              <option>Closed Permanently</option>
            </select>
            <textarea
              rows={3}
              value={reportDesc}
              onChange={(e) => setReportDesc(e.target.value)}
              placeholder="Provide details..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="px-4 py-2 text-xs border border-slate-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#5C3B85] hover:bg-[#452669] text-white rounded-lg transition"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Claim Modal */}
      {claimOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleClaim}
            className="bg-white rounded-2xl p-6 max-w-lg w-full space-y-4 border border-slate-200 my-8"
          >
            <div>
              <h3 className="font-bold text-base text-slate-900">Claim {business.name}</h3>
              <p className="text-xs text-slate-500 mt-1">
                Submit your ownership details for Superadmin verification. If you already have an account on Liviq, enter your registered email or phone and this business will be linked to your account once approved.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Full Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={claimantName}
                  onChange={(e) => setClaimantName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Role <span className="text-red-600">*</span>
                </label>
                <select
                  value={businessRole}
                  onChange={(e) => setBusinessRole(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Owner">Owner</option>
                  <option value="Co-Founder">Co-Founder</option>
                  <option value="Manager">Manager</option>
                  <option value="Authorized Representative">Authorized Representative</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-red-600">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={claimantEmail}
                  onChange={(e) => setClaimantEmail(e.target.value)}
                  placeholder="you@business.com"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={claimantPhone}
                  onChange={(e) => setClaimantPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  PAN / VAT Number
                </label>
                <input
                  type="text"
                  value={claimPanVat}
                  onChange={(e) => setClaimPanVat(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Registration Number
                </label>
                <input
                  type="text"
                  value={claimRegNo}
                  onChange={(e) => setClaimRegNo(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Proof Document (Registration / PAN / Citizenship)
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setClaimProof(e.target.files?.[0] || null)}
                className="text-xs w-full"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Verification Notes <span className="text-red-600">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={claimNotes}
                onChange={(e) => setClaimNotes(e.target.value)}
                placeholder="Explain your relationship to this business and any helpful verification details..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setClaimOpen(false)}
                className="px-4 py-2 text-xs font-semibold border border-slate-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={claiming}
                className="px-4 py-2 text-xs font-semibold bg-[#5C3B85] hover:bg-[#452669] disabled:opacity-50 text-white rounded-lg transition"
              >
                {claiming ? "Submitting..." : "Submit Claim"}
              </button>
            </div>
          </form>
        </div>
      )}
    </PublicShell>
  );
}
