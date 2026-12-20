import { useEffect, useRef, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { PublicLayoutV2 } from '../v2/PublicLayoutV2';
import { FULL_BOOKS } from '../data/storeBooks.full';
import './floatingLibrary.css';

/**
 * The Floating Library: the whole live 3000 Studios Press catalogue adrift
 * in a night sky. Covers float at three depths with a gentle bob; the whole
 * sky tilts with the pointer (eased rAF parallax, off under reduced motion).
 * Ported from the staged floating-library design (2026-12-19 package).
 */
export function FloatingLibraryPage() {
  const skyRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const sky = skyRef.current;
    if (!sky) return;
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
      cx += (tx - cx) * 0.045;
      cy += (ty - cy) * 0.045;
      sky.style.transform = `rotateY(${cx * 3.2}deg) rotateX(${-cy * 2.4}deg)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <PublicLayoutV2>
      <div className="fl-page">
        <div className="fl-stars" aria-hidden="true" />
        <div className="fl-stars2" aria-hidden="true" />
        <header className="fl-head">
          <span className="fl-kicker">3000 Studios Press</span>
          <h1>The Floating Library</h1>
          <p>
            {FULL_BOOKS.length} books adrift in the night sky over the studio — the whole live catalogue of Jeremy
            William Swain. Hover or tap any cover to see its title; follow it through to buy the book. Prefer shelves?
            Visit <Link to="/books">Books</Link>.
          </p>
        </header>
        <main className="fl-sky" ref={skyRef}>
          {FULL_BOOKS.map((b, i) => (
            <a
              key={b.slug}
              className={`fl-book fl-d${i % 3}`}
              style={{ '--fl-d': `${(i % 10) * 0.7}s`, '--fl-t': `${7 + (i % 4)}s` } as CSSProperties}
              href={b.stores[0].url}
              target="_blank"
              rel="noopener noreferrer"
              title={`${b.title} — ${b.price}`}
            >
              <img src={b.cover} alt={`${b.title} book cover`} width={440} height={660} loading="lazy" decoding="async" />
              <span>{b.title}</span>
            </a>
          ))}
        </main>
        <footer className="fl-foot">
          <p>© 3000 Studios. Books by Jeremy William Swain, published by Jeremy Swain under the 3000 Studios Press imprint.</p>
        </footer>
      </div>
    </PublicLayoutV2>
  );
}
