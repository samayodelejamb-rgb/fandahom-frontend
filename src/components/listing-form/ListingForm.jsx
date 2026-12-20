import { useEffect, useRef, useState } from "react";
import LocationPicker from "../map/LocationPicker";
import { searchAddresses, reverseGeocode } from "../../utils/geocode";
import "./ListingForm.css";

const LISTING_TYPES = [
  { value: 1, label: "Rent" },
  { value: 2, label: "Sale" },
];

const LISTING_TAGS = [
  { value: "", label: "None" },
  { value: 1, label: "New" },
  { value: 2, label: "Hot" },
  { value: 3, label: "Featured" },
];

const BLANK_FORM = {
  title: "",
  price: "",
  address: "",
  type: "",
  description: "",
  tag: "",
  bedrooms: "",
  bathrooms: "",
  swimmingPool: false,
  latitude: null,
  longitude: null,
};

/**
 * Converts this form's values into the payload shape the API expects
 * for POST /listing/ or PATCH /listing/<id>/.
 */
function formValuesToPayload(form) {
  return {
    title: form.title.trim(),
    price: Number(form.price),
    address: form.address.trim(),
    type: Number(form.type),
    description: form.description.trim() || undefined,
    tag: form.tag ? Number(form.tag) : undefined,
    bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
    bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
    swimming_pool: form.swimmingPool,
    // Optional, per the API doc. Left out entirely when no pin was placed.
    latitude: form.latitude ?? undefined,
    longitude: form.longitude ?? undefined,
  };
}

function ListingForm({
  initialValues,
  onSubmit,
  submitLabel = "Publish Listing",
  submittingLabel = "Saving...",
  successMessage = "Saved! Redirecting...",
  noteText,
}) {
  const [form, setForm] = useState(initialValues || BLANK_FORM);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [mapMessage, setMapMessage] = useState("");
  const [mapTarget, setMapTarget] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [pinPlace, setPinPlace] = useState("");

  // Timers/requests that must be cancelled when newer ones start or the form closes.
  const typingTimer = useRef(null);
  const searchAbort = useRef(null);
  const reverseTimer = useRef(null);
  const reverseAbort = useRef(null);

  useEffect(
    () => () => {
      clearTimeout(typingTimer.current);
      clearTimeout(reverseTimer.current);
      searchAbort.current?.abort();
      reverseAbort.current?.abort();
    },
    [],
  );

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Searches OpenStreetMap and shows every match so the user can pick the right one.
  const runSearch = async (query) => {
    searchAbort.current?.abort();
    const controller = new AbortController();
    searchAbort.current = controller;

    setSearching(true);
    setMapMessage("");
    try {
      const hits = await searchAddresses(query, { signal: controller.signal });
      if (controller.signal.aborted) return;
      setSuggestions(hits);
      if (hits.length === 0) {
        setMapMessage(
          "No matching places found. Try the area and city (for example \"Lekki Phase 1, Lagos\"), or click the map to place the pin yourself.",
        );
      } else if (hits[0].approximate) {
        setMapMessage(
          "That exact street wasn't found, so these are nearby areas. Pick one, then drag the pin onto the property.",
        );
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      setSuggestions([]);
      setMapMessage("Address search isn't available right now. Click the map to place the pin yourself.");
    } finally {
      if (searchAbort.current === controller) setSearching(false);
    }
  };

  // Suggestions appear while typing (after a short pause).
  const handleAddressChange = (value) => {
    handleChange("address", value);
    clearTimeout(typingTimer.current);
    if (value.trim().length < 3) {
      searchAbort.current?.abort();
      setSuggestions([]);
      setSearching(false);
      return;
    }
    typingTimer.current = setTimeout(() => runSearch(value), 600);
  };

  const handleFindOnMap = () => {
    const query = form.address.trim();
    if (!query) {
      setMapMessage("Type the address first, then click Find on map.");
      return;
    }
    clearTimeout(typingTimer.current);
    runSearch(query);
  };

  // The user picked one of the matches: move the map and pin there.
  const handleChooseSuggestion = (hit) => {
    setSuggestions([]);
    setForm((prev) => ({
      ...prev,
      latitude: hit.latitude,
      longitude: hit.longitude,
    }));
    setMapTarget((prev) => ({
      latitude: hit.latitude,
      longitude: hit.longitude,
      bounds: hit.bounds,
      id: (prev?.id ?? 0) + 1,
    }));
    setPinPlace(hit.label);
    setMapMessage("Pin placed. Switch to Satellite and drag it onto the exact property.");
  };

  // Whenever the pin moves, look up what is actually there so the user can check it.
  const handlePinMoved = ({ latitude, longitude }) => {
    setMapMessage("");
    setSuggestions([]);
    setForm((prev) => ({ ...prev, latitude, longitude }));

    clearTimeout(reverseTimer.current);
    reverseAbort.current?.abort();
    reverseTimer.current = setTimeout(async () => {
      const controller = new AbortController();
      reverseAbort.current = controller;
      try {
        const place = await reverseGeocode(latitude, longitude, { signal: controller.signal });
        if (!controller.signal.aborted) setPinPlace(place || "");
      } catch {
        if (!controller.signal.aborted) setPinPlace("");
      }
    }, 700);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!form.title.trim() || !form.price || !form.address.trim() || !form.type) {
      setError("Title, price, address, and type are required.");
      return;
    }
    if (Number(form.price) < 0) {
      setError("Price cannot be negative.");
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formValuesToPayload(form));
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="listing-form__card">
      <form onSubmit={handleSubmit} className="listing-form__form">
        <div className="listing-form__field">
          <label>Title <span className="required">*</span></label>
          <input
            type="text"
            maxLength={255}
            value={form.title}
            onChange={(e) => handleChange("title", e.target.value)}
            className="listing-form__input"
            placeholder="e.g. 3 Bedroom Flat in Lekki Phase 1"
          />
        </div>

        <div className="listing-form__row">
          <div className="listing-form__field">
            <label>Price (₦) <span className="required">*</span></label>
            <input
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => handleChange("price", e.target.value)}
              className="listing-form__input"
              placeholder="4500000"
            />
          </div>

          <div className="listing-form__field">
            <label>Listing Type <span className="required">*</span></label>
            <select
              value={form.type}
              onChange={(e) => handleChange("type", e.target.value)}
              className="listing-form__select"
            >
              <option value="">Select type</option>
              {LISTING_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="listing-form__field">
          <label>Address <span className="required">*</span></label>
          <div className="listing-form__address-wrap">
            <div className="listing-form__address-row">
              <input
                type="text"
                value={form.address}
                onChange={(e) => handleAddressChange(e.target.value)}
                className="listing-form__input"
                placeholder="14 Admiralty Way, Lekki Phase 1, Lagos"
                autoComplete="off"
              />
              <button
                type="button"
                onClick={handleFindOnMap}
                disabled={searching}
                className="listing-form__find-btn"
              >
                {searching ? "Searching..." : "Find on map"}
              </button>
            </div>

            {suggestions.length > 0 && (
              <ul className="listing-form__suggestions" role="listbox" aria-label="Matching places">
                {suggestions.map((hit) => (
                  <li key={hit.id} role="option">
                    <button
                      type="button"
                      className="listing-form__suggestion"
                      onClick={() => handleChooseSuggestion(hit)}
                    >
                      <strong>{hit.name}</strong>
                      <span>{hit.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="listing-form__field">
          <label>Pin the location on the map</label>
          <LocationPicker
            initialLatitude={initialValues?.latitude ?? null}
            initialLongitude={initialValues?.longitude ?? null}
            onLocationSelect={handlePinMoved}
            target={mapTarget}
            height={280}
          />
          {mapMessage && (
            <p className="listing-form__map-message" aria-live="polite">{mapMessage}</p>
          )}
          {pinPlace && form.latitude != null && (
            <p className="listing-form__pin-place">
              <span>Pin is near: {pinPlace}</span>
              <button
                type="button"
                className="listing-form__link-btn"
                onClick={() => handleChange("address", pinPlace)}
              >
                Use as address
              </button>
            </p>
          )}
          <p className="listing-form__note">
            Optional, but listings with a pin show up on the map and in &quot;Near me&quot; searches.
          </p>
        </div>

        <div className="listing-form__field">
          <label>Description</label>
          <textarea
            value={form.description}
            onChange={(e) => handleChange("description", e.target.value)}
            className="listing-form__textarea"
            placeholder="Newly renovated, en-suite bathrooms, 24/7 power..."
          />
        </div>

        <div className="listing-form__row">
          <div className="listing-form__field">
            <label>Bedrooms</label>
            <input
              type="number"
              min="0"
              value={form.bedrooms}
              onChange={(e) => handleChange("bedrooms", e.target.value)}
              className="listing-form__input"
            />
          </div>

          <div className="listing-form__field">
            <label>Bathrooms</label>
            <input
              type="number"
              min="0"
              value={form.bathrooms}
              onChange={(e) => handleChange("bathrooms", e.target.value)}
              className="listing-form__input"
            />
          </div>
        </div>

        <div className="listing-form__field">
          <label>Tag</label>
          <select
            value={form.tag}
            onChange={(e) => handleChange("tag", e.target.value)}
            className="listing-form__select"
          >
            {LISTING_TAGS.map((t) => (
              <option key={t.label} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <label className="listing-form__checkbox-row">
          <input
            type="checkbox"
            checked={form.swimmingPool}
            onChange={(e) => handleChange("swimmingPool", e.target.checked)}
          />
          Has a swimming pool
        </label>

        {error && <p className="listing-form__error">{error}</p>}
        {success && <p className="listing-form__success">{successMessage}</p>}

        <button type="submit" disabled={loading} className="listing-form__submit-btn">
          {loading ? submittingLabel : submitLabel}
        </button>

        {noteText && <p className="listing-form__note">{noteText}</p>}
      </form>
    </div>
  );
}

export default ListingForm;
