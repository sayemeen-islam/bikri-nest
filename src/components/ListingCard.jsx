import Link from "next/link";
import { MapPin, Store, Star, Eye } from "lucide-react";
import { formatPrice, conditionLabel } from "@/lib/api";
import { Badge } from "./ui";

export default function ListingCard({ item }) {
  const rating = item.sellerRating?.rating || 0;
  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-plum dark:border-white/10 dark:bg-white/5">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {item.images?.[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.images[0]} alt={item.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-2xl font-bold italic text-ink/30">BikriNest</div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <Badge tone="sand" className="shadow-sm">{item.categoryName || item.category?.name || "Listing"}</Badge>
          <Badge tone="plum" className="shadow-sm">{conditionLabel(item.condition)}</Badge>
          {item.isFeatured && <Badge tone="amber" className="shadow-sm">Featured</Badge>}
        </div>
        {item.status === "sold" && (
          <span className="absolute right-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">Sold</span>
        )}
      </div>

      <div className="relative z-10 -mt-6 flex justify-end pr-4">
        <span className="flex h-14 min-w-14 items-center justify-center rounded-full bg-plum px-2 font-display text-[15px] font-black leading-none text-white shadow-plum ring-4 ring-white dark:ring-coal">
          {formatPrice(item.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-1">
        <h3 className="line-clamp-1 font-display text-[20px] font-extrabold leading-tight tracking-tight">{item.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink/60 dark:text-white/60">{item.description}</p>
        <div className="mt-3 space-y-1.5 text-xs font-medium text-ink/60 dark:text-white/60">
          <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 shrink-0 text-plum" /> {item.location}</p>
          <p className="flex items-center gap-1.5">
            <Store className="h-3.5 w-3.5 shrink-0 text-plum" />
            <span className="truncate">{item.businessName || item.sellerName || "BikriNest seller"}</span>
            {rating > 0 && <span className="ml-1 inline-flex shrink-0 items-center gap-0.5 text-amber-600"><Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />{rating} ({item.sellerRating.reviewCount})</span>}
          </p>
          <p className="flex items-center gap-1.5"><Eye className="h-3.5 w-3.5 shrink-0 text-plum" /> {item.views || 0} views</p>
        </div>
        <div className="mt-auto pt-4 [margin-top:auto]">
          <div className="border-t border-dashed border-border pt-4 dark:border-white/15">
            <Link href={`/listings/${item._id}`} className="flex items-center justify-center rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-plum dark:bg-white dark:text-ink dark:hover:bg-lavender dark:hover:text-white">
              View Details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
