import { useEffect, useState, type ReactNode } from 'react';

export type SpotlightItem = {
  key: string;
  kind: string;
  title: string;
  price?: string;
  image?: string;
  imageAlt: string;
  action: ReactNode;
};

/**
 * Product spotlight: cycles real products every 5 seconds. Pauses on
 * hover/focus; under prefers-reduced-motion the first card stays static.
 */
export function SpotlightRotator({ items }: { items: SpotlightItem[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % items.length), 5000);
    return () => window.clearInterval(id);
  }, [paused, items.length]);

  if (items.length === 0) return null;
  const item = items[Math.min(index, items.length - 1)];

  return (
    <div
      className="em-spotlight"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-label="Featured products"
    >
      <article className="em-spot-card" key={item.key}>
        {item.image && (
          <span className="em-spot-art">
            <img src={item.image} alt={item.imageAlt} width={320} height={320} loading="lazy" decoding="async" />
          </span>
        )}
        <span className="em-spot-kind">{item.kind}</span>
        <b className="em-spot-title">{item.title}</b>
        {item.price && <span className="em-spot-price">{item.price}</span>}
        <span className="em-spot-action">{item.action}</span>
      </article>
      <div className="em-spot-dots" role="tablist" aria-label="Choose spotlight product">
        {items.map((it, i) => (
          <button
            key={it.key}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={it.title}
            className={i === index ? 'is-on' : undefined}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}
