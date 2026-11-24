# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary (landing page): hiring managers and technical recruiters** reviewing this as a portfolio project. They arrive from a CV, LinkedIn, or GitHub link, spend seconds deciding whether the work is serious, and may or may not sign in.
- **Secondary: the author (Rezart)**, who uses the dashboard on his own Millennium Bank statements.

## Product Purpose

Turns Millennium Bank PDF statements into structured, categorized transaction data and an interactive spending dashboard. As a portfolio piece, success means a hiring manager understands within one viewport what was built, sees that it really works, and either signs in or follows the code.

## Positioning

A complete, deployed end-to-end pipeline built by one developer: scanned bank-statement PDFs → Azure Document Intelligence extraction → rule-based / optional OpenAI categorization → MySQL → FastAPI → React dashboard, self-hosted on Coolify.

## Operating Context

- Landing page = the Google sign-in screen (`frontend/src/pages/LoginPage.js`). Any Google account can sign in and reach the dashboard.
- Main app (sectioned, chosen 2026-11-06): Overview, Prices, Habits, Merchants and Scan. Navy sidebar on desktop, bottom tab bar on mobile. Scan is upload or camera capture of statements; the other four are Recharts analyses of 2020 vs 2021 with ruled tables. Chart data and metrics are fixed by the user and must not change; wording and styling may.
- Self-hosted on the author's Coolify instance; CRA frontend with Tailwind.

## Capabilities and Constraints

- Auth is Google OAuth (ID-token verification) only in practice.
- Frontend is Create React App + Tailwind 3; `REACT_APP_*` values are build-time.
- No guest/demo mode exists. The landing page shows a dashboard preview instead (confirmed decision), with Google sign-in as the primary action.

## Brand Commitments

- Keep the **Millennium Bank** and **Microsoft Azure** logos on the landing page (`frontend/public/millennium-logo.png`, `frontend/public/azure-logo.png`), used as data-source / technology credits, not as endorsement.
- Product name: **Statement Lens** (renamed 2026-11-24 from "My Finances Analyst", product name only: the repo slug, domain and Coolify names keep `my-finances-analyst`). Logo (chosen 2026-11-24): the "lens mark", a magnifier's glass passing over a statement page with the line being read in coral (`frontend/src/components/brand/LensMark.js`). It replaced the scan mark (camera-scan corners around rising bars), which had replaced a guilloché rosette the user rejected as unrelated to the topic. The user rejected a round "page lens" that read as a frying pan with an omelette: the page must stay rectangular and the lens must read as a magnifier (thick rim, collar, navy glass). The logo must stay legible at 16px and on phone home screens.
- Must stay visually distinct from the author's other project **bank-expense-tracker-ai** (bottle-green spine, green ruled paper, red ink, violet stamp, Archivo). Avoid green grounds, red-ink accents and Archivo here.
- Show authorship through links only, **no author name on the page**: GitHub repo `https://github.com/rezart95/my-finances-analyst` and LinkedIn `https://pl.linkedin.com/in/rezart-abazi`.

## Evidence on Hand

- 1,328 transactions extracted, dated 17 Oct 2019 – 31 Jan 2022 (verified against the production database, 2026-11-06).
- `frontend/public/sample-millennium-transaction.png`: a sample source transaction.
- README demo video (GitHub user-attachments).
- **Do not use** an extraction accuracy percentage; no measurement exists. No testimonials, users, or company logos beyond the two above.

## Product Principles

1. Show the working pipeline, don't describe it.
2. Every number on the page must be real.
3. Respect the hiring manager's time: what it is, proof, action, within one viewport.
4. Engineering seriousness over marketing gloss.
