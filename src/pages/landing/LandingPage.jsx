import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShieldCheck,
  MapPinned,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { fetchListings } from "../../services/listingApi";
import { getCoverImage } from "../../utils/listingImages";
import {
  CITY_CHIPS,
  suggestCities,
  TYPE_LABELS,
  TAG_LABELS,
  timeAgo,
} from "../../utils/listingView";
import Logo from "../../components/common/Logo";
import { ActionArtwork } from "./LandingArtwork";
import {
  ACTION_CARDS,
  EXPLORE_CITIES,
  FALLBACK_PREVIEWS,
  HERO_IMAGES,
  HERO_TABS,
} from "./landingData";
import "../../styles/fh-theme.css";
import "./LandingPage.css";

function HeroSearch() {
  const navigate = useNavigate();
  const [dealType, setDealType] = useState("");
  const [value, setValue] = useState("");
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

  const go = (search, nextType = dealType) => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (nextType) params.set("type", nextType);
    const qs = params.toString();
    navigate({ pathname: "/listings", search: qs ? `?${qs}` : "" });
  };

  const suggestions = open ? suggestCities(value) : [];

  return (
    <div className="lp-search" ref={wrapRef}>
      <div className="lp-search__tabs" role="tablist" aria-label="Property deal type">
        {HERO_TABS.map((t) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            aria-selected={dealType === t.value}
            className={`lp-search__tab ${dealType === t.value ? "lp-search__tab--active" : ""}`}
            onClick={() => setDealType(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form
        className="lp-search__form"
        onSubmit={(e) => {
          e.preventDefault();
          go(value);
        }}
      >
        <div className="lp-search__field">
          <MapPin size={20} className="lp-search__pin" aria-hidden="true" />
          <input
            type="text"
            className="lp-search__input"
            placeholder="Enter a city, neighbourhood, or address"
            autoComplete="off"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setOpen(true);
            }}
            aria-label="Search city or area"
          />

          {suggestions.length > 0 && (
            <div className="fh-autocomplete lp-search__suggest" role="listbox">
              {suggestions.map((city) => (
                <button
                  key={city}
                  type="button"
                  role="option"
                  aria-selected={false}
                  className="fh-autocomplete__item"
                  onClick={() => {
                    setValue(city);
                    setOpen(false);
                    go(city);
                  }}
                >
                  <MapPin size={14} /> {city}
                </button>
              ))}
            </div>
          )}
        </div>

        <button type="submit" className="lp-search__submit" aria-label="Search">
          <Search size={20} />
          <span>Search</span>
        </button>
      </form>
    </div>
  );
}

function LandingPage() {
  const { isAuthenticated, wishlist, toggleWishlist } = useAuth();
  const navigate = useNavigate();
  const trackRef = useRef(null);

  const [featured, setFeatured] = useState(null);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await fetchListings({ limit: 8 });
        if (!cancelled) {
          setFeatured(Array.isArray(data?.listings) ? data.listings : []);
        }
      } catch {
        if (!cancelled) setFeatured([]);
      } finally {
        if (!cancelled) setLoadingFeatured(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = featured && featured.length > 0 ? featured : FALLBACK_PREVIEWS;
  const showingLive = Boolean(featured && featured.length > 0);

  const scrollTrack = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const handleHeart = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    if (item.isPreview) {
      navigate(isAuthenticated ? "/listings" : "/register");
      return;
    }
    if (!isAuthenticated) {
      navigate("/login", { state: { pendingWishlistId: item.id } });
      return;
    }
    toggleWishlist(item.id);
  };

  return (
    <div className="lp">
      {/* ---------- Hero ---------- */}
      <section className="lp-hero">
        <div className="lp-hero__parallax" aria-hidden="true">
          <div
            className="lp-hero__bg lp-hero__bg--one"
            style={{ backgroundImage: `url(${HERO_IMAGES[0]})` }}
          />
          <div
            className="lp-hero__bg lp-hero__bg--two"
            style={{ backgroundImage: `url(${HERO_IMAGES[1]})` }}
          />
        </div>
        <div className="lp-hero__scrim" aria-hidden="true" />

        <div className="lp-hero__inner">
          <h1 className="lp-hero__title">Find a place you&rsquo;ll love to call home</h1>
          <p className="lp-hero__sub">
            Verified homes, apartments, and land for sale and rent across Nigeria.
          </p>

          <HeroSearch />

          <div className="lp-hero__cities">
            <span>Popular:</span>
            {CITY_CHIPS.map((city) => (
              <Link key={city} to={`/listings?search=${encodeURIComponent(city)}`}>
                {city}
              </Link>
            ))}
            <Link to="/map" className="lp-hero__map-link">
              <MapPinned size={14} /> Explore Map
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Featured / Recently Listed Carousel ---------- */}
      <section className="lp-section lp-featured">
        <div className="lp-section__head">
          <div>
            <h2 className="lp-section__title">
              {showingLive ? "Homes on Fandahom" : "Featured properties"}
            </h2>
            <p className="lp-section__sub">
              {showingLive
                ? "Freshly published listings ready to view across Nigeria."
                : "A preview of the properties you’ll discover on Fandahom."}
            </p>
          </div>

          <div className="lp-carousel-controls">
            <button
              type="button"
              className="lp-carousel-btn"
              onClick={() => scrollTrack(-1)}
              aria-label="Previous properties"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="lp-carousel-btn"
              onClick={() => scrollTrack(1)}
              aria-label="Next properties"
            >
              <ChevronRight size={18} />
            </button>
            <Link to="/listings" className="lp-see-all">
              See all <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {loadingFeatured ? (
          <div className="lp-track" aria-busy="true" aria-label="Loading featured properties">
            {Array.from({ length: 4 }, (_, idx) => (
              <div key={idx} className="lp-card-skeleton">
                <div className="lp-card-skeleton__img" />
                <div className="lp-card-skeleton__body">
                  <div className="lp-card-skeleton__line lp-card-skeleton__line--lg" />
                  <div className="lp-card-skeleton__line" />
                  <div className="lp-card-skeleton__line lp-card-skeleton__line--sm" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="lp-track" ref={trackRef}>
            {cards.map((item) => {
              const saved = !item.isPreview && wishlist?.includes(item.id);
              const to = item.isPreview
                ? isAuthenticated
                  ? "/listings"
                  : "/register"
                : `/property/${item.id}`;
              const specParts = [
                item.bedrooms != null ? `${item.bedrooms} bds` : null,
                item.bathrooms != null ? `${item.bathrooms} ba` : null,
                TYPE_LABELS[item.type] || null,
              ].filter(Boolean);
              const listed = !item.isPreview ? timeAgo(item.created_at) : "";

              return (
                <article key={item.id} className="lp-home-card">
                  <div className="lp-home-card__media">
                    <img
                      src={getCoverImage(item)}
                      alt={item.title}
                      loading="lazy"
                    />
                    {item.tag && TAG_LABELS[item.tag] && (
                      <span className={`lp-tag lp-tag--${item.tag}`}>
                        {TAG_LABELS[item.tag]}
                        {item.tag === 3 ? " ✓" : ""}
                      </span>
                    )}
                    {item.isPreview && <span className="lp-tag lp-tag--preview">Preview</span>}
                    <button
                      type="button"
                      className="lp-home-card__heart"
                      onClick={(e) => handleHeart(e, item)}
                      aria-label={saved ? "Remove from saved homes" : "Save home"}
                    >
                      <Heart
                        size={17}
                        fill={saved ? "#dc2626" : "rgba(15, 23, 42, 0.45)"}
                        color="#fff"
                        strokeWidth={2}
                      />
                    </button>
                  </div>

                  <div className="lp-home-card__body">
                    <div className="lp-home-card__price fh-tabular">
                      &#8358;{Number(item.price).toLocaleString()}
                      {item.type === 1 && <span className="lp-home-card__per"> /yr</span>}
                    </div>
                    {specParts.length > 0 && (
                      <div className="lp-home-card__specs">{specParts.join("  |  ")}</div>
                    )}
                    <h3 className="lp-home-card__title">
                      <Link to={to} className="lp-home-card__link">
                        {item.title}
                      </Link>
                    </h3>
                    <div className="lp-home-card__address">{item.address}</div>
                    {(item.swimming_pool || listed) && (
                      <div className="lp-home-card__meta">
                        {item.swimming_pool && <span className="lp-home-card__pill">Pool</span>}
                        {listed && <span>Listed {listed}</span>}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ---------- Three Ways In (Buy / Rent / List) ---------- */}
      <section className="lp-section lp-actions-wrap">
        <div className="lp-actions">
          {ACTION_CARDS.map(({ artKey, chip, title, text, cta, to, tint, accent }) => (
            <Link
              key={title}
              to={to}
              className="lp-action"
              style={{ "--lp-tint": tint, "--lp-accent": accent }}
            >
              <span className="lp-action__panel">
                <span className="lp-action__chip">{chip}</span>
                <span className="lp-action__art">
                  <ActionArtwork kind={artKey} />
                </span>
              </span>

              <span className="lp-action__body">
                <h2 className="lp-action__title">{title}</h2>
                <p className="lp-action__text">{text}</p>
                <span className="lp-action__foot">
                  <span className="lp-action__cta">{cta}</span>
                  <span className="lp-action__go">
                    <ArrowRight size={17} />
                  </span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Explore by City ---------- */}
      <section className="lp-section">
        <div className="lp-section__head">
          <div>
            <h2 className="lp-section__title">Explore neighbourhoods across Nigeria</h2>
            <p className="lp-section__sub">Jump straight into active listings in major cities.</p>
          </div>
          <Link to="/map" className="lp-see-all">
            Open interactive map <ArrowRight size={15} />
          </Link>
        </div>

        <div className="lp-cities-grid">
          {EXPLORE_CITIES.map((c) => (
            <div key={c.city} className="lp-city-card">
              <img src={c.image} alt={`${c.city} real estate`} loading="lazy" />
              <div className="lp-city-card__scrim" />
              <div className="lp-city-card__content">
                <h3>{c.city}</h3>
                <p>{c.subtitle}</p>
                <div className="lp-city-card__links">
                  <Link to={`/listings?search=${encodeURIComponent(c.city)}&type=2`}>Buy</Link>
                  <Link to={`/listings?search=${encodeURIComponent(c.city)}&type=1`}>Rent</Link>
                  <Link to={`/listings?search=${encodeURIComponent(c.city)}`}>All</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Seller / Trust Band ---------- */}
      <section className="lp-section">
        <div className="lp-band">
          <div className="lp-band__copy">
            <span className="lp-band__eyebrow">For Property Owners &amp; Agents</span>
            <h2 className="lp-band__title">List your property where serious buyers look first</h2>
            <p className="lp-band__text">
              Upload photos and video tours, drop an exact satellite pin, and reach renters and
              buyers across Nigeria.
            </p>
            <div className="lp-band__trust">
              <span><ShieldCheck size={16} /> Virus-scanned media</span>
              <span><MapPinned size={16} /> Pinpoint map accuracy</span>
              <span><CheckCircle2 size={16} /> Instant publish control</span>
            </div>
          </div>
          <div className="lp-band__actions">
            <Link to="/create-listing" className="fh-btn fh-btn--primary lp-band__btn">
              List your property
            </Link>
            {!isAuthenticated && (
              <Link to="/register" className="fh-btn fh-btn--outline lp-band__btn">
                Create free account
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="lp-footer">
        <div className="lp-footer__inner">
          <div className="lp-footer__brand">
            <Logo size={30} />
            <p>
              Discover verified homes for sale and rent across Nigeria with interactive maps, rich
              media galleries, and direct enquiries.
            </p>
          </div>

          <div className="lp-footer__cols">
            <div>
              <h4>Browse</h4>
              <Link to="/listings?type=2">Homes for Sale</Link>
              <Link to="/listings?type=1">Homes for Rent</Link>
              <Link to="/listings">All Properties</Link>
              <Link to="/map">Interactive Map</Link>
            </div>
            <div>
              <h4>Popular Cities</h4>
              <Link to="/listings?search=Lagos">Lagos</Link>
              <Link to="/listings?search=Abuja">Abuja</Link>
              <Link to="/listings?search=Port%20Harcourt">Port Harcourt</Link>
              <Link to="/listings?search=Kano">Kano</Link>
            </div>
            <div>
              <h4>Account &amp; Tools</h4>
              <Link to="/create-listing">List a Property</Link>
              <Link to="/my-listings">My Listings</Link>
              <Link to="/wishlist">Saved Homes</Link>
              <Link to="/contact">Contact Us</Link>
            </div>
          </div>
        </div>

        <div className="lp-footer__bottom">
          <p>&copy; {new Date().getFullYear()} Fandahom. All rights reserved.</p>
          <p>Nigeria Real Estate Marketplace</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
