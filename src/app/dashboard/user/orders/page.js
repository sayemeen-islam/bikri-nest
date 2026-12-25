"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import OrdersTable from "@/components/OrdersTable";
import { Button, EmptyState, PageHeader, Select, Skeleton } from "@/components/ui";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [status, setStatus] = useState("");
  const load = useCallback(() => {
    apiFetch("/api/orders/my").then((r) => setOrders(r.data)).catch((e) => { toast.error(e.message); setOrders([]); });
  }, []);
  useEffect(load, [load]);
  const visible = (orders || []).filter((o) => !status || o.status === status);

  return (
    <div>
      <PageHeader title="My Orders" subtitle="Track purchases, mark shipped items as delivered, and review sellers." action={
        <Select label="" value={status} onChange={(e) => setStatus(e.target.value)} className="w-44">
          <option value="">All statuses</option>
          {["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </Select>
      } />
      {orders === null ? (
        <Skeleton className="h-64 rounded-3xl" />
      ) : visible.length === 0 ? (
        <EmptyState title="No orders found" message="When you buy something on BikriNest, it will show up here with payment and delivery tracking." action={<Link href="/listings"><Button>Browse listings</Button></Link>} />
      ) : (
        <OrdersTable orders={visible} mode="buyer" onChanged={load} />
      )}
    </div>
  );
}
