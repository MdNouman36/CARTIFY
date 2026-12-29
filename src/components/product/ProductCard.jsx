import { Link } from "@tanstack/react-router";
import { ExternalLink, Heart } from "lucide-react";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import Rating from "@/components/product/Rating";
import { categoryName, money } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

function formatFreshness(value) {
  if (!value) return "unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "unavailable";
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const isMarketplace = product.source && product.source !== "curated";
  const marketplaceUrl = product.affiliateUrl || product.productUrl;
  const marketplaceName = product.source === "amazon" ? "Amazon" : product.source === "flipkart" ? "Flipkart" : product.sourceName;
  const saved = wishlist.includes(product.id);
  const off = product.compareAt
    ? Math.round((1 - product.price / product.compareAt) * 100)
    : 0;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
      <Link
        to="/products/$productId"
        params={{ productId: product.id }}
        className="block focus-visible:outline-none"
      >
        <div className="relative aspect-square overflow-hidden bg-secondary/60">
          <Image
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {product.badge && (
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]",
                  product.badge === "New"
                    ? "bg-accent text-accent-foreground"
                    : "bg-navy text-white",
                )}
              >
                {product.badge}
              </span>
            )}
            {off > 0 && (
              <span className="rounded-full bg-electric px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                -{off}%
              </span>
            )}
            {product.source && product.source !== "curated" && (
              <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-navy shadow-sm">
                {product.sourceName}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2 p-4 pb-14">
          <span className="eyebrow">{categoryName(product.category)}</span>
          <h3 className="truncate font-heading text-[15px] font-semibold tracking-tight">
            {product.name}
          </h3>
          <Rating value={product.rating} reviews={product.reviews} />
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-heading text-lg font-bold text-electric">
              {money(product.price)}
            </span>
            {product.compareAt && (
              <span className="text-sm text-muted-foreground line-through">
                {money(product.compareAt)}
              </span>
            )}
          </div>
          {isMarketplace && (
            <div className="space-y-1 text-[10px] leading-relaxed text-muted-foreground">
              <p>Last checked by CARTIFY: {formatFreshness(product.lastSyncedAt || product.sourceUpdatedAt)}</p>
              {product.source === "amazon" && (
                <p>
                  Product prices and availability are accurate as of the date/time indicated and are subject to change. Any price and availability information displayed on Amazon at the time of purchase will apply to the purchase of this product.
                </p>
              )}
            </div>
          )}
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggleWishlist(product.id)}
        aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
        aria-pressed={saved}
        className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-foreground shadow-sm backdrop-blur transition hover:bg-white hover:text-electric"
      >
        <Heart className={cn("h-4 w-4", saved && "fill-electric text-electric")} />
      </button>

      <div className="pointer-events-none absolute inset-x-3 bottom-3 translate-y-3 opacity-0 transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
        {isMarketplace ? (
          marketplaceUrl ? (
            <Button asChild className="w-full rounded-xl bg-navy text-white shadow-lift hover:bg-electric">
              <a href={marketplaceUrl} target="_blank" rel="sponsored nofollow noopener noreferrer">
                View on {marketplaceName}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          ) : (
            <Button disabled className="w-full rounded-xl bg-navy text-white shadow-lift">
              Purchase link unavailable
            </Button>
          )
        ) : (
          <Button
            type="button"
            onClick={() => addToCart(product.id)}
            className="w-full rounded-xl bg-navy text-white shadow-lift hover:bg-electric"
          >
            Quick add
          </Button>
        )}
      </div>
    </div>
  );
}
