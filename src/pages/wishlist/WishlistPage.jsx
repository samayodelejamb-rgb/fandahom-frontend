import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { fetchAllListings } from "../../services/listingApi";
import { sortListings } from "../../utils/listingView";
import PropertyCard from "../../components/property/PropertyCard";
import "./WishlistPage.css";

function WishlistPage() {
  const { user, wishlist } = useAuth();
  const [wishlistListings, setWishlistListings] = useState([]);
  const [sortBy, setSortBy] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;

    async function load() {
      if (!wishlist || wishlist.length === 0) {
        setWishlistListings([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const data = await fetchAllListings();
        if (!cancelled) {
          setWishlistListings(data.listings.filter((l) => wishlist.includes(l.id)));
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user, wishlist]);

  const sortedListings = useMemo(
    () => sortListings(wishlistListings, sortBy),
    [wishlistListings, sortBy]
  );

  if (!user) {
    return <p className="fh-page-state">You need to log in to view your wishlist.</p>;
  }

  return (
    <div className="wishlist-page">
      <div className="wishlist-page__header">
        <Link to="/profile" className="wishlist-page__back">
          <ArrowLeft size={16} /> Back to Profile
        </Link>

        <div className="wishlist-page__top-row">
          <div className="wishlist-page__heading-row">
            <span className="wishlist-page__icon-badge">
              <Heart size={20} />
            </span>
            <div>
              <h1 className="wishlist-page__title">Saved Homes</h1>
              <p className="wishlist-page__subtitle">
                {sortedListings.length > 0
                  ? `${sortedListings.length} saved ${sortedListings.length === 1 ? "property" : "properties"}`
                  : "Properties you save will show up here"}
              </p>
            </div>
          </div>

          {sortedListings.length > 1 && (
            <select
              className="wishlist-page__sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort saved homes"
            >
              <option value="default">Sort: Saved Order</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          )}
        </div>
      </div>

      {error && <p className="fh-error-note">{error}</p>}

      {loading ? (
        <p className="wishlist-page__empty">Loading your saved homes...</p>
      ) : sortedListings.length === 0 ? (
        <div className="wishlist-page__empty-state">
          <Heart size={40} strokeWidth={1.2} />
          <p>No saved properties yet.</p>
          <Link to="/listings" className="wishlist-page__browse-btn">Browse Listings</Link>
        </div>
      ) : (
        <div className="wishlist-page__grid">
          {sortedListings.map((listing) => (
            <PropertyCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}

export default WishlistPage;
