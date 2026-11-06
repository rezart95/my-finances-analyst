import React, { useState, useContext, useMemo } from 'react';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import GoogleLoginButton from '../components/auth/GoogleLoginButton';
import ScanMark from '../components/brand/ScanMark';
import { rosetteBand, waveBand } from '../components/brand/guilloche';
import { getApiBaseUrl } from '../utils/constants';

/* Author links. LinkedIn renders only once a URL is set here. */
const GITHUB_URL = 'https://github.com/rezart95/my-finances-analyst';
const LINKEDIN_URL = '';

/*
 * Field boxes over the real Millennium confirmation (1039×727 source),
 * as percentages of the image. Each key links document, ledger and chart.
 */
const FIELDS = [
  { key: 'type', tag: 'TYPE', label: 'Transaction type', value: 'PAYMENT CARD TRANSACTION', box: { l: 49, t: 42.4, w: 27.5, h: 5.6 } },
  { key: 'date', tag: 'DATE', label: 'Transaction date', value: '2019-12-09', box: { l: 49, t: 54.1, w: 11.8, h: 5.6 } },
  { key: 'amount', tag: 'AMOUNT', label: 'Amount posted', value: '−27.20 PLN', box: { l: 49, t: 84.3, w: 12.6, h: 5.6 } },
  { key: 'desc', tag: 'DESC', label: 'Description', value: 'McDonalds 38, Warszaw', box: { l: 49, t: 90.3, w: 35.6, h: 5.6 } },
];

/* Illustrative month for the chart. Not real data; labelled on the page. */
const MONTH = [
  { cat: 'Groceries', amount: 612.4 },
  { cat: 'Rent', amount: 540.0 },
  { cat: 'Fast Food', amount: 186.9, linked: true },
  { cat: 'Public Transport', amount: 110.0 },
  { cat: 'Subscriptions', amount: 64.98 },
];

const PIPELINE = [
  {
    stage: 'Capture',
    detail: 'Upload PDF statements, or photograph a confirmation with the phone camera.',
    stack: 'React · react-dropzone',
  },
  {
    stage: 'Extract',
    detail: 'Azure Document Intelligence reads each page into typed fields: type, dates, account, card, amount, description.',
    stack: 'Azure Document Intelligence',
  },
  {
    stage: 'Categorise',
    detail: 'Merchant names are normalised, then sorted into 28 spending categories by keyword rules, with an optional OpenAI pass for the rest.',
    stack: 'Python · rules + OpenAI',
  },
  {
    stage: 'Store & serve',
    detail: 'Transactions persist in MySQL behind a FastAPI REST API. Sign-in is Google OAuth with JWT sessions.',
    stack: 'FastAPI · SQLAlchemy · MySQL',
  },
  {
    stage: 'Analyse',
    detail: 'An interactive dashboard: monthly trends, category breakdowns, merchant analysis, transaction tables, CSV export.',
    stack: 'React · Recharts · Tailwind',
  },
  {
    stage: 'Ship',
    detail: 'Backend and frontend are containerised and self-hosted on a Coolify server.',
    stack: 'Docker · Coolify',
  },
];

const MICR_STAGES = ['PDF statement', 'Azure Document Intelligence', 'Categoriser', 'MySQL', 'FastAPI', 'React dashboard'];

/* MICR E-13B "transit" symbol, drawn rather than relying on font coverage. */
function MicrTransit({ className = '' }) {
  return (
    <svg viewBox="0 0 7 12" className={className} aria-hidden="true">
      <rect x="0" y="0" width="2.4" height="12" fill="currentColor" />
      <rect x="4.6" y="2" width="2.4" height="2.6" fill="currentColor" />
      <rect x="4.6" y="7.4" width="2.4" height="2.6" fill="currentColor" />
    </svg>
  );
}

function GitHubIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function LinkedInIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true" fill="currentColor">
      <path d="M0 1.15C0 .52.53 0 1.18 0h13.64C15.47 0 16 .52 16 1.15v13.7c0 .63-.53 1.15-1.18 1.15H1.18C.53 16 0 15.48 0 14.85V1.15zM4.94 13.4V6.17H2.53v7.23h2.41zM3.74 5.18c.84 0 1.36-.56 1.36-1.25-.02-.71-.52-1.25-1.35-1.25-.82 0-1.36.54-1.36 1.25 0 .69.52 1.25 1.33 1.25h.02zM8.66 13.4V9.36c0-.22.02-.43.08-.59.17-.43.57-.88 1.23-.88.87 0 1.22.66 1.22 1.64v3.87h2.41V9.25c0-2.22-1.19-3.26-2.77-3.26-1.28 0-1.84.71-2.16 1.2v.03h-.02l.02-.03V6.17H6.25c.03.68 0 7.23 0 7.23h2.41z" />
    </svg>
  );
}

/* Author links, shared by the header and the closing band. */
function AuthorLinks({ tone = 'ink' }) {
  const base =
    tone === 'ink'
      ? 'text-ink-200 hover:text-white'
      : 'text-ink-800 hover:text-signal';
  return (
    <div className="flex items-center gap-5 text-sm">
      <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 transition-colors ${base}`}>
        <GitHubIcon className="w-4 h-4" />
        <span>Source on GitHub</span>
      </a>
      {LINKEDIN_URL && (
        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 transition-colors ${base}`}>
          <LinkedInIcon className="w-4 h-4" />
          <span>LinkedIn</span>
        </a>
      )}
    </div>
  );
}

/* Large background rosette and the woven band along the MICR line. */
function Engraving() {
  const rosette = useMemo(
    () => [
      ...rosetteBand({ R: 40, A: 6, k: 14, lines: 16, steps: 420 }),
      ...rosetteBand({ R: 27, A: 4, k: 22, lines: 10, steps: 420 }),
    ],
    []
  );
  const band = useMemo(
    () => waveBand({ width: 1440, y0: 40, a1: 14, l1: 180, a2: 6, l2: 61, lines: 14 }),
    []
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="absolute -right-[18%] -top-[22%] w-[78vmax] max-w-[1100px] opacity-[0.16]">
        <g fill="none" stroke="#9FB0D8" strokeWidth="0.12">
          {rosette.map((d, i) => <path key={i} d={d} />)}
        </g>
      </svg>
      <svg viewBox="0 0 1440 80" preserveAspectRatio="xMidYMid slice" className="absolute bottom-0 left-0 w-full h-20 opacity-[0.28]">
        <g fill="none" stroke="#6F86BE" strokeWidth="0.8">
          {band.map((d, i) => <path key={i} d={d} />)}
        </g>
      </svg>
    </div>
  );
}

/* The two real facts, rendered once per breakpoint position. */
function Facts({ className = '' }) {
  return (
    <dl className={`grid max-w-md grid-cols-2 gap-6 border-t border-ink-600/70 pt-6 ${className}`}>
      <div>
        <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-300">Transactions read</dt>
        <dd className="mt-1 font-figure text-2xl text-white">№ 001368</dd>
      </div>
      <div>
        <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-300">Statement period</dt>
        <dd className="mt-1.5 font-figure text-[15px] leading-snug text-white">
          19.10.2019 –<br />26.01.2022
        </dd>
      </div>
    </dl>
  );
}

/* The machine-read document: real confirmation plate, ledger row, chart. */
function ReadDocument({ active, setActive }) {
  const max = Math.max(...MONTH.map((m) => m.amount));
  const linkedLit = active === 'desc' || active === 'amount';

  const hoverProps = (key) => ({
    onMouseEnter: () => setActive(key),
    onMouseLeave: () => setActive(null),
    onFocus: () => setActive(key),
    onBlur: () => setActive(null),
  });

  return (
    <figure className="relative">
      {/* Source document */}
      <div className="relative bg-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] ring-1 ring-black/5">
        {/* Under sm: the bank's header strip, then the value column at a legible scale. */}
        <div className="overflow-hidden border-b border-dashed border-ink-200 sm:hidden" aria-hidden="true">
          <img src="/sample-millennium-transaction.png" alt="" className="block w-full" style={{ marginBottom: '-61%' }} />
        </div>
        <div className="relative aspect-[1203/1000] overflow-hidden sm:aspect-auto">
         <div className="absolute left-[-95.8%] top-[-70.2%] w-[208.3%] sm:static sm:w-full">
          <img
            src="/sample-millennium-transaction.png"
            alt="A real Bank Millennium transaction confirmation: payment card transaction, 9 December 2019, minus 27.20 PLN at McDonalds Warsaw."
            className="block w-full h-auto"
            width="1039"
            height="727"
          />
          {FIELDS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-label={`Highlight ${f.label.toLowerCase()}`}
              {...hoverProps(f.key)}
              className={`absolute animate-stamp border-2 border-solid shadow-[0_0_0_1px_rgba(15,30,74,0.9)] transition-colors duration-200 ${
                active === f.key
                  ? 'border-signal bg-signal/20'
                  : 'border-signal bg-signal/[0.06] hover:bg-signal/15'
              }`}
              style={{
                left: `${f.box.l}%`,
                top: `${f.box.t}%`,
                width: `${f.box.w}%`,
                height: `${f.box.h}%`,
                animationDelay: `${0.45 + f.box.t / 100}s`,
              }}
            >
              <span
                className={`absolute left-full top-1/2 ml-1.5 -translate-y-1/2 whitespace-nowrap bg-signal px-1 font-figure text-[10px] leading-[1.5em] tracking-wide text-ink-950 transition-opacity ${
                  active === f.key ? 'opacity-100' : 'opacity-80'
                }`}
              >
                {f.tag}
              </span>
            </button>
          ))}
          {/* one-time read pass */}
          <div className="absolute inset-x-0 top-0 h-full pointer-events-none" aria-hidden="true">
            <div className="animate-scan h-[2px] w-full opacity-0 bg-signal" />
          </div>
         </div>
        </div>
      </div>

      {/* Extracted ledger row */}
      <div className="sp-paper mt-4 bg-paper-light text-ink-800">
        <div className="flex items-center justify-between border-b border-paper-rule px-4 py-2">
          <span className="font-figure text-[10px] uppercase tracking-[0.14em] text-ink-600">Extracted row</span>
          <span className="hidden font-figure text-[10px] text-ink-500 sm:inline">daily no. 6 · 2019-12-09</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-[auto_1fr_auto_auto] gap-x-5 gap-y-2 px-4 py-3 font-figure text-[12px]">
          {[
            ['date', '2019-12-09'],
            ['desc', 'MCDONALDS'],
            ['category', 'Fast Food'],
            ['amount', '−27.20'],
          ].map(([key, val]) => {
            const isCategory = key === 'category';
            const lit = isCategory ? linkedLit : active === key;
            return isCategory ? (
              <span
                key={key}
                className={`px-1 -mx-1 transition-colors ${lit ? 'bg-signal text-ink-950' : 'text-signal-dark'}`}
              >
                {val}
              </span>
            ) : (
              <button
                key={key}
                type="button"
                {...hoverProps(key)}
                className={`text-left px-1 -mx-1 transition-colors ${
                  lit ? 'bg-signal text-ink-950' : 'hover:bg-signal-tint'
                } ${key === 'amount' ? 'sm:text-right' : ''}`}
              >
                {val}
              </button>
            );
          })}
        </div>

        {/* Category chart */}
        <div className="border-t border-paper-rule px-4 pt-3 pb-4">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="font-figure text-[10px] uppercase tracking-[0.14em] text-ink-600">December by category, PLN</span>
            <span className="text-[10px] italic text-ink-500">Illustrative figures</span>
          </div>
          <ul className="space-y-1.5">
            {MONTH.map((m) => {
              const lit = m.linked && linkedLit;
              return (
                <li key={m.cat} className="grid grid-cols-[7.5rem_1fr_4rem] items-center gap-3 text-[11px]">
                  <span className={`truncate ${lit ? 'font-semibold text-signal-dark' : 'text-ink-700'}`}>{m.cat}</span>
                  <span className="relative h-2 bg-paper">
                    <span
                      className={`absolute inset-y-0 left-0 transition-colors duration-200 ${
                        lit ? 'bg-signal' : m.linked ? 'bg-ink-600' : 'bg-ink-400/70'
                      }`}
                      style={{ width: `${(m.amount / max) * 100}%` }}
                    />
                  </span>
                  <span className={`text-right font-figure ${lit ? 'text-signal-dark' : 'text-ink-700'}`}>
                    {m.amount.toFixed(2)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <figcaption className="sr-only">
        The source confirmation, the transaction row extracted from it, and where it lands in a monthly category chart.
      </figcaption>
    </figure>
  );
}

export default function LoginPage() {
  const { login } = useContext(AuthContext);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(null);

  const handleGoogleSuccess = async (id_token) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post(`${getApiBaseUrl()}/api/auth/google`, { id_token });
      login(res.data.access_token, res.data.user);
    } catch (err) {
      console.error('Google login error:', err.response?.data || err.message);
      setError(`Google sign-in failed: ${err.response?.data?.detail || err.message}. Try again, or use a different Google account.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sp-surface min-h-screen bg-ink-800 text-ink-100">
      {/* ── First viewport: the intaglio field ── */}
      <section className="relative isolate overflow-hidden">
        <Engraving />

        <header className="relative mx-auto flex max-w-7xl items-center justify-between px-5 pt-6 sm:px-8 lg:pt-8">
          <div className="flex items-center gap-3">
            <ScanMark size={40} tile tileColor="#162A5E" />
            <span className="font-display text-lg font-semibold tracking-[-0.01em] text-white sm:text-xl">
              My Finances Analyst
            </span>
          </div>
          <div className="hidden sm:block">
            <AuthorLinks />
          </div>
        </header>

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 pb-12 pt-10 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:pb-8 lg:pt-8">
          {/* Statement + action */}
          <div className="lg:col-span-5 lg:pt-8">
            <h1 className="font-display text-[2.6rem] font-bold leading-[1.1] tracking-[-0.025em] text-white [text-wrap:balance] sm:text-[3.3rem] lg:text-[3.6rem]">
              Bank statements,{' '}
              <mark className="bg-transparent bg-[linear-gradient(transparent_14%,#FF6B57_14%,#FF6B57_94%,transparent_94%)] px-[0.06em] text-ink-950 [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">read by machine.</mark>
            </h1>
            <p className="mt-6 max-w-[34rem] text-[17px] leading-relaxed text-ink-200">
              My Finances Analyst pulls every transaction out of Bank Millennium PDF statements with
              Azure Document Intelligence, sorts it into spending categories, and turns two years of
              history into a dashboard you can question.
            </p>

            <div id="sign-in" className="mt-10 scroll-mt-10">
              <div className="inline-block min-h-[44px]">
                <GoogleLoginButton onSuccess={handleGoogleSuccess} />
              </div>
              <p className="mt-3 text-sm text-ink-300">
                Any Google account opens the live dashboard.
              </p>
              <div className="mt-5 sm:hidden">
                <AuthorLinks />
              </div>

              {error && (
                <p role="alert" className="mt-4 max-w-md border border-signal/60 bg-signal/15 px-3 py-2 text-sm text-white">
                  {error}
                </p>
              )}
              {loading && (
                <p className="mt-4 inline-flex items-center gap-2 text-sm text-ink-200" aria-live="polite">
                  <ScanMark size={18} className="animate-pulse" title="" />
                  Signing you in…
                </p>
              )}
            </div>

            <Facts className="mt-12 hidden lg:grid" />

          </div>

          {/* Proof */}
          <div className="lg:col-span-7 lg:ml-auto lg:w-full lg:max-w-[620px]">
            <ReadDocument active={active} setActive={setActive} />
            <Facts className="mt-10 lg:hidden" />
          </div>
        </div>

        {/* MICR pipeline line */}
        <div className="relative border-t border-ink-600/60 bg-ink-900/70">
          <ol className="mx-auto flex max-w-7xl flex-nowrap items-center gap-x-4 overflow-x-auto whitespace-nowrap px-5 py-4 [scrollbar-width:none] [mask-image:linear-gradient(to_right,#000_80%,transparent)] sm:flex-wrap sm:[mask-image:none] sm:gap-y-2 font-figure text-[11px] uppercase tracking-[0.08em] text-ink-200 sm:px-8">
            {MICR_STAGES.map((s, i) => (
              <li key={s} className="flex shrink-0 items-center gap-4">
                {i > 0 && <MicrTransit className="h-3 w-2.5 text-ink-400" />}
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── How it is built: the security-paper sheet ── */}
      <section className="sp-paper bg-paper text-ink-800">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-4">
            <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.02em] [text-wrap:balance] sm:text-4xl">
              One pipeline, built end to end.
            </h2>
            <p className="mt-5 max-w-sm leading-relaxed text-ink-700">
              From a scanned bank page to a chart, every stage is my own code, running on my own server.
            </p>
          </div>

          <ol className="lg:col-span-8">
            {PIPELINE.map((p) => (
              <li
                key={p.stage}
                className="grid grid-cols-1 gap-x-8 gap-y-1 border-t border-paper-rule py-5 last:border-b sm:grid-cols-[9rem_1fr_13rem]"
              >
                <span className="font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-ink-600">
                  {p.stage}
                </span>
                <span className="max-w-[62ch] leading-relaxed text-ink-800">{p.detail}</span>
                <span className="font-figure text-[11px] leading-6 text-ink-600 sm:text-right">{p.stack}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Credits */}
        <div className="border-t border-paper-rule bg-paper-light">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-x-10 gap-y-6">
              <div className="flex items-center gap-4">
                <img src="/millennium-logo.png" alt="Bank Millennium" className="h-9 w-auto" />
                <span className="text-xs leading-snug text-ink-600">Statement<br />format</span>
              </div>
              <div className="flex items-center gap-4">
                <img src="/azure-logo.png" alt="Microsoft Azure" className="h-10 w-auto" />
                <span className="text-xs leading-snug text-ink-600">Document<br />extraction</span>
              </div>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-ink-600">
              Independent portfolio project. Not affiliated with or endorsed by Bank Millennium or Microsoft.
            </p>
          </div>
        </div>
      </section>

      {/* ── Close ── */}
      <footer className="relative overflow-hidden bg-ink-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <ScanMark size={56} tile tileColor="#162A5E" />
            <p className="font-display text-2xl font-semibold leading-tight text-white">
              Explore all 1,368 real transactions.
            </p>
          </div>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
            <a
              href="#sign-in"
              className="inline-flex items-center justify-center bg-ink-100 px-5 py-3 text-sm font-semibold text-ink-900 transition-colors hover:bg-white"
            >
              Sign in to the dashboard
            </a>
            <AuthorLinks />
          </div>
        </div>
      </footer>
    </div>
  );
}
