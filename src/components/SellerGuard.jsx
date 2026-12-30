"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Skeleton } from "./ui";

/**
 * Seller subtree guard: only approved sellers may open seller pages.
 * Pending sellers (and anyone else not approved) are sent to the buyer
 * dashboard, where their application status is shown. Manually typed
 * seller URLs redirect the same way. Backend verifyApprovedSeller remains
 * the real enforcement.
 */
export default function SellerGuard({ children }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    apiFetch("/api/users/me")
      .then((r) => {
        if (r.data.role === "seller" && r.data.sellerStatus === "approved") setChecked(true);
        else router.replace("/dashboard/user");
      })
      .catch(() => router.replace("/sign-in"));
  }, [router]);
  if (!checked) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40" />
      </div>
    );
  }
  return children;
}
