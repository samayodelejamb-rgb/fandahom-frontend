import { useEffect, useRef, useId } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

/** Full-screen modal gallery supporting photos, videos, and keyboard navigation. */
function MediaLightbox({ items, activeIndex, title, onSelect, onClose }) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const titleId = useId();
  const current = items[activeIndex] || items[0];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (!dialog.open) {
      dialog.showModal();
      closeBtnRef.current?.focus();
    }

    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const handlePointerDown = (e) => {
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        pressedOutside = isOutside(e);
      }
    };
    const handlePointerUp = (e) => {
      if (!("closedBy" in HTMLDialogElement.prototype) && pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") onSelect((activeIndex + 1) % items.length);
      else if (e.key === "ArrowLeft") onSelect((activeIndex - 1 + items.length) % items.length);
    };
    dialog.addEventListener("keydown", handleKeyDown);
    return () => dialog.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, items.length, onSelect]);

  return (
    <dialog
      ref={dialogRef}
      className="pd-lightbox"
      aria-labelledby={titleId}
      closedby="any"
      onClose={onClose}
    >
      <div className="pd-lightbox__bar">
        <h1 id={titleId} className="pd-lightbox__title">
          {title} <span>({activeIndex + 1} of {items.length})</span>
        </h1>
        <button
          ref={closeBtnRef}
          type="button"
          className="pd-lightbox__close"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close gallery"
          autoFocus
        >
          <X size={20} /> Close
        </button>
      </div>

      <div className="pd-lightbox__stage">
        {items.length > 1 && (
          <button
            type="button"
            className="pd-lightbox__nav pd-lightbox__nav--prev"
            onClick={() => onSelect((activeIndex - 1 + items.length) % items.length)}
            aria-label="Previous media"
          >
            <ChevronLeft size={24} />
          </button>
        )}

        <div className="pd-lightbox__media">
          {current.type === "video" ? (
            <video key={current.url} src={current.url} controls autoPlay playsInline />
          ) : (
            <img src={current.url} alt={`${title} (${activeIndex + 1} of ${items.length})`} />
          )}
        </div>

        {items.length > 1 && (
          <button
            type="button"
            className="pd-lightbox__nav pd-lightbox__nav--next"
            onClick={() => onSelect((activeIndex + 1) % items.length)}
            aria-label="Next media"
          >
            <ChevronRight size={24} />
          </button>
        )}
      </div>

      {items.length > 1 && (
        <div className="pd-lightbox__strip">
          {items.map((item, idx) => (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              className={`pd-lightbox__thumb ${idx === activeIndex ? "is-active" : ""}`}
              onClick={() => onSelect(idx)}
              aria-label={`View item ${idx + 1}`}
            >
              {item.type === "video" ? (
                <video src={item.url} muted preload="metadata" />
              ) : (
                <img src={item.url} alt="" />
              )}
            </button>
          ))}
        </div>
      )}
    </dialog>
  );
}

export default MediaLightbox;
