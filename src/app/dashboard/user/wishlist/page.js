"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import ListingCard from "@/components/ListingCard";
import { Button, Card, EmptyState, PageHeader, Skeleton } from "@/components/ui";

export default function WishlistPage() {
  const [items, setItems] = useState(null);
  const [removingId, setRemovingId] = useState("");
  const load = useCallback(() => {
    apiFetch("/api/wishlist").then((r) => setItems(r.data)).catch((e) => { toast.error(e.message); setItems([]); });
  }, []);
  useEffect(load, [load]);

  const remove = async (id) => {
    if (removingId) return;
    setRemovingId(id);
    try {
      await apiFetch(`/api/wishlist/${id}`, { method: "DELETE" });
      toast.success("Removed from wishlist");
      load();
    } catch (e) { toast.error(e.message); } finally { setRemovingId(""); }
  };

  return (
    <div className="pb-6">
      <PageHeader title="Wishlist" subtitle="Listings you saved for later." />
      {items === null ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-3xl" />)}</div>
      ) : items.length === 0 ? (
        <EmptyState title="Your wishlist is empty" message="Tap the wishlist heart on any listing and it will be saved here." action={<Link href="/listings"><Button>Browse listings</Button></Link>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item._id} className="flex h-full flex-col">
              <div className="min-h-0 flex-1">
                <ListingCard item={item} />
              </div>
              <Card className="mt-2 flex-none p-3 text-center">
                <Button variant="outline" size="sm" disabled={removingId === item._id} onClick={() => remove(item._id)}>
                  {removingId === item._id ? "Removing…" : "Remove from wishlist"}
                </Button>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
