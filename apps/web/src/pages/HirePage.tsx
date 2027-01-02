import { Link } from 'react-router-dom';
import { PublicLayoutV2 } from '../v2/PublicLayoutV2';
import { LiveVideo } from '../cinema/LiveVideo';
import '../styles/hire.css';
import { FULL_BOOKS } from '../data/storeBooks.full';

/**
 * /hire — 3000 Studios services. Four engagement lanes, each proven by a
 * live product on this site. Posted prices are the real ones: Step 1 the $49 Website
 * Revenue Leak Audit, Step 2 (optional) the $249 Audit Fix Sprint.
 * No credit tier (Tim locked 2026-12-30). Every other lane is scoped per project through
 * the contact / scoping route — no invented prices.
 */

const LANES = [
  {
    title: 'Custom Web & E-Commerce Systems',
    copy: 'Fast, mobile-first websites and storefronts built to sell: product catalogues, checkout flows, and content systems that stay quick under real traffic. This flagship site — its book catalogue, stores and live pages — is designed, built and run by the studio.',
    proofTo: '/books',
    proofLabel: `See the proof: the ${FULL_BOOKS.length}-title Books catalogue`,
  },
  {
    title: 'AI & Automation Pipelines',
    copy: 'Practical automation that removes repetitive work: publishing pipelines, catalogue and inventory sync, content production workflows, and monitoring that reports what actually happened. Systems are built to run unattended and to prove their own output.',
    proofTo: '/shop',
    proofLabel: 'See the proof: the studio Shop, kept in sync',
  },
  {
    title: 'Game / 3D / Interactive Media',
    copy: 'Playable, polished interactive work — full-physics 3D games with real art, sound and touch-first controls, shipped to real stores. AEROPOCALYPSE: ONLINE, the studio arcade flight game with 25 stages and 24 bosses, is live on Google Play.',
    proofTo: '/aeropocalypse',
    proofLabel: 'See the proof: AEROPOCALYPSE: ONLINE',
  },
  {
    title: 'Music, Voice & Brand Production',
    copy: 'Original songs, voice work and brand audio produced end to end — writing, production, artwork and release preparation. The studio catalogue streams on every major platform, with new singles released weekly.',
    proofTo: '/music',
    proofLabel: 'See the proof: the Music Vault',
  },
] as const;

export function HirePage() {
  return (
    <PublicLayoutV2>
      <div className="em-wrap hire-wrap">
        <header className="hire-hero cx-has-herovideo">
          <div className="cx-herovideo" aria-hidden="true">
            <LiveVideo topic="hire" eager />
          </div>
          <span className="em-kicker">Services</span>
          <h1>
            Hire <span className="hire-accent">3000 Studios</span>
          </h1>
          <p>
            One studio for web systems, automation, games and media. Every lane below is backed by a working
            product you can open right now on this site — no slide decks, no vapour. Tell us what you are building
            and we will scope it honestly.
          </p>
        </header>

        <section aria-labelledby="hire-lanes-title">
          <div className="em-sec-head" style={{ marginTop: 28 }}>
            <div>
              <h2 id="hire-lanes-title" style={{ fontSize: 'clamp(28px, 5vw, 44px)', margin: 0 }}>
                What the studio builds
              </h2>
            </div>
          </div>
          <div className="hire-lanes">
            {LANES.map((lane) => (
              <article key={lane.title} className="hire-lane">
                <h3>{lane.title}</h3>
                <p>{lane.copy}</p>
                <Link className="hire-proof" to={lane.proofTo}>
                  {lane.proofLabel} →
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="hire-menu" aria-labelledby="hire-menu-title">
          <div className="em-sec-head">
            <div>
              <h2 id="hire-menu-title" style={{ fontSize: 'clamp(28px, 5vw, 44px)', margin: 0 }}>
                Service menu
              </h2>
              <p>Step 1: $49 audit. Step 2 (optional): $249 Fix Sprint. Everything else is scoped per project after a short scoping call, so the quote matches the work.</p>
            </div>
          </div>
          <div className="hire-menu-list">
            <div className="hire-menu-row">
              <div>
                <h3>Website Revenue Leak Audit</h3>
                <p>Step 1: a practical, evidence-backed review of one public webpage and its main customer action, delivered within 24 hours.</p>
              </div>
              <span className="hire-price">$49</span>
              <a className="em-btn" href="https://3000studios.space/hire/audit/?utm_source=3000studios.vip&utm_medium=referral&utm_campaign=hire-49-audit">
                Start the $49 audit
              </a>
            </div>
            <div className="hire-menu-row">
              <div>
                <h3>Audit Fix Sprint</h3>
                <p>A full audit of your existing site — performance, SEO, accessibility and conversion — with a written fix list and the fixes applied. One fixed price, paid up front through Stripe.</p>
              </div>
              <span className="hire-price">$249</span>
              <Link className="em-btn" to="/hire/audit">
                Book the sprint
              </Link>
            </div>
            {LANES.map((lane) => (
              <div key={lane.title} className="hire-menu-row">
                <div>
                  <h3>{lane.title}</h3>
                  <p>Scoped per project — book a scoping call and get a written scope and quote before any work starts.</p>
                </div>
                <span className="hire-scope">Scoped per project</span>
                <Link className="em-btn em-btn--ghost" to="/contact">
                  Book a scoping call
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="hire-cta" aria-labelledby="hire-cta-title">
          <h2 id="hire-cta-title">Start with the audit, or start with a conversation</h2>
          <p>
            Start with the $49 audit, then decide on the optional $249 Audit Fix Sprint: a real audit, a written fix
            list, and the fixes applied to your live site. For anything bigger, book a scoping call and we will
            map the project together.
          </p>
          <div className="hire-buyrow" style={{ marginTop: 0 }}>
            <Link className="em-btn" to="/hire/audit">
              The $249 Audit Fix Sprint
            </Link>
            <Link className="em-btn em-btn--ghost" to="/contact">
              Book a scoping call
            </Link>
          </div>
        </section>
      </div>
    </PublicLayoutV2>
  );
}
