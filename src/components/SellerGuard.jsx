"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Skeleton } from "./ui";

/**
 * Seller subtree guard: pending/rejected sellers are sent to the seller
 * overview, which renders their application-status page instead of tools.
 * (Backend verifyApprovedSeller remains the real enforcement.)
 */
export default function SellerGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    apiFetch("/api/users/me")
      .then((r) => {
        if (r.data.role === "seller" && r.data.sellerStatus !== "approved" && pathname !== "/dashboard/seller") {
          router.replace("/dashboard/seller");
        } else {
          setChecked(true);
        }
      })
      .catch(() => router.replace("/sign-in"));
  }, [pathname, router]);
  if (!checked && pathname !== "/dashboard/seller") {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40" />
      </div>
    );
  }
  return children;
}
