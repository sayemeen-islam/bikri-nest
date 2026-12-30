"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { apiFetch, dashboardPath } from "@/lib/api";
import { Skeleton } from "./ui";

/**
 * Guards a dashboard subtree: unauthenticated -> sign-in (with return path),
 * wrong role -> own dashboard. `role` may be a string or an array of allowed
 * roles (e.g. the buyer dashboard also admits sellers, who can buy).
 * Backend authorization is always enforced separately; this is UX routing only.
 */
export default function RoleGuard({ role, children }) {
  const allowed = Array.isArray(role) ? role : [role];
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
      return;
    }
    apiFetch("/api/users/me")
      .then((r) => {
        if (allowed.includes(r.data.role)) setChecked(true);
        else router.replace(dashboardPath(r.data.role, r.data.sellerStatus));
      })
      .catch(() => router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPending, session, pathname, router]);

  if (!checked) {
    return (
      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-8 sm:px-6 md:grid-cols-[240px_1fr]">
        <Skeleton className="h-64 hidden md:block" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      </div>
    );
  }
  return children;
}
