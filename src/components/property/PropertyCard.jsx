import { Link, useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { getCoverImage } from "../../utils/listingImages";
import { TYPE_LABELS, TAG_LABELS } from "../../utils/listingView";
import "./PropertyCard.css";

function PropertyCard({ listing }) {
  const { isAuthenticated, wishlist, toggleWishlist } = useAuth();
  const navigate = useNavigate();
  const isSaved = wishlist?.includes(listing.id);

  const handleHeartClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate("/login", { state: { pendingWishlistId: listing.id } });
      return;
    }
    toggleWishlist(listing.id);
  };

  const specs = [
    listing.bedrooms != null ? `${listing.bedrooms} bds` : null,
    listing.bathrooms != null ? `${listing.bathrooms} ba` : null,
    TYPE_LABELS[listing.type] || null,
  ].filter(Boolean);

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
          aria-label={isSaved ? "Remove from saved homes" : "Save home"}
        >
          <Heart
            size={16}
            fill={isSaved ? "#dc2626" : "rgba(15, 23, 42, 0.45)"}
            color="#fff"
            strokeWidth={2}
          />
        </button>
      </div>

      <div className="property-card__body">
        <p className="property-card__price">
          ₦{Number(listing.price).toLocaleString()}
          {listing.type === 1 && <span className="property-card__per"> /yr</span>}
        </p>
        {specs.length > 0 && <div className="property-card__specs">{specs.join("  |  ")}</div>}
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
