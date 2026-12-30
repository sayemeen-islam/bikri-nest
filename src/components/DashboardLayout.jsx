"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu, X, LayoutDashboard, Store, PlusCircle, ShoppingBag, TrendingUp, Heart, Star, UserPlus, Settings,
  Users, UserCheck, ClipboardCheck, ListOrdered, FolderTree, CreditCard, MessageSquareText, UserRound, ShoppingCart,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { Badge } from "./ui";

const NAVS = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: UserPlus },
    { href: "/dashboard/user/profile", label: "Profile Settings", icon: Settings },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: Store },
    { href: "/dashboard/seller/listings/new", label: "Create Listing", icon: PlusCircle },
    { href: "/dashboard/seller/sales", label: "My Sales", icon: TrendingUp },
    { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingCart },
    { href: "/dashboard/seller/profile", label: "Profile Settings", icon: Settings },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: UserCheck },
    { href: "/dashboard/admin/applications", label: "Seller Applications", icon: ClipboardCheck },
    { href: "/dashboard/admin/listings", label: "Manage Listings", icon: ListOrdered },
    { href: "/dashboard/admin/categories", label: "Manage Categories", icon: FolderTree },
    { href: "/dashboard/admin/orders", label: "Manage Orders", icon: ShoppingBag },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Manage Reviews", icon: MessageSquareText },
    { href: "/dashboard/admin/profile", label: "Profile Settings", icon: Settings },
  ],
};

export default function DashboardLayout({ role, children }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = session?.user;
  const isActive = (item) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-white/15 px-5 py-4">
        {user?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="h-10 w-10 rounded-full object-cover" />
        ) : (
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lavender font-bold text-white">{user?.name?.[0]?.toUpperCase() || "U"}</span>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{user?.name || "User"}</p>
          <p className="truncate text-xs text-white/60">{user?.email}</p>
          <Badge tone="plum" className="mt-1 capitalize">{user?.role || role}{user?.role === "seller" && user?.sellerStatus ? ` · ${user.sellerStatus}` : ""}</Badge>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAVS[role].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              isActive(item) ? "bg-plum text-white shadow-plum" : "text-white/85 hover:bg-white/10 hover:text-white"
            }`}
          >
            <item.icon className="h-4.5 w-4.5 shrink-0" /> {item.label}
          </Link>
        ))}
      </nav>
      <p className="px-5 py-4 text-xs text-white/45">
        <UserRound className="mr-1 inline h-3.5 w-3.5" /> Signed in as {user?.role || role}
      </p>
    </div>
  );

  return (
    <div className="mx-auto flex max-w-7xl gap-0 px-0 sm:px-4 lg:gap-6 lg:px-6">
      <aside className="sticky top-24 hidden max-h-[calc(100vh-7.5rem)] w-64 shrink-0 overflow-hidden rounded-3xl bg-plum-dark text-white shadow-plum xl:block">
        {sidebar}
      </aside>
      <div className="w-full min-w-0 flex-1 px-4 py-6 sm:px-2 lg:py-8">
        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="mb-4 flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold xl:hidden dark:border-white/20"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />} Dashboard menu
        </button>
        {mobileOpen && (
          <div className="mb-4 overflow-hidden rounded-3xl bg-plum-dark text-white shadow-plum xl:hidden">{sidebar}</div>
        )}
        {children}
      </div>
    </div>
  );
}
