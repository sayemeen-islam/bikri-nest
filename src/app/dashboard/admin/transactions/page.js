"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch, formatDate, formatPrice } from "@/lib/api";
import { Badge, PageHeader, Skeleton, statusTone } from "@/components/ui";

export default function AdminTransactionsPage() {
  const [txs, setTxs] = useState(null);
  useEffect(() => {
    apiFetch("/api/admin/transactions").then((r) => setTxs(r.data)).catch((e) => { toast.error(e.message); setTxs([]); });
  }, []);
  return (
    <div>
      <PageHeader title="Transactions" subtitle="Stripe payment records from the payments collection. Failed payments can never be flipped to paid from here." />
      {txs === null ? <Skeleton className="h-64 rounded-3xl" /> : txs.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-ink/60">No payment records yet. Verified Stripe checkouts will appear here.</p>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-border bg-surface shadow-sm dark:border-white/10 dark:bg-white/5">
          <table className="min-w-full text-left text-sm">
            <thead><tr className="border-b border-border text-xs uppercase tracking-wide text-ink/50 dark:border-white/10 dark:text-white/50">
              <th className="px-4 py-3">Transaction</th><th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Seller</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th>
            </tr></thead>
            <tbody>
              {txs.map((t) => (
                <tr key={t._id} className="border-b border-border/60 last:border-0 dark:border-white/5">
                  <td className="max-w-44 truncate px-4 py-3 font-mono text-xs" title={t.transactionId}>{t.transactionId}</td>
                  <td className="px-4 py-3 font-mono text-xs">#{String(t.orderId).slice(-8)}</td>
                  <td className="px-4 py-3">{t.buyer?.name || "—"}</td>
                  <td className="px-4 py-3">{t.seller?.businessName || t.seller?.name || "—"}</td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(t.amount)}</td>
                  <td className="px-4 py-3 capitalize">{t.method}</td>
                  <td className="px-4 py-3"><Badge tone={statusTone(t.status === "succeeded" ? "paid" : t.status)} className="capitalize">{t.status}</Badge></td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink/60 dark:text-white/60">{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
