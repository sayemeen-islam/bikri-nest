"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { publicFetch } from "@/lib/api";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui";

export default function CategoriesPage() {
  const [categories, setCategories] = useState(null);
  const [loadError, setLoadError] = useState(false);
  useEffect(() => {
    publicFetch("/api/categories").then((r) => setCategories(r.data)).catch(() => setLoadError(true));
  }, []);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader title="Categories" subtitle="Browse listings by category. Categories are managed by BikriNest admins and loaded live from the database." />
      {categories === null && !loadError ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-3xl" />)}</div>
      ) : loadError ? (
        <p className="text-sm text-red-600 dark:text-red-300" role="alert">Unable to load categories. Please try again.</p>
      ) : categories.length === 0 ? (
        <EmptyState title="No categories yet" message="Our team is setting up categories. Browse all listings in the meantime." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link key={cat._id} href={`/listings?category=${cat._id}`} className="group overflow-hidden rounded-3xl border border-border bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-plum dark:border-white/10 dark:bg-white/5">
              {cat.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cat.image} alt={cat.name} loading="lazy" className="h-32 w-full object-cover" />
              ) : (
                <div className="flex h-32 items-center justify-center bg-muted font-display text-lg font-bold text-plum">{cat.name}</div>
              )}
              <div className="p-4">
                <h3 className="font-display text-lg font-bold">{cat.name}</h3>
                {cat.description && <p className="mt-1 line-clamp-2 text-xs text-ink/60 dark:text-white/60">{cat.description}</p>}
                <p className="mt-2 text-sm font-semibold text-plum dark:text-lavender">View listings →</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
