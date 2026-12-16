import React from 'react';

const QUESTIONS = [
  {
    q: 'Which formats can I work with?',
    a: 'You can drop JPEG, PNG, WebP, AVIF, GIF and BMP images. The output is written as JPEG, PNG, WebP or AVIF, depending on which ones your browser supports — the format list is filtered to what your browser can actually encode.',
  },
  {
    q: 'Is there a file size limit?',
    a: 'No hard limit of our own. The practical bounds are your device memory and the browser canvas limit, which is 16384 pixels on a side. A 50 megapixel image will work; a 20000 pixel wide one will be refused with a clear message rather than failing silently.',
  },
  {
    q: 'Is my data secure?',
    a: 'Your images never leave your device. There is no upload endpoint to send them to. If you want to verify that rather than take our word for it, open the browser network panel and watch: you will see the page load and nothing else.',
  },
  {
    q: 'How does it work without a server?',
    a: 'Your browser decodes the file locally, draws it onto a canvas element in memory at the dimensions you picked, and re-encodes that canvas into a new image file. The browser has been able to do this natively for years, which is why no plugin is needed.',
  },
  {
    q: 'Can I use it without an internet connection?',
    a: 'Yes. The application itself pulls in no third-party code, so once the page is in your browser cache it keeps working with the connection off. The only external asset is the typeface, which the browser caches separately.',
  },
  {
    q: 'Will compressing ruin my image?',
    a: 'Lossy formats discard data on purpose — that is how they get smaller. At the top of the quality slider the result is very close to the original but not bit-for-bit identical. PNG output is genuinely lossless, but a PNG of a photograph is usually larger than the JPEG it replaced.',
  },
  {
    q: 'Does the output keep my camera data?',
    a: 'No. The file is rebuilt from a canvas, so EXIF metadata such as location, camera model and timestamps are not carried over. Rotation is a separate matter: photos taken in portrait are decoded with their orientation applied, so they come out the right way up.',
  },
  {
    q: 'Is it really free?',
    a: 'Yes. No accounts, no paid tier, no watermark and no limit on batch size. The tools run on your hardware, so there is no server bill to pass on.',
  },
];

const FAQ: React.FC = () => (
  <section id="faq" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-20 sm:px-8">
    <div className="grid gap-12 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-20">
      <div>
        <h2 className="text-3xl font-semibold sm:text-4xl">Questions</h2>
        <p className="mt-4 text-ink-muted">
          Straight answers, including the ones about limits and trade-offs.
        </p>
      </div>

      <div className="border-t border-line">
        {QUESTIONS.map((item) => (
          <details key={item.q} className="group border-b border-line">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left marker:hidden">
              <span className="font-display text-lg font-medium tracking-tight">{item.q}</span>
              <span
                aria-hidden="true"
                className="mt-1 shrink-0 font-mono text-lg leading-none text-ink-faint transition-transform duration-200 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="max-w-2xl pb-6 pr-10 text-sm leading-relaxed text-ink-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export default FAQ;
