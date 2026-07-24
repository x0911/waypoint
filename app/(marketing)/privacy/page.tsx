/**
 * Privacy Policy page — Phase 5
 *
 * GDPR-oriented policy covering data collection, legal basis, sub-processors,
 * international transfers, user rights, cookies, and data retention.
 *
 * IMPORTANT: This is a standard-shape template, not legal advice.
 * Have this reviewed by a qualified legal professional before relying on it
 * for a live product, especially if serving EU users (GDPR / Czech DPA).
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, ChevronDown } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How Waypoint collects, uses, and protects your personal data, and your rights under GDPR.',
};

// ─── Accordion ────────────────────────────────────────────────────

interface AccordionItemProps {
  id: string;
  title: string;
  children: React.ReactNode;
}

function AccordionItem({ id, title, children }: AccordionItemProps) {
  return (
    <details
      id={id}
      className="group border-b border-border last:border-b-0"
    >
      <summary
        className="flex cursor-pointer items-center justify-between gap-4 py-5 text-left font-heading text-base font-semibold text-foreground select-none hover:text-primary transition-colors duration-micro list-none [&::-webkit-details-marker]:hidden"
      >
        {title}
        <ChevronDown
          size={18}
          strokeWidth={2}
          className="shrink-0 text-muted transition-transform duration-standard group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="pb-5 text-sm text-muted-foreground leading-relaxed space-y-3">
        {children}
      </div>
    </details>
  );
}

// ─── Page ─────────────────────────────────────────────────────────

const LAST_UPDATED = 'July 2026';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav bar */}
      <header className="border-b border-border bg-surface/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="container-page flex h-14 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <MapPin size={20} strokeWidth={2} className="text-accent" aria-hidden="true" />
            <span className="font-heading text-lg font-bold text-foreground">Waypoint</span>
          </Link>
          <Link
            href="/"
            className="text-sm font-medium text-muted hover:text-foreground transition-colors duration-micro"
          >
            ← Back to home
          </Link>
        </div>
      </header>

      <main className="container-page py-16 max-w-3xl">
        {/* Heading */}
        <div className="mb-12">
          <h1 className="font-heading text-3xl font-bold text-foreground mb-3">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted">
            Last updated: {LAST_UPDATED}
          </p>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            This policy explains how Waypoint (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) collects, uses, and
            protects personal data when you use this application. This is a portfolio/demo
            project — please read this alongside any disclaimers on the home page.
          </p>
          <div className="mt-4 rounded-lg border border-warning/30 bg-warning/5 p-4 text-sm text-muted-foreground">
            <strong className="text-foreground">Note:</strong> This policy is a standard-shape
            template and is{' '}
            <strong className="text-foreground">not legal advice</strong>. It should be reviewed
            by a qualified legal professional before being used in a live product with real
            users, especially within the EU where GDPR applies.
          </div>
        </div>

        {/* Accordion sections */}
        <div className="rounded-2xl border border-border bg-card shadow-md overflow-hidden">
          <AccordionItem id="who-we-are" title="1. Who we are / Data controller">
            <p>
              Waypoint is a collaborative trip planning application. It is currently operated as a
              portfolio/demonstration project.
            </p>
            <p>
              <strong className="text-foreground">[PLACEHOLDER — fill in before live launch]:</strong>{' '}
              Data controller name, registered address, and contact email. If based in the EU,
              include country and applicable supervisory authority.
            </p>
            <p>
              Contact for privacy enquiries:{' '}
              <span className="text-primary">[privacy@yourdomain.com]</span>
            </p>
          </AccordionItem>

          <AccordionItem id="data-we-collect" title="2. What data we collect">
            <p>We collect the following categories of personal data:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-foreground">Account data:</strong> email address, display
                name, and optionally an avatar URL — provided when you register or update your
                profile.
              </li>
              <li>
                <strong className="text-foreground">Trip content:</strong> trips, days, activities,
                photos, and associated metadata (dates, locations, costs) that you create within
                the app.
              </li>
              <li>
                <strong className="text-foreground">Collaboration metadata:</strong> who has been
                invited to or has accepted access to each trip, and their role (owner / editor /
                viewer).
              </li>
              <li>
                <strong className="text-foreground">Technical &amp; performance data:</strong>{' '}
                Vercel Speed Insights collects Core Web Vitals and page performance metrics. As of
                the time this policy was written, Vercel Speed Insights operates without persistent
                cookies and does not use cross-site tracking — verify this against{' '}
                <a
                  href="https://vercel.com/docs/speed-insights/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Vercel&apos;s current documentation
                </a>{' '}
                before relying on it, as their data practices can change.
              </li>
            </ul>
          </AccordionItem>

          <AccordionItem id="legal-basis" title="3. Legal basis for processing">
            <p>Under GDPR, we rely on the following legal bases:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-foreground">Performance of a contract (Art. 6(1)(b)):</strong>{' '}
                Processing your account data and trip content is necessary to provide the core
                service you signed up for.
              </li>
              <li>
                <strong className="text-foreground">Legitimate interests (Art. 6(1)(f)):</strong>{' '}
                Basic security monitoring, performance measurement, and fraud prevention — where
                our legitimate interest is not overridden by your rights and freedoms.
              </li>
              <li>
                <strong className="text-foreground">Consent (Art. 6(1)(a)):</strong> Where we
                ask for your consent before processing (e.g., optional analytics beyond strictly
                necessary performance metrics), you can withdraw it at any time.
              </li>
            </ul>
          </AccordionItem>

          <AccordionItem id="sub-processors" title="4. Sub-processors and third parties">
            <p>We use the following third-party services that process data on our behalf:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-foreground">Supabase</strong> — database, authentication,
                and object storage. Data is stored in the region selected at project creation
                (confirm the region in your Supabase dashboard). Supabase is SOC 2 Type II
                certified. See:{' '}
                <a
                  href="https://supabase.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  supabase.com/privacy
                </a>
              </li>
              <li>
                <strong className="text-foreground">Vercel</strong> — application hosting and
                edge network. Your requests are routed through Vercel&apos;s global edge
                infrastructure. See:{' '}
                <a
                  href="https://vercel.com/legal/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  vercel.com/legal/privacy-policy
                </a>
              </li>
              <li>
                <strong className="text-foreground">MapTiler</strong> — map tiles and geocoding.
                Tile requests include your approximate IP address. See:{' '}
                <a
                  href="https://www.maptiler.com/privacy-policy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  maptiler.com/privacy-policy
                </a>
              </li>
            </ul>
          </AccordionItem>

          <AccordionItem id="international-transfers" title="5. International data transfers">
            <p>
              Your data may be transferred to and processed in countries outside the European
              Economic Area (EEA). Where this occurs, we rely on appropriate safeguards such as
              Standard Contractual Clauses (SCCs) approved by the European Commission to ensure
              an adequate level of protection.
            </p>
            <p>
              <strong className="text-foreground">[PLACEHOLDER]:</strong> Confirm the specific
              transfer mechanisms used by each sub-processor (Supabase, Vercel, MapTiler) and
              list them here before going live.
            </p>
          </AccordionItem>

          <AccordionItem id="data-retention" title="6. Data retention">
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-foreground">Account data:</strong> Retained for as long
                as your account is active. On account deletion, your profile and auth record are
                permanently deleted (cascading deletes in the database ensure related data is
                removed as well).
              </li>
              <li>
                <strong className="text-foreground">Trip content:</strong> Deleted when you
                delete the trip or when your account is deleted (cascade). Collaborator records
                are deleted when the trip or collaborator&apos;s account is deleted.
              </li>
              <li>
                <strong className="text-foreground">Performance metrics:</strong> Retained per
                Vercel&apos;s own retention policy (currently 30 days — verify).
              </li>
            </ul>
          </AccordionItem>

          <AccordionItem id="your-rights" title="7. Your rights under GDPR">
            <p>
              If you are located in the EU/EEA, you have the following rights under the General
              Data Protection Regulation:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-foreground">Access (Art. 15):</strong> Request a copy of
                the personal data we hold about you.
              </li>
              <li>
                <strong className="text-foreground">Rectification (Art. 16):</strong> Correct
                inaccurate data — you can update your display name and email in account settings.
              </li>
              <li>
                <strong className="text-foreground">Erasure (Art. 17):</strong> Request deletion
                of your account and all associated data — use the account deletion option in
                settings, or contact us.
              </li>
              <li>
                <strong className="text-foreground">Restriction (Art. 18):</strong> Request that
                we restrict processing of your data while a dispute is resolved.
              </li>
              <li>
                <strong className="text-foreground">Portability (Art. 20):</strong> Receive your
                data in a machine-readable format.{' '}
                <strong className="text-foreground">[PLACEHOLDER: itinerary export feature]</strong>
              </li>
              <li>
                <strong className="text-foreground">Objection (Art. 21):</strong> Object to
                processing based on legitimate interests.
              </li>
              <li>
                <strong className="text-foreground">Withdrawal of consent:</strong> Where
                processing is based on consent, you may withdraw it at any time without affecting
                the lawfulness of prior processing.
              </li>
              <li>
                <strong className="text-foreground">Supervisory authority:</strong> You have the
                right to lodge a complaint with your local data protection authority (in the Czech
                Republic: the{' '}
                <a
                  href="https://www.uoou.cz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Úřad pro ochranu osobních údajů (UOOU)
                </a>
                ).
              </li>
            </ul>
            <p>
              To exercise any of these rights, contact us at{' '}
              <span className="text-primary">[privacy@yourdomain.com]</span>.
            </p>
          </AccordionItem>

          <AccordionItem id="cookies" title="8. Cookies">
            <p>We use the following cookies:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-foreground">Strictly necessary:</strong> Supabase sets an
                auth session cookie ({' '}
                <code className="text-xs bg-secondary px-1 py-0.5 rounded">sb-access-token</code>,{' '}
                <code className="text-xs bg-secondary px-1 py-0.5 rounded">sb-refresh-token</code>
                ) required for authenticated sessions. These are exempt from ePrivacy consent
                requirements.
              </li>
              <li>
                <strong className="text-foreground">Performance / analytics:</strong> Vercel Speed
                Insights may set session identifiers. As noted in §2, the cookieless nature of
                these metrics should be verified against current Vercel documentation before
                making a claim about not requiring a cookie consent banner.
              </li>
            </ul>
            <p>
              <strong className="text-foreground">[PLACEHOLDER]:</strong> If any analytics
              cookies requiring consent are added, implement a cookie consent mechanism before
              deploying to production.
            </p>
          </AccordionItem>

          <AccordionItem id="children" title="9. Children's data">
            <p>
              Waypoint is not directed at children under the age of 16. We do not knowingly
              collect personal data from anyone under 16. If you become aware that a child has
              provided us with personal data, please contact us so we can delete it promptly.
            </p>
          </AccordionItem>

          <AccordionItem id="policy-changes" title="10. Changes to this policy">
            <p>
              We may update this privacy policy from time to time. The &ldquo;Last updated&rdquo; date
              at the top of this page reflects the most recent revision. We will notify registered
              users of material changes by email where required by law.
            </p>
          </AccordionItem>

          <AccordionItem id="contact" title="11. Contact">
            <p>
              For any privacy-related questions, requests, or concerns, please contact:
            </p>
            <p className="font-medium text-foreground">
              [PLACEHOLDER — data controller name]<br />
              <span className="font-normal text-muted-foreground">[address]</span><br />
              <span className="text-primary">[privacy@yourdomain.com]</span>
            </p>
          </AccordionItem>
        </div>

        {/* Footer note */}
        <p className="mt-8 text-xs text-muted text-center">
          Waypoint is a portfolio project.{' '}
          <Link href="/" className="text-primary hover:underline">
            Back to home
          </Link>
        </p>
      </main>
    </div>
  );
}
