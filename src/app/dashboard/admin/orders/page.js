"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch, formatDate, formatPrice } from "@/lib/api";
import { Badge, Button, Input, PageHeader, Select, Skeleton, statusTone } from "@/components/ui";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [filters, setFilters] = useState({ search: "", status: "", paymentStatus: "" });
  const [busyId, setBusyId] = useState("");

  const load = useCallback(() => {
    const q = new URLSearchParams(filters);
    apiFetch(`/api/admin/orders?${q.toString()}`).then((r) => setOrders(r.data)).catch((e) => { toast.error(e.message); setOrders([]); });
  }, [filters]);
  useEffect(load, [load]);

  const refund = async (order) => {
    setBusyId(order._id);
    try {
      const r = await apiFetch(`/api/admin/orders/${order._id}/refund`, { method: "PATCH", body: {} });
      toast.success(r.message || "Order marked refunded");
      load();
    } catch (e) { toast.error(e.message); } finally { setBusyId(""); }
  };

  return (
    <div>
      <PageHeader title="Manage Orders" subtitle="Search by order ID or buyer, filter by order/payment status, and process refunds for paid orders." />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Input label="Search order ID or buyer" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} placeholder="Order ID, name, email…" />
        <Select label="Order status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All</option>
          {["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </Select>
        <Select label="Payment status" value={filters.paymentStatus} onChange={(e) => setFilters({ ...filters, paymentStatus: e.target.value })}>
          <option value="">All</option>
          {["unpaid", "paid", "failed", "refunded"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </Select>
      </div>
      {orders === null ? <Skeleton className="h-64 rounded-3xl" /> : orders.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-ink/60">No orders match these filters.</p>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-border bg-surface shadow-sm dark:border-white/10 dark:bg-white/5">
          <table className="min-w-full text-left text-sm">
            <thead><tr className="border-b border-border text-xs uppercase tracking-wide text-ink/50 dark:border-white/10 dark:text-white/50">
              <th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Seller</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th><th className="px-4 py-3 text-right">Actions</th>
            </tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} className="border-b border-border/60 last:border-0 dark:border-white/5">
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/user/orders/${o._id}`} className="font-mono font-medium hover:text-plum">#{String(o._id).slice(-8)}</Link>
                    <span className="block max-w-44 truncate text-xs text-ink/50">{o.listingTitle}</span>
                  </td>
                  <td className="px-4 py-3">{o.buyer?.name || "—"}<span className="block text-xs text-ink/45 dark:text-white/45">{o.buyer?.email}</span></td>
                  <td className="px-4 py-3">{o.seller?.businessName || o.seller?.name || "—"}</td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(o.amount)}</td>
                  <td className="px-4 py-3"><Badge tone={statusTone(o.paymentStatus)} className="capitalize">{o.paymentStatus}</Badge></td>
                  <td className="px-4 py-3"><Badge tone={statusTone(o.status)} className="capitalize">{o.status}</Badge></td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink/60 dark:text-white/60">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    {o.paymentStatus === "paid" && <Button size="sm" variant="outline" className="h-7 px-3 text-xs" disabled={busyId === o._id} onClick={() => refund(o)}>Mark refunded</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
