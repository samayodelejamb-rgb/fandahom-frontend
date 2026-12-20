import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, ZoomControl, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet.markercluster";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import { Maximize2, Search } from "lucide-react";
import { getCoverImage } from "../../utils/listingImages";
import { TYPE_LABELS } from "../../utils/listingView";
import {
  formatPrice,
  formatPriceCompact,
  isValidCoordinates,
  coordinateOrNull,
} from "../../utils/mapHelpers";
import "./ListingsMap.css";

const NIGERIA_CENTER = [9.082, 8.6753];

const MAP_LAYERS = {
  street: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri, Maxar, Earthstar Geographics",
    maxZoom: 19,
  },
};

function pinIcon(listing, active, hovered) {
  const isRent = listing.type === 1;
  const cls = [
    "fh-pin",
    isRent ? "fh-pin--rent" : "fh-pin--sale",
    active ? "fh-pin--selected" : "",
    hovered && !active ? "fh-pin--hovered" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const label = `${formatPriceCompact(listing.price)}${isRent ? "/yr" : ""}`;

  return L.divIcon({
    html: `<div class="${cls}">${label}</div>`,
    className: "fh-pin-wrap",
    iconSize: [74, 30],
    iconAnchor: [37, 15],
  });
}

function clusterIcon(cluster) {
  return L.divIcon({
    html: `<div class="fh-cluster">${cluster.getChildCount()}</div>`,
    className: "fh-cluster-wrap",
    iconSize: [40, 40],
  });
}

// Built with DOM calls so API text is never parsed as HTML.
function buildPopup(listing, onOpen) {
  const root = document.createElement("div");
  root.className = "fh-popup";

  const mediaWrap = document.createElement("div");
  mediaWrap.className = "fh-popup__media";

  const img = document.createElement("img");
  img.className = "fh-popup__img";
  img.src = getCoverImage(listing);
  img.alt = listing.title || "Property photo";

  const badge = document.createElement("span");
  badge.className = `fh-popup__badge ${listing.type === 1 ? "is-rent" : "is-sale"}`;
  badge.textContent = TYPE_LABELS[listing.type] || "Listing";

  mediaWrap.append(img, badge);

  const body = document.createElement("div");
  body.className = "fh-popup__body";

  const price = document.createElement("strong");
  price.textContent = formatPrice(listing.price) + (listing.type === 1 ? " /yr" : "");

  const specsText = [
    listing.bedrooms != null ? `${listing.bedrooms} bds` : null,
    listing.bathrooms != null ? `${listing.bathrooms} ba` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  const specs = document.createElement("div");
  specs.className = "fh-popup__specs";
  specs.textContent = specsText;

  const address = document.createElement("div");
  address.className = "fh-popup__address";
  address.textContent = listing.address || listing.title || "";

  const link = document.createElement("a");
  link.className = "fh-popup__link";
  link.href = `/property/${listing.id}`;
  link.textContent = "View property \u2192";
  link.addEventListener("click", (e) => {
    e.preventDefault();
    onOpen(listing.id);
  });

  body.append(price);
  if (specsText) body.append(specs);
  body.append(address, link);
  root.append(mediaWrap, body);
  return root;
}

function ResizeWatcher() {
  const map = useMap();

  useEffect(() => {
    const el = map.getContainer();
    let wasHidden = el.clientWidth === 0 || el.clientHeight === 0;

    const observer = new ResizeObserver(() => {
      const hidden = el.clientWidth === 0 || el.clientHeight === 0;
      map.invalidateSize();
      if (wasHidden && !hidden) map.fire("fh:refit");
      wasHidden = hidden;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [map]);

  return null;
}

function MoveTracker({ onMoved, mapRef }) {
  const map = useMap();
  const programmaticRef = useRef(false);

  useEffect(() => {
    mapRef.current = map;
    const onAutoStart = () => {
      programmaticRef.current = true;
    };
    const onAutoEnd = () => {
      programmaticRef.current = false;
    };
    map.on("fh:auto-move-start", onAutoStart);
    map.on("fh:auto-move-end", onAutoEnd);
    return () => {
      map.off("fh:auto-move-start", onAutoStart);
      map.off("fh:auto-move-end", onAutoEnd);
    };
  }, [map, mapRef]);

  useMapEvents({
    dragend() {
      if (!programmaticRef.current) onMoved(true);
    },
    zoomend() {
      if (!programmaticRef.current) onMoved(true);
    },
  });

  return null;
}

function PinLayer({ listings, selectedId, hoveredId, onSelect, onOpen, skipAutoFit }) {
  const map = useMap();
  const groupRef = useRef(null);
  const markersRef = useRef(new Map());
  const listingsRef = useRef(new Map());
  const selectedRef = useRef(selectedId);
  const hoveredRef = useRef(hoveredId);
  const onSelectRef = useRef(onSelect);
  const onOpenRef = useRef(onOpen);
  const skipAutoFitRef = useRef(skipAutoFit);

  useEffect(() => {
    selectedRef.current = selectedId;
    hoveredRef.current = hoveredId;
    onSelectRef.current = onSelect;
    onOpenRef.current = onOpen;
    skipAutoFitRef.current = skipAutoFit;
  });

  useEffect(() => {
    const group =
      typeof L.markerClusterGroup === "function"
        ? L.markerClusterGroup({
            maxClusterRadius: 56,
            showCoverageOnHover: false,
            iconCreateFunction: clusterIcon,
          })
        : L.layerGroup();

    const markers = new Map();
    const byId = new Map();

    for (const listing of listings) {
      const lat = coordinateOrNull(listing.latitude);
      const lng = coordinateOrNull(listing.longitude);
      if (!isValidCoordinates(lat, lng)) continue;

      const marker = L.marker([lat, lng], {
        icon: pinIcon(listing, listing.id === selectedRef.current, listing.id === hoveredRef.current),
        riseOnHover: true,
      });
      marker.bindPopup(() => buildPopup(listing, (id) => onOpenRef.current(id)), {
        minWidth: 240,
        maxWidth: 250,
        className: "fh-popup-wrap",
      });
      marker.on("click", () => onSelectRef.current(listing.id));

      markers.set(listing.id, marker);
      byId.set(listing.id, listing);
      group.addLayer(marker);
    }

    group.addTo(map);
    groupRef.current = group;
    markersRef.current = markers;
    listingsRef.current = byId;

    const fit = (force = false) => {
      if (!force && skipAutoFitRef.current) return;
      const size = map.getSize();
      if (!size.x || !size.y || markers.size === 0) return;
      const points = [...markers.values()].map((m) => m.getLatLng());
      map.fire("fh:auto-move-start");
      map.fitBounds(L.latLngBounds(points).pad(0.15), { maxZoom: 14, animate: false });
      map.fire("fh:auto-move-end");
    };

    fit(false);
    const handleRefit = () => fit(true);
    map.on("fh:refit", handleRefit);

    return () => {
      map.off("fh:refit", handleRefit);
      map.removeLayer(group);
      groupRef.current = null;
      markersRef.current = new Map();
      listingsRef.current = new Map();
    };
  }, [listings, map]);

  useEffect(() => {
    markersRef.current.forEach((marker, id) => {
      const item = listingsRef.current.get(id);
      if (!item) return;
      marker.setIcon(pinIcon(item, id === selectedId, id === hoveredId));
      marker.setZIndexOffset(id === selectedId ? 1000 : id === hoveredId ? 500 : 0);
    });
  }, [selectedId, hoveredId]);

  useEffect(() => {
    const marker = markersRef.current.get(selectedId);
    if (!marker) return;

    const show = () => {
      map.fire("fh:auto-move-start");
      map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), 14), { duration: 0.45 });
      setTimeout(() => map.fire("fh:auto-move-end"), 500);
      marker.openPopup();
    };
    const group = groupRef.current;
    if (group && typeof group.zoomToShowLayer === "function") {
      group.zoomToShowLayer(marker, show);
    } else {
      show();
    }
  }, [selectedId, map]);

  return null;
}

function ListingsMap({
  listings,
  allListingsCount,
  selectedId,
  hoveredId,
  onSelect,
  onOpen,
  onSearchArea,
  areaActive,
}) {
  const [layer, setLayer] = useState("street");
  const [dirtyBounds, setDirtyBounds] = useState(false);
  const mapRef = useRef(null);
  const tile = MAP_LAYERS[layer];

  const mappable = listings.filter((l) =>
    isValidCoordinates(coordinateOrNull(l.latitude), coordinateOrNull(l.longitude))
  );
  const hasSale = mappable.some((l) => l.type === 2);
  const hasRent = mappable.some((l) => l.type === 1);

  const handleSearchThisArea = () => {
    const map = mapRef.current;
    if (!map || !onSearchArea) return;
    const b = map.getBounds();
    setDirtyBounds(false);
    onSearchArea({
      north: b.getNorth(),
      south: b.getSouth(),
      east: b.getEast(),
      west: b.getWest(),
    });
  };

  const handleFitAll = () => {
    setDirtyBounds(false);
    if (areaActive && onSearchArea) {
      onSearchArea(null);
    }
    mapRef.current?.fire("fh:refit");
  };

  return (
    <div className="fh-map-box">
      {dirtyBounds && onSearchArea && (
        <button
          type="button"
          className="fh-map-area-btn"
          onClick={handleSearchThisArea}
        >
          <Search size={14} /> Search this area
        </button>
      )}

      <div className="fh-map-controls">
        {mappable.length > 0 && (
          <button
            type="button"
            className="fh-map-fit-btn"
            onClick={handleFitAll}
            title="Fit all pins in view"
          >
            <Maximize2 size={13} /> Fit all
          </button>
        )}

        <div className="fh-map-layers" role="group" aria-label="Map layer">
          <button
            type="button"
            className={`fh-map-layers__btn ${layer === "street" ? "fh-map-layers__btn--active" : ""}`}
            onClick={() => setLayer("street")}
          >
            Map
          </button>
          <button
            type="button"
            className={`fh-map-layers__btn ${layer === "satellite" ? "fh-map-layers__btn--active" : ""}`}
            onClick={() => setLayer("satellite")}
          >
            Satellite
          </button>
        </div>
      </div>

      <MapContainer center={NIGERIA_CENTER} zoom={6} minZoom={5} className="fh-map" scrollWheelZoom zoomControl={false}>
        <TileLayer key={layer} attribution={tile.attribution} url={tile.url} maxZoom={tile.maxZoom} />
        <ZoomControl position="bottomright" />
        <ResizeWatcher />
        <MoveTracker onMoved={setDirtyBounds} mapRef={mapRef} />
        <PinLayer
          listings={listings}
          selectedId={selectedId}
          hoveredId={hoveredId}
          onSelect={onSelect}
          onOpen={onOpen}
          skipAutoFit={areaActive}
        />
      </MapContainer>

      {mappable.length > 0 && (
        <div className="fh-map-legend">
          {hasSale && (
            <span className="fh-map-legend__item">
              <i className="is-sale" /> For Sale
            </span>
          )}
          {hasRent && (
            <span className="fh-map-legend__item">
              <i className="is-rent" /> For Rent
            </span>
          )}
          {typeof allListingsCount === "number" && allListingsCount > mappable.length && (
            <span className="fh-map-legend__count">
              {mappable.length} of {allListingsCount} mapped
            </span>
          )}
        </div>
      )}

      {listings.length > 0 && mappable.length === 0 && (
        <div className="fh-map__note">None of these listings has a map location yet.</div>
      )}
    </div>
  );
}

export default ListingsMap;
