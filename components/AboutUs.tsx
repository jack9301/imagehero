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

/** The five steps that take a file from your disk to a download. */
const PIPELINE = [
  {
    title: 'The file is read where it already is',
    body: 'The browser hands the file you picked to the page through the File API. It is read from your disk in place. Nothing is copied anywhere, because there is nowhere to copy it to.',
  },
  {
    title: 'It is decoded into pixels',
    body: 'Where the browser supports it, createImageBitmap does the decoding and applies the EXIF orientation tag at the same time, so a photo taken sideways on a phone comes out the right way up.',
  },
  {
    title: 'The pixels are redrawn on a canvas',
    body: 'The Canvas 2D API scales and smooths the image onto an offscreen canvas at the size you asked for. A crop or a letterbox happens here too.',
  },
  {
    title: 'The canvas is encoded again',
    body: 'canvas.toBlob() writes the canvas back out as JPEG, PNG or WebP at the quality you set. The bytes you end up with were produced by your own machine.',
  },
  {
    title: 'The result comes back to you',
    body: 'The output is a Blob. The page turns it into a local object URL and hands it to the download link. A batch can be zipped in the browser and saved as a single file.',
  },
];

const TOOLS = [
  {
    index: '01',
    name: 'Compress',
    route: '/compress',
    good: 'getting a photo under a size limit without wrecking it.',
    body: 'Set a target quality and the tool re-encodes the file, then shows the byte count before and after so you can see what that setting actually cost you. PNG is lossless, so the quality slider does nothing for it. The interface says that outright rather than pretending to compress.',
  },
  {
    index: '02',
    name: 'Resize',
    route: '/resize',
    good: 'making an image fit a box you have been given.',
    body: 'Exact pixel dimensions, a percentage, or a preset for a platform. Three fit modes: contain keeps the whole image and adds bars, cover fills the box and crops the centre, stretch distorts. Stretch is the only one that changes your aspect ratio and it is labelled as such.',
  },
  {
    index: '03',
    name: 'Convert',
    route: '/convert',
    good: 'putting an image into a format the thing you are sending it to accepts.',
    body: 'JPEG, PNG and WebP, plus AVIF where the browser can encode it. Transparent pixels are kept wherever the format has an alpha channel, and matted against a solid background where it does not, so nothing comes out with black corners.',
  },
];

const STANDARDS = [
  { api: 'File API', use: 'Reading the file you pick, straight off your disk.' },
  { api: 'createImageBitmap', use: 'Decoding it into pixels, with EXIF orientation applied.' },
  { api: 'Canvas 2D API', use: 'Drawing, scaling and smoothing the pixels.' },
  { api: 'canvas.toBlob()', use: 'Encoding the finished canvas back into a file.' },
  { api: 'Blob URLs', use: 'Handing the result to the download link without a server.' },
  { api: 'JSZip', use: 'Packing a batch into one archive. It runs on your device too.' },
];

const AboutUs: React.FC<Props> = ({ onNavigate }) => (
  <article className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
    <PageIntro
      eyebrow="About ImageHero"
      title="About ImageHero"
      lede="A small tool built around one idea: your images should never have to leave your device to be made smaller."
    />

    <p className="edge-code mt-9 flex flex-wrap gap-x-7 gap-y-2">
      <span>No upload</span>
      <span>No account</span>
      <span>No watermark</span>
      <span>Browser native</span>
    </p>

    <div className="sprocket mt-8" aria-hidden="true" />

    <Section code="Fig. 01" title="What this is">
      <p>
        ImageHero is a compressor, resizer and converter for images, and it runs inside your browser
        tab. You give it a file, it gives you back a smaller one, and the file never travels.
      </p>
      <p>
        The idea behind it is deliberately narrow. Making an image smaller does not require a
        server. The browser in front of you already knows how to open a JPEG, draw it and write a new
        one out. Plenty of online compressors ask you to upload anyway, because the work happens on
        hardware they control. This one runs on the hardware in front of you.
      </p>
      <div className="film-frame px-6 pt-11 pb-10">
        <p className="label-mono">The whole idea</p>
        <p className="mt-4 font-display text-xl leading-snug text-ink">
          Your browser already knows how to decode an image and write one out. Most of what stands
          between you and a smaller file is a server that does not need to be there.
        </p>
      </div>
    </Section>

    <Section code="Fig. 02" title="How it works">
      <p>Five steps, and every one of them happens on your own hardware.</p>
      <ol className="space-y-5">
        {PIPELINE.map((step, index) => (
          <li key={step.title} className="grid grid-cols-[2.25rem_1fr] gap-x-3">
            <span className="num pt-0.5 text-xs text-accent-ink">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div>
              <p className="font-medium text-ink">{step.title}</p>
              <p className="mt-1 text-sm leading-relaxed">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p>
        There is no upload step, no job queue and no service waiting on your files. There is no
        compiled binary and no plug-in either. Just the parts of the web platform your browser has
        been shipping for years.
      </p>
    </Section>

    <Section code="Fig. 03" title="The three tools">
      <p>
        All three work on a whole folder at once. Drop the files in, apply the settings, download a
        ZIP.
      </p>
      <ul className="divide-y divide-line border-y border-line">
        {TOOLS.map((tool) => (
          <li key={tool.name} className="grid gap-3 py-6 sm:grid-cols-[9rem_1fr] sm:gap-8">
            <div>
              <p className="label-mono">Frame {tool.index}</p>
              <h3 className="mt-2 font-display text-xl font-semibold">
                <button
                  type="button"
                  onClick={() => onNavigate(tool.route)}
                  className="text-left text-ink transition-colors hover:text-accent-ink"
                >
                  {tool.name}
                </button>
              </h3>
            </div>
            <div className="space-y-2 text-sm">
              <p className="leading-relaxed">
                <span className="font-medium text-ink">Good for:</span> {tool.good}
              </p>
              <p className="leading-relaxed">{tool.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>

    <Section code="Fig. 04" title="Free, and it stays that way">
      <p>
        ImageHero is free. There is no account to create, no email to hand over, no watermark on the
        output, no cap on how many files you process at once and no Pro tier waiting behind a
        paywall.
      </p>
      <p>
        The reason is simple. There is no server to pay for, so there is nothing to sell you and no
        reason to build a funnel around a free tool.
      </p>
    </Section>

    <Section code="Fig. 05" title="Built on open web standards">
      <p>
        Every part of the pipeline uses an API that the browser vendors document, and that you can
        use without a licence, an account or a build step.
      </p>
      <dl className="divide-y divide-line border-y border-line">
        {STANDARDS.map((row) => (
          <div key={row.api} className="flex flex-col gap-1 py-3.5 sm:flex-row sm:gap-8">
            <dt className="font-mono text-xs text-steel sm:w-52 sm:shrink-0">{row.api}</dt>
            <dd className="text-sm leading-relaxed">{row.use}</dd>
          </div>
        ))}
      </dl>
    </Section>

    <Section code="Fig. 06" title="What is not here yet">
      <p>
        PDF handling is missing on purpose. A PDF is not an image, and doing a real job on one takes
        a proper renderer and a real parser rather than a file that happens to end in .pdf. Shipping
        something half-working that quietly mangles your pages would be worse than not shipping it,
        so the PDF routes stay empty until the job can be done properly on your device.
      </p>
      <p>
        There is also a ceiling on output size. Browsers will not encode a canvas past 16384 pixels
        on a side, or past about 268 million pixels in total. Past that point the tool tells you
        what went wrong instead of failing quietly.
      </p>
    </Section>

    <div className="mt-14 flex flex-wrap gap-3 border-t border-line pt-8">
      <button
        type="button"
        onClick={() => onNavigate('/compress')}
        className="rounded-[3px] border border-accent-line bg-accent-soft px-4 py-2.5 text-sm font-medium text-accent-ink transition-colors hover:bg-accent hover:text-surface"
      >
        Open the compressor
      </button>
      <button
        type="button"
        onClick={() => onNavigate('/privacy')}
        className="rounded-[3px] border border-line-strong bg-surface-raised px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent-line hover:text-accent-ink"
      >
        How your files are handled
      </button>
      <button
        type="button"
        onClick={() => onNavigate('/terms')}
        className="rounded-[3px] border border-line-strong bg-surface-raised px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent-line hover:text-accent-ink"
      >
        Terms of use
      </button>
    </div>
  </article>
);

export default AboutUs;
