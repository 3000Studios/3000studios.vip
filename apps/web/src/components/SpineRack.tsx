import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';
import { usePrefersReducedMotion } from '../lib/mediaQuery';
import type { FullBook } from '../data/storeBooks.full';
import '../styles/spine-rack.css';

/* SpineRack — the flagship showpiece.
   Books stand as spines on a shelf inside one perspective container. As the
   pointer (or a finger) moves along the rack, a Gaussian falloff turns the
   spine under it to face the viewer and leans its neighbours, so a cover
   "rises" out of the row. Only transform/opacity animate (compositor), the
   pointer is read once per frame, and prefers-reduced-motion switches the rack
   to a flat cover grid with no tilt. Every book shown is a real catalogue entry. */

const SPINE_HUES = [28, 14, 42, 200, 152, 262, 340, 48, 188, 8];

function spineHue(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) | 0;
  return SPINE_HUES[Math.abs(h) % SPINE_HUES.length];
}

type Props = {
  books: FullBook[];
  limit?: number;
  label?: string;
};

export function SpineRack({ books, limit, label = 'Book rack' }: Props) {
  const reduced = usePrefersReducedMotion();
  const list = limit ? books.slice(0, limit) : books;
  const rackRef = useRef<HTMLUListElement | null>(null);
  const raf = useRef(0);
  const pending = useRef<number | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set());
  const markSeen = useCallback((slug: string) => {
    setSeen((prev) => (prev.has(slug) ? prev : new Set(prev).add(slug)));
  }, []);

  const apply = useCallback(() => {
    raf.current = 0;
    const rack = rackRef.current;
    if (!rack) return;
    const x = pending.current;
    const items = rack.children;
    let bestIdx = -1;
    let bestLift = 0.4;
    for (let i = 0; i < items.length; i++) {
      const el = items[i] as HTMLElement;
      if (x === null) {
        el.style.setProperty('--lift', '0');
        el.style.setProperty('--lean', '0');
        el.style.zIndex = '1';
        delete el.dataset.peak;
        continue;
      }
      const r = el.getBoundingClientRect();
      const c = r.left + r.width / 2;
      const d = (x - c) / 46;
      const lift = Math.exp(-(d * d) / 2.2);
      el.style.setProperty('--lift', lift.toFixed(3));
      el.style.setProperty('--lean', (Math.max(-1, Math.min(1, d)) * (1 - lift)).toFixed(3));
      el.style.zIndex = lift > 0.2 ? '5' : '1';
      delete el.dataset.peak;
      if (lift > bestLift) {
        bestLift = lift;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      const peak = items[bestIdx] as HTMLElement;
      peak.dataset.peak = '1';
      peak.style.zIndex = '30';
      if (peak.dataset.book) markSeen(peak.dataset.book);
    }
  }, [markSeen]);

  const schedule = (x: number | null) => {
    pending.current = x;
    if (!raf.current) raf.current = requestAnimationFrame(apply);
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onMove = (e: PointerEvent<HTMLUListElement>) => {
    if (reduced) return;
    schedule(e.clientX);
  };
  const onLeave = () => schedule(null);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, slug: string) => {
    if (e.key === 'Escape') setOpen(null);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const next = (e.currentTarget.parentElement as HTMLElement | null)?.[e.key === 'ArrowRight' ? 'nextElementSibling' : 'previousElementSibling'];
      (next?.querySelector('button') as HTMLButtonElement | null)?.focus();
    }
    void slug;
  };

  const active = list.find((b) => b.slug === open) ?? null;

  return (
    <div className={`sr-wrap${reduced ? ' sr-flat' : ''}`}>
      <ul
        ref={rackRef}
        className="sr-rack"
        aria-label={label}
        onPointerEnter={onMove}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onPointerCancel={onLeave}
      >
        {list.map((b, i) => (
          <li
            key={b.slug}
            className="sr-item"
            data-book={b.slug}
          >
            <button
              type="button"
              className="sr-spine"
              style={{ '--hue': spineHue(b.slug), '--h': `${86 + ((i * 7) % 14)}%` } as CSSProperties}
              aria-expanded={open === b.slug}
              aria-controls="sr-panel"
              aria-label={`${b.title}, ${b.price}. Open details`}
              onClick={() => setOpen(open === b.slug ? null : b.slug)}
              onFocus={() => {
                const el = rackRef.current?.children[i] as HTMLElement | undefined;
                if (el && !reduced) {
                  el.style.setProperty('--lift', '1');
                  el.dataset.peak = '1';
                  el.style.zIndex = '30';
                  markSeen(b.slug);
                }
              }}
              onBlur={() => {
                const el = rackRef.current?.children[i] as HTMLElement | undefined;
                if (el) {
                  el.style.setProperty('--lift', '0');
                  delete el.dataset.peak;
                  el.style.zIndex = '1';
                }
              }}
              onKeyDown={(e) => onKey(e, b.slug)}
            >
              <span className="sr-face sr-face--spine" aria-hidden="true">
                <span className="sr-spine-title">{b.title}</span>
              </span>
              <span className="sr-face sr-face--cover" aria-hidden="true">
                <img src={reduced || seen.has(b.slug) ? b.cover : undefined} alt="" width={320} height={480} loading="lazy" decoding="async" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div id="sr-panel" className="sr-panel" role="region" aria-label="Book details" aria-live="polite" hidden={!active}>
        {active && (
          <>
            <img src={active.cover} alt={`${active.title} cover`} width={160} height={240} decoding="async" />
            <div className="sr-panel-body">
              <b>{active.title}</b>
              <span className="sr-price">{active.price}</span>
              <span className="sr-buy">
                {active.stores.map((s) => (
                  <a key={s.url} className="em-btn em-btn--ghost" href={s.url} target="_blank" rel="noopener noreferrer">
                    Buy on {s.name}
                  </a>
                ))}
              </span>
              <button type="button" className="sr-close" onClick={() => setOpen(null)}>
                Close
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
