"use client";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch, formatDate, formatPrice } from "@/lib/api";
import { Badge, Button, Spinner, statusTone } from "./ui";

/**
 * Shared orders table.
 * mode="buyer": mark-delivered / cancel / review actions (also used for seller purchases).
 * mode="sales": seller marks confirmed paid orders as shipped.
 */
export default function OrdersTable({ orders, mode = "buyer", onChanged }) {
  const [busyId, setBusyId] = useState("");

  const act = async (order, path, successMsg, body = {}) => {
    setBusyId(order._id);
    try {
      await apiFetch(path, { method: "PATCH", body });
      toast.success(successMsg);
      onChanged?.();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="overflow-x-auto rounded-3xl border border-border bg-surface shadow-sm dark:border-white/10 dark:bg-white/5">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs uppercase tracking-wide text-ink/50 dark:border-white/10 dark:text-white/50">
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">
              {mode === "sales" ? "Buyer" : "Seller"}
            </th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Payment</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr
              key={o._id}
              className="border-b border-border/60 last:border-0 dark:border-white/5"
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  {o.listingImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={o.listingImage}
                      alt=""
                      className="h-11 w-14 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-plum">
                      BN
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="max-w-44 truncate font-medium">
                      {o.listingTitle}
                    </p>
                    <p className="font-mono text-xs text-ink/45">
                      #{String(o._id).slice(-8)}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                {mode === "sales"
                  ? o.buyer?.name || "Buyer"
                  : o.seller?.businessName || o.seller?.name || "Seller"}
                <span className="block text-xs text-ink/45">
                  {mode === "sales" ? o.buyer?.email : ""}
                </span>
              </td>
              <td className="px-4 py-3 font-semibold">
                {formatPrice(o.amount)}
              </td>
              <td className="px-4 py-3">
                <Badge
                  tone={statusTone(o.paymentStatus)}
                  className="capitalize"
                >
                  {o.paymentStatus}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <Badge tone={statusTone(o.status)} className="capitalize">
                  {o.status}
                </Badge>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-ink/60 dark:text-white/60">
                {formatDate(o.createdAt)}
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  <Link
                    href={
                      mode === "sales"
                        ? `/dashboard/seller/sales/${o._id}`
                        : `/dashboard/user/orders/${o._id}`
                    }
                    className="rounded-full border border-plum/30 px-3 py-1.5 text-xs font-semibold text-plum hover:bg-pale-purple dark:text-lavender"
                  >
                    View
                  </Link>
                  {mode === "sales" &&
                    o.status === "confirmed" &&
                    o.paymentStatus === "paid" && (
                      <Button
                        size="sm"
                        disabled={busyId === o._id}
                        onClick={() =>
                          act(
                            o,
                            `/api/orders/seller/${o._id}`,
                            "Order marked as shipped",
                            { status: "shipped" },
                          )
                        }
                      >
                        {busyId === o._id ? <Spinner /> : "Mark shipped"}
                      </Button>
                    )}
                  {mode === "buyer" &&
                    o.status === "shipped" &&
                    o.paymentStatus === "paid" && (
                      <Button
                        size="sm"
                        disabled={busyId === o._id}
                        onClick={() =>
                          act(
                            o,
                            `/api/orders/my/${o._id}/deliver`,
                            "Marked as delivered — you can now leave a review",
                          )
                        }
                      >
                        {busyId === o._id ? <Spinner /> : "Mark delivered"}
                      </Button>
                    )}
                  {mode === "buyer" && o.status === "delivered" && (
                    <Link
                      href={`/dashboard/user/orders/${o._id}#review`}
                      className="rounded-full bg-pale-purple px-3 py-1.5 text-xs font-semibold text-plum-dark hover:bg-muted"
                    >
                      Review
                    </Link>
                  )}
                  {mode === "buyer" &&
                    o.status === "pending" &&
                    o.paymentStatus === "unpaid" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === o._id}
                        onClick={() =>
                          act(
                            o,
                            `/api/orders/my/${o._id}/cancel`,
                            "Order cancelled",
                          )
                        }
                      >
                        Cancel
                      </Button>
                    )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
