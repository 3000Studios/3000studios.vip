import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';

export interface RailArrowsProps {
  label: string;
  children: ReactNode;
  className?: string;
}

/**
 * Wraps any horizontal scrollable rail/carousel with crisp desktop clickable
 * left/right arrows. Automatically tracks scroll edges and scrolls smoothly.
 */
export function RailArrows({ label, children, className }: RailArrowsProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const getScroller = useCallback((): HTMLElement | null => {
    const root = wrapRef.current;
    if (!root) return null;
    return (
      root.querySelector<HTMLElement>('.em-rail, .em-door-rail, .ep-rail, [data-rail-scroll]') ??
      (root.firstElementChild as HTMLElement | null)
    );
  }, []);

  const sync = useCallback(() => {
    const el = getScroller();
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 8);
  }, [getScroller]);

  useEffect(() => {
    const el = getScroller();
    if (!el) return;
    const rafId = requestAnimationFrame(sync);
    el.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      ro.disconnect();
    };
  }, [getScroller, sync]);

  const step = (dir: -1 | 1) => {
    const el = getScroller();
    if (!el) return;
    const distance = Math.max(260, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: dir * distance, behavior: 'smooth' });
  };

  return (
    <div ref={wrapRef} className={`vu-rail-shell${className ? ` ${className}` : ''}`} data-rail-arrows={label}>
      <button
        type="button"
        className="vu-rail-arrow vu-rail-arrow--prev"
        onClick={() => step(-1)}
        disabled={!canPrev}
        aria-label={`Scroll ${label} left`}
      >
        <CaretLeft size={20} weight="bold" />
      </button>
      {children}
      <button
        type="button"
        className="vu-rail-arrow vu-rail-arrow--next"
        onClick={() => step(1)}
        disabled={!canNext}
        aria-label={`Scroll ${label} right`}
      >
        <CaretRight size={20} weight="bold" />
      </button>
    </div>
  );
}
