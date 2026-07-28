/** Canonical Vestra occasions — keep this list as the single source of truth. */

export const OCCASION_IDS = ["wedding", "clubbing", "business", "black-tie", "resort"];

/** Display labels used in onboarding / chips (English). */
export const OCCASION_LABELS = {
  wedding: "Wedding",
  clubbing: "Clubbing",
  business: "Business",
  "black-tie": "Black Tie",
  resort: "Resort",
};

/**
 * Keyword detection for free-text prompts and chips.
 * Order in OCCASION_KEYWORDS does not matter; formality windows resolve conflicts.
 */
export const OCCASION_KEYWORDS = [
  {
    id: "black-tie",
    keys: [
      "black tie", "black-tie", "blacktie", "gala", "tuxedo", "tux",
      "white tie", "opera", "corbata negra", "smoking", "cravate noire",
    ],
  },
  {
    id: "wedding",
    keys: [
      "wedding", "ceremony", "bride", "groom", "boda", "mariage",
      "nuptial", "reception formal",
    ],
  },
  {
    id: "clubbing",
    keys: [
      "clubbing", "club", "nightclub", "night out", "nightlife", "party",
      "sexy", "seductive", "dance", "disco", "noche", "soirée", "boîte",
      "date night", "first date", "evening out",
    ],
  },
  {
    id: "business",
    keys: [
      "business", "work", "office", "meeting", "client", "interview",
      "job interview", "boardroom", "corporate", "trabajo", "bureau",
      "réunion", "entretien",
    ],
  },
  {
    id: "resort",
    keys: [
      "resort", "vacation", "holiday", "beach", "linen", "travel",
      "weekend", "brunch", "casual", "everyday", "nothing fussy",
      "pool", "cruise", "vacaciones", "vacances", "playa", "plage",
      "fin de semana", "week-end", "diario", "quotidien",
    ],
  },
];

export function detectOccasions(text) {
  const lower = (text || "").toLowerCase();
  const hits = [];
  for (const row of OCCASION_KEYWORDS) {
    if (row.keys.some((k) => {
      if (k.length <= 4) {
        return new RegExp(`(?:^|[^a-z])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:[^a-z]|$)`).test(lower);
      }
      return lower.includes(k);
    })) hits.push(row.id);
  }
  return hits;
}

/** Map onboarding labels (new + legacy) → canonical occasion ids. */
export function labelToOccasionId(label) {
  const raw = String(label || "").trim();
  const lower = raw.toLowerCase();
  const map = {
    Wedding: "wedding",
    Clubbing: "clubbing",
    Business: "business",
    "Black Tie": "black-tie",
    Resort: "resort",
    // Legacy onboarding labels
    Work: "business",
    "Date nights": "clubbing",
    Travel: "resort",
    "Events & celebrations": "wedding",
    "Everyday, just want to feel put together": "resort",
  };
  if (map[raw]) return map[raw];
  if (OCCASION_IDS.includes(lower)) return lower;
  if (lower === "black tie" || lower === "black-tie") return "black-tie";
  return null;
}

export function profileOccasionIds(profile) {
  return [...new Set((profile?.occasions || []).map(labelToOccasionId).filter(Boolean))];
}
