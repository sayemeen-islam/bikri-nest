"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { MapPin, Store, Star, Heart, Eye, CalendarDays, ShieldCheck } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch, publicFetch, formatDate, formatPrice, conditionLabel } from "@/lib/api";
import { Badge, Button, Card, EmptyState, Input, Skeleton, Spinner, statusTone } from "@/components/ui";

function DetailContent() {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const [item, setItem] = useState(undefined); // undefined=loading, null=not found
  const [active, setActive] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [sellerReviews, setSellerReviews] = useState(null);
  const [showBuy, setShowBuy] = useState(false);
  const [shipping, setShipping] = useState({ name: "", phone: "", address: "", city: "", postalCode: "" });
  const [presetPhone, setPresetPhone] = useState("");
  const [buying, setBuying] = useState(false);
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    const viewKey = `bikrinest-viewed-${id}`;
    const alreadyViewed = typeof window !== "undefined" && sessionStorage.getItem(viewKey) === "1";
    if (!alreadyViewed && typeof window !== "undefined") sessionStorage.setItem(viewKey, "1");
    // Authenticated owners/admins previews do not count server-side; anonymous
    // repeat renders within this tab are guarded by the sessionStorage flag
    // above combined with the single-fetch ref. Using apiFetch sends the
    // session token when signed in, so owners/admins can preview non-public
    // listings; everyone else only receives publicly available listings.
    apiFetch(`/api/listings/${id}`)
      .then((r) => {
        setItem(r.data);
        if (r.data.sellerId) {
          publicFetch(`/api/reviews/seller/${r.data.sellerId}`)
            .then((rv) => setSellerReviews(rv))
            .catch(() => setSellerReviews(null));
        }
      })
      .catch(() => setItem(null));
    if (searchParams.get("payment") === "cancelled") toast.info("Checkout cancelled — your order was not paid and the listing reservation will expire automatically.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!session?.user || !item) return;
    apiFetch("/api/wishlist").then((r) => setWishlisted(r.data.some((x) => x._id === item._id))).catch(() => {});
    apiFetch("/api/users/me").then((r) => {
      setPresetPhone(r.data.phone || "");
      setShipping((s) => ({ ...s, name: s.name || r.data.name || "", phone: s.phone || r.data.phone || "", address: s.address || r.data.address || "" }));
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id, item?._id]);

  const toggleWishlist = async () => {
    if (!session?.user) { router.push(`/sign-in?next=${encodeURIComponent(`/listings/${id}`)}`); return; }
    setWishBusy(true);
    try {
      if (wishlisted) {
        await apiFetch(`/api/wishlist/${item._id}`, { method: "DELETE" });
        setWishlisted(false);
        toast.success("Removed from wishlist");
      } else {
        await apiFetch("/api/wishlist", { method: "POST", body: { listingId: item._id } });
        setWishlisted(true);
        toast.success("Added to wishlist");
      }
    } catch (e) { toast.error(e.message); } finally { setWishBusy(false); }
  };

  const buyNow = async (e) => {
    e.preventDefault();
    if (!session?.user) { router.push(`/sign-in?next=${encodeURIComponent(`/listings/${id}`)}`); return; }
    if (!shipping.name.trim() || !shipping.phone.trim() || !shipping.address.trim()) return toast.error("Shipping name, phone and address are required");
    setBuying(true);
    try {
      const r = await apiFetch("/api/payments/create-checkout-session", {
        method: "POST",
        body: { listingId: item._id, shippingAddress: shipping },
      });
      toast.success("Redirecting to secure Stripe checkout…");
      window.location.href = r.url;
    } catch (err) {
      toast.error(err.message || "Could not start checkout");
      setBuying(false);
    }
  };

  if (item === undefined) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-2"><Skeleton className="h-96 rounded-3xl" /><div className="space-y-4"><Skeleton className="h-12 w-3/4 rounded-2xl" /><Skeleton className="h-40 rounded-3xl" /><Skeleton className="h-12 w-40 rounded-full" /></div></div>
      </div>
    );
  }
  if (!item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <EmptyState title="Listing not found" message="This listing may have been removed, rejected, sold, or the link is incorrect." action={<Link href="/listings"><Button>Browse listings</Button></Link>} />
      </div>
    );
  }

  const sold = item.status === "sold";
  const available = (item.status === "approved" || item.status === "active") && item.isActive !== false;
  const own = session?.user?.id && String(session.user.id) === String(item.sellerId);
  const rating = item.sellerRating?.rating || sellerReviews?.summary?.rating || 0;
  const reviewCount = item.sellerRating?.reviewCount ?? sellerReviews?.summary?.reviewCount ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link href="/listings" className="text-sm font-semibold text-plum hover:text-plum-dark dark:text-lavender">← Back to listings</Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="relative overflow-hidden rounded-[2rem] border border-border bg-muted dark:border-white/10">
            {item.images?.[active] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.images[active]} alt={item.title} className="aspect-[4/3] w-full object-cover" />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center font-display text-2xl font-bold text-ink/30">BikriNest</div>
            )}
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <Badge tone="plum">{conditionLabel(item.condition)}</Badge>
              <Badge tone={statusTone(item.status)} className="capitalize shadow-sm">{item.status}</Badge>
              {item.isFeatured && <Badge tone="amber">Featured</Badge>}
            </div>
          </div>
          {item.images?.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-3">
              {item.images.map((u, i) => (
                <button key={u + i} onClick={() => setActive(i)} className={`h-20 w-24 overflow-hidden rounded-xl ring-2 ${i === active ? "ring-plum" : "ring-transparent"}`} aria-label={`View image ${i + 1}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="font-display text-3xl font-black tracking-tight sm:text-4xl">{item.title}</h1>
          <p className="mt-2 font-display text-3xl font-black text-plum dark:text-lavender">{formatPrice(item.price)}</p>

          <Card className="mt-5 space-y-2.5 p-5 text-sm">
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-plum dark:text-lavender" /> <span className="font-medium">Location:</span> {item.location}</p>
            <p className="flex items-center gap-2"><Store className="h-4 w-4 text-plum dark:text-lavender" /> <span className="font-medium">Seller:</span> {item.businessName || item.sellerName || "BikriNest seller"}</p>
            <p className="flex items-center gap-2">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
              <span className="font-medium">Seller rating:</span> {rating > 0 ? `${rating} (${reviewCount} review${reviewCount === 1 ? "" : "s"})` : "No reviews yet"}
            </p>
            <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-plum dark:text-lavender" /> <span className="font-medium">Listed:</span> {formatDate(item.createdAt)}</p>
            <p className="flex items-center gap-2"><Eye className="h-4 w-4 text-plum dark:text-lavender" /> <span className="font-medium">Views:</span> {item.views || 0}</p>
            <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-plum dark:text-lavender" /> <span className="font-medium">Category:</span> {item.categoryName || item.category?.name || "—"} · Condition: {conditionLabel(item.condition)}</p>
          </Card>

          <div className="mt-4">
            <h2 className="font-display text-lg font-bold">Description</h2>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-ink/70 dark:text-white/70">{item.description}</p>
          </div>

          {sellerReviews && sellerReviews.data?.length > 0 && (
            <div className="mt-5">
              <h2 className="font-display text-lg font-bold">Recent seller reviews</h2>
              <div className="mt-2 space-y-2">
                {sellerReviews.data.slice(0, 3).map((r) => (
                  <Card key={r._id} className="p-4 text-sm">
                    <p className="flex items-center gap-1 font-semibold">
                      {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-amber-500 text-amber-500" : "text-ink/25 dark:text-white/30"}`} />)}
                      <span className="ml-2 font-normal text-ink/60">{r.reviewer?.name || "Buyer"}</span>
                    </p>
                    <p className="mt-1 text-ink/70 dark:text-white/70">{r.comment}</p>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {own ? (
              <p className="rounded-full bg-pale-purple px-5 py-3 text-sm font-semibold text-plum-dark">This is your listing — sellers cannot buy their own items.</p>
            ) : sold || !available ? (
              <p className="rounded-full bg-ink/10 px-5 py-3 text-sm font-semibold">This listing is {sold ? "sold" : "not available"} and cannot be purchased.</p>
            ) : (
              <Button size="lg" onClick={() => (session?.user ? setShowBuy((s) => !s) : router.push(`/sign-in?next=${encodeURIComponent(`/listings/${id}`)}`))}>Buy Now</Button>
            )}
            <Button size="lg" variant="outline" onClick={toggleWishlist} disabled={wishBusy || sold || !available}>
              <Heart className={`h-4 w-4 ${wishlisted ? "fill-red-500 text-red-500" : ""}`} /> {wishlisted ? "Saved" : "Wishlist"}
            </Button>
          </div>

          {showBuy && available && !sold && !own && (
            <Card className="mt-5 p-5">
              {buying ? (
                <p className="flex items-center gap-2 text-sm"><Spinner /> Preparing secure Stripe checkout…</p>
              ) : (
                <form onSubmit={buyNow} className="space-y-3">
                  <h3 className="font-display text-lg font-bold">Shipping information</h3>
                  <p className="text-xs text-ink/60 dark:text-white/60">The price ({formatPrice(item.price)}) is confirmed by the server from the listing — it is never taken from this form.</p>
                  <Input label="Full name" required value={shipping.name} onChange={(e) => setShipping({ ...shipping, name: e.target.value })} />
                  <Input label="Phone" required value={shipping.phone} onChange={(e) => setShipping({ ...shipping, phone: e.target.value })} placeholder={presetPhone || "+880 1…"} />
                  <Input label="Address" required value={shipping.address} onChange={(e) => setShipping({ ...shipping, address: e.target.value })} placeholder="House, Road, Area" />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input label="City" value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} />
                    <Input label="Postal code" value={shipping.postalCode} onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })} />
                  </div>
                  <Button type="submit" disabled={buying} className="w-full sm:w-auto">{buying ? <><Spinner /> Redirecting…</> : `Continue to payment · ${formatPrice(item.price)}`}</Button>
                </form>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ListingDetailsPage() {
  return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><Skeleton className="h-96 rounded-3xl" /></div>}><DetailContent /></Suspense>;
}
