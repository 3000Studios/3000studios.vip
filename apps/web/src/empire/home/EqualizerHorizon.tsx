import { useEffect, useRef } from 'react';
import { useGlobalMusic } from '../../components/GlobalMusic';

const BARS = 56;

/**
 * Equalizer Horizon: a canvas strip at the base of the hero. Bars run a
 * tasteful simulated pulse that lifts while the GlobalMusic player is
 * playing. Pauses off-screen and when the tab is hidden; renders one static
 * gradient frame under prefers-reduced-motion.
 */
export function EqualizerHorizon() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const music = useGlobalMusic();
  const playingRef = useRef(music.isPlaying);
  useEffect(() => {
    playingRef.current = music.isPlaying;
  }, [music.isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawFrame = (t: number, animated: boolean) => {
      const w = canvas.width;
      const h = canvas.height;
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, '#22d3ee');
      grad.addColorStop(0.55, '#a855f7');
      grad.addColorStop(1, '#ff2daa');
      ctx.fillStyle = grad;
      const bw = w / BARS;
      const boost = playingRef.current ? 0.55 : 0.22;
      for (let i = 0; i < BARS; i++) {
        const wave = animated
          ? 0.5 + 0.5 * Math.sin(t / 520 + i * 0.55) * Math.sin(t / 910 + i * 0.21)
          : 0.5 + 0.5 * Math.sin(i * 0.55) * Math.sin(i * 0.21);
        const level = 0.12 + wave * boost;
        const bh = Math.max(3, level * h);
        ctx.globalAlpha = 0.55 + wave * 0.45;
        ctx.fillRect(i * bw + 1, h - bh, Math.max(1, bw - 2), bh);
      }
      ctx.globalAlpha = 1;
    };

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      if (reduced) drawFrame(0, false);
    };
    resize();
    window.addEventListener('resize', resize);
    if (reduced) {
      return () => window.removeEventListener('resize', resize);
    }

    let raf = 0;
    let visible = true;
    const loop = (t: number) => {
      if (visible && !document.hidden) drawFrame(t, true);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    let io: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
      });
      io.observe(canvas);
    }
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="em-eq"
      aria-hidden="true"
      data-playing={music.isPlaying ? 'true' : undefined}
    />
  );
}
