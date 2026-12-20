import { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  SlidersHorizontal,
  LocateFixed,
  Map as MapIcon,
  List,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LoaderCircle,
  X,
} from "lucide-react";
import { fetchAllListings } from "../../services/listingApi";
import FilterPanel from "../../components/property/FilterPanel";
import { DEFAULT_FILTERS } from "../../components/property/filterDefaults";
import ListingRow from "../../components/listings/ListingRow";
import ListingsMap from "../../components/listings/ListingsMap";
import SearchGroup from "../../components/search/SearchGroup";
import {
  CITY_CHIPS,
  TAG_LABELS,
  buildApiParams,
  applyCountFilters,
  sortListings,
  resultsTitle,
} from "../../utils/listingView";
import { formatPriceCompact, coordinateOrNull, isValidCoordinates } from "../../utils/mapHelpers";
import "../../styles/fh-theme.css";
import "./ListingsPage.css";

const PAGE_SIZE = 12;
const RADIUS_OPTIONS = [5, 10, 25, 50];

const PRICE_PRESETS = [
  { label: "Any Price", min: "", max: "" },
  { label: "Under ₦5M", min: "", max: "5000000" },
  { label: "₦5M – ₦25M", min: "5000000", max: "25000000" },
  { label: "₦25M – ₦100M", min: "25000000", max: "100000000" },
  { label: "₦100M+", min: "100000000", max: "" },
];

function formatPriceLabel(min, max) {
  if (!min && !max) return "Price";
  if (min && max) return `${formatPriceCompact(min)} – ${formatPriceCompact(max)}`;
  if (min) return `${formatPriceCompact(min)}+`;
  return `Up to ${formatPriceCompact(max)}`;
}

function useIsDesktop() {
  const [matches, setMatches] = useState(() => window.matchMedia("(min-width: 1024px)").matches);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const handleChange = (e) => setMatches(e.matches);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  return matches;
}

function ListingsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";
  const urlType = searchParams.get("type") || "";

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next);
  };

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState("default");
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  // Price popover state
  const [priceOpen, setPriceOpen] = useState(false);
  const [draftMin, setDraftMin] = useState("");
  const [draftMax, setDraftMax] = useState("");
  const priceRef = useRef(null);

  useEffect(() => {
    if (!priceOpen) return undefined;
    const handlePointerDown = (e) => {
      if (priceRef.current && !priceRef.current.contains(e.target)) setPriceOpen(false);
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setPriceOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [priceOpen]);

  // "Near me" uses lat + lng + radius_km
  const [nearMe, setNearMe] = useState(false);
  const [radius, setRadius] = useState(10);
  const [userLocation, setUserLocation] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");

  const isDesktop = useIsDesktop();
  const [mapPref, setMapPref] = useState(null);
  const showMap = mapPref ?? isDesktop;

  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [mapBounds, setMapBounds] = useState(null);
  const listRef = useRef(null);

  // ---------- load from API ----------
  const [listings, setListings] = useState(null);
  const [serverTotal, setServerTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const apiParams = useMemo(
    () => buildApiParams({ search, type: urlType, filters, nearMe, userLocation, radius }),
    [search, urlType, filters, nearMe, userLocation, radius]
  );
  const paramsKey = JSON.stringify(apiParams);

  const requestId = useRef(0);
  useEffect(() => {
    const thisRequest = ++requestId.current;
    setLoading(true); // eslint-disable-line react-hooks/set-state-in-effect
    setError("");

    fetchAllListings(apiParams)
      .then((data) => {
        if (thisRequest !== requestId.current) return;
        setListings(data.listings);
        setServerTotal(data.meta?.total ?? data.listings.length);
      })
      .catch((err) => {
        if (thisRequest === requestId.current) setError(err.message);
      })
      .finally(() => {
        if (thisRequest === requestId.current) setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- paramsKey serializes apiParams
  }, [paramsKey]);

  const baseVisible = useMemo(
    () => sortListings(applyCountFilters(listings ?? [], filters), sortBy),
    [listings, filters, sortBy]
  );

  const visible = useMemo(() => {
    if (!mapBounds) return baseVisible;
    return baseVisible.filter((l) => {
      const lat = coordinateOrNull(l.latitude);
      const lng = coordinateOrNull(l.longitude);
      if (!isValidCoordinates(lat, lng)) return false;
      return (
        lat >= mapBounds.south &&
        lat <= mapBounds.north &&
        lng >= mapBounds.west &&
        lng <= mapBounds.east
      );
    });
  }, [baseVisible, mapBounds]);

  // ---------- pagination ----------
  const boundsKey = mapBounds ? `${mapBounds.north.toFixed(3)}|${mapBounds.south.toFixed(3)}` : "";
  const pageKey = `${paramsKey}|${sortBy}|${filters.bedrooms}|${filters.bathrooms}|${boundsKey}`;
  const [pageInfo, setPageInfo] = useState({ key: pageKey, page: 1 });
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const page = Math.min(pageInfo.key === pageKey ? pageInfo.page : 1, totalPages);
  const pageListings = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const goToPage = (n) => {
    setPageInfo({ key: pageKey, page: n });
    listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    if (!isDesktop) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleActivate = (listing) => {
    if (showMap && isDesktop) setSelectedId(listing.id);
    else navigate(`/property/${listing.id}`);
  };

  const handleSelectFromMap = (id) => {
    setSelectedId(id);
    const index = visible.findIndex((l) => l.id === id);
    if (index >= 0) setPageInfo({ key: pageKey, page: Math.floor(index / PAGE_SIZE) + 1 });
  };

  useEffect(() => {
    if (selectedId == null) return;
    document
      .getElementById(`fh-card-${selectedId}`)
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selectedId, page]);

  // ---------- near me ----------
  const handleNearMe = () => {
    if (nearMe) {
      setNearMe(false);
      setUserLocation(null);
      setGeoError("");
      return;
    }
    if (!navigator.geolocation) {
      setGeoError("Your browser doesn't support location.");
      return;
    }
    setGeoLoading(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        setNearMe(true);
        setGeoLoading(false);
      },
      (err) => {
        setGeoLoading(false);
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? "Location permission denied. Allow location access to search nearby."
            : "Couldn't get your location."
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const clearEverything = () => {
    setFilters(DEFAULT_FILTERS);
    setDraftMin("");
    setDraftMax("");
    setNearMe(false);
    setUserLocation(null);
    setMapBounds(null);
    setSearchParams(new URLSearchParams());
  };

  const hasPrice = Boolean(filters.minPrice || filters.maxPrice);
  const extraFilterCount = [filters.tag, filters.swimmingPool].filter(Boolean).length;

  const activeChips = [];
  if (search) {
    activeChips.push({
      key: "search",
      label: `Area: ${search}`,
      clear: () => updateParams({ search: "" }),
    });
  }
  if (urlType) {
    activeChips.push({
      key: "type",
      label: urlType === "2" ? "For Sale" : "For Rent",
      clear: () => updateParams({ type: "" }),
    });
  }
  if (hasPrice) {
    activeChips.push({
      key: "price",
      label: formatPriceLabel(filters.minPrice, filters.maxPrice),
      clear: () => {
        setFilters((f) => ({ ...f, minPrice: "", maxPrice: "" }));
        setDraftMin("");
        setDraftMax("");
      },
    });
  }
  if (filters.bedrooms) {
    activeChips.push({
      key: "beds",
      label: `${filters.bedrooms} Bed${filters.bedrooms === "1" ? "" : "s"}`,
      clear: () => setFilters((f) => ({ ...f, bedrooms: "" })),
    });
  }
  if (filters.bathrooms) {
    activeChips.push({
      key: "baths",
      label: `${filters.bathrooms} Bath${filters.bathrooms === "1" ? "" : "s"}`,
      clear: () => setFilters((f) => ({ ...f, bathrooms: "" })),
    });
  }
  if (filters.tag && TAG_LABELS[filters.tag]) {
    activeChips.push({
      key: "tag",
      label: TAG_LABELS[filters.tag],
      clear: () => setFilters((f) => ({ ...f, tag: "" })),
    });
  }
  if (filters.swimmingPool) {
    activeChips.push({
      key: "pool",
      label: "Swimming Pool",
      clear: () => setFilters((f) => ({ ...f, swimmingPool: false })),
    });
  }
  if (nearMe) {
    activeChips.push({
      key: "nearMe",
      label: `Within ${radius} km`,
      clear: () => {
        setNearMe(false);
        setUserLocation(null);
      },
    });
  }
  if (mapBounds) {
    activeChips.push({
      key: "mapBounds",
      label: "In map area",
      clear: () => setMapBounds(null),
    });
  }

  const chip = (active) => `fh-chip ${active ? "fh-chip--active" : ""}`;
  const pill = (active) => `fh-pill ${active ? "fh-pill--active" : ""}`;
  const resultText = `${visible.length} ${visible.length === 1 ? "home" : "homes"} available`;

  return (
    <div className="fh-listings">
      {/* Filter Bar */}
      <div className="fh-filterbar">
        <div className="fh-filterbar__row">
          <SearchGroup
            key={`${search}|${urlType}`}
            variant="bar"
            applyOnTypeChange
            initialSearch={search}
            initialType={urlType}
            onSearch={(text, type) => updateParams({ search: text, type })}
          />

          <div className="fh-filterbar__scroll">
            {/* Price popover trigger */}
            <div className="fh-popover-wrap" ref={priceRef}>
              <button
                type="button"
                className={pill(hasPrice || priceOpen)}
                aria-expanded={priceOpen}
                onClick={() => {
                  if (!priceOpen) {
                    setDraftMin(filters.minPrice);
                    setDraftMax(filters.maxPrice);
                  }
                  setPriceOpen((v) => !v);
                  setShowMoreFilters(false);
                }}
              >
                {formatPriceLabel(filters.minPrice, filters.maxPrice)}
                <ChevronDown size={14} />
              </button>

              {priceOpen && (
                <div className="fh-price-popover" role="dialog" aria-label="Price range filter">
                  <div className="fh-price-popover__presets">
                    {PRICE_PRESETS.map((preset) => {
                      const active =
                        filters.minPrice === preset.min && filters.maxPrice === preset.max;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          className={`fh-preset-btn ${active ? "fh-preset-btn--active" : ""}`}
                          onClick={() => {
                            setFilters((f) => ({ ...f, minPrice: preset.min, maxPrice: preset.max }));
                            setDraftMin(preset.min);
                            setDraftMax(preset.max);
                            setPriceOpen(false);
                          }}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <form
                    className="fh-price-popover__custom"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setFilters((f) => ({
                        ...f,
                        minPrice: draftMin.trim(),
                        maxPrice: draftMax.trim(),
                      }));
                      setPriceOpen(false);
                    }}
                  >
                    <div className="fh-price-popover__inputs">
                      <label>
                        <span>Min (₦)</span>
                        <input
                          type="number"
                          min="0"
                          placeholder="No min"
                          value={draftMin}
                          onChange={(e) => setDraftMin(e.target.value)}
                        />
                      </label>
                      <label>
                        <span>Max (₦)</span>
                        <input
                          type="number"
                          min="0"
                          placeholder="No max"
                          value={draftMax}
                          onChange={(e) => setDraftMax(e.target.value)}
                        />
                      </label>
                    </div>
                    <div className="fh-price-popover__foot">
                      <button
                        type="button"
                        className="fh-btn fh-btn--outline"
                        onClick={() => {
                          setDraftMin("");
                          setDraftMax("");
                          setFilters((f) => ({ ...f, minPrice: "", maxPrice: "" }));
                          setPriceOpen(false);
                        }}
                      >
                        Reset
                      </button>
                      <button type="submit" className="fh-btn fh-btn--primary">
                        Apply
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            <select
              className={`fh-pill fh-pill--select ${filters.bedrooms ? "fh-pill--active" : ""}`}
              value={filters.bedrooms}
              onChange={(e) => setFilters((f) => ({ ...f, bedrooms: e.target.value }))}
              aria-label="Bedrooms"
            >
              <option value="">Any Beds</option>
              <option value="1">1 Bed</option>
              <option value="2">2 Beds</option>
              <option value="3">3 Beds</option>
              <option value="4">4 Beds</option>
              <option value="5+">5+ Beds</option>
            </select>

            <select
              className={`fh-pill fh-pill--select ${filters.bathrooms ? "fh-pill--active" : ""}`}
              value={filters.bathrooms}
              onChange={(e) => setFilters((f) => ({ ...f, bathrooms: e.target.value }))}
              aria-label="Bathrooms"
            >
              <option value="">Any Baths</option>
              <option value="1">1 Bath</option>
              <option value="2">2 Baths</option>
              <option value="3">3 Baths</option>
              <option value="4+">4+ Baths</option>
            </select>

            <button
              type="button"
              className={pill(showMoreFilters || extraFilterCount > 0)}
              onClick={() => {
                setShowMoreFilters((v) => !v);
                setPriceOpen(false);
              }}
            >
              <SlidersHorizontal size={15} /> More
              {extraFilterCount > 0 && <span className="fh-pill__count">{extraFilterCount}</span>}
            </button>

            <button type="button" className={pill(nearMe)} onClick={handleNearMe} disabled={geoLoading}>
              {geoLoading ? <LoaderCircle size={15} className="fh-spin" /> : <LocateFixed size={15} />}
              {nearMe ? "Near me · On" : "Near me"}
            </button>

            {nearMe && (
              <select
                className="fh-pill fh-pill--select fh-pill--active"
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                aria-label="Search radius"
              >
                {RADIUS_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    Within {r} km
                  </option>
                ))}
              </select>
            )}
          </div>

          <button
            type="button"
            className="fh-btn fh-btn--primary fh-filterbar__toggle"
            onClick={() => setMapPref(!showMap)}
          >
            {showMap ? <List size={16} /> : <MapIcon size={16} />}
            {showMap ? "List View" : "Map View"}
          </button>
        </div>

        {showMoreFilters && (
          <div className="fh-filterbar__panel">
            <FilterPanel
              key={`${urlType}|${filters.minPrice}|${filters.maxPrice}|${filters.bedrooms}|${filters.bathrooms}|${filters.tag}|${filters.swimmingPool}`}
              filters={{ ...filters, type: urlType }}
              onApply={(applied) => {
                const { type, ...rest } = applied;
                setFilters((f) => ({ ...f, ...rest }));
                updateParams({ type });
                setShowMoreFilters(false);
              }}
              onClear={() => {
                setFilters(DEFAULT_FILTERS);
                setDraftMin("");
                setDraftMax("");
                updateParams({ type: "" });
              }}
            />
          </div>
        )}
      </div>

      {geoError && <p className="fh-notice fh-notice--warn">{geoError}</p>}

      {/* ---------- Split View: Map (Left) + Results (Right) ---------- */}
      <div className={`fh-split ${showMap ? "fh-split--map" : ""}`}>
        <div className="fh-mapwrap">
          <ListingsMap
            listings={visible}
            allListingsCount={visible.length}
            selectedId={selectedId}
            hoveredId={hoveredId}
            onSelect={handleSelectFromMap}
            onOpen={(id) => navigate(`/property/${id}`)}
            onSearchArea={setMapBounds}
            areaActive={Boolean(mapBounds)}
          />
        </div>

        <div className="fh-list" ref={listRef}>
          <div className="fh-results__head">
            <div>
              <h1 className="fh-results__title">{resultsTitle({ search, type: urlType })}</h1>
              <p className="fh-results__count">{resultText}</p>
            </div>

            <select
              className="fh-pill fh-pill--select fh-pill--accent"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort"
            >
              <option value="default">Sort: Homes for You</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>

          <div className="fh-results__chips">
            <button type="button" className={chip(!search)} onClick={() => updateParams({ search: "" })}>
              All Nigeria
            </button>
            {CITY_CHIPS.map((city) => (
              <button
                key={city}
                type="button"
                className={chip(search.toLowerCase() === city.toLowerCase())}
                onClick={() => updateParams({ search: city })}
              >
                {city}
              </button>
            ))}
          </div>

          {activeChips.length > 0 && (
            <div className="fh-active-filters" aria-label="Active filters">
              {activeChips.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="fh-active-pill"
                  onClick={item.clear}
                >
                  <span>{item.label}</span>
                  <X size={13} />
                </button>
              ))}
              <button type="button" className="fh-active-reset" onClick={clearEverything}>
                Reset all
              </button>
            </div>
          )}

          {error && <p className="fh-notice fh-notice--error">Couldn&apos;t load listings: {error}</p>}

          {loading && listings === null ? (
            <div className="fh-list__inner" aria-busy="true" aria-label="Loading listings">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="fh-skeleton">
                  <div className="fh-skeleton__img" />
                  <div className="fh-skeleton__body">
                    <div className="fh-skeleton__line fh-skeleton__line--lg" />
                    <div className="fh-skeleton__line" />
                    <div className="fh-skeleton__line fh-skeleton__line--sm" />
                  </div>
                </div>
              ))}
            </div>
          ) : visible.length === 0 && !error ? (
            <div className="fh-empty">
              <p>No properties match your current filters.</p>
              <button type="button" className="fh-btn fh-btn--primary" onClick={clearEverything}>
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="fh-list__inner">
              {serverTotal > (listings?.length ?? 0) && (
                <p className="fh-notice fh-notice--info fh-list__full">
                  Showing the first {listings.length} of {serverTotal} results. Narrow your search to
                  see more specific matches.
                </p>
              )}

              {pageListings.map((listing) => (
                <ListingRow
                  key={listing.id}
                  listing={listing}
                  selected={listing.id === selectedId}
                  hovered={listing.id === hoveredId}
                  onActivate={handleActivate}
                  onHover={setHoveredId}
                />
              ))}

              {totalPages > 1 && (
                <div className="fh-pagination fh-list__full">
                  <button
                    type="button"
                    className="fh-page"
                    onClick={() => goToPage(page - 1)}
                    disabled={page === 1}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`fh-page ${n === page ? "fh-page--active" : ""}`}
                      onClick={() => goToPage(n)}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="fh-page"
                    onClick={() => goToPage(page + 1)}
                    disabled={page === totalPages}
                    aria-label="Next page"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ListingsPage;
