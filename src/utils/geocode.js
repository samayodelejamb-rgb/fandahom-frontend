// Address search and reverse lookup using OpenStreetMap's free Nominatim service.
// Searches all of Nigeria, with no preference for any city.

const NOMINATIM = "https://nominatim.openstreetmap.org";

/** Rounds to 6 decimal places (about 10 cm), which is plenty and keeps the backend happy. */
export const roundCoord = (n) => Math.round(Number(n) * 1e6) / 1e6;

function toSuggestion(r, approximate) {
  const latitude = Number(r.lat);
  const longitude = Number(r.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  // Nominatim gives the size of the place as [south, north, west, east].
  const [south, north, west, east] = (r.boundingbox || []).map(Number);
  const bounds = [south, north, west, east].every(Number.isFinite)
    ? [[south, west], [north, east]]
    : null;

  const label = r.display_name || "";
  return {
    id: r.place_id,
    name: r.name || label.split(",")[0],
    label,
    latitude,
    longitude,
    bounds,
    approximate,
  };
}

async function searchOnce(text, signal) {
  const params = new URLSearchParams({
    q: text,
    format: "jsonv2",
    limit: "8",
    countrycodes: "ng",
    dedupe: "1",
    "accept-language": "en",
  });
  const res = await fetch(`${NOMINATIM}/search?${params}`, { signal });
  if (!res.ok) throw new Error("Address search failed");
  const results = await res.json();
  return Array.isArray(results) ? results : [];
}

/**
 * Returns a list of matching places (up to 8) so the user can choose the right one.
 * Street-level addresses are often missing from OpenStreetMap in Nigeria, so if the
 * full text finds nothing we retry without the leading house/street part
 * ("14 Admiralty Way, Lekki Phase 1, Lagos" -> "Lekki Phase 1, Lagos").
 * Results from a shortened search are flagged `approximate: true`.
 */
export async function searchAddresses(query, { signal } = {}) {
  const text = (query || "").trim();
  if (text.length < 3) return [];

  const parts = text.split(",").map((p) => p.trim()).filter(Boolean);
  const attempts = [text];
  for (let i = 1; i < parts.length && attempts.length < 3; i++) {
    attempts.push(parts.slice(i).join(", "));
  }

  for (let i = 0; i < attempts.length; i++) {
    const raw = await searchOnce(attempts[i], signal);
    const list = raw.map((r) => toSuggestion(r, i > 0)).filter(Boolean);
    if (list.length > 0) return list;
  }
  return [];
}

/** Turns a pin's coordinates into a readable place name, or null if none is known. */
export async function reverseGeocode(latitude, longitude, { signal } = {}) {
  const params = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    format: "jsonv2",
    zoom: "18",
    "accept-language": "en",
  });
  const res = await fetch(`${NOMINATIM}/reverse?${params}`, { signal });
  if (!res.ok) throw new Error("Reverse lookup failed");
  const data = await res.json();
  return data && data.display_name ? data.display_name : null;
}
