import { CheckCircle2, XCircle, Ban, Clock, Truck, PackageCheck, BadgeDollarSign } from "lucide-react";

const STEPS = [
  { key: "pending", label: "Order placed", icon: Clock },
  { key: "confirmed", label: "Payment confirmed", icon: BadgeDollarSign },
  { key: "shipped", label: "Shipped by seller", icon: Truck },
  { key: "delivered", label: "Delivered", icon: PackageCheck },
];

export default function OrderTimeline({ order }) {
  const idx = STEPS.findIndex((s) => s.key === order.status);
  const terminal =
    order.status === "cancelled" ? { label: "Cancelled", icon: Ban }
    : order.status === "refunded" ? { label: "Refunded", icon: XCircle }
    : null;
  return (
    <div className="rounded-xl bg-pale-purple/60 p-4 dark:bg-white/5">
      <h4 className="mb-3 text-sm font-bold">Order status timeline</h4>
      <ol className="space-y-3">
        {STEPS.map((s, i) => {
          const done = idx >= i;
          return (
            <li key={s.key} className="flex items-center gap-3 text-sm">
              <span className={`flex h-7 w-7 items-center justify-center rounded-full ${done ? "bg-plum text-white" : "bg-ink/10 text-ink/50 dark:bg-white/10 dark:text-white/50"}`}>
                <s.icon className="h-4 w-4" />
              </span>
              <span className={done ? "font-semibold" : "text-ink/50 dark:text-white/50"}>
                {s.label}
                {i === 0 && order.createdAt ? <span className="ml-2 text-xs font-normal opacity-70">{new Date(order.createdAt).toLocaleString()}</span> : null}
              </span>
            </li>
          );
        })}
        {terminal && (
          <li className="flex items-center gap-3 text-sm font-semibold text-red-600">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-50"><terminal.icon className="h-4 w-4" /></span>
            {terminal.label}
          </li>
        )}
      </ol>
      <p className="mt-2 text-xs text-ink/50 dark:text-white/50">
        Order status: <span className="font-semibold capitalize">{order.status}</span> · Payment: <span className="font-semibold capitalize">{order.paymentStatus}</span>
      </p>
    </div>
  );
}
