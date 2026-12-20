import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { MapPin, LocateFixed } from "lucide-react";
import "leaflet/dist/leaflet.css";
import "../../styles/map-theme.css";
import {
  isValidCoordinates,
  coordinateOrNull,
  DEFAULT_MAP_CENTER,
} from "../../utils/mapHelpers";
import { roundCoord } from "../../utils/geocode";
import "./LocationPicker.css";

const DEFAULT_CENTER = DEFAULT_MAP_CENTER;
const DEFAULT_ZOOM = 12;
const PLACED_ZOOM = 18;

// Street map for orientation, satellite for placing the pin on the exact building.
const LAYERS = {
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

function pickerIcon() {
  return L.divIcon({
    className: "re-loc-picker__marker",
    html: `<div class="re-loc-picker__pin"><svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="#16a34a"/></svg></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
}

// Created once so the pin isn't rebuilt (and interrupted mid-drag) on re-render.
const PIN_ICON = pickerIcon();

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      const point = e.latlng.wrap();
      onPick({ latitude: roundCoord(point.lat), longitude: roundCoord(point.lng) });
    },
  });
  return null;
}

// Moves the map when the parent sends a new target (e.g. after choosing a search result).
function FlyToTarget({ target }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    if (target.bounds) {
      map.fitBounds(target.bounds, { maxZoom: PLACED_ZOOM, animate: false, padding: [20, 20] });
    } else {
      map.setView([target.latitude, target.longitude], target.zoom || PLACED_ZOOM, {
        animate: false,
      });
    }
  }, [target, map]);
  return null;
}

export default function LocationPicker({
  initialLatitude,
  initialLongitude,
  onLocationSelect,
  target = null,
  height = 320,
  className = "",
}) {
  // The API may send coordinates as text ("6.5244"), so always convert to numbers.
  const initLat = coordinateOrNull(initialLatitude);
  const initLng = coordinateOrNull(initialLongitude);
  const hasInitial = isValidCoordinates(initLat, initLng);
  const center = hasInitial ? [initLat, initLng] : DEFAULT_CENTER;

  const [picked, setPicked] = useState(
    hasInitial ? { latitude: initLat, longitude: initLng } : null,
  );
  const [geoStatus, setGeoStatus] = useState("");
  const [accuracy, setAccuracy] = useState(null); // metres, from the device's GPS
  const [flyTarget, setFlyTarget] = useState(null);
  const [layer, setLayer] = useState("street");

  // The parent chose a search result: show the pin there and move the map.
  const [handledTargetId, setHandledTargetId] = useState(null);
  if (target && target.id !== handledTargetId) {
    setHandledTargetId(target.id);
    setPicked({ latitude: target.latitude, longitude: target.longitude });
    setAccuracy(null);
    setFlyTarget(target);
  }

  const handlePick = (coords) => {
    setPicked(coords);
    setAccuracy(null);
    onLocationSelect?.(coords);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus("Your browser can't share its location.");
      return;
    }
    setGeoStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          latitude: roundCoord(pos.coords.latitude),
          longitude: roundCoord(pos.coords.longitude),
        };
        handlePick(coords);
        setAccuracy(Math.round(pos.coords.accuracy));
        setFlyTarget({ ...coords, id: Date.now() });
        setGeoStatus("");
      },
      () => setGeoStatus("Couldn't get your location. Allow location access, or click the map."),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };

  const layerCfg = LAYERS[layer];

  let hint;
  if (geoStatus === "locating") hint = "Finding your location...";
  else if (geoStatus) hint = geoStatus;
  else if (picked && accuracy !== null && accuracy > 100)
    hint = `Location is only accurate to about ${accuracy} m. Drag the pin onto the property.`;
  else if (picked)
    hint = `Pin set: ${picked.latitude.toFixed(5)}, ${picked.longitude.toFixed(5)}. Drag it to adjust.`;
  else hint = "Click the map to place the pin";

  return (
    <div
      className={`re-loc-picker ${className}`}
      style={{ height }}
      role="group"
      aria-label="Location picker. Click the map or drag the pin to set the location"
    >
      <MapContainer
        center={center}
        zoom={hasInitial ? 16 : DEFAULT_ZOOM}
        maxZoom={19}
        scrollWheelZoom
        className="re-leaflet re-loc-picker__map"
      >
        <TileLayer
          key={layer}
          attribution={layerCfg.attribution}
          url={layerCfg.url}
          maxZoom={layerCfg.maxZoom}
        />
        <ClickHandler onPick={handlePick} />
        <FlyToTarget target={flyTarget} />
        {picked && accuracy !== null && (
          <Circle
            center={[picked.latitude, picked.longitude]}
            radius={accuracy}
            pathOptions={{ color: "#16a34a", weight: 1, fillOpacity: 0.12 }}
          />
        )}
        {picked && (
          <Marker
            position={[picked.latitude, picked.longitude]}
            icon={PIN_ICON}
            draggable
            eventHandlers={{
              dragend(e) {
                const p = e.target.getLatLng().wrap();
                handlePick({ latitude: roundCoord(p.lat), longitude: roundCoord(p.lng) });
              },
            }}
          />
        )}
      </MapContainer>

      <div className="re-loc-picker__tools">
        <div className="re-loc-picker__layers" role="group" aria-label="Map type">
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

        <button
          type="button"
          className="re-loc-picker__locate"
          onClick={handleUseMyLocation}
          disabled={geoStatus === "locating"}
        >
          <LocateFixed size={14} />
          <span>My location</span>
        </button>
      </div>

      <div className="re-loc-picker__hint" aria-live="polite">
        <MapPin size={14} />
        <span>{hint}</span>
      </div>
    </div>
  );
}
