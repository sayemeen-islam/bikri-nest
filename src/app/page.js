"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShieldCheck, BadgeCheck, CreditCard, Star, FolderSearch, ArrowRight, Sparkles } from "lucide-react";
import { publicFetch, startSellingPath } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import ListingCard from "@/components/ListingCard";
import { Button, Card, EmptyState, Skeleton } from "@/components/ui";

const HERO_IMG = "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=80";
const STEPS = [
  { title: "Create your account", text: "Register as a Buyer to browse and purchase, or as a Seller and submit your business for verification." },
  { title: "Browse or list a product", text: "Search moderated pre-owned listings, or approved sellers can list items with photos, condition and location." },
  { title: "Pay securely", text: "Checkout is handled by Stripe. The marketplace only confirms payment after verifying it on the server." },
  { title: "Receive & review", text: "The seller ships your item, you mark it delivered when it arrives, and you can rate the seller." },
];
const WHY = [
  { icon: BadgeCheck, title: "Verified Sellers", text: "Sellers are reviewed and approved by admins before they can list products." },
  { icon: ShieldCheck, title: "Moderated Listings", text: "Every listing is approved before it appears publicly. Rejected and sold items are not purchasable." },
  { icon: CreditCard, title: "Secure Payments", text: "One-time Stripe checkout with server-side verification — no order is marked paid from a browser redirect alone." },
  { icon: Star, title: "Community Reviews", text: "Only buyers of delivered orders can review sellers, so ratings reflect real purchases." },
  { icon: FolderSearch, title: "Organized Discovery", text: "Search by title or description and filter by category, condition, location and price range." },
];

function HomeContent() {
  const router = useRouter();
  const { data: session } = useSession();
  const sellPath = startSellingPath(session?.user);
  const [query, setQuery] = useState("");
  const [featured, setFeatured] = useState(null);
  const [categories, setCategories] = useState(null);
  const [featuredError, setFeaturedError] = useState(false);
  const [categoriesError, setCategoriesError] = useState(false);

  useEffect(() => {
    publicFetch("/api/listings?featured=true&page=1&limit=8")
      .then((r) => setFeatured(r.data))
      .catch(() => setFeaturedError(true));
    publicFetch("/api/categories")
      .then((r) => setCategories(r.data))
      .catch(() => setCategoriesError(true));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-plum-dark text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={HERO_IMG} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-r from-plum-dark via-plum-dark/70 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium">
            <Sparkles className="h-4 w-4" /> Community marketplace for pre-owned products
          </p>
          <h1 className="max-w-2xl font-display text-4xl font-black leading-tight tracking-tight sm:text-5xl">
            Good products deserve a second home.
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/80 sm:text-lg">
            Buy and sell pre-owned electronics, furniture, fashion and more on BikriNest — from verified sellers, with secure payments and community reviews.
          </p>
          <form
            onSubmit={(e) => { e.preventDefault(); router.push(query.trim() ? `/listings?search=${encodeURIComponent(query.trim())}` : "/listings"); }}
            className="mt-7 flex max-w-xl items-center gap-2 rounded-full bg-white p-1.5 shadow-plum"
          >
            <Search className="ml-2 h-5 w-5 shrink-0 text-ink/40 dark:text-white/40" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search phones, furniture, bikes…" className="h-10 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" />
            <Button type="submit" className="shrink-0">Search</Button>
          </form>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={sellPath} className="inline-flex items-center gap-2 rounded-full bg-lavender px-6 py-3 text-sm font-semibold text-white shadow-plum transition hover:bg-plum">Start Selling <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/listings" className="inline-flex items-center rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">Explore Listings</Link>
          </div>
        </div>
      </section>

      {/* Featured listings */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl font-black tracking-tight">Featured listings</h2>
            <p className="mt-1 text-sm text-ink/60 dark:text-white/60">Highlighted by the BikriNest team from approved, available listings.</p>
          </div>
          <Link href="/listings" className="text-sm font-semibold text-plum hover:text-plum-dark dark:text-lavender">Browse all listings →</Link>
        </div>
        {featured === null && !featuredError ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-3xl" />)}
          </div>
        ) : featuredError ? (
          <Card className="border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300" role="alert">
            Unable to load featured listings. Please try again.
          </Card>
        ) : featured.length === 0 ? (
          <EmptyState title="No featured listings yet" message="Featured items picked by our admins will appear here. In the meantime, browse everything available." action={<Link href="/listings"><Button>Explore Listings</Button></Link>} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((item) => <ListingCard key={item._id} item={item} />)}
          </div>
        )}
      </section>

      {/* Popular categories */}
      <section className="bg-pale-purple/50 dark:bg-white/5">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 className="font-display text-3xl font-black tracking-tight">Popular categories</h2>
          <p className="mt-1 text-sm text-ink/60 dark:text-white/60">Browse by what you need, managed live by our admins.</p>
          {categories === null && !categoriesError ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl" />)}</div>
          ) : categoriesError ? (
            <p className="mt-6 text-sm text-red-600 dark:text-red-300" role="alert">Unable to load categories. Please try again.</p>
          ) : categories.length === 0 ? (
            <p className="mt-6 text-sm text-ink/60">Categories are being set up. Check back soon.</p>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {categories.slice(0, 10).map((cat) => (
                <Link key={cat._id} href={`/listings?category=${cat._id}`} className="group overflow-hidden rounded-3xl border border-border bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-plum dark:border-white/10 dark:bg-white/5">
                  {cat.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cat.image} alt={cat.name} loading="lazy" className="h-28 w-full object-cover" />
                  ) : (
                    <div className="flex h-28 items-center justify-center bg-muted font-display text-lg font-bold text-plum">{cat.name}</div>
                  )}
                  <div className="p-4">
                    <h3 className="font-display text-lg font-bold">{cat.name}</h3>
                    {cat.description && <p className="mt-1 line-clamp-2 text-xs text-ink/60 dark:text-white/60">{cat.description}</p>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-3xl font-black tracking-tight">How BikriNest works</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {STEPS.map((s, i) => (
            <Card key={s.title} className="p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-plum font-display text-base font-black text-white">{i + 1}</span>
              <h3 className="mt-3 font-display text-lg font-bold">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink/60 dark:text-white/60">{s.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Why choose */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
        <h2 className="font-display text-3xl font-black tracking-tight">Why choose BikriNest?</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {WHY.map((w) => (
            <Card key={w.title} className="p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-pale-purple text-plum"><w.icon className="h-5 w-5" /></span>
              <h3 className="mt-3 font-display text-base font-bold">{w.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink/60 dark:text-white/60">{w.text}</p>
            </Card>
          ))}
        </div>

        <div className="mt-12 overflow-hidden rounded-[2rem] bg-plum px-6 py-10 text-center text-white shadow-plum sm:px-10">
          <h2 className="font-display text-3xl font-black tracking-tight">Have something to sell?</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-white/80">Register as a seller, get verified by our team, and list your pre-owned items in front of a community of buyers.</p>
          <Link href={sellPath} className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-semibold text-plum transition hover:bg-pale-purple">Start Selling <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16"><Skeleton className="h-64 rounded-3xl" /></div>}><HomeContent /></Suspense>;
}
