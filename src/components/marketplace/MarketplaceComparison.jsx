import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import Rating from "@/components/product/Rating";
import { categoryName } from "@/lib/catalog";

function formatMoney(value, currency = "INR") {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return "Price unavailable";
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(value));
  } catch {
    return `${currency} ${Number(value).toLocaleString("en-IN")}`;
  }
}

function formatCheckedAt(value) {
  if (!value) return "Freshness unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Freshness unavailable";
  return `Last checked by CARTIFY ${date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  })}`;
}

function providerLabel(offer) {
  if (offer.source === "amazon") return "Amazon India";
  if (offer.source === "flipkart") return "Flipkart";
  return offer.sourceName || "Marketplace";
}

function disclosure(offer) {
  if (offer.source === "amazon") {
    return "Product prices and availability are accurate as of the date/time indicated and are subject to change. Any price and availability information displayed on Amazon at the time of purchase will apply to the purchase of this product.";
  }
  return "Price and availability were last checked at the time shown and may change on the marketplace before purchase.";
}

function OfferCard({ offer }) {
  const href = offer.affiliateUrl || offer.productUrl;
  const available = offer.availability === "in_stock" || offer.available;

  return (
    <article className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-electric">
            {providerLabel(offer)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{offer.externalId}</p>
        </div>
        {available ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" /> In stock
          </span>
        ) : (
          <span className="text-[11px] font-semibold text-muted-foreground">Unavailable</span>
        )}
      </div>

      <div className="mt-5 flex items-end justify-between gap-3">
        <div>
          <p className="font-heading text-2xl font-extrabold tracking-tight text-electric">
            {formatMoney(offer.price, offer.currency)}
          </p>
          {offer.originalPrice && offer.originalPrice > offer.price && (
            <p className="text-xs text-muted-foreground line-through">
              {formatMoney(offer.originalPrice, offer.currency)}
            </p>
          )}
        </div>
        {offer.rating !== null && offer.rating !== undefined ? (
          <Rating value={offer.rating} reviews={offer.reviewCount} />
        ) : (
          <span className="text-[11px] text-muted-foreground">Rating unavailable</span>
        )}
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Clock3 className="h-3.5 w-3.5" />
        {formatCheckedAt(offer.observedAt || offer.lastSyncedAt)}
      </div>
      <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">{disclosure(offer)}</p>

      {href ? (
        <Button asChild className="mt-4 w-full rounded-full bg-navy text-white hover:bg-electric">
          <a href={href} target="_blank" rel="sponsored nofollow noopener noreferrer">
            View on {providerLabel(offer)}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </Button>
      ) : (
        <p className="mt-4 text-center text-[11px] text-muted-foreground">Purchase link unavailable</p>
      )}
    </article>
  );
}

function GroupComparison({ group }) {
  return (
    <section className="rounded-3xl border border-border/70 bg-secondary/30 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Marketplace comparison</p>
          <h2 className="mt-2 font-heading text-xl font-bold tracking-tight sm:text-2xl">
            {group.title}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {[group.brand, group.modelNumber, group.category && categoryName(group.category)]
              .filter(Boolean)
              .join(" · ") || "Verified product identity details unavailable"}
          </p>
        </div>
        {group.matchStatus === "manual_review" && (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-700">
            Identity review pending
          </span>
        )}
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {group.offers.map((offer) => (
          <OfferCard key={offer.sourceKey} offer={offer} />
        ))}
      </div>
    </section>
  );
}

export default function MarketplaceComparison({ groupKey, limit }) {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const query = groupKey ? `?groupKey=${encodeURIComponent(groupKey)}` : "";
    setLoading(true);
    setError("");
    fetch(`/api/public-routes/comparisons${query}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Comparison data is unavailable");
        return data;
      })
      .then((data) => {
        if (!cancelled) setGroups(Array.isArray(data.groups) ? data.groups : []);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError instanceof Error ? requestError.message : "Comparison data is unavailable");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [groupKey]);

  if (loading) return <p className="text-sm text-muted-foreground">Loading verified marketplace offers…</p>;
  if (error) return <p className="text-sm text-muted-foreground">{error}</p>;
  if (groups.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-secondary/30 px-6 py-10 text-center">
        <p className="font-heading text-lg font-semibold">No marketplace comparison is available yet</p>
        <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
          Comparison data appears only after an authenticated Amazon or Flipkart synchronization. CARTIFY does not create placeholder offers.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {groups.slice(0, limit || groups.length).map((group) => (
        <GroupComparison key={group.groupKey} group={group} />
      ))}
    </div>
  );
}
