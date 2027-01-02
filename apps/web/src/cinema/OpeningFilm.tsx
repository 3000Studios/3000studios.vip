/* eslint-disable react-refresh/only-export-components */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';

/** One-minute 3000 Studios opening film (Boss order, 2027-01-02).
 *  Plays full screen the first time someone lands on the site in a session,
 *  on every public page except legal, post and owner pages. Muted autoplay
 *  is the browser rule, so it tries sound first and falls back to a
 *  "Tap for sound" button. Skip, sound and Escape always work. */

export const FILM_SESSION_KEY = '3000_opening_film_seen_v1';
/* The older 8 s canvas opener checks this key; setting it keeps the two from
   stacking on the home page. */
const LEGACY_OPENER_KEY = '3000_opener_seen_v1';
export const FILM_EVENT = '3000:opening-film';

const FILM = {
  wide: '/media/cinema/opening-film-16x9.mp4?v=20270102',
  tall: '/media/cinema/opening-film-9x16.mp4?v=20270102',
  posterWide: '/media/cinema/opening-film-poster.jpg?v=20270102',
  posterTall: '/media/cinema/opening-film-poster-9x16.jpg?v=20270102',
};

const SKIP_PATHS = [
  /^\/(privacy|privacy-policy|terms|copyright|cookies|disclaimer|shipping|returns)\/?$/,
  /^\/blog\/.+/,
  /^\/song\/.+/,
  /^\/(admin|vault|agent|command-deck|office|go-live)/,
  /privacy\/?$/,
];

const BOT_UA = /bot|crawler|spider|slurp|mediapartners|adsbot|lighthouse|facebookexternalhit|linkedinbot|embedly|preview/i;

function seen(): boolean {
  try {
    return window.sessionStorage.getItem(FILM_SESSION_KEY) === '1';
  } catch {
    return true;
  }
}

function markSeen() {
  try {
    window.sessionStorage.setItem(FILM_SESSION_KEY, '1');
    window.sessionStorage.setItem(LEGACY_OPENER_KEY, '1');
  } catch {
    /* private mode: nothing to remember */
  }
}

export function shouldAutoPlayFilm(pathname: string): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('no-opener') === '1' || params.get('no-film') === '1') return false;
  if (params.get('film') === '1') return true;
  if (BOT_UA.test(navigator.userAgent || '')) return false;
  if (SKIP_PATHS.some((r) => r.test(pathname))) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return false;
  return !seen();
}

/** Ask the film to play again from anywhere (the home hero's replay button). */
export function replayOpeningFilm() {
  window.dispatchEvent(new Event(FILM_EVENT));
}

export function OpeningFilm() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(() => shouldAutoPlayFilm(pathname));
  const [leaving, setLeaving] = useState(false);
  const [muted, setMuted] = useState(true);
  const [needsTap, setNeedsTap] = useState(false);
  const [progress, setProgress] = useState(0);
  const [tall] = useState(() => typeof window !== 'undefined' && window.innerHeight > window.innerWidth * 1.05);
  const videoRef = useRef<HTMLVideoElement>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const onReplay = () => {
      doneRef.current = false;
      setLeaving(false);
      setProgress(0);
      setOpen(true);
    };
    window.addEventListener(FILM_EVENT, onReplay);
    return () => window.removeEventListener(FILM_EVENT, onReplay);
  }, []);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    markSeen();
    videoRef.current?.pause();
    setLeaving(true);
    window.setTimeout(() => {
      setOpen(false);
      setLeaving(false);
    }, 900);
  }, []);

  /* Start playback: sound first, muted if the browser says no. */
  useEffect(() => {
    if (!open) return;
    markSeen();
    const v = videoRef.current;
    if (!v) return;
    let cancelled = false;
    v.currentTime = 0;
    v.muted = false;
    v.volume = 0.9;
    v.play()
      .then(() => {
        if (!cancelled) {
          setMuted(false);
          setNeedsTap(false);
        }
      })
      .catch(() => {
        if (cancelled) return;
        v.muted = true;
        setMuted(true);
        setNeedsTap(true);
        v.play().catch(() => setNeedsTap(true));
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  /* Lock page scroll and wire Escape while the film is up. */
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    html.classList.add('cx-film-on');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      html.style.overflow = prev;
      html.classList.remove('cx-film-on');
      window.removeEventListener('keydown', onKey);
    };
  }, [open, finish]);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    const next = !v.muted;
    v.muted = next;
    setMuted(next);
    setNeedsTap(false);
    if (v.paused) void v.play().catch(() => undefined);
  };

  if (!open) return null;

  return createPortal(
    <div
      className={`cx-film${leaving ? ' is-leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="3000 Studios opening film"
    >
      <video
        ref={videoRef}
        className="cx-film-video"
        src={tall ? FILM.tall : FILM.wide}
        poster={tall ? FILM.posterTall : FILM.posterWide}
        playsInline
        preload="auto"
        onEnded={finish}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration) setProgress(v.currentTime / v.duration);
        }}
        onError={finish}
        aria-label="A one-minute showcase of 3000 Studios games, books, music, podcast, stores and services"
      />
      <div className="cx-film-scrim" aria-hidden="true" />
      <div className="cx-film-top">
        <span className="cx-film-badge">
          <i aria-hidden="true" /> 3000 Studios · Opening Film
        </span>
        <div className="cx-film-actions">
          <button type="button" className="cx-film-btn" onClick={toggleSound} aria-pressed={!muted}>
            {muted ? 'Sound on' : 'Sound off'}
          </button>
          <button type="button" className="cx-film-btn cx-film-skip" onClick={finish}>
            Skip intro <span aria-hidden="true">›››</span>
          </button>
        </div>
      </div>
      {needsTap && (
        <button type="button" className="cx-film-tap" onClick={toggleSound}>
          <span className="cx-film-tap-wave" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          Tap for sound
        </button>
      )}
      <div className="cx-film-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>,
    document.body,
  );
}
