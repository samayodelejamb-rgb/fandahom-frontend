import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Bath,
  MapPinned,
  MessageCircle,
  Calendar,
  Tag,
  Play,
  Heart,
  Share2,
  Check,
  Images,
  Waves,
  Hash,
  Phone,
  Mail,
  Building2,
} from "lucide-react";
import { useWishlistAction } from "../../hooks/useWishlistAction";
import { fetchListing, fetchListings } from "../../services/listingApi";
import PropertyCard from "../../components/property/PropertyCard";
import { getGalleryMedia } from "../../utils/listingImages";
import { isValidCoordinates, formatPrice } from "../../utils/mapHelpers";
import { TYPE_LABELS, TAG_LABELS, refCode, timeAgo } from "../../utils/listingView";
import PropertyMiniMap from "../../components/map/PropertyMiniMap";
import MediaLightbox from "./MediaLightbox";
import PaymentCalculator from "./PaymentCalculator";
import "../../styles/fh-theme.css";
import "./PropertyDetailPage.css";

const TOUR_DAYS = ["Tomorrow", "This Weekend", "Next Week"];
const TOUR_TIMES = ["Morning (9–12)", "Afternoon (12–4)", "Evening (4–6)"];

function PropertyDetailPage() {
  const { id } = useParams();
  const { isSaved, toggleSave } = useWishlistAction();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [similarListings, setSimilarListings] = useState([]);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);

  // Tour / Question card state
  const [contactTab, setContactTab] = useState("tour");
  const [tourDay, setTourDay] = useState(TOUR_DAYS[0]);
  const [tourTime, setTourTime] = useState(TOUR_TIMES[0]);

  const copyTimerRef = useRef(null);
  useEffect(() => () => clearTimeout(copyTimerRef.current), []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchListing(id);
        if (!cancelled) {
          setListing(data);
          setLightboxOpen(false);
          setLightboxIndex(0);
          setDescExpanded(false);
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
  }, [id]);

  useEffect(() => {
    if (!listing) return undefined;
    let cancelled = false;
    async function loadSimilar() {
      try {
        const data = await fetchListings({ type: listing.type, limit: 5 });
        if (!cancelled) {
          setSimilarListings(data.listings.filter((l) => l.id !== listing.id).slice(0, 4));
        }
      } catch {
        if (!cancelled) setSimilarListings([]);
      }
    }
    loadSimilar();
    return () => {
      cancelled = true;
    };
  }, [listing]);

  if (loading) {
    return (
      <div className="pd-page pd-loading">
        <div className="pd-loading__hero" />
        <div className="pd-loading__grid">
          <div className="pd-loading__block" />
          <div className="pd-loading__block" />
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="pd-empty">
        <h1>Listing unavailable</h1>
        <p>{error || "This property could not be found."}</p>
        <Link to="/listings" className="fh-btn fh-btn--primary">
          Back to Listings
        </Link>
      </div>
    );
  }

  const gallery = getGalleryMedia(listing);
  const sideThumbs = gallery.slice(1, 5);
  const saved = isSaved(listing.id);
  const isRent = listing.type === 1;
  const listedAgo = timeAgo(listing.created_at);
  const hasCoords = isValidCoordinates(listing.latitude, listing.longitude);
  const longDesc = (listing.description || "").length > 320;

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const handleSave = () => toggleSave(listing.id);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopied(true);
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked */
    }
  };

  const enquiryState =
    contactTab === "tour"
      ? {
          subject: `Tour request (${refCode(listing.id)}): ${listing.title}`,
          message: `Hi, I'd like to schedule a viewing for "${listing.title}"${
            listing.address ? ` at ${listing.address}` : ""
          } (${refCode(listing.id)}).\nPreferred time: ${tourDay}, ${tourTime}.`,
        }
      : {
          subject: `Enquiry (${refCode(listing.id)}): ${listing.title}`,
          message: `Hi, I'm interested in "${listing.title}"${
            listing.address ? ` at ${listing.address}` : ""
          } (${refCode(listing.id)}). Please send me more details.`,
        };

  return (
    <div className="pd-page">
      {/* ---------- Top Utility Bar ---------- */}
      <div className="pd-topbar">
        <Link to="/listings" className="pd-page__back">
          <ArrowLeft size={16} /> Back to search
        </Link>

        <div className="pd-topbar__actions">
          <button type="button" className="pd-util-btn" onClick={handleSave}>
            <Heart
              size={16}
              fill={saved ? "#dc2626" : "none"}
              color={saved ? "#dc2626" : "currentColor"}
            />
            {saved ? "Saved" : "Save"}
          </button>

          <button type="button" className="pd-util-btn" onClick={handleShare}>
            {copied ? <Check size={16} color="#16a34a" /> : <Share2 size={16} />}
            {copied ? "Link copied" : "Share"}
          </button>

          {hasCoords && (
            <Link to={`/map?focus=${listing.id}`} className="pd-util-btn">
              <MapPinned size={16} /> Map
            </Link>
          )}
        </div>
      </div>

      {/* Mosaic Gallery */}
      <div
        className={`pd-mosaic ${
          gallery.length === 1
            ? "pd-mosaic--single"
            : gallery.length === 2
              ? "pd-mosaic--double"
              : "pd-mosaic--multi"
        }`}
      >
        <div
          className="pd-mosaic__main"
          role="button"
          tabIndex={0}
          onClick={() => openLightbox(0)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openLightbox(0);
            }
          }}
        >
          {gallery[0].type === "video" ? (
            <video src={gallery[0].url} controls playsInline preload="metadata" onClick={(e) => e.stopPropagation()} />
          ) : (
            <img src={gallery[0].url} alt={listing.title} />
          )}
        </div>

        {sideThumbs.length > 0 && (
          <div className="pd-mosaic__side">
            {sideThumbs.map((item, idx) => {
              const realIndex = idx + 1;
              return (
                <button
                  key={`${item.id}-${realIndex}`}
                  type="button"
                  className="pd-mosaic__tile"
                  onClick={() => openLightbox(realIndex)}
                  aria-label={item.type === "video" ? `Play video ${realIndex + 1}` : `View photo ${realIndex + 1}`}
                >
                  {item.type === "video" ? (
                    <>
                      <video src={item.url} muted preload="metadata" />
                      <span className="pd-mosaic__play">
                        <Play size={18} fill="currentColor" />
                      </span>
                    </>
                  ) : (
                    <img src={item.url} alt="" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        <button type="button" className="pd-mosaic__all-btn" onClick={() => openLightbox(0)}>
          <Images size={16} />
          See all {gallery.length} {gallery.length === 1 ? "photo" : "photos"}
        </button>
      </div>

      {/* ---------- 2-Column Sticky Layout ---------- */}
      <div className="pd-page__layout">
        <div className="pd-page__left">
          {/* Primary Price & Summary Header */}
          <div className="pd-panel pd-summary">
            <div className="pd-summary__badges">
              <span className={`pd-info__tag ${isRent ? "pd-info__tag--rent" : ""}`}>
                {TYPE_LABELS[listing.type] || "Listing"}
              </span>
              {listing.tag && TAG_LABELS[listing.tag] && (
                <span className="pd-info__tag pd-info__tag--secondary">
                  <Tag size={12} /> {TAG_LABELS[listing.tag]}
                </span>
              )}
              <span className="pd-summary__ref">{refCode(listing.id)}</span>
            </div>

            <div className="pd-summary__hero-row">
              <div className="pd-info__price fh-tabular">
                {formatPrice(listing.price)}
                {isRent && <span className="pd-info__per"> /year</span>}
              </div>

              <div className="pd-summary__quick-stats">
                {listing.bedrooms != null && (
                  <div>
                    <strong>{listing.bedrooms}</strong>
                    <span>{listing.bedrooms === 1 ? "bed" : "beds"}</span>
                  </div>
                )}
                {listing.bathrooms != null && (
                  <div>
                    <strong>{listing.bathrooms}</strong>
                    <span>{listing.bathrooms === 1 ? "bath" : "baths"}</span>
                  </div>
                )}
                {listing.swimming_pool && (
                  <div>
                    <strong>Yes</strong>
                    <span>pool</span>
                  </div>
                )}
              </div>
            </div>

            <h1 className="pd-info__title">{listing.title}</h1>
            <p className="pd-info__location">
              <MapPin size={16} /> {listing.address}
              {listedAgo && <span className="pd-info__listed"> &middot; Listed {listedAgo}</span>}
            </p>
          </div>

          {/* Overview / Description */}
          {listing.description && (
            <section className="pd-panel">
              <h2 className="pd-panel__title">Overview</h2>
              <p className={`pd-description ${longDesc && !descExpanded ? "pd-description--clamped" : ""}`}>
                {listing.description}
              </p>
              {longDesc && (
                <button
                  type="button"
                  className="pd-read-more"
                  onClick={() => setDescExpanded((v) => !v)}
                >
                  {descExpanded ? "Show less" : "Read more"}
                </button>
              )}
            </section>
          )}

          {/* Facts & Features */}
          <section className="pd-panel">
            <h2 className="pd-panel__title">Facts &amp; Features</h2>
            <div className="pd-facts-grid">
              <div className="pd-fact">
                <Building2 size={18} />
                <div>
                  <span>Listing Type</span>
                  <strong>{TYPE_LABELS[listing.type] || "—"}</strong>
                </div>
              </div>
              <div className="pd-fact">
                <Hash size={18} />
                <div>
                  <span>Reference Code</span>
                  <strong>{refCode(listing.id)}</strong>
                </div>
              </div>
              {listing.bedrooms != null && (
                <div className="pd-fact">
                  <BedDouble size={18} />
                  <div>
                    <span>Bedrooms</span>
                    <strong>{listing.bedrooms}</strong>
                  </div>
                </div>
              )}
              {listing.bathrooms != null && (
                <div className="pd-fact">
                  <Bath size={18} />
                  <div>
                    <span>Bathrooms</span>
                    <strong>{listing.bathrooms}</strong>
                  </div>
                </div>
              )}
              <div className="pd-fact">
                <Waves size={18} />
                <div>
                  <span>Swimming Pool</span>
                  <strong>{listing.swimming_pool ? "Included" : "No"}</strong>
                </div>
              </div>
              {listing.created_at && (
                <div className="pd-fact">
                  <Calendar size={18} />
                  <div>
                    <span>Listed Date</span>
                    <strong>{new Date(listing.created_at).toLocaleDateString()}</strong>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Neighbourhood Map */}
          <section className="pd-panel">
            <div className="pd-panel__head-row">
              <h2 className="pd-panel__title">Neighbourhood &amp; Location</h2>
              {hasCoords && (
                <Link to={`/map?focus=${listing.id}`} className="pd-inline-link">
                  Open full map <MapPinned size={14} />
                </Link>
              )}
            </div>
            <div className="pd-map-box">
              <PropertyMiniMap
                latitude={listing.latitude}
                longitude={listing.longitude}
                height={280}
              />
            </div>
            <p className="pd-map-address">
              <MapPin size={15} /> {listing.address}
            </p>
          </section>
        </div>

        {/* ---------- Sticky Right Sidebar ---------- */}
        <aside className="pd-page__right">
          <div className="pd-sticky-stack">
            <div className="pd-panel pd-contact-card">
              <div className="pd-contact-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={contactTab === "tour"}
                  className={contactTab === "tour" ? "is-active" : ""}
                  onClick={() => setContactTab("tour")}
                >
                  Request a tour
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={contactTab === "question"}
                  className={contactTab === "question" ? "is-active" : ""}
                  onClick={() => setContactTab("question")}
                >
                  Ask a question
                </button>
              </div>

              {contactTab === "tour" ? (
                <div className="pd-tour-picker">
                  <p className="pd-tour-picker__label">Select preferred day</p>
                  <div className="pd-chip-row">
                    {TOUR_DAYS.map((day) => (
                      <button
                        key={day}
                        type="button"
                        className={tourDay === day ? "is-active" : ""}
                        onClick={() => setTourDay(day)}
                      >
                        {day}
                      </button>
                    ))}
                  </div>

                  <p className="pd-tour-picker__label">Preferred time</p>
                  <div className="pd-chip-row">
                    {TOUR_TIMES.map((time) => (
                      <button
                        key={time}
                        type="button"
                        className={tourTime === time ? "is-active" : ""}
                        onClick={() => setTourTime(time)}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="pd-question-note">
                  Get full details on availability, inspections, and documentation for{" "}
                  <strong>{listing.title}</strong>.
                </p>
              )}

              <Link to="/contact" state={enquiryState} className="fh-btn fh-btn--primary pd-cta-full">
                <MessageCircle size={17} />
                {contactTab === "tour" ? "Request tour" : "Contact agent"}
              </Link>

              <div className="pd-direct-links">
                <a href="tel:+2348145446512">
                  <Phone size={14} /> +234 (814) 544-6512
                </a>
                <a href="mailto:hello@fandahom.com">
                  <Mail size={14} /> hello@fandahom.com
                </a>
              </div>
            </div>

            <PaymentCalculator price={Number(listing.price || 0)} isRent={isRent} />
          </div>
        </aside>
      </div>

      {/* ---------- Similar Listings ---------- */}
      {similarListings.length > 0 && (
        <section className="pd-similar">
          <div className="pd-similar__head">
            <h2 className="pd-similar__title">Similar homes you may like</h2>
            <Link to={`/listings?type=${listing.type}`} className="pd-inline-link">
              View more
            </Link>
          </div>
          <div className="pd-similar__grid">
            {similarListings.map((item) => (
              <PropertyCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}

      {lightboxOpen && (
        <MediaLightbox
          items={gallery}
          activeIndex={lightboxIndex}
          title={listing.title}
          onSelect={setLightboxIndex}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}

export default PropertyDetailPage;
