"use client";

import React, { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiRequest, setAuthToken } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";

export default function GoogleCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Signing in with Google...</div>}>
      <GoogleCallbackInner />
    </Suspense>
  );
}

function GoogleCallbackInner() {
  const router = useRouter();
  const params = useSearchParams();
  const hasExchangedRef = useRef(false);

  useEffect(() => {
    if (hasExchangedRef.current) return;
    hasExchangedRef.current = true;

    const code = params.get("code");
    const state = params.get("state");

    if (!code) {
      notify.error("Google sign-in was cancelled or failed.");
      router.replace("/auth");
      return;
    }

    (async () => {
      try {
        const res = await apiRequest<{
          data: {
            token: string;
            redirect_panel: string;
            needs_business_onboarding?: boolean;
            verification: { phone_verified: boolean; phone_required: boolean };
          };
        }>("/auth/google/callback", {
          method: "POST",
          body: JSON.stringify({
            code,
            state,
            redirect_uri: `${window.location.origin}/auth/google/callback`,
          }),
        });

        setAuthToken(res.data.token);
        notify.success("Signed in with Google!");

        const needsBusiness = Boolean(res.data.needs_business_onboarding);
        const needsPhone = res.data.verification.phone_required && !res.data.verification.phone_verified;

        if (needsBusiness && needsPhone) {
          router.replace("/auth?step=google_onboarding");
          return;
        }
        if (needsBusiness) {
          router.replace("/auth?step=business_onboarding");
          return;
        }
        if (needsPhone) {
          router.replace("/auth?step=verify_phone");
          return;
        }

        if (res.data.redirect_panel === "business") {
          router.replace("/dashboard");
        } else if (res.data.redirect_panel === "superadmin") {
          window.location.href = "http://localhost:3001";
        } else {
          router.replace("/");
        }
      } catch (err: any) {
        notify.error(err.message || "Google authentication failed");
        router.replace("/auth");
      }
    })();
  }, [params, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white text-sm text-slate-600">
      Completing Google sign-in...
    </div>
  );
}
