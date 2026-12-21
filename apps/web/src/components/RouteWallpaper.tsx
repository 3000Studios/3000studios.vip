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
   Every other route keeps the existing WaterWallpaper exactly as before.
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
  books: { base: [20, 14, 8], colors: ['236,208,150', '176,122,64', '250,238,212'] },
  aero: { base: [3, 9, 18], colors: ['255,122,48', '90,200,255', '200,236,255'] },
  shop: { base: [8, 9, 11], colors: ['196,206,220', '242,200,103', '120,132,150'] },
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
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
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

    const draw = (t: number) => {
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
      } else if (route === 'books') {
        // Vellum and ink: a warm lamp glow, ruled baselines and slow ink-drop ripples.
        const gx = (0.5 + 0.18 * Math.sin(t * 0.00005) + (px - 0.5) * 0.12) * w;
        const glow = ctx.createRadialGradient(gx, h * 0.18, 0, gx, h * 0.18, Math.max(w, h) * 0.7);
        glow.addColorStop(0, rgb(col[0], 0.16));
        glow.addColorStop(0.55, rgb(col[1], 0.05));
        glow.addColorStop(1, rgb(col[1], 0));
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = rgb(col[0], 0.045);
        ctx.lineWidth = 1;
        const sy = ((t * 0.006) % 34);
        for (let y = -34 + sy; y < h; y += 34) {
          ctx.beginPath(); ctx.moveTo(w * 0.04, y); ctx.lineTo(w * 0.96, y); ctx.stroke();
        }
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.00007 + i / 3) % 1;
          const ix = w * (0.2 + 0.3 * i) + Math.sin(i * 4.1) * 40;
          const iy = h * (0.35 + 0.2 * (((i * 5) % 3) / 2));
          ctx.strokeStyle = rgb(col[1], 0.16 * (1 - ph));
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(ix, iy, 8 + ph * 150, 0, TAU); ctx.stroke();
        }
        ctx.fillStyle = rgb(col[2], 0.04);
        for (const g of grain) ctx.fillRect(g.x * w, g.y * h, g.r, g.r);
      } else if (route === 'aero') {
        // Flight-deck HUD: horizon, radar sweep and telemetry ticks.
        const hy = h * (0.62 + (py - 0.5) * 0.04);
        const sky = ctx.createLinearGradient(0, 0, 0, hy);
        sky.addColorStop(0, rgb(col[1], 0.0));
        sky.addColorStop(1, rgb(col[0], 0.14));
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, hy);
        ctx.strokeStyle = rgb(col[1], 0.32);
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(0, hy); ctx.lineTo(w, hy); ctx.stroke();
        const rcx = w * 0.78; const rcy = h * 0.3; const rr = Math.min(w, h) * 0.2;
        ctx.lineWidth = 1;
        for (let i = 1; i <= 3; i++) {
          ctx.strokeStyle = rgb(col[1], 0.12);
          ctx.beginPath(); ctx.arc(rcx, rcy, (rr * i) / 3, 0, TAU); ctx.stroke();
        }
        const ang = (t * 0.0012) % TAU;
        const sw = ctx.createLinearGradient(rcx, rcy, rcx + Math.cos(ang) * rr, rcy + Math.sin(ang) * rr);
        sw.addColorStop(0, rgb(col[0], 0.0));
        sw.addColorStop(1, rgb(col[0], 0.55));
        ctx.strokeStyle = sw;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(rcx, rcy); ctx.lineTo(rcx + Math.cos(ang) * rr, rcy + Math.sin(ang) * rr); ctx.stroke();
        ctx.strokeStyle = rgb(col[1], 0.14);
        ctx.lineWidth = 1;
        const tk = ((t * 0.05) % 28);
        for (let y = hy - 280 + tk; y < h; y += 28) {
          const len = (Math.round((y - tk) / 28) % 5 === 0) ? 26 : 12;
          ctx.beginPath(); ctx.moveTo(w * 0.06, y); ctx.lineTo(w * 0.06 + len, y); ctx.stroke();
        }
        for (const p of motes) {
          p.x -= p.s * 1.6;
          if (p.x < -4) { p.x = w + 4; p.y = Math.random() * hy; }
          ctx.fillStyle = rgb(col[2], 0.12);
          ctx.fillRect(p.x, Math.min(p.y, hy), p.r * 7, 1);
        }
      } else if (route === 'shop') {
        // Dual atelier: carbon-weave half and brushed-titanium half, with a travelling sheen.
        const mid = w * (0.5 + (px - 0.5) * 0.06);
        ctx.fillStyle = rgb(col[2], 0.05);
        ctx.fillRect(0, 0, mid, h);
        ctx.strokeStyle = rgb(col[0], 0.05);
        ctx.lineWidth = 1;
        for (let k = -h; k < mid; k += 12) {
          ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + h, h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(k + h, 0); ctx.lineTo(k, h); ctx.stroke();
        }
        const brushed = ctx.createLinearGradient(mid, 0, w, 0);
        brushed.addColorStop(0, rgb(col[0], 0.14));
        brushed.addColorStop(0.5, rgb(col[0], 0.05));
        brushed.addColorStop(1, rgb(col[0], 0.12));
        ctx.fillStyle = brushed;
        ctx.fillRect(mid, 0, w - mid, h);
        ctx.strokeStyle = rgb(col[0], 0.05);
        for (let y = 0; y < h; y += 5) {
          ctx.beginPath(); ctx.moveTo(mid, y); ctx.lineTo(w, y); ctx.stroke();
        }
        ctx.strokeStyle = rgb(col[1], 0.5);
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(mid, 0); ctx.lineTo(mid, h); ctx.stroke();
        const sh = ((t * 0.00006) % 1.5) - 0.25;
        const sg = ctx.createLinearGradient(w * sh, 0, w * (sh + 0.18), h * 0.5);
        sg.addColorStop(0, 'rgba(255,255,255,0)');
        sg.addColorStop(0.5, 'rgba(255,255,255,0.07)');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, w, h);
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
      } else {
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
      }
    };

    if (reduced) {
      draw(1200);
      return () => {
        window.removeEventListener('resize', size);
        window.removeEventListener('pointermove', onPointer);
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
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [route, slug, reduced]);

  if (!route) return <WaterWallpaper />;
  return (
    <>
      <div className="v3-wallpaper-fallback" data-v3-scene={route} aria-hidden="true" />
      <canvas ref={canvasRef} className="v3-wallpaper" data-v3-scene={route} aria-hidden="true" />
      <div className="v3-wallpaper-scrim" data-v3-scene={route} aria-hidden="true" />
    </>
  );
}
