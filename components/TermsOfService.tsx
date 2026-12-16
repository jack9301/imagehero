import React from 'react';
import PageIntro from './PageIntro';

interface Props {
  onNavigate: (path: string) => void;
}

interface SectionProps {
  code: string;
  title: string;
  children: React.ReactNode;
}

/**
 * A ruled section of a standing page: mono index, display heading, muted
 * body copy. The hairline above each block is the only divider the page needs.
 */
const Section: React.FC<SectionProps> = ({ code, title, children }) => (
  <section className="mt-12 border-t border-line pt-9">
    <p className="edge-code">{code}</p>
    <h2 className="mt-3 font-display text-2xl font-semibold text-ink">{title}</h2>
    <div className="mt-5 space-y-4 text-ink-muted leading-relaxed">{children}</div>
  </section>
);

const TermsOfService: React.FC<Props> = ({ onNavigate }) => (
  <article className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
    <PageIntro
      eyebrow="Terms"
      title="Terms of use"
      lede="ImageHero is free to use. These terms cover the handful of things that actually need saying."
    />

    <p className="edge-code mt-9 flex flex-wrap gap-x-7 gap-y-2">
      <span>Free to use</span>
      <span>No account</span>
      <span>Personal and commercial</span>
      <span>As is</span>
    </p>

    <div className="sprocket mt-8" aria-hidden="true" />

    <Section code="Fig. 01" title="The service">
      <p>
        ImageHero is a free tool for compressing, resizing and converting images. It runs in your
        browser: the page decodes your file, redraws it and encodes the result on your own machine.
        There is no account to create, no subscription and no paid tier. Nothing about it asks for a
        payment method, and nothing about it sends your files anywhere.
      </p>
    </Section>

    <Section code="Fig. 02" title="What you may do with it">
      <p>
        You may use ImageHero for anything you like, personal or commercial. No permission needed,
        no attribution required, no watermark added to the output.
      </p>
      <p>
        Your files and the images you make from them stay yours. You keep every right you already
        had in them, and nothing in these terms transfers any of it to us.
      </p>
      <p>
        One thing to keep in mind: the output is produced by your browser&apos;s own image encoder.
        That is very good, and it is not always exactly what a particular publishing pipeline wants.
        Check the result before you rely on it. We make no promise that it is fit for any particular
        purpose.
      </p>
    </Section>

    <Section code="Fig. 03" title="Your files">
      <p>
        We never receive your images. They are not uploaded, not cached on a server and not stored
        anywhere we control, so there is no copy of them here and no way for us to hand one back.
      </p>
      <p>
        That cuts both ways. If a file is lost, overwritten or closed before you saved it, we cannot
        recover it. Keep your own copy of anything you cannot afford to lose, save the exported file
        before you clear the workspace, and check the export before you delete the original.
      </p>
    </Section>

    <Section code="Fig. 04" title="No warranty">
      <p>
        ImageHero is provided as is. We make no warranty that it will be uninterrupted, error-free
        or fit for a particular purpose. Where the law lets us exclude warranties, we exclude them.
        Where it does not, the exclusion applies only as far as the law allows.
      </p>
    </Section>

    <Section code="Fig. 05" title="Changes">
      <p>
        The tool can change. Features get added and, when a browser stops supporting them, removed.
        The set of formats available depends on what your browser can encode, so it can differ
        between devices and change over time.
      </p>
      <p>
        These terms can change too. They ship with the app, so the version you are reading is the
        one that applies to you now.
      </p>
    </Section>

    <Section code="Fig. 06" title="Acceptable use">
      <ul className="space-y-2.5">
        <li className="flex gap-3 text-sm leading-relaxed">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <span>Do not use ImageHero to break the law.</span>
        </li>
        <li className="flex gap-3 text-sm leading-relaxed">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <span>
            Do not use it to process content you do not have the right to process. If a photograph, a
            logo or a document belongs to somebody else, or its licence does not cover what you are
            about to do with it, that is between you and them. We never see your files, and we are
            not going to make infringing them easier.
          </span>
        </li>
        <li className="flex gap-3 text-sm leading-relaxed">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <span>
            Do not use the site as infrastructure. No crawling it, no automated bulk downloads, no
            attempts to break it.
          </span>
        </li>
      </ul>
    </Section>

    <Section code="Fig. 07" title="Limitation of liability">
      <p>
        To the fullest extent the law allows, we are not liable for any loss arising from your use of
        ImageHero. That includes lost data, lost files, lost profits, lost revenue and lost
        business, along with any indirect or consequential loss. Since we never held your files, we
        cannot replace them.
      </p>
      <p>
        Some jurisdictions do not allow certain exclusions. Where that is the case, this section
        applies only as far as the law allows.
      </p>
    </Section>

    <Section code="Fig. 08" title="Privacy">
      <p>
        How the app handles your files, the fonts it loads from Google and the two things it stores
        on your device is set out in the privacy policy.
      </p>
      <button
        type="button"
        onClick={() => onNavigate('/privacy')}
        className="rounded-[3px] border border-line-strong bg-surface-raised px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent-line hover:text-accent-ink"
      >
        Read the privacy policy
      </button>
    </Section>

    <Section code="Fig. 09" title="How to contact">
      <p>Two routes, and both of them reach a real inbox.</p>
      <ul className="space-y-2.5">
        <li className="flex gap-3 text-sm leading-relaxed">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <span>
            Open an issue on the project repository at{' '}
            <span className="font-mono text-xs text-steel">github.com/jack9301/imagehero</span>. Best
            for bugs, and it lets you attach a screenshot or a file.
          </span>
        </li>
        <li className="flex gap-3 text-sm leading-relaxed">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <span>
            Send an email to{' '}
            <span className="font-mono text-xs text-steel">hello@imagehero.net</span>.
          </span>
        </li>
      </ul>
      <p>
        There is no feedback form on this site, so nothing you type into a page is posted anywhere.
        If you use the email route, that mail leaves your device the way any email does, under your
        own mail provider&apos;s rules, and it is the one thing you send us on purpose.
      </p>
      <p>
        If the problem is about one particular file, the usual causes are a format your browser
        cannot decode or an output size past the canvas limit.
      </p>
    </Section>

    <div className="mt-14 flex flex-wrap gap-3 border-t border-line pt-8">
      <button
        type="button"
        onClick={() => onNavigate('/about')}
        className="rounded-[3px] border border-line-strong bg-surface-raised px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent-line hover:text-accent-ink"
      >
        What this tool is
      </button>
      <button
        type="button"
        onClick={() => onNavigate('/compress')}
        className="rounded-[3px] border border-accent-line bg-accent-soft px-4 py-2.5 text-sm font-medium text-accent-ink transition-colors hover:bg-accent hover:text-surface"
      >
        Open the compressor
      </button>
    </div>
  </article>
);

export default TermsOfService;
