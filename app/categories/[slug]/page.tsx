"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BadgeCheck, MapPin, Star } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { apiRequest } from "@/components/shared/apiClient";

export default function CategoryBusinessesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-400">Loading...</div>}>
      <CategoryBusinessesInner />
    </Suspense>
  );
}

function CategoryBusinessesInner() {
  const { slug } = useParams<{ slug: string }>();
  const [category, setCategory] = useState<any | null>(null);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const cats = await apiRequest<{ data: any[] }>("/shared/categories?module=business");
        const found = (cats.data || []).find((c) => c.slug === slug);
        setCategory(found || null);
        if (found) {
          const bRes = await apiRequest<{ data: any[] }>(`/businesses?category_id=${found.id}`);
          setBusinesses(bRes.data || []);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-6">
          <Link href="/" className="text-xs font-semibold text-[#5C3B85] hover:underline">
            ← Back to Home
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">
            {category?.name || "Category"} Businesses
          </h1>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-400">Loading listings...</div>
        ) : businesses.length === 0 ? (
          <div className="border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-400">
            No businesses found in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {businesses.map((b) => (
              <Link
                key={b.id}
                href={`/businesses/${b.slug}`}
                className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-[#5C3B85] transition"
              >
                <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
                  {b.name}
                  {b.verification_status === "verified" && (
                    <BadgeCheck size={16} className="text-emerald-600" />
                  )}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2 mt-1">{b.description}</p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1 truncate">
                    <MapPin size={13} className="text-[#5C3B85]" /> {b.full_address || "Nepal"}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-slate-800">
                    <Star size={13} className="text-amber-500 fill-amber-500" />
                    {b.reviews_avg_rating ? Number(b.reviews_avg_rating).toFixed(1) : "New"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
