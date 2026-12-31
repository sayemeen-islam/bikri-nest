import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold [&_svg]:size-3.5",
  {
    variants: {
      tone: {
        sand: "bg-muted text-ink dark:bg-white/10 dark:text-white/90",
        red: "bg-red-50 text-red-700 dark:text-red-300",
        green: "bg-emerald-50 text-emerald-700 dark:text-emerald-300",
        amber: "bg-amber-50 text-amber-800 dark:text-amber-200",
        gray: "bg-ink/10 text-ink/70 dark:bg-white/10 dark:text-white/70",
        plum: "bg-pale-purple text-plum-dark dark:text-[#CDB3EC]",
      },
    },
    defaultVariants: { tone: "sand" },
  }
);

function Badge({ className, tone, ...props }) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export { Badge, badgeVariants };
