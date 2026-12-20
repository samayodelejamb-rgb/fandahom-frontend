import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import {
  Heart,
  CircleUserRound,
  MapPinned,
  Mail,
  LogIn,
  Building2,
  KeyRound,
  List,
  Home,
  LogOut,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../../context/useAuth";
import Logo from "../common/Logo";
import SearchGroup from "../search/SearchGroup";
import "../../styles/fh-theme.css";
import "./Navbar.css";

function getInitials(user) {
  const first = user?.first_name?.trim()?.[0] || "";
  const last = user?.last_name?.trim()?.[0] || "";
  return (first + last).toUpperCase() || "U";
}

function Navbar() {
  const { user, isAuthenticated, wishlist, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const isLanding = location.pathname === "/";
  const isListings = location.pathname === "/listings";
  const onSearchPage = isListings || location.pathname === "/map";
  const urlSearch = onSearchPage ? searchParams.get("search") || "" : "";
  const urlType = onSearchPage ? searchParams.get("type") || "" : "";

  const isBuyActive = isListings && urlType === "2";
  const isRentActive = isListings && urlType === "1";
  const isAllActive = isListings && !urlType;
  const isMapActive = location.pathname === "/map";

  const goSearch = (search, dealType) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (dealType) params.set("type", dealType);
    const base = location.pathname === "/map" ? "/map" : "/listings";
    const query = params.toString();
    navigate({ pathname: base, search: query ? `?${query}` : "" });
  };

  // Track which pathname each menu was opened on so navigation closes them automatically.
  const [menuOpenAt, setMenuOpenAt] = useState(null);
  const [accountOpenAt, setAccountOpenAt] = useState(null);
  const menuOpen = menuOpenAt === `${location.pathname}${location.search}`;
  const accountOpen = accountOpenAt === `${location.pathname}${location.search}`;

  const menuRef = useRef(null);
  const accountRef = useRef(null);

  const handleWishlistClick = (e) => {
    if (!isAuthenticated) {
      e.preventDefault();
      navigate("/login");
    }
  };

  const handleLogout = async () => {
    setAccountOpenAt(null);
    setMenuOpenAt(null);
    await logout();
    navigate("/");
  };

  useEffect(() => {
    if (!menuOpen && !accountOpen) return undefined;

    const handlePointerDown = (e) => {
      if (menuOpen && menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpenAt(null);
      }
      if (accountOpen && accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpenAt(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpenAt(null);
        setAccountOpenAt(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, accountOpen]);

  const savedCount = wishlist?.length || 0;
  const routeKey = `${location.pathname}${location.search}`;

  return (
    <div className="navbar-wrap">
      <header className={`fh-header ${isLanding ? "fh-header--landing" : ""}`}>
        <div className="fh-header__left">
          {!isLanding && (
            <Link to="/" className="fh-logo" aria-label="Fandahom home">
              <Logo size={34} />
            </Link>
          )}

          <nav className="fh-header__nav" aria-label="Browse properties">
            <Link
              to="/listings?type=2"
              className="fh-header__nav-link"
              aria-current={isBuyActive ? "page" : undefined}
            >
              Buy
            </Link>
            <Link
              to="/listings?type=1"
              className="fh-header__nav-link"
              aria-current={isRentActive ? "page" : undefined}
            >
              Rent
            </Link>
            <Link
              to="/listings"
              className="fh-header__nav-link"
              aria-current={isAllActive ? "page" : undefined}
            >
              All Homes
            </Link>
            <Link
              to="/map"
              className="fh-header__nav-link"
              aria-current={isMapActive ? "page" : undefined}
            >
              Map
            </Link>
          </nav>
        </div>

        {isLanding ? (
          <Link to="/" className="fh-logo fh-logo--centered" aria-label="Fandahom home">
            <Logo size={34} />
          </Link>
        ) : (
          !isListings && (
            <SearchGroup
              key={`${location.pathname}|${urlSearch}|${urlType}`}
              variant="header"
              initialSearch={urlSearch}
              initialType={urlType}
              onSearch={goSearch}
            />
          )
        )}

        <div className="fh-header__right">
          <Link
            to="/create-listing"
            className="fh-btn fh-btn--primary fh-header__cta"
            aria-current={location.pathname === "/create-listing" ? "page" : undefined}
          >
            List Property
          </Link>

          <div className="fh-header__icons">
            <Link
              to="/contact"
              className="navbar__icon-link"
              aria-label="Contact us"
              title="Contact us"
              aria-current={location.pathname === "/contact" ? "page" : undefined}
            >
              <Mail size={19} strokeWidth={1.85} />
            </Link>

            <Link
              to="/wishlist"
              onClick={handleWishlistClick}
              className="navbar__icon-link navbar__wishlist-link"
              aria-label={savedCount > 0 ? `Saved homes (${savedCount})` : "Saved homes"}
              title="Saved homes"
              aria-current={location.pathname === "/wishlist" ? "page" : undefined}
            >
              <Heart size={19} strokeWidth={1.85} />
              {isAuthenticated && savedCount > 0 && (
                <span className="navbar__badge">{savedCount > 99 ? "99+" : savedCount}</span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="navbar__account" ref={accountRef}>
                <button
                  type="button"
                  className="navbar__user-pill"
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  onClick={() => setAccountOpenAt(accountOpen ? null : routeKey)}
                >
                  <span className="navbar__avatar">{getInitials(user)}</span>
                  <span className="navbar__user-name">{user?.first_name || "Account"}</span>
                  <ChevronDown size={14} />
                </button>

                {accountOpen && (
                  <div className="navbar__dropdown" role="menu" aria-label="Account menu">
                    <div className="navbar__dropdown-head">
                      <strong>{`${user?.first_name || ""} ${user?.last_name || ""}`.trim() || "Account"}</strong>
                      <span>{user?.email}</span>
                    </div>
                    <Link to="/profile" className="navbar__menu-item" role="menuitem">
                      <CircleUserRound size={17} /> My Profile
                    </Link>
                    <Link to="/my-listings" className="navbar__menu-item" role="menuitem">
                      <Home size={17} /> My Listings
                    </Link>
                    <Link to="/wishlist" className="navbar__menu-item" role="menuitem">
                      <Heart size={17} /> Saved Homes
                      {savedCount > 0 && <span className="navbar__menu-count">{savedCount}</span>}
                    </Link>
                    <hr className="navbar__dropdown-sep" />
                    <button
                      type="button"
                      className="navbar__menu-item navbar__menu-item--danger"
                      role="menuitem"
                      onClick={handleLogout}
                    >
                      <LogOut size={17} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="fh-btn fh-btn--outline navbar__signin-btn">
                Sign in
              </Link>
            )}
          </div>

          <div className="navbar__mobile" ref={menuRef}>
            <button
              type="button"
              className="navbar__icon-link navbar__mobile-btn"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpenAt(menuOpen ? null : routeKey)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            {menuOpen && (
              <nav className="navbar__menu" role="menu" aria-label="Mobile navigation">
                <Link to="/listings?type=2" className="navbar__menu-item" role="menuitem">
                  <Building2 size={18} /> Buy
                </Link>
                <Link to="/listings?type=1" className="navbar__menu-item" role="menuitem">
                  <KeyRound size={18} /> Rent
                </Link>
                <Link to="/listings" className="navbar__menu-item" role="menuitem">
                  <List size={18} /> All Homes
                </Link>
                <Link to="/map" className="navbar__menu-item" role="menuitem">
                  <MapPinned size={18} /> Explore Map
                </Link>
                <hr className="navbar__dropdown-sep" />
                {isAuthenticated ? (
                  <>
                    <Link to="/profile" className="navbar__menu-item" role="menuitem">
                      <CircleUserRound size={18} /> My Profile
                    </Link>
                    <Link to="/my-listings" className="navbar__menu-item" role="menuitem">
                      <Home size={18} /> My Listings
                    </Link>
                  </>
                ) : (
                  <Link to="/login" className="navbar__menu-item" role="menuitem">
                    <LogIn size={18} /> Sign in
                  </Link>
                )}
                <Link
                  to="/wishlist"
                  onClick={handleWishlistClick}
                  className="navbar__menu-item"
                  role="menuitem"
                >
                  <Heart size={18} /> Saved Homes
                  {isAuthenticated && savedCount > 0 && (
                    <span className="navbar__menu-count">{savedCount}</span>
                  )}
                </Link>
                <Link to="/contact" className="navbar__menu-item" role="menuitem">
                  <Mail size={18} /> Contact us
                </Link>
                {isAuthenticated && (
                  <>
                    <hr className="navbar__dropdown-sep" />
                    <button
                      type="button"
                      className="navbar__menu-item navbar__menu-item--danger"
                      role="menuitem"
                      onClick={handleLogout}
                    >
                      <LogOut size={18} /> Sign Out
                    </button>
                  </>
                )}
              </nav>
            )}
          </div>
        </div>
      </header>
    </div>
  );
}

export default Navbar;
