import { useState } from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import {
  Check,
  ExternalLink,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import SiteShell from "@/components/layout/SiteShell";
import ProductGallery from "@/components/product/ProductGallery";
import ProductCard from "@/components/product/ProductCard";
import Rating from "@/components/product/Rating";
import MarketplaceComparison from "@/components/marketplace/MarketplaceComparison";
import { Button } from "@/components/ui/button";
import { categoryName, money } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/products/$productId")({
  component: ProductDetailPage,
  head: () => ({
    meta: [{ title: "Product details — CARTIFY" }],
  }),
});

function ProductDetailPage() {
  const { productId } = useParams({ from: "/products/$productId" });
  const {
  products,
  productsLoading,
  addToCart,
  toggleWishlist,
  wishlist,
} = useStore();

const product = products.find((item) => item.id === productId);
  const [qty, setQty] = useState(1);
  if (productsLoading) {
  return (
    <SiteShell>
      <div className="container-page py-24 text-center">
        Loading product details...
      </div>
    </SiteShell>
  );
}

  if (!product) {
    return (
      <SiteShell>
        <div className="container-page py-24 text-center">
          <p className="font-heading text-2xl font-bold">We couldn&apos;t find that product</p>
          <p className="mt-2 text-sm text-muted-foreground">
            It may have sold out or moved. Try the full catalogue instead.
          </p>
          <Button asChild className="mt-6 rounded-full">
            <Link to="/products">Browse all products</Link>
          </Button>
        </div>
      </SiteShell>
    );
  }

  const saved = wishlist.includes(product.id);
  const isMarketplace = product.source && product.source !== "curated";
  const marketplaceUrl = product.affiliateUrl || product.productUrl;
  const marketplaceName = product.source === "amazon" ? "Amazon" : product.source === "flipkart" ? "Flipkart" : product.sourceName;
  const freshness = product.lastSyncedAt || product.sourceUpdatedAt;
  const freshnessDate = freshness ? new Date(freshness) : null;
  const freshnessLabel = freshnessDate && !Number.isNaN(freshnessDate.getTime())
    ? freshnessDate.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      })
    : "unavailable";
  const off = product.compareAt
    ? Math.round((1 - product.price / product.compareAt) * 100)
    : 0;
  const related = products.filter(
  (item) => item.category === product.category && item.id !== product.id,
).slice(0, 4);

  return (
    <SiteShell>
      <div className="container-page pt-6">
        <nav className="flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          <Link to="/" className="hover:text-electric">
            Home
          </Link>
          <span>/</span>
          <Link
            to="/products"
            search={{ category: product.category }}
            className="hover:text-electric"
          >
            {categoryName(product.category)}
          </Link>
          <span>/</span>
          <span className="text-navy">{product.name}</span>
        </nav>
      </div>

      <div className="container-page grid gap-10 py-8 lg:grid-cols-2 lg:gap-14 lg:py-12">
        <ProductGallery product={product} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">{categoryName(product.category)}</p>
          {product.source && product.source !== "curated" && (
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-electric">
              Sourced from {product.sourceName}
            </p>
          )}
          <h1 className="mt-2 font-heading text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            {product.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Rating value={product.rating} reviews={product.reviews} size="lg" />
            <span className="h-3 w-px bg-border" />
            <span className="text-xs font-medium text-emerald-600">
              {product.available && product.stockQuantity == null
                ? "In stock"
                : product.stock > 0
                  ? `In stock · ${product.stock} left`
                  : "Out of stock"}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-end gap-3">
            <span className="font-heading text-4xl font-extrabold tracking-tight text-electric">
              {money(product.price)}
            </span>
            {product.compareAt && (
              <>
                <span className="pb-1 text-base text-muted-foreground line-through">
                  {money(product.compareAt)}
                </span>
                <span className="mb-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-accent-foreground">
                  Save {off}%
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {isMarketplace ? `Last checked by CARTIFY: ${freshnessLabel}` : "Inclusive of all taxes · Free delivery over ₹999"}
          </p>

          {isMarketplace && product.source === "amazon" && (
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              Product prices and availability are accurate as of the date/time indicated and are subject to change. Any price and availability information displayed on Amazon at the time of purchase will apply to the purchase of this product.
            </p>
          )}

          <p className="mt-6 text-[15px] leading-relaxed text-foreground/75">
            {product.description}
          </p>

          <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {product.highlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2 text-[13px] text-foreground/75">
                <Check className="mt-0.5 h-4 w-4 flex-none text-electric" strokeWidth={2.4} />
                {highlight}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {isMarketplace ? (
              marketplaceUrl ? (
                <Button asChild className="h-12 flex-1 rounded-full bg-navy px-8 text-white hover:bg-electric">
                  <a href={marketplaceUrl} target="_blank" rel="sponsored nofollow noopener noreferrer">
                    View on {marketplaceName}
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              ) : (
                <Button disabled className="h-12 flex-1 rounded-full bg-navy px-8 text-white">
                  Purchase link unavailable
                </Button>
              )
            ) : (
              <>
                <div className="flex h-12 items-center rounded-full border border-border">
                  <button
                    type="button"
                    onClick={() => setQty((value) => Math.max(1, value - 1))}
                    aria-label="Decrease quantity"
                    className="grid h-12 w-11 place-items-center rounded-l-full text-navy transition hover:bg-secondary"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-9 text-center font-heading text-sm font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((value) => Math.min(99, value + 1))}
                    aria-label="Increase quantity"
                    className="grid h-12 w-11 place-items-center rounded-r-full text-navy transition hover:bg-secondary"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  onClick={() => {
                    addToCart(product.id, qty);
                    toast.success(`${qty} × ${product.name} added to your cart`);
                  }}
                  className="h-12 flex-1 rounded-full bg-navy px-8 text-white hover:bg-electric"
                >
                  <ShoppingBag className="mr-2 h-4 w-4" />
                  Add to cart
                </Button>
              </>
            )}

            <Button
              variant="outline"
              onClick={() => {
                toggleWishlist(product.id);
                toast.success(saved ? "Removed from wishlist" : "Saved to wishlist");
              }}
              className={cn(
                "h-12 rounded-full px-5",
                saved && "border-electric text-electric",
              )}
            >
              <Heart className={cn("mr-2 h-4 w-4", saved && "fill-electric")} />
              {saved ? "Saved" : "Wishlist"}
            </Button>
          </div>

          {!isMarketplace && (
            <div className="mt-8 grid gap-3 rounded-2xl border border-border/70 bg-secondary/40 p-4 sm:grid-cols-3">
              {[
                { icon: Truck, title: "Free 2-day delivery", copy: "Over ₹999" },
                { icon: RotateCcw, title: "7-day returns", copy: "Prepaid pickup" },
                { icon: ShieldCheck, title: "2-year warranty", copy: "Brand backed" },
              ].map(({ icon: Icon, title, copy }) => (
                <div key={title} className="flex items-start gap-2.5">
                  <Icon className="mt-0.5 h-4 w-4 flex-none text-electric" strokeWidth={1.8} />
                  <div>
                    <p className="text-[12px] font-semibold text-navy">{title}</p>
                    <p className="text-[11px] text-muted-foreground">{copy}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {isMarketplace && product.groupKey && (
        <section className="container-page pb-12">
          <MarketplaceComparison groupKey={product.groupKey} />
        </section>
      )}

      {related.length > 0 && (
        <section className="container-page pb-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-heading text-xl font-bold tracking-tight sm:text-2xl">
              More in {categoryName(product.category)}
            </h2>
            <Link
              to="/products"
              search={{ category: product.category }}
              className="text-[13px] font-semibold text-electric"
            >
              View all
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </SiteShell>
  );
}
