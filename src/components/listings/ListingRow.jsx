import { Link } from "react-router-dom";
import { Heart, ArrowUpRight } from "lucide-react";
import { useWishlistAction } from "../../hooks/useWishlistAction";
import { getCoverImage } from "../../utils/listingImages";
import { formatPrice } from "../../utils/mapHelpers";
import {
  TYPE_LABELS,
  TAG_LABELS,
  formatListingSpecs,
  refCode,
  timeAgo,
} from "../../utils/listingView";
import "../../styles/fh-theme.css";
import "./ListingRow.css";

function ListingRow({ listing, selected, hovered, onActivate, onHover }) {
  const { isSaved, toggleSave } = useWishlistAction();
  const saved = isSaved(listing.id);

  const handleHeartClick = (e) => {
    e.stopPropagation();
    toggleSave(listing.id);
  };

  const specs = formatListingSpecs(listing);
  const listed = timeAgo(listing.created_at);

  return (
    <article
      id={`fh-card-${listing.id}`}
      className={`fh-card ${selected ? "fh-card--selected" : ""} ${hovered ? "fh-card--hovered" : ""}`}
      onClick={() => onActivate(listing)}
      onMouseEnter={() => onHover?.(listing.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="fh-card__media">
        <img src={getCoverImage(listing)} alt={listing.title} loading="lazy" />

        <div className="fh-card__badges">
          <span className={`fh-badge fh-badge--deal-${listing.type || 0}`}>
            {TYPE_LABELS[listing.type] || "Listing"}
          </span>
          {listing.tag && TAG_LABELS[listing.tag] && (
            <span className={`fh-badge fh-badge--${listing.tag}`}>
              {TAG_LABELS[listing.tag]}
              {listing.tag === 3 ? " ✓" : ""}
            </span>
          )}
        </div>

        {listing.swimming_pool && (
          <span className="fh-card__pool-pill">Swimming Pool</span>
        )}

        <button
          type="button"
          className="fh-card__heart"
          onClick={handleHeartClick}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
        >
          <Heart
            size={17}
            fill={saved ? "#dc2626" : "rgba(15, 23, 42, 0.45)"}
            color="#fff"
            strokeWidth={2}
          />
        </button>
      </div>

      <div className="fh-card__body">
        <div className="fh-card__price-row">
          <div className="fh-card__price fh-tabular">
            {formatPrice(listing.price)}
            {listing.type === 1 && <span className="fh-card__per"> /yr</span>}
          </div>
          <Link
            to={`/property/${listing.id}`}
            className="fh-card__open"
            onClick={(e) => e.stopPropagation()}
            aria-label={`View details for ${listing.title}`}
          >
            Details <ArrowUpRight size={14} />
          </Link>
        </div>

        {specs && <div className="fh-card__specs">{specs}</div>}

        <h3 className="fh-card__title">{listing.title}</h3>
        <div className="fh-card__address">{listing.address}</div>

        <div className="fh-card__meta">
          <span>Ref: {refCode(listing.id)}</span>
          {listed && <span>&middot; Listed {listed}</span>}
        </div>
      </div>
    </article>
  );
}

export default ListingRow;
