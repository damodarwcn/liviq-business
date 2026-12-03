import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { API_BASE_URL } from "@/components/shared/apiClient";

const API_BASE = API_BASE_URL;
const MEDIA_BASE = API_BASE.replace(/\/api\/v1\/?$/, "");

async function fetchBlog(slug: string): Promise<any | null> {
  try {
    const res = await fetch(`${API_BASE}/shared/blogs/${encodeURIComponent(slug)}?module=business`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || null;
  } catch {
    return null;
  }
}

function BlogDetailSkeleton() {
  return (
    <div className="max-w-3xl mx-auto p-6 sm:py-12 space-y-5 animate-pulse">
      <div className="h-4 w-28 bg-slate-200 rounded" />
      <div className="h-64 w-full bg-slate-200 rounded-2xl" />
      <div className="h-8 w-3/4 bg-slate-200 rounded" />
      <div className="h-4 w-40 bg-slate-200 rounded" />
      <div className="space-y-2.5 pt-4">
        <div className="h-4 w-full bg-slate-200 rounded" />
        <div className="h-4 w-full bg-slate-200 rounded" />
        <div className="h-4 w-5/6 bg-slate-200 rounded" />
      </div>
    </div>
  );
}

async function BlogDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const blog = await fetchBlog(slug);

  if (!blog) {
    return (
      <main className="max-w-3xl mx-auto p-6 sm:py-16 text-center space-y-3">
        <h1 className="text-xl font-bold text-slate-900">Article Not Found</h1>
        <p className="text-sm text-slate-500">
          The blog article you are looking for may have been moved or unpublished.
        </p>
        <Link
          href="/blogs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C3B85] hover:underline"
        >
          <ArrowLeft size={14} /> Back to Blogs
        </Link>
      </main>
    );
  }

  const imageSrc = blog.featured_image
    ? blog.featured_image.startsWith("http")
      ? blog.featured_image
      : `${MEDIA_BASE}${blog.featured_image}`
    : null;

  return (
    <main className="max-w-3xl mx-auto p-6 sm:py-12">
      <Link
        href="/blogs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C3B85] hover:underline mb-5"
      >
        <ArrowLeft size={14} /> Back to All Blogs
      </Link>

      <article className="space-y-4">
        {imageSrc && (
          <img
            src={imageSrc}
            alt={blog.title}
            className="w-full h-64 sm:h-80 object-cover rounded-2xl border border-slate-200"
          />
        )}
        <h1 className="text-3xl font-bold text-slate-900 leading-tight">{blog.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
          {blog.author?.name && (
            <span className="inline-flex items-center gap-1.5">
              <User size={13} className="text-[#5C3B85]" /> By {blog.author.name}
            </span>
          )}
          {blog.published_at && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={13} className="text-[#5C3B85]" />
              {new Date(blog.published_at).toLocaleDateString()}
            </span>
          )}
        </div>
        <div
          className="prose prose-slate max-w-none pt-4"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />
      </article>
    </main>
  );
}

export default function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<BlogDetailSkeleton />}>
      <PublicShell>
        <Suspense fallback={<BlogDetailSkeleton />}>
          <BlogDetailContent params={params} />
        </Suspense>
      </PublicShell>
    </Suspense>
  );
}
