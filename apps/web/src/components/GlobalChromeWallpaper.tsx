import { useEffect, useRef } from 'react';

export interface GlobalChromeWallpaperProps {
  zone: 'header' | 'footer';
}

/**
 * Shared global live moving wallpaper rendered consistently in BOTH the
 * site header and footer across every route. Lightweight HTML5 Canvas
 * cosmic aurora + flowing gold/cyan studio ribbons + starlight drift.
 * Respects prefers-reduced-motion with a crisp static render.
 */
export function GlobalChromeWallpaper({ zone }: GlobalChromeWallpaperProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let visible = true;
    let raf = 0;

    // Deterministic starlight motes so header and footer share the same visual rhythm
    const motes = Array.from({ length: reduced ? 16 : 36 }, (_, i) => {
      const seed = (i * 2654435761) >>> 0;
      const r1 = ((seed & 0xffff) / 0xffff);
      const r2 = (((seed >>> 16) & 0xffff) / 0xffff);
      return {
        x: r1,
        y: r2,
        speed: 0.012 + (i % 7) * 0.0045,
        radius: 0.8 + (i % 4) * 0.55,
        phase: i * 1.17,
        gold: i % 3 !== 0,
      };
    });

    /* Live response (Boss order, 2027-01-02): the ribbons lean toward the
       pointer or finger, a spotlight follows it, and every tap or click
       drops a shockwave with sparks. */
    const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, on: 0 };
    const waves: { x: number; y: number; t0: number }[] = [];
    const onMove = (e: PointerEvent) => {
      const r = parent.getBoundingClientRect();
      ptr.tx = (e.clientX - r.left) / Math.max(1, r.width);
      ptr.ty = (e.clientY - r.top) / Math.max(1, r.height);
      ptr.on = 1;
    };
    const onLeave = () => {
      ptr.on = 0;
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      waves.push({ x: ptr.tx, y: ptr.ty, t0: performance.now() });
      if (waves.length > 6) waves.shift();
    };
    parent.addEventListener('pointermove', onMove, { passive: true });
    parent.addEventListener('pointerdown', onDown, { passive: true });
    parent.addEventListener('pointerleave', onLeave, { passive: true });

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (ms: number) => {
      if (!w || !h) return;
      const t = reduced ? 12000 : ms;
      ptr.x += (ptr.tx - ptr.x) * 0.12;
      ptr.y += (ptr.ty - ptr.y) * 0.12;
      const pull = ptr.on;
      ctx.clearRect(0, 0, w, h);

      // Shared deep cosmic base gradient
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, 'rgba(7, 9, 20, 0.94)');
      bg.addColorStop(0.5, 'rgba(13, 14, 34, 0.90)');
      bg.addColorStop(1, 'rgba(6, 12, 24, 0.94)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Moving cosmic aurora glows (identical palette in header and footer)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const orbs = [
        { cx: 0.18 + Math.sin(t * 0.00032) * 0.11, cy: 0.5 + Math.cos(t * 0.00024) * 0.25, r: Math.max(w * 0.26, 180), c: 'rgba(242, 200, 103, 0.16)' },
        { cx: 0.52 + Math.cos(t * 0.00028) * 0.13, cy: 0.45 + Math.sin(t * 0.0003) * 0.25, r: Math.max(w * 0.28, 200), c: 'rgba(155, 107, 255, 0.17)' },
        { cx: 0.84 + Math.sin(t * 0.00035 + 1.4) * 0.1, cy: 0.55 + Math.cos(t * 0.00022) * 0.25, r: Math.max(w * 0.24, 170), c: 'rgba(62, 232, 255, 0.15)' },
      ];
      for (const orb of orbs) {
        orb.cx += (ptr.x - orb.cx) * 0.18 * pull;
        orb.cy += (ptr.y - orb.cy) * 0.18 * pull;
        const g = ctx.createRadialGradient(orb.cx * w, orb.cy * h, 0, orb.cx * w, orb.cy * h, orb.r);
        g.addColorStop(0, orb.c);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // Flowing dual studio light ribbons (gold & cyan)
      const ribbons = [
        { color: 'rgba(242, 200, 103, 0.28)', freq: 0.0042, speed: 0.00085, amp: Math.min(h * 0.28, 26), yBase: h * 0.48, lw: 1.5 },
        { color: 'rgba(62, 232, 255, 0.24)', freq: 0.0056, speed: -0.0007, amp: Math.min(h * 0.24, 22), yBase: h * 0.56, lw: 1.2 },
        { color: 'rgba(155, 107, 255, 0.20)', freq: 0.0031, speed: 0.00055, amp: Math.min(h * 0.32, 30), yBase: h * 0.42, lw: 1.1 },
      ];
      const step = Math.max(12, Math.floor(w / 72));
      for (const r of ribbons) {
        ctx.beginPath();
        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.lw;
        for (let x = 0; x <= w + step; x += step) {
          const near = Math.exp(-(((x - ptr.x * w) / (w * 0.08)) ** 2));
          const y =
            (ptr.y * h - r.yBase) * near * 0.7 * pull +
            r.yBase +
            Math.sin(x * r.freq + t * r.speed) * r.amp +
            Math.cos(x * r.freq * 0.5 - t * r.speed * 0.6) * (r.amp * 0.4);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Pointer spotlight + tap shockwaves
      if (pull > 0) {
        const px = ptr.x * w;
        const py = ptr.y * h;
        const sg = ctx.createRadialGradient(px, py, 0, px, py, Math.max(90, h * 1.6));
        sg.addColorStop(0, 'rgba(255, 236, 180, 0.34)');
        sg.addColorStop(0.35, 'rgba(62, 232, 255, 0.12)');
        sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
      const nowMs = performance.now();
      for (let i = waves.length - 1; i >= 0; i--) {
        const wv = waves[i];
        const age = (nowMs - wv.t0) / 750;
        if (age >= 1) {
          waves.splice(i, 1);
          continue;
        }
        const cx = wv.x * w;
        const cy = wv.y * h;
        const rad = 8 + age * Math.max(120, w * 0.12);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(242, 200, 103, ${(0.75 * (1 - age)).toFixed(3)})`;
        ctx.lineWidth = 2.5 * (1 - age) + 0.5;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(62, 232, 255, ${(0.5 * (1 - age)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, rad * 0.62, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2 + wv.t0;
          const d = rad * (0.7 + (k % 3) * 0.15);
          ctx.fillStyle = k % 2 ? `rgba(255, 226, 148, ${(1 - age).toFixed(3)})` : `rgba(126, 240, 255, ${(1 - age).toFixed(3)})`;
          ctx.fillRect(cx + Math.cos(a) * d - 1.5, cy + Math.sin(a) * d - 1.5, 3, 3);
        }
        ctx.restore();
      }

      // Drifting starlight motes
      for (const m of motes) {
        const x = ((m.x + t * 0.000018 * m.speed * 20) % 1) * w;
        const y = ((m.y + Math.sin(t * 0.0004 + m.phase) * 0.06 + 1) % 1) * h;
        const alpha = 0.28 + 0.42 * (0.5 + 0.5 * Math.sin(t * 0.0018 + m.phase));
        ctx.fillStyle = m.gold
          ? `rgba(255, 226, 148, ${alpha.toFixed(2)})`
          : `rgba(126, 240, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x, y, m.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(12000);
    });
    ro.observe(parent);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '80px' },
    );
    io.observe(canvas);

    const unbind = () => {
      parent.removeEventListener('pointermove', onMove);
      parent.removeEventListener('pointerdown', onDown);
      parent.removeEventListener('pointerleave', onLeave);
    };

    if (reduced) {
      draw(12000);
      return () => {
        ro.disconnect();
        io.disconnect();
        unbind();
      };
    }

    const loop = (now: number) => {
      if (visible && !document.hidden) {
        draw(now);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      unbind();
    };
  }, [zone]);

  return (
    <canvas
      ref={canvasRef}
      className={`chrome-live-wallpaper chrome-live-wallpaper--${zone}`}
      data-chrome-wallpaper="global"
      data-chrome-zone={zone}
      aria-hidden="true"
    />
  );
}
