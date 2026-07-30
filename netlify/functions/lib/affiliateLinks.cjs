/**
 * Outbound product URLs for the stylist.
 * Prefer existing Awin deep links; leave other merchant URLs as-is (direct).
 */
function isAwinUrl(url) {
  return /awin1\.com|awin\.com|productserve\.com/i.test(String(url || ""));
}

/**
 * @param {string} url
 * @param {{ preferAwin?: boolean }} [opts]
 * @returns {string}
 */
function monetizeProductUrl(url, opts = {}) {
  const raw = String(url || "").trim();
  if (!raw) return raw;
  if (opts.preferAwin !== false && isAwinUrl(raw)) return raw;
  return raw;
}

/**
 * Normalize catalog-shaped product card URLs (mutates shopUrl/clickUrl when needed).
 * Awin cards pass through unchanged; Serper/web cards keep direct merchant links.
 */
function monetizeProductCard(card) {
  if (!card || typeof card !== "object") return card;
  if (card.source === "awin" || isAwinUrl(card.shopUrl) || isAwinUrl(card.clickUrl)) {
    return card;
  }
  const url = monetizeProductUrl(card.shopUrl || card.clickUrl || "");
  if (!url) return card;
  return {
    ...card,
    shopUrl: url,
    clickUrl: url,
    affiliateNetwork: card.affiliateNetwork || "direct",
  };
}

module.exports = {
  isAwinUrl,
  monetizeProductUrl,
  monetizeProductCard,
};
