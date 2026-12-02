"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  ShieldCheck,
  Upload,
  User,
  X,
} from "lucide-react";
import { apiRequest, ApiError, setAuthToken } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";
import { NepaliAddressInput } from "@/components/shared/NepaliAddressInput";

const SLIDES = [
  {
    title: "Grow Your Verified Business Across Nepal",
    subtitle: "Reach thousands of customers searching for trusted local services every day.",
    gradient: "linear-gradient(135deg, #452669 0%, #5C3B85 55%, #7A3A74 100%)",
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Manage Appointments & Customer Reviews",
    subtitle: "Accept bookings online, track your calendar, and respond to verified customer reviews.",
    gradient: "linear-gradient(135deg, #3b2667 0%, #5C3B85 100%)",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Fast PAN/VAT Verification & Multi-Branch Control",
    subtitle: "Verify once and manage multiple businesses and services from one clean workspace.",
    gradient: "linear-gradient(135deg, #5C3B85 0%, #7A3A74 100%)",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
  },
];

export default function SharedAuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-slate-400">Loading...</div>}>
      <SharedAuthInner />
    </Suspense>
  );
}

function SharedAuthInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [slideIdx, setSlideIdx] = useState(0);

  const [mode, setMode] = useState<"login" | "register" | "verify" | "google_business">("login");
  const [role, setRole] = useState<"user" | "business">("business");
  const [step, setStep] = useState<1 | 2>(1);
  const [verifyPhoneOnly, setVerifyPhoneOnly] = useState(false);
  const [afterBusinessVerifyPhone, setAfterBusinessVerifyPhone] = useState(false);

  useEffect(() => {
    const qStep = searchParams.get("step");
    if (qStep === "google_onboarding") {
      setMode("google_business");
      setRole("business");
      setAfterBusinessVerifyPhone(true);
    } else if (qStep === "business_onboarding") {
      setMode("google_business");
      setRole("business");
      setAfterBusinessVerifyPhone(false);
    } else if (qStep === "verify_phone") {
      setMode("verify");
      setRole("business");
      setVerifyPhoneOnly(true);
    }
  }, [searchParams]);

  // Login fields
  const [loginId, setLoginId] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  // Business step 2 fields
  const [businessName, setBusinessName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [addressMeta, setAddressMeta] = useState<Record<string, any>>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);

  // OTP fields
  const [emailOtp, setEmailOtp] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [devOtps, setDevOtps] = useState<{ email?: string; phone?: string }>({});

  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((i) => (i + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const currentRegStep =
    mode === "verify" ? 3 : mode === "google_business" ? 2 : step;
  const regSteps =
    role === "business"
      ? [
          { num: 1, label: "Account" },
          { num: 2, label: "Business Info" },
          { num: 3, label: "Verify OTP" },
        ]
      : [
          { num: 1, label: "Account" },
          { num: 3, label: "Verify Email" },
        ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const res = await apiRequest<{
        data: { token: string; redirect_panel: string };
      }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ login: loginId, password: loginPassword }),
      });

      setAuthToken(res.data.token);
      notify.success("Signed in successfully");

      if (res.data.redirect_panel === "business") {
        router.push("/dashboard");
      } else if (res.data.redirect_panel === "superadmin") {
        window.location.href = "http://localhost:3001";
      } else {
        router.push("/");
      }
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.errors) setErrors(apiErr.errors);
      notify.error(apiErr.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (role === "business" && step === 1) {
      if (!name || !email || !phone || !password) {
        notify.error("Please fill all required account fields");
        return;
      }
      if (password !== passwordConfirm) {
        notify.error("Passwords do not match");
        return;
      }
      setStep(2);
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("name", name);
      fd.append("email", email);
      if (phone) fd.append("phone", phone);
      fd.append("password", password);
      fd.append("password_confirmation", passwordConfirm);
      fd.append("role", role);
      if (role === "business") {
        fd.append("business_name", businessName);
        fd.append("full_address", fullAddress);
        if (logoFile) fd.append("logo", logoFile);
        Object.entries(addressMeta).forEach(([k, v]) => {
          if (v !== null && v !== undefined && v !== "") fd.append(k, String(v));
        });
      }

      const res = await apiRequest<{
        data: {
          token: string;
          verification: {
            dev_email_otp?: string;
            dev_phone_otp?: string;
          };
        };
      }>("/auth/register", {
        method: "POST",
        body: fd,
        isFormData: true,
      });

      setAuthToken(res.data.token);
      setDevOtps({
        email: res.data.verification.dev_email_otp,
        phone: res.data.verification.dev_phone_otp,
      });
      notify.success("Account created! Please verify your OTP codes.");
      setMode("verify");
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.errors) setErrors(apiErr.errors);
      notify.error(apiErr.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleBusinessCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !fullAddress.trim()) {
      notify.error("Business name and address are required.");
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("name", businessName);
      fd.append("full_address", fullAddress);
      if (logoFile) fd.append("logo", logoFile);
      Object.entries(addressMeta).forEach(([k, v]) => {
        if (v !== null && v !== undefined && v !== "") fd.append(k, String(v));
      });

      await apiRequest("/business/dashboard/businesses", {
        method: "POST",
        body: fd,
        isFormData: true,
      });
      notify.success("Business details saved!");
      if (afterBusinessVerifyPhone) {
        setVerifyPhoneOnly(true);
        setMode("verify");
      } else {
        router.push("/dashboard");
      }
    } catch (err: any) {
      notify.error(err.message || "Failed to save business details");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const redirectUri = `${window.location.origin}/auth/google/callback`;
      const res = await apiRequest<{ url: string }>(
        `/auth/google/redirect?role=${role}&redirect_uri=${encodeURIComponent(redirectUri)}`
      );
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err: any) {
      notify.error(err.message || "Google sign-in unavailable");
      setLoading(false);
    }
  };

  const handleSendPhoneOtp = async () => {
    if (!phone.trim()) {
      notify.error("Please enter your phone number first.");
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest<{ data: { dev_otp?: string } }>("/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({ channel: "phone", phone }),
      });
      if (res.data?.dev_otp) {
        setDevOtps((prev) => ({ ...prev, phone: res.data.dev_otp }));
      }
      notify.success("OTP sent to your phone via SMS!");
    } catch (err: any) {
      notify.error(err.message || "Failed to send SMS OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtps = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!verifyPhoneOnly && emailOtp) {
        await apiRequest("/auth/verify-email", {
          method: "POST",
          body: JSON.stringify({ otp: emailOtp }),
        });
      }
      if (role === "business") {
        if (!phoneOtp.trim()) {
          notify.error("Please enter the phone OTP.");
          setLoading(false);
          return;
        }
        await apiRequest("/auth/verify-phone", {
          method: "POST",
          body: JSON.stringify({ otp: phoneOtp, phone: phone || undefined }),
        });
      }
      notify.success("Verification complete!");
      router.push(role === "business" ? "/dashboard" : "/");
    } catch (err: any) {
      notify.error(err.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const activeSlide = SLIDES[slideIdx];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left Half: Full-Height Image Slider */}
      <div
        className="hidden lg:flex relative flex-col justify-between p-10 text-white overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(rgba(69, 38, 105, 0.72), rgba(92, 59, 133, 0.85)), url(${activeSlide.image})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <Link href="/" className="text-xl font-bold tracking-tight flex items-center gap-2 z-10">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E9D5FF]" />
          Liviq Business
        </Link>

        <div className="z-10 max-w-md space-y-4">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-[#E9D5FF] border border-white/20">
            Nepal&apos;s Verified Business Network
          </span>
          <h2 className="text-3xl font-bold leading-tight">{activeSlide.title}</h2>
          <p className="text-sm text-white/85 leading-relaxed">{activeSlide.subtitle}</p>

          <div className="flex items-center justify-between pt-4">
            <div className="flex gap-2">
              {SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === slideIdx ? "w-8 bg-white" : "w-2.5 bg-white/40"
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSlideIdx((i) => (i - 1 + SLIDES.length) % SLIDES.length)}
                className="p-2 rounded-full bg-white/15 hover:bg-white/25 transition"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((i) => (i + 1) % SLIDES.length)}
                className="p-2 rounded-full bg-white/15 hover:bg-white/25 transition"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        <p className="text-xs text-white/70 z-10">© 2026 Liviq Business. All rights reserved.</p>
      </div>

      {/* Right Half: Stepper + Form */}
      <div className="flex flex-col justify-center p-6 sm:p-12 max-w-xl w-full mx-auto">
        <div className="lg:hidden mb-6">
          <Link href="/" className="text-lg font-bold text-[#5C3B85]">
            Liviq Business
          </Link>
        </div>

        {/* Top Registration Steps */}
        {(mode === "register" || mode === "verify" || mode === "google_business") && (
          <div className="mb-7">
            <div className="flex items-center justify-between">
              {regSteps.map((s, idx) => {
                const done = currentRegStep > s.num;
                const active = currentRegStep === s.num;
                return (
                  <React.Fragment key={s.num}>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center border ${
                          done
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : active
                            ? "bg-[#5C3B85] border-[#5C3B85] text-white"
                            : "bg-white border-slate-300 text-slate-400"
                        }`}
                      >
                        {done ? <Check size={14} /> : idx + 1}
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          active || done ? "text-slate-900" : "text-slate-400"
                        }`}
                      >
                        {s.label}
                      </span>
                    </div>
                    {idx < regSteps.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 mx-3 ${
                          done ? "bg-emerald-600" : "bg-slate-200"
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {/* Role Selector */}
        {mode !== "verify" && mode !== "google_business" && (
          <div className="mb-5">
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Select Account Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setRole("business");
                  setStep(1);
                }}
                className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                  role === "business"
                    ? "border-[#5C3B85] bg-[#5C3B85] text-white"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Building2 size={18} />
                <div>
                  <p className="text-xs font-bold">Business Owner</p>
                  <p className="text-[10px] opacity-80">Manage business & services</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole("user");
                  setStep(1);
                }}
                className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                  role === "user"
                    ? "border-[#5C3B85] bg-[#5C3B85] text-white"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <User size={18} />
                <div>
                  <p className="text-xs font-bold">Normal User</p>
                  <p className="text-[10px] opacity-80">Book & review businesses</p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Mode Tabs */}
        {mode !== "verify" && mode !== "google_business" && (
          <div className="flex border-b border-slate-200 mb-6 text-sm font-semibold">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 pb-2.5 border-b-2 transition ${
                mode === "login"
                  ? "border-[#5C3B85] text-[#5C3B85]"
                  : "border-transparent text-slate-400"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setStep(1);
              }}
              className={`flex-1 pb-2.5 border-b-2 transition ${
                mode === "register"
                  ? "border-[#5C3B85] text-[#5C3B85]"
                  : "border-transparent text-slate-400"
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email or Phone <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="owner@liviq.com"
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg"
              />
              {errors.login && <p className="text-xs text-red-600 mt-1">{errors.login[0]}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password <span className="text-red-600">*</span>
              </label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: "#7A3A74" }}
              className="w-full py-2.5 text-white text-sm font-semibold rounded-lg hover:opacity-90"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        )}

        {mode === "register" && (
          <form onSubmit={handleRegister} className="space-y-4">
            {step === 1 ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email[0]}</p>}
                </div>
                {role === "business" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="98XXXXXXXX"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone[0]}</p>}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Confirm <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="password"
                      value={passwordConfirm}
                      onChange={(e) => setPasswordConfirm(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  style={{ backgroundColor: "#7A3A74" }}
                  className="w-full py-2.5 text-white text-sm font-semibold rounded-lg hover:opacity-90"
                >
                  {role === "business" ? "Next: Business Details" : loading ? "Creating..." : "Sign Up"}
                </button>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Business Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Business Address (Nepali Address Suggestions) <span className="text-red-600">*</span>
                  </label>
                  <NepaliAddressInput
                    value={fullAddress}
                    onChange={setFullAddress}
                    onSelectSuggestion={(item) =>
                      setAddressMeta({
                        province_id: item.province_id,
                        province_name: item.province_name,
                        district_id: item.district_id,
                        district_name: item.district_name,
                        municipality_id: item.municipality_id,
                        municipality_name: item.municipality_name,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Business Logo (optional)
                  </label>
                  <LogoFileInput file={logoFile} onChange={setLogoFile} />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-medium"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    style={{ backgroundColor: "#7A3A74" }}
                    className="flex-1 py-2.5 text-white text-sm font-semibold rounded-lg hover:opacity-90"
                  >
                    {loading ? "Registering..." : "Complete Registration"}
                  </button>
                </div>
              </>
            )}
          </form>
        )}

        {mode === "google_business" && (
          <form onSubmit={handleGoogleBusinessCreate} className="space-y-4">
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
              Google account connected! Add your first business details to continue.
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Business Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Himalayan Java & Bakery"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Business Address (Nepali Address Suggestions) <span className="text-red-600">*</span>
              </label>
              <NepaliAddressInput
                value={fullAddress}
                onChange={setFullAddress}
                onSelectSuggestion={(item) =>
                  setAddressMeta({
                    province_id: item.province_id,
                    province_name: item.province_name,
                    district_id: item.district_id,
                    district_name: item.district_name,
                    municipality_id: item.municipality_id,
                    municipality_name: item.municipality_name,
                  })
                }
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Business Logo (optional)
              </label>
              <LogoFileInput file={logoFile} onChange={setLogoFile} />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: "#7A3A74" }}
              className="w-full py-2.5 text-white text-sm font-semibold rounded-lg hover:opacity-90"
            >
              {loading ? "Saving..." : afterBusinessVerifyPhone ? "Next: Verify Phone Number" : "Save & Go to Dashboard"}
            </button>
          </form>
        )}

        {mode === "verify" && (
          <form onSubmit={handleVerifyOtps} className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-600 font-semibold text-sm">
              <ShieldCheck size={18} /> Verify Your Contact Details
            </div>
            {(devOtps.email || devOtps.phone) && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
                Dev OTPs — {devOtps.email && <>Email: <strong>{devOtps.email}</strong>{" "}</>}
                {devOtps.phone && <>Phone: <strong>{devOtps.phone}</strong></>}
              </div>
            )}
            {!verifyPhoneOnly && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  <Mail size={13} className="inline mr-1" /> Email OTP <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={emailOtp}
                  onChange={(e) => setEmailOtp(e.target.value)}
                  placeholder="6-digit code"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            )}
            {role === "business" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    <Phone size={13} className="inline mr-1" /> Phone Number <span className="text-red-600">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="98XXXXXXXX"
                      className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={handleSendPhoneOtp}
                      disabled={loading}
                      className="px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 shrink-0"
                    >
                      Send OTP
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone OTP (via Sparrow SMS) <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={phoneOtp}
                    onChange={(e) => setPhoneOtp(e.target.value)}
                    placeholder="6-digit SMS code"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: "#7A3A74" }}
              className="w-full py-2.5 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2"
            >
              <CheckCircle2 size={16} /> Verify & Continue
            </button>
          </form>
        )}

        {mode !== "verify" && mode !== "google_business" && (
          <div className="mt-6 pt-5 border-t border-slate-100">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-2.5 px-4 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-2.5 transition"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
              </svg>
              <span>Continue with Google ({role === "business" ? "Business" : "User"})</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function LogoFileInput({
  file,
  onChange,
}: {
  file: File | null;
  onChange: (f: File | null) => void;
}) {
  const preview = file ? URL.createObjectURL(file) : null;
  return preview ? (
    <div className="relative w-20 h-20">
      <div className="w-20 h-20 rounded-full border-2 border-slate-200 overflow-hidden bg-slate-50">
        <img src={preview} alt="Logo preview" className="w-full h-full object-cover" />
      </div>
      <button
        type="button"
        onClick={() => onChange(null)}
        className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-red-600 text-white border-2 border-white shadow flex items-center justify-center"
      >
        <X size={12} />
      </button>
    </div>
  ) : (
    <label className="h-24 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-1 text-xs text-slate-500 cursor-pointer hover:border-[#5C3B85] bg-slate-50/40">
      <Upload size={18} className="text-slate-400" />
      <span>Upload Business Logo</span>
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] || null)}
      />
    </label>
  );
}
