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
import { apiRequest, getAuthToken } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";
import { PublicShell } from "@/components/PublicShell";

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
  const [claimNotes, setClaimNotes] = useState("");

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
    if (!getAuthToken()) {
      notify.error("Please sign in first to claim this business");
      return;
    }
    try {
      await apiRequest(`/businesses/${business.id}/claim`, {
        method: "POST",
        body: JSON.stringify({ notes: claimNotes }),
      });
      notify.success("Claim request submitted for Superadmin review");
      setClaimOpen(false);
    } catch (err: any) {
      notify.error(err.message);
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
      : `http://localhost:8000${business.cover_image}`
    : null;

  const logoSrc = business.logo
    ? business.logo.startsWith("http")
      ? business.logo
      : `http://localhost:8000${business.logo}`
    : null;

  return (
    <PublicShell>
      {/* YouTube / X Style Banner & Overlapping Logo Profile Header */}
      <div className="bg-white">
        <div className="max-w-6xl mx-auto pt-4 px-6">
          <div
            style={{
              backgroundColor: "#5C3B85",
              backgroundImage: coverSrc ? `url(${coverSrc})` : "linear-gradient(135deg, #452669 0%, #5C3B85 60%, #7A3A74 100%)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
            className="h-44 sm:h-56 w-full relative z-0"
          />
          <div className="pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 relative z-10 px-2">
              <div className="flex items-end gap-4">
                <div className="w-24 h-24 border-4 border-white bg-white shadow-md overflow-hidden flex items-center justify-center shrink-0">
                  {logoSrc ? (
                    <img src={logoSrc} alt={business.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl font-bold text-[#5C3B85]">
                      {business.name?.charAt(0)?.toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="pt-12 sm:pt-0">
                  <span className="text-[11px] font-semibold text-[#7A3A74] uppercase">
                    {business.category?.name || business.custom_category_name || "Business"}
                  </span>
                  <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                    {business.name}
                    {business.verification_status === "verified" && (
                      <BadgeCheck size={20} className="text-emerald-600" />
                    )}
                  </h1>
                  <div className="flex flex-wrap gap-4 mt-1 text-xs text-slate-600">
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

              <div className="flex items-center gap-2">
                {!business.is_claimed && (
                  <button
                    type="button"
                    onClick={() => setClaimOpen(true)}
                    className="px-3.5 py-2 text-xs font-semibold bg-amber-500 text-white rounded-lg"
                  >
                    Claim This Business
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold border border-slate-200 rounded-lg text-slate-600 hover:text-red-600"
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {business.services.map((s: any) => (
                  <div key={s.id} className="bg-slate-50/70 p-4">
                    <div className="flex justify-between items-start">
                      <h3 className="font-semibold text-sm">{s.name}</h3>
                      {s.price && (
                        <span className="text-xs font-bold text-red-600">
                          {s.price_unit || "NPR"} {s.price}
                        </span>
                      )}
                    </div>
                    {s.description && (
                      <p className="text-xs text-slate-500 mt-1">{s.description}</p>
                    )}
                  </div>
                ))}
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
              <Calendar size={17} className="text-red-600" /> Book an Appointment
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
                  className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg"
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
              <ShieldAlert size={18} className="text-red-600" /> Report Business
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
                className="px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded-lg"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Claim Modal */}
      {claimOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleClaim}
            className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 border border-slate-200"
          >
            <h3 className="font-bold">Claim {business.name}</h3>
            <p className="text-xs text-slate-500">
              Provide ownership notes or PAN/VAT details so Superadmin can verify your claim.
            </p>
            <textarea
              rows={3}
              required
              value={claimNotes}
              onChange={(e) => setClaimNotes(e.target.value)}
              placeholder="Explain your ownership & contact info..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setClaimOpen(false)}
                className="px-4 py-2 text-xs border border-slate-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                Submit Claim
              </button>
            </div>
          </form>
        </div>
      )}
    </PublicShell>
  );
}
