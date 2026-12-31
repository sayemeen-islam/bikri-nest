import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender/60 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 dark:focus-visible:ring-offset-coal [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-plum text-white shadow-plum hover:bg-plum-dark active:translate-y-px",
        default: "bg-plum text-white shadow-plum hover:bg-plum-dark active:translate-y-px",
        flame: "bg-lavender text-white shadow-plum hover:bg-plum active:translate-y-px",
        outline:
          "border border-plum/30 bg-transparent text-plum hover:bg-pale-purple dark:border-white/25 dark:text-white dark:hover:bg-white/10",
        ghost: "hover:bg-pale-purple dark:hover:bg-white/10",
        dark: "bg-ink text-white shadow-plum hover:bg-plum-dark dark:bg-cream dark:text-ink",
        secondary: "bg-muted text-ink hover:bg-pale-purple dark:bg-white/10 dark:text-white dark:hover:bg-white/15",
        danger: "bg-red-600 text-white hover:bg-red-700",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 rounded-full px-4",
        lg: "h-11 rounded-full px-7",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  }
);

function Button({ className, variant, size, ...props }) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
