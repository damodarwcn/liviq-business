"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { apiRequest } from "@/components/shared/apiClient";
import { DynamicIcon } from "@/components/shared/IconPicker";

export default function AllCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ data: any[] }>("/shared/categories?module=business")
      .then((res) => setCategories(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <Link href="/" className="text-xs font-semibold text-[#5C3B85] hover:underline">
              ← Back to Home
            </Link>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">All Business Categories</h1>
          </div>
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#5C3B85]"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-28 bg-slate-200/70 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-400">
            No categories matched your search.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {filtered.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="p-5 rounded-xl border border-slate-200 bg-white hover:border-[#5C3B85] hover:bg-[#5C3B85]/5 text-center transition group"
              >
                <div className="w-11 h-11 rounded-xl bg-[#5C3B85]/10 text-[#5C3B85] flex items-center justify-center mx-auto mb-2.5 group-hover:bg-[#5C3B85] group-hover:text-white transition">
                  <DynamicIcon name={cat.icon} size={20} />
                </div>
                <p className="text-xs font-semibold text-slate-800">{cat.name}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
