"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Store, Menu, X, Moon, Sun, ChevronDown, LayoutDashboard, Settings, LogOut, ShoppingBag, Heart, Search } from "lucide-react";
import { toast } from "sonner";
import { useSession, signOut } from "@/lib/auth-client";
import { apiFetch, dashboardPath, ordersPath, clearTokenCache } from "@/lib/api";
import { useTheme } from "./theme";
import { Badge } from "./ui";

export default function Navbar() {
  const { data: session } = useSession();
  const { theme, toggle } = useTheme();
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!session?.user?.id) return; // signed out: `user` below derives to null from the session
    let cancelled = false;
    apiFetch("/api/users/me")
      .then((r) => { if (!cancelled) setMe({ userId: session.user.id, data: r.data }); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [session?.user?.id]);

  const handleSignOut = async () => {
    await signOut();
    clearTokenCache();
    setOpen(false);
    setMe(null);
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  };

  const user = session?.user ? (me?.userId === session.user.id ? me.data : session.user) : null;
  const dash = user ? dashboardPath(user.role, user.sellerStatus) : "/sign-in";
  const submitSearch = (e) => {
    e.preventDefault();
    // Keep any existing listing filters when searching again from /listings;
    // only the keyword (and page) changes. Empty input clears just the keyword.
    const onListings = window.location.pathname === "/listings";
    const q = new URLSearchParams(onListings ? window.location.search : "");
    if (query.trim()) q.set("search", query.trim());
    else q.delete("search");
    q.delete("page");
    const qs = q.toString();
    router.push(qs ? `/listings?${qs}` : "/listings");
    setMobile(false);
  };

  const links = [
    { href: "/", label: "Home" },
    { href: "/listings", label: "Browse Listings" },
    { href: "/categories", label: "Categories" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur dark:bg-coal/95 dark:border-white/10">
      <nav className="mx-auto flex h-16 w-full min-w-0 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-plum text-white shadow-plum">
            <Store className="h-5 w-5" />
          </span>
          <span className="hidden font-display text-[22px] font-black tracking-tight min-[360px]:block">
            Bikri<span className="text-lavender">Nest</span>
          </span>
        </Link>

        <div className="hidden items-center gap-5 text-sm font-medium lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-plum dark:hover:text-lavender">{l.label}</Link>
          ))}
        </div>

        <form onSubmit={submitSearch} className="ml-2 hidden min-w-0 flex-1 max-w-xs items-center md:flex">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40 dark:text-white/40" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              className="h-10 w-full rounded-full border border-border bg-white pl-9 pr-3 text-sm outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/25 dark:bg-white/5 dark:border-white/15"
            />
          </div>
        </form>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button onClick={toggle} aria-label="Toggle theme" className="rounded-full p-2 hover:bg-pale-purple dark:hover:bg-white/10">
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {!user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/sign-in" className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-pale-purple dark:hover:bg-white/10">Login</Link>
              <Link href="/sign-up" className="rounded-full bg-plum px-4 py-2 text-sm font-semibold text-white shadow-plum hover:bg-plum-dark">Register</Link>
            </div>
          ) : (
            <div className="relative">
              <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full p-1 hover:bg-pale-purple dark:hover:bg-white/10">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lavender text-sm font-bold text-white">{user.name?.[0]?.toUpperCase() || "U"}</span>
                )}
                <span className="hidden max-w-28 truncate text-sm font-medium sm:block">{user.name}</span>
                <ChevronDown className="h-4 w-4 opacity-60" />
              </button>
              {open && (
                <div className="absolute right-0 top-12 w-60 rounded-2xl border border-border bg-white p-2 shadow-xl dark:border-white/15 dark:bg-coal">
                  <div className="flex items-center gap-3 px-3 py-2">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.image} alt="" className="h-9 w-9 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender text-sm font-bold text-white">{user.name?.[0]?.toUpperCase() || "U"}</span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <Badge tone="plum" className="capitalize">{user.role}{user.sellerStatus && user.role === "seller" ? ` · ${user.sellerStatus}` : ""}</Badge>
                    </div>
                  </div>
                  <Link href={dash} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-pale-purple dark:hover:bg-white/10">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  {user.role === "seller" && user.sellerStatus === "approved" && (
                    <Link href="/dashboard/seller/listings" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-pale-purple dark:hover:bg-white/10">
                      <Store className="h-4 w-4" /> My Listings
                    </Link>
                  )}
                  {user.role !== "admin" && (
                    <>
                      <Link href={ordersPath(user.role, user.sellerStatus)} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-pale-purple dark:hover:bg-white/10">
                        <ShoppingBag className="h-4 w-4" /> My Orders
                      </Link>
                      <Link href="/dashboard/user/wishlist" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-pale-purple dark:hover:bg-white/10">
                        <Heart className="h-4 w-4" /> Wishlist
                      </Link>
                    </>
                  )}
                  <Link href={`${dash}/profile`} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-pale-purple dark:hover:bg-white/10">
                    <Settings className="h-4 w-4" /> Profile Settings
                  </Link>
                  <button onClick={handleSignOut} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-white/10">
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          )}

          <button onClick={() => setMobile((m) => !m)} className="rounded-full p-2 hover:bg-pale-purple dark:hover:bg-white/10 lg:hidden" aria-label="Menu">
            {mobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>
      <div className="plum-strip" aria-hidden="true" />

      {mobile && (
        <div className="border-t border-border px-4 py-3 dark:border-white/10 lg:hidden">
          <form onSubmit={submitSearch} className="mb-3 md:hidden">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              className="h-10 w-full rounded-full border border-border bg-white px-4 text-sm outline-none focus:border-lavender dark:bg-white/5"
            />
          </form>
          <div className="flex flex-col gap-1 text-sm font-medium">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMobile(false)} className="rounded-lg px-2 py-2 hover:bg-pale-purple dark:hover:bg-white/10">{l.label}</Link>
            ))}
            {!user && (
              <>
                <Link href="/sign-in" onClick={() => setMobile(false)} className="rounded-lg px-2 py-2 hover:bg-pale-purple dark:hover:bg-white/10">Login</Link>
                <Link href="/sign-up" onClick={() => setMobile(false)} className="rounded-lg px-2 py-2 hover:bg-pale-purple dark:hover:bg-white/10">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
