import { Loader2, Store } from "lucide-react";
import { Input as InputPrimitive } from "./ui/input";
import { cn } from "@/lib/utils";

export { Button, buttonVariants } from "./ui/button";
export { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
export { Badge, badgeVariants } from "./ui/badge";
export { Skeleton } from "./ui/skeleton";

/** Labelled input used across forms (built on the shadcn Input primitive). */
export function Input({ label, error, className, ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-ink/80 dark:text-white/80">{label}</span>}
      <InputPrimitive className={className} {...props} />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

export function Textarea({ label, className, ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-ink/80 dark:text-white/80">{label}</span>}
      <textarea
        className={cn(
          "w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm shadow-sm outline-none transition placeholder:text-ink/35 focus:border-lavender focus:ring-2 focus:ring-lavender/25 dark:border-white/15 dark:bg-white/5 dark:placeholder:text-white/35",
          className
        )}
        rows={4}
        {...props}
      />
    </label>
  );
}

export function Select({ label, className, children, ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-ink/80 dark:text-white/80">{label}</span>}
      <select
        className={cn(
          "flex h-11 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm shadow-sm outline-none transition focus:border-lavender focus:ring-2 focus:ring-lavender/25 dark:border-white/15 dark:bg-coal",
          className
        )}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function statusTone(status) {
  return {
    approved: "green", active: "green", confirmed: "green", paid: "green", delivered: "green", shipped: "plum",
    pending: "amber", unpaid: "amber",
    rejected: "red", cancelled: "gray", refunded: "gray", failed: "red", sold: "gray",
  }[status] || "gray";
}

export function Spinner({ className = "h-4 w-4" }) {
  return <Loader2 className={`${className} animate-spin`} />;
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-white/60 px-6 py-14 text-center dark:border-white/20 dark:bg-white/5">
      <Store className="h-10 w-10 text-lavender" />
      <h3 className="font-display text-xl font-bold">{title}</h3>
      <p className="max-w-md text-sm text-ink/60 dark:text-white/60">{message}</p>
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="break-words font-display text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink/60 dark:text-white/60">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
