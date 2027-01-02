import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { LiveVideo } from '../cinema/LiveVideo';
import { Link } from 'react-router-dom';
import { CaretLeft, CaretRight, ArrowSquareOut, X, Pause, Play } from '@phosphor-icons/react';
import { PublicLayoutV2 } from '../v2/PublicLayoutV2';
import { FULL_BOOKS, FULL_SHELVES, type FullBook, type FullShelfId } from '../data/storeBooks.full';
import './floatingLibrary.css';

const ORBIT_PAGE_SIZE = 24;

const SHELF_LABEL: Record<FullShelfId, string> = FULL_SHELVES.reduce(
  (acc, s) => {
    acc[s.id] = s.label;
    return acc;
  },
  {} as Record<FullShelfId, string>,
);

/**
 * The Floating Library: books visibly swirling in 3D concentric orbital rings
 * around the 3000 Studios Press cosmos. Hovering any ring pauses its swirl so
 * visitors can inspect and click any book to open its detail card and store links.
 */
export function FloatingLibraryPage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [shelf, setShelf] = useState<'all' | FullShelfId>('all');
  const [query, setQuery] = useState('');
  const [orbitPage, setOrbitPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<FullBook | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FULL_BOOKS.filter((b) => {
      if (shelf !== 'all' && b.cat !== shelf) return false;
      if (q && !b.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [shelf, query]);

  const totalOrbitPages = Math.max(1, Math.ceil(filtered.length / ORBIT_PAGE_SIZE));
  const safePage = Math.min(orbitPage, totalOrbitPages - 1);

  const orbitBooks = useMemo(() => {
    const start = safePage * ORBIT_PAGE_SIZE;
    return filtered.slice(start, start + ORBIT_PAGE_SIZE);
  }, [filtered, safePage]);

  // Split active orbit books across 3 concentric swirling rings (inner 6, mid 8, outer 10)
  const rings = useMemo(() => {
    const inner = orbitBooks.slice(0, 6);
    const mid = orbitBooks.slice(6, 14);
    const outer = orbitBooks.slice(14, 24);
    return [
      { id: 'inner', books: inner, radius: 'min(23vw, 175px)', dur: '28s', dir: 'normal' as const },
      { id: 'mid', books: mid, radius: 'min(36vw, 290px)', dur: '42s', dir: 'reverse' as const },
      { id: 'outer', books: outer, radius: 'min(47vw, 405px)', dur: '58s', dir: 'normal' as const },
    ].filter((r) => r.books.length > 0);
  }, [orbitBooks]);

  // Subtle 3D pointer parallax on the swirling cosmos stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    };
    const loop = () => {
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      stage.style.setProperty('--fl-tilt-x', `${(-cy * 10).toFixed(2)}deg`);
      stage.style.setProperty('--fl-tilt-y', `${(cx * 12).toFixed(2)}deg`);
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Close book detail modal on Escape
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const stepSelected = (delta: -1 | 1) => {
    if (!selected || filtered.length === 0) return;
    const idx = filtered.findIndex((b) => b.slug === selected.slug);
    if (idx < 0) return;
    const next = filtered[(idx + delta + filtered.length) % filtered.length];
    if (next) setSelected(next);
  };

  return (
    <PublicLayoutV2>
      <div className="fl-page" data-floating-library="swirling">
        <div className="fl-stars" aria-hidden="true" />
        <div className="fl-stars2" aria-hidden="true" />

        <header className="fl-head cx-has-herovideo">
          <div className="cx-herovideo" aria-hidden="true">
            <LiveVideo topic="library" eager />
          </div>
          <span className="fl-kicker">3000 Studios Press · A world of stories</span>
          <h1>The Floating Library</h1>
          <p>
            {FULL_BOOKS.length} books floating through the night sky — the complete collection by Jeremy
            William Swain. Hover over the books to take a closer look, then choose one to find your next read. Prefer
            shelves? Visit <Link to="/books">Books</Link>.
          </p>

          <div className="fl-toolbar">
            <label className="fl-search">
              <span className="em-sr">Search books</span>
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOrbitPage(0);
                }}
                placeholder="Search for a book by title..."
              />
            </label>

            <div className="fl-orbit-nav">
              <button
                type="button"
                className="fl-ctrl-btn"
                onClick={() => setOrbitPage((p) => (p - 1 + totalOrbitPages) % totalOrbitPages)}
                aria-label="Previous swirling orbit set"
              >
                <CaretLeft size={16} weight="bold" />
              </button>
              <span className="fl-orbit-count">
                Page {safePage + 1} / {totalOrbitPages} ({filtered.length} books)
              </span>
              <button
                type="button"
                className="fl-ctrl-btn"
                onClick={() => setOrbitPage((p) => (p + 1) % totalOrbitPages)}
                aria-label="Next swirling orbit set"
              >
                <CaretRight size={16} weight="bold" />
              </button>
              <button
                type="button"
                className="fl-ctrl-btn fl-ctrl-btn--wide"
                onClick={() => setPaused((v) => !v)}
                aria-pressed={paused}
              >
                {paused ? <Play size={14} weight="fill" /> : <Pause size={14} weight="fill" />}
                <span>{paused ? 'Resume' : 'Pause'}</span>
              </button>
            </div>
          </div>

          <div className="fl-shelves" role="group" aria-label="Filter by book genre">
            <button
              type="button"
              className={shelf === 'all' ? 'is-active' : undefined}
              onClick={() => {
                setShelf('all');
                setOrbitPage(0);
              }}
            >
              All ({FULL_BOOKS.length})
            </button>
            {FULL_SHELVES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={shelf === s.id ? 'is-active' : undefined}
                onClick={() => {
                  setShelf(s.id);
                  setOrbitPage(0);
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </header>

        {/* Swirling 3D Orbital Cosmos */}
        <section
          className={`fl-vortex-wrap${paused ? ' is-paused' : ''}`}
          aria-label="Swirling orbital books"
          data-swirl-state={paused ? 'paused' : 'swirling'}
        >
          <div ref={stageRef} className="fl-vortex">
            <div className="fl-core" aria-hidden="true">
              <span>3000</span>
              <small>PRESS</small>
            </div>

            {rings.map((ring) => (
              <div
                key={ring.id}
                className={`fl-ring fl-ring--${ring.id}`}
                style={
                  {
                    '--fl-radius': ring.radius,
                    '--fl-dur': ring.dur,
                    '--fl-dir': ring.dir,
                  } as CSSProperties
                }
              >
                {ring.books.map((book, idx) => {
                  const angle = (360 / ring.books.length) * idx;
                  return (
                    <button
                      key={book.slug}
                      type="button"
                      className={`fl-orbit-book${selected?.slug === book.slug ? ' is-selected' : ''}`}
                      style={{ '--fl-angle': `${angle.toFixed(1)}deg` } as CSSProperties}
                      onClick={() => setSelected(book)}
                      aria-label={`Select ${book.title} (${book.price})`}
                    >
                      <span className="fl-orbit-card">
                        <img
                          src={book.cover}
                          alt={`${book.title} book cover`}
                          width={160}
                          height={240}
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="fl-orbit-label">
                          <b>{book.title}</b>
                          <small>{book.price}</small>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          {orbitBooks.length === 0 && (
            <p className="fl-empty">No books match your search. Clear the search to see all {FULL_BOOKS.length} books.</p>
          )}
        </section>

        {/* Full Drifting Sky Grid (also selectable) */}
        <section className="fl-sky-section" aria-label="All matching books">
          <h2 className="fl-subhead">Choose a book to learn more ({filtered.length} titles)</h2>
          <div className="fl-sky">
            {filtered.slice(0, 60).map((b, i) => (
              <button
                key={b.slug}
                type="button"
                className={`fl-book fl-d${i % 3}`}
                style={{ '--fl-d': `${(i % 10) * 0.6}s`, '--fl-t': `${7 + (i % 4)}s` } as CSSProperties}
                onClick={() => setSelected(b)}
                title={`${b.title} — ${b.price}`}
              >
                <img src={b.cover} alt={`${b.title} book cover`} width={220} height={330} loading="lazy" decoding="async" />
                <span>{b.title}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Selected Book Detail Modal */}
        {selected && (
          <div
            className="fl-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fl-modal-title"
            data-book-modal="open"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelected(null);
            }}
          >
            <div className="fl-modal">
              <button
                type="button"
                className="fl-modal-close"
                onClick={() => setSelected(null)}
                aria-label="Close book details"
              >
                <X size={20} weight="bold" />
              </button>
              <div className="fl-modal-body">
                <img
                  className="fl-modal-cover"
                  src={selected.cover}
                  alt={`${selected.title} book cover`}
                  width={320}
                  height={480}
                />
                <div className="fl-modal-info">
                  <span className="fl-modal-cat">{SHELF_LABEL[selected.cat] ?? '3000 Studios Press'}</span>
                  <h2 id="fl-modal-title">{selected.title}</h2>
                  <p className="fl-modal-price">{selected.price}</p>
                  <p className="fl-modal-author">By Jeremy William Swain · 3000 Studios Press</p>
                  <div className="fl-modal-stores">
                    {selected.stores.map((store) => (
                      <a
                        key={store.url}
                        href={store.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fl-store-btn"
                      >
                        <span>Buy on {store.name}</span>
                        <ArrowSquareOut size={16} weight="bold" />
                      </a>
                    ))}
                  </div>
                  <div className="fl-modal-nav">
                    <button type="button" className="fl-ctrl-btn" onClick={() => stepSelected(-1)} aria-label="Previous book">
                      <CaretLeft size={16} weight="bold" /> Previous Book
                    </button>
                    <button type="button" className="fl-ctrl-btn" onClick={() => stepSelected(1)} aria-label="Next book">
                      Next Book <CaretRight size={16} weight="bold" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <footer className="fl-foot">
          <p>© 3000 Studios. Books by Jeremy William Swain, published by Jeremy Swain under the 3000 Studios Press imprint.</p>
        </footer>
      </div>
    </PublicLayoutV2>
  );
}
