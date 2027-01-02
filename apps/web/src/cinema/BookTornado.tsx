import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import type { FullBook } from '../data/storeBooks.full';

/** The 3000 Studios Press catalogue as a 3D tornado: real covers ride a
 *  funnel of spinning bands (wide and slow at the top, tight and fast at the
 *  bottom) that snakes from side to side. Drag or swipe to whip it faster,
 *  tap any cover to buy it. CSS 3D transforms only, one style write per band
 *  per frame, paused off screen and frozen for reduced motion. */

const thumb = (b: FullBook) => b.cover.replace('/covers/books/', '/covers/books/thumb/');

interface Band {
  y: number;
  r: number;
  speed: number;
  items: { book: FullBook; a: number; tilt: number }[];
}

export function BookTornado({ books, title, lead }: { books: FullBook[]; title?: string; lead?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const bandRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dragged = useRef(0);

  const small = typeof window !== 'undefined' && window.innerWidth < 720;
  const bands = useMemo<Band[]>(() => {
    const B = small ? 7 : 8;
    const pool = books.filter((b) => b.stores.length > 0);
    const out: Band[] = [];
    let k = 0;
    const rMax = small ? 170 : 330;
    const rMin = small ? 38 : 60;
    const gap = small ? 62 : 74;
    for (let b = 0; b < B; b++) {
      const f = b / (B - 1);
      const r = rMin + (rMax - rMin) * Math.pow(1 - f, 1.35);
      const n = Math.max(3, Math.round((small ? 9 : 12) * (r / rMax) + 2));
      const items = [];
      for (let i = 0; i < n; i++) {
        const book = pool[(k * 7 + 3) % pool.length];
        k++;
        items.push({ book, a: (i / n) * 360 + b * 17, tilt: ((i * 13 + b * 7) % 11) - 5 });
      }
      out.push({ y: b * gap, r, speed: 14 + f * 46, items });
    }
    return out;
  }, [books, small]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let spin = 0;
    let boost = 0;
    let last = performance.now();
    let raf = 0;
    let visible = false;
    let drag: { x: number; t: number } | null = null;

    const paint = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      boost *= Math.pow(0.08, dt);
      spin += dt;
      const t = now / 1000;
      bands.forEach((band, i) => {
        const el = bandRefs.current[i];
        if (!el) return;
        const angle = spin * band.speed * (1 + boost) + boost * 40 * (1 + i * 0.2);
        const sway = Math.sin(t * 0.9 + i * 0.55) * (small ? 14 : 30) * (i / bands.length + 0.2);
        el.style.transform = `translate3d(${sway.toFixed(1)}px, ${band.y}px, 0) rotateY(${angle.toFixed(2)}deg)`;
      });
    };
    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      paint(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible && !reduced) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    paint(performance.now());
    if (reduced) return;

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false;
      start();
    });
    io.observe(stage);
    const onVis = () => start();
    document.addEventListener('visibilitychange', onVis);

    const onDown = (e: PointerEvent) => {
      dragged.current = 0;
      drag = { x: e.clientX, t: performance.now() };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      dragged.current += Math.abs(dx);
      const dtm = Math.max(8, performance.now() - drag.t);
      boost = Math.min(6, Math.max(-3, boost + (dx / dtm) * 0.9));
      drag = { x: e.clientX, t: performance.now() };
    };
    const onUp = () => {
      drag = null;
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) boost = Math.min(6, boost + Math.abs(e.deltaX) * 0.01);
    };
    stage.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    stage.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      stage.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('wheel', onWheel);
    };
  }, [bands, small]);

  const height = (bands.length - 1) * (small ? 62 : 74) + (small ? 210 : 250);

  return (
    <section className="cx-tornado" aria-label={title ?? 'Book tornado'}>
      {title ? (
        <div className="cx-tornado-copy">
          <span className="em-kicker">3000 Studios Press · 3D</span>
          <h2>{title}</h2>
          {lead ? <p>{lead}</p> : null}
        </div>
      ) : null}
      <div
        ref={stageRef}
        className="cx-tornado-stage"
        onClickCapture={(e) => {
          if (dragged.current > 10) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        style={{ '--cx-th': `${height}px` } as CSSProperties}
      >
        <div className="cx-tornado-glow" aria-hidden="true" />
        <div className="cx-tornado-core">
          {bands.map((band, i) => (
            <div
              key={i}
              ref={(el) => {
                bandRefs.current[i] = el;
              }}
              className="cx-tornado-band"
            >
              {band.items.map(({ book, a, tilt }, j) => (
                <a
                  key={`${book.slug}-${j}`}
                  className="cx-tbook"
                  href={book.stores[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  draggable={false}
                  aria-label={`${book.title}, ${book.price}, buy on ${book.stores[0].name}`}
                  style={{ transform: `rotateY(${a}deg) translateZ(${band.r.toFixed(0)}px) rotateZ(${tilt}deg)` }}
                >
                  <img src={thumb(book)} alt="" loading="lazy" decoding="async" width={168} height={269} draggable={false} />
                  <span className="cx-tbook-price">{book.price}</span>
                </a>
              ))}
            </div>
          ))}
        </div>
        <div className="cx-tornado-debris" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{ '--i': i } as CSSProperties} />
          ))}
        </div>
        <p className="cx-tornado-hint" aria-hidden="true">
          Swipe to spin · tap a cover to buy
        </p>
      </div>
    </section>
  );
}
