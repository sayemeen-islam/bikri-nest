
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { apiFetch, formatDate, formatPrice } from "@/lib/api";
import OrderTimeline from "@/components/OrderTimeline";
import ReviewForm from "@/components/ReviewForm";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  Skeleton,
  Spinner,
  statusTone,
} from "@/components/ui";

export default function OrderDetailsPage({ mode = "buyer" }) {
  const { id } = useParams();
  const { data: session } = useSession();

  const isBuyerView = mode === "buyer";
  const isSellerView = mode === "seller";
  const ordersPath = isSellerView
    ? "/dashboard/seller/sales"
    : "/dashboard/user/orders";

  const [order, setOrder] = useState(undefined);
  const [myReviews, setMyReviews] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    apiFetch(`/api/orders/${id}`)
      .then((r) => setOrder(r.data))
      .catch(() => setOrder(null));

    if (isBuyerView) {
      apiFetch("/api/reviews/my")
        .then((r) => setMyReviews(r.data))
        .catch(() => setMyReviews([]));
    }
  }, [id, isBuyerView]);

  useEffect(load, [load]);

  const act = async (path, msg, body = {}) => {
    setBusy(true);
    try {
      await apiFetch(path, { method: "PATCH", body });
      toast.success(msg);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (order === undefined)
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    );

  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        message="This order does not exist or you do not have permission to view it."
        action={
          <Link href={ordersPath}>
            <Button>
              Back to {isSellerView ? "Sales" : "My Orders"}
            </Button>
          </Link>
        }
      />
    );
  }

  const addr = order.shippingAddress || {};
  const addrText =
    typeof addr === "string"
      ? addr
      : [addr.name, addr.phone, addr.address, addr.city, addr.postalCode]
          .filter(Boolean)
          .join(" · ");

  const myReview = myReviews.find((r) => r.orderId === order._id);
  const isActualBuyer = Boolean(session?.user?.id && String(session.user.id) === String(order.buyerId));
  const isActualSeller = Boolean(session?.user?.id && String(session.user.id) === String(order.sellerId));
  const listingIsPublic =
    order.listing && (order.listing.status === "approved" || order.listing.status === "active");

  const canReview =
    isBuyerView &&
    isActualBuyer &&
    order.status === "delivered" &&
    order.paymentStatus === "paid" &&
    !myReview;

  return (
    <div>
      <PageHeader
        title={`Order #${String(order._id).slice(-8)}`}
        subtitle={`Placed ${formatDate(order.createdAt)} · ${order.listingTitle}`}
        action={
          <Link href={ordersPath}>
            <Button variant="outline">Back to orders</Button>
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Card className="flex gap-4 p-5">
            {order.listingImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={order.listingImage}
                alt=""
                className="h-24 w-28 shrink-0 rounded-2xl object-cover"
              />
            ) : (
              <span className="flex h-24 w-28 shrink-0 items-center justify-center rounded-2xl bg-muted font-display font-bold text-plum">
                BN
              </span>
            )}

            <div className="min-w-0 text-sm">
              <h2 className="font-display text-xl font-bold">
                {order.listingTitle}
              </h2>
              <p className="mt-1 font-medium">
                Seller:{" "}
                {order.seller?.businessName || order.seller?.name || "—"}
              </p>
              <p className="text-ink/60 dark:text-white/60">
                {order.seller?.email}
              </p>
              <p className="mt-1 text-ink/60 dark:text-white/60">
                Buyer: {order.buyer?.name} · {order.buyer?.email}
              </p>

              <p className="mt-2 flex flex-wrap gap-2">
                <Badge tone={statusTone(order.status)} className="capitalize">
                  {order.status}
                </Badge>
                <Badge
                  tone={statusTone(order.paymentStatus)}
                  className="capitalize"
                >
                  Payment: {order.paymentStatus}
                </Badge>
              </p>
            </div>
          </Card>

          <Card className="space-y-2 p-5 text-sm">
            <h3 className="font-display text-base font-bold">Order details</h3>

            <p>
              <span className="font-medium">Amount:</span>{" "}
              {formatPrice(order.amount)}
            </p>
            <p>
              <span className="font-medium">Shipping address:</span>{" "}
              {addrText || "—"}
            </p>
            <p>
              <span className="font-medium">Updated:</span>{" "}
              {formatDate(order.updatedAt || order.createdAt)}
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              {isBuyerView &&
                isActualBuyer &&
                order.status === "shipped" &&
                order.paymentStatus === "paid" && (
                  <Button
                    disabled={busy}
                    onClick={() =>
                      act(
                        `/api/orders/my/${order._id}/deliver`,
                        "Marked as delivered",
                      )
                    }
                  >
                    {busy ? <Spinner /> : "Mark as delivered"}
                  </Button>
                )}

              {isBuyerView &&
                isActualBuyer &&
                order.status === "pending" &&
                order.paymentStatus === "unpaid" && (
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      act(
                        `/api/orders/my/${order._id}/cancel`,
                        "Order cancelled",
                      )
                    }
                  >
                    Cancel order
                  </Button>
                )}

              {isSellerView && isActualSeller && order.status === "confirmed" && order.paymentStatus === "paid" && (
                <Button
                  disabled={busy}
                  onClick={() =>
                    act(`/api/orders/seller/${order._id}`, "Order marked as shipped", { status: "shipped" })
                  }
                >
                  {busy ? <Spinner /> : "Mark as shipped"}
                </Button>
              )}

              {listingIsPublic && (
                <Link href={`/listings/${order.listingId}`}>
                  <Button variant="outline">View listing</Button>
                </Link>
              )}
            </div>
          </Card>

          {isBuyerView && (
            <div id="review">
              {myReview ? (
                <Card className="p-5 text-sm">
                  <h3 className="font-display text-base font-bold">
                    Your review
                  </h3>
                  <p className="mt-1 font-semibold">
                    {myReview.rating}/5 stars
                  </p>
                  <p className="mt-1 text-ink/70 dark:text-white/70">
                    {myReview.comment}
                  </p>
                </Card>
              ) : canReview ? (
                <Card className="p-5">
                  <h3 className="mb-3 font-display text-base font-bold">
                    Review this purchase
                  </h3>
                  <ReviewForm orderId={order._id} onDone={load} />
                </Card>
              ) : null}
            </div>
          )}
        </div>

        <OrderTimeline order={order} />
      </div>
    </div>
  );
}
