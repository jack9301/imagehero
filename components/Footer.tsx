import React from 'react';
import { Github } from 'lucide-react';

interface Props {
  navigate: (path: string) => void;
}

const REPO_URL = 'https://github.com/jack9301/imagehero';

const Footer: React.FC<Props> = ({ navigate }) => (
  <footer className="mt-20 border-t border-line">
    <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="max-w-sm">
          <button
            onClick={() => navigate('/')}
            className="font-display text-xl font-semibold tracking-tight text-ink"
          >
            ImageHero
          </button>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            A small, free image workbench that runs entirely in your browser. No uploads, no
            accounts, no data collection.
          </p>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-6 inline-flex items-center gap-2 rounded-[3px] border border-line-strong px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-surface-inset"
          >
            <Github className="h-3.5 w-3.5" />
            Source
          </a>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div>
            <h2 className="label-mono mb-4">Tools</h2>
            <ul className="space-y-3">
              {[
                { path: '/compress', label: 'Compress' },
                { path: '/resize', label: 'Resize' },
                { path: '/convert', label: 'Convert' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    onClick={() => navigate(link.path)}
                    className="text-sm text-ink-muted transition-colors hover:text-ink"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="label-mono mb-4">About</h2>
            <ul className="space-y-3">
              {[
                { path: '/about', label: 'About' },
                { path: '/privacy', label: 'Privacy' },
                { path: '/terms', label: 'Terms' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    onClick={() => navigate(link.path)}
                    className="text-sm text-ink-muted transition-colors hover:text-ink"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="label-mono">© {new Date().getFullYear()} ImageHero</p>
        <p className="label-mono">Your images never leave this device</p>
      </div>
    </div>
  </footer>
);

export default Footer;
