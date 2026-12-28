import "./Logo.css";

function PinMark({ className = "", width, height }) {
  return (
    <svg
      className={`fh-logo-lockup__mark ${className}`.trim()}
      width={width}
      height={height}
      viewBox="3 1 26 30"
      aria-hidden="true"
      focusable="false"
    >
      {/* pin */}
      <path
        d="M16 1.5C9.6 1.5 4.5 6.6 4.5 13c0 8 9.6 16.6 10.6 17.5a1.4 1.4 0 0 0 1.8 0C17.9 29.6 27.5 21 27.5 13 27.5 6.6 22.4 1.5 16 1.5z"
        fill="currentColor"
      />
      {/* house */}
      <path
        d="M16 6.1 22.8 11.7v6.8a1 1 0 0 1-1 1H10.2a1 1 0 0 1-1-1v-6.8L16 6.1z"
        fill="#fff"
      />
      {/* door */}
      <path
        d="M14.1 19.5v-4.2a.7.7 0 0 1 .7-.7h2.4a.7.7 0 0 1 .7.7v4.2h-3.8z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * The Fandahom logo: "Fandah[pin]m" where the emerald house map pin forms the "o".
 *
 *   <Logo />                    wordmark with integrated pin
 *   <Logo wordmark={false} />   pin only
 *   <Logo size={40} />          scaled icon when wordmark={false}
 */
function Logo({ size = 32, wordmark = true, className = "" }) {
  if (!wordmark) {
    return (
      <span className={`fh-logo-lockup ${className}`.trim()} role="img" aria-label="Fandahom">
        <PinMark width={size} height={size} />
      </span>
    );
  }

  return (
    <span className={`fh-logo-lockup ${className}`.trim()}>
      <span className="fh-sr-only">Fandahom</span>
      <span className="fh-logo-lockup__word" aria-hidden="true">
        Fandah
        <PinMark className="fh-logo-lockup__pin-o" />
        m
      </span>
    </span>
  );
}

export default Logo;
