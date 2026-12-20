import { useEffect, useRef, useState } from 'react';

export type TickerStat = { value: number; label: string };

function useCountUp(target: number, start: boolean, duration = 1400) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      const raf = requestAnimationFrame(() => setValue(target));
      return () => cancelAnimationFrame(raf);
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, target, duration]);
  return value;
}

function Stat({ value, label, start }: TickerStat & { start: boolean }) {
  const shown = useCountUp(value, start);
  return (
    <span className="em-ticker-stat">
      <b>{shown}</b>
      {label}
    </span>
  );
}

/** Empire ticker: real catalogue counts, counted up once when first seen. */
export function EmpireTicker({ stats }: { stats: TickerStat[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      const raf = requestAnimationFrame(() => setStart(true));
      return () => cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStart(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="em-ticker" ref={ref} aria-label="3000 Studios catalogue at a glance">
      {stats.map((s) => (
        <Stat key={s.label} {...s} start={start} />
      ))}
    </div>
  );
}
