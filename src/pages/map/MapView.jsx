import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  List,
  Search,
  X,
  LocateFixed,
  LoaderCircle,
  CircleAlert,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import { fetchAllListings } from "../../services/listingApi";
import { toMapListings, isValidCoordinates, formatPriceCompact } from "../../utils/mapHelpers";
import { CITY_CHIPS } from "../../utils/listingView";
import PropertyMap from "../../components/map/PropertyMap";
import "../../styles/map-theme.css";
import "../../styles/fh-theme.css";
import "./MapView.css";

const RADIUS_OPTIONS = [5, 10, 25, 50];
const DEFAULT_RADIUS = 10;

const DEAL_TABS = [
  { value: "", label: "All Homes" },
  { value: "2", label: "Buy" },
  { value: "1", label: "Rent" },
];

const PRICE_CEILINGS = [
  { value: null, label: "Any price" },
  { value: 5_000_000, label: `Up to ${formatPriceCompact(5_000_000)}` },
  { value: 20_000_000, label: `Up to ${formatPriceCompact(20_000_000)}` },
  { value: 50_000_000, label: `Up to ${formatPriceCompact(50_000_000)}` },
  { value: 100_000_000, label: `Up to ${formatPriceCompact(100_000_000)}` },
  { value: 250_000_000, label: `Up to ${formatPriceCompact(250_000_000)}` },
  { value: 500_000_000, label: `Up to ${formatPriceCompact(500_000_000)}` },
];

export default function MapView() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const focusId = Number(searchParams.get("focus")) || null;
  const query = searchParams.get("search") || "";
  const urlType = searchParams.get("type") || "";

  const updateParams = (changes) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([k, v]) => {
          if (v) next.set(k, v);
          else next.delete(k);
        });
        return next;
      },
      { replace: true }
    );
  };

  const [listings, setListings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeId, setActiveId] = useState(null);
  const [maxPrice, setMaxPrice] = useState(null);
  const [bedrooms, setBedrooms] = useState("");

  const [nearMe, setNearMe] = useState(false);
  const [radius, setRadius] = useState(DEFAULT_RADIUS);
  const [userLocation, setUserLocation] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState(null);

  const [topOffset, setTopOffset] = useState(0);
  useEffect(() => {
    const measure = () =>
      setTopOffset(document.querySelector(".navbar-wrap")?.offsetHeight || 0);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const requestId = useRef(0);

  const apiParams = useMemo(() => {
    const params = {};
    if (query.trim()) params.q = query.trim();
    if (urlType) params.type = urlType;
    if (maxPrice !== null) params.max_price = maxPrice;
    if (bedrooms) params.bedrooms = bedrooms;
    if (nearMe && userLocation) {
      params.lat = userLocation.lat;
      params.lng = userLocation.lng;
      params.radius_km = radius;
    }
    return params;
  }, [query, urlType, maxPrice, bedrooms, nearMe, userLocation, radius]);

  const firstLoadDone = useRef(false);
  useEffect(() => {
    const thisRequest = ++requestId.current;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchAllListings(apiParams);
        if (thisRequest !== requestId.current) return;
        const mapped = toMapListings(data.listings);
        setListings(mapped);

        const preferId = firstLoadDone.current ? null : focusId;
        firstLoadDone.current = true;
        setActiveId((current) => {
          if (current && mapped.some((p) => p.id === current)) return current;
          const preferred = preferId && mapped.find((p) => p.id === preferId);
          const firstMappable = mapped.find((p) => isValidCoordinates(p.lat, p.lng));
          return preferred?.id ?? firstMappable?.id ?? mapped[0]?.id ?? null;
        });

        if (apiParams.radius_km) {
          setGeoError(
            mapped.length === 0
              ? `No listings found within ${apiParams.radius_km} km of your location.`
              : null
          );
        }
      } catch (err) {
        if (thisRequest === requestId.current) {
          setError(err.message || "Could not load listings.");
        }
      } finally {
        if (thisRequest === requestId.current) setLoading(false);
      }
    }

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- focusId only matters on initial load
  }, [apiParams]);

  const filtered = listings ?? [];
  const selected = filtered.find((p) => p.id === activeId) || filtered[0] || null;

  const handleNearMe = () => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }
    setGeoLoading(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        setNearMe(true);
        setGeoLoading(false);
      },
      (err) => {
        setGeoLoading(false);
        setNearMe(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError("Location permission denied. Enable location access to search nearby.");
        } else {
          setGeoError("Could not determine your location.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const clearNearMe = () => {
    setNearMe(false);
    setUserLocation(null);
    setGeoError(null);
    setRadius(DEFAULT_RADIUS);
  };

  const resetFilters = () => {
    updateParams({ search: "", type: "" });
    setMaxPrice(null);
    setBedrooms("");
    if (nearMe) clearNearMe();
  };

  const listQuery = new URLSearchParams();
  if (query.trim()) listQuery.set("search", query.trim());
  if (urlType) listQuery.set("type", urlType);
  const listHref = `/listings${listQuery.toString() ? `?${listQuery.toString()}` : ""}`;

  return (
    <div
      className="re-page re-mapview"
      style={{ "--re-top-offset": `${topOffset}px` }}
    >
      {/* Map Toolbar */}
      <header className="re-mapview__topbar">
        <div className="re-mapview__dealtabs" role="tablist" aria-label="Deal type">
          {DEAL_TABS.map((t) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              aria-selected={urlType === t.value}
              className={`re-mapview__dealtab ${urlType === t.value ? "is-active" : ""}`}
              onClick={() => updateParams({ type: t.value })}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="re-mapview__cities">
          <button
            type="button"
            className={`re-mapview__citychip ${!query ? "is-active" : ""}`}
            onClick={() => updateParams({ search: "" })}
          >
            All Nigeria
          </button>
          {CITY_CHIPS.map((city) => (
            <button
              key={city}
              type="button"
              className={`re-mapview__citychip ${query.toLowerCase() === city.toLowerCase() ? "is-active" : ""}`}
              onClick={() => updateParams({ search: city })}
            >
              {city}
            </button>
          ))}
        </div>

        <div className="re-mapview__controls">
          <select
            className="re-mapview__pillselect"
            value={maxPrice === null ? "" : String(maxPrice)}
            onChange={(e) => setMaxPrice(e.target.value === "" ? null : Number(e.target.value))}
            aria-label="Max price"
          >
            {PRICE_CEILINGS.map((c) => (
              <option key={c.label} value={c.value === null ? "" : String(c.value)}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            className="re-mapview__pillselect"
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
            aria-label="Bedrooms"
          >
            <option value="">Any Beds</option>
            <option value="1">1 Bed</option>
            <option value="2">2 Beds</option>
            <option value="3">3 Beds</option>
            <option value="4">4 Beds</option>
            <option value="5">5 Beds</option>
          </select>

          <button
            className={`re-mapview__nearme-pill ${nearMe ? "is-active" : ""}`}
            type="button"
            onClick={nearMe ? clearNearMe : handleNearMe}
            disabled={geoLoading}
          >
            {geoLoading ? (
              <LoaderCircle size={15} className="re-mapview__spin" />
            ) : (
              <LocateFixed size={15} />
            )}
            <span>{nearMe ? "Near me · On" : "Near me"}</span>
          </button>

          {nearMe && (
            <select
              className="re-mapview__pillselect"
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              aria-label="Radius"
            >
              {RADIUS_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r} km
                </option>
              ))}
            </select>
          )}

          <Link to={listHref} className="fh-btn fh-btn--primary re-mapview__listbtn">
            <List size={16} />
            <span>Split List</span>
          </Link>
        </div>
      </header>

      {query && !CITY_CHIPS.some((c) => c.toLowerCase() === query.toLowerCase()) && (
        <div className="re-mapview__chiprow">
          <span className="re-mapview__chip">
            Showing results for &ldquo;{query}&rdquo;
            <button
              type="button"
              className="re-mapview__chip-clear"
              aria-label="Clear search"
              onClick={() => updateParams({ search: "" })}
            >
              <X size={14} />
            </button>
          </span>
        </div>
      )}

      {geoError && (
        <div className="re-mapview__banner re-mapview__banner--warn">
          <CircleAlert size={16} />
          <span>{geoError}</span>
          <button
            type="button"
            className="re-mapview__banner-close"
            aria-label="Dismiss"
            onClick={() => setGeoError(null)}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {error && (
        <div className="re-mapview__banner re-mapview__banner--error">
          <CircleAlert size={16} />
          <span>{error}</span>
          <button
            type="button"
            className="re-mapview__banner-close"
            aria-label="Dismiss"
            onClick={() => setError(null)}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="re-mapview__body">
        <div className="re-mapview__map">
          {loading && listings === null ? (
            <div className="re-mapview__loading">
              <LoaderCircle size={28} className="re-mapview__spin" />
              <p>Loading properties on map…</p>
            </div>
          ) : filtered.length > 0 ? (
            <PropertyMap
              properties={filtered}
              selectedId={selected?.id}
              onSelect={setActiveId}
              userLocation={userLocation}
              onViewDetails={(p) => navigate(`/property/${p.id}`)}
            />
          ) : (
            <div className="re-mapview__empty">
              <Search size={28} />
              <h3>No properties found</h3>
              <p>Try switching Buy / Rent or adjusting your search filters.</p>
              <button
                className="fh-btn fh-btn--primary"
                type="button"
                onClick={resetFilters}
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
