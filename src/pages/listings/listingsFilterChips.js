import { TAG_LABELS } from "../../utils/listingView";
import { formatPriceCompact } from "../../utils/mapHelpers";

/** Short display label for the current min/max price range filter. */
export function formatPriceLabel(min, max) {
  if (!min && !max) return "Price";
  if (min && max) return `${formatPriceCompact(min)} – ${formatPriceCompact(max)}`;
  if (min) return `${formatPriceCompact(min)}+`;
  return `Up to ${formatPriceCompact(max)}`;
}

/** Build removable active-filter pill descriptors for the listings results header. */
export function buildActiveFilterChips({
  search,
  urlType,
  filters,
  nearMe,
  radius,
  mapBounds,
  updateParams,
  setFilters,
  onClearNearMe,
  onClearBounds,
}) {
  const chips = [];

  if (search) {
    chips.push({
      key: "search",
      label: `Area: ${search}`,
      clear: () => updateParams({ search: "" }),
    });
  }
  if (urlType) {
    chips.push({
      key: "type",
      label: urlType === "2" ? "For Sale" : "For Rent",
      clear: () => updateParams({ type: "" }),
    });
  }
  if (filters.minPrice || filters.maxPrice) {
    chips.push({
      key: "price",
      label: formatPriceLabel(filters.minPrice, filters.maxPrice),
      clear: () => setFilters((f) => ({ ...f, minPrice: "", maxPrice: "" })),
    });
  }
  if (filters.bedrooms) {
    chips.push({
      key: "beds",
      label: `${filters.bedrooms} Bed${filters.bedrooms === "1" ? "" : "s"}`,
      clear: () => setFilters((f) => ({ ...f, bedrooms: "" })),
    });
  }
  if (filters.bathrooms) {
    chips.push({
      key: "baths",
      label: `${filters.bathrooms} Bath${filters.bathrooms === "1" ? "" : "s"}`,
      clear: () => setFilters((f) => ({ ...f, bathrooms: "" })),
    });
  }
  if (filters.tag && TAG_LABELS[filters.tag]) {
    chips.push({
      key: "tag",
      label: TAG_LABELS[filters.tag],
      clear: () => setFilters((f) => ({ ...f, tag: "" })),
    });
  }
  if (filters.swimmingPool) {
    chips.push({
      key: "pool",
      label: "Swimming Pool",
      clear: () => setFilters((f) => ({ ...f, swimmingPool: false })),
    });
  }
  if (nearMe) {
    chips.push({
      key: "nearMe",
      label: `Within ${radius} km`,
      clear: onClearNearMe,
    });
  }
  if (mapBounds) {
    chips.push({
      key: "mapBounds",
      label: "In map area",
      clear: onClearBounds,
    });
  }

  return chips;
}
