"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Users, UserCheck, Clock3, Store, ShoppingBag, Wallet } from "lucide-react";
import { apiFetch, formatPrice } from "@/lib/api";
import StatCard from "@/components/StatCard";
import { Card, PageHeader, Skeleton } from "@/components/ui";

function TrendChart({ title, data, money = false }) {
  const max = Math.max(1, ...(data || []).map((d) => (money ? d.amount : d.count) || 0));
  return (
    <Card className="p-5">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {!data?.length ? (
        <p className="mt-3 text-sm text-ink/60 dark:text-white/60">No data yet — trends build from real records.</p>
      ) : (
        <div className="mt-4 flex h-32 items-end gap-2">
          {data.map((d) => {
            const v = (money ? d.amount : d.count) || 0;
            return (
              <div key={d._id} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t-lg bg-lavender" style={{ height: `${Math.max(6, Math.round((v / max) * 100))}px` }} title={`${d._id}: ${money ? formatPrice(v) : v}`} />
                <span className="truncate text-[10px] text-ink/50">{String(d._id).slice(2)}</span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    apiFetch("/api/stats/admin").then((r) => setStats(r.data)).catch((e) => { toast.error(e.message); setStats({}); });
  }, []);
  if (!stats) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl" />)}</div></div>;

  return (
    <div>
      <PageHeader title="Admin Overview" subtitle="Platform-wide statistics from MongoDB aggregations over real records." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Users" value={stats.totalUsers ?? 0} sub={`${stats.totalBuyers ?? 0} buyers · ${stats.totalAdmins ?? 0} admins`} icon={Users} />
        <StatCard label="Total Sellers" value={stats.totalSellers ?? 0} sub={`${stats.sellerApplications?.approved || 0} approved applications`} icon={UserCheck} />
        <StatCard label="Pending Sellers" value={stats.pendingSellers ?? 0} sub="Applications awaiting review" icon={Clock3} />
        <StatCard label="Total Listings" value={stats.totalListings ?? 0} sub={`${stats.activeListings ?? 0} active · ${stats.pendingListings ?? 0} pending · ${stats.soldListings ?? 0} sold`} icon={Store} />
        <StatCard label="Total Orders" value={stats.totalOrders ?? 0} icon={ShoppingBag} />
        <StatCard label="Verified Revenue" value={formatPrice(stats.totalRevenue || 0)} sub="Paid orders only" icon={Wallet} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <TrendChart title="Monthly revenue" data={stats.monthlyRevenue} money />
        <TrendChart title="Monthly orders" data={stats.monthlyOrders} />
        <TrendChart title="Monthly listings" data={stats.monthlyListings} />
      </div>

      <Card className="mt-6 p-5">
        <h2 className="font-display text-lg font-bold">Popular categories</h2>
        {(stats.popularCategories || []).length === 0 ? (
          <p className="mt-2 text-sm text-ink/60 dark:text-white/60">No listings yet — category popularity will appear here.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {stats.popularCategories.map((c) => (
              <li key={c.categoryId} className="flex items-center justify-between rounded-2xl bg-pale-purple/50 px-4 py-2.5 dark:bg-white/5">
                <span className="font-medium">{c.name}</span><span className="text-ink/55">{c.listings} listings</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-ink/50">
          Seller applications: {stats.sellerApplications?.pending || 0} pending · {stats.sellerApplications?.approved || 0} approved · {stats.sellerApplications?.rejected || 0} rejected
        </p>
      </Card>
    </div>
  );
}
