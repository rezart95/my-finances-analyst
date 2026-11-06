---
version: 1
slug: "frontend-src-pages-loginpage-js"
primary_target: "frontend/src/pages/LoginPage.js"
related_targets: []
---

# Landing / sign-in page

Scope: `frontend/src/pages/LoginPage.js`, the unauthenticated landing page. Mode: **Persuade**.
Audience: hiring managers reviewing a portfolio project. Action: Google sign-in (primary); GitHub / LinkedIn (secondary). Proof: real Millennium transaction confirmation (`public/sample-millennium-transaction.png`), 1,328 transactions Oct 2019 – Jan 2022, the actual pipeline. Constraints: keep Millennium + Azure logos as credits; no author name; no accuracy %; synthetic preview data labelled.
Unresolved: LinkedIn URL (link hidden until provided).
Adaptation: author links sit top-right in the header on desktop (conventional location a hiring manager scans for code links; keeps Google sign-in the only action in the left column) and under the sign-in on mobile, plus in the closing band.

## Direction contract

THESIS: The page is a security-printed financial document that has just been machine-read. It refuses the category default of a white SaaS hero with a browser-framed screenshot and three feature cards.

OWN-WORLD (revised 2026-11-06, round "Cobalt Scan"): cheque-ink navy field (#0F1E4A family) owning the first viewport; fine-line guilloché engraving and wave bands in pale cobalt; blue-white paper (#EEF2FB) for the lower sheet; coral (#FF6B57) only for what was read or is active, navy text on coral; JetBrains Mono for figures, Schibsted Grotesk for headings and body. Logo is the scan mark (scan corners + rising bars). Content sits on rules and fields, never in rounded cards. Must not resemble bank-expense-tracker-ai (green, red ink, Archivo).

STORY: A visitor sees a real bank document turn into ledger data, believes one engineer built and shipped the whole pipeline, and signs in or opens the code.

FIRST VIEWPORT: Left 5/12: tiled scan-mark logo + sentence-case wordmark, headline at display scale with coral highlighter on "read by machine.", one-line description, Google sign-in, GitHub / LinkedIn links. Right 7/12: the Millennium confirmation plate with extracted fields boxed, linked to a ledger row and a small category chart beneath. Bottom edge: MICR-style pipeline line. Signature interaction: hovering any field lights the same value across document, ledger and chart.

FORM: Security Print (cheque / bond / banknote intaglio), candidate 7 of 7 on the grounded list; seed key cf779f84; code-led. Palette, type and logo re-chosen by the user in the Cobalt Scan round (decision comp .impeccable/mocks/decision/cobalt.png).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
