import { useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { FULL_BOOKS, FULL_SHELVES, type FullBook, type FullShelfId } from '../data/storeBooks.full';
import { usePrefersReducedMotion } from '../lib/mediaQuery';
import '../styles/spine-rack.css';

/**
 * The Tactile 3D Spine-to-Cover Rack — the flagship showpiece for /books.
 *
 * A dense shelf of ~36 real catalogue books rendered as narrow spines.
 * Moving the pointer across the shelf runs one rAF-throttled handler that
 * writes a Gaussian `--proximity` value onto each spine element; all of the
 * 3D (pull-forward, rotateY toward the viewer, full-cover reveal) is pure
 * CSS driven by that variable, so the riffle never re-renders React and
 * only ever touches compositor properties (transform/opacity).
 *
 * Click / tap a spine to open the quick-inspect panel under the rack with
 * the book's real cover, price and store buy links. Touch devices get a
 * horizontal snap-scroll shelf; prefers-reduced-motion gets a flat grid.
 */

const RACK_COUNT = 36;

/** Muted literary spine tones, with amber / cyan accents in the mix. */
const SPINE_PALETTE = [
  '#5b3a29', '#31435c', '#4a2e3a', '#2e4a3e', '#54423a', '#3c3550',
  '#6b4a26', '#274156', '#503a22', '#3a4a2e', '#5c2e2e', '#2e3a50',
  '#71563a', '#1f4d5a', '#4d3550', '#63512e', '#374f42', '#59324a',
  '#b45309', '#0284c7',
];

/** Genre hue accent per shelf category (tints the inspect panel). */
const CAT_ACCENT: Record<FullShelfId, string> = {
  fiction: '#a855f7',
  mystery: '#e05252',
  kitchen: '#f59e0b',
  christmas: '#e05252',
  coloring: '#34d399',
  kids: '#22d3ee',
  guides: '#008cff',
  openme: '#ff2daa',
  fortune: '#f6d365',
  reference: '#9ca3af',
  exam: '#3df2a8',
};

function slugHash(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function spineColor(book: FullBook): string {
  return SPINE_PALETTE[slugHash(book.slug) % SPINE_PALETTE.length];
}

/** A spread of the real catalogue: an even stride so every shelf shows. */
function rackBooks(): FullBook[] {
  const step = Math.max(1, Math.floor(FULL_BOOKS.length / RACK_COUNT));
  const picked: FullBook[] = [];
  for (let i = 0; i < FULL_BOOKS.length && picked.length < RACK_COUNT; i += step) {
    picked.push(FULL_BOOKS[i]);
  }
  return picked;
}

function shelfLabel(cat: FullShelfId): string {
  return FULL_SHELVES.find((s) => s.id === cat)?.label ?? cat;
}

export function SpineRack() {
  const books = useMemo(() => rackBooks(), []);
  const reducedMotion = usePrefersReducedMotion();
  const [selected, setSelected] = useState<FullBook>(books[0]);
  const shelfRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);

  /* Pointer riffle: one rAF-throttled handler for the whole rack. It maps
   * the pointer's x position to a fractional spine index, then writes each
   * spine's Gaussian proximity (sigma ~1.6 spines) straight to its style. */
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const shelf = shelfRef.current;
    if (!shelf) return;
    const clientX = e.clientX;
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const rect = shelf.getBoundingClientRect();
      const width = rect.width || 1;
      const center = ((clientX - rect.left) / width) * books.length - 0.5;
      const spines = shelf.children;
      for (let i = 0; i < spines.length; i++) {
        const el = spines[i] as HTMLElement;
        const d = i - center;
        const proximity = Math.exp(-(d * d) / (2 * 1.6 * 1.6));
        el.style.setProperty('--proximity', proximity.toFixed(3));
        el.style.zIndex = proximity > 0.55 ? '3' : '1';
      }
    });
  };

  const onPointerLeave = () => {
    const shelf = shelfRef.current;
    if (!shelf) return;
    for (const child of Array.from(shelf.children)) {
      (child as HTMLElement).style.setProperty('--proximity', '0');
    }
  };

  const accent = CAT_ACCENT[selected.cat];

  const inspect = (
    <div
      className="sr-inspect"
      style={{ '--sr-accent': accent } as CSSProperties}
      aria-live="polite"
      aria-label={`Selected book: ${selected.title}`}
    >
      <span className="sr-inspect-cover">
        <img src={selected.cover} alt={`${selected.title} book cover`} width={168} height={252} loading="lazy" decoding="async" />
      </span>
      <div className="sr-inspect-body">
        <span className="sr-inspect-cat">{shelfLabel(selected.cat)}</span>
        <h3>{selected.title}</h3>
        <div>
          <span className="sr-inspect-price">{selected.price}</span>
          <span>by Jeremy Swain · 3000 Studios Press</span>
        </div>
        <div className="sr-inspect-links">
          {selected.stores.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">
              Buy on {s.name}
            </a>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <section className="spine-rack" aria-labelledby="spine-rack-title">
      <div className="spine-rack-head">
        <div>
          <span className="em-kicker">The Spine Rack</span>
          <h2 id="spine-rack-title">Run a finger down the shelf</h2>
        </div>
        <p>
          {books.length} spines from the live catalogue. Riffle across them to pull a cover toward you — tap any
          book to inspect it and buy it at its stores.
        </p>
      </div>

      {reducedMotion ? (
        <>
          <div className="sr-flatgrid" role="list" aria-label="Featured books">
            {books.map((book) => (
              <button
                key={book.slug}
                type="button"
                role="listitem"
                className={`sr-flat${book.slug === selected.slug ? ' is-selected' : ''}`}
                style={{ '--sr-accent': CAT_ACCENT[book.cat] } as CSSProperties}
                onClick={() => setSelected(book)}
                aria-pressed={book.slug === selected.slug}
              >
                <img src={book.cover} alt={`${book.title} book cover`} width={208} height={312} loading="lazy" decoding="async" />
                <span>{book.title}</span>
              </button>
            ))}
          </div>
          {inspect}
        </>
      ) : (
        <>
          <div
            ref={shelfRef}
            className="sr-shelf"
            role="listbox"
            aria-label="Featured books on the spine rack"
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
          >
            {books.map((book, i) => (
              <button
                key={book.slug}
                type="button"
                role="option"
                aria-selected={book.slug === selected.slug}
                className={`sr-spine${book.slug === selected.slug ? ' is-selected' : ''}`}
                style={
                  {
                    '--sr-color': spineColor(book),
                    '--sr-tilt': (slugHash(book.slug) % 5) / 4,
                    '--sr-accent': CAT_ACCENT[book.cat],
                  } as CSSProperties
                }
                onClick={() => setSelected(book)}
                onFocus={() => setSelected(book)}
                aria-label={`${book.title}, ${book.price}. Inspect this book.`}
                data-index={i}
              >
                <span className="sr-spine-title">{book.title}</span>
                <span className="sr-spine-band" aria-hidden="true" />
                <span className="sr-cover" aria-hidden="true">
                  <img src={book.cover} alt="" width={336} height={504} loading="lazy" decoding="async" />
                </span>
              </button>
            ))}
          </div>
          {inspect}
        </>
      )}
    </section>
  );
}
