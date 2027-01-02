import { forwardRef } from 'react';

/** The menu button as a living 3000 Studios emblem: a spinning gear rim, a
 *  counter-rotating "3000 STUDIOS" seal ring and a molten core whose three
 *  bars fold into an X when the menu is open. */
export const EmblemBurger = forwardRef<
  HTMLButtonElement,
  { open: boolean; onClick: () => void }
>(function EmblemBurger({ open, onClick }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={`em-burger cx-emblem${open ? ' is-open' : ''}`}
      aria-expanded={open}
      aria-controls="em-menu"
      aria-label={open ? 'Close menu' : 'Open menu'}
      onClick={onClick}
      data-em-silent
    >
      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="cxEmGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff4cf" />
            <stop offset="0.45" stopColor="#f2c867" />
            <stop offset="1" stopColor="#8a5a14" />
          </linearGradient>
          <radialGradient id="cxEmCore" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#2b2340" />
            <stop offset="0.6" stopColor="#0d0a18" />
            <stop offset="1" stopColor="#05040a" />
          </radialGradient>
          <linearGradient id="cxEmNeon" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f2c867" />
            <stop offset="0.5" stopColor="#3ee8ff" />
            <stop offset="1" stopColor="#ff3d7f" />
          </linearGradient>
          <path id="cxEmSeal" d="M32 32 m-21 0 a21 21 0 1 1 42 0 a21 21 0 1 1 -42 0" />
        </defs>
        <g className="cx-emblem-gear">
          <circle cx="32" cy="32" r="29" fill="none" stroke="url(#cxEmGold)" strokeWidth="3" strokeDasharray="3.2 2.5" />
          <circle cx="32" cy="32" r="26.2" fill="none" stroke="url(#cxEmGold)" strokeWidth="0.9" />
        </g>
        <g className="cx-emblem-seal">
          <text fontSize="6.4" fontWeight="800" letterSpacing="1.6" fill="url(#cxEmNeon)">
            <textPath href="#cxEmSeal">3000 STUDIOS ✦ 3000 STUDIOS ✦</textPath>
          </text>
        </g>
        <circle className="cx-emblem-core" cx="32" cy="32" r="16.5" fill="url(#cxEmCore)" stroke="url(#cxEmGold)" strokeWidth="1.4" />
        <g className="cx-emblem-bars" stroke="url(#cxEmGold)" strokeWidth="2.6" strokeLinecap="round">
          <line className="b1" x1="25" y1="26.5" x2="39" y2="26.5" />
          <line className="b2" x1="25" y1="32" x2="39" y2="32" />
          <line className="b3" x1="25" y1="37.5" x2="39" y2="37.5" />
        </g>
        <circle className="cx-emblem-spark" cx="32" cy="3" r="1.8" fill="#3ee8ff" />
      </svg>
    </button>
  );
});
