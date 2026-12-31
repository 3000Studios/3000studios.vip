import { Link } from 'react-router-dom';
import { PublicLayoutV2 } from '../v2/PublicLayoutV2';
import '../styles/hire.css';

/**
 * /hire/audit — the $249 Audit Fix Sprint. This offer is live on
 * 3000studios.space/hire/audit; Step 1 is the $49 Website Revenue Leak Audit on
 * 3000studios.space/hire/audit; Step 2 (optional) is this $249 sprint.
 * One price each, same for everyone — no credit tier
 * (Tim locked 2026-12-30).
 */

const SPRINT_STRIPE_URL = 'https://buy.stripe.com/9B67sLbh3eXk3d60VsbAs16';
const AUDIT_49_URL =
  'https://3000studios.space/hire/audit/?utm_source=3000studios.vip&utm_medium=referral&utm_campaign=hire-49-audit';

const INCLUDES = [
  {
    title: 'Performance audit',
    copy: 'Your site is measured the way visitors experience it: load speed, page weight, and the bottlenecks slowing real pages down on real devices.',
  },
  {
    title: 'SEO audit',
    copy: 'Titles, descriptions, headings, internal linking, sitemap and indexability — checked page by page so search engines can find and rank what you publish.',
  },
  {
    title: 'Accessibility audit',
    copy: 'Contrast, keyboard navigation, focus states, labels and motion settings reviewed against accessible practice, so more visitors can actually use the site.',
  },
  {
    title: 'Conversion audit',
    copy: 'The path from landing page to enquiry or checkout is walked end to end, and every point where visitors stall, get confused or leave is flagged.',
  },
  {
    title: 'A written fix list',
    copy: 'You receive the findings as a plain, prioritised written list — what is wrong, why it matters, and what fixing it involves — yours to keep either way.',
  },
  {
    title: 'The fixes applied',
    copy: 'The sprint does not stop at the report: the fixes from the list are applied to your site as part of the same engagement, then the site is re-checked.',
  },
] as const;

export function HireAuditPage() {
  return (
    <PublicLayoutV2>
      <div className="em-wrap hire-wrap">
        <header className="hire-hero">
          <span className="em-kicker">Hire · Fixed-Price Sprint</span>
          <h1>
            The $249 <span className="hire-accent">Audit Fix Sprint</span>
          </h1>
          <p>
            A complete audit of your existing website — performance, SEO, accessibility and conversion — delivered
            as a written fix list, with the fixes applied. One fixed price, one focused sprint, run by 3000
            Studios.
          </p>
          <div className="hire-audit-price">
            <span className="hire-price">$249</span>
            <span>Fixed price · Paid securely through Stripe · No subscription</span>
          </div>
        </header>

        <section aria-labelledby="audit-includes-title">
          <div className="em-sec-head" style={{ marginTop: 28 }}>
            <div>
              <h2 id="audit-includes-title" style={{ fontSize: 'clamp(28px, 5vw, 44px)', margin: 0 }}>
                What the sprint includes
              </h2>
            </div>
          </div>
          <div className="hire-includes">
            {INCLUDES.map((item) => (
              <article key={item.title} className="hire-lane">
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="hire-cta" aria-labelledby="audit-buy-title">
          <h2 id="audit-buy-title">Book the sprint</h2>
          <p>
            Step 1: start with the $49 Website Revenue Leak Audit. Step 2 (optional): book this $249 Audit Fix
            Sprint — one price for everyone, separate optional steps.
          </p>
          <div className="hire-buyrow" style={{ marginTop: 0 }}>
            <a className="hire-buy" href={SPRINT_STRIPE_URL} target="_blank" rel="noopener noreferrer">
              Buy the $249 Audit Fix Sprint
            </a>
            <a className="hire-buy hire-buy--ghost" href={AUDIT_49_URL}>
              Start the $49 Revenue Leak Audit
            </a>
          </div>
          <p className="hire-note">
            Payment is taken on Stripe&apos;s own secure checkout — 3000 Studios never sees or stores your card
            details. Questions before you book? <Link to="/contact">Contact the studio</Link> or read about the{' '}
            <Link to="/hire">full range of studio services</Link>.
          </p>
        </section>
      </div>
    </PublicLayoutV2>
  );
}
