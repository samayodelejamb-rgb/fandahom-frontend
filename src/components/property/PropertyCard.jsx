import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useWishlistAction } from "../../hooks/useWishlistAction";
import { getCoverImage } from "../../utils/listingImages";
import { formatPrice } from "../../utils/mapHelpers";
import { TYPE_LABELS, TAG_LABELS, formatListingSpecs } from "../../utils/listingView";
import "./PropertyCard.css";

function PropertyCard({ listing }) {
  const { isSaved, toggleSave } = useWishlistAction();
  const saved = isSaved(listing.id);

  const handleHeartClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave(listing.id);
  };

  const specs = formatListingSpecs(listing);

  return (
    <article className="property-card">
      <div className="property-card__image-wrapper">
        <img
          src={getCoverImage(listing)}
          alt={listing.title}
          className="property-card__image"
          loading="lazy"
        />

        <div className="property-card__badges">
          <span className="property-card__tag">{TYPE_LABELS[listing.type] || "Listing"}</span>
          {listing.tag && TAG_LABELS[listing.tag] && (
            <span className={`property-card__tag property-card__tag--t${listing.tag}`}>
              {TAG_LABELS[listing.tag]}
            </span>
          )}
        </div>

        <button
          type="button"
          className="property-card__heart"
          onClick={handleHeartClick}
          aria-label={saved ? "Remove from saved homes" : "Save home"}
        >
          <Heart
            size={16}
            fill={saved ? "#dc2626" : "rgba(15, 23, 42, 0.45)"}
            color="#fff"
            strokeWidth={2}
          />
        </button>
      </div>

      <div className="property-card__body">
        <p className="property-card__price">
          {formatPrice(listing.price)}
          {listing.type === 1 && <span className="property-card__per"> /yr</span>}
        </p>
        {specs && <div className="property-card__specs">{specs}</div>}
        <h4 className="property-card__title">
          <Link to={`/property/${listing.id}`} className="property-card__link">
            {listing.title}
          </Link>
        </h4>
        <p className="property-card__address">{listing.address}</p>
        {listing.swimming_pool && (
          <div className="property-card__chips">
            <span className="property-card__chip">Swimming Pool</span>
          </div>
        )}
      </div>
    </article>
  );
}

export default PropertyCard;
