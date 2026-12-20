export function BuyArt() {
  return (
    <svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <circle cx="196" cy="36" r="16" fill="#fde68a" />
      <ellipse cx="60" cy="142" rx="110" ry="28" fill="#bbf7d0" />
      <ellipse cx="190" cy="148" rx="90" ry="26" fill="#86efac" />
      <path d="M110 128h20l12 22H98z" fill="#e5e7eb" />
      <rect x="144" y="34" width="10" height="24" fill="#15803d" />
      <rect x="78" y="64" width="84" height="64" fill="#fff" />
      <path d="M66 69 120 26l54 43z" fill="#16a34a" />
      <rect x="110" y="94" width="20" height="34" rx="3" fill="#16a34a" />
      <circle cx="125" cy="112" r="1.8" fill="#fff" />
      <rect x="88" y="78" width="16" height="16" rx="2" fill="#bbf7d0" stroke="#16a34a" strokeWidth="2" />
      <rect x="136" y="78" width="16" height="16" rx="2" fill="#bbf7d0" stroke="#16a34a" strokeWidth="2" />
      <path d="M96 78v16M88 86h16M144 78v16M136 86h16" stroke="#16a34a" strokeWidth="1.5" />
      <rect x="34" y="108" width="5" height="22" fill="#15803d" />
      <circle cx="36" cy="96" r="18" fill="#22c55e" />
      <circle cx="188" cy="124" r="11" fill="#22c55e" />
    </svg>
  );
}

export function RentArt() {
  const lit = new Set(["0-1", "1-0", "1-2", "2-1", "3-0"]);
  return (
    <svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <ellipse cx="48" cy="34" rx="18" ry="7" fill="#fff" />
      <ellipse cx="62" cy="40" rx="12" ry="5" fill="#fff" />
      <rect x="26" y="70" width="44" height="80" fill="#bfdbfe" />
      <rect x="170" y="84" width="44" height="66" fill="#93c5fd" />
      <rect x="180" y="96" width="10" height="10" rx="1.5" fill="#fff" />
      <rect x="196" y="96" width="10" height="10" rx="1.5" fill="#fff" />
      <rect x="180" y="116" width="10" height="10" rx="1.5" fill="#fff" />
      <rect x="196" y="116" width="10" height="10" rx="1.5" fill="#fff" />
      <rect x="88" y="24" width="70" height="126" fill="#fff" stroke="#1e40af" strokeWidth="2.5" />
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={98 + col * 18}
            y={36 + row * 20}
            width="14"
            height="12"
            rx="2"
            fill={lit.has(`${row}-${col}`) ? "#fde68a" : "#dbeafe"}
          />
        ))
      )}
      <rect x="112" y="124" width="22" height="26" rx="2" fill="#1e40af" />
      <g transform="rotate(35 200 44)">
        <circle cx="200" cy="30" r="9" fill="none" stroke="#16a34a" strokeWidth="5" />
        <path
          d="M200 39v28M200 58h8M200 49h6"
          stroke="#16a34a"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
}

export function ListArt() {
  return (
    <svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <ellipse cx="120" cy="148" rx="110" ry="12" fill="#f3dfae" />
      <rect x="150" y="84" width="56" height="52" fill="#fff" />
      <path d="M144 89 178 60l34 29z" fill="#c08a1f" />
      <rect x="170" y="106" width="16" height="30" fill="#c08a1f" />
      <rect x="72" y="60" width="7" height="80" fill="#6b7280" />
      <rect x="36" y="22" width="80" height="50" rx="8" fill="#16a34a" />
      <rect x="48" y="34" width="56" height="7" rx="3.5" fill="#fff" />
      <rect x="48" y="48" width="34" height="7" rx="3.5" fill="#bbf7d0" />
      <rect x="50" y="76" width="52" height="16" rx="4" fill="#86efac" />
      <path d="M58 72v4M94 72v4" stroke="#6b7280" strokeWidth="2" />
      <circle cx="124" cy="26" r="13" fill="#1e40af" />
      <path d="M124 19v14M117 26h14" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="30" cy="30" r="2.5" fill="#c08a1f" />
      <circle cx="210" cy="44" r="2.5" fill="#c08a1f" />
      <circle cx="22" cy="62" r="1.8" fill="#c08a1f" />
    </svg>
  );
}

export function ActionArtwork({ kind }) {
  if (kind === "buy") return <BuyArt />;
  if (kind === "rent") return <RentArt />;
  return <ListArt />;
}
