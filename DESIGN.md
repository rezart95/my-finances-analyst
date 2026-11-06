---
name: My Finances Analyst
description: Bank statements, read by machine. Cobalt Scan, a security-printed document world for the public landing surface and the brand mark.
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
typography:
  display:
    fontFamily: "\"Familjen Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.6rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "\"Familjen Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "\"Familjen Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
  wordmark:
    fontFamily: "\"Familjen Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body-lead:
    fontFamily: "\"Familjen Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "'tnum' 1, 'lnum' 1"
  body:
    fontFamily: "\"Familjen Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "'tnum' 1, 'lnum' 1"
  label:
    fontFamily: "\"Familjen Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.14em"
  label-stage:
    fontFamily: "\"Familjen Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "0.14em"
  figure-lg:
    fontFamily: "\"Martian Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.33
  figure:
    fontFamily: "\"Martian Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
  figure-micr:
    fontFamily: "\"Martian Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.08em"
  figure-tag:
    fontFamily: "\"Martian Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "10px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.14em"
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
---

# Design System: My Finances Analyst

## Overview

**Creative North Star: "The Cobalt Scan"**

A cheque-ink navy document that has just passed under a scanner. The first viewport is the intaglio field: a deep navy ground (ink 800) with fine-line guilloché engraving (a faint rosette and a woven wave band) drawn in pale cobalt at low opacity, the way security printing carries its pattern behind the value. The lower half of the page is the security-paper sheet: a blue-white paper ground with hairline rules. Across both, one coral signal marks only what the machine read or what is currently active: boxed fields on the source document, the highlighted phrase in the headline, the lit ledger value, the tallest bar of the logo.

Density is that of a financial document, not a marketing page. Content sits on rules, columns and fields; figures are set in a monospace with tabular lining numerals; labels are small, tracked uppercase field names. Motion is a single read pass: a coral scan line sweeps the document once and each field box flashes a one-time stamp, then everything holds still. Hover links the same value across document, ledger and chart.

The world must stay visually distinct from the author's other project, bank-expense-tracker-ai: no green grounds, no red-ink accents, no Archivo. Coral is a warm signal on navy, never a red ink on paper.

**Key Characteristics:**
- Navy intaglio field above, blue-white paper sheet below; no third ground.
- One coral signal, reserved for read or active values.
- Familjen Grotesk for words, Martian Mono for every figure.
- Square corners, hairline rules, boxed fields; no rounded cards.
- Guilloché engraving as faint background texture only.
- One-time read motion (scan line, stamp), fully removed under reduced motion.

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
- **Signal Coral** (signal): the read-and-active colour. Field box borders and tags, the scan line, the headline highlighter, a lit ledger value or chart bar, the stamp flash, the tallest bar of the scan mark. Text on coral is always ink-950.
- **Coral Text** (signal-dark): coral's legible form on paper. Used only where coral must be read as text on paper (a linked category name, the lit chart figure) and as the focus outline on paper. It exists because coral itself fails text contrast on paper.
- **Coral Tint** (signal-tint): resting hover wash on ledger values and the text-selection background on paper.

### Neutral
- **Security Paper** (paper): the lower sheet ground and the empty track of chart bars.
- **Light Paper** (paper-light): the extracted-row panel and the credits band.
- **Paper Rule** (paper-rule): every hairline on paper (row separators, pipeline list rules, panel dividers).
- **Plate White** (plate-white): the scanned source document only, plus headline and figure text on navy.

### Named Rules
**The Read-Only Coral Rule.** Coral marks what the machine read or what is currently active, nothing else. No coral buttons, coral headings, coral decoration or coral icons beyond the mark's tallest bar.

**The Navy-On-Coral Rule.** Text on a coral fill is ink-950. White on coral is not used.

**The Two Grounds Rule.** Navy field and blue-white paper are the only page grounds. Plate white belongs to the scanned document; it is never a section background.

## Typography

**Display Font:** Familjen Grotesk (with ui-sans-serif, system-ui)
**Body Font:** Familjen Grotesk
**Label/Mono Font:** Martian Mono (with ui-monospace, SFMono-Regular)

**Character:** A compact, slightly idiosyncratic grotesk carries every word; a wide, engineered monospace carries every number, the way a statement prints its values in a machine face. The whole surface sets tabular lining numerals.

### Hierarchy
- **Display** (700, 2.6rem mobile, 3.3rem sm, 3.6rem lg, line-height 1.1, -0.025em, balanced wrap): the single landing headline.
- **Headline** (700, 1.875rem to 2.25rem, line-height 1.25, -0.02em): section headings on the paper sheet.
- **Title** (600, 1.5rem): the closing-band statement.
- **Wordmark** (600, 1.125rem to 1.25rem, -0.01em, sentence case): "My Finances Analyst" beside the scan mark.
- **Body Lead** (400, 17px, line-height 1.625, max 34rem): the one-paragraph description under the headline.
- **Body** (400, 1rem, line-height 1.625, max 62ch): pipeline descriptions and supporting copy.
- **Label** (400, 11px, 0.14em, uppercase): field names above figures ("Transactions read", "Statement period").
- **Label Stage** (600, 13px, 0.14em, uppercase): row labels in the pipeline list, the left column of a ruled table.
- **Figure Large** (Martian Mono 400, 1.5rem): headline figures such as the transaction count.
- **Figure** (Martian Mono 400, 12px): ledger values.
- **Figure MICR** (Martian Mono 400, 11px, 0.08em, uppercase): the pipeline strip along the fold.
- **Figure Tag** (Martian Mono 400, 10px, 0.14em, uppercase): field tags and panel headings inside the read document.

### Named Rules
**The Machine Face Rule.** Every figure (amounts, dates, counts, serials) is set in Martian Mono. Words are never set in the mono except as field tags and the MICR line.

**The Field Label Rule.** Uppercase tracked text labels a field, a row or a panel it sits directly on. It is never a free-floating eyebrow above a heading.

## Layout

A 12-column grid inside a 1280px container, with 20px gutters on mobile and 32px from sm up. The first viewport splits 5/12 statement and action (left) against 7/12 proof (right, capped at 620px and pushed to the right edge); below lg it stacks, proof after action. The paper sheet uses a 4/8 split: heading column, then a ruled list of three plain-language steps whose rows run on a 12rem label / flexible description grid from sm up, stacking to one column below. Copy on this surface speaks to a customer (what you get), never as an engineering write-up: no tech-stack names. The credits band shows the Millennium and Azure logos only, with no captions or disclaimer text. Sections breathe at 80px vertical padding, 112px from lg; rows inside ruled lists are 20px. Panels inside the read document use 16px horizontal cells. The MICR strip carries four short stage words (Upload, Read, Categorise, Analyse) and wraps if needed; it never scrolls. Breakpoints are Tailwind defaults (sm 640, md 768, lg 1024).

### Named Rules
**The Rule-Not-Card Rule.** Grouping is done with hairline rules, columns and panels flush to each other, never with floating rounded cards.

## Elevation & Depth

Flat by default. Depth comes from ground contrast (navy field against plate-white document) and from the engraving layer behind content. Exactly one real shadow exists: the scanned document plate lifts off the navy field like a sheet laid on a desk. Field boxes carry a one-pixel navy outline so the coral border holds against both white paper and printed text.

### Shadow Vocabulary
- **Plate lift** (`box-shadow: 0 24px 60px -20px rgba(0,0,0,0.55)`, plus a 1px black ring at 5%): the scanned source document only.
- **Field keyline** (`box-shadow: 0 0 0 1px rgba(15,30,74,0.9)`): outer edge of every coral field box.
- **Stamp flash** (animated `box-shadow: 0 0 0 5px rgba(255,107,87,0.4)` at 35%, returning to none): one-time ink flash on each field box as the scan passes.

### Named Rules
**The One Sheet Rule.** Only the scanned document casts a shadow. Paper panels, buttons and the ledger sit flat.

## Shapes

Square corners throughout: the document, panels, field boxes, tags, buttons, the error notice and the highlighter are all 0px. The only radius on the page is the 2px softening on focus outlines. The single rounded silhouette is the scan-mark app tile (rx 112 on a 512 grid; rx 3.5 on the 16-unit favicon grid), which follows app-icon convention and belongs to the mark, not to layout. Recurring geometry: camera-scan corner brackets, boxed fields with an attached tag, rising bars, the MICR transit glyph (one tall bar, two short blocks) between pipeline stages.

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
- **Values:** Martian Mono 12px; a lit value takes a coral fill with ink-950 text; resting hover is coral tint. The derived category reads in signal-dark at rest.

### Category Bars
A ruled horizontal bar list on paper, not a charting library.
- **Row:** 7.5rem label, flexible track, 4rem mono figure. Track is paper, 8px tall, square.
- **Bars:** ink-400 at 70% at rest, ink-600 for the linked category, coral when lit; label and figure turn signal-dark when lit. Illustrative data carries an italic "Illustrative figures" note.

### MICR Pipeline Line
The fold line of the first viewport, read like a cheque's bottom edge: Figure MICR text in ink-200 on ink-900 at 70%, an ink-600 rule above, stages separated by the drawn MICR transit glyph in ink-400.

### Navigation / Author Links
No navigation bar. The header carries the tiled scan mark and wordmark left, author links right (desktop) or under the sign-in (mobile). Author links are 14px text with a 16px inline SVG icon, ink-200 resting and white on hover over navy; underlines sit 0.22em below with 1px thickness.

### Error Notice
A square notice with a coral border at 60% and coral fill at 15%, white text, `role="alert"`.

### Scan Mark (brand)
Camera-scan corner brackets framing three rising bars; the tallest bar is coral, the frame and other bars are paper on a navy tile. Three geometries, chosen by rendered size:
- **Full** (above 32px): 30-unit strokes on a 512 grid, slender bars.
- **Compact** (21 to 32px): heavier 48-unit strokes, longer brackets and wider bars so it survives header sizes.
- **Pixel** (20px and under): a hand-hinted 16-unit grid with crisp edges, every stroke on whole pixels and a 1px gap between bars. This geometry is the favicon.
On the navy field the tile is ink-700; standalone (favicon, app icons, manifest) it is ink-800. The mark is decorative (empty title) when the wordmark sits beside it.

### Engraving (texture)
Guilloché paths generated in code: a large faint rosette bleeding off the top right (ink-300 strokes at 16% opacity) and a woven wave band along the fold (ink-400 at 28%). It is background texture behind the navy field only, pointer-inert and hidden from assistive tech.

## Do's and Don'ts

### Do:
- **Do** keep the first viewport on cheque-ink navy (ink-800) and the lower sheet on blue-white paper.
- **Do** reserve coral for read or active values, and set ink-950 text on any coral fill.
- **Do** use signal-dark, not coral, when coral meaning has to be read as text on paper.
- **Do** set every figure in Martian Mono with tabular lining numerals.
- **Do** group content with hairline rules (ink-600 on navy, paper-rule on paper) and square panels.
- **Do** pick the scan-mark geometry by size: pixel grid at 20px and under, compact at 21 to 32px, full above.
- **Do** keep motion to the one-time scan and stamp, and remove all animation and transitions under reduced motion.

### Don't:
- **Don't** use green grounds, red-ink accents or Archivo anywhere; the world must stay distinct from bank-expense-tracker-ai.
- **Don't** use the guilloché rosette as a logo or icon; the scan mark is the only mark, and engraving is texture.
- **Don't** put content in rounded or shadowed cards; the only shadow is the scanned document plate.
- **Don't** use coral for buttons, headings, links or decoration.
- **Don't** place uppercase tracked labels as eyebrows above headings; they label the field they sit on.
- **Don't** use plate white as a section ground.
