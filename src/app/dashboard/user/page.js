"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ShoppingBag, Wallet, Heart, PackageCheck, Star } from "lucide-react";
import { apiFetch, formatDate, formatPrice } from "@/lib/api";
import StatCard from "@/components/StatCard";
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton, statusTone } from "@/components/ui";

export default function UserOverviewPage() {
  const [stats, setStats] = useState(null);
  const [me, setMe] = useState(null);
  const [application, setApplication] = useState(undefined);
  useEffect(() => {
    apiFetch("/api/stats/user").then((r) => setStats(r.data)).catch((e) => { toast.error(e.message); setStats({}); });
    apiFetch("/api/users/me").then((r) => setMe(r.data)).catch(() => setMe(null));
    apiFetch("/api/seller-applications/me").then((r) => setApplication(r.data)).catch(() => setApplication(null));
  }, []);
  const pendingSeller = me?.role === "seller" && me?.sellerStatus === "pending";
  const rejectedApplication = application?.status === "rejected";

  if (!stats) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl" />)}</div><Skeleton className="h-48 rounded-3xl" /></div>;

  return (
    <div>
      <PageHeader title="Overview" subtitle="Your BikriNest buying activity, straight from your orders." />
      {pendingSeller && (
        <Card className="mb-6 border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/30">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <Badge tone="amber" className="capitalize">Seller application pending</Badge>
              <h2 className="mt-2 font-display text-lg font-bold">Your seller application is awaiting admin review</h2>
              <p className="mt-1 max-w-xl text-sm text-ink/70 dark:text-white/70">
                You are signed in as a <strong>Seller (pending)</strong> and can use all buyer features — browse, wishlist, purchase, track orders, and review after delivery.
                Seller tools unlock here in your dashboard once an admin approves{application?.businessName ? <> your <strong>{application.businessName}</strong> application</> : " your application"} (submitted {application ? formatDate(application.createdAt) : ""}).
              </p>
            </div>
            <Link href="/dashboard/user/become-seller"><Button variant="outline" size="sm">View application</Button></Link>
          </div>
        </Card>
      )}
      {!pendingSeller && rejectedApplication && (
        <Card className="mb-6 border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/30">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <Badge tone="red" className="capitalize">Seller application rejected</Badge>
              <h2 className="mt-2 font-display text-lg font-bold">Your seller application was not approved</h2>
              <p className="mt-1 max-w-xl text-sm text-ink/70 dark:text-white/70">
                Your {application.businessName} application{application.reviewedAt ? ` was reviewed on ${formatDate(application.reviewedAt)}` : ""} and your account remains a buyer — purchases, wishlist, orders, and reviews all still work.
                Next step: update your business details and submit a new application if you would like to sell in future.
              </p>
            </div>
            <Link href="/dashboard/user/become-seller"><Button variant="outline" size="sm">Update application</Button></Link>
          </div>
        </Card>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Orders" value={stats.totalOrders ?? 0} icon={ShoppingBag} />
        <StatCard label="Total Spent" value={formatPrice(stats.totalSpent || 0)} sub="Verified paid orders only" icon={Wallet} />
        <StatCard label="Wishlist Items" value={stats.wishlistCount ?? 0} icon={Heart} />
        <StatCard label="Delivered Orders" value={stats.deliveredOrders ?? 0} icon={PackageCheck} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display text-lg font-bold">Recent orders</h2>
          {(stats.recentOrders || []).length === 0 ? (
            <p className="mt-3 text-sm text-ink/60 dark:text-white/60">No orders yet. <Link className="font-semibold text-plum dark:text-lavender" href="/listings">Browse listings</Link> to find something good.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {stats.recentOrders.map((o) => (
                <li key={o._id} className="flex items-center justify-between gap-3 rounded-2xl bg-pale-purple/50 px-4 py-3 dark:bg-white/5">
                  <span className="min-w-0">
                    <Link href={`/dashboard/user/orders/${o._id}`} className="block truncate font-medium hover:text-plum">{o.listingTitle}</Link>
                    <span className="text-xs text-ink/50">{formatDate(o.createdAt)} · {formatPrice(o.amount)}</span>
                  </span>
                  <Badge tone={statusTone(o.status)} className="shrink-0 capitalize">{o.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-5">
          <h2 className="font-display text-lg font-bold">Recent reviews</h2>
          {(stats.recentReviews || []).length === 0 ? (
            <p className="mt-3 text-sm text-ink/60 dark:text-white/60">Reviews you leave for delivered purchases will appear here.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {stats.recentReviews.map((r) => (
                <li key={r._id} className="rounded-2xl bg-pale-purple/50 px-4 py-3 dark:bg-white/5">
                  <p className="flex items-center gap-1 text-sm font-semibold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-amber-500 text-amber-500" : "text-ink/25 dark:text-white/30"}`} />)}<span className="ml-1 font-normal text-ink/50">{formatDate(r.createdAt)}</span></p>
                  <p className="mt-1 line-clamp-2 text-sm text-ink/70 dark:text-white/70">{r.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
