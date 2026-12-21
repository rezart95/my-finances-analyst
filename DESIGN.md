---
name: Statement Lens
description: Bank statements, read by machine. Cobalt Scan, a security-printed document world for the public landing surface, the brand mark, and the signed-in app (its Operate-mode adaptation).
colors:
  ink-950: "#08112B"
  ink-900: "#0B1738"
  ink-800: "#0F1E4A"
  ink-700: "#162A5E"
  ink-600: "#23407F"
  ink-500: "#3D5A9A"
  ink-400: "#6F86BE"
  ink-300: "#9FB0D8"
  ink-200: "#C6D1EC"
  ink-100: "#E3E9F7"
  paper: "#EEF2FB"
  paper-light: "#F7F9FD"
  paper-rule: "#CCD6EC"
  signal: "#FF6B57"
  signal-dark: "#B8382A"
  signal-tint: "#FFE1DB"
  plate-white: "#FFFFFF"
  chart-pale: "#7F9BE6"
  chart-deep: "#2A4BB0"
typography:
  display:
    fontFamily: "\"Schibsted Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.6rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "\"Schibsted Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "\"Schibsted Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
  wordmark:
    fontFamily: "\"Schibsted Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body-lead:
    fontFamily: "\"Schibsted Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "'lnum' 1"
  body:
    fontFamily: "\"Schibsted Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "'lnum' 1"
  label:
    fontFamily: "\"Schibsted Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.14em"
  label-stage:
    fontFamily: "\"Schibsted Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "0.14em"
  figure-lg:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.33
  figure:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
  figure-micr:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.08em"
  figure-tag:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "10px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.14em"
  app-title:
    fontFamily: "\"Schibsted Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  section-title:
    fontFamily: "\"Schibsted Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.375
    letterSpacing: "-0.01em"
  body-app:
    fontFamily: "\"Schibsted Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "'lnum' 1"
  figure-strip:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.25
rounded:
  none: "0px"
  focus: "2px"
spacing:
  gutter-mobile: "20px"
  gutter: "32px"
  row: "20px"
  cell: "16px"
  section: "80px"
  section-lg: "112px"
  container: "1280px"
  rail: "256px"
  app-container: "1152px"
  touch: "44px"
  top-bar: "56px"
  tab-bar: "64px"
components:
  button-secondary:
    backgroundColor: "{colors.ink-100}"
    textColor: "{colors.ink-900}"
    rounded: "{rounded.none}"
    padding: "12px 20px"
  button-secondary-hover:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.ink-900}"
  field-box:
    backgroundColor: "rgba(255,107,87,0.06)"
    rounded: "{rounded.none}"
  field-box-active:
    backgroundColor: "rgba(255,107,87,0.20)"
  field-tag:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink-950}"
    typography: "{typography.figure-tag}"
    rounded: "{rounded.none}"
    padding: "0 4px"
  ledger-row:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink-800}"
    typography: "{typography.figure}"
    rounded: "{rounded.none}"
    padding: "12px 16px"
  ledger-value-lit:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink-950}"
  micr-line:
    backgroundColor: "rgba(11,23,56,0.7)"
    textColor: "{colors.ink-200}"
    typography: "{typography.figure-micr}"
    padding: "16px 32px"
  author-link:
    textColor: "{colors.ink-200}"
  author-link-hover:
    textColor: "{colors.plate-white}"
  alert-error:
    backgroundColor: "rgba(255,107,87,0.15)"
    textColor: "{colors.plate-white}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
  button-primary:
    backgroundColor: "{colors.ink-800}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "{spacing.touch}"
  button-primary-hover:
    backgroundColor: "{colors.ink-700}"
    textColor: "{colors.paper}"
  button-primary-disabled:
    backgroundColor: "{colors.ink-200}"
    textColor: "{colors.ink-500}"
  button-secondary-paper:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.ink-800}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "{spacing.touch}"
  button-secondary-paper-hover:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink-800}"
  nav-rail:
    backgroundColor: "{colors.ink-800}"
    textColor: "{colors.ink-200}"
    width: "{spacing.rail}"
  nav-item-active:
    backgroundColor: "{colors.ink-700}"
    textColor: "{colors.plate-white}"
    height: "{spacing.touch}"
  nav-active-marker:
    backgroundColor: "{colors.signal}"
    size: "6px"
  tab-bar:
    backgroundColor: "{colors.ink-800}"
    textColor: "{colors.ink-300}"
    height: "{spacing.tab-bar}"
  chart-plate:
    backgroundColor: "{colors.paper-light}"
    rounded: "{rounded.none}"
    padding: "16px 20px 12px"
  chart-tooltip:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.ink-800}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
  ledger-table:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink-800}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  ledger-table-head:
    backgroundColor: "{colors.ink-100}"
    textColor: "{colors.ink-600}"
    typography: "{typography.label}"
  scan-drop-zone:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.ink-800}"
    rounded: "{rounded.none}"
    padding: "64px 24px"
  scan-drop-zone-active:
    backgroundColor: "rgba(255,225,219,0.5)"
  progress-track:
    backgroundColor: "{colors.paper-rule}"
    height: "6px"
  progress-fill:
    backgroundColor: "{colors.signal}"
  notice-error-paper:
    backgroundColor: "rgba(255,225,219,0.4)"
    textColor: "{colors.ink-900}"
    rounded: "{rounded.none}"
    padding: "12px 16px"
---

# Design System: Statement Lens

## Overview

**Creative North Star: "The Cobalt Scan"**

A cheque-ink navy document that has just passed under a scanner. The first viewport is the intaglio field: a deep navy ground (ink 800) with fine-line guilloché engraving (a faint rosette and a woven wave band) drawn in pale cobalt at low opacity, the way security printing carries its pattern behind the value. The lower half of the page is the security-paper sheet: a blue-white paper ground with hairline rules. Across both, one coral signal marks only what the machine read or what is currently active: boxed fields on the source document, the highlighted phrase in the headline, the lit ledger value, the line being read in the logo.

Density is that of a financial document, not a marketing page. Content sits on rules, columns and fields; figures are set in a monospace with tabular lining numerals; labels are small, tracked uppercase field names. Motion is a single read pass: a coral scan line sweeps the document once and each field box flashes a one-time stamp, then everything holds still. Hover links the same value across document, ledger and chart.

The world must stay visually distinct from the author's other project, bank-expense-tracker-ai: no green grounds, no red-ink accents, no Archivo. Coral is a warm signal on navy, never a red ink on paper.

**Operate mode: the signed-in app.** The same world, carried into a working tool. The navy field becomes an instrument rail (a sidebar on desktop, a top bar and bottom tab bar on a phone) and the paper sheet becomes the work area, where every analysis sits on hairline rules: a figure strip, ruled chart plates, a ruled findings list and ledger tables. Charts speak in two cobalts drawn from the ink family, never in coral; coral stays the marker of what is active (the current section, a running read, a drag over the drop zone). The scan brackets of the mark reappear as the frame of the drop zone where a statement is read.

**Key Characteristics:**
- Navy intaglio field above, blue-white paper sheet below; no third ground.
- One coral signal, reserved for read or active values.
- Schibsted Grotesk for words, JetBrains Mono for every figure.
- Square corners, hairline rules, boxed fields; no rounded cards.
- Guilloché engraving as faint background texture only.
- One-time read motion (scan line, stamp), fully removed under reduced motion.
- In the app: navy rail beside a paper work area; charts in two data cobalts on paper-light plates; coral only for the active item and running progress.

## Colors

A two-ground palette, cheque-ink navy and blue-white paper, with a single coral signal.

### Primary
- **Cheque-Ink Navy** (ink-800): the first-viewport field, the closing footer, the theme and manifest background colour, and the logo tile. The colour of the world.
- **Engraving Navy** (ink-700): the logo tile on the navy field, so the mark reads as a printed plate one step lighter than the ground.
- **Deep Ink** (ink-900, ink-950): the MICR pipeline strip (ink-900 at 70%), and text set on coral (ink-950).
- **Cobalt Rule** (ink-600): rules on the navy field (at 60 to 70%), stage labels and figure captions on paper, the linked chart bar at rest.
- **Engraving Cobalt** (ink-500, ink-400, ink-300): scrollbar thumb (ink-500), wave-band strokes and resting chart bars (ink-400), rosette strokes, field labels on navy, focus ring and text selection on navy (ink-300).
- **Pale Cobalt** (ink-200, ink-100): body copy and links on navy (ink-200), base text on navy and the secondary button fill (ink-100).

### Secondary
- **Signal Coral** (signal): the read-and-active colour. Field box borders and tags, the scan line, the headline highlighter, a lit ledger value or chart bar, the stamp flash, the read line inside the lens mark. Text on coral is always ink-950.
- **Coral Text** (signal-dark): coral's legible form on paper. Used only where coral must be read as text on paper (a linked category name, the lit chart figure) and as the focus outline on paper. It exists because coral itself fails text contrast on paper.
- **Coral Tint** (signal-tint): resting hover wash on ledger values and the text-selection background on paper.

### Tertiary (chart data, signed-in app)
- **Pale Data Cobalt** (chart-pale): the 2020 series in every year-pair chart, and decreases in polarity charts. Also the first series (Salary) of the salary-against-rent chart.
- **Deep Data Cobalt** (chart-deep): the 2021 series, every single-series chart (the monthly line, merchant visit counts), and increases in polarity charts. Also the second series (Rent) of the salary-against-rent chart.
- **Chart furniture** reuses the ink and paper family: gridlines in ink-100, axis lines in paper-rule, tick labels in ink-500, the zero line and value labels in ink-800, the hover cursor as a chart-deep wash at 7% (bars) or a 1px dashed ink-800 line (line chart).

The pair was checked with the dataviz validator against the paper-light plate. Polarity is never carried by colour alone: every bar in a polarity chart prints its signed value ("+434.3%", "-58.2%") at its end, and the legend lists only the polarities present ("Got pricier", "Got cheaper"). This supersedes the direction contract's rust-up / cobalt-down plan; the build ships deep cobalt up, pale cobalt down.

**In the signed-in app**, the existing colours take these roles: ink-800 is the rail, the mobile top and bottom bars and the primary button fill; ink-700 is the active rail item, the button hover and the tab bar's top rule; ink-600 at 60% rules the rail's groups; ink-300 is resting rail icons, rail group labels and inactive tab labels; paper is the work-area ground; paper-light is every chart plate and ledger table; paper-rule is every hairline and plate border; signal-dark colours the icon in a notice and the drop-zone icon during a drag.

### Neutral
- **Security Paper** (paper): the lower sheet ground and the empty track of chart bars.
- **Light Paper** (paper-light): the extracted-row panel and the credits band.
- **Paper Rule** (paper-rule): every hairline on paper (row separators, pipeline list rules, panel dividers).
- **Plate White** (plate-white): the scanned source document only, plus headline and figure text on navy.

### Named Rules
**The Read-Only Coral Rule.** Coral marks what the machine read or what is currently active, nothing else. No coral buttons, coral headings, coral decoration or coral icons beyond the read line in the mark.

**The Navy-On-Coral Rule.** Text on a coral fill is ink-950. White on coral is not used.

**The Two Grounds Rule.** Navy field and blue-white paper are the only page grounds. Plate white belongs to the scanned document; it is never a section background.

**The Data-Cobalt Rule.** Chart series are drawn only in chart-pale and chart-deep. Coral never encodes data in the app, and a third data hue is not added; when a chart needs more than two series it is split.

**The Paper Plate Rule.** In the app, chart plates and ledger tables sit on paper-light inside a 1px paper-rule border. Plate white is reserved for the document (the drop zone that receives it) and for transient overlays that carry no shadow (the chart tooltip and the editing input), plus the fill of the paper secondary button.

## Typography

**Display Font:** Schibsted Grotesk (with ui-sans-serif, system-ui)
**Body Font:** Schibsted Grotesk
**Label/Mono Font:** JetBrains Mono (with ui-monospace, SFMono-Regular)

**Character:** A firm, newspaper-bred grotesk (chosen by the user 2026-11-06 over the rounder Familjen Grotesk) carries every word; a narrow, engineered monospace carries every number, the way a statement prints its values in a machine face. Running text sets proportional lining numerals; tables and every mono figure set tabular numerals (tabular spacing in the grotesk widens punctuation, so it is never applied to prose).

### Hierarchy
- **Display** (700, 2.6rem mobile, 3.3rem sm, 3.6rem lg, line-height 1.1, -0.025em, balanced wrap): the single landing headline.
- **Headline** (700, 1.875rem to 2.25rem, line-height 1.25, -0.02em): section headings on the paper sheet.
- **Title** (600, 1.5rem): the closing-band statement.
- **Wordmark** (600, 1.125rem to 1.25rem, -0.01em, sentence case): "Statement Lens" beside the lens mark.
- **Body Lead** (400, 17px, line-height 1.625, max 34rem): the one-paragraph description under the headline.
- **Body** (400, 1rem, line-height 1.625, max 62ch): pipeline descriptions and supporting copy.
- **Label** (400, 11px, 0.14em, uppercase): field names above figures ("Transactions read", "Statement period").
- **Label Stage** (600, 13px, 0.14em, uppercase): row labels in the pipeline list, the left column of a ruled table.
- **Figure Large** (JetBrains Mono 400, 1.5rem): headline figures such as the transaction count.
- **Figure** (JetBrains Mono 400, 12px): ledger values.
- **Figure MICR** (JetBrains Mono 400, 11px, 0.08em, uppercase): the pipeline strip along the fold.
- **Figure Tag** (JetBrains Mono 400, 10px, 0.14em, uppercase): field tags and panel headings inside the read document.

### Operate-mode hierarchy (signed-in app)
- **App Title** (700, 1.75rem mobile, 2rem lg, line-height 1.25, -0.02em): the section name at the top of the work area ("Overview", "Scan a statement"), with a 15px ink-600 description beneath (max 60ch).
- **Section Title** (600, 1.125rem, line-height 1.375, -0.01em, balanced wrap): the heading of each chart section, ledger and the findings list, with a 14px ink-600 description (max 62ch).
- **Body App** (400, 15px, line-height 1.625): rail items, findings statements (max 62ch), drop-zone prompt.
- **Figure Strip** (JetBrains Mono 400, 1.05rem mobile, 1.25rem sm): the four headline figures, with the unit ("PLN") in 12px ink-500 grotesk beside the figure.
- **Figure Large** is reused for the rent-burden figures; **Figure** (12px) for ledger figures and the scan result counts set at 1.25rem.
- **Chart text:** category ticks and legends in 11 to 12px grotesk ink-500 / ink-600; numeric ticks and value labels in JetBrains Mono 10px. The date range beside the App Title is Figure MICR in ink-500 ("JAN 2020 – DEC 2021").
- **Label** carries rail group names ("Analysis", "Statements"), figure-strip and result field names, ledger column heads and the selected-files count. **Label Stage** (13px, 600) carries the left column of the findings list.

### Named Rules
**The Machine Face Rule.** Every figure (amounts, dates, counts, serials) is set in JetBrains Mono. Words are never set in the mono except as field tags and the MICR line.

**The Field Label Rule.** Uppercase tracked text labels a field, a row or a panel it sits directly on. It is never a free-floating eyebrow above a heading.

## Layout

A 12-column grid inside a 1280px container, with 20px gutters on mobile and 32px from sm up. The first viewport splits 5/12 statement and action (left) against 7/12 proof (right, capped at 620px and pushed to the right edge); below lg it stacks, proof after action. The paper sheet uses a 4/8 split: heading column, then a ruled list of three plain-language steps whose rows run on a 12rem label / flexible description grid from sm up, stacking to one column below. Copy on this surface speaks to a customer (what you get), never as an engineering write-up: no tech-stack names. The credits band shows the Millennium and Azure logos only, with no captions or disclaimer text. Sections breathe at 80px vertical padding, 112px from lg; rows inside ruled lists are 20px. Panels inside the read document use 16px horizontal cells. The MICR strip carries four short stage words (Upload, Read, Categorise, Analyse) and wraps if needed; it never scrolls. Breakpoints are Tailwind defaults (sm 640, md 768, lg 1024).

### Named Rules
**The Rule-Not-Card Rule.** Grouping is done with hairline rules, columns and panels flush to each other, never with floating rounded cards.

### Operate mode (signed-in app)
Desktop (lg and up): a sticky, full-height navy rail 256px wide on the left, holding the tiled lens mark and wordmark, two labelled groups (Analysis: Overview, Prices, Habits, Merchants; Statements: Scan) and, at the foot behind an ink-600 rule, the account name, email, sign-out and a "Source code" link. The work area is paper, its content capped at 1152px with 48px side padding, 48px top padding and a 64px foot.

Below lg the rail is replaced by a 56px sticky navy top bar (lens mark, the product name "Statement Lens", a 44px sign-out icon button) and a fixed 64px navy bottom bar of five equal tabs (icon above an 11px label) that respects the safe-area inset. The work area pads 20px (32px from sm) and leaves 112px at the foot so content clears the tab bar. Sections are addressed by URL hash and scroll to top on change.

The work area opens with the App Title and description; on analysis sections the date range sits right-aligned beside them on desktop and below them on mobile. Each analysis block is a section divided from the next by a paper-rule hairline (24px above the heading, 40px below the plate). The Overview opens with the figure strip: a two-column grid on mobile and four columns from lg, with rules between cells and top and bottom. Salary against rent puts its chart beside a 15rem column of rent-burden figures from lg, stacking below it on mobile. The Scan section is a two-column grid from lg (flexible work column, an 18rem "How it works" ruled list), stacked on mobile with the camera button first. Every interactive target is at least 44px tall.

**The Rail-And-Sheet Rule.** The app keeps the landing's two grounds as two zones: navy for navigation and identity, paper for all work. Content never sits on navy, and navigation never sits on paper.

## Elevation & Depth

Flat by default. Depth comes from ground contrast (navy field against plate-white document) and from the engraving layer behind content. Exactly one real shadow exists: the scanned document plate lifts off the navy field like a sheet laid on a desk. Field boxes carry a one-pixel navy outline so the coral border holds against both white paper and printed text.

### Shadow Vocabulary
- **Plate lift** (`box-shadow: 0 24px 60px -20px rgba(0,0,0,0.55)`, plus a 1px black ring at 5%): the scanned source document only.
- **Field keyline** (`box-shadow: 0 0 0 1px rgba(15,30,74,0.9)`): outer edge of every coral field box.
- **Stamp flash** (animated `box-shadow: 0 0 0 5px rgba(255,107,87,0.4)` at 35%, returning to none): one-time ink flash on each field box as the scan passes.

### Named Rules
**The One Sheet Rule.** Only the scanned document casts a shadow. Paper panels, buttons and the ledger sit flat.

In the signed-in app the One Sheet Rule holds without exception: no rail, bar, plate, table, button, tooltip or input casts a shadow. Overlays separate by a 1px border instead (ink-800 on the chart tooltip, ink-600 on the editing input). Pinned table columns and sticky headers separate by their own fill colour, not by shadow.

## Shapes

Square corners throughout: the document, panels, field boxes, tags, buttons, the error notice and the highlighter are all 0px. The only radius on the page is the 2px softening on focus outlines. The rounded silhouettes belong to the mark, not to layout: the app tile (rx 112 on a 512 grid), which follows app-icon convention, and the lens's round glass and rim. Recurring geometry: camera-scan corner brackets (the Scan section's own glyph and the drop zone frame), boxed fields with an attached tag, rising bars, the MICR transit glyph (one tall bar, two short blocks) between pipeline stages.

In the signed-in app every surface stays square: rail items, tabs, plates, tables, buttons, notices, the progress bar, chart bars, legend swatches (10px squares) and tooltip swatches (8px squares). The active marker is a 6px coral square on the rail and a 2px coral bar along the top of a tab. The line chart's hover dot (5px radius, white ring) is the one round mark, as the point on a line. The drop zone repeats the scan mark's corner brackets: four 24px L-shaped corners in 2px strokes. Icons are drawn on a 24-unit grid with 1.6 strokes, square caps and mitred joins, so they share the brackets' geometry.

## Components

### Buttons
Square and quiet; the primary action is Google's own button.
- **Primary:** Google Identity Services button, rendered by Google (outline theme, large, rectangular, "Sign in with Google"), held in a 44px-minimum slot. Its styling is Google's and is not restyled.
- **Secondary:** pale cobalt fill (ink-100) with ink-900 text, 600 weight, 14px, 12px by 20px padding, square. Hover goes to plate white. Used for "Sign in to the dashboard" in the closing band, which jumps back to the sign-in anchor.
- **Focus:** a 2px ink-300 outline offset 3px on navy; ink outline turns signal-dark on paper.

### Field Box (signature)
The extracted-field marker laid over the scanned document.
- **Shape:** square, 2px solid coral border, 1px navy keyline outside it.
- **Fill:** coral at 6% at rest, 15% on hover, 20% when active.
- **Tag:** a coral block attached to the right edge holding the field name (Figure Tag, ink-950 on coral), 80% opacity at rest, full when active.
- **Behaviour:** each box is a button; hover or focus sets the shared active key, which lights the same value in the ledger row and the linked chart bar. On load each box stamps once, staggered by its vertical position.

### Ledger Row
The extracted transaction as data.
- **Panel:** light paper, ink-800 text, square, a paper-rule header strip carrying a Figure Tag heading and a mono meta line.
- **Values:** JetBrains Mono 12px; a lit value takes a coral fill with ink-950 text; resting hover is coral tint. The derived category reads in signal-dark at rest.

### Category Bars
A ruled horizontal bar list on paper, not a charting library.
- **Row:** 7.5rem label, flexible track, 4rem mono figure. Track is paper, 8px tall, square.
- **Bars:** ink-400 at 70% at rest, ink-600 for the linked category, coral when lit; label and figure turn signal-dark when lit. Illustrative data carries an italic "Illustrative figures" note.

### MICR Pipeline Line
The fold line of the first viewport, read like a cheque's bottom edge: Figure MICR text in ink-200 on ink-900 at 70%, an ink-600 rule above, stages separated by the drawn MICR transit glyph in ink-400.

### Navigation / Author Links
No navigation bar. The header carries the tiled lens mark and wordmark left, author links right (desktop) or under the sign-in (mobile). Author links are 14px text with a 16px inline SVG icon, ink-200 resting and white on hover over navy; underlines sit 0.22em below with 1px thickness.

### Error Notice
A square notice with a coral border at 60% and coral fill at 15%, white text, `role="alert"`.

### Lens Mark (brand)
A magnifier's glass passing over a statement page (chosen 2026-11-24, with the rename to Statement Lens). A paper rim, collar and round-capped handle hold a navy glass; through the glass runs a paper page with a folded top-right corner (fold in ink-200), its left and bottom edges running under the rim, and lines of text in ink-300 with the line being read in coral. The glass is one step darker than the tile (ink-800 glass on an ink-700 tile, ink-700 glass on an ink-800 tile) so it reads as glass on either navy. Three geometries on a 512 grid, chosen by rendered size (`frontend/src/components/brand/LensMark.js`):
- **Full** (above 32px): 34-unit rim, four lines (the second coral) and a faint glint on the glass.
- **Compact** (21 to 32px): 46-unit rim, a heavier handle and three thicker lines so it survives header sizes.
- **Small** (20px and under): 62-unit rim and only the coral line. Rendered smoothly rather than pixel-hinted, because a round glyph reads better antialiased than snapped to a grid. This geometry is the favicon.
On the navy field the tile is ink-700; standalone (favicon, app icons, manifest) it is ink-800, full-bleed for the apple-touch and maskable icons (the maskable glyph scaled to 78% to stay inside the safe circle). The mark is decorative (empty title) when the wordmark sits beside it.

### Engraving (texture)
Guilloché paths generated in code: a large faint rosette bleeding off the top right (ink-300 strokes at 16% opacity) and a woven wave band along the fold (ink-400 at 28%). It is background texture behind the navy field only, pointer-inert and hidden from assistive tech.

### Buttons (signed-in app)
Square, quiet and touch-sized: every app button is at least 44px tall with 20px horizontal padding, 14px 600 text and an optional 18 to 20px icon with an 8px gap.
- **Primary:** ink-800 fill with paper text; hover ink-700, pressed ink-900. Disabled is ink-200 with ink-500 text and a not-allowed cursor. Used for "Read statement", "Try again", "Sign in again", "Scan a statement", "Download CSV" and the camera action.
- **Secondary:** plate-white fill, 1px paper-rule border, ink-800 text; hover moves the border to ink-300 and the fill to paper-light, pressed ink-100. Used for "Clear".
- **Disabled with a reason:** a disabled control carries a visible note beside it explaining why ("Saving is turned off in this demo"), linked by aria-describedby.
- **Focus:** the paper focus outline (2px signal-dark, offset 3px); on the rail and bars, the navy outline (2px ink-300).

### App Navigation
- **Rail item:** 44px, 15px text, 20px icon. Resting ink-200 text with ink-300 icon; hover goes to white on ink-900 at 60%. Active is ink-700 with white text and icon, a 6px coral square at the right edge, and aria-current="page".
- **Rail group label:** Label in ink-300, directly above the group it names.
- **Bottom tab:** 64px, icon 22px above an 11px label, ink-300 resting, white when active with a 2px coral bar inset along the top edge. Five tabs: Overview, Prices, Habits, Merchants, Scan.
- **Top bar:** ink-800, scan mark at 28px, product name in 16px 600, sign-out as a 44px icon button with an aria-label.

### Figure Strip
The Overview's four headline figures set on rules, not cards: Label name, Figure Strip value, unit beside it, optional change note in 11px mono ink-600 ("+3.2% on 2020"). The two yearly totals are spending only (salary income excluded, user decision 2026-11-06), labelled "Spent in 2020" and "Spent in 2021".

### Chart Section and Plate
Each analysis is a section: Section Title, a one-line description, an optional finding paragraph in ink-800, then the chart on a plate (paper-light, 1px paper-rule border, 16px top, 12px bottom, 12px side padding, 20px from sm). The legend sits inside the plate above the chart as an HTML list of 10px square swatches with 12px ink-600 names; single-series charts carry no legend. An optional aside column holds related figures (rent burden).

### Chart Vocabulary
- **Horizontal bars** for every categorical comparison, so category labels read on a phone: 14px bars for one series, 9px bars with a 2px gap for a year pair, rows sized to the bar count, category axis at 44 to 118px depending on label length, vertical gridlines only.
- **Line** only for the monthly time series: 2px chart-deep, no dots at rest, horizontal gridlines only, compact numeric ticks ("8.0k").
- **Polarity bars:** one series coloured per bar (chart-deep up, chart-pale down) with a 1px ink-800 zero line and the signed value printed at the bar end in 10px mono ink-800.
- **No dual axes.** A second measure moves out of the chart as figures beside it (rent as a share of salary sits beside the salary-against-rent bars).
- **Tooltip:** square, plate-white, 1px ink-800 border, no shadow; 12px 600 ink-800 heading, rows of an 8px square swatch, series name in ink-600 and the figure in 11px mono ink-900.
- No entry animation; charts render still.

### Findings List
"What changed between 2020 and 2021" as a ruled definition list: paper-rule rules between and around rows, 16px row padding, a 10rem Label Stage column against a 15px statement column from sm (stacked below). Figures inside a statement are 13px mono ink-900.

### Ledger Table
Ruled data tables on paper-light inside a paper-rule border, horizontally scrollable and keyboard-focusable as a labelled region. Header row on ink-100 at 50% with Label column heads; numeric columns right-aligned in 12px mono ink-900, word columns 14px ink-800, 16px by 10px cells. The first column is pinned (sticky left, solid paper-light, header solid ink-100, weight 500) so row names stay visible while the rest scrolls on a phone. Row hover is ink-100 (60% on the scrolling cells). A change column prints signed percentages, ink-900 for increases and ink-500 for decreases.

### Notices
- **Paper notice (dashboard error and empty):** a ruled block (paper-rule top and bottom, 40px vertical padding, max 36rem) with a 22px signal-dark icon, Section Title, a 14px ink-600 body and a primary recovery action. Error uses role="alert" and offers "Try again", or "Sign in again" when the session expired; empty says "No transactions yet" and sends to Scan.
- **Inline error (scan):** square, 1px coral border at 60%, coral-tint fill at 40%, alert icon in signal-dark, 14px ink-900 text, role="alert". The same box lists files that could not be read.

### Scan Drop Zone (signature)
The place where a statement is laid down to be read: a plate-white field (48px vertical padding, 64px from sm) framed by four camera-scan corner brackets (24px, 2px strokes) in ink-400, ink-600 on hover. A 32px file icon in ink-600 sits above a 15px prompt ("Drop statements here, or browse files", the link underlined in ink-300) and a 12px ink-500 format line. During a drag the brackets turn coral, the icon signal-dark and the fill coral tint at 50%. On a phone a full-width primary "Photograph a statement" button opens the rear camera above it, separated by a ruled "or choose files" divider.

### Reading State
The read in progress replaces the drop zone and the help column: a plate-white panel with a 72x96px page thumbnail (paper-light, ink-200 text lines) beside a 15px 600 stage name and the file names. While a file uploads, a 6px paper-rule track with a coral fill shows the real percent (role="progressbar"). Once it is sent, a coral read line sweeps the page thumbnail on a loop (keyframes `pageread`) and the line below counts the seconds actually elapsed in mono ("12s so far · a page usually takes 10 to 30 seconds"); Azure reports no progress, so none is invented. The line is static under reduced motion.

### Selected Files and Review Header
Selected files are a ruled list (paper-rule rules, 10px rows): 18px file or image icon in ink-500, name truncated in 14px ink-800, extension in 11px tracked mono, size right-aligned in 11px mono. A finished read replaces the whole add state (drop zone, help column) and the page returns to the top: Section Title "Statement read" (or "Sample statement"), a meta line (file name, date range and read time in mono) and a "Scan another" secondary button, then the statement's totals set on rules like the Figure Strip (Transactions, Money in, Money out, Net; four across from sm, two by two below). "Scan another" asks before discarding corrections.

### Extracted Transactions
The read result for review, nothing truncated. From sm, a Ledger Table of four columns: date (pinned, mono 12px), description (14px, wraps) with the beneficiary under it in 12px ink-600, type (12px ink-600, ATM and BLIK kept upper-case) and the signed amount (right-aligned mono, "−" and "+"), plus a "Details" link that opens a plate-white row listing every other field as a ruled, editable definition list. Below sm, one ruled card per transaction (date and amount on the first line, then description, beneficiary and type) with the same Details. Every value is a button (44px on a phone, 32px in the table) that becomes a square plate-white input with a 1px ink-600 border: Enter keeps the change, Esc puts back the value from before. A corrected value is washed ink-100 and carries an undo button (refresh icon); hover on a value is coral tint. A sticky action bar (solid paper, above the phone tab bar) shows the correction count or the save message and the actions: for the owner "Download CSV" (secondary, built in the browser from the corrected rows) and "Save to my transactions" (primary), then "Open the analysis" once saved; for a visitor or the sample, "Download CSV" alone as the primary, with the reason saving is off said beside "Click any value to correct it". In the add state, "Try a sample statement" (a made-up March 2021 statement, nothing sent) sits above How it works, and visitors are told the 10-files-a-day limit.

### Loading
Full-screen sign-in wait: the tiled scan mark at 56px on ink-800 with a 2px coral read line passing over it on a 1.4s loop, message in ink-200. In-dashboard loading uses a skeleton that mirrors the figure strip and two chart plates in ink-100 blocks with a pulse. Both stop under reduced motion.

### Icon Set
One authored set, inline SVG on a 24-unit grid: 1.6 stroke, square caps, mitred joins, no fills, currentColor. Glyphs: overview (rising bars on a baseline), prices (rising trend), habits (opposed arrows), merchants (shopfront), scan (corner brackets around rising bars, the mark's own form), logout, camera, file, image, download, alert, check, close, refresh, table. Rendered at 18 to 22px in controls and 32px in the drop zone; decorative unless titled.

## Do's and Don'ts

### Do:
- **Do** keep the first viewport on cheque-ink navy (ink-800) and the lower sheet on blue-white paper.
- **Do** reserve coral for read or active values, and set ink-950 text on any coral fill.
- **Do** use signal-dark, not coral, when coral meaning has to be read as text on paper.
- **Do** set every figure in JetBrains Mono with tabular lining numerals.
- **Do** group content with hairline rules (ink-600 on navy, paper-rule on paper) and square panels.
- **Do** pick the lens-mark geometry by size: small at 20px and under, compact at 21 to 32px, full above.
- **Do** keep motion to the one-time scan and stamp, and remove all animation and transitions under reduced motion.
- **Do** in the app, keep navigation on the navy rail and bars and all work on paper; mark the active section with coral (a 6px square on the rail, a 2px top bar on a tab) and nothing else.
- **Do** draw charts in chart-pale (2020, decreases) and chart-deep (2021, single series, increases) on paper-light plates with paper-rule borders, and print signed values on polarity bars.
- **Do** use horizontal bars for categorical comparisons, square HTML legends, and figures beside a chart instead of a second axis.
- **Do** keep app buttons square and at least 44px: primary ink-800, secondary plate-white with a paper-rule border.
- **Do** keep the yearly totals as spending only, salary excluded (user decision); chart data and metrics are fixed by the user and do not change in redesigns.
- **Do** draw new icons on the 24-unit grid with 1.6 strokes and square caps.

### Don't:
- **Don't** use green grounds, red-ink accents or Archivo anywhere; the world must stay distinct from bank-expense-tracker-ai.
- **Don't** use the guilloché rosette as a logo or icon; the lens mark is the only mark, and engraving is texture.
- **Don't** put content in rounded or shadowed cards; the only shadow is the scanned document plate.
- **Don't** use coral for buttons, headings, links or decoration.
- **Don't** place uppercase tracked labels as eyebrows above headings; they label the field they sit on.
- **Don't** use plate white as a section ground.
- **Don't** encode data in coral, add a third chart hue, or put two measures on dual axes.
- **Don't** give tooltips, inputs, plates or tables a shadow; overlays separate by a 1px border.
- **Don't** use emoji or text glyphs as icons; use the authored icon set.
