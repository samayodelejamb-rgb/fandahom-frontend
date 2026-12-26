import "./Logo.css";

/**
 * The Fandahom logo: a green map pin with a house inside, plus the
 * "Fanda" (green) + "hom" (blue) wordmark.
 *
 * Drawn inline as SVG so it stays sharp at any size without external image files.
 * To swap the logo asset later, only this component needs to change.
 *
 *   <Logo />                    pin + wordmark
 *   <Logo wordmark={false} />   pin only
 *   <Logo size={40} />          bigger
 */
function Logo({ size = 32, wordmark = true, className = "" }) {
  return (
    <span className={`fh-logo-lockup ${className}`}>
      <svg
        className="fh-logo-lockup__mark"
        width={size}
        height={size}
        viewBox="0 0 32 32"
        aria-hidden="true"
        focusable="false"
      >
        {/* pin */}
        <path
          d="M16 1.5C9.6 1.5 4.5 6.6 4.5 13c0 8 9.6 16.6 10.6 17.5a1.4 1.4 0 0 0 1.8 0C17.9 29.6 27.5 21 27.5 13 27.5 6.6 22.4 1.5 16 1.5z"
          fill="#16a34a"
        />
        {/* house */}
        <path d="M16 6.8 22 11.7v6.5a1 1 0 0 1-1 1H11a1 1 0 0 1-1-1v-6.5L16 6.8z" fill="#fff" />
        {/* door */}
        <path
          d="M14 19.2v-3.6a.6.6 0 0 1 .6-.6h2.8a.6.6 0 0 1 .6.6v3.6H14z"
          fill="#16a34a"
        />
      </svg>

      {wordmark && (
        <span className="fh-logo-lockup__word">
          Fanda<span>hom</span>
        </span>
      )}
    </span>
  );
}

export default Logo;
