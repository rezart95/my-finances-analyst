---
name: My Finances Analyst
description: Bank statements, read by machine. Security-printed document world for the public landing surface.
colors:
  ink-950: "#081A17"
  ink-900: "#0B231F"
  ink-800: "#0E2B26"
  ink-700: "#143A33"
  ink-600: "#1F5C4F"
  ink-500: "#3A7A69"
  ink-400: "#5E9C8A"
  ink-300: "#9FD3BF"
  ink-200: "#C4E3D6"
  ink-100: "#E1F0E9"
  paper: "#EAF2EE"
  paper-light: "#F5F9F7"
  paper-rule: "#C9DAD2"
  serial: "#B8323A"
  serial-dark: "#93242B"
  serial-tint: "#F6DADA"
  plate-white: "#FFFFFF"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.6rem"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 118"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 108"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    fontVariation: "'wdth' 108"
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "'tnum' 1, 'lnum' 1"
  body-lead:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.625
  label-engraved:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    letterSpacing: "0.14em"
    fontVariation: "'wdth' 120"
  figure:
    fontFamily: "Martian Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "12px"
    fontWeight: 400
  figure-hero:
    fontFamily: "Martian Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "1.5rem"
    fontWeight: 400
  label-micr:
    fontFamily: "Martian Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "11px"
    fontWeight: 400
    letterSpacing: "0.08em"
rounded:
  none: "0px"
  focus: "2px"
spacing:
  gutter: "20px"
  gutter-wide: "32px"
  rule-row: "20px"
  section: "80px"
  section-wide: "112px"
  container: "1280px"
components:
  button-ink-solid:
    backgroundColor: "{colors.ink-100}"
    textColor: "{colors.ink-900}"
    rounded: "{rounded.none}"
    padding: "12px 20px"
  button-ink-solid-hover:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.ink-900}"
  link-on-ink:
    textColor: "{colors.ink-200}"
  link-on-ink-hover:
    textColor: "{colors.plate-white}"
  link-on-paper:
    textColor: "{colors.ink-800}"
  link-on-paper-hover:
    textColor: "{colors.serial}"
  field-box:
    backgroundColor: "{colors.serial-tint}"
    textColor: "{colors.serial}"
    rounded: "{rounded.none}"
  field-tag:
    backgroundColor: "{colors.serial}"
    textColor: "{colors.plate-white}"
    padding: "0 4px"
  ledger-panel:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink-800}"
    rounded: "{rounded.none}"
    padding: "12px 16px"
  ledger-cell-lit:
    backgroundColor: "{colors.serial}"
    textColor: "{colors.plate-white}"
  micr-line:
    backgroundColor: "{colors.ink-900}"
    textColor: "{colors.ink-200}"
    typography: "{typography.label-micr}"
    padding: "16px 20px"
---

# Design System: My Finances Analyst

## Overview

**Creative North Star: "The Machine-Read Banknote"**

The landing surface is a security-printed financial document that has just passed through a reader. An intaglio ink-green field owns the first viewport. Fine-line guilloché rosettes and woven wave bands are engraved into it at low opacity, generated parametrically rather than drawn. Below the field sits a pale sea-green sheet of security paper. Serial-number red is the only warm colour. It marks what the machine has read: boxed fields, lit ledger cells, the active state.

Content sits on rules and fields, never in rounded cards. Hierarchy comes from hairline rules, ink-versus-paper tonal shifts, and two type voices: an expanded engraved-label grotesk for words and a numbering-machine mono for figures. Density is document-like: small mono captions, tabular numerals, generous section breathing between dense rows.

This world currently covers only the public landing surface (`LoginPage.js`) and the brand mark. The authenticated app has not been migrated to it (see Do's and Don'ts).

**Key Characteristics:**
- Two grounds only: ink field (dark) and security paper (light), alternating by section.
- Parametric guilloché (rosette bands, woven waves) as the sole ornament, always fine-line and low-opacity.
- Serial red reserved for read/active/highlight states.
- Square corners everywhere; separation by 1px rules.
- Archivo on its width axis for words, Martian Mono for every figure.

## Colors

A cool, monochrome ink-green scale on tinted paper, with one red signal ink.

### Primary
- **Intaglio Ink** (ink-800): the field colour. First viewport, closing footer, `theme-color`, favicon ground. Its neighbours ink-900 (MICR line band, button text) and ink-950 (selection text) sit beneath it; ink-700/600 carry body text and labels on paper and the 1px rules on the field (ink-600 at 60-70% opacity).
- **Engraving Green** (ink-300): the line colour of the rosette mark on the field, the focus ring on ink, and the selection highlight. ink-400 draws the wave band and the closing mark; ink-500 is the scrollbar thumb and quiet captions on paper.
- **Pale Ink** (ink-200, ink-100): text on the field. ink-200 for lead copy and links, ink-100 for the wordmark and the solid footer button.

### Secondary
- **Serial Red** (serial): the read-state ink. Field-box borders on the source document (70% at rest, full when active), field tags, the scan line, lit ledger cells and chart bars, focus ring on paper, hover on paper links. **Serial Dark** (serial-dark) carries red text on paper (pipeline stage labels, category value, lit chart labels) and paper selection text. **Serial Tint** (serial-tint) is hover fill for ledger cells and paper selection.

### Neutral
- **Security Paper** (paper): ground of the lower "how it is built" sheet; chart bar track.
- **Paper Light** (paper-light): the extracted-ledger panel and the credits band.
- **Paper Rule** (paper-rule): every hairline divider on paper.
- **Plate White** (#FFFFFF): only the real document scan itself, plus headline and figure text on the field.

### Named Rules
**The Signal Ink Rule.** Serial red marks what has been read or is active. It never fills a section, never decorates, and never appears as a heading colour on the ink field.

**The Two Grounds Rule.** A section is either ink field or security paper. There is no third surface colour; white exists only as the scanned document plate.

## Typography

**Display Font:** Archivo (variable, wdth 62-125, wght 100-900), fallback ui-sans-serif, system-ui
**Body Font:** Archivo
**Label/Mono Font:** Martian Mono (variable, wdth 75-112.5), fallback ui-monospace, SFMono-Regular

**Character:** Archivo opened up on its width axis reads like engraved banknote lettering; Martian Mono reads like a numbering machine. Words are grotesk, figures are mono, and the surface sets `tabular-nums lining-nums` throughout.

### Hierarchy
- **Display** (700, 2.6rem mobile to 3.6rem desktop, line-height 1.02, -0.025em, width 118%, balanced wrap): the single hero headline on the field.
- **Headline** (700, 1.875rem to 2.25rem, tight leading, -0.02em, width 108%): section headings on paper.
- **Title** (600, 1.5rem, width 108%): the closing statement beside the large mark.
- **Body** (400, 16px, line-height 1.625, max 62ch): pipeline descriptions; **body-lead** (17px, max 34rem) for the hero description.
- **Engraved label** (600, 12-13px, uppercase, 0.14-0.2em tracking, width 120-125%): the wordmark and pipeline stage names. Small definition terms use 11px uppercase 0.14em without the width stretch.
- **Figure** (Martian Mono 400, 10-12px): ledger values, stack credits, panel captions (10px uppercase 0.14em). **Figure-hero** (24px) for the headline statistic.
- **MICR label** (Martian Mono, 11px, uppercase, 0.08em): the pipeline line along the field's bottom edge.

### Named Rules
**The Figures Are Mono Rule.** Every number, date, amount, serial, or stack identifier is set in Martian Mono. Archivo never carries a data value.

**The Width Axis Rule.** Hierarchy in Archivo comes from width as much as size: display 118%, headings and closing title 108%, engraved labels 120-125%. Body copy stays at normal width.

## Layout

A 12-column grid inside a 1280px container, with 20px side gutters on mobile and 32px from `sm`. The first viewport splits 5/12 statement and action against 7/12 proof (the proof column capped at 620px and pushed right); the paper sheet splits 4/12 heading against 8/12 ruled list. Everything collapses to a single column under `lg`. Paper sections breathe at 80px vertical padding, 112px at `lg`; ruled list rows use 20px vertical padding. On mobile the MICR line becomes a horizontal scroller with a right-edge fade mask, and author links move from the header to beneath the sign-in.

## Elevation & Depth

Flat by default. Depth comes from the ink/paper tonal shift and from guilloché engraving behind content, not from stacked surfaces. One physical shadow exists: the scanned document plate lifts off the ink field like paper on a desk.

### Shadow Vocabulary
- **Plate** (`box-shadow: 0 24px 60px -20px rgba(0,0,0,0.55)`, plus a 1px black/5% ring): only the real source-document image on the ink field.
- **Scan glow** (`box-shadow: 0 0 14px 2px rgba(184,50,58,0.35)`): the 2px serial-red read line during its single pass.

### Named Rules
**The One Plate Rule.** Only a real scanned document gets a shadow. Ledger panels, rows and buttons stay flat on their ground.

## Shapes

Square corners throughout (0px): document plate, ledger panel, field boxes, error notice, footer button. The only radius is the 2px on focus outlines. Borders are 1px rules (paper-rule on paper, ink-600 at 60-70% on the field); field boxes use a 1.5px serial border. The recurring silhouette is the guilloché ring: a closed curve r(θ) = R + A·sin(kθ + phase), drawn in phase-staggered families. The same engine (`components/brand/guilloche.js`) draws the logo mark, the background rosette and the wave band. The MICR E-13B transit symbol is drawn as SVG and separates pipeline stages. Platform app icons (favicon.svg, PWA icons) use the OS rounded-square container around the mark; that is platform framing, not a surface shape.

## Components

### Buttons
- **Shape:** square (0px).
- **Primary (on ink):** Google's own rendered sign-in button (`filled_black`, rectangular, large), held at a 44px minimum height. It is the one primary action.
- **Ink solid (secondary, on ink):** ink-100 fill, ink-900 text, 600 weight 14px, 12px by 20px padding; hover fills plate white. Used for the closing "Sign in to the dashboard" anchor.
- **Focus:** 2px ink-300 outline, 3px offset on the field; serial outline on paper.

### Links
- **On ink:** ink-200 text with an inline 16px SVG brand icon; hover goes white. **On paper:** ink-800, hover serial. Underlines, when present, sit 0.22em below at 1px.

### Ledger panel
- **Style:** paper-light block directly under the document plate, square, with paper-rule dividers between a 10px mono caption bar, the extracted row (12px mono, four columns on `sm`+), and a horizontal bar chart (8px bars on a paper track, ink-400/70 at rest, ink-600 for the linked category, serial when lit).

### Field box (signature)
- **Style:** 1.5px serial border at 70% over a 4% serial wash, positioned in percentages over the real scan; active state goes full-strength border with 15% fill. Each carries a serial tag of the field key and a two-digit index in mono. Boxes stamp in once on load with a staggered 0.7s serial ring flash.
- **Behaviour:** hovering or focusing a field box lights the same value across document, ledger row and chart (serial fill, white text).

### MICR line
- **Style:** full-width band at ink-900/70 with a top rule, holding the pipeline stages in 11px uppercase mono, separated by drawn transit symbols in ink-400. A woven guilloché wave band sits behind it at 28% opacity.

### Rosette mark (signature)
- **Style:** two interlaced guilloché bands (9-fold outer, 15-fold inner) around an empty centre, single colour, stroke only. Below 64px the stroke thickens 1.6x; the `compact` variant (one 8-fold band, heavy stroke) is for 16-26px uses and the loading spinner (2.4s rotation). ink-300 on the field, ink-400 at closing scale.

### Ruled list
- **Style:** rows separated by paper-rule top borders, last row closed with a bottom border; three columns on `sm`+ (9rem engraved serial-dark label, body text, 13rem right-aligned mono stack credit).

### Motion
- One-time only: a 1.6s scan pass (ease `cubic-bezier(0.16, 1, 0.3, 1)`, 0.25s delay) and the field-box stamp. Hover colour transitions run 200ms. All animation and transition is removed under `prefers-reduced-motion`.

## Do's and Don'ts

### Do:
- **Do** set every figure, date and amount in Martian Mono with tabular lining numerals.
- **Do** separate content with 1px rules (paper-rule on paper, ink-600 at 60-70% on the field) instead of containers.
- **Do** generate ornament from `guilloche.js` (rosetteBand, waveBand) in a single ink-scale stroke colour at low opacity (16-28%) behind content.
- **Do** reserve serial red for read, active and highlight states, and use serial-dark for red text on paper.
- **Do** theme browser defaults inside the surface: ink-300 selection and focus on the field, serial-tint selection and serial focus on paper, ink-500 on ink-900 scrollbar.
- **Do** keep motion one-shot and remove it entirely under reduced motion.

### Don't:
- **Don't** put content in rounded cards or give panels a radius; corners are square.
- **Don't** add drop shadows to anything except a real scanned document plate.
- **Don't** introduce a third ground colour or a blue token; the old Azure blue (#0078D4) is not part of this system (the Azure logo stays only as a credit image).
- **Don't** set data values in Archivo or headings in Martian Mono.
- **Don't** draw guilloché as raster imagery or at full opacity behind text.
