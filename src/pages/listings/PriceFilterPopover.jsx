import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatPriceLabel } from "./listingsFilterChips";

const PRICE_PRESETS = [
  { label: "Any Price", min: "", max: "" },
  { label: "Under ₦5M", min: "", max: "5000000" },
  { label: "₦5M – ₦25M", min: "5000000", max: "25000000" },
  { label: "₦25M – ₦100M", min: "25000000", max: "100000000" },
  { label: "₦100M+", min: "100000000", max: "" },
];

/** Filter-bar dropdown with quick presets and custom min/max price inputs. */
function PriceFilterPopover({ minPrice, maxPrice, open, onToggle, onApply, onClose }) {
  const [draftMin, setDraftMin] = useState(minPrice);
  const [draftMax, setDraftMax] = useState(maxPrice);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) onClose();
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  const hasPrice = Boolean(minPrice || maxPrice);

  return (
    <div className="fh-popover-wrap" ref={popoverRef}>
      <button
        type="button"
        className={`fh-pill ${hasPrice || open ? "fh-pill--active" : ""}`}
        aria-expanded={open}
        onClick={() => {
          if (!open) {
            setDraftMin(minPrice);
            setDraftMax(maxPrice);
          }
          onToggle();
        }}
      >
        {formatPriceLabel(minPrice, maxPrice)}
        <ChevronDown size={14} />
      </button>

      {open && (
        <div className="fh-price-popover" role="dialog" aria-label="Price range filter">
          <div className="fh-price-popover__presets">
            {PRICE_PRESETS.map((preset) => {
              const active = minPrice === preset.min && maxPrice === preset.max;
              return (
                <button
                  key={preset.label}
                  type="button"
                  className={`fh-preset-btn ${active ? "fh-preset-btn--active" : ""}`}
                  onClick={() => {
                    onApply({ minPrice: preset.min, maxPrice: preset.max });
                    onClose();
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
              onApply({ minPrice: draftMin.trim(), maxPrice: draftMax.trim() });
              onClose();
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
                  onApply({ minPrice: "", maxPrice: "" });
                  onClose();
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
  );
}

export default PriceFilterPopover;
