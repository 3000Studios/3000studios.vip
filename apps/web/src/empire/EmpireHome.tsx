import { ShowcaseHero, ShowcaseGrid, ShowcaseJournal } from './home/Showcase';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GameController,
  BookOpen,
  MusicNote,
  FilmStrip,
  Microphone,
  ShoppingBag,
  Article,
  EnvelopeSimple,
  GooglePlayLogo,
  Globe,
  Play,
  ArrowUpRight,
  SpotifyLogo,
  YoutubeLogo,
  Newspaper,
  Briefcase,
  Storefront,
  CaretLeft,
  CaretRight,
} from '@phosphor-icons/react';
import { Header } from '../v2/Header';
import { Footer } from '../v2/Footer';
import { usePageMeta } from '../lib/usePageMeta';
import { settlePendingPurchase } from '../v3/MusicSection';
import { STORE_BOOKS, STORE_PRICE, coverUrl, type StoreBook } from '../data/storeBooks';
import { FULL_BOOKS, type FullBook } from '../data/storeBooks.full';
import { officialReleaseVideos, youtubeArtworkUrl, type OfficialReleaseVideo } from '../data/officialReleases';
import { rolloutSongs } from '../data/music';
import { publishedSongs } from '../data/publishedSongs';
import { PODCAST_EPISODES, PODCAST_SHOW, podcastWatchUrl } from '../data/podcastEpisodes';
import { MERCH_ITEMS } from '../data/merch';
import { SHOP_PRODUCTS } from '../data/shopProducts';
import { STUDIO_APPS } from '../data/appsData';
import { STUDIO_PROJECTS } from '../data/projectsData';
import { AERO_STILLS } from '../data/aeropocalypseStills';
import { AERO_BOSSES } from '../data/aeropocalypse';
import { AeroTrailer } from '../components/AeroTrailer';
import { BLOG_ARTICLES } from '../data/blogArticles';
import { AERO_PLAY_URL, AERO_SITE_URL, BOOK_STORE_URL, SUBSTACK_URL } from './links';
import { EmpireTicker } from './home/EmpireTicker';
import { EqualizerHorizon } from './home/EqualizerHorizon';
import { SpotlightRotator, type SpotlightItem } from './home/SpotlightRotator';
import { MusicRail } from './home/MusicRail';
import { SpineRack } from '../components/SpineRack';
import { RailArrows } from '../components/RailArrows';
import { shouldShowSpaceOpener } from '../components/SpaceOpener';

const SpaceOpener = lazy(() =>
  import('../components/SpaceOpener').then((m) => ({ default: m.SpaceOpener })),
);

/* Featured video: 'Always Feel Like' (oEmbed-verified official video). The
   first catalog entry pairs a title with a Shorts id, so it is skipped. */
const FEATURED_ID = 'GRokxtfSu9s';
const VIDEOS: OfficialReleaseVideo[] = (() => {
  const clean = officialReleaseVideos.slice(1).filter((v) => !v.explicit && !/podcast/i.test(v.title));
  const featured = clean.find((v) => v.videoId === FEATURED_ID);
  const rest = clean.filter((v) => v.videoId !== FEATURED_ID);
  return (featured ? [featured, ...rest] : rest).slice(0, 16);
})();

const EPISODES = [...PODCAST_EPISODES].sort((a, b) => b.n - a.n);
const LATEST_POSTS = [...BLOG_ARTICLES].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3);
const MERCH = MERCH_ITEMS.filter((m) => m.kind === 'merch');
const price = (cents: number) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;
const shopPrice = (n: number) => `$${n.toFixed(n % 1 ? 2 : 0)}`;

/* Two rows of covers for the books marquee: every Payhip title appears once. */
const ROW_A = STORE_BOOKS.filter((_, i) => i % 2 === 0);
const ROW_B = STORE_BOOKS.filter((_, i) => i % 2 === 1);

/* "Start Here" picks, chosen from the full catalogue by slug. */
const START_HERE_SLUGS = [
  'oathbound-to-the-drowned-king',
  'signal-in-the-static-a-first-contact-novel',
  'a-georgia-christmas-kitchen',
  'cozy-christmas-coloring-book',
  'maze-quest-100-mazes-for-kids-ages-8-12',
  'compounding-content',
];
const START_HERE = START_HERE_SLUGS.map((slug) => FULL_BOOKS.find((b) => b.slug === slug)).filter(
  (b): b is FullBook => Boolean(b),
);
const FULL_RAIL = FULL_BOOKS.slice(0, 24);
const MUSIC_RAIL = rolloutSongs.filter((s) => !s.explicit).slice(0, 12);
const BOUGHT_FEATURED = SHOP_PRODUCTS.filter((p) => p.image).slice(0, 4);

const FIND = [
  { to: '/books', label: 'Books', sub: `${FULL_BOOKS.length} titles`, icon: BookOpen, c: '#F59E0B' },
  { to: '/aeropocalypse', label: 'Games', sub: 'Aeropocalypse: Online', icon: GameController, c: '#22D3EE' },
  { to: '/music', label: 'Music', sub: 'Songs and albums', icon: MusicNote, c: '#A855F7' },
  { to: '/shop', label: 'Stores', sub: 'Two storefronts', icon: Storefront, c: '#34D399' },
  { to: '/hire', label: 'Hire', sub: 'Work with the studio', icon: Briefcase, c: '#008CFF' },
  { to: '/video', label: 'Videos', sub: 'Music videos', icon: FilmStrip, c: '#ff3d7f' },
  { to: '/podcast', label: 'Podcast', sub: `${PODCAST_EPISODES.length} episodes`, icon: Microphone, c: '#3df2a8' },
  { to: '/blog', label: 'Blog', sub: 'News and guides', icon: Article, c: '#3ee8ff' },
  { to: '/contact', label: 'Contact', sub: 'Support and booking', icon: EnvelopeSimple, c: '#9b6bff' },
  { to: '/shop', label: 'Shop', sub: 'Merch and VIP', icon: ShoppingBag, c: '#f2c867' },
];

const HIRE_LANES = [
  {
    title: 'Custom Web & E-Commerce Systems',
    line: 'Storefronts and sites built to sell, like the two stores on this page.',
    proof: '/shop',
    proofLabel: 'See the stores',
  },
  {
    title: 'AI & Automation Pipelines',
    line: 'Practical automation and audio tooling, shipped as working software.',
    proof: '/apps',
    proofLabel: 'See the apps',
  },
  {
    title: 'Game, 3D & Interactive Media',
    line: 'Playable, published games — starting with Aeropocalypse: Online.',
    proof: '/aeropocalypse',
    proofLabel: 'Play the proof',
  },
  {
    title: 'Music, Voice & Brand Production',
    line: 'A full released catalogue of songs, albums and podcast episodes.',
    proof: '/music',
    proofLabel: 'Hear the catalogue',
  },
];

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <span key={i} className="w" style={{ '--i': i } as React.CSSProperties}>
          {w}
          {' '}
        </span>
      ))}
    </>
  );
}

function BookCard({ book, eager = false, copy = false }: { book: StoreBook; eager?: boolean; copy?: boolean }) {
  return (
    <a
      className="em-book"
      href={book.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${book.title}, ${STORE_PRICE} on Payhip`}
      tabIndex={copy ? -1 : undefined}
    >
      <span className="em-book-cover">
        <img
          src={coverUrl(book, 320)}
          alt={`${book.title} book cover`}
          width={320}
          height={480}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      </span>
      <span className="em-book-meta">
        <b>{book.title}</b>
        <span>{STORE_PRICE} · Buy</span>
      </span>
    </a>
  );
}

/** Full-catalogue card: local cover, real price, first store as the buy link. */
function FullBookCard({ book }: { book: FullBook }) {
  const store = book.stores[0];
  return (
    <a
      className="em-book"
      href={store?.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${book.title}, ${book.price} on ${store?.name ?? 'the store'}`}
    >
      <span className="em-book-cover">
        <img src={book.cover} alt={`${book.title} book cover`} width={320} height={480} loading="lazy" decoding="async" />
      </span>
      <span className="em-book-meta">
        <b>{book.title}</b>
        <span>
          {book.price} · Buy{store ? ` on ${store.name}` : ''}
        </span>
      </span>
    </a>
  );
}

function Marquee({ books, reverse, dur }: { books: StoreBook[]; reverse?: boolean; dur: number }) {
  return (
    <div className={`em-marquee${reverse ? ' rev' : ''}`} style={{ '--dur': `${dur}s` } as React.CSSProperties}>
      <div className="em-marquee-track">
        {books.map((b, i) => (
          <BookCard key={b.url} book={b} eager={i < 6} />
        ))}
        <div aria-hidden="true" style={{ display: 'contents' }}>
          {books.map((b) => (
            <BookCard key={`${b.url}-dup`} book={b} copy />
          ))}
        </div>
      </div>
    </div>
  );
}

function VideoStage() {
  const [current, setCurrent] = useState<OfficialReleaseVideo>(VIDEOS[0]);
  const [playing, setPlaying] = useState(false);
  const pick = (v: OfficialReleaseVideo) => {
    setCurrent(v);
    setPlaying(true);
    document.getElementById('em-player')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  return (
    <>
      <div className="em-player" id="em-player">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${current.videoId}?rel=0&modestbranding=1&autoplay=1&playsinline=1`}
            title={`${current.title} official music video`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" className="em-thumb" onClick={() => setPlaying(true)} aria-label={`Play ${current.title}`}>
            <span className="em-thumb-img" style={{ borderRadius: 0, aspectRatio: '16 / 9', display: 'block' }}>
              <img src={youtubeArtworkUrl(current.videoId)} alt="" loading="lazy" decoding="async" />
              <span className="play">
                <Play size={26} weight="fill" />
              </span>
              <span className="tag">Tap to watch · {current.title}</span>
            </span>
          </button>
        )}
      </div>
      <RailArrows label="music videos">
        <div className="em-rail" style={{ '--col': 'min(72vw, 280px)' } as React.CSSProperties}>
          {VIDEOS.map((v) => (
            <button key={v.videoId} type="button" className="em-thumb" onClick={() => pick(v)} aria-label={`Play ${v.title}`}>
              <span className="em-thumb-img">
                <img src={youtubeArtworkUrl(v.videoId)} alt="" loading="lazy" decoding="async" />
                <span className="play">
                  <Play size={20} weight="fill" />
                </span>
                <span className="tag">{v.duration}</span>
              </span>
              <b>{v.title}</b>
              <small>{v.release}</small>
            </button>
          ))}
        </div>
      </RailArrows>
    </>
  );
}

function buildSpotlight(): SpotlightItem[] {
  const book = FULL_BOOKS.find((b) => b.slug === 'oathbound-to-the-drowned-king') ?? FULL_BOOKS[0];
  const song = publishedSongs.find((s) => !s.explicit) ?? publishedSongs[0];
  const merch = MERCH[0];
  const items: SpotlightItem[] = [];
  if (book) {
    items.push({
      key: `book-${book.slug}`,
      kind: 'Featured book',
      title: book.title,
      price: book.price,
      image: book.cover,
      imageAlt: `${book.title} book cover`,
      action: (
        <a href={book.stores[0]?.url} target="_blank" rel="noopener noreferrer">
          Buy{book.stores[0] ? ` on ${book.stores[0].name}` : ''} →
        </a>
      ),
    });
  }
  items.push({
    key: 'game-aeropocalypse',
    kind: 'Featured game',
    title: 'Aeropocalypse: Online',
    image: '/media/aeropocalypse/poster.jpg',
    imageAlt: 'Aeropocalypse: Online key art',
    action: (
      <a href={AERO_PLAY_URL} target="_blank" rel="noopener noreferrer">
        Play on Google Play →
      </a>
    ),
  });
  if (song) {
    items.push({
      key: `song-${song.slug}`,
      kind: 'Featured song',
      title: song.title,
      image: song.cover,
      imageAlt: `${song.title} cover art`,
      action: <Link to={`/song/${song.slug}`}>Listen →</Link>,
    });
  }
  if (merch) {
    items.push({
      key: `merch-${merch.id}`,
      kind: 'Featured merch',
      title: merch.title,
      price: price(merch.priceCents),
      image: merch.image,
      imageAlt: merch.title,
      action: (
        <a href={merch.stripe} target="_blank" rel="noopener noreferrer">
          Buy →
        </a>
      ),
    });
  }
  return items;
}

export function EmpireHome() {
  const [showOpener, setShowOpener] = useState<boolean>(() => shouldShowSpaceOpener());
  const [openerKey, setOpenerKey] = useState(0);

  const replayOpener = useCallback(() => {
    setOpenerKey((k) => k + 1);
    setShowOpener(true);
  }, []);

  const stepSection = useCallback((dir: -1 | 1) => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.em-page main > section'));
    if (sections.length === 0) return;
    const mid = window.scrollY + window.innerHeight * 0.35;
    let current = 0;
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= mid) current = i;
    }
    const next = Math.max(0, Math.min(sections.length - 1, current + dir));
    sections[next]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);
  usePageMeta({
    title: 'Books, Games, Music & More',
    description: `3000 Studios: ${FULL_BOOKS.length} original books, Aeropocalypse: Online on Google Play, a full music catalogue and podcast, two stores, and studio services for hire.`,
  });

  useEffect(() => {
    settlePendingPurchase();
  }, []);

  const heroStills = useMemo(() => AERO_STILLS.slice(0, 3), []);
  const spotlight = useMemo(() => buildSpotlight(), []);

  return (
    <div className="em-home">
      <Header />
      <main id="main">
        {showOpener && (
          <Suspense fallback={null}>
            <SpaceOpener
              key={openerKey}
              forceOpen={openerKey > 0}
              onComplete={() => setShowOpener(false)}
            />
          </Suspense>
        )}
        <nav className="vu-section-nav" aria-label="Navigate homepage sections">
          <button type="button" onClick={() => stepSection(-1)} aria-label="Previous homepage section">
            <CaretLeft size={16} weight="bold" />
          </button>
          <span>Sections</span>
          <button type="button" onClick={() => stepSection(1)} aria-label="Next homepage section">
            <CaretRight size={16} weight="bold" />
          </button>
        </nav>
        <ShowcaseHero onReplayIntro={replayOpener} />
        <ShowcaseGrid />
        <ShowcaseJournal />
        {/* Hero: the Command Atrium over the Aeropocalypse key art. */}
        <section className="em-hero em-nostagger" aria-labelledby="em-hero-title">
          <div className="em-hero-media" data-em-tilt>
            <img src="/media/aeropocalypse/poster.jpg" alt="" fetchPriority="high" decoding="async" />
          </div>
          <span className="em-hud" aria-hidden="true" />
          <div className="em-wrap em-hero-in">
            <div className="em-hero-grid">
              <div>
                <span className="em-kicker">3000 Studios · Books · Games · Music · Stores · Hire</span>
                <h2 id="em-hero-title" className="em-dance em-slide-words">
                  <Words text="Books. Games. Music." />
                  <span className="sub">
                    <Words text="Built by one studio." />
                  </span>
                </h2>
                <p className="em-hero-lede">
                  One studio, five worlds: a {FULL_BOOKS.length}-title book catalogue, the aerial combat game
                  Aeropocalypse: Online, a released music catalogue and podcast, two storefronts, and a studio you can
                  hire. Everything below is real and ready to buy, play or hear.
                </p>
                <div className="em-hero-cta">
                  <Link className="em-btn" to="/shop">
                    <ShoppingBag size={18} weight="duotone" /> Shop Everything
                  </Link>
                  <a className="em-btn em-btn--play" href={AERO_PLAY_URL} target="_blank" rel="noopener noreferrer">
                    <GooglePlayLogo size={20} weight="fill" /> Play Aeropocalypse
                  </a>
                </div>
                <EmpireTicker
                  stats={[
                    { value: FULL_BOOKS.length, label: 'Books' },
                    { value: rolloutSongs.length, label: 'Songs' },
                    { value: officialReleaseVideos.length, label: 'Releases' },
                    { value: STUDIO_APPS.length, label: 'Apps & games' },
                    { value: PODCAST_EPISODES.length, label: 'Podcast episodes' },
                  ]}
                />
              </div>
              <SpotlightRotator items={spotlight} />
            </div>
          </div>
          <EqualizerHorizon />
        </section>

        {/* World 1 — Books. */}
        <section className="em-sec em-world em-world--books" aria-labelledby="em-books-title">
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">World 01 · Books · 3000 Studios Press</span>
                <h2 id="em-books-title">{FULL_BOOKS.length} books. One shelf.</h2>
                <p>Start with a studio pick, browse the cover rail, or step into the full catalogue and the Floating Library.</p>
              </div>
              <div className="em-world-doors">
                <Link className="em-more" to="/books">
                  Every book →
                </Link>
                <Link className="em-more" to="/floating-library">
                  Floating Library →
                </Link>
              </div>
            </div>
            <SpineRack />
            <h3 className="em-world-sub">Start Here</h3>
            <RailArrows label="start here books">
              <div className="em-rail" style={{ '--col': 'min(52vw, 170px)' } as React.CSSProperties}>
                {START_HERE.map((b) => (
                  <FullBookCard key={b.slug} book={b} />
                ))}
              </div>
            </RailArrows>
            <h3 className="em-world-sub">From the full catalogue</h3>
            <RailArrows label="full book catalogue">
              <div className="em-rail" style={{ '--col': 'min(52vw, 170px)' } as React.CSSProperties}>
                {FULL_RAIL.map((b) => (
                  <FullBookCard key={b.slug} book={b} />
                ))}
              </div>
            </RailArrows>
          </div>
          <Marquee books={ROW_A} dur={150} />
          <Marquee books={ROW_B} dur={170} reverse />
          <div className="em-wrap">
            <p style={{ marginTop: 14, color: 'var(--em-dim)', fontSize: 13 }}>
              The marquee shelf above checks out on{' '}
              <a href={BOOK_STORE_URL} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--em-gold)' }}>
                Payhip
              </a>
              ; full-catalogue titles sell through the store named on each card.
            </p>
          </div>
        </section>

        {/* Quick find: the five worlds plus the rest of the empire. */}
        <section className="em-sec" aria-labelledby="em-find-title">
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">Find anything</span>
                <h2 id="em-find-title">The whole empire</h2>
              </div>
            </div>
            <div className="em-find">
              {FIND.map(({ to, label, sub, icon: Icon, c }) => (
                <Link key={`${to}-${label}`} to={to} className="em-card" style={{ '--c': c } as React.CSSProperties}>
                  <Icon size={30} weight="duotone" className="ic" />
                  <span>
                    <b>{label}</b>
                    <span style={{ display: 'block' }}>{sub}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* World 2 — Games: the Aeropocalypse feature, relocated from the hero. */}
        <section className="em-sec em-world em-world--games" aria-labelledby="em-game-title">
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">World 02 · Games · Now on Google Play</span>
                <h2 id="em-game-title">Aeropocalypse: Online</h2>
                <p>
                  An aerial combat shooter built at 3000 Studios. Twenty-five stages, {AERO_BOSSES.length} bosses and a
                  sky that fights back. Find it on Google Play, then take the fight to aeropocalypse.online.
                </p>
              </div>
            </div>
            <div className="em-hero-stats" aria-label="Game at a glance" style={{ marginTop: 0, marginBottom: 22 }}>
              <span>
                <b>25</b>Stages
              </span>
              <span>
                <b>{AERO_BOSSES.length}</b>Bosses
              </span>
              <span>
                <b>{STORE_BOOKS.length}</b>Books
              </span>
              <span>
                <b>{PODCAST_EPISODES.length}</b>Episodes
              </span>
            </div>
          </div>
          <AeroTrailer>
            <div className="em-hero-cta" style={{ marginTop: 22 }}>
              <a className="em-btn em-btn--play" href={AERO_PLAY_URL} target="_blank" rel="noopener noreferrer">
                <GooglePlayLogo size={20} weight="fill" /> Google Play
              </a>
              <a className="em-btn em-btn--ghost" href={AERO_SITE_URL} target="_blank" rel="noopener noreferrer">
                <Globe size={18} weight="duotone" /> aeropocalypse.online
              </a>
              <Link className="em-btn em-btn--ghost" to="/aeropocalypse">
                Game page <ArrowUpRight size={16} weight="bold" />
              </Link>
            </div>
          </AeroTrailer>
          <div className="em-wrap" style={{ marginTop: 34 }}>
            <div className="em-card em-game">
              <div>
                <span className="em-kicker">Play now</span>
                <h3 className="em-sec-title-sm">Take the sky back</h3>
                <p style={{ color: 'var(--em-dim)', lineHeight: 1.65, maxWidth: '48ch' }}>
                  Pick a jet, stack power-ups and break through boss after boss. Free to play on Android through Google
                  Play, with party co-op and 1v1 duels.
                </p>
                <div className="em-hero-cta" style={{ marginTop: 18 }}>
                  <a className="em-btn em-btn--play" href={AERO_PLAY_URL} target="_blank" rel="noopener noreferrer">
                    <GooglePlayLogo size={20} weight="fill" /> Google Play
                  </a>
                  <a className="em-btn em-btn--ghost" href={AERO_SITE_URL} target="_blank" rel="noopener noreferrer">
                    aeropocalypse.online
                  </a>
                </div>
              </div>
              <div className="em-game-stills">
                {heroStills.map((s) => (
                  <img key={s.src} src={s.src} alt={s.alt} loading="lazy" decoding="async" />
                ))}
              </div>
            </div>
            <h3 className="em-world-sub">More from the studio</h3>
            <div className="em-companions">
              {STUDIO_APPS.filter((a) => a.id !== 'aeropocalypse-engine').map((app) => (
                <Link key={app.id} to={app.actionUrl} className="em-card em-companion">
                  <span className="em-kicker">
                    {app.category} · {app.status}
                  </span>
                  <b>{app.name}</b>
                  <span>{app.tagline}</span>
                  <small>
                    {app.actionLabel} →
                  </small>
                </Link>
              ))}
              {STUDIO_PROJECTS.slice(1, 3).map((p) => (
                <Link key={p.id} to={p.actionUrl} className="em-card em-companion">
                  <span className="em-kicker">
                    {p.category} · {p.status}
                  </span>
                  <b>{p.title}</b>
                  <span>{p.summary}</span>
                  <small>
                    {p.actionLabel} →
                  </small>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* World 3 — Music: playable release rail, videos, podcast. */}
        <section className="em-sec em-world em-world--music" aria-labelledby="em-music-title">
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">World 03 · Music</span>
                <h2 id="em-music-title">Hear the catalogue</h2>
                <p>
                  {rolloutSongs.length} released songs and {officialReleaseVideos.length} official releases. Tap any
                  cover to play its preview right here.
                </p>
              </div>
              <Link className="em-more" to="/music">
                All music →
              </Link>
            </div>
            <MusicRail songs={MUSIC_RAIL} />
            <div className="em-sec-head" style={{ marginTop: 30 }}>
              <div>
                <span className="em-kicker">Official videos</span>
                <h3 className="em-sec-title-sm" id="em-video-title">
                  Watch the music
                </h3>
              </div>
              <Link className="em-more" to="/video">
                All videos →
              </Link>
            </div>
            <VideoStage />
          </div>
        </section>

        {/* Podcast, part of the Music world. */}
        <section className="em-sec" aria-labelledby="em-pod-title">
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">{PODCAST_SHOW.tagline}</span>
                <h2 id="em-pod-title">{PODCAST_SHOW.name}</h2>
                <p>Every episode, newest first. Watch on YouTube, listen on Spotify, read on Substack.</p>
              </div>
              <div className="em-hero-cta">
                <a className="em-btn em-btn--ghost" href={PODCAST_SHOW.youtubeChannel} target="_blank" rel="noopener noreferrer">
                  <YoutubeLogo size={18} weight="duotone" /> YouTube
                </a>
                <a className="em-btn em-btn--ghost" href={PODCAST_SHOW.spotifyShow} target="_blank" rel="noopener noreferrer">
                  <SpotifyLogo size={18} weight="duotone" /> Spotify
                </a>
                <a className="em-btn em-btn--ghost" href={SUBSTACK_URL} target="_blank" rel="noopener noreferrer">
                  <Newspaper size={18} weight="duotone" /> Substack
                </a>
              </div>
            </div>
            <RailArrows label="podcast episodes">
              <div className="em-rail" style={{ '--col': 'min(66vw, 250px)' } as React.CSSProperties}>
                {EPISODES.map((ep) => (
                  <a key={ep.youtubeId} className="em-thumb" href={podcastWatchUrl(ep)} target="_blank" rel="noopener noreferrer">
                    <span className="em-thumb-img">
                      <img src={youtubeArtworkUrl(ep.youtubeId)} alt="" loading="lazy" decoding="async" />
                      <span className="play">
                        <Play size={20} weight="fill" />
                      </span>
                      <span className="tag">EP {String(ep.n).padStart(2, '0')}</span>
                    </span>
                    <b>{ep.title}</b>
                    {ep.spotifyUrl && <small>Also on Spotify</small>}
                  </a>
                ))}
              </div>
            </RailArrows>
          </div>
        </section>

        {/* World 4 — Stores: two distinct doors. */}
        <section className="em-sec em-world em-world--stores" aria-labelledby="em-shop-title">
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">World 04 · Stores</span>
                <h2 id="em-shop-title">Two stores, two jobs</h2>
              </div>
              <Link className="em-more" to="/shop">
                Merch and VIP pass →
              </Link>
            </div>
            <div className="em-doors">
              <article className="em-card em-door">
                <span className="em-kicker">boughtitonline.com</span>
                <b>Curated finds &amp; gifts for everyone</b>
                <p>Everyday picks, gifts and studio sound packs. Use code WELCOME10 at checkout.</p>
                <RailArrows label="Bought It Online picks">
                  <div className="em-door-rail">
                  {BOUGHT_FEATURED.map((p) => (
                    <a key={p.id} href={p.productUrl} target="_blank" rel="noopener noreferrer" aria-label={`Buy ${p.title}, ${shopPrice(p.price)}`}>
                      <span className="img">
                        <img src={p.image ?? undefined} alt={p.title} loading="lazy" decoding="async" />
                      </span>
                      <span className="meta">
                        <b>{p.title}</b>
                        <span>{shopPrice(p.price)}</span>
                      </span>
                    </a>
                  ))}
                  </div>
                </RailArrows>
                <a className="em-btn" href="https://boughtitonline.com" target="_blank" rel="noopener noreferrer">
                  Visit boughtitonline.com <ArrowUpRight size={16} weight="bold" />
                </a>
              </article>
              <article className="em-card em-door">
                <span className="em-kicker">3000studios.shop</span>
                <b>Official 3000 Studios books, music, games &amp; merch</b>
                <p>The studio&apos;s own storefront — official merch and releases, straight from 3000 Studios.</p>
                <RailArrows label="3000studios.shop merch">
                  <div className="em-door-rail">
                  {MERCH.map((m) => (
                    <a key={m.id} href={m.stripe} target="_blank" rel="noopener noreferrer" aria-label={`Buy ${m.title}, ${price(m.priceCents)}`}>
                      <span className="img">
                        <img src={m.image} alt={m.title} loading="lazy" decoding="async" />
                      </span>
                      <span className="meta">
                        <b>{m.title}</b>
                        <span>{price(m.priceCents)}</span>
                      </span>
                    </a>
                  ))}
                  </div>
                </RailArrows>
                <a className="em-btn" href="https://3000studios.shop" target="_blank" rel="noopener noreferrer">
                  Visit 3000studios.shop <ArrowUpRight size={16} weight="bold" />
                </a>
              </article>
            </div>
            <p style={{ marginTop: 14, color: 'var(--em-dim)', fontSize: 13 }}>
              Books check out on{' '}
              <a href={BOOK_STORE_URL} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--em-gold)' }}>
                Payhip
              </a>
              . Merch checks out securely on Stripe.
            </p>
          </div>
        </section>

        {/* World 5 — Hire. */}
        <section className="em-sec em-world em-world--hire" aria-labelledby="em-hire-title">
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">World 05 · Hire</span>
                <h2 id="em-hire-title">Hire the studio</h2>
                <p>Four ways to work with 3000 Studios — each one proven by a live product on this site.</p>
              </div>
              <Link className="em-more" to="/contact">
                Start a conversation →
              </Link>
            </div>
            <div className="em-hire-grid">
              {HIRE_LANES.map((lane) => (
                <article key={lane.title} className="em-card em-hire-lane">
                  <b>{lane.title}</b>
                  <span>{lane.line}</span>
                  <Link to={lane.proof}>
                    {lane.proofLabel} →
                  </Link>
                </article>
              ))}
              <article className="em-card em-hire-lane em-hire-audit">
                <span className="em-kicker">Fixed-price sprint</span>
                <b>$249 Audit Fix Sprint</b>
                <span>A focused audit of your site or store, with the fixes shipped — one posted price, no surprises.</span>
                <Link to="/hire/audit">Book the Audit Fix Sprint →</Link>
              </article>
            </div>
          </div>
        </section>

        {/* Latest posts. */}
        <section className="em-sec" aria-labelledby="em-blog-title">
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">From the studio</span>
                <h2 id="em-blog-title">Latest on the blog</h2>
              </div>
              <Link className="em-more" to="/blog">
                All posts →
              </Link>
            </div>
            <div className="em-posts">
              {LATEST_POSTS.map((a) => (
                <Link key={a.slug} to={`/blog/${a.slug}`} className="em-card em-post">
                  <span className="em-kicker">{a.category}</span>
                  <b>{a.title}</b>
                  <span>{a.summary}</span>
                  <small>{a.readTime}</small>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
