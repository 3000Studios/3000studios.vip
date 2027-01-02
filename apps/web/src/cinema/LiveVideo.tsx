/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';

/** Silent topic loops rendered from studio media
 *  (apps/web/scripts/make_cinema_media.py). */
export type LoopTopic =
  | 'aeropocalypse'
  | 'books'
  | 'library'
  | 'music'
  | 'video'
  | 'podcast'
  | 'apps'
  | 'projects'
  | 'studio'
  | 'shop'
  | 'hire'
  | 'beats'
  | 'home';

export const loopSrc = (t: LoopTopic) => `/media/cinema/loops/${t}.mp4?v=20270102`;
export const loopPoster = (t: LoopTopic) => `/media/cinema/loops/${t}.jpg?v=20270102`;

/** Page → loop used for that page's hero backdrop. */
export function topicForPath(pathname: string): LoopTopic | null {
  const p = pathname.replace(/\/+$/, '') || '/';
  if (p.startsWith('/aeropocalypse') && !p.endsWith('privacy')) return 'aeropocalypse';
  if (p === '/books') return 'books';
  if (p === '/floating-library') return 'library';
  if (p === '/music' || p.startsWith('/song/')) return 'music';
  if (p === '/video' || p === '/live' || p === '/wallpaper') return 'video';
  if (p === '/podcast' || p === '/community') return 'podcast';
  if (p === '/apps') return 'apps';
  if (p === '/projects' || p === '/concepts' || p === '/requests') return 'projects';
  if (p === '/shop' || p === '/vip' || p === '/sponsors') return 'shop';
  if (p.startsWith('/hire')) return 'hire';
  if (p === '/beats') return 'beats';
  if (p === '/blog' || p.startsWith('/blog/daily') || p === '/about' || p === '/contact') return 'studio';
  return null;
}

function motionAllowed(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !conn?.saveData;
}

/** A muted looping video that only downloads once it is near the screen and
 *  only plays while it is on screen. Poster-only for reduced motion and
 *  data-saver visitors. */
export function LiveVideo({
  topic,
  className = '',
  eager = false,
}: {
  topic: LoopTopic;
  className?: string;
  eager?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const inViewRef = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || !motionAllowed()) return;
    let inView = false;
    const sync = () => {
      if (inView && !document.hidden) void v.play().catch(() => undefined);
      else v.pause();
    };
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        inViewRef.current = inView;
        if (inView) setSrc(loopSrc(topic));
        sync();
      },
      { rootMargin: eager ? '600px' : '160px' },
    );
    io.observe(v);
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [topic, eager]);

  return (
    <video
      ref={ref}
      className={`cx-live-video${ready ? ' is-ready' : ''} ${className}`.trim()}
      src={src}
      poster={loopPoster(topic)}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      onCanPlay={(e) => {
        setReady(true);
        const v = e.currentTarget;
        if (inViewRef.current && !document.hidden) void v.play().catch(() => undefined);
        else v.pause();
      }}
    />
  );
}

/** Pointer-follow light for any card: writes --mx / --my (0-100%) and a small
 *  tilt the CSS turns into a raised, lit surface. */
export function useCardLight() {
  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    el.style.setProperty('--rx', `${((0.5 - y) * 8).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((x - 0.5) * 10).toFixed(2)}deg`);
  };
  const onPointerLeave = (e: ReactPointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };
  return { onPointerMove, onPointerLeave };
}

export const cardLightStyle = { '--mx': '50%', '--my': '30%' } as CSSProperties;
