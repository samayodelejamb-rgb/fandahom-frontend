import { useState } from "react";

/** Geolocation state and handlers for "Near me" radius searches. */
export function useNearMe(defaultRadius = 10) {
  const [nearMe, setNearMe] = useState(false);
  const [radius, setRadius] = useState(defaultRadius);
  const [userLocation, setUserLocation] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");

  const clearNearMe = () => {
    setNearMe(false);
    setUserLocation(null);
    setGeoError("");
    setRadius(defaultRadius);
  };

  const requestNearMe = ({ toggleOff = false } = {}) => {
    if (toggleOff && nearMe) {
      clearNearMe();
      return;
    }
    if (!navigator.geolocation) {
      setGeoError("Location access is not supported by your browser.");
      return;
    }
    setGeoLoading(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setNearMe(true);
        setGeoLoading(false);
      },
      (err) => {
        setGeoLoading(false);
        setNearMe(false);
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? "Location permission denied. Enable location access to search nearby."
            : "Could not determine your location."
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  return {
    nearMe,
    radius,
    setRadius,
    userLocation,
    geoLoading,
    geoError,
    setGeoError,
    requestNearMe,
    clearNearMe,
  };
}
