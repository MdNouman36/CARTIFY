import { createFileRoute } from "@tanstack/react-router";
import { PRODUCTS } from "@/lib/catalog";
import { normalizeCuratedProducts, normalizeProductRecord } from "@/lib/marketplace/normalization";

async function readMarketplaceProducts(context) {
  try {
    const records = await context
      .getBase44()
      .entities.Product.filter({ isPublished: true }, "-lastSyncedAt", 500);
    return Array.isArray(records) ? records.map(normalizeProductRecord) : [];
  } catch {
    // The storefront still works from the existing curated catalogue when the
    // Base44 backend has no Product entity yet or is temporarily unavailable.
    return [];
  }
}

export const Route = createFileRoute("/api/public-routes/products")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        const marketplaceProducts = await readMarketplaceProducts(context);
        const products = [...marketplaceProducts, ...normalizeCuratedProducts(PRODUCTS)];
        const uniqueProducts = [...new Map(products.map((product) => [product.sourceKey, product])).values()];

        return Response.json(uniqueProducts, {
          // Marketplace payloads may contain licensed provider content. Keep the response
          // uncached so the browser and edge do not retain it beyond the provider terms.
          headers: { "Cache-Control": "no-store" },
        });
      },
    },
  },
});
