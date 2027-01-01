"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { publicFetch, CONDITIONS } from "@/lib/api";
import ListingCard from "@/components/ListingCard";
import { Button, EmptyState, Input, PageHeader, Select, Skeleton, Spinner } from "@/components/ui";

const filtersFromParams = (p) => ({
  search: p.get("search") || "",
  category: p.get("category") || "",
  condition: p.get("condition") || "",
  location: p.get("location") || "",
  minPrice: p.get("minPrice") || "",
  maxPrice: p.get("maxPrice") || "",
  sortBy: p.get("sortBy") || "newest",
  order: p.get("order") || "asc",
  page: Number(p.get("page")) || 1,
});

function BrowseContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [filters, setFilters] = useState(() => filtersFromParams(params));
  const [searchText, setSearchText] = useState(params.get("search") || "");
  const lastParamsRef = useRef(params.toString());

  // Keep filters in sync when the URL changes without a remount (e.g. a
  // Navbar search while already on /listings, or Apply/Clear navigation).
  useEffect(() => {
    const serialized = params.toString();
    if (serialized === lastParamsRef.current) return;
    lastParamsRef.current = serialized;
    const next = filtersFromParams(params);
    setFilters((prev) => (Object.keys(next).every((k) => prev[k] === next[k]) ? prev : next));
    setSearchText(next.search);
  }, [params]);
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState(null);
  const [loadedQuery, setLoadedQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    publicFetch("/api/categories").then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  // Debounce free-text search so typing does not fire an API call per keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      setFilters((f) => (f.search === searchText ? f : { ...f, search: searchText, page: 1 }));
    }, 400);
    return () => clearTimeout(t);
  }, [searchText]);

  const query = useMemo(() => {
    const q = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v !== "" && v !== null) q.set(k, String(v)); });
    if (filters.sortBy !== "price") q.delete("order");
    if (!q.get("page") || Number(q.get("page")) < 1) q.set("page", "1");
    return q.toString();
  }, [filters]);

  useEffect(() => {
    let cancelled = false;
    publicFetch(`/api/listings?${query}`)
      .then((r) => { if (!cancelled) { setData(r); setLoadedQuery(query); setError(""); } })
      .catch(() => { if (!cancelled) { setData(null); setLoadedQuery(query); setError("Unable to load listings. Please try again."); } });
    return () => { cancelled = true; };
  }, [query]);
  const loading = loadedQuery !== query;

  const set = (patch) => setFilters((f) => ({ ...f, ...patch, page: patch.page ?? 1 }));

  // Debounced live search is the source of truth for results; keep the URL
  // in sync (500ms after state settles) without refetching. The params-sync
  // effect above makes this loop-free: synced URLs re-set identical filters.
  useEffect(() => {
    const t = setTimeout(() => {
      const q = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v && !(k === "order" && filters.sortBy !== "price")) q.set(k, String(v)); });
      if (q.toString() !== params.toString()) {
        router.replace(q.toString() ? `/listings?${q.toString()}` : "/listings", { scroll: false });
      }
    }, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader title="Browse Listings" subtitle="Approved pre-owned products from verified BikriNest sellers. Search, filter, sort — results come from the live marketplace database." />

      <form
        onSubmit={(e) => e.preventDefault()}
        className="mb-6 grid grid-cols-1 gap-3 rounded-3xl border border-border bg-surface p-4 shadow-sm dark:border-white/10 dark:bg-white/5 sm:grid-cols-2 lg:grid-cols-4 [&>*]:min-w-0"
      >
        <label className="block sm:col-span-2 lg:col-span-1">
          <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-ink/80 dark:text-white/80"><Search className="h-4 w-4 text-plum dark:text-lavender" /> Search title / description</span>
          <input
            value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="e.g. iPhone, sofa…"
            className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm shadow-sm outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/25 dark:bg-coal dark:border-white/15"
          />
        </label>
        <Select label="Category" value={filters.category} onChange={(e) => set({ category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </Select>
        <Select label="Condition" value={filters.condition} onChange={(e) => set({ condition: e.target.value })}>
          <option value="">Any condition</option>
          {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </Select>
        <Input label="Location" value={filters.location} onChange={(e) => set({ location: e.target.value })} placeholder="e.g. Dhaka" />
        <Input label="Min price (BDT)" type="number" min="0" value={filters.minPrice} onChange={(e) => set({ minPrice: e.target.value })} placeholder="No minimum" />
        <Input label="Max price (BDT)" type="number" min="0" value={filters.maxPrice} onChange={(e) => set({ maxPrice: e.target.value })} placeholder="No maximum" />
        <Select label="Sort by" value={filters.sortBy} onChange={(e) => set({ sortBy: e.target.value })}>
          <option value="newest">Newest first</option>
          <option value="price">Price</option>
          <option value="popular">Most viewed</option>
        </Select>
        <div className="flex items-end gap-2">
          <Select label="Price order" value={filters.sortBy === "price" ? filters.order : ""} onChange={(e) => set({ order: e.target.value, sortBy: "price" })}>
            <option value="" disabled hidden>Price order</option>
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </Select>
        </div>
        <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-4">
          <Button type="button" variant="outline" onClick={() => { setSearchText(""); setFilters({ search: "", category: "", condition: "", location: "", minPrice: "", maxPrice: "", sortBy: "newest", order: "asc", page: 1 }); router.replace("/listings"); }}>Clear filters</Button>
          {loading && <span className="flex items-center gap-1.5 text-xs text-ink/60 dark:text-white/60"><Spinner className="h-3.5 w-3.5" /> Searching…</span>}
          {error && <span className="text-sm text-red-600 dark:text-red-300" role="alert">{error}</span>}
        </div>
      </form>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-3xl" />)}
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-10 text-center text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300" role="alert">
          Unable to load listings. Please try again.
        </div>
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          title="No listings match your search"
          message="Try a different keyword, widen the price range, or clear filters to see everything currently available."
          action={<Button variant="outline" onClick={() => { setSearchText(""); setFilters({ search: "", category: "", condition: "", location: "", minPrice: "", maxPrice: "", sortBy: "newest", order: "asc", page: 1 }); router.replace("/listings"); }}>Clear filters</Button>}
        />
      ) : (
        <>
          <p className="mb-4 text-sm text-ink/60 dark:text-white/60">{data.pagination.total} listing(s) found · page {data.pagination.page} of {data.pagination.totalPages}</p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.data.map((item) => <ListingCard key={item._id} item={item} />)}
          </div>
          {data.pagination.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <Button variant="outline" disabled={filters.page <= 1} onClick={() => set({ page: filters.page - 1 })}>Previous</Button>
              <span className="text-sm font-medium">Page {data.pagination.page} / {data.pagination.totalPages}</span>
              <Button variant="outline" disabled={filters.page >= data.pagination.totalPages} onClick={() => set({ page: filters.page + 1 })}>Next</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BrowseListingsPage() {
  return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><Skeleton className="h-96 rounded-3xl" /></div>}><BrowseContent /></Suspense>;
}
