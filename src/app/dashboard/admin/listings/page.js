"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch, publicFetch, formatDate, formatPrice } from "@/lib/api";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Badge, Button, Input, PageHeader, Select, Skeleton, statusTone } from "@/components/ui";

export default function AdminListingsPage() {
  const [items, setItems] = useState(null);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ search: "", category: "", status: "" });
  const [busyId, setBusyId] = useState("");
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(() => {
    const q = new URLSearchParams(filters);
    apiFetch(`/api/admin/listings?${q.toString()}`).then((r) => setItems(r.data)).catch((e) => { toast.error(e.message); setItems([]); });
  }, [filters]);
  useEffect(load, [load]);
  useEffect(() => { publicFetch("/api/categories").then((r) => setCategories(r.data)).catch(() => {}); }, []);

  const patch = async (item, body, msg) => {
    setBusyId(item._id);
    try {
      await apiFetch(`/api/admin/listings/${item._id}`, { method: "PATCH", body });
      toast.success(msg);
      load();
    } catch (e) { toast.error(e.message); } finally { setBusyId(""); }
  };
  const doDelete = async () => {
    setBusyId(toDelete._id);
    try {
      await apiFetch(`/api/admin/listings/${toDelete._id}`, { method: "DELETE" });
      toast.success("Listing removed");
      setToDelete(null);
      load();
    } catch (e) { toast.error(e.message); } finally { setBusyId(""); }
  };

  return (
    <div>
      <PageHeader title="Manage Listings" subtitle="Approve, reject, feature, or remove any listing. Only admins can change approval status." />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Input label="Search title" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} placeholder="e.g. iPhone" />
        <Select label="Category" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </Select>
        <Select label="Status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All statuses</option>
          {["pending", "approved", "rejected", "sold", "active"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </Select>
      </div>
      {items === null ? <Skeleton className="h-64 rounded-3xl" /> : items.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-ink/60">No listings match these filters.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item._id} className="flex flex-wrap items-center gap-3 rounded-3xl border border-border bg-surface p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
              {item.images?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.images[0]} alt="" className="h-14 w-16 shrink-0 rounded-xl object-cover" />
              ) : <span className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl bg-muted text-xs font-bold text-plum">BN</span>}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">
                  <Link href={`/listings/${item._id}`} className="hover:text-plum">{item.title}</Link>
                  {item.isFeatured && <Badge tone="amber" className="ml-2">Featured</Badge>}
                </p>
                <p className="text-xs text-ink/55 dark:text-white/55">{item.sellerName || "Seller"} · {item.categoryName || "—"} · {item.location} · {formatPrice(item.price)} · {item.views || 0} views · {formatDate(item.createdAt)}</p>
                <p className="mt-1"><Badge tone={statusTone(item.status)} className="capitalize">{item.status}</Badge></p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Link href={`/listings/${item._id}`} className="inline-flex h-8 items-center rounded-full border border-plum/30 px-3 text-xs font-semibold text-plum hover:bg-pale-purple dark:text-lavender">View Details</Link>
                {item.status !== "approved" && item.status !== "sold" && <Button size="sm" className="h-8 px-3 text-xs" disabled={busyId === item._id} onClick={() => patch(item, { status: "approved" }, "Listing approved and now public")}>Approve</Button>}
                {item.status !== "rejected" && <Button size="sm" variant="outline" className="h-8 px-3 text-xs" disabled={busyId === item._id} onClick={() => patch(item, { status: "rejected" }, "Listing rejected")}>Reject</Button>}
                <Button size="sm" variant="secondary" className="h-8 px-3 text-xs" disabled={busyId === item._id} onClick={() => patch(item, { isFeatured: !item.isFeatured }, item.isFeatured ? "Removed from featured" : "Listing featured")}>{item.isFeatured ? "Unfeature" : "Feature"}</Button>
                <Button size="sm" variant="danger" className="h-8 px-3 text-xs" onClick={() => setToDelete(item)}>Remove</Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <ConfirmDialog open={Boolean(toDelete)} onOpenChange={(o) => !o && setToDelete(null)} title="Remove this listing?" description="It will disappear from the marketplace immediately. Existing order records are preserved." confirmLabel="Remove listing" loading={busyId === toDelete?._id} onConfirm={doDelete} />
    </div>
  );
}
