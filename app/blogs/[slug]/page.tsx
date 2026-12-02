"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { apiRequest } from "@/components/shared/apiClient";

export default function BlogDetailPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-400">Loading...</div>}>
      <BlogDetailInner />
    </Suspense>
  );
}

function BlogDetailInner() {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<any | null>(null);

  useEffect(() => {
    apiRequest<{ data: any }>(`/shared/blogs/${slug}?module=business`)
      .then((res) => setBlog(res.data))
      .catch(() => setBlog(null));
  }, [slug]);

  return (
    <PublicShell>
      <main className="max-w-3xl mx-auto p-6 sm:py-12">
        {blog ? (
          <article className="space-y-4">
            {blog.featured_image && (
              <img
                src={
                  blog.featured_image.startsWith("http")
                    ? blog.featured_image
                    : `http://localhost:8000${blog.featured_image}`
                }
                alt={blog.title}
                className="w-full h-64 object-cover rounded-2xl border border-slate-200"
              />
            )}
            <h1 className="text-3xl font-bold text-slate-900">{blog.title}</h1>
            {blog.author?.name && (
              <p className="text-xs text-slate-500">By {blog.author.name}</p>
            )}
            <div
              className="prose prose-slate max-w-none pt-4"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />
          </article>
        ) : (
          <p className="text-sm text-slate-400">Loading article...</p>
        )}
      </main>
    </PublicShell>
  );
}
