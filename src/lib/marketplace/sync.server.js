import { secrets } from "base44:runtime";
import { normalizeProductRecord, productSourceKey } from "@/lib/marketplace/normalization";
import { assignCanonicalGroups, buildMarketplaceOffer } from "@/lib/marketplace/identity";

const AMAZON_API_URL = "https://creatorsapi.amazon";
const AMAZON_TOKEN_URL = "https://api.amazon.co.uk/auth/o2/token";
const FLIPKART_API_URL = "https://affiliate-api.flipkart.net/affiliate/api";
const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);
const MAX_RETRIES = 2;
const DEFAULT_MAX_PRODUCTS = 250;
const DEFAULT_FLIPKART_MAX_PAGES = 20;
const PROVIDER_MIN_REQUEST_INTERVALS = { amazon: 1100, flipkart: 100 };

let amazonTokenCache = null;
const providerLastRequestAt = new Map();

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function secret(name) {
  return String(secrets.get(name) ?? "").trim();
}

function jsonSecret(name, fallback) {
  const value = secret(name);
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    throw new Error(`Invalid JSON in ${name}`);
  }
}

function positiveInteger(value, fallback, maximum) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) return fallback;
  return Math.min(number, maximum);
}

export function getMarketplaceConfiguration() {
  const amazonQueries = jsonSecret("AMAZON_SYNC_QUERIES", []);
  const flipkartCategories = jsonSecret("FLIPKART_SYNC_CATEGORIES", []);
  const amazon = {
    clientId: secret("AMAZON_CREATORS_CLIENT_ID"),
    clientSecret: secret("AMAZON_CREATORS_CLIENT_SECRET"),
    partnerTag: secret("AMAZON_PARTNER_TAG"),
    marketplace: secret("AMAZON_MARKETPLACE") || "www.amazon.in",
    tokenUrl: secret("AMAZON_CREATORS_TOKEN_URL") || AMAZON_TOKEN_URL,
    queries: Array.isArray(amazonQueries) ? amazonQueries : [],
  };
  const flipkart = {
    affiliateId: secret("FLIPKART_AFFILIATE_ID"),
    affiliateToken: secret("FLIPKART_AFFILIATE_TOKEN"),
    categories: Array.isArray(flipkartCategories) ? flipkartCategories : [],
  };

  return {
    amazon,
    flipkart,
    maxProducts: positiveInteger(secret("MARKETPLACE_SYNC_MAX_PRODUCTS"), DEFAULT_MAX_PRODUCTS, 1000),
    flipkartMaxPages: positiveInteger(
      secret("FLIPKART_SYNC_MAX_PAGES"),
      DEFAULT_FLIPKART_MAX_PAGES,
      100,
    ),
  };
}

export function configurationSummary(config = getMarketplaceConfiguration()) {
  const amazonMissing = [
    ["AMAZON_CREATORS_CLIENT_ID", config.amazon.clientId],
    ["AMAZON_CREATORS_CLIENT_SECRET", config.amazon.clientSecret],
    ["AMAZON_PARTNER_TAG", config.amazon.partnerTag],
    ["AMAZON_SYNC_QUERIES", config.amazon.queries.length],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);
  const flipkartMissing = [
    ["FLIPKART_AFFILIATE_ID", config.flipkart.affiliateId],
    ["FLIPKART_AFFILIATE_TOKEN", config.flipkart.affiliateToken],
    ["FLIPKART_SYNC_CATEGORIES", config.flipkart.categories.length],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  return {
    amazon: {
      configured: amazonMissing.length === 0,
      missing: amazonMissing,
      queryCount: config.amazon.queries.length,
      marketplace: config.amazon.marketplace,
    },
    flipkart: {
      configured: flipkartMissing.length === 0,
      missing: flipkartMissing,
      categoryCount: config.flipkart.categories.length,
    },
  };
}

async function fetchJson(url, options = {}) {
  const provider = options.provider || "";
  const requestOptions = { ...options };
  delete requestOptions.provider;
  let lastError;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    const minimumInterval = PROVIDER_MIN_REQUEST_INTERVALS[provider] || 0;
    if (minimumInterval) {
      const previousRequestAt = providerLastRequestAt.get(provider) || 0;
      const wait = minimumInterval - (Date.now() - previousRequestAt);
      if (wait > 0) await sleep(wait);
      providerLastRequestAt.set(provider, Date.now());
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25_000);

    try {
      const response = await fetch(url, { ...requestOptions, signal: controller.signal });
      const body = await response.text();
      let data = null;
      try {
        data = body ? JSON.parse(body) : null;
      } catch {
        throw new Error(`Marketplace returned invalid JSON (${response.status})`);
      }

      if (response.ok) return data;
      lastError = new Error(`Marketplace request failed (${response.status})`);
      if (!RETRYABLE_STATUS_CODES.has(response.status) || attempt === MAX_RETRIES) throw lastError;
    } catch (error) {
      lastError = error?.name === "AbortError" ? new Error("Marketplace request timed out") : error;
      if (attempt === MAX_RETRIES) throw lastError;
    } finally {
      clearTimeout(timeout);
    }

    await sleep(500 * 2 ** attempt);
  }

  throw lastError || new Error("Marketplace request failed");
}

async function getAmazonAccessToken(config) {
  if (amazonTokenCache && amazonTokenCache.expiresAt > Date.now() + 60_000) {
    return amazonTokenCache.token;
  }

  const response = await fetchJson(config.tokenUrl, {
    provider: "amazon",
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: config.clientId,
      client_secret: config.clientSecret,
      scope: "creatorsapi::default",
    }),
  });

  if (!response?.access_token) throw new Error("Amazon did not return an access token");
  amazonTokenCache = {
    token: response.access_token,
    expiresAt: Date.now() + Math.max(60, Number(response.expires_in) || 3600) * 1000,
  };
  return amazonTokenCache.token;
}

function amazonQueryPayload(config, query) {
  const normalized = typeof query === "string" ? { keywords: query } : query || {};
  const keywords = String(normalized.keywords || normalized.keyword || "").trim();
  const brand = String(normalized.brand || "").trim();
  const title = String(normalized.title || "").trim();
  if (!keywords && !brand && !title) return null;

  return {
    marketplace: config.marketplace,
    partnerTag: config.partnerTag,
    searchIndex: String(normalized.searchIndex || "All"),
    itemCount: positiveInteger(normalized.itemCount, 10, 10),
    availability: "IncludeOutOfStock",
    ...(keywords ? { keywords } : {}),
    ...(brand ? { brand } : {}),
    ...(title ? { title } : {}),
    ...(normalized.browseNodeId ? { browseNodeId: String(normalized.browseNodeId) } : {}),
    resources: [
      "images.primary.large",
      "images.primary.medium",
      "itemInfo.title",
      "itemInfo.features",
      "itemInfo.byLineInfo",
      "itemInfo.manufactureInfo",
      "itemInfo.productInfo",
      "offersV2.listings.availability",
      "offersV2.listings.price",
      "itemInfo.externalIds",
    ],
  };
}

function persistableProduct(product, syncedAt) {
  const record = {
    sourceKey: product.sourceKey,
    source: product.source,
    sourceName: product.sourceName,
    externalId: product.externalId,
    title: product.title || product.name,
    brand: product.brand || "",
    modelNumber: product.modelNumber || "",
    gtin: product.gtin || "",
    ean: product.ean || "",
    upc: product.upc || "",
    mpn: product.mpn || "",
    category: product.category,
    description: product.description,
    tagline: product.tagline,
    highlights: product.highlights,
    price: product.price,
    currency: product.currency,
    rating: product.rating ?? null,
    reviewCount: product.reviews ?? null,
    available: product.available,
    availability: product.availability,
    imageUrl: product.imageUrl,
    productUrl: product.productUrl,
    affiliateUrl: product.affiliateUrl,
    groupKey: product.groupKey || "",
    matchConfidence: product.matchConfidence ?? 0,
    matchStatus: product.matchStatus || "manual_review",
    isPublished: true,
    sourceUpdatedAt: syncedAt,
    lastSyncedAt: syncedAt,
  };

  if (product.compareAt !== null && product.compareAt !== undefined) {
    record.originalPrice = product.compareAt;
  }
  if (product.stockQuantity !== null && product.stockQuantity !== undefined) {
    record.stockQuantity = product.stockQuantity;
  }
  return record;
}

export function deduplicateProducts(records) {
  return [
    ...new Map(
      records
        .filter((record) => record?.sourceKey)
        .map((record) => [record.sourceKey, record]),
    ).values(),
  ];
}

function dryRunPreview(products) {
  return products.slice(0, 5).map((product) => ({
    sourceKey: product.sourceKey,
    source: product.source,
    title: product.title,
    brand: product.brand || null,
    modelNumber: product.modelNumber || null,
    price: product.price,
    currency: product.currency,
    availability: product.availability,
    groupKey: product.groupKey,
    matchConfidence: product.matchConfidence,
    matchStatus: product.matchStatus,
  }));
}

async function amazonSearch(config, query) {
  const token = await getAmazonAccessToken(config);
  return fetchJson(`${AMAZON_API_URL}/catalog/v1/searchItems`, {
    provider: "amazon",
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "x-marketplace": config.marketplace,
    },
    body: JSON.stringify(query),
  });
}

function displayValue(value) {
  if (Array.isArray(value)) return String(value[0] || "").trim();
  if (value && typeof value === "object") {
    if (Array.isArray(value.displayValues)) return String(value.displayValues[0] || "").trim();
    return String(value.displayValue || value.value || "").trim();
  }
  return String(value || "").trim();
}

function amazonExternalId(item, key) {
  return displayValue(item?.itemInfo?.externalIds?.[key]);
}

function amazonProduct(item, query, syncedAt) {
  const listing = item?.offersV2?.listings?.[0] || item?.offers?.listings?.[0] || {};
  const money = listing.price?.money || listing.price || {};
  const savingBasis = listing.price?.savingBasis?.money || {};
  const availabilityType = String(listing.availability?.type || "").toUpperCase();
  const available = availabilityType === "IN_STOCK" || availabilityType === "AVAILABLE";
  const features = item?.itemInfo?.features?.displayValues;
  const title = item?.itemInfo?.title?.displayValue || "";
  const externalId = String(item?.asin || "").trim();
  const brand = displayValue(item?.itemInfo?.byLineInfo?.brand);
  const modelNumber = displayValue(
    item?.itemInfo?.manufactureInfo?.itemPartNumber ||
      item?.itemInfo?.manufactureInfo?.model ||
      item?.itemInfo?.productInfo?.model,
  );
  const normalized = normalizeProductRecord({
    id: productSourceKey("amazon", externalId),
    sourceKey: productSourceKey("amazon", externalId),
    source: "amazon",
    sourceName: "Amazon India",
    externalId,
    title,
    brand,
    modelNumber,
    gtin: amazonExternalId(item, "gtin"),
    ean: amazonExternalId(item, "ean"),
    upc: amazonExternalId(item, "upc"),
    mpn: displayValue(item?.itemInfo?.manufactureInfo?.itemPartNumber),
    category: query.searchIndex || query.keywords,
    price: money.amount,
    originalPrice: savingBasis.amount,
    currency: money.currency || "INR",
    imageUrl: item?.images?.primary?.large?.url || item?.images?.primary?.medium?.url,
    productUrl: item?.detailPageURL,
    description: Array.isArray(features) ? features[0] : "",
    highlights: Array.isArray(features) ? features.slice(0, 8) : [],
    stockQuantity: null,
    available,
    availability: available ? "in_stock" : "out_of_stock",
    rating: item?.customerReviews?.starRating,
    reviewCount: item?.customerReviews?.count,
  });

  if (!externalId || normalized.price <= 0) return null;
  return persistableProduct(normalized, syncedAt);
}

async function collectAmazonProducts(config, maxProducts, syncedAt) {
  const products = new Map();
  for (const rawQuery of config.queries.slice(0, 50)) {
    if (products.size >= maxProducts) break;
    const query = amazonQueryPayload(config, rawQuery);
    if (!query) continue;
    const response = await amazonSearch(config, query);
    for (const item of response?.searchResult?.items || []) {
      const product = amazonProduct(item, query, syncedAt);
      if (product) products.set(product.sourceKey, product);
      if (products.size >= maxProducts) break;
    }
  }
  return deduplicateProducts([...products.values()]);
}

function flipkartHeaders(config) {
  return {
    "Fk-Affiliate-Id": config.affiliateId,
    "Fk-Affiliate-Token": config.affiliateToken,
  };
}

function flipkartCategoryKey(category) {
  if (typeof category === "string") return category;
  return String(category?.key || category?.category || category?.name || "").trim();
}

function flipkartFeedUrl(directory, category) {
  const key = flipkartCategoryKey(category);
  const listing = directory?.apiGroups?.affiliate?.apiListings?.[key];
  const variants = listing?.availableVariants || {};
  return variants["v1.1.0"]?.get || variants["v0.1.0"]?.get || null;
}

function flipkartImage(imageUrls) {
  if (typeof imageUrls === "string") return imageUrls;
  if (!imageUrls || typeof imageUrls !== "object") return "";
  return imageUrls["800x800"] || imageUrls["400x400"] || imageUrls["200x200"] || imageUrls.original || "";
}

function flipkartAttribute(base, attributes, ...keys) {
  for (const key of keys) {
    const value = base?.[key] ?? attributes?.[key] ?? attributes?.[key.toLowerCase()];
    if (value && typeof value === "object") {
      const nested = value.value ?? value.displayValue ?? value.displayValues?.[0];
      if (nested) return String(nested).trim();
    }
    if (value !== undefined && value !== null && String(value).trim()) return String(value).trim();
  }
  return "";
}

function flipkartAffiliateUrl(productUrl, affiliateId) {
  if (!productUrl || !affiliateId) return productUrl || "";
  try {
    const url = new URL(productUrl);
    if (!url.searchParams.has("affid")) url.searchParams.set("affid", affiliateId);
    return url.toString();
  } catch {
    return productUrl;
  }
}

function flipkartProduct(item, category, syncedAt, affiliateId) {
  const base = item?.productBaseInfoV1 || item?.productBaseInfo || item || {};
  const attributes = base.productAttributes || base.attributes || item.productAttributes || {};
  const price = base.flipkartSpecialPrice || base.flipkartSellingPrice || base.price || {};
  const mrp = base.maximumRetailPrice || base.mrp || {};
  const externalId = String(base.productId || item.productId || "").trim();
  const available = base.inStock !== undefined ? Boolean(base.inStock) : Boolean(base.isAvailable);
  const normalized = normalizeProductRecord({
    id: productSourceKey("flipkart", externalId),
    sourceKey: productSourceKey("flipkart", externalId),
    source: "flipkart",
    sourceName: "Flipkart",
    externalId,
    title: base.title,
    brand: flipkartAttribute(base, attributes, "brand", "Brand"),
    modelNumber: flipkartAttribute(base, attributes, "model", "modelNumber", "Model Number"),
    gtin: flipkartAttribute(base, attributes, "gtin", "GTIN"),
    ean: flipkartAttribute(base, attributes, "ean", "EAN"),
    upc: flipkartAttribute(base, attributes, "upc", "UPC"),
    mpn: flipkartAttribute(base, attributes, "mpn", "manufacturerPartNumber", "MPN"),
    category: category?.label || base.categoryPaths,
    price: price.amount ?? price,
    originalPrice: mrp.amount ?? mrp,
    currency: price.currency || mrp.currency || "INR",
    imageUrl: flipkartImage(base.imageUrls || base.imageUrl),
    productUrl: base.productUrl,
    affiliateUrl: flipkartAffiliateUrl(base.productUrl, affiliateId),
    description: base.productDescription || base.description,
    stockQuantity: null,
    available,
    availability: available ? "in_stock" : "out_of_stock",
  });

  if (!externalId || normalized.price <= 0) return null;
  return persistableProduct(normalized, syncedAt);
}

async function collectFlipkartProducts(config, maxProducts, maxPages, syncedAt) {
  const directory = await fetchJson(`${FLIPKART_API_URL}/${encodeURIComponent(config.affiliateId)}.json`, {
    provider: "flipkart",
    headers: flipkartHeaders(config),
  });
  const products = new Map();

  for (const category of config.categories.slice(0, 50)) {
    if (products.size >= maxProducts) break;
    let nextUrl = flipkartFeedUrl(directory, category);
    if (!nextUrl) continue;

    for (let page = 0; nextUrl && page < maxPages && products.size < maxProducts; page += 1) {
      const response = await fetchJson(nextUrl, {
        provider: "flipkart",
        headers: flipkartHeaders(config),
      });
      for (const item of response?.productInfoList || response?.products || []) {
        const product = flipkartProduct(item, category, syncedAt, config.affiliateId);
        if (product) products.set(product.sourceKey, product);
        if (products.size >= maxProducts) break;
      }
      nextUrl = response?.nextUrl || null;
    }
  }

  return deduplicateProducts([...products.values()]);
}

async function upsertInBatches(entity, records, key = "sourceKey") {
  let count = 0;
  for (let index = 0; index < records.length; index += 100) {
    const batch = records.slice(index, index + 100);
    if (!batch.length) continue;
    await entity.upsert(batch, { key });
    count += batch.length;
  }
  return count;
}

async function writeSyncState(serviceRole, state) {
  await serviceRole.entities.MarketplaceSyncState.upsert(
    [{ ...state, scope: state.scope || state.provider }],
    { key: "scope" },
  );
}

async function readSyncState(serviceRole, provider) {
  const records = await serviceRole.entities.MarketplaceSyncState.filter({ scope: provider }, "-lastRunAt", 1);
  return Array.isArray(records) ? records[0] || null : null;
}

async function readCanonicalGroups(serviceRole) {
  const records = await serviceRole.entities.ProductGroup.list("-lastMatchedAt", 5000);
  return Array.isArray(records) ? records : [];
}

async function syncProvider(serviceRole, provider, config, syncedAt, dryRun) {
  const summary = configurationSummary(config)[provider];
  if (!summary.configured) {
    if (!dryRun) {
      try {
        const previous = await readSyncState(serviceRole, provider);
        await writeSyncState(serviceRole, {
          provider,
          scope: provider,
          status: "skipped",
          lastRunAt: syncedAt,
          lastSuccessAt: previous?.lastSuccessAt || "",
          lastError: `Missing configuration: ${summary.missing.join(", ")}`,
          itemsImported: 0,
          itemsUpdated: 0,
        });
      } catch {
        return {
          provider,
          status: "failed",
          error: "Unable to record marketplace configuration status",
        };
      }
    }
    return {
      provider,
      status: "skipped",
      reason: `Missing configuration: ${summary.missing.join(", ")}`,
    };
  }

  let previous = null;
  try {
    if (!dryRun) previous = await readSyncState(serviceRole, provider);
    const products =
      provider === "amazon"
        ? await collectAmazonProducts(config.amazon, config.maxProducts, syncedAt)
        : await collectFlipkartProducts(
            config.flipkart,
            config.maxProducts,
            config.flipkartMaxPages,
            syncedAt,
          );
    const existingGroups = await readCanonicalGroups(serviceRole);
    const canonical = assignCanonicalGroups(products, existingGroups, syncedAt);
    const canonicalProducts = canonical.assignments.map(({ product, group }) => ({
      ...product,
      groupKey: group.groupKey,
      matchConfidence: group.matchConfidence,
      matchStatus: group.matchStatus,
    }));
    const offers = canonical.assignments.map(({ product, group }) =>
      buildMarketplaceOffer(product, group, syncedAt),
    );

    if (dryRun) {
      return {
        provider,
        status: "dry_run",
        products: products.length,
        deduplicatedProducts: products.length,
        canonicalGroups: canonical.groups.length,
        matchStatuses: canonical.groups.reduce((counts, group) => {
          counts[group.matchStatus] = (counts[group.matchStatus] || 0) + 1;
          return counts;
        }, {}),
        upsertKey: "sourceKey",
        sample: dryRunPreview(canonicalProducts),
      };
    }

    const written = await upsertInBatches(serviceRole.entities.Product, canonicalProducts);
    const groupsWritten = await upsertInBatches(serviceRole.entities.ProductGroup, canonical.groups, "groupKey");
    const offersWritten = await upsertInBatches(serviceRole.entities.MarketplaceOffer, offers);
    await writeSyncState(serviceRole, {
      provider,
      scope: provider,
      status: "success",
      lastRunAt: syncedAt,
      lastSuccessAt: syncedAt,
      lastError: "",
      itemsImported: written,
      itemsUpdated: written,
    });
    return {
      provider,
      status: "success",
      products: written,
      recordsObserved: products.length,
      deduplicatedProducts: products.length,
      canonicalGroups: groupsWritten,
      marketplaceOffers: offersWritten,
      upsertKey: "sourceKey",
      priceAndAvailabilityUpdated: true,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Marketplace sync failed";
    if (!dryRun) {
      try {
        await writeSyncState(serviceRole, {
          provider,
          scope: provider,
          status: "failed",
          lastRunAt: syncedAt,
          lastSuccessAt: previous?.lastSuccessAt || "",
          lastError: message.slice(0, 500),
          itemsImported: 0,
          itemsUpdated: 0,
        });
      } catch {
        return { provider, status: "failed", error: "Marketplace sync failed" };
      }
    }
    return { provider, status: "failed", error: message };
  }
}

function connectionStatus(summary, state) {
  if (!summary.configured) return "Not Configured";
  if (state?.status === "failed") return "Sync Failed";
  if (state?.status === "success" && state.lastSuccessAt) return "Connected";
  return "Not Tested";
}

export async function readMarketplaceStatus({ base44 }) {
  const config = getMarketplaceConfiguration();
  const configuration = configurationSummary(config);
  const serviceRole = base44.asServiceRole;
  let states = [];
  let stateError = "";

  try {
    const records = await serviceRole.entities.MarketplaceSyncState.list("-lastRunAt", 10);
    states = Array.isArray(records) ? records : [];
  } catch {
    stateError = "Unable to read marketplace synchronization status";
  }

  const statesByProvider = new Map(
    states
      .filter((state) => state?.provider)
      .map((state) => [state.provider, state]),
  );
  const providers = ["amazon", "flipkart"].map((provider) => {
    const state = statesByProvider.get(provider);
    const summary = configuration[provider];
    return {
      provider,
      status: connectionStatus(summary, state),
      configured: summary.configured,
      missing: summary.missing,
      lastSuccessfulAt: state?.lastSuccessAt || null,
      lastRunAt: state?.lastRunAt || null,
      lastError: state?.status === "failed" ? state.lastError || "Synchronization failed" : "",
      itemsImported: state?.itemsImported || 0,
      itemsUpdated: state?.itemsUpdated || 0,
    };
  });
  const lastSuccessfulAt = providers
    .map((provider) => provider.lastSuccessfulAt)
    .filter(Boolean)
    .sort()
    .at(-1) || null;

  return {
    providers,
    lastSuccessfulAt,
    configuration,
    ...(stateError ? { stateError } : {}),
  };
}

export async function runMarketplaceSync({ base44, provider = "all", dryRun = false }) {
  const config = getMarketplaceConfiguration();
  const serviceRole = base44.asServiceRole;
  const syncedAt = new Date().toISOString();
  const providers = provider === "all" ? ["amazon", "flipkart"] : [provider];
  const results = [];

  for (const currentProvider of providers) {
    results.push(await syncProvider(serviceRole, currentProvider, config, syncedAt, dryRun));
  }

  const hasFailure = results.some((result) => result.status === "failed");
  return {
    status: hasFailure ? "partial_failure" : "completed",
    dryRun,
    syncedAt,
    configuration: configurationSummary(config),
    results,
  };
}
