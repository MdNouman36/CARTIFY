const text = (value) => String(value ?? "").trim();

function compact(value) {
  return text(value).toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function firstValue(...values) {
  return values.find((value) => text(value)) || "";
}

export function normalizeIdentifier(value) {
  return compact(value);
}

export function normalizeBrand(value) {
  return compact(value);
}

export function normalizeModelNumber(value) {
  return compact(value);
}

export function extractProductIdentity(record = {}) {
  const identifiers = record.identifiers || record.externalIds || {};
  const gtin = normalizeIdentifier(firstValue(record.gtin, identifiers.gtin));
  const ean = normalizeIdentifier(firstValue(record.ean, identifiers.ean));
  const upc = normalizeIdentifier(firstValue(record.upc, identifiers.upc));
  const mpn = normalizeIdentifier(
    firstValue(record.mpn, record.manufacturerPartNumber, identifiers.mpn),
  );
  const brand = normalizeBrand(firstValue(record.brand, identifiers.brand));
  const modelNumber = normalizeModelNumber(
    firstValue(record.modelNumber, record.model, identifiers.modelNumber, identifiers.model),
  );
  const gtinValue = gtin || ean || upc;
  const identifierTokens = [
    gtinValue ? `gtin:${gtinValue}` : "",
    mpn ? `mpn:${mpn}` : "",
  ].filter(Boolean);
  const brandModelKey = brand && modelNumber ? `brand-model:${brand}:${modelNumber}` : "";

  return {
    brand,
    modelNumber,
    gtin,
    ean,
    upc,
    mpn,
    identifierTokens,
    brandModelKey,
    hasStrongIdentifier: identifierTokens.length > 0,
  };
}

function groupIdentifiers(group) {
  return extractProductIdentity(group);
}

function matchingGroupKeys(identity, index) {
  const identifierKeys = new Set();
  for (const token of identity.identifierTokens) {
    for (const groupKey of index.byIdentifier.get(token) || []) identifierKeys.add(groupKey);
  }
  if (identifierKeys.size > 0) return [...identifierKeys];

  const keys = new Set();
  if (identity.brandModelKey) {
    for (const groupKey of index.byBrandModel.get(identity.brandModelKey) || []) keys.add(groupKey);
  }
  return [...keys];
}

function addIndexValue(map, key, value) {
  if (!key) return;
  const values = map.get(key) || new Set();
  values.add(value);
  map.set(key, values);
}

function buildGroupIndex(groups) {
  const index = { byIdentifier: new Map(), byBrandModel: new Map(), byKey: new Map() };
  for (const group of groups) {
    if (!group?.groupKey) continue;
    index.byKey.set(group.groupKey, group);
    const identity = groupIdentifiers(group);
    for (const token of identity.identifierTokens) addIndexValue(index.byIdentifier, token, group.groupKey);
    if (identity.brandModelKey) addIndexValue(index.byBrandModel, identity.brandModelKey, group.groupKey);
  }
  return index;
}

function newGroupKey(product, identity) {
  if (identity.identifierTokens[0]) return `canonical:${identity.identifierTokens[0]}`;
  if (identity.identifierTokens[1]) return `canonical:${identity.identifierTokens[1]}`;
  if (identity.brandModelKey) return `canonical:${identity.brandModelKey}`;
  return `unmatched:${product.sourceKey}`;
}

function groupStatus(identity, ambiguous) {
  if (ambiguous) return { matchConfidence: 0.5, matchStatus: "manual_review" };
  if (identity.hasStrongIdentifier) return { matchConfidence: 1, matchStatus: "auto_matched" };
  if (identity.brandModelKey) return { matchConfidence: 0.95, matchStatus: "auto_matched" };
  return { matchConfidence: 0, matchStatus: "manual_review" };
}

export function assignCanonicalGroups(products, existingGroups = [], observedAt = new Date().toISOString()) {
  const index = buildGroupIndex(existingGroups);
  const groups = new Map();
  const assignments = [];

  for (const product of products) {
    const identity = extractProductIdentity(product);
    const matches = matchingGroupKeys(identity, index);
    const ambiguous = matches.length > 1;
    const existing = !ambiguous && matches.length === 1 ? index.byKey.get(matches[0]) : null;
    const groupKey = existing?.groupKey || (ambiguous ? `review:${product.sourceKey}` : newGroupKey(product, identity));
    const status = existing && !ambiguous
      ? {
          matchConfidence: identity.hasStrongIdentifier ? 1 : identity.brandModelKey ? 0.95 : existing.matchConfidence ?? 0,
          matchStatus: identity.hasStrongIdentifier || identity.brandModelKey ? "auto_matched" : existing.matchStatus || "manual_review",
        }
      : groupStatus(identity, ambiguous);
    const previous = groups.get(groupKey) || existing || {};
    const group = {
      groupKey,
      canonicalKey: groupKey,
      title: previous.title || product.title || product.name || "Untitled product",
      brand: product.brand || previous.brand || "",
      modelNumber: product.modelNumber || previous.modelNumber || "",
      gtin: product.gtin || previous.gtin || "",
      ean: product.ean || previous.ean || "",
      upc: product.upc || previous.upc || "",
      mpn: product.mpn || previous.mpn || "",
      category: product.category || previous.category || "",
      description: product.description || previous.description || "",
      imageUrl: product.imageUrl || previous.imageUrl || "",
      matchConfidence: status.matchConfidence,
      matchStatus: status.matchStatus,
      lastMatchedAt: observedAt,
      isPublished: true,
    };
    groups.set(groupKey, group);
    assignments.push({ product, group, identity });

    if (!index.byKey.has(groupKey)) {
      index.byKey.set(groupKey, group);
      for (const token of identity.identifierTokens) addIndexValue(index.byIdentifier, token, groupKey);
      if (identity.brandModelKey) addIndexValue(index.byBrandModel, identity.brandModelKey, groupKey);
    }
  }

  return { groups: [...groups.values()], assignments };
}

export function buildMarketplaceOffer(product, group, observedAt) {
  const offer = {
    sourceKey: product.sourceKey,
    groupKey: group.groupKey,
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
    category: product.category || "",
    description: product.description || "",
    price: product.price,
    currency: product.currency,
    available: product.available,
    availability: product.availability || "unknown",
    imageUrl: product.imageUrl || "",
    productUrl: product.productUrl || "",
    affiliateUrl: product.affiliateUrl || product.productUrl || "",
    sourceUpdatedAt: product.sourceUpdatedAt || observedAt,
    observedAt,
    lastSyncedAt: observedAt,
    matchConfidence: group.matchConfidence,
    matchStatus: group.matchStatus,
    isPublished: true,
  };

  if (product.compareAt !== null && product.compareAt !== undefined) offer.originalPrice = product.compareAt;
  if (product.rating !== null && product.rating !== undefined) offer.rating = product.rating;
  if (product.reviews !== null && product.reviews !== undefined) offer.reviewCount = product.reviews;
  return offer;
}
