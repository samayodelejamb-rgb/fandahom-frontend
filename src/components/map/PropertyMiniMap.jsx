import { useState } from "react";
import { MapContainer, TileLayer, Marker, ZoomControl } from "react-leaflet";
import L from "leaflet";
import { MapPin } from "lucide-react";
import "leaflet/dist/leaflet.css";
import "../../styles/map-theme.css";
import { isValidCoordinates, coordinateOrNull } from "../../utils/mapHelpers";
import "./PropertyMiniMap.css";

const MINI_LAYERS = {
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

function miniMapIcon() {
  return L.divIcon({
    className: "re-minimap__marker",
    html: `<div class="re-minimap__pin"><svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="#16a34a"/></svg></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
}

export default function PropertyMiniMap({
  latitude,
  longitude,
  height = 260,
  className = "",
}) {
  const [layer, setLayer] = useState("street");
  const lat = coordinateOrNull(latitude);
  const lng = coordinateOrNull(longitude);

  if (!isValidCoordinates(lat, lng)) {
    return (
      <div
        className={`re-minimap re-minimap--fallback ${className}`}
        style={{ height }}
        role="status"
        aria-label="Location unavailable"
      >
        <MapPin size={22} />
        <span>Map coordinates not provided for this listing</span>
      </div>
    );
  }

  const tile = MINI_LAYERS[layer];

  return (
    <div
      className={`re-minimap ${className}`}
      style={{ height }}
      aria-label="Property location map"
    >
      <div className="re-minimap__layers" role="group" aria-label="Map layer">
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

      <MapContainer
        center={[lat, lng]}
        zoom={15}
        scrollWheelZoom={false}
        zoomControl={false}
        className="re-leaflet re-minimap__leaflet"
      >
        <TileLayer key={layer} attribution={tile.attribution} url={tile.url} maxZoom={tile.maxZoom} />
        <ZoomControl position="bottomright" />
        <Marker position={[lat, lng]} icon={miniMapIcon()} />
      </MapContainer>
    </div>
  );
}
