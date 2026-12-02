"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { apiRequest } from "@/components/shared/apiClient";

export default function AllBlogsPage() {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ data: any[] }>("/shared/blogs?module=business&per_page=30")
      .then((res) => setBlogs(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <Link href="/" className="text-xs font-semibold text-[#5C3B85] hover:underline">
          ← Back to Home
        </Link>
        <h1 className="text-3xl font-bold text-[#141E30] mt-2">Blogs & Insights</h1>
        <p className="text-sm text-slate-500 mt-1 mb-8">
          Practical guides, market trends and growth tips for business owners.
        </p>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 bg-slate-200/70 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-400">
            No blogs published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.map((blog) => {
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
                      <img src={cover} alt={blog.title} className="w-full h-full object-cover" />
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
                      <h3 className="font-bold text-base text-slate-900 mb-2 line-clamp-2">{blog.title}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{blog.excerpt}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A3A74] mt-4">
                      Read More <ArrowRight size={13} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
