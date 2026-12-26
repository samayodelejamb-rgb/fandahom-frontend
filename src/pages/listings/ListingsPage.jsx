import { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  SlidersHorizontal,
  LocateFixed,
  Map as MapIcon,
  List,
  LoaderCircle,
  X,
} from "lucide-react";
import { fetchAllListings } from "../../services/listingApi";
import { useNearMe } from "../../hooks/useNearMe";
import Pagination from "../../components/common/Pagination";
import FilterPanel from "../../components/property/FilterPanel";
import { DEFAULT_FILTERS } from "../../components/property/filterDefaults";
import ListingRow from "../../components/listings/ListingRow";
import ListingsMap from "../../components/listings/ListingsMap";
import SearchGroup from "../../components/search/SearchGroup";
import {
  CITY_CHIPS,
  buildApiParams,
  applyCountFilters,
  sortListings,
  resultsTitle,
} from "../../utils/listingView";
import { coordinateOrNull, isValidCoordinates } from "../../utils/mapHelpers";
import PriceFilterPopover from "./PriceFilterPopover";
import { buildActiveFilterChips } from "./listingsFilterChips";
import "../../styles/fh-theme.css";
import "./ListingsPage.css";

const PAGE_SIZE = 12;
const RADIUS_OPTIONS = [5, 10, 25, 50];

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
  const [priceOpen, setPriceOpen] = useState(false);

  const {
    nearMe,
    radius,
    setRadius,
    userLocation,
    geoLoading,
    geoError,
    requestNearMe,
    clearNearMe,
  } = useNearMe(10);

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
    const query = JSON.parse(paramsKey);

    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchAllListings(query);
        if (thisRequest !== requestId.current) return;
        setListings(data.listings);
        setServerTotal(data.meta?.total ?? data.listings.length);
      } catch (err) {
        if (thisRequest === requestId.current) setError(err.message);
      } finally {
        if (thisRequest === requestId.current) setLoading(false);
      }
    }

    load();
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

  const clearEverything = () => {
    setFilters(DEFAULT_FILTERS);
    clearNearMe();
    setMapBounds(null);
    setSearchParams(new URLSearchParams());
  };

  const extraFilterCount = [filters.tag, filters.swimmingPool].filter(Boolean).length;
  const activeChips = buildActiveFilterChips({
    search,
    urlType,
    filters,
    nearMe,
    radius,
    mapBounds,
    updateParams,
    setFilters,
    onClearNearMe: clearNearMe,
    onClearBounds: () => setMapBounds(null),
  });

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
            <PriceFilterPopover
              minPrice={filters.minPrice}
              maxPrice={filters.maxPrice}
              open={priceOpen}
              onToggle={() => {
                setPriceOpen((v) => !v);
                setShowMoreFilters(false);
              }}
              onApply={({ minPrice, maxPrice }) =>
                setFilters((f) => ({ ...f, minPrice, maxPrice }))
              }
              onClose={() => setPriceOpen(false)}
            />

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

            <button
              type="button"
              className={pill(nearMe)}
              onClick={() => requestNearMe({ toggleOff: true })}
              disabled={geoLoading}
            >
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

              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={goToPage}
                containerClass="fh-pagination fh-list__full"
                buttonClass="fh-page"
                activeClass="fh-page--active"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ListingsPage;
