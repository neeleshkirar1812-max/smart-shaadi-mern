// Shared vendor category alias matching for SmartShaadi.com
const CATEGORY_ALIASES = {
  venue: ["venue", "venues", "hotel", "banquet", "palace", "resorts", "lawn"],
  photographer: ["photographer", "photographers", "photography", "cinema", "pre wedding"],
  caterer: ["caterer", "caterers", "catering", "catering services", "food & catering", "food"],
  decorator: ["decorator", "decorators", "decor", "planning & decor", "wedding planners", "planner"],
  "makeup artist": ["makeup artist", "makeup artists", "makeup", "bridal makeup", "bridal makeup artists", "family makeup"],
  "mehndi artist": ["mehndi artist", "mehndi artists", "mehendi artists", "mehndi", "mehendi"],
  "bridal wear": ["bridal wear", "attire", "lehenga", "bridal lehengas", "sarees"],
  "groom wear": ["groom wear", "sherwani", "menswear"],
  "dj / music": ["dj / music", "dj", "music", "music & dance", "sangeet", "entertainment"],
  "pandit / officiant": ["pandit / officiant", "pandit", "pandits", "officiant", "qazi", "granthi"],
  invitations: ["invitations", "wedding cards", "cards", "invites", "invites & gifts"],
  jewellery: ["jewellery", "bridal jewellery", "diamonds"]
};

/**
 * Matches a vendor's category string against a filter query, normalizing UI labels and DB aliases.
 */
export function categoryMatches(vendorCategory = "", filterCategory = "") {
  if (!filterCategory) return true;
  const f = filterCategory.trim().toLowerCase();
  if (f === "all vendors" || f === "all categories" || f === "all") return true;

  const v = vendorCategory.trim().toLowerCase();
  if (v === f || v.includes(f) || f.includes(v)) return true;

  for (const aliases of Object.values(CATEGORY_ALIASES)) {
    const fHit = aliases.some(a => f === a || f.includes(a));
    const vHit = aliases.some(a => v === a || v.includes(a));
    if (fHit && vHit) return true;
  }
  return false;
}
