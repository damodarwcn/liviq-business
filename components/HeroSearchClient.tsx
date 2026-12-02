"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BadgeCheck, MapPin, Search, Star } from "lucide-react";
import { apiRequest } from "@/components/shared/apiClient";
import { SearchableSelect } from "@/components/SearchableSelect";

interface HeroSearchClientProps {
  settings: Record<string, string>;
  categories: Array<{ id: number; name: string; slug: string }>;
}

export function HeroSearchClient({ settings, categories }: HeroSearchClientProps) {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searching, setSearching] = useState(false);

  const heroBg = settings.hero_image
    ? settings.hero_image.startsWith("http")
      ? settings.hero_image
      : `http://localhost:8000${settings.hero_image}`
    : null;

  const handleHeroSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    setSearching(true);
    try {
      const params = new URLSearchParams({
        ...(search ? { search } : {}),
        ...(categoryId ? { category_id: categoryId } : {}),
      });
      const res = await apiRequest<{ data: any[] }>(`/businesses?${params.toString()}`);
      setBusinesses(res.data || []);
      document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
    } finally {
      setSearching(false);
    }
  };

  return (
    <>
      <section
        style={{
          backgroundColor: "#5C3B85",
          backgroundImage: heroBg
            ? `linear-gradient(rgba(69, 38, 105, 0.78), rgba(92, 59, 133, 0.85)), url(${heroBg})`
            : "linear-gradient(135deg, #452669 0%, #5C3B85 55%, #7A3A74 100%)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        className="text-white py-28 sm:py-36 min-h-[460px] flex items-center px-4"
      >
        <div className="max-w-4xl mx-auto w-full text-center space-y-6">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold bg-white/15 text-[#E9D5FF] border border-white/20">
            {settings.hero_badge || "Verified Local Directory across Nepal"}
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            {settings.hero_title || "Discover & Book Trusted Local Businesses"}
          </h1>
          <p className="text-sm sm:text-base text-white/85 max-w-2xl mx-auto">
            {settings.hero_subtitle ||
              "Explore verified cafes, clinics, salons, and service providers. Book appointments, watch business stories, and read authentic reviews."}
          </p>

          <form
            onSubmit={handleHeroSearch}
            className="bg-white text-slate-900 rounded-2xl p-2 shadow-xl flex flex-col md:flex-row items-stretch md:items-center gap-2 text-left max-w-3xl mx-auto"
          >
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search business, service, or location..."
                className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl bg-white border-0 focus:outline-none"
              />
            </div>
            <div className="hidden md:block w-px h-7 bg-slate-200 shrink-0" />
            <div className="md:w-56 shrink-0">
              <SearchableSelect
                options={categories.map((c) => ({ id: c.id, name: c.name }))}
                value={categoryId}
                onChange={setCategoryId}
                placeholder="Search category..."
                borderless
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              style={{ backgroundColor: "#7A3A74" }}
              className="shrink-0 whitespace-nowrap py-3 px-5 text-sm font-semibold text-white rounded-xl hover:opacity-90 flex items-center justify-center gap-2 transition"
            >
              <Search size={15} /> {searching ? "Searching..." : "Find Business"}
            </button>
          </form>
        </div>
      </section>

      {hasSearched && (
        <section id="businesses" className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Search Results</h2>
            <span className="text-xs text-slate-500">{businesses.length} listings</span>
          </div>

          {businesses.length === 0 ? (
            <div className="border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-400">
              No businesses matched your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {businesses.map((b) => (
                <Link
                  key={b.id}
                  href={`/businesses/${b.slug}`}
                  className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-[#5C3B85] transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <span className="text-[11px] font-semibold text-[#7A3A74] uppercase">
                          {b.category?.name || b.custom_category_name || "Business"}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                          {b.name}
                          {b.verification_status === "verified" && (
                            <BadgeCheck size={16} className="text-emerald-600 shrink-0" />
                          )}
                        </h3>
                      </div>
                      {!b.is_claimed && (
                        <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          Unclaimed
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                      {b.description || "Explore services, reviews, and book appointments."}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1 truncate max-w-[70%]">
                      <MapPin size={13} className="shrink-0 text-[#5C3B85]" />
                      {b.full_address || "Nepal"}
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
        </section>
      )}
    </>
  );
}
