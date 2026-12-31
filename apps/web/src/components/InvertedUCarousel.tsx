import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CaretLeft, CaretRight, Pause, Play } from '@phosphor-icons/react';
import type { PublishedSong } from '../data/publishedSongs';

const FALLBACK_COVER = '/media/official-3000-studios-profile.webp';

export interface InvertedUCarouselProps {
  songs: PublishedSong[];
  isPlaying: (song: PublishedSong) => boolean;
  onTogglePlay: (song: PublishedSong) => void;
}

/**
 * Inverted-U (arch) shaped carousel of songs for the Music Vault.
 * - Continuously auto-scrolls along the inverted-U curve when NOT hovered.
 * - Smoothly pauses on hover (or keyboard focus) and resumes animating when unhovered.
 * - Clickable desktop Left / Right arrows allow manual stepping at any time.
 */
export function InvertedUCarousel({ songs, isPlaying, onTogglePlay }: InvertedUCarouselProps) {
  const items = songs.slice(0, 14);
  const count = items.length;
  const [hovered, setHovered] = useState(false);
  const [offset, setOffset] = useState(0);
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const targetOffsetRef = useRef<number | null>(null);
  const hoveredRef = useRef(false);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (count === 0 || reduced) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!document.hidden) {
        if (targetOffsetRef.current !== null) {
          setOffset((prev) => {
            const target = targetOffsetRef.current!;
            const diff = target - prev;
            if (Math.abs(diff) < 0.008) {
              targetOffsetRef.current = null;
              return ((target % count) + count) % count;
            }
            return prev + diff * Math.min(1, dt * 8);
          });
        } else if (!hoveredRef.current) {
          // Smooth continuous auto-scroll when not hovered
          setOffset((prev) => (prev + dt * 0.42) % count);
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [count, reduced]);

  if (count === 0) return null;

  const stepBy = (delta: number) => {
    if (reduced) {
      setOffset((prev) => (((Math.round(prev) + delta) % count) + count) % count);
      return;
    }
    const base = targetOffsetRef.current ?? offset;
    targetOffsetRef.current = Math.round(base) + delta;
  };

  // Determine which song is currently closest to the top apex of the inverted-U
  const activeIdx = ((Math.round(offset) % count) + count) % count;
  const activeSong = items[activeIdx];

  return (
    <section
      className={`vu-arch-section${hovered ? ' is-paused' : ' is-running'}`}
      aria-label="Inverted-U auto-scrolling song carousel"
      data-arch-carousel="true"
      data-carousel-state={hovered || reduced ? 'paused' : 'running'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHovered(false);
        }
      }}
    >
      <div className="vu-arch-head">
        <div>
          <span className="vu-arch-kicker">3000 Studios Rotation</span>
          <h2>Now Spinning</h2>
        </div>
        <div className="vu-arch-controls">
          <span className="vu-arch-status" aria-live="polite">
            <i />
            {reduced ? 'Browse the music' : hovered ? 'Take a closer look' : 'Discover the music'}
          </span>
          <button
            type="button"
            className="vu-arch-btn"
            onClick={() => stepBy(-1)}
            aria-label="Previous song in arch carousel"
          >
            <CaretLeft size={18} weight="bold" />
          </button>
          <button
            type="button"
            className="vu-arch-btn"
            onClick={() => stepBy(1)}
            aria-label="Next song in arch carousel"
          >
            <CaretRight size={18} weight="bold" />
          </button>
        </div>
      </div>

      <div className="vu-arch-stage">
        <svg className="vu-arch-guide" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M 40 280 Q 500 -45 960 280"
            fill="none"
            stroke="url(#vuArchGrad)"
            strokeWidth="2"
            strokeDasharray="6 8"
          />
          <defs>
            <linearGradient id="vuArchGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(62,232,255,0.06)" />
              <stop offset="50%" stopColor="rgba(242,200,103,0.55)" />
              <stop offset="100%" stopColor="rgba(155,107,255,0.06)" />
            </linearGradient>
          </defs>
        </svg>

        <div className="vu-arch-track">
          {items.map((song, idx) => {
            // Signed shortest circular distance from current offset
            let rel = idx - offset;
            while (rel > count / 2) rel -= count;
            while (rel < -count / 2) rel += count;

            const visible = Math.abs(rel) <= 3.6;
            const norm = rel / 3.2; // -1 .. +1 across the visible inverted-U
            // Inverted-U geometry: apex at center (y = 0), curving DOWN at left & right edges
            const xPct = norm * 44; // -44% to +44% from center
            const yPx = Math.pow(norm, 2) * 155; // parabolic downward arch (inverted U!)
            const rotDeg = norm * 24;
            const scale = Math.max(0.68, 1.08 - Math.abs(norm) * 0.34);
            const opacity = visible ? Math.max(0, 1 - Math.max(0, Math.abs(rel) - 2.6)) : 0;
            const zIndex = Math.round(50 - Math.abs(rel) * 10);
            const playing = isPlaying(song);
            const isApex = Math.abs(rel) < 0.45;

            return (
              <article
                key={song.slug}
                className={`vu-arch-card${isApex ? ' is-apex' : ''}${playing ? ' is-playing' : ''}`}
                style={{
                  transform: `translate3d(calc(-50% + ${xPct}vw), ${yPx.toFixed(1)}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                  opacity: opacity.toFixed(3),
                  zIndex,
                  pointerEvents: opacity > 0.25 ? 'auto' : 'none',
                }}
              >
                <button
                  type="button"
                  className="vu-arch-cover"
                  onClick={() => onTogglePlay(song)}
                  aria-label={`${playing ? 'Pause' : 'Play'} ${song.title} 1-minute preview`}
                >
                  <img
                    src={song.cover || FALLBACK_COVER}
                    alt={`${song.title} artwork`}
                    width={240}
                    height={240}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="vu-arch-play">
                    {playing ? <Pause size={20} weight="fill" /> : <Play size={20} weight="fill" />}
                  </span>
                </button>
                <div className="vu-arch-meta">
                  <Link to={`/song/${song.slug}`} className="vu-arch-title">
                    {song.title}
                  </Link>
                  <span>1:00 Preview</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {activeSong && (
        <div className="vu-arch-spotlight">
          <span>In the spotlight:</span>
          <Link to={`/song/${activeSong.slug}`}>{activeSong.title} →</Link>
        </div>
      )}
    </section>
  );
}
