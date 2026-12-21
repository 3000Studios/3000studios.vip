/* V3 background refresh (Boss order, 2026-12-03): the routes that get a
   custom, subject-specific live wallpaper instead of the shared space-water
   backdrop. Every treated route has its own palette, display type and scene
   geometry — varied, but always answering to that page's subject. Routes not
   listed here keep the existing WaterWallpaper untouched. */

export type V3RouteKey = 'home' | 'music' | 'song' | 'blog' | 'about' | 'contact' | 'legal' | 'books' | 'aero' | 'shop';

const LEGAL_PATHS = new Set([
  '/privacy',
  '/terms',
  '/copyright',
  '/cookies',
  '/disclaimer',
  '/shipping',
  '/returns',
]);

export function v3RouteFor(pathname: string): V3RouteKey | null {
  if (pathname === '/') return 'home';
  if (pathname === '/music' || pathname.startsWith('/music/')) return 'music';
  if (pathname.startsWith('/song/')) return 'song';
  if (pathname === '/blog' || pathname.startsWith('/blog/')) return 'blog';
  if (pathname === '/about') return 'about';
  if (pathname === '/contact') return 'contact';
  if (pathname === '/books' || pathname.startsWith('/books/')) return 'books';
  if (pathname === '/aeropocalypse' || pathname === '/apps') return 'aero';
  if (pathname === '/shop') return 'shop';
  if (LEGAL_PATHS.has(pathname)) return 'legal';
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
