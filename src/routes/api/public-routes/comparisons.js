import { createFileRoute } from "@tanstack/react-router";

function publicGroup(group) {
  return {
    groupKey: group.groupKey,
    title: group.title,
    brand: group.brand || null,
    modelNumber: group.modelNumber || null,
    category: group.category || null,
    description: group.description || null,
    imageUrl: group.imageUrl || null,
    matchConfidence: group.matchConfidence ?? null,
    matchStatus: group.matchStatus || "manual_review",
    lastMatchedAt: group.lastMatchedAt || null,
  };
}

function publicOffer(offer) {
  return {
    sourceKey: offer.sourceKey,
    groupKey: offer.groupKey,
    source: offer.source,
    sourceName: offer.sourceName,
    externalId: offer.externalId,
    title: offer.title,
    brand: offer.brand || null,
    modelNumber: offer.modelNumber || null,
    price: offer.price,
    originalPrice: offer.originalPrice ?? null,
    currency: offer.currency,
    rating: offer.rating ?? null,
    reviewCount: offer.reviewCount ?? null,
    available: offer.available,
    availability: offer.availability,
    imageUrl: offer.imageUrl || null,
    productUrl: offer.productUrl || null,
    affiliateUrl: offer.affiliateUrl || offer.productUrl || null,
    observedAt: offer.observedAt || offer.lastSyncedAt || null,
    lastSyncedAt: offer.lastSyncedAt || null,
    matchConfidence: offer.matchConfidence ?? null,
    matchStatus: offer.matchStatus || "manual_review",
  };
}

export const Route = createFileRoute("/api/public-routes/comparisons")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const requestedGroup = new URL(request.url).searchParams.get("groupKey");
        try {
          const base44 = context.getBase44();
          const [groups, offers] = await Promise.all([
            base44.entities.ProductGroup.filter({ isPublished: true }, "-lastMatchedAt", 500),
            base44.entities.MarketplaceOffer.filter({ isPublished: true }, "-observedAt", 2000),
          ]);
          const groupRecords = Array.isArray(groups) ? groups : [];
          const offerRecords = Array.isArray(offers) ? offers : [];
          const allowedGroups = requestedGroup
            ? groupRecords.filter((group) => group.groupKey === requestedGroup)
            : groupRecords;
          const groupKeys = new Set(allowedGroups.map((group) => group.groupKey));
          const offersByGroup = new Map();
          for (const offer of offerRecords) {
            if (!groupKeys.has(offer.groupKey)) continue;
            const list = offersByGroup.get(offer.groupKey) || [];
            list.push(publicOffer(offer));
            offersByGroup.set(offer.groupKey, list);
          }

          const comparisonGroups = allowedGroups
            .map((group) => ({
              ...publicGroup(group),
              offers: offersByGroup.get(group.groupKey) || [],
            }))
            .filter((group) => group.offers.length > 0);

          return Response.json(
            { groups: comparisonGroups, generatedAt: new Date().toISOString() },
            { headers: { "Cache-Control": "no-store" } },
          );
        } catch {
          return Response.json(
            { groups: [], error: "Comparison data is temporarily unavailable" },
            { status: 503, headers: { "Cache-Control": "no-store" } },
          );
        }
      },
    },
  },
});
