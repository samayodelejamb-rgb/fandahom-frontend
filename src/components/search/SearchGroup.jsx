import { useState, useEffect, useRef } from "react";
import { Search, MapPin, X } from "lucide-react";
import { suggestCities } from "../../utils/listingView";

/**
 * Search box with Nigerian city suggestions, clear button, and Buy/Rent selector.
 */
function SearchGroup({
  initialSearch,
  initialType,
  onSearch,
  variant = "header",
  applyOnTypeChange = false,
}) {
  const [value, setValue] = useState(initialSearch);
  const [type, setType] = useState(initialType);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const suggestions = open ? suggestCities(value) : [];

  const submit = (search, dealType) => {
    onSearch(search.trim(), dealType);
    setOpen(false);
  };

  return (
    <form
      className={`fh-search fh-search--${variant}`}
      ref={wrapRef}
      onSubmit={(e) => {
        e.preventDefault();
        submit(value, type);
      }}
    >
      <div className="fh-search__field">
        <input
          type="text"
          className="fh-search__input"
          placeholder="City, neighbourhood, or address..."
          autoComplete="off"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
          }}
          aria-label="Search city or area"
        />
        {value && (
          <button
            type="button"
            className="fh-search__clear"
            aria-label="Clear search"
            onClick={() => {
              setValue("");
              setOpen(false);
              submit("", type);
            }}
          >
            <X size={14} />
          </button>
        )}
        {suggestions.length > 0 && (
          <div className="fh-autocomplete" role="listbox" aria-label="Suggested cities">
            {suggestions.map((city) => (
              <button
                key={city}
                type="button"
                role="option"
                aria-selected={false}
                className="fh-autocomplete__item"
                onClick={() => {
                  setValue(city);
                  submit(city, type);
                }}
              >
                <MapPin size={14} /> {city}
              </button>
            ))}
          </div>
        )}
      </div>

      <select
        className="fh-search__select"
        value={type}
        onChange={(e) => {
          setType(e.target.value);
          if (applyOnTypeChange) submit(value, e.target.value);
        }}
        aria-label="Buy or rent"
      >
        <option value="">All</option>
        <option value="2">Buy</option>
        <option value="1">Rent</option>
        <option value="shortlet" disabled>
          Shortlet (soon)
        </option>
      </select>

      <button type="submit" className="fh-btn fh-btn--primary fh-search__button" aria-label="Search">
        <Search size={17} />
        {variant === "header" && <span className="fh-search__btn-label">Search</span>}
      </button>
    </form>
  );
}

export default SearchGroup;
