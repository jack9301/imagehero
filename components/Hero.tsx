import React from 'react';
import ContactSheet from './ContactSheet';

interface Props {
  onStart: () => void;
  onLearn: () => void;
}

const Hero: React.FC<Props> = ({ onStart, onLearn }) => (
  <section className="mx-auto grid max-w-[1440px] gap-14 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-20 lg:pt-24">
    <div className="max-w-xl">
      <p className="label-mono mb-6 flex items-center gap-2.5">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
        Runs entirely on your device
      </p>

      <h1 className="text-[2.75rem] font-semibold leading-[1.02] sm:text-6xl lg:text-[4.25rem]">
        Compress images without ever leaving{' '}
        <span className="text-accent-ink">your machine.</span>
      </h1>

      <p className="mt-7 text-lg leading-relaxed text-ink-muted sm:text-xl">
        A precise image workbench that runs in your browser. Compress, resize and convert JPEG, PNG
        and WebP with no uploads, no accounts and no watermarks.
      </p>

      <div className="mt-9 flex flex-wrap items-center gap-3">
        <button
          onClick={onStart}
          className="rounded-[3px] bg-accent px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#14161a] transition-[filter] hover:brightness-110"
        >
          Start compressing
        </button>
        <button
          onClick={onLearn}
          className="rounded-[3px] border border-line-strong px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-surface-inset"
        >
          How it works
        </button>
      </div>

      <dl className="mt-12 grid grid-cols-3 border-y border-line">
        {[
          { term: 'Uploads', value: 'None' },
          { term: 'Accounts', value: 'None' },
          { term: 'Trackers', value: 'None' },
        ].map((stat, i) => (
          <div
            key={stat.term}
            className={`py-4 ${i > 0 ? 'border-l border-line pl-5' : ''}`}
          >
            <dt className="label-mono">{stat.term}</dt>
            <dd className="mt-1 font-display text-xl font-semibold text-ink">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </div>

    <ContactSheet />
  </section>
);

export default Hero;
