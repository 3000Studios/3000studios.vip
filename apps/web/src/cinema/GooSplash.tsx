import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';

/** Gooey splatter that bursts out of the emblem burger whenever the menu
 *  opens or closes. A short-lived layer: liquid blobs fly out under an SVG
 *  "goo" filter, splat across the screen, then melt away and drip off while
 *  the menu irises in underneath. Pure CSS transforms, no canvas. */

type Phase = 'idle' | 'open' | 'close';

const BLOBS = 16;

export function GooSplash({
  open,
  anchor,
  reduced,
}: {
  open: boolean;
  anchor: RefObject<HTMLElement | null>;
  reduced: boolean;
}) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const [run, setRun] = useState(0);
  const first = useRef(true);

  const blobs = useMemo(
    () =>
      Array.from({ length: BLOBS }, (_, i) => {
        const a = (i / BLOBS) * Math.PI * 2 + (i % 3) * 0.35;
        const reach = 0.35 + ((i * 37) % 11) / 14;
        return {
          dx: Math.cos(a) * reach,
          dy: Math.sin(a) * reach + 0.08,
          s: 1.6 + ((i * 53) % 9) / 3,
          d: (i % 5) * 0.025,
          hue: i % 3,
        };
      }),
    [],
  );

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) return;
    const r = anchor.current?.getBoundingClientRect();
    const x = r ? r.left + r.width / 2 : window.innerWidth - 40;
    const y = r ? r.top + r.height / 2 : 40;
    document.documentElement.style.setProperty('--cx-ox', `${x}px`);
    document.documentElement.style.setProperty('--cx-oy', `${y}px`);
    const f = requestAnimationFrame(() => {
      setOrigin({ x, y });
      setPhase(open ? 'open' : 'close');
      setRun((n) => n + 1);
    });
    const t = window.setTimeout(() => setPhase('idle'), open ? 1150 : 950);
    return () => {
      cancelAnimationFrame(f);
      window.clearTimeout(t);
    };
  }, [open, anchor, reduced]);

  if (phase === 'idle') return null;
  const span = Math.hypot(window.innerWidth, window.innerHeight);

  return (
    <div
      key={run}
      className={`cx-goo cx-goo--${phase}`}
      aria-hidden="true"
      style={{ '--ox': `${origin.x}px`, '--oy': `${origin.y}px`, '--span': `${span}px` } as CSSProperties}
    >
      <svg className="cx-goo-defs" width="0" height="0">
        <filter id="cx-goo-filter">
          <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b" />
          <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11" result="g" />
          <feComposite in="SourceGraphic" in2="g" operator="atop" />
        </filter>
      </svg>
      <div className="cx-goo-stage">
        <i className="cx-goo-core" />
        {blobs.map((b, i) => (
          <i
            key={i}
            className={`cx-goo-b h${b.hue}`}
            style={
              {
                '--dx': `${b.dx * span * 0.5}px`,
                '--dy': `${b.dy * span * 0.5}px`,
                '--s': b.s,
                '--d': `${b.d}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
