"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import ListingForm from "@/components/ListingForm";
import { Button, EmptyState, PageHeader, Skeleton } from "@/components/ui";

export default function EditListingPage() {
  const { id } = useParams();
  const [item, setItem] = useState(undefined);
  useEffect(() => {
    apiFetch(`/api/listings/${id}`).then((r) => setItem(r.data)).catch(() => setItem(null));
  }, [id]);

  if (item === undefined) return <Skeleton className="h-96 rounded-3xl" />;
  if (!item) {
    return <EmptyState title="Listing not found" message="You can only edit your own listings." action={<Link href="/dashboard/seller/listings"><Button>Back to My Listings</Button></Link>} />;
  }
  return (
    <div>
      <PageHeader title="Edit Listing" subtitle="Material changes to an approved listing send it back for re-approval." />
      <ListingForm initial={item} />
    </div>
  );
}
