"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { apiFetch, formatDate } from "@/lib/api";
import { Card, EmptyState, PageHeader, Skeleton } from "@/components/ui";

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState(null);
  useEffect(() => {
    apiFetch("/api/reviews/my").then((r) => setReviews(r.data)).catch((e) => { toast.error(e.message); setReviews([]); });
  }, []);
  return (
    <div>
      <PageHeader title="My Reviews" subtitle="Reviews you submitted for delivered purchases." />
      {reviews === null ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-3xl" />)}</div>
      ) : reviews.length === 0 ? (
        <EmptyState title="No reviews yet" message="After an order is delivered you can rate the seller from your order details." />
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <Card key={r._id} className="p-5 text-sm">
              <p className="flex flex-wrap items-center gap-1 font-semibold">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-amber-500 text-amber-500" : "text-ink/25 dark:text-white/30"}`} />)}
                <span className="ml-2 font-normal text-ink/50">{formatDate(r.createdAt)}</span>
              </p>
              <p className="mt-1.5 text-ink/70 dark:text-white/70">{r.comment}</p>
              <p className="mt-2 text-xs text-ink/50">
                Seller: {r.seller?.businessName || r.seller?.name || "—"} · Listing: {r.listing?.title || "—"}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
