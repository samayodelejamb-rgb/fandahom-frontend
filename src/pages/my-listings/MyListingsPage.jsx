import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Plus, Trash2, Pencil, ImagePlus, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { fetchAllMyListings, deleteListing } from "../../services/listingApi";
import { getCoverImage } from "../../utils/listingImages";
import "./MyListingsPage.css";

const TYPE_LABELS = { 1: "Rent", 2: "Sale" };
const STATUS_LABELS = { 1: "Draft", 2: "Published", 3: "Unpublished" };
const PAGE_SIZE = 10;

function MyListingsPage() {
  const [allListings, setAllListings] = useState([]);
  const [serverTotal, setServerTotal] = useState(0);
  const location = useLocation();
  const justCreatedId = location.state?.justCreatedId;
  const requestedTab = location.state?.tab;
  const [tab, setTab] = useState(
    ["published", "drafts", "unpublished"].includes(requestedTab) ? requestedTab : "published"
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchAllMyListings();
        if (!cancelled) {
          setAllListings(data.listings);
          setServerTotal(data.meta?.total ?? data.listings.length);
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
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this listing? This can't be undone.")) return;
    try {
      await deleteListing(id);
      setAllListings((prev) => prev.filter((l) => l.id !== id));
      setServerTotal((prev) => prev - 1);
    } catch (err) {
      setError(err.message);
    }
  };

  const publishedListings = allListings.filter((l) => l.status === 2);
  const draftListings = allListings.filter((l) => l.status === 1);
  const unpublishedListings = allListings.filter((l) => l.status === 3);
  const tabListings = {
    published: publishedListings,
    drafts: draftListings,
    unpublished: unpublishedListings,
  }[tab];

  const tabs = [
    { key: "published", label: "Published", count: publishedListings.length },
    { key: "drafts", label: "Drafts", count: draftListings.length },
    ...(unpublishedListings.length > 0 || tab === "unpublished"
      ? [{ key: "unpublished", label: "Unpublished", count: unpublishedListings.length }]
      : []),
  ];

  const totalPages = Math.max(1, Math.ceil(tabListings.length / PAGE_SIZE));
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageListings = tabListings.slice(pageStart, pageStart + PAGE_SIZE);

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    setCurrentPage(1);
  };

  const goToPage = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="my-listings-page">
      <div className="my-listings-page__header">
        <div>
          <h1 className="my-listings-page__title">My Listings</h1>
          <p className="my-listings-page__subtitle">
            Manage your published properties, drafts, photos, and availability.
          </p>
        </div>
        <Link to="/create-listing" className="my-listings-page__add-btn">
          <Plus size={16} /> Add Listing
        </Link>
      </div>

      {!loading && allListings.length > 0 && (
        <div className="my-listings-page__stats">
          <div className="my-listings-page__stat-card">
            <span>Published</span>
            <strong>{publishedListings.length}</strong>
          </div>
          <div className="my-listings-page__stat-card">
            <span>Drafts</span>
            <strong>{draftListings.length}</strong>
          </div>
          <div className="my-listings-page__stat-card">
            <span>Unpublished</span>
            <strong>{unpublishedListings.length}</strong>
          </div>
        </div>
      )}

      {error && <p className="fh-error-note">{error}</p>}

      {!loading && (
        <div className="my-listings-page__tabs" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`my-listings-page__tab ${tab === t.key ? "my-listings-page__tab--active" : ""}`}
              onClick={() => handleTabChange(t.key)}
            >
              {t.label}
              <span className="my-listings-page__tab-count">{t.count}</span>
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p className="fh-muted-note">Loading your listings...</p>
      ) : pageListings.length === 0 ? (
        <div className="my-listings-page__empty">
          {allListings.length === 0 ? (
            <>
              <p>You haven&apos;t listed any properties yet.</p>
              <Link to="/create-listing" className="my-listings-page__add-btn my-listings-page__add-btn--inline">
                <Plus size={16} /> Create your first listing
              </Link>
            </>
          ) : tab === "published" ? (
            <p>None of your listings are published yet. Add a photo to a draft, then publish it.</p>
          ) : tab === "drafts" ? (
            <p>No drafts. A new listing waits here until you add a photo and publish it.</p>
          ) : (
            <p>No unpublished listings.</p>
          )}
        </div>
      ) : (
        <>
          {serverTotal > allListings.length && (
            <p className="my-listings-page__limit-note">
              Showing the first {allListings.length} of {serverTotal} listings.
            </p>
          )}

          <div className="my-listings-page__list">
            {pageListings.map((listing) => (
              <div
                key={listing.id}
                className={`my-listings-page__item ${listing.id === justCreatedId ? "my-listings-page__item--new" : ""}`}
              >
                <div className="my-listings-page__item-main">
                  <img
                    src={getCoverImage(listing)}
                    alt={listing.title}
                    className="my-listings-page__thumb"
                    loading="lazy"
                  />
                  <div className="my-listings-page__item-info">
                    <p className="my-listings-page__item-title">{listing.title}</p>
                    <p className="my-listings-page__item-address">{listing.address}</p>
                    <div className="my-listings-page__item-meta">
                      <span className="my-listings-page__badge my-listings-page__badge--type">
                        {TYPE_LABELS[listing.type] || "—"}
                      </span>
                      <span
                        className={`my-listings-page__badge my-listings-page__badge--status-${listing.status}`}
                      >
                        {STATUS_LABELS[listing.status] || "—"}
                      </span>
                      {listing.bedrooms != null && <span>{listing.bedrooms} Beds</span>}
                      {listing.bathrooms != null && <span>{listing.bathrooms} Baths</span>}
                    </div>
                    {listing.status === 1 && Array.isArray(listing.media) && listing.media.length === 0 && (
                      <p className="my-listings-page__item-hint">No photo yet — add one to publish.</p>
                    )}
                  </div>
                </div>

                <div className="my-listings-page__item-right">
                  <span className="my-listings-page__price">
                    ₦{Number(listing.price).toLocaleString()}
                  </span>
                  <div className="my-listings-page__actions">
                    {listing.status === 2 && (
                      <Link
                        to={`/property/${listing.id}`}
                        className="my-listings-page__edit-btn"
                        aria-label="View live listing"
                        title="View live listing"
                      >
                        <ExternalLink size={17} />
                      </Link>
                    )}
                    <Link
                      to={`/listing-media/${listing.id}`}
                      className="my-listings-page__edit-btn"
                      aria-label="Photos and publishing"
                      title="Photos & publishing"
                    >
                      <ImagePlus size={18} />
                    </Link>
                    <Link
                      to={`/edit-listing/${listing.id}`}
                      className="my-listings-page__edit-btn"
                      aria-label="Edit listing"
                      title="Edit listing"
                    >
                      <Pencil size={18} />
                    </Link>
                    <button
                      type="button"
                      className="my-listings-page__delete-btn"
                      onClick={() => handleDelete(listing.id)}
                      aria-label="Delete listing"
                      title="Delete listing"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="my-listings-page__pagination">
              <button
                type="button"
                className="my-listings-page__page-btn"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  type="button"
                  key={page}
                  className={`my-listings-page__page-btn ${page === currentPage ? "my-listings-page__page-btn--active" : ""}`}
                  onClick={() => goToPage(page)}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                className="my-listings-page__page-btn"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MyListingsPage;
