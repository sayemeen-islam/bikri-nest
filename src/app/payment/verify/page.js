"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, XCircle } from "lucide-react";
import { apiFetch, dashboardPath } from "@/lib/api";
import { Button, Card, PageHeader, Spinner } from "@/components/ui";

/** Stripe success landing: the payment is confirmed by the SERVER (POST /api/payments/verify), never by this redirect alone. */
function VerifyContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const orderId = searchParams.get("orderId");
  const [state, setState] = useState(() => (sessionId
    ? { status: "verifying", message: "", order: null, dash: "/dashboard/user" }
    : { status: "error", message: "Missing Stripe session. If you paid, check My Orders before paying again.", order: null, dash: "/dashboard/user" }));
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;
    if (!sessionId) return;
    (async () => {
      try {
        const r = await apiFetch("/api/payments/verify", { method: "POST", body: { sessionId, orderId } });
        let dash = "/dashboard/user";
        try {
          const me = await apiFetch("/api/users/me");
          dash = dashboardPath(me.data.role, me.data.sellerStatus);
        } catch {}
        setState({ status: "success", message: "Payment verified. Your order is confirmed and the seller has been notified.", order: r.data, dash });
        toast.success("Payment verified — order confirmed");
      } catch (e) {
        setState({ status: "error", message: e.message || "Payment could not be verified yet. Please check My Orders before trying again.", order: null, dash: "/dashboard/user" });
        toast.error("Payment verification failed");
      }
    })();
  }, [sessionId, orderId]);

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <PageHeader title="Verifying payment" subtitle="Confirming your Stripe payment with the BikriNest server…" />
      <Card className="p-8 text-center">
        {state.status === "verifying" && (
          <div className="flex flex-col items-center gap-3 text-sm text-ink/60"><Spinner className="h-8 w-8 text-plum dark:text-lavender" /> Verifying with Stripe on the server — please do not pay again.</div>
        )}
        {state.status === "success" && (
          <div className="flex flex-col items-center gap-3">
            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
            <h2 className="font-display text-2xl font-black">Payment successful</h2>
            <p className="text-sm text-ink/60 dark:text-white/60">{state.message}</p>
            {state.order && <p className="text-sm">Order <span className="font-mono font-semibold">{String(state.order._id).slice(-8)}</span> · {state.order.listingTitle}</p>}
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <Link href={state.dash}><Button>Go to my dashboard</Button></Link>
              <Link href="/listings"><Button variant="outline">Continue browsing</Button></Link>
            </div>
          </div>
        )}
        {state.status === "error" && (
          <div className="flex flex-col items-center gap-3">
            <XCircle className="h-12 w-12 text-red-600" />
            <h2 className="font-display text-2xl font-black">We could not verify that payment</h2>
            <p className="text-sm text-ink/60 dark:text-white/60">{state.message}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/user/orders"><Button>Check My Orders</Button></Link>
              <Link href="/listings"><Button variant="outline">Back to listings</Button></Link>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function PaymentVerifyPage() {
  return <Suspense fallback={<div className="mx-auto max-w-xl px-4 py-16 text-sm"><Spinner /> Loading…</div>}><VerifyContent /></Suspense>;
}
