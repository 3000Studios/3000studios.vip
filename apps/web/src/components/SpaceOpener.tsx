/* eslint-disable react-refresh/only-export-components */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SpeakerHigh, SpeakerSlash, FastForward, Sparkle } from '@phosphor-icons/react';
import { publishedSongs } from '../data/publishedSongs';
import { STORE_BOOKS, coverUrl } from '../data/storeBooks';
import { AERO_STILLS } from '../data/aeropocalypseStills';

const SESSION_KEY = '3000_opener_seen_v1';
const THEME_AUDIO_SRC = '/media/previews/3000-studios-podcast-theme-song-preview.mp4';
const DURATION_MS = 8200;

interface FlybyItem {
  label: string;
  sub: string;
  src: string;
  side: -1 | 1;
  yBias: number;
  zStart: number;
  accent: string;
}

export function shouldShowSpaceOpener(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('no-opener') === '1') return false;
  if (params.get('opener') === '1') return true;
  // Never block search crawlers / link-preview bots
  const ua = navigator.userAgent || '';
  if (/googlebot|bingbot|slurp|duckduckbot|baiduspider|yandex|facebookexternalhit|twitterbot|linkedinbot/i.test(ua)) {
    return false;
  }
  try {
    return window.sessionStorage.getItem(SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

export interface SpaceOpenerProps {
  forceOpen?: boolean;
  onComplete: () => void;
}

/**
 * High-definition first-person space flight opener for 3000studios.vip:
 * - Flies first-person through a 3D warp starfield & nebula past real 3000 Studios
 *   creations (Aeropocalypse, song covers, book covers, podcast & studio emblem)
 * - Accelerates "Into the Future" and transitions seamlessly into the homepage hero
 * - Plays the 3000 Studios Podcast Theme song on load; attempts unmuted autoplay,
 *   falls back to muted + prominent "Tap for Sound" control when browsers block autoplay
 * - Always provides Mute/Unmute and Skip Intro controls; respects prefers-reduced-motion
 */
export function SpaceOpener({ forceOpen = false, onComplete }: SpaceOpenerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const finishedRef = useRef(false);

  const [exiting, setExiting] = useState(false);
  const [muted, setMuted] = useState(false);
  const [needsSoundTap, setNeedsSoundTap] = useState(false);
  const reduced = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );
  const [phaseLabel, setPhaseLabel] = useState(() =>
    reduced ? '3000 STUDIOS · INTO THE FUTURE' : 'ENTERING 3000 STUDIOS SPACE',
  );
  const [progress, setProgress] = useState(() => (reduced ? 1 : 0));

  // Curated flyby creations using real repo assets
  const flybyItems = useMemo<FlybyItem[]>(() => {
    const songs = publishedSongs.filter((s) => s.cover).slice(0, 3);
    const books = STORE_BOOKS.slice(0, 3);
    const list: FlybyItem[] = [
      {
        label: 'AEROPOCALYPSE: ONLINE',
        sub: 'GAME · GOOGLE PLAY',
        src: AERO_STILLS[0]?.src ?? '/media/aeropocalypse/stills/stage-01-combat.jpg',
        side: -1,
        yBias: -0.1,
        zStart: 2.2,
        accent: '#ff6a3d',
      },
      {
        label: songs[0]?.title.toUpperCase() || 'THE MUSIC VAULT',
        sub: '3000 STUDIOS SOUND',
        src: songs[0]?.cover || '/media/official-3000-studios-profile.webp',
        side: 1,
        yBias: 0.08,
        zStart: 3.4,
        accent: '#9b6bff',
      },
      {
        label: books[0]?.title.toUpperCase() || '3000 STUDIOS PRESS',
        sub: '296 BOOKS PUBLISHED',
        src: books[0] ? coverUrl(books[0]) : '/media/official-3000-studios-profile.webp',
        side: -1,
        yBias: 0.12,
        zStart: 4.6,
        accent: '#f2c867',
      },
      {
        label: songs[1]?.title.toUpperCase() || 'OFFICIAL RELEASES',
        sub: 'SPOTIFY · APPLE · YOUTUBE',
        src: songs[1]?.cover || '/media/official-3000-studios-profile.webp',
        side: 1,
        yBias: -0.12,
        zStart: 5.8,
        accent: '#3ee8ff',
      },
      {
        label: books[1]?.title.toUpperCase() || 'FLOATING LIBRARY',
        sub: 'WORLDS TO EXPLORE',
        src: books[1] ? coverUrl(books[1]) : '/media/official-3000-studios-profile.webp',
        side: -1,
        yBias: -0.06,
        zStart: 7.0,
        accent: '#f2c867',
      },
      {
        label: '3000 STUDIOS PODCAST',
        sub: 'LIVE CONVERSATIONS & SOUND',
        src: '/media/official-3000-studios-profile.webp',
        side: 1,
        yBias: 0.04,
        zStart: 8.2,
        accent: '#3df2a8',
      },
    ];
    return list;
  }, []);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    setExiting(true);

    // Smoothly fade out theme audio as we dissolve into the homepage
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      const startVol = audio.volume;
      const start = performance.now();
      const fade = (now: number) => {
        const k = Math.min(1, (now - start) / 550);
        audio.volume = Math.max(0, startVol * (1 - k));
        if (k < 1) {
          requestAnimationFrame(fade);
        } else {
          audio.pause();
        }
      };
      requestAnimationFrame(fade);
    }

    window.setTimeout(() => {
      onComplete();
    }, 620);
  }, [onComplete]);

  // Attempt autoplay with sound on load; fall back gracefully to muted + Tap for Sound
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.85;
    audio.muted = false;

    const tryPlay = async () => {
      try {
        await audio.play();
        setMuted(false);
        setNeedsSoundTap(false);
      } catch {
        // Browser blocked unmuted autoplay without user gesture — start muted & show button
        audio.muted = true;
        setMuted(true);
        setNeedsSoundTap(true);
        try {
          await audio.play();
        } catch {
          // Even muted autoplay blocked; Tap for Sound will start it
        }
      }
    };
    void tryPlay();

    return () => {
      audio.pause();
    };
  }, [forceOpen]);

  const enableSound = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = false;
    audio.volume = 0.85;
    setMuted(false);
    setNeedsSoundTap(false);
    void audio.play().catch(() => {});
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.muted || audio.paused) {
      audio.muted = false;
      audio.volume = 0.85;
      setMuted(false);
      setNeedsSoundTap(false);
      void audio.play().catch(() => {});
    } else {
      audio.muted = true;
      setMuted(true);
    }
  }, []);

  // Escape key skips the opener
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish]);

  // Reduced motion: brief calm title reveal then seamless transition
  useEffect(() => {
    if (!reduced) return;
    const id = window.setTimeout(finish, 2600);
    return () => window.clearTimeout(id);
  }, [reduced, finish]);

  // Main HD 3D First-Person Space Flight Canvas
  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Preload real 3000 Studios creation images for the 3D flyby billboards
    const images: (HTMLImageElement | null)[] = flybyItems.map((item) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = item.src;
      return img;
    });

    // 3D Starfield
    const STAR_COUNT = 340;
    const stars = Array.from({ length: STAR_COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * 3.4,
      y: (Math.random() - 0.5) * 2.4,
      z: 0.1 + Math.random() * 10,
      color: i % 5 === 0 ? '#f2c867' : i % 3 === 0 ? '#6ff4ff' : '#ffffff',
      size: 0.8 + Math.random() * 1.8,
    }));

    const startTime = performance.now();
    let raf = 0;

    const render = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / DURATION_MS);
      setProgress(p);

      if (p < 0.24) setPhaseLabel('FIRST-PERSON LAUNCH · 3000 STUDIOS UNIVERSE');
      else if (p < 0.72) setPhaseLabel('PASSING WHAT 3000 STUDIOS HAS BUILT');
      else setPhaseLabel('WARPING INTO THE FUTURE');

      // Deep space cosmos background
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      bg.addColorStop(0, '#101530');
      bg.addColorStop(0.5, '#070914');
      bg.addColorStop(1, '#020308');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Dynamic cosmic nebula glow
      const warpBoost = p > 0.72 ? (p - 0.72) / 0.28 : 0;
      const cx = w * 0.5 + Math.sin(elapsed * 0.0006) * w * 0.025;
      const cy = h * 0.5 + Math.cos(elapsed * 0.0005) * h * 0.02;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const neb1 = ctx.createRadialGradient(cx - w * 0.18, cy - h * 0.1, 0, cx - w * 0.18, cy - h * 0.1, w * 0.48);
      neb1.addColorStop(0, 'rgba(155, 107, 255, 0.22)');
      neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, w, h);

      const neb2 = ctx.createRadialGradient(cx + w * 0.2, cy + h * 0.12, 0, cx + w * 0.2, cy + h * 0.12, w * 0.44);
      neb2.addColorStop(0, 'rgba(62, 232, 255, 0.18)');
      neb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      // Forward flight speed (accelerates dramatically into the future!)
      const speed = 0.045 + warpBoost * 0.19;
      const focal = Math.min(w, h) * 0.72;

      // Draw streaking 3D warp stars
      for (const s of stars) {
        const prevZ = s.z;
        s.z -= speed;
        if (s.z <= 0.08) {
          s.z = 10;
          s.x = (Math.random() - 0.5) * 3.4;
          s.y = (Math.random() - 0.5) * 2.4;
          continue;
        }
        const sx = cx + (s.x / s.z) * focal;
        const sy = cy + (s.y / s.z) * focal;
        const px = cx + (s.x / (prevZ + speed * (1.8 + warpBoost * 4.5))) * focal;
        const py = cy + (s.y / (prevZ + speed * (1.8 + warpBoost * 4.5))) * focal;
        if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

        const alpha = Math.min(1, (1 - s.z / 10) * 1.15);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = Math.max(0.8, (1 - s.z / 10) * s.size * 1.6);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Draw 3D perspective tunnel rings rushing past camera
      const ringCount = 9;
      for (let i = 0; i < ringCount; i++) {
        const rz = ((i * 1.15 - (elapsed * 0.0014 * (1 + warpBoost * 2.5))) % 10 + 10) % 10;
        if (rz < 0.25) continue;
        const rad = (1.15 / rz) * focal;
        const alpha = Math.max(0, Math.min(0.28, (1 - rz / 10) * 0.34));
        ctx.strokeStyle = i % 2 === 0 ? `rgba(242, 200, 103, ${alpha})` : `rgba(62, 232, 255, ${alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw 3000 Studios creations flying past in first-person 3D perspective!
      const travelZ = p * 9.8;
      // Sort back-to-front
      const sorted = flybyItems
        .map((item, idx) => ({ item, idx, z: item.zStart - travelZ }))
        .filter((e) => e.z > 0.16 && e.z < 5.2)
        .sort((a, b) => b.z - a.z);

      for (const { item, idx, z } of sorted) {
        const projScale = focal / z;
        const wx = item.side * 0.52;
        const wy = item.yBias;
        const sx = cx + wx * projScale;
        const sy = cy + wy * projScale;
        const cardW = Math.min(w * 0.52, Math.max(70, 0.52 * projScale));
        const cardH = cardW * 0.72;
        const fadeIn = Math.min(1, (5.2 - z) / 1.4);
        const fadeOut = Math.min(1, (z - 0.16) / 0.45);
        const alpha = Math.max(0, Math.min(1, fadeIn * fadeOut));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(sx, sy);

        // Glowing hologram card frame
        ctx.shadowColor = item.accent;
        ctx.shadowBlur = 24;
        ctx.fillStyle = 'rgba(10, 14, 28, 0.86)';
        ctx.strokeStyle = item.accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Draw real studio artwork inside frame
        const img = images[idx];
        const pad = Math.max(6, cardW * 0.045);
        const imgH = cardH * 0.72;
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(-cardW / 2 + pad, -cardH / 2 + pad, cardW - pad * 2, imgH - pad, 8);
          ctx.clip();
          ctx.drawImage(img, -cardW / 2 + pad, -cardH / 2 + pad, cardW - pad * 2, imgH - pad);
          ctx.restore();
        }

        // Caption strip
        const fontSize = Math.max(10, Math.min(16, cardW * 0.062));
        ctx.fillStyle = '#f4f7ff';
        ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText(item.label.slice(0, 26), -cardW / 2 + pad, -cardH / 2 + imgH + fontSize * 1.15);

        ctx.fillStyle = item.accent;
        ctx.font = `600 ${Math.max(8, fontSize * 0.68)}px monospace`;
        ctx.fillText(item.sub, -cardW / 2 + pad, -cardH / 2 + imgH + fontSize * 2.15);

        ctx.restore();
      }

      // Final "INTO THE FUTURE" warp portal & seamless dissolve into the homepage
      if (warpBoost > 0) {
        ctx.save();
        const portalR = Math.max(w, h) * (0.08 + warpBoost * 0.95);
        const portal = ctx.createRadialGradient(cx, cy, 0, cx, cy, portalR);
        portal.addColorStop(0, `rgba(240, 246, 255, ${(warpBoost * 0.92).toFixed(3)})`);
        portal.addColorStop(0.35, `rgba(127, 175, 255, ${(warpBoost * 0.55).toFixed(3)})`);
        portal.addColorStop(0.7, `rgba(179, 160, 255, ${(warpBoost * 0.25).toFixed(3)})`);
        portal.addColorStop(1, 'rgba(7, 9, 17, 0)');
        ctx.fillStyle = portal;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      if (p >= 1) {
        finish();
        return;
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [flybyItems, reduced, finish]);

  return (
    <div
      className={`vu-opener${exiting ? ' is-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="3000 Studios Space Opener"
      data-space-opener="true"
    >
      <audio ref={audioRef} src={THEME_AUDIO_SRC} preload="auto" playsInline loop />
      <canvas ref={canvasRef} className="vu-opener-canvas" aria-hidden="true" />

      <div className="vu-opener-hud">
        <div className="vu-opener-top">
          <span className="vu-opener-badge">
            <Sparkle size={14} weight="fill" />
            <span>{phaseLabel}</span>
          </span>

          <div className="vu-opener-actions">
            <button
              type="button"
              className="vu-opener-btn"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute 3000 Studios Podcast Theme' : 'Mute 3000 Studios Podcast Theme'}
            >
              {muted ? <SpeakerSlash size={18} weight="bold" /> : <SpeakerHigh size={18} weight="bold" />}
              <span>{muted ? 'Unmute' : 'Mute'}</span>
            </button>
            <button
              type="button"
              className="vu-opener-btn vu-opener-btn--skip"
              onClick={finish}
              aria-label="Skip space opener intro"
            >
              <span>Skip Intro</span>
              <FastForward size={16} weight="bold" />
            </button>
          </div>
        </div>

        <div className="vu-opener-center">
          <p className="vu-opener-kicker">3000 STUDIOS · VIP</p>
          <h2 className="vu-opener-headline">
            {progress > 0.72 ? 'INTO THE FUTURE.' : 'A THOUSAND POSSIBILITIES.'}
          </h2>
          {needsSoundTap && (
            <button
              type="button"
              className="vu-opener-sound-cta"
              onClick={enableSound}
            >
              <SpeakerHigh size={18} weight="fill" />
              <span>Tap for Sound — 3000 Studios Podcast Theme</span>
            </button>
          )}
        </div>

        <div className="vu-opener-foot">
          <span className="vu-opener-track">♪ 3000 Studios Podcast Theme</span>
          <div className="vu-opener-bar" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress.toFixed(3)})` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
