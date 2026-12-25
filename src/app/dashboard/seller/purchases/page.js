"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import OrdersTable from "@/components/OrdersTable";
import { Button, EmptyState, PageHeader, Skeleton } from "@/components/ui";

export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState(null);
  const load = useCallback(() => {
    apiFetch("/api/orders/my").then((r) => setOrders(r.data)).catch((e) => { toast.error(e.message); setOrders([]); });
  }, []);
  useEffect(load, [load]);
  return (
    <div>
      <PageHeader title="My Purchases" subtitle="As a buyer: track your purchases, mark deliveries, and review other sellers." />
      {orders === null ? <Skeleton className="h-64 rounded-3xl" /> : orders.length === 0 ? (
        <EmptyState title="No purchases yet" message="Sellers can buy too — browse the marketplace and your purchases will appear here." action={<Link href="/listings"><Button>Browse listings</Button></Link>} />
      ) : (
        <OrdersTable orders={orders} mode="buyer" onChanged={load} />
      )}
    </div>
  );
}
