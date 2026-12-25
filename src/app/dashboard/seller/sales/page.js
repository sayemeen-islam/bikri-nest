"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import OrdersTable from "@/components/OrdersTable";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui";

export default function SellerSalesPage() {
  const [orders, setOrders] = useState(null);
  const load = useCallback(() => {
    apiFetch("/api/orders/seller/my").then((r) => setOrders(r.data)).catch((e) => { toast.error(e.message); setOrders([]); });
  }, []);
  useEffect(load, [load]);
  return (
    <div>
      <PageHeader title="My Sales" subtitle="Incoming orders for your listings. Mark confirmed paid orders as shipped once handed to the courier." />
      {orders === null ? <Skeleton className="h-64 rounded-3xl" /> : orders.length === 0 ? (
        <EmptyState title="No sales yet" message="When buyers purchase your approved listings, their orders will appear here." />
      ) : (
        <OrdersTable orders={orders} mode="sales" onChanged={load} />
      )}
    </div>
  );
}
