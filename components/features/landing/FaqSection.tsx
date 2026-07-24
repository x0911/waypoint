/**
 * FaqSection — §6.4
 *
 * FAQ section with accessible keyboard-navigable accordions.
 * Addresses common visitor questions about privacy, collaboration, exports, and free tier.
 */

import { ChevronDown, HelpCircle } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: 'Is my trip data private by default?',
    answer:
      'Yes. Every trip you create is strictly private and accessible only to you and the people you explicitly invite. You can optionally toggle "Public Share Link" on any trip to create a read-only URL.',
  },
  {
    question: 'How many people can collaborate on one trip?',
    answer:
      'There is no limit on collaborators. You can invite as many friends, family members, or co-planners as you need via email invitation.',
  },
  {
    question: 'Do collaborators need an account to view or edit?',
    answer:
      'To edit an itinerary with full real-time co-authoring rights, collaborators create a free account. However, to view a public itinerary, no account or login is required at all.',
  },
  {
    question: 'Can I export or print my itinerary?',
    answer:
      'Yes! You can view your complete itinerary in a clean print-friendly format or copy summary text for sharing in group chats.',
  },
  {
    question: 'Is Waypoint free to use?',
    answer:
      'Yes, Waypoint is free during early access. Built as a high-performance portfolio & demonstration project, all core features—including real-time editing and interactive maps—are unlocked.',
  },
  {
    question: 'How does real-time collaboration work?',
    answer:
      'Waypoint uses Supabase Realtime subscriptions. When anyone in your group reorders an activity, adds a note, or updates a cost, the change broadcasts instantly to all active browsers with zero page reloads.',
  },
];

export function FaqSection() {
  return (
    <section className="bg-background py-24 border-t border-border" id="faq" aria-label="Frequently Asked Questions">
      <div className="container-page max-w-4xl">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent mb-3">
            <HelpCircle size={13} />
            Got Questions?
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground text-lg">
            Everything you need to know about planning trips with Waypoint.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="rounded-2xl border border-border bg-card shadow-md overflow-hidden divide-y divide-border">
          {FAQS.map((faq, index) => (
            <details key={faq.question} className="group" open={index === 0}>
              <summary className="flex cursor-pointer items-center justify-between gap-4 p-6 text-left font-heading text-base font-semibold text-foreground select-none hover:text-primary transition-colors duration-micro list-none [&::-webkit-details-marker]:hidden">
                <span>{faq.question}</span>
                <ChevronDown
                  size={18}
                  className="shrink-0 text-muted transition-transform duration-standard group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-6 pb-6 text-sm text-muted-foreground leading-relaxed">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
