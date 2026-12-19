import React from 'react';
import { Moon, Sun } from 'lucide-react';

interface Props {
  activePath: string;
  navigate: (path: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  links: { path: string; nav: string }[];
}

/** A film frame with its perforations, and an exposed image area. */
const FilmMark: React.FC = () => (
  <svg viewBox="0 0 20 24" fill="none" aria-hidden="true" className="h-5 w-5 shrink-0">
    <rect x="2" y="5" width="16" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.4" className="text-ink" />
    <rect x="5" y="8" width="10" height="8" rx="1" className="fill-accent" />
    <g className="fill-ink-faint">
      <rect x="3" y="0.5" width="2.5" height="2.5" rx="0.6" />
      <rect x="8.75" y="0.5" width="2.5" height="2.5" rx="0.6" />
      <rect x="14.5" y="0.5" width="2.5" height="2.5" rx="0.6" />
      <rect x="3" y="21" width="2.5" height="2.5" rx="0.6" />
      <rect x="8.75" y="21" width="2.5" height="2.5" rx="0.6" />
      <rect x="14.5" y="21" width="2.5" height="2.5" rx="0.6" />
    </g>
  </svg>
);

const Header: React.FC<Props> = ({ activePath, navigate, theme, onToggleTheme, links }) => (
  <header className="sticky top-0 z-50">
    <div className="border-b border-line bg-surface/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-5 sm:gap-4 sm:px-8">
        <button
          onClick={() => navigate('/')}
          className="group flex items-center gap-2.5 text-left"
          aria-label="ImageHero home"
        >
          <FilmMark />
          {/* The wordmark is the first thing to go when the nav runs out of room. */}
          <span className="hidden font-display text-[17px] font-semibold tracking-tight text-ink sm:inline">
            ImageHero
          </span>
        </button>

        {/*
          On the narrowest phones the links are still wider than the space
          left over, so the nav scrolls sideways rather than clipping the last
          tool out of reach.
        */}
        <nav
          aria-label="Tools"
          className="flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-none sm:gap-1"
        >
          {links.map((link) => {
            const active = activePath === link.path;
            return (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                aria-current={active ? 'page' : undefined}
                className={`relative shrink-0 rounded-[3px] px-1.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors sm:px-3.5 sm:text-[11px] ${
                  active ? 'text-ink' : 'text-ink-faint hover:text-ink-muted'
                }`}
              >
                {link.nav}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-1.5 -bottom-px h-[2px] transition-all duration-200 sm:inset-x-3.5 ${
                    active ? 'bg-accent opacity-100' : 'bg-accent opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <button
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          className="rounded-[3px] border border-line p-2 text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </div>

    {/* The film edge runs under the header for the whole page. */}
    <div className="sprocket" aria-hidden="true" />
  </header>
);

export default Header;
