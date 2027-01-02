import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Scroll-linked motion for every public page: one passive scroll listener
 *  writes --cx-sy (scroll offset) and --cx-sp (page progress 0-1) on <html>
 *  at most once per frame. CSS turns those into hero-video parallax, the
 *  header light sweep and section depth. Cards and sections additionally
 *  get a per-element progress (--cx-p) while they cross the screen, which
 *  drives a 3D rise-and-unblur; browsers with native scroll timelines do
 *  this in CSS instead and this loop skips it. */
export function ScrollCinema() {
  const { pathname } = useLocation();

  useEffect(() => {
    const html = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      html.classList.remove('cx-scroll');
      return;
    }
    html.classList.add('cx-scroll');
    const native = typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: view()');
    let raf = 0;
    let targets: HTMLElement[] = [];
    const collect = () => {
      if (native) return;
      targets = Array.from(document.querySelectorAll<HTMLElement>('.cx-vcard, .cx-depth'));
    };
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const vh = window.innerHeight || 1;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      html.style.setProperty('--cx-sy', y.toFixed(0));
      html.style.setProperty('--cx-sp', (y / max).toFixed(4));
      for (const el of targets) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -40 || r.top > vh + 40) continue;
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.65)));
        el.style.setProperty('--cx-p', p.toFixed(3));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    collect();
    const late = window.setTimeout(() => {
      collect();
      onScroll();
    }, 900);
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.clearTimeout(late);
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  return null;
}
