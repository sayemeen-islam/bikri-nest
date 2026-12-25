"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Store, BadgeCheck, Clock3, PackageCheck, ShoppingBag, Wallet, Truck, Eye } from "lucide-react";
import { apiFetch, formatPrice } from "@/lib/api";
import StatCard from "@/components/StatCard";
import { Badge, Button, Card, PageHeader, Skeleton, statusTone } from "@/components/ui";

export default function SellerOverviewPage() {
  const [me, setMe] = useState(null);
  const [stats, setStats] = useState(null);
  const [app, setApp] = useState(undefined);

  useEffect(() => {
    apiFetch("/api/users/me").then((r) => {
      setMe(r.data);
      if (r.data.sellerStatus === "approved") {
        apiFetch("/api/stats/seller").then((s) => setStats(s.data)).catch((e) => toast.error(e.message));
      }
    }).catch((e) => toast.error(e.message));
    apiFetch("/api/seller-applications/me").then((r) => setApp(r.data)).catch(() => setApp(null));
  }, []);

  if (!me) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-48 rounded-3xl" /></div>;

  if (me.sellerStatus !== "approved") {
    return (
      <div>
        <PageHeader title="Seller application" subtitle="Seller tools unlock once an admin approves your application." />
        <Card className="max-w-xl p-6">
          <Badge tone={statusTone(me.sellerStatus || app?.status || "pending")} className="capitalize">
            {me.sellerStatus || app?.status || "No application yet"}
          </Badge>
          <h2 className="mt-3 font-display text-xl font-bold">{me.businessName || app?.businessName || "Your business"}</h2>
          <p className="mt-1 text-sm text-ink/60 dark:text-white/60">
            {me.sellerStatus === "rejected" || app?.status === "rejected"
              ? "Your application was not approved. You can update your information and apply again — your buyer account stays active either way."
              : "Your application is being reviewed by a BikriNest admin. You can login and buy right away, but you cannot create or publish listings until approval."}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/dashboard/user/become-seller"><Button>{app ? "View / update application" : "Complete seller application"}</Button></Link>
            <Link href="/listings"><Button variant="outline">Browse as buyer</Button></Link>
          </div>
        </Card>
      </div>
    );
  }

  if (!stats) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl" />)}</div></div>;

  const maxTrend = Math.max(1, ...((stats.monthlySales || []).map((m) => m.amount || 0)));
  return (
    <div>
      <PageHeader title="Seller Overview" subtitle={`${me.businessName || me.name} · live sales and listing statistics from MongoDB.`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Listings" value={stats.totalListings ?? 0} icon={Store} />
        <StatCard label="Active Listings" value={stats.activeListings ?? 0} sub={`${stats.pendingListings ?? 0} pending approval`} icon={BadgeCheck} />
        <StatCard label="Sold Listings" value={stats.soldListings ?? 0} icon={PackageCheck} />
        <StatCard label="Orders Received" value={stats.totalOrders ?? 0} icon={ShoppingBag} />
        <StatCard label="Sales Revenue" value={formatPrice(stats.totalRevenue || 0)} sub="Verified paid orders" icon={Wallet} />
        <StatCard label="Pending Shipments" value={stats.pendingShipments ?? 0} sub="Confirmed, awaiting shipment" icon={Truck} />
        <StatCard label="Pending Listings" value={stats.pendingListings ?? 0} icon={Clock3} />
        <StatCard label="Rejected Listings" value={stats.rejectedListings ?? 0} icon={Eye} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display text-lg font-bold">Monthly sales revenue</h2>
          {(stats.monthlySales || []).length === 0 ? (
            <p className="mt-3 text-sm text-ink/60 dark:text-white/60">No verified sales yet. Approved listings that sell will chart here.</p>
          ) : (
            <div className="mt-4 flex h-36 items-end gap-2">
              {stats.monthlySales.map((m) => (
                <div key={m._id} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                  <div className="w-full rounded-t-lg bg-lavender" style={{ height: `${Math.max(6, Math.round(((m.amount || 0) / maxTrend) * 120))}px` }} title={`${m._id}: ${formatPrice(m.amount)}`} />
                  <span className="truncate text-[10px] text-ink/50">{String(m._id).slice(2)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card className="p-5">
          <h2 className="font-display text-lg font-bold">Most viewed listings</h2>
          {(stats.topListings || []).length === 0 ? (
            <p className="mt-3 text-sm text-ink/60 dark:text-white/60">Your listings and their view counts will appear here.</p>
          ) : (
            <ul className="mt-3 space-y-2.5 text-sm">
              {stats.topListings.map((l) => (
                <li key={l._id} className="flex items-center justify-between gap-3 rounded-2xl bg-pale-purple/50 px-4 py-2.5 dark:bg-white/5">
                  <Link href={`/listings/${l._id}`} className="min-w-0 truncate font-medium hover:text-plum">{l.title}</Link>
                  <span className="shrink-0 text-ink/55">{l.views || 0} views · <Badge tone={statusTone(l.status)} className="capitalize">{l.status}</Badge></span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
