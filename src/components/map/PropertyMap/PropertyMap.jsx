import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  CircleMarker,
  ZoomControl,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { MapPin } from "lucide-react";

import {
  formatPriceCompact,
  isValidCoordinates,
  DEFAULT_MAP_CENTER,
} from "../../../utils/mapHelpers";

import PropertyCard from "./PropertyCard.jsx";
import PropertyBottomCard from "./PropertyBottomCard.jsx";
import "../../../styles/map-theme.css";
import "leaflet/dist/leaflet.css";
import "./PropertyMap.css";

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

function buildPinIcon(property, active) {
  const isRent = property.type === 1;
  const label = `${formatPriceCompact(property.price)}${isRent ? "/yr" : ""}`;
  return L.divIcon({
    className: "re-pm-marker",
    html: `<div class="re-pm-pin ${isRent ? "re-pm-pin--rent" : "re-pm-pin--sale"} ${
      active ? "re-pm-pin--active" : ""
    }">
      <span>${label}</span>
    </div>`,
    iconSize: [92, 34],
    iconAnchor: [46, 34],
  });
}

function FlyToSelected({ selected, single }) {
  const map = useMap();

  useEffect(() => {
    if (selected) {
      const lat = selected.lat ?? selected.latitude;
      const lng = selected.lng ?? selected.longitude;

      if (isValidCoordinates(lat, lng)) {
        map.flyTo(
          [Number(lat), Number(lng)],
          single ? 15 : Math.max(map.getZoom(), 13),
          { duration: 0.55 }
        );
      }
    }
  }, [selected, map, single]);

  return null;
}

function FlyToUserLocation({ location }) {
  const map = useMap();

  useEffect(() => {
    if (location) {
      map.flyTo([location.lat, location.lng], 13, { duration: 0.55 });
    }
  }, [location, map]);

  return null;
}

export default function PropertyMap({
  properties = [],
  selectedId,
  onSelect,
  userLocation = null,
  onViewDetails,
  singleProperty = null,
}) {
  const [deviceLocation, setDeviceLocation] = useState(null);
  const [layer, setLayer] = useState("street");

  useEffect(() => {
    if (userLocation) return undefined;
    if (typeof navigator === "undefined" || !navigator.geolocation) return undefined;

    let active = true;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (active) {
          setDeviceLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        }
      },
      () => {},
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );

    return () => {
      active = false;
    };
  }, [userLocation]);

  const currentLocation = userLocation ?? deviceLocation;
  const userLat = currentLocation?.lat ?? currentLocation?.latitude;
  const userLng = currentLocation?.lng ?? currentLocation?.longitude;
  const hasUserLocation = currentLocation != null && isValidCoordinates(userLat, userLng);
  const normalizedUserLocation = hasUserLocation
    ? { lat: Number(userLat), lng: Number(userLng) }
    : null;

  const isSingle = Boolean(singleProperty);
  const list = isSingle ? [singleProperty] : properties;

  const mappable = list.filter(
    (property) =>
      isValidCoordinates(property.lat, property.lng) ||
      isValidCoordinates(property.latitude, property.longitude)
  );

  const selected = isSingle
    ? singleProperty
    : mappable.find((property) => property.id === selectedId) || mappable[0] || null;

  const selectedCoords = selected
    ? [selected.lat ?? selected.latitude, selected.lng ?? selected.longitude]
    : null;
  const hasSelectedCoordinates =
    selectedCoords && isValidCoordinates(selectedCoords[0], selectedCoords[1]);
  const hasExplicitSelection = isSingle || selectedId != null;

  const center = hasExplicitSelection && hasSelectedCoordinates
    ? [Number(selectedCoords[0]), Number(selectedCoords[1])]
    : normalizedUserLocation
      ? [normalizedUserLocation.lat, normalizedUserLocation.lng]
      : hasSelectedCoordinates
        ? [Number(selectedCoords[0]), Number(selectedCoords[1])]
        : DEFAULT_MAP_CENTER;

  const showMap = isSingle ? mappable.length > 0 : true;
  const tile = MAP_LAYERS[layer];
  const hasSale = mappable.some((p) => p.type === 2);
  const hasRent = mappable.some((p) => p.type === 1);

  return (
    <div className="re-pm">
      {showMap && (
        <div className="re-pm__layers" role="group" aria-label="Map layer">
          <button
            type="button"
            className={layer === "street" ? "is-active" : ""}
            onClick={() => setLayer("street")}
          >
            Map
          </button>
          <button
            type="button"
            className={layer === "satellite" ? "is-active" : ""}
            onClick={() => setLayer("satellite")}
          >
            Satellite
          </button>
        </div>
      )}

      {showMap ? (
        <MapContainer
          center={center}
          zoom={isSingle ? 15 : 11}
          scrollWheelZoom
          zoomControl={false}
          className="re-leaflet re-pm__leaflet"
        >
          <TileLayer key={layer} attribution={tile.attribution} url={tile.url} maxZoom={tile.maxZoom} />
          <ZoomControl position="bottomright" />

          {normalizedUserLocation && (
            <CircleMarker
              center={[normalizedUserLocation.lat, normalizedUserLocation.lng]}
              radius={10}
              pathOptions={{ color: "#1e40af", fillColor: "#3b82f6", fillOpacity: 0.9 }}
            />
          )}

          {mappable.map((property) => {
            const lat = property.lat ?? property.latitude;
            const lng = property.lng ?? property.longitude;

            return (
              <Marker
                key={property.id}
                position={[Number(lat), Number(lng)]}
                icon={buildPinIcon(property, property.id === selected?.id)}
                zIndexOffset={property.id === selected?.id ? 1000 : 0}
                eventHandlers={{
                  click: () => !isSingle && onSelect?.(property.id),
                }}
              />
            );
          })}

          {selected && hasExplicitSelection && (
            <FlyToSelected selected={selected} single={isSingle} />
          )}

          {!hasExplicitSelection && normalizedUserLocation && (
            <FlyToUserLocation location={normalizedUserLocation} />
          )}
        </MapContainer>
      ) : (
        <div className="re-pm__no-map">
          <MapPin size={24} />
          <p>Location unavailable</p>
        </div>
      )}

      {!isSingle && mappable.length > 0 && (
        <div className="re-pm__legend">
          {hasSale && (
            <span><i className="is-sale" /> For Sale</span>
          )}
          {hasRent && (
            <span><i className="is-rent" /> For Rent</span>
          )}
          <span className="re-pm__legend-count">{mappable.length} on map</span>
        </div>
      )}

      {!isSingle && selected && (
        <aside className="re-pm__sidebar">
          <PropertyCard property={selected} onViewDetails={onViewDetails} />
        </aside>
      )}

      {!isSingle && selected && (
        <div className="re-pm__bottom">
          <PropertyBottomCard property={selected} onViewDetails={onViewDetails} />
        </div>
      )}

      {isSingle && selected && (
        <div className="re-pm__single-chip">
          <MapPin size={14} />
          <span>{selected.location}</span>
        </div>
      )}

      {!isSingle && mappable.length === 0 && (
        <div className="re-pm__no-map">
          <MapPin size={24} />
          <p>No listings with map coordinates are available.</p>
        </div>
      )}
    </div>
  );
}
