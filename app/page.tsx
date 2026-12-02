import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { HeroSearchClient } from "@/components/HeroSearchClient";
import { DynamicIcon } from "@/components/shared/IconPicker";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

async function fetchJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

async function HomeContent() {
  const [settingsRes, catsRes, storiesRes, blogsRes] = await Promise.all([
    fetchJson<{ data: Record<string, string> }>("/shared/settings?module=business", { data: {} }),
    fetchJson<{ data: any[] }>("/shared/categories?module=business&home_only=true", { data: [] }),
    fetchJson<{ data: any[] }>("/shared/stories", { data: [] }),
    fetchJson<{ data: any[] }>("/shared/blogs?module=business&per_page=3", { data: [] }),
  ]);

  const settings = settingsRes.data || {};
  const categories = catsRes.data || [];
  const stories = storiesRes.data || [];
  const blogs = blogsRes.data || [];

  return (
    <>
      <HeroSearchClient settings={settings} categories={categories} />

      {/* Categories — 5 per row + Screenshot-matched Header */}
      <section id="categories" className="bg-[#FFF9F5] border-b border-slate-100 py-14">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#141E30] tracking-tight">
                Browse Business Categories
              </h2>
              <p className="text-sm text-slate-500 mt-1.5">
                Find trusted companies, local providers, and essential commercial services.
              </p>
            </div>
            <div className="flex items-center gap-5 shrink-0">
              <Link
                href="/#businesses"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#5C3B85] hover:underline"
              >
                All locations <ArrowRight size={13} />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#5C3B85] hover:underline"
              >
                All categories <ArrowRight size={13} />
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.slice(0, 10).map((cat: any) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="p-5 rounded-xl border border-slate-200 bg-white hover:border-[#5C3B85] hover:bg-[#5C3B85]/5 text-center transition group"
              >
                <div className="w-11 h-11 rounded-xl bg-[#5C3B85]/10 text-[#5C3B85] flex items-center justify-center mx-auto mb-2.5 group-hover:bg-[#5C3B85] group-hover:text-white transition">
                  <DynamicIcon name={cat.icon} size={20} />
                </div>
                <p className="text-xs font-semibold text-slate-700 line-clamp-2">{cat.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Business Stories (9:16 Reels) */}
      {stories.length > 0 && (
        <section id="stories" className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-14">
          <div className="mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3E8FF] text-[#5C3B85] text-[11px] font-bold uppercase tracking-wider mb-3">
              <Play size={11} className="fill-[#5C3B85]" /> Real Stories • Real Growth
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#141E30] tracking-tight">
              Business Stories & Video Spotlights
            </h2>
            <p className="text-sm text-slate-500 mt-1.5">
              Watch inspiring video journeys, founder insights, and behind-the-scenes spotlights from thriving businesses on LIVIQ.
            </p>
          </div>
          <div className="flex gap-5 overflow-x-auto pb-2">
            {stories.map((st: any) => (
              <div
                key={st.id}
                className="relative shrink-0 w-56 sm:w-64 aspect-[9/16] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 group"
              >
                <video
                  src={
                    st.video_url?.startsWith("http")
                      ? st.video_url
                      : `http://localhost:8000${st.video_url}`
                  }
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition"
                  muted
                  playsInline
                  controls
                />
                <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent p-3 pointer-events-none">
                  <p className="text-xs font-bold text-white truncate">
                    {st.title || st.business?.name || "Featured Reel"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Blogs */}
      {blogs.length > 0 && (
        <section id="blogs" className="bg-slate-50 border-t border-slate-200 py-14 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#141E30] tracking-tight">
                  Blogs & Insights
                </h2>
                <p className="text-sm text-slate-500 mt-1.5">
                  Practical guides, market trends and growth tips for business owners.
                </p>
              </div>
              <Link
                href="/blogs"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#5C3B85] hover:underline shrink-0"
              >
                All blogs <ArrowRight size={13} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogs.map((blog: any) => {
                const cover = blog.featured_image
                  ? blog.featured_image.startsWith("http")
                    ? blog.featured_image
                    : `http://localhost:8000${blog.featured_image}`
                  : null;
                return (
                  <Link
                    key={blog.id}
                    href={`/blogs/${blog.slug}`}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-[#5C3B85] hover:shadow-md transition flex flex-col"
                  >
                    <div className="aspect-[16/9] w-full bg-slate-100 overflow-hidden">
                      {cover ? (
                        <img
                          src={cover}
                          alt={blog.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div
                          style={{
                            background: "linear-gradient(135deg, #452669 0%, #5C3B85 60%, #7A3A74 100%)",
                          }}
                          className="w-full h-full flex items-center justify-center p-4 text-white/80 text-xs font-semibold uppercase tracking-wider"
                        >
                          Liviq Insights
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-base text-slate-900 mb-2 line-clamp-2">
                          {blog.title}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {blog.excerpt}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A3A74] mt-4">
                        Read More <ArrowRight size={13} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-12">
        <div
          style={{ backgroundColor: "#5C3B85" }}
          className="text-white rounded-2xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div>
            <h2 className="text-2xl font-bold mb-2">Own a Business in Nepal?</h2>
            <p className="text-sm text-white/85 max-w-xl">
              Register or claim your business listing, get verified with PAN/VAT, and accept
              customer appointments online.
            </p>
          </div>
          <Link
            href="/auth"
            style={{ backgroundColor: "#7A3A74" }}
            className="px-6 py-3 text-white text-sm font-semibold rounded-xl shrink-0 hover:opacity-90"
          >
            Register Your Business
          </Link>
        </div>
      </section>
    </>
  );
}

export default function BusinessHomePage() {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <div className="space-y-8">
            <div className="h-[460px] bg-[#5C3B85]/90 animate-pulse" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-28 bg-slate-200/70 rounded-xl animate-pulse" />
              ))}
            </div>
          </div>
        }
      >
        <HomeContent />
      </Suspense>
    </PublicShell>
  );
}
