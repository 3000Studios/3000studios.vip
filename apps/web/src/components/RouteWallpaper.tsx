import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { usePrefersReducedMotion } from '../lib/mediaQuery';
import { songSceneFor, v3RouteFor, type V3RouteKey } from '../lib/v3Routes';
import { WaterWallpaper } from './WaterWallpaper';

/* RouteWallpaper — V3 background refresh (Boss order, 2026-12-03).
   On the treated routes this replaces the one shared space-water backdrop
   with a custom Canvas 2D scene built for that page's subject:
     home    — cinematic stage-light beams + drifting haze (amber/ember)
     music   — waveform ribbon + coverflow sheen sweep (violet/cyan)
     song    — waveform + rising lyric-light motes, palette AND display
               type hashed from the song slug, so every song page differs
     blog    — editorial paper grain + slow warm light drift (calm)
     about   — studio blueprint grid + constellation nodes (navy/cyan)
     contact — signal rings + transmission wave (teal/ink)
     legal   — engraved archive: column rules + a slow seal glow (slate)
   Flagship extension (2026-12-20, spec §2.4 + §3): every remaining public
   route gets its own scene too — books (vellum shelf-glow + baseline grid),
   library (starfield + motes), games (flight-deck telemetry), apps and
   projects (two distinct blueprint variants), video (projector cone),
   live (tally glow + scanlines), podcast (transmission rings), beats
   (4×4 drum pads), shop (titanium/carbon dual zone), vip (velvet + gold
   glints), concepts (drafting board), requests (rising signal motes),
   community (constellation crowd), sponsors (marquee bulbs), wallpaper
   (aurora ribbons), hire (ops blueprint + routing traces) and audit
   (engraved ledger + seal glow). Only admin/vault/agent paths keep the
   existing WaterWallpaper exactly as before.
   The canvas is fixed behind #root content (zero CLS), DPR is capped at
   1.5, rendering pauses when the tab is hidden, the pointer parallaxes
   the scene, and prefers-reduced-motion gets one static frame. A CSS
   gradient per route (v3-wallpaper.css) is the fallback under the canvas. */

type Ptr = { x: number; y: number; on: boolean };

type SceneCfg = {
  base: [number, number, number];
  colors: string[];
};

const CONFIGS: Record<Exclude<V3RouteKey, 'song'>, SceneCfg> = {
  home: { base: [7, 5, 3], colors: ['242,200,103', '255,90,44', '255,227,160'] },
  music: { base: [8, 5, 16], colors: ['155,107,255', '62,232,255', '255,61,127'] },
  blog: { base: [16, 11, 7], colors: ['232,197,141', '198,152,96', '244,230,205'] },
  about: { base: [4, 9, 20], colors: ['62,232,255', '110,168,255', '180,225,255'] },
  contact: { base: [3, 12, 12], colors: ['61,242,168', '62,232,255', '190,255,225'] },
  legal: { base: [9, 10, 13], colors: ['168,178,199', '212,175,55', '230,234,242'] },
  // Flagship routes (2026-12-20) — one palette per page, never reused.
  books: { base: [18, 11, 4], colors: ['245,158,11', '217,119,6', '252,211,106'] },
  library: { base: [5, 6, 18], colors: ['129,140,248', '196,181,253', '224,231,255'] },
  games: { base: [3, 10, 16], colors: ['34,211,238', '2,132,199', '165,243,252'] },
  apps: { base: [3, 14, 16], colors: ['45,212,191', '20,184,166', '153,246,228'] },
  projects: { base: [10, 8, 20], colors: ['167,139,250', '139,92,246', '221,214,254'] },
  video: { base: [10, 9, 7], colors: ['255,244,214', '245,197,107', '255,255,255'] },
  live: { base: [14, 4, 6], colors: ['239,68,68', '220,38,38', '254,202,202'] },
  podcast: { base: [16, 9, 3], colors: ['198,120,56', '232,164,90', '250,220,170'] },
  beats: { base: [14, 5, 16], colors: ['255,45,170', '168,85,247', '240,171,252'] },
  shop: { base: [5, 12, 10], colors: ['52,211,153', '209,213,219', '167,243,208'] },
  vip: { base: [16, 3, 6], colors: ['212,175,55', '153,27,27', '250,204,21'] },
  concepts: { base: [7, 11, 18], colors: ['147,197,253', '96,165,250', '219,234,254'] },
  requests: { base: [4, 14, 10], colors: ['45,212,191', '52,211,153', '204,251,241'] },
  community: { base: [8, 10, 16], colors: ['244,243,239', '103,232,249', '255,255,255'] },
  sponsors: { base: [14, 10, 3], colors: ['250,204,21', '245,158,11', '254,240,138'] },
  wallpaper: { base: [4, 12, 10], colors: ['74,222,128', '167,139,250', '52,211,153'] },
  hire: { base: [3, 8, 18], colors: ['0,140,255', '56,189,248', '191,219,254'] },
  audit: { base: [12, 11, 8], colors: ['148,163,184', '212,175,55', '254,243,199'] },
};

const TAU = Math.PI * 2;

function makeParticles(n: number, w: number, h: number) {
  return Array.from({ length: n }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.6 + Math.random() * 2.2,
    s: 0.08 + Math.random() * 0.35,
    drift: Math.random() * TAU,
  }));
}

export function RouteWallpaper() {
  const { pathname } = useLocation();
  const reduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const route = v3RouteFor(pathname);
  const slug = route === 'song' ? pathname.split('/')[2] ?? '' : '';

  /* Per-route identity on <html>: palette/type CSS lives in v3-wallpaper.css
     keyed off data-v3-route; song pages also get inline accent + display
     font custom properties hashed from the slug. */
  useEffect(() => {
    const el = document.documentElement;
    if (!route) {
      delete el.dataset.v3Route;
      return;
    }
    el.dataset.v3Route = route;
    if (route === 'song') {
      const s = songSceneFor(slug);
      el.style.setProperty('--em-accent', `hsl(${s.hue} 85% 68%)`);
      el.style.setProperty('--em-accent-2', `hsl(${s.hue2} 85% 62%)`);
      el.style.setProperty('--em-display', s.font);
    }
    return () => {
      delete el.dataset.v3Route;
      if (route === 'song') {
        el.style.removeProperty('--em-accent');
        el.style.removeProperty('--em-accent-2');
        el.style.removeProperty('--em-display');
      }
    };
  }, [route, slug]);

  useEffect(() => {
    if (!route) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const song = route === 'song' ? songSceneFor(slug) : null;
    const cfg: SceneCfg = song
      ? {
          base: [10, 7, 14],
          colors: [
            `hsl(${song.hue} 90% 70%)`,
            `hsl(${song.hue2} 90% 64%)`,
            `hsl(${song.hue} 95% 82%)`,
          ],
        }
      : CONFIGS[route as Exclude<V3RouteKey, 'song'>];
    const rgb = (c: string, a: number) =>
      c.startsWith('hsl') ? c.replace(')', ` / ${a})`) : `rgba(${c},${a})`;
    const col = cfg.colors;

    let w = 0;
    let h = 0;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener('resize', size);

    const ptr: Ptr = { x: 0.5, y: 0.4, on: false };
    const onPointer = (e: PointerEvent) => {
      ptr.x = e.clientX / Math.max(1, window.innerWidth);
      ptr.y = e.clientY / Math.max(1, window.innerHeight);
      ptr.on = true;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    /* Touch and click response (Boss order, 2027-01-02): every tap or click
       on the page drops a ripple in this page's own colours, and a soft
       glow trails the mouse or finger. */
    const ripples: { x: number; y: number; t0: number }[] = [];
    const onTap = (e: PointerEvent) => {
      onPointer(e);
      ripples.push({ x: e.clientX, y: e.clientY, t0: performance.now() });
      if (ripples.length > 8) ripples.shift();
    };
    window.addEventListener('pointerdown', onTap, { passive: true });

    const density = Math.min(90, Math.max(28, Math.floor((window.innerWidth * window.innerHeight) / 26000)));
    const motes = makeParticles(density, window.innerWidth, window.innerHeight);
    const nodes = makeParticles(Math.min(44, density), window.innerWidth, window.innerHeight).map((p) => ({
      ...p,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
    }));
    const grain = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.3 + 0.3 }));

    const paintBase = () => {
      ctx.fillStyle = `rgb(${cfg.base[0]},${cfg.base[1]},${cfg.base[2]})`;
      ctx.fillRect(0, 0, w, h);
    };

    /* Shared painter helpers — every scene below parameterizes these with
       its own geometry, spacing, motion and palette, so no two routes
       render the same picture. */
    const drawGrid = (step: number, alpha: number, ox = 0, oy = 0, cIdx = 0) => {
      ctx.strokeStyle = rgb(col[cIdx % col.length], alpha);
      ctx.lineWidth = 1;
      for (let x = -step + (ox % step); x < w + step; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = -step + (oy % step); y < h + step; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    };

    const drawLinkedNodes = (t: number, maxDist: number, linkIdx: number, dotIdx: number, speed = 1) => {
      for (const n of nodes) {
        n.x += n.vx * speed; n.y += n.vy * speed;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i]; const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < maxDist) {
            ctx.strokeStyle = rgb(col[linkIdx % col.length], 0.13 * (1 - d / maxDist));
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const n of nodes) {
        const tw = 0.18 + 0.10 * Math.sin(t * 0.001 + n.drift);
        ctx.fillStyle = rgb(col[dotIdx % col.length], tw);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + 0.6, 0, TAU);
        ctx.fill();
      }
    };

    const drawRings = (t: number, cx: number, cy: number, count: number, speed: number, cIdx: number, width = 1.6) => {
      for (let i = 0; i < count; i++) {
        const phase = (t * speed + i / count) % 1;
        ctx.strokeStyle = rgb(col[cIdx % col.length], 0.26 * (1 - phase));
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.arc(cx, cy, 20 + phase * Math.max(w, h) * 0.5, 0, TAU);
        ctx.stroke();
      }
    };

    const drawScene = (t: number) => {
      paintBase();
      const px = ptr.on ? ptr.x : 0.5 + Math.sin(t * 0.00007) * 0.08;
      const py = ptr.on ? ptr.y : 0.4;

      if (route === 'home') {
        // Stage beams: cones of light sweeping from the top rig.
        ctx.globalCompositeOperation = 'lighter';
        const origins = [0.12, 0.34, 0.55, 0.76, 0.92];
        origins.forEach((ox, i) => {
          const sway = Math.sin(t * 0.00022 + i * 1.7) * 0.16 + (px - 0.5) * 0.22;
          const bx = (ox + sway * 0.4) * w;
          const grad = ctx.createLinearGradient(ox * w, 0, bx, h);
          const c = col[i % col.length];
          grad.addColorStop(0, rgb(c, 0.20));
          grad.addColorStop(1, rgb(c, 0));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(ox * w - 14, -10);
          ctx.lineTo(ox * w + 14, -10);
          ctx.lineTo(bx + w * 0.16, h);
          ctx.lineTo(bx - w * 0.16, h);
          ctx.closePath();
          ctx.fill();
        });
        ctx.globalCompositeOperation = 'source-over';
        // Haze motes drifting upward through the beams.
        for (const p of motes) {
          p.y -= p.s * 0.35;
          p.x += Math.sin(t * 0.0004 + p.drift) * 0.14;
          if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
          ctx.fillStyle = rgb(col[2], 0.10 + 0.08 * Math.sin(t * 0.001 + p.drift));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.1, 0, TAU);
          ctx.fill();
        }
      } else if (route === 'music' || route === 'song') {
        // Waveform ribbon: three layered strands flowing across the room.
        for (let layer = 0; layer < 3; layer++) {
          const c = col[layer % col.length];
          ctx.strokeStyle = rgb(c, 0.34 - layer * 0.09);
          ctx.lineWidth = 2.2 - layer * 0.5;
          ctx.beginPath();
          const midY = h * (0.58 + layer * 0.055) + (py - 0.5) * 26;
          for (let x = 0; x <= w; x += 6) {
            const ph = x * 0.006 + t * 0.0009 * (1 + layer * 0.35) + layer * 2.1;
            const amp = 26 + layer * 17 + Math.sin(x * 0.0011 + t * 0.0004) * 15;
            const y = midY + Math.sin(ph) * amp * Math.sin(x / w * Math.PI);
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        if (route === 'music') {
          // Coverflow sheen: a slow diagonal light band sweeping the glass.
          const sweep = ((t * 0.00005) % 1.6) - 0.3;
          const grad = ctx.createLinearGradient(w * sweep, 0, w * (sweep + 0.22), h * 0.4);
          grad.addColorStop(0, 'rgba(255,255,255,0)');
          grad.addColorStop(0.5, 'rgba(255,255,255,0.055)');
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
          // Drifting cover glass panels.
          for (let i = 0; i < 5; i++) {
            const pw = w * 0.13;
            const ph2 = pw * 1.0;
            const gx = ((i * 0.23 + t * 0.000006 * (i + 1)) % 1.25 - 0.12) * w;
            const gy = h * (0.16 + (i % 3) * 0.09) + Math.sin(t * 0.0005 + i * 2.0) * 8;
            ctx.fillStyle = rgb(col[i % col.length], 0.05);
            ctx.strokeStyle = rgb(col[i % col.length], 0.16);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(gx, gy, pw, ph2, 10);
            ctx.fill();
            ctx.stroke();
          }
        } else {
          // Lyric-light motes rising in the song's own colours.
          for (const p of motes) {
            p.y -= p.s * (0.5 + 0.4 * Math.sin(p.drift));
            p.x += Math.sin(t * 0.0006 + p.drift) * 0.2;
            if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
            ctx.fillStyle = rgb(col[Math.floor(p.drift) % col.length], 0.20);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 1.5, 0, TAU);
            ctx.fill();
          }
        }
      } else if (route === 'blog') {
        // Paper grain + slow warm light drift. Calm on purpose.
        const gx = (0.3 + 0.14 * Math.sin(t * 0.00006) + (px - 0.5) * 0.1) * w;
        const gy = (0.26 + 0.1 * Math.cos(t * 0.00005)) * h;
        const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(w, h) * 0.55);
        glow.addColorStop(0, rgb(col[0], 0.13));
        glow.addColorStop(1, rgb(col[0], 0));
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = rgb(col[1], 0.05);
        ctx.lineWidth = 1;
        for (let y = h * 0.18; y < h; y += 46) {
          ctx.beginPath();
          ctx.moveTo(w * 0.06, y);
          ctx.lineTo(w * 0.94, y);
          ctx.stroke();
        }
        ctx.fillStyle = rgb(col[2], 0.05);
        for (const g of grain) {
          ctx.fillRect(g.x * w, g.y * h, g.r, g.r);
        }
      } else if (route === 'about') {
        // Blueprint grid + constellation of studio nodes.
        ctx.strokeStyle = rgb(col[0], 0.055);
        ctx.lineWidth = 1;
        const step = 56;
        const ox = (px - 0.5) * 10;
        const oy = (py - 0.5) * 10;
        for (let x = -step + (ox % step); x < w + step; x += step) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = -step + (oy % step); y < h + step; y += step) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
        for (const n of nodes) {
          n.x += n.vx; n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        }
        ctx.lineWidth = 1;
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const a = nodes[i]; const b = nodes[j];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < 150) {
              ctx.strokeStyle = rgb(col[1], 0.13 * (1 - d / 150));
              ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            }
          }
        }
        for (const n of nodes) {
          const d = Math.hypot(n.x - px * w, n.y - py * h);
          const glowA = ptr.on && d < 190 ? 0.5 : 0.22;
          ctx.fillStyle = rgb(col[2], glowA);
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r + 0.6, 0, TAU);
          ctx.fill();
        }
      } else if (route === 'contact') {
        // Signal rings from a transmitter point + a transmission wave.
        const tx = (ptr.on ? px : 0.22 + 0.03 * Math.sin(t * 0.0003)) * w;
        const ty = (ptr.on ? py : 0.72) * h;
        for (let i = 0; i < 4; i++) {
          const phase = (t * 0.00016 + i * 0.25) % 1;
          ctx.strokeStyle = rgb(col[0], 0.26 * (1 - phase));
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(tx, ty, 24 + phase * Math.max(w, h) * 0.55, 0, TAU);
          ctx.stroke();
        }
        ctx.strokeStyle = rgb(col[1], 0.30);
        ctx.lineWidth = 2;
        ctx.beginPath();
        const baseY = h * 0.82;
        for (let x = 0; x <= w; x += 5) {
          const y = baseY + Math.sin(x * 0.02 + t * 0.0016) * 9 * Math.sin(x / w * Math.PI);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.fillStyle = rgb(col[2], 0.5);
        ctx.beginPath();
        ctx.arc(tx, ty, 3, 0, TAU);
        ctx.fill();
      } else if (route === 'legal') {
        // legal — engraved archive: column rules + one slow breathing glow.
        ctx.strokeStyle = rgb(col[0], 0.06);
        ctx.lineWidth = 1;
        for (let i = 1; i <= 3; i++) {
          const x = (w / 4) * i;
          ctx.beginPath(); ctx.moveTo(x, h * 0.08); ctx.lineTo(x, h * 0.92); ctx.stroke();
        }
        const breathe = 0.05 + 0.02 * Math.sin(t * 0.0004);
        const glow = ctx.createRadialGradient(w * 0.5, h * 0.2, 0, w * 0.5, h * 0.2, Math.max(w, h) * 0.5);
        glow.addColorStop(0, rgb(col[1], breathe));
        glow.addColorStop(1, rgb(col[1], 0));
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
      } else if (route === 'books') {
        // Warm vellum & ink-press: amber shelf-glow bands stacked like lit
        // shelves, a fine typographic baseline grid drifting slowly under
        // them, and dust motes floating in the shelf light.
        for (let s = 0; s < 4; s++) {
          const sy = h * (0.16 + s * 0.22);
          const band = ctx.createLinearGradient(0, sy - 34, 0, sy + 34);
          band.addColorStop(0, rgb(col[0], 0));
          band.addColorStop(0.5, rgb(col[0], 0.10 + 0.03 * Math.sin(t * 0.0005 + s * 1.4)));
          band.addColorStop(1, rgb(col[0], 0));
          ctx.fillStyle = band;
          ctx.fillRect(0, sy - 34, w, 68);
          ctx.fillStyle = rgb(col[1], 0.16);
          ctx.fillRect(0, sy + 30, w, 2);
          // Book-spine ticks standing on the shelf line.
          ctx.fillStyle = rgb(col[2], 0.07);
          for (let x = ((s * 37) % 53); x < w; x += 53) {
            const sh = 16 + ((x * 7 + s * 31) % 14);
            ctx.fillRect(x, sy + 30 - sh, 7, sh);
          }
        }
        ctx.strokeStyle = rgb(col[2], 0.045);
        ctx.lineWidth = 1;
        const drift = (t * 0.004) % 28;
        for (let y = -28 + drift; y < h + 28; y += 28) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
        for (const p of motes) {
          p.y -= p.s * 0.18;
          p.x += Math.sin(t * 0.0003 + p.drift) * 0.10;
          if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
          ctx.fillStyle = rgb(col[2], 0.10 + 0.06 * Math.sin(t * 0.001 + p.drift));
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.4, 0, TAU); ctx.fill();
        }
      } else if (route === 'library') {
        // Night-sky starfield (the route wallpaper behind the Floating
        // Library's own backdrop — kept subtle and dark): two parallax
        // star layers twinkling, plus large slow motes drifting across.
        for (const n of nodes) {
          const sx = n.x + (px - 0.5) * 14 * (0.5 + n.r * 0.3);
          const tw = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.0007 + n.drift * 3));
          ctx.fillStyle = rgb(col[2], tw * 0.7);
          ctx.beginPath(); ctx.arc(sx, n.y, n.r * 0.8, 0, TAU); ctx.fill();
        }
        for (const p of motes) {
          p.x += Math.sin(t * 0.00012 + p.drift) * 0.05 + 0.02;
          p.y += Math.cos(t * 0.0001 + p.drift) * 0.03;
          if (p.x > w + 6) p.x = -6;
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 7);
          glow.addColorStop(0, rgb(col[0], 0.10));
          glow.addColorStop(1, rgb(col[0], 0));
          ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 7, 0, TAU); ctx.fill();
          ctx.fillStyle = rgb(col[1], 0.35);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.9, 0, TAU); ctx.fill();
        }
      } else if (route === 'games') {
        // Flight-deck telemetry: a stratospheric horizon line, HUD tick
        // marks framing the edges, and afterburner glow pulses travelling
        // along the horizon.
        const horizon = h * 0.64 + (py - 0.5) * 18;
        const sky = ctx.createLinearGradient(0, horizon - h * 0.42, 0, horizon);
        sky.addColorStop(0, rgb(col[1], 0));
        sky.addColorStop(1, rgb(col[1], 0.16));
        ctx.fillStyle = sky;
        ctx.fillRect(0, horizon - h * 0.42, w, h * 0.42);
        ctx.fillStyle = rgb(col[0], 0.55);
        ctx.fillRect(0, horizon, w, 1.5);
        const ground = ctx.createLinearGradient(0, horizon, 0, h);
        ground.addColorStop(0, rgb(col[0], 0.10));
        ground.addColorStop(1, rgb(col[0], 0));
        ctx.fillStyle = ground;
        ctx.fillRect(0, horizon, w, h - horizon);
        // Perspective runway lines converging under the horizon.
        ctx.strokeStyle = rgb(col[0], 0.12);
        ctx.lineWidth = 1;
        for (let i = -6; i <= 6; i++) {
          ctx.beginPath();
          ctx.moveTo(w / 2 + i * w * 0.03, horizon);
          ctx.lineTo(w / 2 + i * w * 0.16, h);
          ctx.stroke();
        }
        // HUD ticks: top and bottom edges, every fifth tick longer.
        ctx.fillStyle = rgb(col[2], 0.30);
        for (let x = 24, i = 0; x < w - 24; x += 44, i++) {
          const len = i % 5 === 0 ? 16 : 8;
          ctx.fillRect(x, 18, 1.5, len);
          ctx.fillRect(x, h - 18 - len, 1.5, len);
        }
        // Afterburner pulses running the horizon.
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3; i++) {
          const bx = ((t * 0.00006 * (1 + i * 0.4) + i * 0.37) % 1.2 - 0.1) * w;
          const pulse = ctx.createRadialGradient(bx, horizon, 0, bx, horizon, 130);
          pulse.addColorStop(0, rgb(col[0], 0.20));
          pulse.addColorStop(1, rgb(col[0], 0));
          ctx.fillStyle = pulse;
          ctx.beginPath(); ctx.arc(bx, horizon, 130, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      } else if (route === 'apps') {
        // Blueprint variant A (teal-navy): fine 36px grid with a heavier
        // major line every fifth cell + ringed constellation nodes —
        // a different grid rhythm and hue from about's 56px navy grid.
        drawGrid(36, 0.05, (px - 0.5) * 8, (py - 0.5) * 8, 0);
        drawGrid(180, 0.09, (px - 0.5) * 8, (py - 0.5) * 8, 1);
        drawLinkedNodes(t, 130, 0, 2, 0.7);
        ctx.strokeStyle = rgb(col[1], 0.35);
        ctx.lineWidth = 1;
        for (const n of nodes.slice(0, 10)) {
          ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 5, 0, TAU); ctx.stroke();
        }
      } else if (route === 'projects') {
        // Blueprint variant B (steel-violet): diagonal draft lines at 45°
        // crossing a sparse dot matrix — no orthogonal grid at all.
        ctx.strokeStyle = rgb(col[0], 0.055);
        ctx.lineWidth = 1;
        const diag = (t * 0.006) % 64;
        for (let x = -h; x < w + h; x += 64) {
          ctx.beginPath(); ctx.moveTo(x + diag, 0); ctx.lineTo(x + diag + h, h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x + diag + h, 0); ctx.lineTo(x + diag, h); ctx.stroke();
        }
        ctx.fillStyle = rgb(col[2], 0.10);
        for (let x = 32; x < w; x += 64) {
          for (let y = 32; y < h; y += 64) {
            ctx.fillRect(x - 1, y - 1, 2, 2);
          }
        }
        drawLinkedNodes(t, 170, 1, 2, 0.45);
      } else if (route === 'video') {
        // Cinema projector: a soft light cone sweeping slowly from a
        // projector point at the left edge, dust motes drifting in it.
        const projX = w * 0.04;
        const projY = h * (0.42 + 0.05 * Math.sin(t * 0.0002));
        const aimX = w * 1.02;
        const aimY = h * (0.5 + 0.22 * Math.sin(t * 0.00013) + (py - 0.5) * 0.3);
        ctx.globalCompositeOperation = 'lighter';
        const cone = ctx.createLinearGradient(projX, projY, aimX, aimY);
        cone.addColorStop(0, rgb(col[0], 0.16));
        cone.addColorStop(1, rgb(col[1], 0.015));
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(projX, projY);
        ctx.lineTo(aimX, aimY - h * 0.30);
        ctx.lineTo(aimX, aimY + h * 0.30);
        ctx.closePath();
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = rgb(col[2], 0.7);
        ctx.beginPath(); ctx.arc(projX, projY, 3.5, 0, TAU); ctx.fill();
        for (const p of motes) {
          p.x += p.s * 0.55;
          p.y += Math.sin(t * 0.0005 + p.drift) * 0.12 - p.s * 0.08;
          if (p.x > w + 4 || p.y < -4) { p.x = Math.random() * w * 0.4; p.y = Math.random() * h; }
          // Dust only glitters where the cone passes over it.
          const coneY = projY + (aimY - projY) * (p.x / Math.max(1, w));
          const inBeam = Math.abs(p.y - coneY) < h * (0.05 + 0.25 * (p.x / Math.max(1, w)));
          ctx.fillStyle = rgb(col[0], inBeam ? 0.34 : 0.05);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.2, 0, TAU); ctx.fill();
        }
      } else if (route === 'live') {
        // Broadcast control room: a crimson tally glow breathing at the
        // top, fine scanlines, and a bright shimmer band rolling down.
        const tally = 0.10 + 0.06 * (0.5 + 0.5 * Math.sin(t * 0.0016));
        const glow = ctx.createRadialGradient(w / 2, -h * 0.1, 0, w / 2, -h * 0.1, Math.max(w, h) * 0.7);
        glow.addColorStop(0, rgb(col[0], tally));
        glow.addColorStop(1, rgb(col[0], 0));
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = rgb(col[2], 0.5 + 0.3 * Math.sin(t * 0.0016));
        ctx.beginPath(); ctx.arc(w / 2, 26, 4, 0, TAU); ctx.fill();
        ctx.strokeStyle = rgb(col[1], 0.05);
        ctx.lineWidth = 1;
        for (let y = 2; y < h; y += 4) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
        const shimmerY = ((t * 0.03) % (h + 160)) - 80;
        const shimmer = ctx.createLinearGradient(0, shimmerY - 70, 0, shimmerY + 70);
        shimmer.addColorStop(0, rgb(col[2], 0));
        shimmer.addColorStop(0.5, rgb(col[2], 0.045));
        shimmer.addColorStop(1, rgb(col[2], 0));
        ctx.fillStyle = shimmer;
        ctx.fillRect(0, shimmerY - 70, w, 140);
      } else if (route === 'podcast') {
        // Concentric transmission rings pulsing slowly from an off-centre
        // mic point, with a low copper carrier wave running underneath —
        // wider, slower and warmer than contact's teal signal rings.
        const cx = w * (0.68 + (px - 0.5) * 0.04);
        const cy = h * 0.38;
        drawRings(t, cx, cy, 5, 0.00007, 0, 2.2);
        drawRings(t, cx, cy, 5, 0.00007, 1, 1);
        ctx.fillStyle = rgb(col[2], 0.6);
        ctx.beginPath(); ctx.arc(cx, cy, 4, 0, TAU); ctx.fill();
        ctx.strokeStyle = rgb(col[1], 0.28);
        ctx.lineWidth = 2;
        ctx.beginPath();
        const baseY = h * 0.78;
        for (let x = 0; x <= w; x += 5) {
          const env = Math.sin((x / w) * Math.PI);
          const y = baseY + (Math.sin(x * 0.018 + t * 0.0011) * 7 + Math.sin(x * 0.047 - t * 0.0017) * 3) * env;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (route === 'beats') {
        // Drum machine: a centred 4×4 pad grid, one pad firing at a time
        // in sequence, neighbours echoing faintly; pads breathe between hits.
        const cols = 4; const rows = 4;
        const cell = Math.min(w, h) * 0.16;
        const gridW = cell * cols; const gridH = cell * rows;
        const gx0 = (w - gridW) / 2 + (px - 0.5) * 12;
        const gy0 = (h - gridH) / 2 + (py - 0.5) * 12;
        const stepIdx = Math.floor(t / 260) % 16;
        for (let i = 0; i < 16; i++) {
          const cxp = gx0 + (i % cols) * cell;
          const cyp = gy0 + Math.floor(i / cols) * cell;
          const since = (i - stepIdx + 16) % 16;
          const hit = Math.max(0, 1 - since * 0.28);
          const breathe = 0.04 + 0.015 * Math.sin(t * 0.001 + i * 0.9);
          const c = col[i % col.length];
          ctx.fillStyle = rgb(c, breathe + hit * 0.30);
          ctx.strokeStyle = rgb(c, 0.20 + hit * 0.45);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(cxp + 6, cyp + 6, cell - 12, cell - 12, 12);
          ctx.fill(); ctx.stroke();
          if (hit > 0.4) {
            ctx.fillStyle = rgb(col[2], (hit - 0.4) * 0.5);
            ctx.beginPath(); ctx.arc(cxp + cell / 2, cyp + cell / 2, 4, 0, TAU); ctx.fill();
          }
        }
      } else if (route === 'shop') {
        // Dual-zone split sheen: titanium diagonal shimmer sweeping the
        // left half, a carbon weave (crosshatch checker) on the right,
        // an emerald seam glowing where the two storefronts meet.
        const mid = w / 2 + (px - 0.5) * 20;
        const sweep = ((t * 0.00004) % 1.8) - 0.4;
        const sheen = ctx.createLinearGradient(mid * sweep, 0, mid * (sweep + 0.5), h * 0.3);
        sheen.addColorStop(0, rgb(col[1], 0));
        sheen.addColorStop(0.5, rgb(col[1], 0.075));
        sheen.addColorStop(1, rgb(col[1], 0));
        ctx.fillStyle = sheen;
        ctx.fillRect(0, 0, mid, h);
        ctx.strokeStyle = rgb(col[1], 0.05);
        ctx.lineWidth = 1;
        for (let x = -h; x < mid; x += 46) {
          ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
        }
        // Carbon weave: alternating diagonal crosshatch cells.
        const cw = 18;
        for (let x = mid, ix = 0; x < w; x += cw, ix++) {
          for (let y = 0, iy = 0; y < h; y += cw, iy++) {
            if ((ix + iy) % 2 === 0) {
              ctx.fillStyle = 'rgba(255,255,255,0.028)';
              ctx.fillRect(x, y, cw, cw);
            }
          }
        }
        ctx.strokeStyle = rgb(col[1], 0.06);
        for (let x = mid; x < w + h; x += 36) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - h, h); ctx.stroke();
        }
        const seam = ctx.createLinearGradient(mid - 30, 0, mid + 30, 0);
        seam.addColorStop(0, rgb(col[0], 0));
        seam.addColorStop(0.5, rgb(col[0], 0.20 + 0.05 * Math.sin(t * 0.001)));
        seam.addColorStop(1, rgb(col[0], 0));
        ctx.fillStyle = seam;
        ctx.fillRect(mid - 30, 0, 60, h);
      } else if (route === 'vip') {
        // Velvet: deep crimson-black folds (slow vertical sine shading)
        // with small gold glints twinkling like rope-light catching.
        for (let x = 0; x < w; x += 8) {
          const fold = 0.05 + 0.035 * Math.sin(x * 0.008 + t * 0.00006) + 0.02 * Math.sin(x * 0.021 - t * 0.00004);
          ctx.fillStyle = rgb(col[1], Math.max(0, fold));
          ctx.fillRect(x, 0, 8, h);
        }
        for (const n of nodes) {
          const tw = Math.sin(t * 0.0012 + n.drift * 5);
          if (tw <= 0.55) continue;
          const a = (tw - 0.55) * 1.6;
          ctx.strokeStyle = rgb(col[0], a * 0.8);
          ctx.lineWidth = 1;
          const r = 3 + n.r * 2;
          ctx.beginPath();
          ctx.moveTo(n.x - r, n.y); ctx.lineTo(n.x + r, n.y);
          ctx.moveTo(n.x, n.y - r); ctx.lineTo(n.x, n.y + r);
          ctx.stroke();
          ctx.fillStyle = rgb(col[2], a);
          ctx.beginPath(); ctx.arc(n.x, n.y, 1.4, 0, TAU); ctx.fill();
        }
      } else if (route === 'concepts') {
        // Drafting board: dashed pencil grid + a compass drawing orbiting
        // arcs around a pivot that follows the pointer's neighbourhood.
        ctx.setLineDash([5, 6]);
        drawGrid(44, 0.07, 0, 0, 0);
        ctx.setLineDash([]);
        const cx = w * (0.30 + (px - 0.5) * 0.1);
        const cy = h * 0.34;
        ctx.strokeStyle = rgb(col[1], 0.30);
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 3; i++) {
          const r = 60 + i * 46;
          const start = t * 0.0003 * (i % 2 === 0 ? 1 : -1) + i * 2.1;
          ctx.beginPath(); ctx.arc(cx, cy, r, start, start + Math.PI * 1.25); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, r, start + Math.PI, start + Math.PI * 1.4); ctx.stroke();
        }
        ctx.fillStyle = rgb(col[2], 0.6);
        ctx.beginPath(); ctx.arc(cx, cy, 3, 0, TAU); ctx.fill();
        // Pencil-sketch hatch in one corner.
        ctx.strokeStyle = rgb(col[0], 0.08);
        for (let i = 0; i < 12; i++) {
          ctx.beginPath();
          ctx.moveTo(w * 0.78 + i * 9, h * 0.78);
          ctx.lineTo(w * 0.78 + i * 9 + 34, h * 0.78 + 34);
          ctx.stroke();
        }
      } else if (route === 'requests') {
        // Signal mail: paper-plane-like motes rising on a diagonal drift,
        // leaving faint expanding rings where each one launched.
        drawRings(t, w * 0.16, h * 0.88, 3, 0.0001, 1, 1.2);
        for (const p of motes) {
          p.y -= p.s * 0.55;
          p.x += p.s * 0.35 + Math.sin(t * 0.0006 + p.drift) * 0.15;
          if (p.y < -6 || p.x > w + 6) { p.y = h + 6; p.x = Math.random() * w * 0.5; }
          const ang = -0.6 + Math.sin(t * 0.001 + p.drift) * 0.15;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(ang);
          ctx.fillStyle = rgb(col[2], 0.30);
          ctx.beginPath();
          ctx.moveTo(7, 0); ctx.lineTo(-6, -4.5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 4.5);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }
      } else if (route === 'community') {
        // Constellation crowd: many more, smaller nodes than about/apps,
        // linking at short range in warm white and cyan — a crowd, not a
        // blueprint (no grid underneath).
        drawLinkedNodes(t, 105, 1, 0, 1.25);
        for (const p of motes) {
          const tw = 0.12 + 0.14 * (0.5 + 0.5 * Math.sin(t * 0.0013 + p.drift * 4));
          ctx.fillStyle = rgb(col[2], tw);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.8, 0, TAU); ctx.fill();
        }
      } else if (route === 'sponsors') {
        // Marquee bulbs: horizontal rows of soft bulbs chasing in
        // sequence along the top and bottom edges of the frame.
        const rows = [44, h - 44];
        for (const ry of rows) {
          let i = 0;
          for (let x = 40; x < w - 20; x += 58, i++) {
            const chase = 0.5 + 0.5 * Math.sin(t * 0.0022 - i * 0.85 + (ry > h / 2 ? 1.6 : 0));
            const glow = ctx.createRadialGradient(x, ry, 0, x, ry, 22);
            glow.addColorStop(0, rgb(col[0], 0.05 + chase * 0.20));
            glow.addColorStop(1, rgb(col[0], 0));
            ctx.fillStyle = glow;
            ctx.beginPath(); ctx.arc(x, ry, 22, 0, TAU); ctx.fill();
            ctx.fillStyle = rgb(col[2], 0.25 + chase * 0.6);
            ctx.beginPath(); ctx.arc(x, ry, 3.2, 0, TAU); ctx.fill();
          }
        }
        // A faint warm wash so the middle of the marquee feels lit.
        const wash = ctx.createLinearGradient(0, 0, 0, h);
        wash.addColorStop(0, rgb(col[1], 0.05));
        wash.addColorStop(0.5, rgb(col[1], 0));
        wash.addColorStop(1, rgb(col[1], 0.05));
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, w, h);
      } else if (route === 'wallpaper') {
        // Aurora ribbons: broad filled sine ribbons flowing across the
        // sky, green into violet, each layer on its own wavelength.
        ctx.globalCompositeOperation = 'lighter';
        for (let layer = 0; layer < 3; layer++) {
          const c = col[layer % col.length];
          const baseY = h * (0.20 + layer * 0.16) + (py - 0.5) * (14 + layer * 8);
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 8) {
            const y = baseY
              + Math.sin(x * (0.0022 + layer * 0.0009) + t * (0.00022 + layer * 0.00007) + layer * 2.4) * (44 + layer * 20)
              + Math.sin(x * 0.006 - t * 0.00013) * 14;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          const grad = ctx.createLinearGradient(0, baseY - 60, 0, h);
          grad.addColorStop(0, rgb(c, 0.14 - layer * 0.03));
          grad.addColorStop(1, rgb(c, 0));
          ctx.fillStyle = grad;
          ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        for (const n of nodes.slice(0, 18)) {
          ctx.fillStyle = rgb(col[2], 0.22);
          ctx.beginPath(); ctx.arc(n.x, n.y * 0.6, n.r * 0.7, 0, TAU); ctx.fill();
        }
      } else if (route === 'hire') {
        // Ops-center blueprint: electric-blue grid plus right-angled
        // routing traces with packets travelling along them.
        drawGrid(52, 0.06, (px - 0.5) * 10, (py - 0.5) * 10, 0);
        const traces: Array<Array<[number, number]>> = [
          [[0.06, 0.78], [0.30, 0.78], [0.30, 0.52], [0.58, 0.52], [0.58, 0.30]],
          [[0.94, 0.84], [0.70, 0.84], [0.70, 0.62], [0.44, 0.62]],
          [[0.10, 0.16], [0.36, 0.16], [0.36, 0.36], [0.66, 0.36], [0.66, 0.14]],
        ];
        ctx.lineWidth = 1.4;
        traces.forEach((pts, ti) => {
          ctx.strokeStyle = rgb(col[0], 0.22);
          ctx.beginPath();
          pts.forEach(([fx, fy], i) => {
            if (i === 0) ctx.moveTo(fx * w, fy * h); else ctx.lineTo(fx * w, fy * h);
          });
          ctx.stroke();
          for (const [fx, fy] of pts) {
            ctx.fillStyle = rgb(col[2], 0.5);
            ctx.beginPath(); ctx.arc(fx * w, fy * h, 2.6, 0, TAU); ctx.fill();
          }
          // Packet: walk the polyline by total length.
          const segs: number[] = [];
          let total = 0;
          for (let i = 1; i < pts.length; i++) {
            const len = Math.hypot((pts[i][0] - pts[i - 1][0]) * w, (pts[i][1] - pts[i - 1][1]) * h);
            segs.push(len); total += len;
          }
          let d = ((t * 0.045 * (1 + ti * 0.23)) % total + total) % total;
          for (let i = 0; i < segs.length; i++) {
            if (d <= segs[i]) {
              const f = segs[i] === 0 ? 0 : d / segs[i];
              const x = (pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f) * w;
              const y = (pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f) * h;
              ctx.fillStyle = rgb(col[1], 0.85);
              ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fill();
              break;
            }
            d -= segs[i];
          }
        });
      } else if (route === 'audit') {
        // Engraved ledger: ruled columns AND horizontal ledger lines
        // (legal has columns only), double-ruled header band, and a
        // gold seal whose ring slowly rotates at the foot of the page.
        ctx.strokeStyle = rgb(col[0], 0.07);
        ctx.lineWidth = 1;
        for (let i = 1; i <= 5; i++) {
          const x = (w / 6) * i;
          ctx.beginPath(); ctx.moveTo(x, h * 0.06); ctx.lineTo(x, h * 0.94); ctx.stroke();
        }
        ctx.strokeStyle = rgb(col[0], 0.045);
        for (let y = h * 0.14; y < h * 0.94; y += 34) {
          ctx.beginPath(); ctx.moveTo(w * 0.04, y); ctx.lineTo(w * 0.96, y); ctx.stroke();
        }
        ctx.strokeStyle = rgb(col[1], 0.14);
        ctx.beginPath(); ctx.moveTo(w * 0.04, h * 0.115); ctx.lineTo(w * 0.96, h * 0.115); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(w * 0.04, h * 0.125); ctx.lineTo(w * 0.96, h * 0.125); ctx.stroke();
        const sx = w * 0.82; const sy = h * 0.80;
        const sealGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 90);
        sealGlow.addColorStop(0, rgb(col[1], 0.13 + 0.04 * Math.sin(t * 0.0006)));
        sealGlow.addColorStop(1, rgb(col[1], 0));
        ctx.fillStyle = sealGlow;
        ctx.beginPath(); ctx.arc(sx, sy, 90, 0, TAU); ctx.fill();
        ctx.strokeStyle = rgb(col[1], 0.4);
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(sx, sy, 30, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(sx, sy, 23, 0, TAU); ctx.stroke();
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(t * 0.0002);
        ctx.strokeStyle = rgb(col[2], 0.5);
        for (let i = 0; i < 12; i++) {
          ctx.rotate(TAU / 12);
          ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -26); ctx.stroke();
        }
        ctx.restore();
      }
    };

    const draw = (t: number) => {
      drawScene(t);
      if (ptr.on) {
        const gx = ptr.x * w;
        const gy = ptr.y * h;
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.min(w, h) * 0.32);
        g.addColorStop(0, rgb(col[0], 0.16));
        g.addColorStop(1, rgb(col[0], 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      const now = performance.now();
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        const age = (now - r.t0) / 1100;
        if (age >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        const e = 1 - Math.pow(1 - age, 3);
        for (let k = 0; k < 3; k++) {
          const rad = 10 + e * (140 + k * 70);
          ctx.strokeStyle = rgb(col[k % col.length], 0.5 * (1 - age));
          ctx.lineWidth = 2.2 * (1 - age) + 0.4;
          ctx.beginPath();
          ctx.arc(r.x, r.y, rad, 0, TAU);
          ctx.stroke();
        }
      }
    };

    if (reduced) {
      draw(1200);
      return () => {
        window.removeEventListener('resize', size);
        window.removeEventListener('pointermove', onPointer);
        window.removeEventListener('pointerdown', onTap);
      };
    }

    let raf = 0;
    let running = true;
    const loop = (now: number) => {
      if (!running) return;
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onTap);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [route, slug, reduced]);

  if (!route) return <WaterWallpaper />;
  return (
    <>
      <div className="v3-wallpaper-fallback" data-v3-scene={route} aria-hidden="true" />
      <canvas ref={canvasRef} className="v3-wallpaper" data-v3-scene={route} data-wallpaper-scene={route === 'song' ? `song:${slug}` : route} aria-hidden="true" />
      <div className="v3-wallpaper-scrim" data-v3-scene={route} aria-hidden="true" />
    </>
  );
}
