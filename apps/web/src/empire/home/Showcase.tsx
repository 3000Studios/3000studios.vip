import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { BLOG_ARTICLES } from '../../data/blogArticles';
import './showcase.css';
import { LiveVideo, useCardLight, cardLightStyle, type LoopTopic } from '../../cinema/LiveVideo';
import { replayOpeningFilm } from '../../cinema/OpeningFilm';

const SCENE_TOPIC: Record<string, LoopTopic> = {
  flight: 'aeropocalypse',
  press: 'books',
  sound: 'music',
  film: 'video',
  podcast: 'podcast',
  code: 'apps',
  network: 'projects',
  library: 'library',
  store: 'shop',
  build: 'hire',
};

const WORK = [
  {
    name: 'Aeropocalypse: Online',
    type: 'Games',
    scene: 'flight',
    mark: '01',
    to: '/aeropocalypse',
    label: 'Enter the flight deck',
    copy: 'Portrait aerial combat, a fighter hangar, and boss encounters. Explore the game and its official Google Play link.',
  },
  {
    name: '3000 Studios Press',
    type: 'Books',
    scene: 'press',
    mark: '02',
    to: '/books',
    label: 'Explore the bookshelf',
    copy: 'Discover fiction, practical guides, and illustrated titles. Browse real covers, book descriptions, and the store linked to each edition.',
  },
  {
    name: 'The Music Vault',
    type: 'Sound',
    scene: 'sound',
    mark: '03',
    to: '/music',
    label: 'Find your next listen',
    copy: 'Released 3000 Studios tracks, previews, and official listening destinations. Choose your platform and hear the full release there.',
  },
  {
    name: 'Official Music Videos',
    type: 'Film',
    scene: 'film',
    mark: '04',
    to: '/video',
    label: 'Open the screening room',
    copy: 'The visual side of the catalog: official videos and release artwork, with direct paths to the artist channel.',
  },
  {
    name: '3000 Studios Podcast',
    type: 'Sound',
    scene: 'podcast',
    mark: '05',
    to: '/podcast',
    label: 'Browse the episodes',
    copy: 'Episode descriptions and listening links bring the studio conversation together in one place. Pick an episode before you press play.',
  },
  {
    name: 'Apps & Experiments',
    type: 'Code',
    scene: 'code',
    mark: '06',
    to: '/apps',
    label: 'Step inside the lab',
    copy: 'Explore the studio’s software catalog, audio tools, and interactive experiments. Each listing explains its purpose and available access.',
  },
  {
    name: 'Engineering Projects',
    type: 'Code',
    scene: 'network',
    mark: '07',
    to: '/projects',
    label: 'See the systems',
    copy: 'Go beyond the finished surface and explore the web, software, and interactive projects in the studio portfolio.',
  },
  {
    name: 'The Floating Library',
    type: 'Books',
    scene: 'library',
    mark: '08',
    to: '/floating-library',
    label: 'Explore another dimension',
    copy: 'A different way to discover the book collection: a spatial library experience alongside the conventional, searchable bookshelf.',
  },
  {
    name: 'Studio Stores',
    type: 'Objects',
    scene: 'store',
    mark: '09',
    to: '/shop',
    label: 'Browse the storefronts',
    copy: 'Explore merchandise and studio products. Check the product listing for the seller, current price, and delivery details before purchasing.',
  },
  {
    name: 'Build With the Studio',
    type: 'Code',
    scene: 'build',
    mark: '10',
    to: '/hire',
    label: 'Explore studio services',
    copy: 'Web experiences, automation, and creative production. Start with a clear brief, a defined deliverable, and a conversation about fit.',
  },
] as const;
const FILTERS = ['Everything', 'Games', 'Books', 'Sound', 'Film', 'Code', 'Objects'];

/** Pause decorative animation outside the viewport and in background tabs. */
function useVisibleMotion<T extends HTMLElement>(dependency = '') {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const targets = [root, ...root.querySelectorAll<HTMLElement>('.sx-card')];
    const visible = new Set<Element>();
    const sync = () =>
      targets.forEach((el) =>
        el.classList.toggle('sx-motion-on', visible.has(el) && !document.hidden),
      );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) =>
          entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target),
        );
        sync();
      },
      { rootMargin: '80px' },
    );
    targets.forEach((el) => observer.observe(el));
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [dependency]);
  return ref;
}

/** Decorative, silent CSS scenes. No generated media or network requests. */
export function LivingSurface({ zone }: { zone: 'header' | 'footer' }) {
  const ref = useVisibleMotion<HTMLSpanElement>();
  return (
    <span ref={ref} className={`sx-surface sx-surface--${zone}`} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

export function ShowcaseHero({ onReplayIntro = replayOpeningFilm }: { onReplayIntro?: () => void } = {}) {
  const ref = useVisibleMotion<HTMLElement>();
  return (
    <section ref={ref} className="sx-hero cx-has-herovideo" aria-labelledby="sx-title">
      <div className="cx-herovideo" aria-hidden="true">
        <LiveVideo topic="home" eager />
      </div>
      <div className="sx-grid" aria-hidden="true" />
      <div className="sx-hero-copy">
        <p className="sx-eyebrow">
          <span /> Independent imagination. Engineered.
        </p>
        <h1 id="sx-title">
          A studio.
          <br />A thousand
          <br />
          <em>possibilities.</em>
        </h1>
        <p className="sx-lede">
          Games you can play. Worlds you can read. Music you can feel. Welcome to the creative
          universe of <strong>3000 Studios.</strong>
        </p>
        <div className="sx-actions">
          <a className="sx-button" href="#showcase">
            Explore the work <span aria-hidden="true">↗</span>
          </a>
          <Link className="sx-text-link" to="/about">
            Meet the studio <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <p className="sx-caption">Games / Books / Sound / Film / Software</p>
      </div>
      <div className="sx-object" aria-hidden="true">
        <div className="sx-orbit sx-orbit--one" />
        <div className="sx-orbit sx-orbit--two" />
        <div className="sx-orbit sx-orbit--three" />
        <div className="sx-core">
          <span>3</span>
          <span>000</span>
          <small>STUDIOS / VIP</small>
        </div>
        <span className="sx-coordinate sx-coordinate--top">IDEAS → EXPERIENCES</span>
        <span className="sx-coordinate sx-coordinate--bottom">INDEPENDENT BY DESIGN</span>
        <span className="sx-satellite sx-satellite--a">PLAY / 01</span>
        <span className="sx-satellite sx-satellite--b">LISTEN / 02</span>
      </div>
      <div className="sx-hero-foot">
        <span>Creative work. Real destinations.</span>
        <a href="#showcase">Scroll to discover ↓</a>
        {onReplayIntro ? (
          <button type="button" className="sx-replay-btn" onClick={onReplayIntro}>
            ▶ Play the opening film
          </button>
        ) : (
          <span>3000studios.vip</span>
        )}
      </div>
    </section>
  );
}

export function ShowcaseGrid() {
  const [filter, setFilter] = useState('Everything');
  const ref = useVisibleMotion<HTMLElement>(filter);
  const items = WORK.filter((item) => filter === 'Everything' || item.type === filter);
  const light = useCardLight();
  return (
    <section ref={ref} className="sx-showcase" id="showcase" aria-labelledby="sx-work-title">
      <div className="sx-section-head">
        <div>
          <p className="sx-eyebrow">01 / The creative universe</p>
          <h2 id="sx-work-title">
            Different worlds.
            <br />
            <em>Same restless imagination.</em>
          </h2>
        </div>
        <p>
          Explore the work by medium. Every door leads to the studio’s own catalog, project page, or
          creative experience.
        </p>
      </div>
      <div className="sx-filters" role="group" aria-label="Filter showcase by medium">
        {FILTERS.map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="sx-results" role="status">
        {items.length} showcases · {filter}
      </p>
      <div className="sx-cards">
        {items.map((item) => (
          <Link
            to={item.to}
            className={`sx-card sx-card--${item.scene} acss-lift cx-vcard`}
            key={item.mark}
            style={{ ...cardLightStyle, '--sx-index': Number(item.mark) } as CSSProperties}
            {...light}
          >
            <div className="sx-card-art" aria-hidden="true">
              <LiveVideo topic={SCENE_TOPIC[item.scene] ?? 'studio'} className="cx-vcard-video" />
              <span className="cx-vcard-glow" />
              <span className="sx-card-number">{item.mark} / 3000</span>
              <div className="sx-scene">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <span className="sx-card-type">{item.type}</span>
              <span className="sx-card-arrow">↗</span>
            </div>
            <div className="sx-card-copy">
              <h3>{item.name}</h3>
              <p>{item.copy}</p>
              <span>
                {item.label} <span aria-hidden="true">→</span>
              </span>
            </div>
          </Link>
        ))}
      </div>
      <div className="sx-editorial">
        <p className="sx-eyebrow">The idea behind the work</p>
        <h3>One studio. Many ways to explore.</h3>
        <p>
          3000 Studios brings storytelling and engineering into the same room. A game turns an idea
          into something playable; a book gives a world time to unfold; a song gives a moment its
          own atmosphere. This showcase lets you follow the medium that interests you without losing
          the connections between them.
        </p>
        <p>
          Start with Aeropocalypse if you want interaction, the Press shelf if you want a longer
          read, or the Music Vault if you want to listen. For the thinking behind the finished work,
          the studio journal covers production, publishing, audio, and the web. Looking for a
          collaborator? The services page explains how to begin a project with the studio.
        </p>
        <Link className="sx-text-link" to="/contact">
          Talk to 3000 Studios ↗
        </Link>
      </div>
    </section>
  );
}

export function ShowcaseJournal() {
  const posts = [...BLOG_ARTICLES]
    .filter((post) => post.sections.length > 0)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);
  return (
    <section className="sx-journal" aria-labelledby="sx-journal-title">
      <div className="sx-section-head">
        <div>
          <p className="sx-eyebrow">02 / Behind the finished work</p>
          <h2 id="sx-journal-title">
            The studio <em>journal.</em>
          </h2>
        </div>
        <Link className="sx-text-link" to="/blog">
          All stories & daily guides ↗
        </Link>
      </div>
      <div className="sx-posts">
        {posts.map((post) => (
          <Link to={`/blog/${post.slug}`} key={post.slug}>
            <p className="sx-eyebrow">{post.category}</p>
            <h3>{post.title}</h3>
            <p>{post.summary}</p>
            <span>{post.readTime} · Read the story ↗</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
