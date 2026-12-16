import React from 'react';

const FEATURES = [
  {
    label: 'Local by construction',
    title: 'There is no server to upload to',
    body: 'Your file is read through the File API, decoded, drawn to an in-memory canvas at the size and quality you chose, and handed back as a blob. The bytes never leave the tab, because there is nowhere for them to go.',
  },
  {
    label: 'Batch handling',
    title: 'Drop a folder, not a file',
    body: 'Add a whole directory and every image is processed in one pass. When you are done the batch downloads as a zip, named after the format you chose.',
  },
  {
    label: 'Honest formats',
    title: 'Transparency handled properly',
    body: 'JPEG, PNG, WebP and AVIF. Transparent pixels survive in the formats that can hold them, and are matted with a colour you pick in the ones that cannot.',
  },
  {
    label: 'Measured, not estimated',
    title: 'The byte counts are real',
    body: 'Every size on screen is measured from the blob you are about to download. When a setting would do nothing to your file, the interface says so instead of inventing a saving.',
  },
];

const Features: React.FC = () => (
  <section id="features" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-20 sm:px-8">
    <div className="mb-12 flex flex-col gap-5 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
      <h2 className="max-w-lg text-3xl font-semibold sm:text-4xl">
        Built like a tool, not a funnel.
      </h2>
      <p className="label-mono max-w-xs">No accounts · no watermarks · no upsell</p>
    </div>

    <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {FEATURES.map((feature, i) => (
        <article key={feature.label} className="flex flex-col">
          <div className="mb-4 flex items-center gap-3">
            <span className="num font-mono text-[10px] text-ink-faint">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="h-px flex-1 bg-line" aria-hidden="true" />
          </div>
          <p className="label-mono mb-2.5 text-accent-ink">{feature.label}</p>
          <h3 className="font-display text-lg font-semibold leading-snug tracking-tight">
            {feature.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">{feature.body}</p>
        </article>
      ))}
    </div>
  </section>
);

export default Features;
