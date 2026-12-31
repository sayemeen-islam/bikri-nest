"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { apiFetch, formatDate } from "@/lib/api";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Button, Input, PageHeader, Skeleton } from "@/components/ui";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState(null);
  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    apiFetch(`/api/admin/reviews${search ? `?search=${encodeURIComponent(search)}` : ""}`)
      .then((r) => setReviews(r.data))
      .catch((e) => { toast.error(e.message); setReviews([]); });
  }, [search]);
  useEffect(load, [load]);

  const doDelete = async () => {
    setBusy(true);
    try {
      await apiFetch(`/api/admin/reviews/${toDelete._id}`, { method: "DELETE" });
      toast.success("Review removed");
      setToDelete(null);
      load();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader title="Manage Reviews" subtitle="Inspect buyer reviews and remove abusive or fraudulent ones. Seller ratings recalculate from remaining reviews." />
      <div className="mb-4 max-w-md">
        <Input label="Search reviews" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Comment text or reviewer…" />
      </div>
      {reviews === null ? <Skeleton className="h-64 rounded-3xl" /> : reviews.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-ink/60">No reviews match this search.</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r._id} className="flex flex-wrap items-start gap-3 rounded-3xl border border-border bg-surface p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
              <div className="min-w-0 flex-1 text-sm">
                <p className="flex items-center gap-1 font-semibold">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-amber-500 text-amber-500" : "text-ink/25 dark:text-white/30"}`} />)}
                  <span className="ml-2 font-normal text-ink/50">{formatDate(r.createdAt)}</span>
                </p>
                <p className="mt-1 text-ink/70 dark:text-white/70">{r.comment}</p>
                <p className="mt-1.5 text-xs text-ink/50">
                  Reviewer: {r.reviewer?.name} ({r.reviewer?.email}) · Seller: {r.seller?.businessName || r.seller?.name} · Order #{String(r.orderId).slice(-8)}
                </p>
              </div>
              <Button size="sm" variant="danger" className="h-8 px-3 text-xs" onClick={() => setToDelete(r)}>Remove</Button>
            </div>
          ))}
        </div>
      )}
      <ConfirmDialog open={Boolean(toDelete)} onOpenChange={(o) => !o && setToDelete(null)} title="Remove this review?" description="This permanently removes the review from the marketplace and from the seller's rating." confirmLabel="Remove review" loading={busy} onConfirm={doDelete} />
    </div>
  );
}
