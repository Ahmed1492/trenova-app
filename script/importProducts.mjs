// Adds the products in newProducts.json (photos from productPhotos.json) to the
// Wix store, fixes collection names, and reads everything back to check it.
//
//   node script/importProducts.mjs           -> dry run: shows what would change
//   node script/importProducts.mjs --apply   -> makes the changes
//
// Needs in trenova-app/.env (never commit these):
//   WIX_API_KEY=...   (API key with Wix Stores "Manage Products" permission)
//   WIX_SITE_ID=...   (the site's id, from the dashboard URL). Optional if
//   WIX_ACCOUNT_ID=... is set: the script then looks the site up and lists it.
// Safe to run again: products that already exist (same name) are skipped.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const APPLY = process.argv.includes("--apply");
const API = "https://www.wixapis.com";
const NO_OPTIONS_VARIANT = "00000000-0000-0000-0000-000000000000";

const env = Object.fromEntries(
  fs
    .readFileSync(path.join(here, "..", ".env"), "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
);
const { WIX_API_KEY, WIX_ACCOUNT_ID } = env;
let WIX_SITE_ID = env.WIX_SITE_ID;
if (!WIX_API_KEY || (!WIX_SITE_ID && !WIX_ACCOUNT_ID)) {
  console.error("Add WIX_API_KEY (and WIX_SITE_ID or WIX_ACCOUNT_ID) to trenova-app/.env first.");
  process.exit(1);
}

// With only the account id: list the account's sites and use the one whose
// name contains "trenova" (or the only site). Prints the id so it can be saved.
async function findSiteId() {
  const res = await fetch(API + "/site-list/v2/sites/query", {
    method: "POST",
    headers: { Authorization: WIX_API_KEY, "wix-account-id": WIX_ACCOUNT_ID, "Content-Type": "application/json" },
    body: JSON.stringify({ query: { cursorPaging: { limit: 50 } } }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Could not list sites (${res.status}): ${text.slice(0, 300)}. Add WIX_SITE_ID to .env instead.`);
  const sites = JSON.parse(text).sites || [];
  sites.forEach((s) => console.log(`  site: ${s.displayName || s.name} -> ${s.id}`));
  const pick = sites.length === 1 ? sites[0] : sites.find((s) => /trenova/i.test(s.displayName || s.name || ""));
  if (!pick) throw new Error("Several sites found; add the right one to .env as WIX_SITE_ID.");
  console.log(`Using site "${pick.displayName || pick.name}" (add WIX_SITE_ID=${pick.id} to .env to skip this).\n`);
  return pick.id;
}

// --data=file.json --photos=file.json pick another batch (defaults: the first batch)
const arg = (name, fallback) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] || fallback;
const data = JSON.parse(fs.readFileSync(path.join(here, arg("data", "newProducts.json")), "utf8"));
const photos = JSON.parse(fs.readFileSync(path.join(here, arg("photos", "productPhotos.json")), "utf8"));

async function wix(method, url, body) {
  const res = await fetch(API + url, {
    method,
    headers: {
      Authorization: WIX_API_KEY,
      "wix-site-id": WIX_SITE_ID,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status}: ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : {};
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const html = (text) => `<p>${text.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>`;

async function allProducts() {
  const out = [];
  for (let offset = 0; ; offset += 100) {
    const { products = [], totalResults } = await wix("POST", "/stores/v1/products/query", {
      query: { paging: { limit: 100, offset } },
    });
    out.push(...products);
    if (!products.length || out.length >= (totalResults ?? out.length)) return out;
  }
}

async function main() {
  console.log(APPLY ? "APPLYING CHANGES\n" : "DRY RUN (nothing will change; add --apply to make the changes)\n");
  if (!WIX_SITE_ID) WIX_SITE_ID = await findSiteId();

  const { catalogVersion } = await wix("GET", "/stores/v3/provision/version");
  if (catalogVersion !== "V1_CATALOG") {
    console.error(`This store uses ${catalogVersion}; this script only supports V1_CATALOG.`);
    process.exit(1);
  }

  const existing = await allProducts();
  const byName = new Map(existing.map((p) => [p.name.trim().toLowerCase(), p]));
  const queryCollections = async () =>
    (await wix("POST", "/stores/v1/collections/query", { query: { paging: { limit: 100 } } })).collections || [];
  let collections = await queryCollections();

  // 0. New categories
  let addedCollections = false;
  for (const [slug, name] of Object.entries(data.newCollections || {})) {
    if (collections.some((c) => c.slug === slug)) continue;
    console.log(`create category "${name}"`);
    if (APPLY) {
      const { collection } = await wix("POST", "/stores/v1/collections", { collection: { name } });
      if (collection.slug !== slug) throw new Error(`"${name}" got slug "${collection.slug}", expected "${slug}"`);
      addedCollections = true;
    } else {
      collections.push({ id: `(new ${slug})`, slug, name }); // so the dry run can plan products
    }
  }
  if (addedCollections) collections = await queryCollections();
  const collectionBySlug = new Map(collections.map((c) => [c.slug, c]));
  console.log(`Store now has ${existing.length} products and ${collections.length} collections.\n`);

  // 1. New products
  const created = [];
  for (const p of data.products) {
    const urls = (photos[p.slug] || []).filter(Boolean);
    if (byName.has(p.name.toLowerCase())) {
      console.log(`skip  ${p.name} (already in the store)`);
      continue;
    }
    if (!urls.length) {
      console.log(`skip  ${p.name} (no checked photos yet)`);
      continue;
    }
    const category = collectionBySlug.get(p.category);
    if (!category) throw new Error(`Collection "${p.category}" not found for ${p.name}`);
    const targets = [category.id];
    if (p.salePercent > 0 && collectionBySlug.get(data.saleCollection)) {
      targets.push(collectionBySlug.get(data.saleCollection).id);
    }
    console.log(
      `add   ${p.name}: $${p.price}${p.salePercent ? ` (-${p.salePercent}%)` : ""}, ` +
        `${p.stock} in stock, ${urls.length} photos, collections: ${targets.length}`
    );
    if (!APPLY) continue;

    const { product } = await wix("POST", "/stores/v1/products", {
      product: {
        name: p.name,
        productType: "physical",
        description: html(p.description),
        sku: p.slug.toUpperCase().slice(0, 40),
        visible: true,
        priceData: { price: p.price },
        costAndProfitData: { itemCost: p.cost },
        ...(p.salePercent > 0 && { discount: { type: "PERCENT", value: p.salePercent } }),
      },
    });
    await wix("POST", `/stores/v1/products/${product.id}/media`, { media: urls.map((url) => ({ url })) });
    for (const id of targets) {
      await wix("POST", `/stores/v1/collections/${id}/productIds`, { productIds: [product.id] });
    }
    await wix("PATCH", `/stores/v2/inventoryItems/product/${product.id}`, {
      inventoryItem: {
        productId: product.id,
        trackQuantity: true, // must always be sent, or tracking is switched off
        variants: [{ variantId: NO_OPTIONS_VARIANT, quantity: p.stock, inStock: true }],
      },
    });
    created.push({ spec: p, id: product.id, photoCount: urls.length, collections: targets });
  }

  // 2. Collection names ("Shose" -> "Shoes", "sales" -> "Sale", ...)
  for (const [slug, name] of Object.entries(data.collectionRenames)) {
    const c = collectionBySlug.get(slug);
    if (!c || c.name === name) continue;
    console.log(`rename collection "${c.name}" -> "${name}"`);
    if (APPLY) await wix("PATCH", `/stores/v1/collections/${c.id}`, { collection: { name } });
  }

  // 3. Wrong text in existing descriptions
  for (const fix of data.productTextFixes) {
    const p = existing.find((x) => x.slug === fix.slug);
    if (!p?.description?.includes(fix.replace[0])) continue;
    console.log(`fix   ${p.name} description: "${fix.replace[0]}" -> "${fix.replace[1]}"`);
    if (APPLY) {
      await wix("PATCH", `/stores/v1/products/${p.id}`, {
        product: { description: p.description.split(fix.replace[0]).join(fix.replace[1]) },
      });
    }
  }

  if (!APPLY) return;

  // 4. Read everything back. Photos imported by URL can take a moment.
  console.log("\nChecking the store...");
  await sleep(8000);
  const after = await allProducts();
  let problems = 0;
  for (const c of created) {
    const p = after.find((x) => x.id === c.id);
    const issues = [];
    if (!p) issues.push("not found");
    else {
      if ((p.media?.items?.length || 0) < c.photoCount) issues.push(`photos ${p.media?.items?.length || 0}/${c.photoCount}`);
      if (p.stock?.quantity !== c.spec.stock || !p.stock?.trackInventory) issues.push(`stock ${p.stock?.quantity}`);
      const expected = Math.round(c.spec.price * (1 - c.spec.salePercent / 100) * 100) / 100;
      if (Math.abs((p.price?.discountedPrice ?? p.priceData?.discountedPrice) - expected) > 0.01) {
        issues.push(`sale price ${p.price?.discountedPrice ?? p.priceData?.discountedPrice}, expected ${expected}`);
      }
      if (!c.collections.every((id) => p.collectionIds?.includes(id))) issues.push("missing a collection");
    }
    if (issues.length) problems++;
    console.log(`${issues.length ? "PROBLEM" : "ok     "} ${c.spec.name}${issues.length ? ": " + issues.join(", ") : ""}`);
  }
  const { collections: finalCollections = [] } = await wix("POST", "/stores/v1/collections/query", {
    query: { paging: { limit: 100 } },
  });
  console.log("\nCollections:", finalCollections.map((c) => `${c.name} (${c.slug})`).join(", "));
  console.log(`\nStore now has ${after.length} products. ${problems ? problems + " product(s) need a look." : "All new products checked out."}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
