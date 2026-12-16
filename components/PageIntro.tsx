import React from 'react';

interface Props {
  eyebrow: string;
  title: string;
  lede: string;
}

/**
 * Shared opening for the standing pages. The eyebrow names the section in the
 * same mono lettering used for edge codes elsewhere in the app.
 */
const PageIntro: React.FC<Props> = ({ eyebrow, title, lede }) => (
  <header className="max-w-2xl">
    <p className="label-mono mb-5 flex items-center gap-2.5">
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
      {eyebrow}
    </p>
    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05]">{title}</h1>
    <p className="mt-6 text-lg sm:text-xl leading-relaxed text-ink-muted font-medium max-w-xl">{lede}</p>
  </header>
);

export default PageIntro;
