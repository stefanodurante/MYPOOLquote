import assert from "node:assert/strict";
import { calculateQuote, poolRenderSignature, resolvePoolRender } from "../lib/quote/calculate";
import { SEED_PRICES } from "../lib/quote/seed-data";
import { DEFAULT_INPUTS, isAppPlan } from "../lib/quote/types";

const prices = Object.fromEntries(SEED_PRICES.map((item) => [item.key, item.value]));
const result = calculateQuote(DEFAULT_INPUTS, prices, "pro", "completo");

assert.equal(result.items.length, 12, "The complete quote should have 12 items.");
assert.ok(result.totals.volume > 0, "Volume must be positive.");
assert.ok(result.totals.flowRate > 0, "Flow rate must be positive.");
assert.ok(result.totals.total > result.totals.imponibile, "VAT must increase the total.");

const unchecked = calculateQuote(
  DEFAULT_INPUTS,
  prices,
  "pro",
  "completo",
  { ...result.bom, struct: { ...result.bom.struct, checked: false } },
);
assert.ok(
  unchecked.totals.total < result.totals.total,
  "Disabling a BOM item must reduce the total.",
);

const signature = poolRenderSignature(DEFAULT_INPUTS);
assert.equal(
  poolRenderSignature({ ...DEFAULT_INPUTS, materialMarkup: 99, vatRate: 0 }),
  signature,
  "Price and VAT changes must not invalidate the render.",
);
assert.notEqual(
  poolRenderSignature({ ...DEFAULT_INPUTS, liningModel: "evolve" }),
  signature,
  "Lining changes must invalidate the render.",
);
assert.notEqual(
  poolRenderSignature({ ...DEFAULT_INPUTS, poolL: 9 }),
  signature,
  "Dimension changes must invalidate the render.",
);

const fallback = resolvePoolRender(DEFAULT_INPUTS, []);
assert.ok(fallback.imageUrl.startsWith("https://"), "A missing catalog image uses the fallback.");
const catalog = resolvePoolRender(DEFAULT_INPUTS, [
  {
    id: DEFAULT_INPUTS.catalogModel,
    label: "Catalog",
    l: 8,
    w: 4,
    h: 1.4,
    type: "skimmer",
    imageUrl: "https://catalog.example/pool.jpg",
  },
]);
assert.equal(catalog.imageUrl, "https://catalog.example/pool.jpg", "The catalog image has priority.");
assert.equal(catalog.fallbackUrl, fallback.imageUrl, "The fallback stays available if the catalog image fails.");
assert.equal(isAppPlan("pro"), true);
assert.equal(isAppPlan("lite"), true);
assert.equal(isAppPlan("staff"), false);

console.log("Quote calculation checks passed.");
