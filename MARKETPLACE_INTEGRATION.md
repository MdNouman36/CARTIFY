# CARTIFY marketplace synchronization

CARTIFY keeps the existing curated catalogue as a safe fallback. Marketplace records are imported only when valid credentials and an explicit sync scope are configured; no marketplace records are seeded by this project.

## Authorized sources

- Amazon India: Amazon Creators API. Amazon documents `SearchItems` and `GetItems` for product discovery and item details. PA-API is no longer accepting new customers and its documentation directs new integrations to Creators API.
- Flipkart India: Flipkart Affiliate Product Feed APIs. The feed directory provides signed category and delta-feed URLs. Requests require `Fk-Affiliate-Id` and `Fk-Affiliate-Token`; feed URLs expire, so the sync fetches the directory instead of storing a permanent signed URL.

## Required Base44 secrets

Set these in the Base44 environment. Do not put them in `VITE_*`, `.env` committed to source control, or the browser bundle.

```text
AMAZON_CREATORS_CLIENT_ID
AMAZON_CREATORS_CLIENT_SECRET
AMAZON_PARTNER_TAG
AMAZON_SYNC_QUERIES          JSON array, for example [{"keywords":"wireless headphones","searchIndex":"Electronics"}]

FLIPKART_AFFILIATE_ID
FLIPKART_AFFILIATE_TOKEN
FLIPKART_SYNC_CATEGORIES     JSON array of category keys from the Flipkart feed directory
```

Optional controls are `AMAZON_MARKETPLACE` (defaults to `www.amazon.in`), `AMAZON_CREATORS_TOKEN_URL`, `MARKETPLACE_SYNC_MAX_PRODUCTS` (defaults to 250), and `FLIPKART_SYNC_MAX_PAGES` (defaults to 20).

### Configure Base44 secrets

From the CARTIFY project directory, authenticate and link the Base44 project, then set the required values. Replace every placeholder locally; never commit the command or a file containing real credentials.

```bash
base44 login
base44 link
base44 secrets set \
  AMAZON_CREATORS_CLIENT_ID='replace-with-amazon-client-id' \
  AMAZON_CREATORS_CLIENT_SECRET='replace-with-amazon-client-secret' \
  AMAZON_PARTNER_TAG='replace-with-amazon-india-partner-tag' \
  AMAZON_SYNC_QUERIES='[{"keywords":"wireless headphones","searchIndex":"Electronics"}]' \
  FLIPKART_AFFILIATE_ID='replace-with-flipkart-affiliate-id' \
  FLIPKART_AFFILIATE_TOKEN='replace-with-flipkart-affiliate-token' \
  FLIPKART_SYNC_CATEGORIES='["audio"]'
```

Optional controls can be added to the same command when needed:

```bash
base44 secrets set \
  AMAZON_MARKETPLACE='www.amazon.in' \
  AMAZON_CREATORS_TOKEN_URL='https://api.amazon.co.uk/auth/o2/token' \
  MARKETPLACE_SYNC_MAX_PRODUCTS='250' \
  FLIPKART_SYNC_MAX_PAGES='20'
```

The CLI also accepts a local, untracked env file: `base44 secrets set --env-file .env.marketplace`. Keep that file outside source control and remove it from shared machines after use. A changed secret is available to the deployed backend without putting it in the client bundle; republish if the current published version needs to pick up the configuration.

The Amazon account must be a fully accepted Amazon Associate for the target marketplace, have Creators API access, a Partner Tag, and generated Client ID/Client Secret credentials. Flipkart requires a registered affiliate account and generated API token. The route refuses non-admin callers and reads credentials only on the server.

The credentials are read only by `src/lib/marketplace/sync.server.js` through `secrets.get(...)` from `base44:runtime`. The admin page calls protected server routes and never receives credential values. There are no `VITE_*` marketplace secrets.

## Synchronization flow

`POST /api/marketplace-sync` is protected by the CARTIFY admin role. It obtains provider data, normalizes source identifiers, upserts legacy-compatible `Product` records by `sourceKey`, creates canonical `ProductGroup` records, and stores source-specific `MarketplaceOffer` records separately. Price and availability are updated on every successful observation. Stock quantity is left unset when a provider reports only an in-stock flag, so CARTIFY does not invent a quantity.

Canonical matching is deterministic and identifier-first: GTIN/EAN/UPC values are checked first, followed by MPN, then an exact normalized brand/model pair. Title similarity is never used to merge records. Products without a safe identifier receive their own group with `manual_review` status. Conflicting matches also receive `manual_review` status and are not silently merged.

Provider requests are serialized and throttled in the server adapter: Amazon requests use a conservative one-request-per-second interval, while Flipkart requests use a lower-than-documented 20-requests-per-second cadence. Retries remain bounded and only retry transient failures.

`GET /api/public-routes/comparisons` returns only published canonical groups with genuine `MarketplaceOffer` records. The comparison UI shows source-specific price, availability, rating when provided by the source, last-observed timestamps, and external affiliate purchase links. Amazon offers include the required price/availability disclosure. Marketplace responses use `Cache-Control: no-store` so licensed provider content is not retained by the browser or edge. Marketplace offers never use CARTIFY's internal cart or checkout.

The Base44 workflow at `base44/workflows/Marketplace Product Sync.jsonc` invokes that route every six hours. When credentials are absent, the workflow records a skipped status and does not create marketplace data.

The exact workflow schedule is an interval trigger with `interval_value: 6` and `interval_unit: "hours"`; it uses the existing Base44 workflow runner and does not add a Cloudflare cron or change the deployment architecture. Base44 `invoke_server_route` runs the step as the workflow creator/app admin, which is why the route can safely use `requireUserRoute` plus the explicit admin-role check without a shared secret.

## Admin status and manual testing

The admin overview calls `GET /api/marketplace-status`, which returns provider-level status, missing secret names, last run time, last successful synchronization time, and safe failure text. It never returns secret values or upstream response bodies.

The displayed statuses are:

- `Not Configured`: one or more required secrets or sync scopes are missing.
- `Connected`: a non-dry-run sync completed successfully after authenticated provider requests.
- `Sync Failed`: the latest attempted sync failed; the previous successful timestamp is retained.
- `Not Tested`: credentials are present, but no successful sync has been recorded yet. This avoids claiming a live connection before an authenticated request succeeds.

Use `Test connections` in the admin overview, or call the protected route directly:

```bash
curl -X POST https://<cartify-host>/api/marketplace-sync \
  -H 'Authorization: Bearer <admin-session-token>' \
  -H 'Content-Type: application/json' \
  --data '{"provider":"all","dryRun":true}'
```

Dry-run mode makes the real authenticated Amazon and/or Flipkart read requests, reports counts and a small safe preview, and writes neither `Product` records nor synchronization state. It does not fabricate products. Missing credentials return a skipped result listing only missing variable names; invalid JSON returns a message such as `Invalid JSON in AMAZON_SYNC_QUERIES`. Provider failures return safe status messages without credential values or raw response bodies.

After a successful dry run, use `Sync now` in the admin overview, or call the same route with `dryRun` set to `false` (or omitted). A production sync upserts in batches by `sourceKey`, so the same source product is deduplicated and existing records receive the latest price, availability, `lastSyncedAt`, and source timestamp. The source and external ID remain on each record for identification.

The public storefront endpoint is `/api/public-routes/products`. It returns synced marketplace products plus the existing curated catalogue, with `source`, `sourceName`, `externalId`, `sourceKey`, and affiliate URL fields available for source identification.

No marketplace integration is considered live until the provider credentials are configured and an authenticated request succeeds. This repository contains no marketplace credentials and seeds no marketplace products.
