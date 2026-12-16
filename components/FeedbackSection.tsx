import React from 'react';
import { ArrowUpRight, Bug, Lightbulb } from 'lucide-react';

const REPO_URL = 'https://github.com/jack9301/imagehero';
const CONTACT_EMAIL = 'hello@imagehero.net';

interface Props {
  navigate: (path: string) => void;
}

/**
 * Feedback used to be a form that posted nowhere while displaying a feed of
 * invented testimonials. Now it offers two routes that actually deliver, and
 * says plainly that this page collects nothing.
 */
const FeedbackSection: React.FC<Props> = ({ navigate }) => (
  <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8">
    <div className="rounded-[5px] border border-line bg-surface-raised p-8 sm:p-12">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16">
        <div>
          <p className="label-mono mb-4 flex items-center gap-2.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Feedback
          </p>
          <h2 className="max-w-lg text-3xl font-semibold sm:text-4xl">
            Found a bug, or want something else?
          </h2>
          <p className="mt-4 max-w-xl text-ink-muted">
            ImageHero is small on purpose, and it gets better in direct proportion to what people
            actually hit. Both routes below reach a real inbox.
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            <a
              href={`${REPO_URL}/issues/new`}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 rounded-[3px] bg-accent px-5 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#14161a] transition-[filter] hover:brightness-110"
            >
              <Bug className="h-3.5 w-3.5" />
              Open an issue
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=ImageHero%20feedback`}
              className="inline-flex items-center gap-2 rounded-[3px] border border-line-strong px-5 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-surface-inset"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              Send an email
            </a>
          </div>
        </div>

        <div className="space-y-5 border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <h3 className="label-mono">What we do not collect</h3>
          <ul className="space-y-3 text-sm text-ink-muted">
            {[
              'No feedback form on this page, so nothing is posted anywhere.',
              'No analytics script, no trackers, no cookies.',
              'No account, and no email address unless you choose to send one.',
            ].map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-steel" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <button
            onClick={() => navigate('/privacy')}
            className="inline-flex items-center gap-1.5 text-sm text-ink-muted underline underline-offset-4 transition-colors hover:text-ink"
          >
            Read the privacy policy
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  </section>
);

export default FeedbackSection;
