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

/** Every host the app talks to, and what each of them can work out. */
const HOSTS = [
  {
    host: 'The host serving this page',
    serves: 'The page itself: HTML, CSS and JavaScript.',
    learns: 'Whatever ordinary web server logs it keeps, including the IP address the request came from.',
  },
  {
    host: 'fonts.googleapis.com',
    serves: 'One stylesheet describing the three typefaces the site uses.',
    learns: 'Your IP address and your browser, as with any request to any server.',
  },
  {
    host: 'fonts.gstatic.com',
    serves: 'The font files themselves.',
    learns: 'Your IP address and your browser, as with any request to any server.',
  },
];

const STORED = [
  {
    key: 'theme',
    value: 'light or dark',
    use: 'So the site opens the way you left it.',
  },
];

const NOT_COLLECTED = [
  'No account, no name, no user ID, and no email address unless you decide to send one.',
  'No file contents, no file names, no image metadata. The page reads your file and lets it go.',
  'No usage statistics. There is no analytics script on the page, so there is nothing measuring you.',
  'No cookies, so there is nothing to consent to and no banner to dismiss.',
  'No advertising identifiers, no interest profiles, no data sold or shared with anyone.',
];

const PrivacyPolicy: React.FC<Props> = ({ onNavigate }) => (
  <article className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
    <PageIntro
      eyebrow="Privacy"
      title="Privacy policy"
      lede="Short version: your images are never uploaded, because there is no server to upload them to."
    />

    <p className="edge-code mt-9 flex flex-wrap gap-x-7 gap-y-2">
      <span>No cookies</span>
      <span>No analytics</span>
      <span>No trackers</span>
      <span>One font CDN</span>
    </p>

    <div className="sprocket mt-8" aria-hidden="true" />

    <Section code="Fig. 01" title="The promise, in one line">
      <p>
        ImageHero has no upload endpoint. There is nowhere for your images to be sent, so nothing is
        sent. Every byte of processing happens in the tab you are looking at, using the CPU and the
        memory of the machine in front of you.
      </p>
    </Section>

    <Section code="Fig. 02" title="What happens to a file you open">
      <p>Four things, in order, and none of them involves a network.</p>
      <ol className="space-y-5">
        <li className="grid grid-cols-[2.25rem_1fr] gap-x-3">
          <span className="num pt-0.5 text-xs text-accent-ink">01</span>
          <p className="text-sm leading-relaxed">
            The browser reads the file from your disk and hands it to the page through the File API.
            It is read in place. Your original is never modified.
          </p>
        </li>
        <li className="grid grid-cols-[2.25rem_1fr] gap-x-3">
          <span className="num pt-0.5 text-xs text-accent-ink">02</span>
          <p className="text-sm leading-relaxed">
            The page decodes it into pixels, redraws it on a canvas at the size and quality you set,
            and encodes the result.
          </p>
        </li>
        <li className="grid grid-cols-[2.25rem_1fr] gap-x-3">
          <span className="num pt-0.5 text-xs text-accent-ink">03</span>
          <p className="text-sm leading-relaxed">
            The output is a Blob. The page turns it into a local object URL and hands that to the
            download link, so saving a file writes it straight to your downloads folder.
          </p>
        </li>
        <li className="grid grid-cols-[2.25rem_1fr] gap-x-3">
          <span className="num pt-0.5 text-xs text-accent-ink">04</span>
          <p className="text-sm leading-relaxed">
            The preview and the result live in memory for as long as the tab is open. Close the tab
            and they are gone. Nothing is written to a server and nothing is left behind in a cache
            we control.
          </p>
        </li>
      </ol>
    </Section>

    <Section code="Fig. 03" title="What crosses the network">
      <p>
        A short list, and it is the whole list. Every host the app talks to, and what that host can
        work out from the request:
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse text-left">
          <thead>
            <tr className="border-b border-line-strong">
              <th scope="col" className="label-mono py-2 pr-5 font-normal">
                Host
              </th>
              <th scope="col" className="label-mono py-2 pr-5 font-normal">
                What it serves
              </th>
              <th scope="col" className="label-mono py-2 font-normal">
                What it learns
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {HOSTS.map((row) => (
              <tr key={row.host} className="align-top">
                <th scope="row" className="py-4 pr-5 text-sm font-normal text-ink">
                  {row.host}
                </th>
                <td className="py-4 pr-5 text-sm leading-relaxed">{row.serves}</td>
                <td className="py-4 text-sm leading-relaxed">{row.learns}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        The two Google domains are the only third parties involved anywhere in this app. The font
        request tells Google which IP address asked for the page and which browser is asking. It says
        nothing about your images, your file names or what you did with them. We are naming it here
        rather than leaving you to find it in the network tab.
      </p>
      <p>
        There is no analytics script on this page. No trackers, no cookies, no fingerprinting, no
        advertising pixels, no embedded widgets, no social buttons, no chat bubble. Nothing measures
        which files you opened, which settings you chose or how long you stayed.
      </p>
      <p>
        The links out to GitHub and to an email address are ordinary links. Nothing is loaded from
        them until you click one, and that click takes you to somebody else&apos;s site with their
        own rules.
      </p>
    </Section>

    <Section code="Fig. 04" title="What is stored on your device">
      <p>
        One key in your browser&apos;s localStorage, and nothing else:
      </p>
      <dl className="divide-y divide-line border-y border-line">
        {STORED.map((entry) => (
          <div key={entry.key} className="flex flex-col gap-1 py-3.5 sm:flex-row sm:gap-8">
            <dt className="font-mono text-xs text-steel sm:w-52 sm:shrink-0">{entry.key}</dt>
            <dd className="text-sm leading-relaxed">
              <span className="text-ink">{entry.value}</span> &mdash; {entry.use}
            </dd>
          </div>
        ))}
      </dl>
      <p>
        That is the whole of it. No identifiers, no cookies, no session history, no record of the
        files you opened or the settings you used.
      </p>
      <p>
        Earlier builds of this site kept the notes you typed into the feedback box on your own
        device, under a localStorage key called <span className="font-mono text-xs text-steel">imagehero_feedbacks</span>.
        Nothing ever sent them anywhere and nothing reads them now, so they are only clutter. The
        feedback area itself is now a link to an issue tracker and an email address, so there is no
        form left to post from.
      </p>
      <p>
        To clear everything: open your browser&apos;s site data settings for imagehero.net and delete
        it, or open the developer tools, go to Application, select Local Storage and delete the
        keys. Clearing site data also resets the theme to the default.
      </p>
    </Section>

    <Section code="Fig. 05" title="What is not collected">
      <ul className="space-y-2.5">
        {NOT_COLLECTED.map((line) => (
          <li key={line} className="flex gap-3 text-sm leading-relaxed">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            <span>{line}</span>
          </li>
        ))}
      </ul>
      <p>
        One caveat, stated plainly: the host serving this page may keep ordinary server logs, as
        almost every web host does. That is the hosting, not the tool. ImageHero itself sends
        nothing that identifies you, because the code that would send it does not exist.
      </p>
    </Section>

    <Section code="Fig. 06" title="Check it yourself">
      <p>
        Do not take our word for it. Open the developer tools, switch to the Network tab and reload
        the page. You will see the page files and the two font requests. Nothing else.
      </p>
      <p>
        Then open a file in the compressor and keep watching while it processes. The Network tab
        stays empty. There is no request for your image because there is no endpoint to request it
        from. Filter by Fetch and XHR and you will see nothing at all.
      </p>
      <p>
        If a future version of this page ever stops being true, the Network tab is where you will
        catch it.
      </p>
    </Section>

    <Section code="Fig. 07" title="Changes to this policy">
      <p>
        This policy ships inside the app, so it describes the build you are using right now rather
        than a document that gets revised on a schedule. If the network picture changes, this page
        changes with it, in the same release.
      </p>
    </Section>

    <div className="mt-14 flex flex-wrap gap-3 border-t border-line pt-8">
      <button
        type="button"
        onClick={() => onNavigate('/terms')}
        className="rounded-[3px] border border-line-strong bg-surface-raised px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent-line hover:text-accent-ink"
      >
        Terms of use
      </button>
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

export default PrivacyPolicy;
