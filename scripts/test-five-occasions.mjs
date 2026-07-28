/**
 * Offline test: all 5 Vestra occasions generate coordinated outfits
 * with sensible formality mapping.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { applyLiveProducts, liveCatalogItems, catalogSource } from "../src/catalogStore.js";
import { occasionFormalityTarget, FORMALITY_TAG_SCORES } from "../src/formality.js";
import {
  detectOccasions,
  composeLiveOccasionOutfits,
  describeOutfitItems,
} from "../src/occasionPipeline.js";
import { occasionHeroSrc, resolveOccasionHeroId } from "../src/occasionHeroes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const catalogPath = path.join(__dirname, "../public/data/menswear-catalog.json");

const raw = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
const items = Array.isArray(raw) ? raw : (raw.items || []);
applyLiveProducts(items);

const PROMPTS = [
  { id: "wedding", prompt: "Dress me for a wedding" },
  { id: "clubbing", prompt: "Outfit for clubbing tonight" },
  { id: "business", prompt: "Business meeting with clients" },
  { id: "black-tie", prompt: "Black-tie gala this Saturday" },
  { id: "resort", prompt: "Resort vacation linen weekend" },
];

const BANNED = {
  wedding: /\b(cargo|jogger|sweatpants?|hoodie|gym|sneaker|trainer|shorts\b)\b/i,
  clubbing: /\b(cargo|jogger|sweatpants?|hoodie|gym|shorts\b|tuxedo)\b/i,
  business: /\b(cargo|jogger|sweatpants?|hoodie|gym|sneaker|shorts\b|ripped)\b/i,
  "black-tie": /\b(cargo|jogger|hoodie|gym|sneaker|shorts\b|jean|denim|chino\b|polo)\b/i,
  resort: /\b(tuxedo|black\s*tie|morning\s*coat)\b/i,
};

let failed = 0;

console.log(`catalogSource=${catalogSource} live=${liveCatalogItems().length}`);
console.log("formality tags", FORMALITY_TAG_SCORES);

for (const row of PROMPTS) {
  const occasions = detectOccasions(row.prompt);
  const target = occasionFormalityTarget(row.prompt, occasions);
  const heroId = resolveOccasionHeroId({ prompt: row.prompt, detectOccasions });
  const hero = occasionHeroSrc(heroId);
  const heroFile = path.join(__dirname, "../public", hero.file.replace(/^\//, ""));
  const outfits = composeLiveOccasionOutfits(row.prompt, {
    palette: ["Navy", "Ivory / Cream", "Grey / Charcoal"],
    fit: "Fitted & tailored",
  }, 3);

  const problems = [];
  if (!occasions.includes(row.id) && !(row.id === "black-tie" && occasions.includes("black-tie"))) {
    problems.push(`detect missed ${row.id}, got ${occasions.join(",") || "(none)"}`);
  }
  if (target.occasion !== row.id && target.label !== row.id) {
    // black-tie label === occasion; wedding uses formal label
    if (!(row.id === "wedding" && target.label === "formal")) {
      problems.push(`target.occasion=${target.occasion} label=${target.label}`);
    }
  }
  if (heroId !== row.id) problems.push(`heroId=${heroId}`);
  if (!fs.existsSync(heroFile)) problems.push(`missing hero file ${hero.file}`);
  if (!outfits?.length) problems.push("no outfits");

  for (const outfit of outfits || []) {
    const described = describeOutfitItems(outfit.items || []);
    if (described.length < 4) problems.push("fewer than 4 items");
    const blob = described.map((d) => d.name || "").join(" ");
    if (BANNED[row.id]?.test(blob)) problems.push(`banned fabric/style in: ${blob.slice(0, 80)}`);
  }

  const ok = problems.length === 0;
  if (!ok) failed += 1;
  console.log(`\n=== ${row.id.toUpperCase()} ===`);
  console.log(`detect=${occasions.join(",")} target=${target.label}@${target.prefer} hero=${hero.file}`);
  console.log(`outfits=${outfits?.length || 0}`);
  for (const [i, o] of (outfits || []).entries()) {
    const desc = describeOutfitItems(o.items || []).map((d) => d.name).join(" · ");
    console.log(`  ${i + 1}. ${desc}`);
  }
  if (!ok) console.log("FAIL", problems.join("; "));
  else console.log("PASS");
}

if (failed) {
  console.error(`\n${failed}/${PROMPTS.length} occasions failed`);
  process.exit(1);
}
console.log(`\nPASS all ${PROMPTS.length} occasions`);
