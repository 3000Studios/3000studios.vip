import { useEffect, useMemo, useState } from 'react';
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
} from '@phosphor-icons/react';
import { Header } from '../v2/Header';
import { Footer } from '../v2/Footer';
import { usePageMeta } from '../lib/usePageMeta';
import { settlePendingPurchase } from '../v3/MusicSection';
import { FULL_BOOKS } from '../data/storeBooks.full';
import { BOOKS_LISTED, BOOKS_ON_SALE } from '../data/catalogCounts';
import { SpineRack } from '../components/SpineRack';
import { officialReleaseVideos, youtubeArtworkUrl, type OfficialReleaseVideo } from '../data/officialReleases';
import { PODCAST_EPISODES, PODCAST_SHOW, podcastWatchUrl } from '../data/podcastEpisodes';
import { MERCH_ITEMS } from '../data/merch';
import { AERO_STILLS } from '../data/aeropocalypseStills';
import { AERO_BOSSES } from '../data/aeropocalypse';
import { AeroTrailer } from '../components/AeroTrailer';
import { BLOG_ARTICLES } from '../data/blogArticles';
import { AERO_PLAY_URL, AERO_SITE_URL, BOOK_STORE_URL, SUBSTACK_URL } from './links';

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

const FEATURED_BOOKS = FULL_BOOKS.slice(0, 24);

const BOUGHT_URL = 'https://boughtitonline.com';
const SHOP_URL = 'https://3000studios.shop';

/* The five wings of the studio. Each blade is a real route or storefront. */
const WINGS = [
  { to: '/books', label: 'Books', sub: `${BOOKS_LISTED} listed, ${BOOKS_ON_SALE} on sale`, icon: BookOpen, c: '#f2c867' },
  { to: '/aeropocalypse', label: 'Games', sub: 'Aeropocalypse: Online and apps', icon: GameController, c: '#ff7a30' },
  { to: '/music', label: 'Music', sub: 'The original catalogue', icon: MusicNote, c: '#9b6bff' },
  { to: '/shop', label: 'Stores', sub: 'boughtitonline.com and 3000studios.shop', icon: ShoppingBag, c: '#c4ced8' },
  { to: '/contact', label: 'Hire the studio', sub: 'Scoped project inquiries', icon: EnvelopeSimple, c: '#3df2a8' },
];

const HIRE_LANES = [
  { to: '/projects', title: 'Games and apps', body: 'Mobile and web games and apps, built the way Aeropocalypse: Online was.' },
  { to: '/contact', title: 'Books and publishing', body: 'Manuscript to storefront: formatting, covers and multi-store distribution.' },
  { to: '/contact', title: 'Music and video', body: 'Original songs, music videos and podcast production.' },
  { to: '/sponsors', title: 'Sponsorship', body: 'Partner with the podcast, the catalogue or the game.' },
];

const FIND = [
  { to: '/aeropocalypse', label: 'Game', sub: 'Aeropocalypse: Online', icon: GameController, c: '#ff5a2c' },
  { to: '/books', label: 'Books', sub: `${BOOKS_ON_SALE} on sale`, icon: BookOpen, c: '#f2c867' },
  { to: '/music', label: 'Music', sub: 'Songs and albums', icon: MusicNote, c: '#9b6bff' },
  { to: '/video', label: 'Videos', sub: 'Music videos', icon: FilmStrip, c: '#ff3d7f' },
  { to: '/podcast', label: 'Podcast', sub: `${PODCAST_EPISODES.length} episodes`, icon: Microphone, c: '#3df2a8' },
  { to: '/shop', label: 'Shop', sub: 'Merch and VIP', icon: ShoppingBag, c: '#f2c867' },
  { to: '/blog', label: 'Blog', sub: 'News and guides', icon: Article, c: '#3ee8ff' },
  { to: '/contact', label: 'Contact', sub: 'Support and booking', icon: EnvelopeSimple, c: '#9b6bff' },
];

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <span key={i} className="w" style={{ '--i': i } as React.CSSProperties}>
          {w}
          {' '}
        </span>
      ))}
    </>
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
    </>
  );
}

export function EmpireHome() {
  usePageMeta({
    title: 'Aeropocalypse, Books, Music & Podcast',
    description:
      '3000 Studios: play Aeropocalypse: Online on Google Play, browse 296 listed books with 264 on sale, watch official music videos and catch every episode of the podcast.',
  });

  useEffect(() => {
    settlePendingPurchase();
  }, []);

  const heroStills = useMemo(() => AERO_STILLS.slice(0, 3), []);

  return (
    <div className="em-home">
      <Header />
      <main id="main">
        {/* 1. The feature: the game. */}
        <section className="em-hero em-nostagger" aria-labelledby="em-hero-title">
          <div className="em-hero-media" data-em-tilt>
            <img src="/media/aeropocalypse/poster.jpg" alt="" fetchPriority="high" decoding="async" />
          </div>
          <span className="em-hud" aria-hidden="true" />
          <div className="em-wrap em-hero-in">
            <span className="em-kicker">3000 Studios presents · Now on Google Play</span>
            <h1 id="em-hero-title" className="em-dance em-slide-words">
              <Words text="Aeropocalypse:" />
              <span className="sub">
                <Words text="Online" />
              </span>
            </h1>
            <p className="em-hero-lede">
              An aerial combat shooter built at 3000 Studios. Twenty-five stages, {AERO_BOSSES.length} bosses and a sky
              that fights back. Find it on Google Play, then take the fight to aeropocalypse.online.
            </p>
            <div className="em-hero-cta">
              <a className="em-btn em-btn--play" href={AERO_PLAY_URL} target="_blank" rel="noopener noreferrer">
                <GooglePlayLogo size={20} weight="fill" /> Get it on Google Play
              </a>
              <a className="em-btn em-btn--ghost" href={AERO_SITE_URL} target="_blank" rel="noopener noreferrer">
                <Globe size={18} weight="duotone" /> aeropocalypse.online
              </a>
              <Link className="em-btn em-btn--ghost" to="/aeropocalypse">
                Game page <ArrowUpRight size={16} weight="bold" />
              </Link>
            </div>
            <div className="em-hero-stats" aria-label="Game at a glance">
              <span>
                <b>25</b>Stages
              </span>
              <span>
                <b>{AERO_BOSSES.length}</b>Bosses
              </span>
              <span>
                <b>{BOOKS_ON_SALE}</b>Books on sale
              </span>
              <span>
                <b>{PODCAST_EPISODES.length}</b>Episodes
              </span>
            </div>
          </div>
        </section>

        {/* 1b. Official trailer, opt-in: nothing loads until tapped. */}
        <AeroTrailer>
          <div className="em-hero-cta" style={{ marginTop: 22 }}>
            <a className="em-btn em-btn--play" href={AERO_PLAY_URL} target="_blank" rel="noopener noreferrer">
              <GooglePlayLogo size={20} weight="fill" /> Google Play
            </a>
            <Link className="em-btn em-btn--ghost" to="/aeropocalypse">
              Game page <ArrowUpRight size={16} weight="bold" />
            </Link>
          </div>
        </AeroTrailer>

        {/* 1c. The five-wing switchboard: every product line, one tap away. */}
        <section className="em-sec" aria-labelledby="em-wings-title" style={{ paddingTop: 34 }}>
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">3000 Studios</span>
                <h2 id="em-wings-title">One studio, five wings</h2>
              </div>
            </div>
            <div className="em-find">
              {WINGS.map(({ to, label, sub, icon: Icon, c }) => (
                <Link key={to} to={to} className="em-card" style={{ '--c': c } as React.CSSProperties}>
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

        {/* 2. The spine rack: the catalogue, standing on a shelf. */}
        <section className="em-sec" aria-labelledby="em-books-title" style={{ paddingTop: 34 }}>
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">3000 Studios Press</span>
                <h2 id="em-books-title">
                  {BOOKS_LISTED} titles listed. {BOOKS_ON_SALE} on sale.
                </h2>
                <p>Run a finger along the shelf to lift a spine, then open it for the cover and every store.</p>
              </div>
              <Link className="em-more" to="/books">
                Browse all {BOOKS_ON_SALE} →
              </Link>
            </div>
            <SpineRack books={FEATURED_BOOKS} label="Featured books" />
          </div>
        </section>

        {/* 3. Quick find. */}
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
                <Link key={to} to={to} className="em-card" style={{ '--c': c } as React.CSSProperties}>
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

        {/* 4. Game band with real stills. */}
        <section className="em-sec" aria-labelledby="em-game-title">
          <div className="em-wrap">
            <div className="em-card em-game">
              <div>
                <span className="em-kicker">Play now</span>
                <h2 id="em-game-title" className="em-sec-title-sm">
                  Take the sky back
                </h2>
                <p style={{ color: 'var(--em-dim)', lineHeight: 1.65, maxWidth: '48ch' }}>
                  Pick a jet, stack power-ups and break through boss after boss. Free to play on Android through Google Play, with party co-op and 1v1 duels.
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
          </div>
        </section>

        {/* 5. Music videos, opt-in: nothing plays or loads until tapped. */}
        <section className="em-sec" aria-labelledby="em-video-title">
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">Official videos</span>
                <h2 id="em-video-title">Watch the music</h2>
              </div>
              <Link className="em-more" to="/video">
                All videos →
              </Link>
            </div>
            <VideoStage />
          </div>
        </section>

        {/* 6. Podcast with real episode thumbnails. */}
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
          </div>
        </section>

        {/* 6b. Two storefronts. */}
        <section className="em-sec" aria-labelledby="em-stores-title">
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">Two storefronts</span>
                <h2 id="em-stores-title">Where to buy</h2>
              </div>
            </div>
            <div className="em-find">
              <a className="em-card" href={BOUGHT_URL} target="_blank" rel="noopener noreferrer" style={{ '--c': '#f2c867' } as React.CSSProperties}>
                <ShoppingBag size={30} weight="duotone" className="ic" />
                <span>
                  <b>boughtitonline.com</b>
                  <span style={{ display: 'block' }}>Merch, beats, gift cards and studio services</span>
                </span>
              </a>
              <a className="em-card" href={SHOP_URL} target="_blank" rel="noopener noreferrer" style={{ '--c': '#c4ced8' } as React.CSSProperties}>
                <ShoppingBag size={30} weight="duotone" className="ic" />
                <span>
                  <b>3000studios.shop</b>
                  <span style={{ display: 'block' }}>The 3000 Studios shop</span>
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* 7. Shop: real product photos, real Stripe checkout links. */}
        <section className="em-sec" aria-labelledby="em-shop-title">
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">Official merch</span>
                <h2 id="em-shop-title">Wear the empire</h2>
              </div>
              <Link className="em-more" to="/shop">
                Merch and VIP pass →
              </Link>
            </div>
            <div className="em-shop">
              {MERCH.map((m) => (
                <a key={m.id} className="em-card" href={m.stripe} target="_blank" rel="noopener noreferrer" aria-label={`Buy ${m.title}, ${price(m.priceCents)}`}>
                  <span className="img" style={{ display: 'block' }}>
                    <img src={m.image} alt={m.title} loading="lazy" decoding="async" />
                  </span>
                  <span className="meta">
                    <b>{m.title}</b>
                    <span>{price(m.priceCents)}</span>
                  </span>
                </a>
              ))}
            </div>
            <p style={{ marginTop: 14, color: 'var(--em-dim)', fontSize: 13 }}>
              Books check out on <a href={BOOK_STORE_URL} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--em-gold)' }}>Payhip</a>. Merch checks out securely on Stripe.
            </p>
          </div>
        </section>

        {/* 7b. Hire the studio. */}
        <section className="em-sec" aria-labelledby="em-hire-title">
          <div className="em-wrap">
            <div className="em-sec-head">
              <div>
                <span className="em-kicker">Hire 3000 Studios</span>
                <h2 id="em-hire-title">Build something with the studio</h2>
              </div>
              <Link className="em-more" to="/contact">
                Start an inquiry →
              </Link>
            </div>
            <div className="em-find">
              {HIRE_LANES.map((l) => (
                <Link key={l.title} to={l.to} className="em-card" style={{ '--c': '#3df2a8' } as React.CSSProperties}>
                  <span>
                    <b>{l.title}</b>
                    <span style={{ display: 'block' }}>{l.body}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Latest posts. */}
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
