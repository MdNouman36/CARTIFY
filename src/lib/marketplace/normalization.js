export const MARKETPLACE_PROVIDERS = ["amazon", "flipkart"];

const CATEGORY_ALIASES = [
  ["audio", ["audio", "headphone", "earbud", "speaker"]],
  ["wearables", ["wearable", "watch", "fitness", "tracker", "band"]],
  ["computing", ["computing", "computer", "laptop", "keyboard", "mouse", "monitor"]],
  ["photography", ["photography", "camera", "action cam", "lens"]],
  ["home", ["home", "lamp", "lighting", "diffuser", "kitchen", "furniture"]],
  ["fashion", ["fashion", "bag", "backpack", "sunglass", "shoe", "sneaker", "wallet"]],
  ["essentials", ["essential", "bottle", "travel", "office", "daily"]],
];

const text = (value) => String(value ?? "").trim();

export function toNumber(value, fallback = null) {
  if (value === null || value === undefined || value === "") return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

export function categoryFromText(value) {
  const haystack = Array.isArray(value) ? value.join(" ") : text(value);
  const normalized = haystack.toLowerCase();
  return CATEGORY_ALIASES.find(([, aliases]) => aliases.some((alias) => normalized.includes(alias)))?.[0] ?? "essentials";
}

export function productSourceKey(source, externalId) {
  return `${text(source).toLowerCase()}:${text(externalId)}`;
}

export function normalizeProductRecord(record = {}) {
  const source = text(record.source || "curated").toLowerCase();
  const externalId = text(record.externalId || record.sourceKey || record.id);
  const available =
    record.available !== undefined
      ? Boolean(record.available)
      : record.stockQuantity !== undefined
        ? toNumber(record.stockQuantity, 0) > 0
        : toNumber(record.stock, 0) > 0;
  const availability = text(record.availability) || (available ? "in_stock" : "out_of_stock");
  const stockQuantity =
    record.stockQuantity !== undefined
      ? toNumber(record.stockQuantity)
      : record.stock !== undefined
        ? toNumber(record.stock)
        : null;

  return {
    id: source === "curated" ? text(record.id || externalId) : text(record.sourceKey || externalId || record.id),
    sourceKey: text(record.sourceKey || productSourceKey(source, externalId)),
    source,
    sourceName: text(record.sourceName || (source === "curated" ? "CARTIFY curated" : source)),
    externalId,
    name: text(record.name || record.title || "Untitled product"),
    title: text(record.title || record.name || "Untitled product"),
    category: categoryFromText(record.category || record.categoryName || record.searchIndex || record.categoryPaths),
    price: toNumber(record.price, 0),
    compareAt: toNumber(record.compareAt ?? record.originalPrice ?? record.mrp),
    currency: text(record.currency || "INR"),
    rating: toNumber(record.rating),
    reviews: toNumber(record.reviews ?? record.reviewCount),
    stock: stockQuantity ?? (available ? 1 : 0),
    stockQuantity,
    available,
    availability,
    image: text(record.image || record.imageUrl),
    imageUrl: text(record.imageUrl || record.image),
    productUrl: text(record.productUrl || record.affiliateUrl || record.url),
    affiliateUrl: text(record.affiliateUrl || record.productUrl || record.url),
    tagline: text(record.tagline),
    description: text(record.description || record.productDescription),
    highlights: Array.isArray(record.highlights) ? record.highlights.map(text).filter(Boolean) : [],
    brand: text(record.brand),
    modelNumber: text(record.modelNumber || record.model),
    gtin: text(record.gtin),
    ean: text(record.ean),
    upc: text(record.upc),
    mpn: text(record.mpn),
    groupKey: text(record.groupKey),
    matchConfidence: toNumber(record.matchConfidence),
    matchStatus: text(record.matchStatus),
    badge: record.badge ? text(record.badge) : null,
    isPublished: record.isPublished !== false,
    sourceUpdatedAt: record.sourceUpdatedAt || null,
    lastSyncedAt: record.lastSyncedAt || null,
  };
}

export function normalizeCuratedProducts(products) {
  return products.map((product) => normalizeProductRecord({ ...product, source: "curated" }));
}
