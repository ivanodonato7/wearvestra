/**
 * One curated stock hero per occasion — Suitsupply-style look inspiration.
 * Not per-outfit, not AI try-on. Cream / charcoal / gold brand photography.
 */
const ASSET_V = "occhero1";
const assetUrl = (path) => `${path}?v=${ASSET_V}`;

/** Canonical occasion id → stock photo under /public/heroes/occasions/ */
export const OCCASION_HERO_PHOTOS = {
  wedding: "/heroes/occasions/wedding.jpg",
  clubbing: "/heroes/occasions/clubbing.jpg",
  business: "/heroes/occasions/business.jpg",
  "black-tie": "/heroes/occasions/black-tie.jpg",
  resort: "/heroes/occasions/resort.jpg",
};

const FALLBACK = "/heroes/occasions/business.jpg";

/**
 * Resolve which occasion hero to show for a look.
 * Prefers prompt detection (so cards match the user's ask), then explicit id / list.
 */
export function resolveOccasionHeroId({
  occasion = null,
  occasions = [],
  prompt = "",
  detectOccasions,
} = {}) {
  // Prefer prompt detection when available so look cards follow the user's ask.
  if (typeof detectOccasions === "function" && String(prompt || "").trim()) {
    const hits = detectOccasions(prompt) || [];
    for (const id of ["black-tie", "wedding", "clubbing", "business", "resort"]) {
      if (hits.includes(id)) return id;
    }
  }

  const direct = String(occasion || "").toLowerCase().replace(/\s+/g, "-");
  if (OCCASION_HERO_PHOTOS[direct]) return direct;

  const fromList = (occasions || []).map((e) => String(e).toLowerCase().replace(/\s+/g, "-"));
  for (const id of ["black-tie", "wedding", "clubbing", "business", "resort"]) {
    if (fromList.includes(id)) return id;
  }

  const tokens = [occasion, ...(occasions || []), prompt].filter(Boolean).join(" ").toLowerCase();
  if (/\b(black[\s-]?tie|gala|tuxedo|tux)\b/.test(tokens)) return "black-tie";
  if (/\b(wedding|ceremony|boda|mariage)\b/.test(tokens)) return "wedding";
  if (/\b(club|clubbing|night\s*out|party|sexy|nightlife)\b/.test(tokens)) return "clubbing";
  if (/\b(business|work|office|interview|meeting|client)\b/.test(tokens)) return "business";
  if (/\b(resort|vacation|beach|linen|travel|weekend|casual|brunch)\b/.test(tokens)) return "resort";
  return "business";
}

export function occasionHeroSrc(occasionId) {
  const id = OCCASION_HERO_PHOTOS[occasionId] ? occasionId : "business";
  return {
    id,
    file: OCCASION_HERO_PHOTOS[id] || FALLBACK,
    src: assetUrl(OCCASION_HERO_PHOTOS[id] || FALLBACK),
  };
}
