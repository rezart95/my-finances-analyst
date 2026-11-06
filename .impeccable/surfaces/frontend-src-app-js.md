# Signed-in app (dashboard + scan)

Scope: `frontend/src/App.js`, `components/layout/*`, `components/dashboard/**`, `components/upload/*`, `components/common/ResultTable.js`, `components/ui/*`. Mode: **Operate**.
Audience: a hiring manager who signed in to see the product working, and the author using it on his own statements. Action: read the analyses; scan a statement. Proof: the real 2020–2021 transactions from the production database.
Constraints (user, 2026-11-06): chart data and metrics must not change; icons and wording may. Keep the pandemic story. No About page. No login restrictions.

## Direction contract

THESIS: The landing page's Cobalt Scan world, carried into a working tool: a navy instrument rail beside a blue-white paper ledger, every figure in the machine face, coral only for what is active.

STRUCTURE (chosen on the decision page, round key 7abae75d, option "sections"): Sectioned App. Desktop: navy sidebar (Overview, Prices, Habits, Merchants under Analysis; Scan under Statements), account and sign-out at the foot. Mobile: navy top bar with the section name and sign-out, five-tab navy bottom bar. Adaptation: the wireframe's separate Rent and Data screens fold into Overview (salary vs rent) and into the section each table belongs to, so the phone bar holds five tabs.

CHARTS: categorical comparisons as horizontal bars (labels readable on a phone); year pair is one cobalt hue light (2020) to deep (2021), validated with the dataviz validator; polarity is rust (#B8382A) up, cobalt (#3D5A9A) down; the former dual-axis salary/rent chart is split into a bar chart plus rent-burden figures beside it. Square marks, recessive grid, HTML legends, custom square tooltip.

STATES: skeleton while loading; ruled notice with recovery action for error (session expiry offers sign-in again) and for empty (sends to Scan); disabled save explains that saving is off in this demo.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict and the DESIGN.md update.
