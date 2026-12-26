// Small, testable helpers for the home page (list + map) and the header search.

// Cities offered as chips / suggestions. Listings have no "city" field in the
// API, so choosing a city simply searches the address text (the doc's `q`).
export const CITY_CHIPS = ["Lagos", "Abuja", "Port Harcourt", "Kano"];
const CITY_SUGGESTIONS = [
  "Lagos",
  "Abuja",
  "Port Harcourt",
  "Kano",
  "Ibadan",
  "Enugu",
  "Benin City",
  "Kaduna",
  "Uyo",
  "Jos",
  "Owerri",
];

// From the API doc's reference tables.
export const TYPE_LABELS = { 1: "For Rent", 2: "For Sale" };
export const TAG_LABELS = { 1: "New", 2: "Hot", 3: "Featured" };

/** City names that match what the user has typed (2+ letters). */
export function suggestCities(query, limit = 8) {
  const q = (query || "").trim().toLowerCase();
  if (q.length < 2) return [];
  return CITY_SUGGESTIONS.filter((c) => c.toLowerCase().includes(q)).slice(0, limit);
}

/**
 * Heading of the results panel: "Properties for sale in Lagos",
 * "Properties in Nigeria", or `Properties matching "lekki"`.
 */
export function resultsTitle({ search, type }) {
  const deal = type === "2" ? " for sale" : type === "1" ? " for rent" : "";
  const text = (search || "").trim();
  if (!text) return `Properties${deal} in Nigeria`;
  const city = CITY_SUGGESTIONS.find((c) => c.toLowerCase() === text.toLowerCase());
  return city
    ? `Properties${deal} in ${city}`
    : `Properties${deal} matching \u201c${text}\u201d`;
}

/** Short card spec summary, e.g. "4 bds  |  5 ba  |  For Sale". */
export function formatListingSpecs(
  listing,
  { includeType = true, separator = "  |  " } = {}
) {
  return [
    listing.bedrooms != null ? `${listing.bedrooms} bds` : null,
    listing.bathrooms != null ? `${listing.bathrooms} ba` : null,
    includeType ? TYPE_LABELS[listing.type] || null : null,
  ]
    .filter(Boolean)
    .join(separator);
}

/** A short reference code shown on cards, e.g. id 42 -> "FDH-0042". */
export function refCode(id) {
  return `FDH-${String(id).padStart(4, "0")}`;
}

/** "today", "1 day ago", "3 weeks ago"... from an ISO timestamp. */
export function timeAgo(iso, now = Date.now()) {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "";
  const days = Math.floor((now - then) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "1 day ago";
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (days < 30) return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`;
  const months = Math.floor(days / 30);
  if (days < 365) return months === 1 ? "1 month ago" : `${months} months ago`;
  const years = Math.floor(days / 365);
  return years === 1 ? "1 year ago" : `${years} years ago`;
}

/**
 * The query the API gets, using only parameters from the API doc:
 * q, type, tag, min_price, max_price, bedrooms, bathrooms, swimming_pool,
 * and lat + lng + radius_km together.
 *
 * "5+ beds" and "4+ baths" can't be asked of the API (it matches exactly),
 * so for those the parameter is left out and applyCountFilters() handles it.
 */
export function buildApiParams({ search, type, filters, nearMe, userLocation, radius }) {
  const params = {};
  if (search && search.trim()) params.q = search.trim();
  if (type) params.type = type;
  if (filters.tag) params.tag = filters.tag;
  if (filters.minPrice) params.min_price = filters.minPrice;
  if (filters.maxPrice) params.max_price = filters.maxPrice;
  if (/^\d+$/.test(filters.bedrooms || "")) params.bedrooms = filters.bedrooms;
  if (/^\d+$/.test(filters.bathrooms || "")) params.bathrooms = filters.bathrooms;
  if (filters.swimmingPool) params.swimming_pool = "true";
  if (nearMe && userLocation) {
    params.lat = userLocation.lat;
    params.lng = userLocation.lng;
    params.radius_km = radius;
  }
  return params;
}

/** The "5+ beds" / "4+ baths" choices, applied on the fetched list. */
export function applyCountFilters(listings, { bedrooms, bathrooms }) {
  const minBeds = bedrooms === "5+" ? 5 : null;
  const minBaths = bathrooms === "4+" ? 4 : null;
  return listings.filter(
    (l) =>
      (minBeds === null || (l.bedrooms ?? 0) >= minBeds) &&
      (minBaths === null || (l.bathrooms ?? 0) >= minBaths)
  );
}

/** "default" keeps the server's order. */
export function sortListings(list, sortBy) {
  const sorted = [...list];
  if (sortBy === "price-low") sorted.sort((a, b) => a.price - b.price);
  else if (sortBy === "price-high") sorted.sort((a, b) => b.price - a.price);
  else if (sortBy === "newest") sorted.sort((a, b) => b.id - a.id);
  return sorted;
}
