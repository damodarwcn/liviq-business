"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { apiRequest } from "@/components/shared/apiClient";

export default function DynamicCustomPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-400">Loading...</div>}>
      <DynamicCustomPageInner />
    </Suspense>
  );
}

function DynamicCustomPageInner() {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<any | null>(null);

  useEffect(() => {
    apiRequest<{ data: any }>(`/shared/pages/${slug}?module=business`)
      .then((res) => setPage(res.data))
      .catch(() => setPage(null));
  }, [slug]);

  return (
    <PublicShell>
      <main className="max-w-3xl mx-auto p-6 sm:py-12">
        {page ? (
          <article className="space-y-4">
            <h1 className="text-3xl font-bold text-slate-900">{page.title}</h1>
            <div
              className="prose prose-slate max-w-none pt-4"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          </article>
        ) : (
          <p className="text-sm text-slate-400">Loading page...</p>
        )}
      </main>
    </PublicShell>
  );
}
