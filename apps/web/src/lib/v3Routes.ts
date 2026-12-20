/* V3 background refresh (Boss order, 2026-12-03): the routes that get a
   custom, subject-specific live wallpaper instead of the shared space-water
   backdrop. Every treated route has its own palette, display type and scene
   geometry — varied, but always answering to that page's subject.

   Flagship extension (2026-12-20, FLAGSHIP-DESIGN-SPEC §2.4 + §3): EVERY
   public route now has its own scene — no public route falls back to the
   shared WaterWallpaper. Only admin / vault / agent paths (anything not
   listed here, e.g. /admin, /vault, /agent, /command-deck, /office) keep
   that fallback. */

export type V3RouteKey =
  | 'home'
  | 'music'
  | 'song'
  | 'blog'
  | 'about'
  | 'contact'
  | 'legal'
  | 'books'
  | 'library'
  | 'games'
  | 'apps'
  | 'projects'
  | 'video'
  | 'live'
  | 'podcast'
  | 'beats'
  | 'shop'
  | 'vip'
  | 'concepts'
  | 'requests'
  | 'community'
  | 'sponsors'
  | 'wallpaper'
  | 'hire'
  | 'audit';

const LEGAL_PATHS = new Set([
  '/privacy',
  '/terms',
  '/copyright',
  '/cookies',
  '/disclaimer',
  '/shipping',
  '/returns',
  // Game privacy policy URLs are legal pages, not the game stage.
  '/aeropocalypse/privacy',
  '/thunder-dome/privacy',
  '/thunderdome-privacy',
]);

export function v3RouteFor(pathname: string): V3RouteKey | null {
  if (pathname === '/') return 'home';
  if (pathname === '/music' || pathname.startsWith('/music/')) return 'music';
  if (pathname.startsWith('/song/')) return 'song';
  if (pathname === '/blog' || pathname.startsWith('/blog/')) return 'blog';
  if (pathname === '/about') return 'about';
  if (pathname === '/contact') return 'contact';
  if (LEGAL_PATHS.has(pathname)) return 'legal';
  // Flagship routes (2026-12-20) — each public route gets its own scene.
  if (pathname === '/books' || pathname.startsWith('/books/')) return 'books';
  if (pathname === '/floating-library') return 'library';
  if (pathname === '/aeropocalypse') return 'games';
  if (pathname === '/apps' || pathname.startsWith('/apps/')) return 'apps';
  if (pathname === '/projects' || pathname.startsWith('/projects/')) return 'projects';
  if (pathname === '/video' || pathname.startsWith('/video/')) return 'video';
  if (pathname === '/live' || pathname.startsWith('/live/')) return 'live';
  if (pathname === '/podcast' || pathname.startsWith('/podcast/')) return 'podcast';
  if (pathname === '/beats' || pathname.startsWith('/beats/')) return 'beats';
  if (pathname === '/shop' || pathname.startsWith('/shop/')) return 'shop';
  if (pathname === '/vip' || pathname.startsWith('/vip/')) return 'vip';
  if (pathname === '/concepts' || pathname.startsWith('/concepts/')) return 'concepts';
  if (pathname === '/requests' || pathname.startsWith('/requests/')) return 'requests';
  if (pathname === '/community' || pathname.startsWith('/community/')) return 'community';
  if (pathname === '/sponsors' || pathname.startsWith('/sponsors/')) return 'sponsors';
  if (pathname === '/wallpaper' || pathname.startsWith('/wallpaper/')) return 'wallpaper';
  // Audit is a child of hire — match it first so it keeps its own scene.
  if (pathname === '/hire/audit' || pathname.startsWith('/hire/audit/')) return 'audit';
  if (pathname === '/hire' || pathname.startsWith('/hire/')) return 'hire';
  return null;
}

/** Deterministic slug hash (djb2) — the same song always gets the same scene. */
export function slugHash(slug: string): number {
  let h = 5381;
  for (let i = 0; i < slug.length; i++) {
    h = ((h << 5) + h + slug.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/** Display faces a song page can land on — slug picks one, so song pages
    differ from each other in type as well as colour. All are free Google
    Fonts already loaded by index.html. */
export const SONG_DISPLAY_FONTS = [
  "'Syne', 'Arial Black', sans-serif",
  "'Playfair Display', Georgia, serif",
  "'Space Grotesk', 'Segoe UI', sans-serif",
  "'Big Shoulders Display', 'Arial Narrow', Impact, sans-serif",
];

export function songSceneFor(slug: string): { hue: number; hue2: number; font: string } {
  const h = slugHash(slug);
  const hue = h % 360;
  return {
    hue,
    hue2: (hue + 40 + (h % 50)) % 360,
    font: SONG_DISPLAY_FONTS[h % SONG_DISPLAY_FONTS.length],
  };
}
