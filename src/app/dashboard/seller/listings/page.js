"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch, formatDate, formatPrice, conditionLabel } from "@/lib/api";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Badge, Button, EmptyState, PageHeader, Skeleton, statusTone } from "@/components/ui";

export default function SellerListingsPage() {
  const [items, setItems] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    apiFetch("/api/listings/seller/my").then((r) => setItems(r.data)).catch((e) => { toast.error(e.message); setItems([]); });
  }, []);
  useEffect(load, [load]);

  const toggleActive = async (item) => {
    try {
      await apiFetch(`/api/listings/${item._id}`, { method: "PATCH", body: { isActive: item.isActive === false } });
      toast.success(item.isActive === false ? "Listing made available again" : "Listing paused — hidden from public results");
      load();
    } catch (e) { toast.error(e.message); }
  };
  const doDelete = async () => {
    setBusy(true);
    try {
      await apiFetch(`/api/listings/${toDelete._id}`, { method: "DELETE" });
      toast.success("Listing deleted (order history is preserved)");
      setToDelete(null);
      load();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader title="My Listings" subtitle="Only your listings. New and materially edited listings need admin approval before going public." action={<Link href="/dashboard/seller/listings/new"><Button>Create Listing</Button></Link>} />
      {items === null ? (
        <Skeleton className="h-64 rounded-3xl" />
      ) : items.length === 0 ? (
        <EmptyState title="No listings yet" message="Create your first listing — it will be submitted as pending for admin approval." action={<Link href="/dashboard/seller/listings/new"><Button>Create Listing</Button></Link>} />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-border bg-surface shadow-sm dark:border-white/10 dark:bg-white/5">
          <table className="min-w-full text-left text-sm">
            <thead><tr className="border-b border-border text-xs uppercase tracking-wide text-ink/50 dark:border-white/10 dark:text-white/50">
              <th className="px-4 py-3">Listing</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Condition</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Views</th><th className="px-4 py-3">Created</th><th className="px-4 py-3 text-right">Actions</th>
            </tr></thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id} className="border-b border-border/60 last:border-0 dark:border-white/5">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {item.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.images[0]} alt="" className="h-11 w-14 shrink-0 rounded-lg object-cover" />
                      ) : <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-plum">BN</span>}
                      <span className="max-w-44 truncate font-medium">{item.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">{item.categoryName || "—"}</td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(item.price)}</td>
                  <td className="px-4 py-3">{conditionLabel(item.condition)}</td>
                  <td className="px-4 py-3">{item.location}</td>
                  <td className="px-4 py-3"><Badge tone={statusTone(item.status)} className="capitalize">{item.status}</Badge>{item.isActive === false && <Badge tone="gray" className="ml-1">paused</Badge>}</td>
                  <td className="px-4 py-3">{item.views || 0}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink/60 dark:text-white/60">{formatDate(item.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Link href={`/listings/${item._id}`} className="rounded-full border border-plum/30 px-3 py-1.5 text-xs font-semibold text-plum hover:bg-pale-purple dark:text-lavender">View</Link>
                      <Link href={`/dashboard/seller/listings/${item._id}/edit`} className="rounded-full border border-plum/30 px-3 py-1.5 text-xs font-semibold text-plum hover:bg-pale-purple dark:text-lavender">Edit</Link>
                      <Button size="sm" variant="outline" className="h-7 px-3 text-xs" onClick={() => toggleActive(item)}>{item.isActive === false ? "Activate" : "Pause"}</Button>
                      <Button size="sm" variant="danger" className="h-7 px-3 text-xs" onClick={() => setToDelete(item)}>Delete</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(toDelete)} onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete this listing?" description="The listing will be removed from the marketplace. Past order records are kept for buyers and sellers."
        confirmLabel="Delete listing" loading={busy} onConfirm={doDelete}
      />
    </div>
  );
}
