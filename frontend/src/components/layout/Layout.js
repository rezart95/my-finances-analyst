import React from 'react';
import ScanMark from '../brand/ScanMark';
import Icon from '../ui/Icon';
import { SECTIONS, sectionById } from './sections';

const GITHUB_URL = 'https://github.com/rezart95/my-finances-analyst';

function NavItem({ s, active, onSelect }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(s.id)}
        aria-current={active ? 'page' : undefined}
        className={`group flex min-h-[44px] w-full items-center gap-3 px-3 text-left text-[15px] transition-colors duration-150 ${
          active ? 'bg-ink-700 text-white' : 'text-ink-200 hover:bg-ink-900/60 hover:text-white'
        }`}
      >
        <Icon name={s.icon} size={20} className={active ? 'text-white' : 'text-ink-300 group-hover:text-white'} />
        <span className="flex-1">{s.label}</span>
        {active && <span aria-hidden className="h-1.5 w-1.5 bg-signal" />}
      </button>
    </li>
  );
}

function Sidebar({ current, onSelect, user, onSignOut }) {
  const analysis = SECTIONS.filter((s) => s.id !== 'scan');
  const scan = sectionById('scan');
  return (
    <aside className="sticky top-0 hidden h-screen w-64 flex-none flex-col bg-ink-800 text-ink-100 lg:flex">
      <div className="flex items-center gap-3 px-5 pb-6 pt-6">
        <ScanMark size={34} tile tileColor="#162A5E" title="" />
        <span className="text-[17px] font-semibold tracking-[-0.01em] text-white">My Finances Analyst</span>
      </div>

      <nav aria-label="Sections" className="flex-1 overflow-y-auto px-3">
        <p className="px-3 pb-2 text-[11px] uppercase tracking-[0.14em] text-ink-300">Analysis</p>
        <ul className="space-y-0.5">
          {analysis.map((s) => (
            <NavItem key={s.id} s={s} active={current === s.id} onSelect={onSelect} />
          ))}
        </ul>
        <div className="mt-6 border-t border-ink-600/60 pt-4">
          <p className="px-3 pb-2 text-[11px] uppercase tracking-[0.14em] text-ink-300">Statements</p>
          <ul>
            <NavItem s={scan} active={current === 'scan'} onSelect={onSelect} />
          </ul>
        </div>
      </nav>

      <div className="border-t border-ink-600/60 px-5 py-4">
        <p className="truncate text-sm font-medium text-white" title={user?.name}>
          {user?.name || 'Signed in'}
        </p>
        {user?.email && (
          <p className="truncate text-xs text-ink-300" title={user.email}>
            {user.email}
          </p>
        )}
        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex min-h-[36px] items-center gap-2 text-sm text-ink-200 transition-colors hover:text-white"
          >
            <Icon name="logout" size={18} /> Sign out
          </button>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-ink-300 underline decoration-ink-500 underline-offset-[0.22em] transition-colors hover:text-white"
          >
            Source code
          </a>
        </div>
      </div>
    </aside>
  );
}

function MobileTopBar({ onSignOut }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 bg-ink-800 px-4 text-white lg:hidden">
      <ScanMark size={28} tile tileColor="#162A5E" title="" />
      <span className="flex-1 truncate text-base font-semibold tracking-[-0.01em]">My Finances Analyst</span>
      <button
        type="button"
        onClick={onSignOut}
        className="-mr-2 inline-flex h-11 w-11 items-center justify-center text-ink-200 transition-colors hover:text-white"
        aria-label="Sign out"
      >
        <Icon name="logout" size={20} />
      </button>
    </header>
  );
}

function BottomBar({ current, onSelect }) {
  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-700 bg-ink-800 pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {SECTIONS.map((s) => {
          const active = current === s.id;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] transition-colors duration-150 ${
                  active ? 'text-white' : 'text-ink-300 hover:text-white'
                }`}
              >
                <span aria-hidden className={`absolute inset-x-5 top-0 h-0.5 ${active ? 'bg-signal' : 'bg-transparent'}`} />
                <Icon name={s.icon} size={22} />
                {s.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * App shell: navy sidebar on desktop, navy top bar plus bottom tab bar on
 * mobile, and a blue-white paper work area for every section.
 */
export default function Layout({ current, onSelect, user, onSignOut, children }) {
  const section = sectionById(current);
  return (
    <div className="sp-surface flex min-h-screen bg-paper text-ink-800">
      <Sidebar current={current} onSelect={onSelect} user={user} onSignOut={onSignOut} />
      <div className="sp-paper flex min-w-0 flex-1 flex-col">
        <MobileTopBar onSignOut={onSignOut} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-28 pt-7 sm:px-8 lg:px-12 lg:pb-16 lg:pt-12">
          <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div>
              <h1 className="text-[1.75rem] font-bold leading-tight tracking-[-0.02em] text-ink-900 lg:text-[2rem]">
                {section.title}
              </h1>
              <p className="mt-1.5 max-w-[60ch] text-[15px] leading-relaxed text-ink-600">{section.description}</p>
            </div>
            {current !== 'scan' && (
              <p className="flex-none font-figure text-[11px] uppercase tracking-[0.08em] text-ink-500">
                Jan 2020 – Dec 2021
              </p>
            )}
          </div>
          {children}
        </main>
      </div>
      <BottomBar current={current} onSelect={onSelect} />
    </div>
  );
}
