---
name: Abiturientebi
description: Georgian group-class marketplace for school pupils and abiturients, set like an exam sheet and a weekly timetable.
colors:
  primary: "oklch(0.36 0.12 262)"
  primary-foreground: "oklch(0.985 0.005 250)"
  ring: "oklch(0.55 0.13 262)"
  background: "oklch(0.992 0.003 250)"
  card: "oklch(1 0 0)"
  foreground: "oklch(0.22 0.03 262)"
  muted: "oklch(0.965 0.006 250)"
  muted-foreground: "oklch(0.48 0.025 260)"
  secondary: "oklch(0.955 0.012 255)"
  secondary-foreground: "oklch(0.3 0.08 262)"
  border: "oklch(0.905 0.012 255)"
  input: "oklch(0.87 0.015 255)"
  grid-rule: "oklch(0.36 0.12 262 / 0.07)"
  success: "oklch(0.5 0.11 155)"
  success-soft: "oklch(0.95 0.035 155)"
  warning: "oklch(0.62 0.14 70)"
  warning-soft: "oklch(0.96 0.045 85)"
  warning-foreground: "oklch(0.38 0.08 60)"
  destructive: "oklch(0.55 0.2 27)"
typography:
  display:
    fontFamily: "Noto Serif Georgian, serif"
    fontSize: "2.6rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Noto Serif Georgian, serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Noto Serif Georgian, serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.375
  body:
    fontFamily: "Noto Sans Georgian, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Noto Sans Georgian, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.3
  figure:
    fontFamily: "Noto Sans Georgian, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    fontFeature: "\"tnum\" 1"
rounded:
  sm: "0.3rem"
  md: "0.4rem"
  lg: "0.5rem"
  xl: "0.7rem"
  pill: "9999px"
spacing:
  gutter: "16px"
  card: "16px"
  section: "48px"
  section-wide: "64px"
  container: "72rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    padding: "0 10px"
    height: "2rem"
  button-primary-lg:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    padding: "0 10px"
    height: "2.25rem"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    height: "2rem"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "4px 10px"
    height: "2rem"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: "{spacing.card}"
  subject-chip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "2.75rem"
  soon-tag:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.muted-foreground}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  abiturient-panel:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: Abiturientebi

## Overview

**Creative North Star: "The Exam-Sheet Timetable"**

A clean academic world: cool white paper, school-ink navy, Georgian serif headings over a Georgian sans body. The page reads like a printed exam sheet and a class timetable pinned to a notice board. Facts carry the design: schedule, seats, price, verification and syllabus progress are set plainly and in tabular figures, never decorated.

Two modes share one system. **Persuade** (home only) is allowed a larger display headline, the grid-paper weekly timetable, a solid navy abiturient panel and the ruled how-it-works steps. **Operate** (catalog, class detail, dashboards, forms, auth) is dense, flat and quiet: cards, tables of facts, muted meta lines, no ornament.

**Key Characteristics:**
- Cool near-white ground, white cards, one navy ink; colour elsewhere is status or subject, never decoration.
- Serif for headings and the wordmark, sans for everything you read or operate.
- Tabular numerals on every time, date, price, seat and count.
- Honest states: full is amber, finished and hidden are muted, unbuilt is labelled "მალე".

## Colors

One navy ink on cool paper, with two status inks and a set of subject dots.

### Primary
- **School-Ink Navy** (primary): buttons, links, the wordmark, the verified mark, seat-meter fill, step numerals, the abiturient panel. Its hover is the same ink at 80–92% opacity.
- **Focus Navy** (ring): focus outlines and rings only.

### Secondary
- **Status Green** (success / success-soft): positive confirmation states only.
- **Exam Amber** (warning / warning-soft / warning-foreground): waiting states. Full group with waitlist on the seat meter, and the teacher "pending approval" notice on the dashboard.

### Neutral
- **Cool Paper** (background): page ground, tinted toward blue.
- **Sheet White** (card): cards, timetable sheet, inputs' surround.
- **Navy Black** (foreground): body text and headings.
- **Pencil Grey** (muted-foreground): meta lines, labels, secondary facts.
- **Wash** (muted / secondary): hover fills, inactive and finished surfaces, the how-it-works band.
- **Rule Line** (border / input): 1px dividers, card rings, field strokes.
- **Grid Rule** (grid-rule): the 7%-navy lines of the squared-paper texture.

### Subject inks
`SUBJECT_INK` in `src/lib/catalog.ts` gives each subject a mid-lightness OKLCH ink (math navy 262, Georgian red 25, English teal 200, and so on). They render only as 6–8px dots, and as 11–13% tints with 40–45% borders on timetable blocks.

### Named Rules
**The Dot-Only Rule.** Subject inks mark a subject with a dot or a timetable tint. They never colour text, buttons or borders elsewhere.

**The Amber Means Waiting Rule.** Amber appears only where someone is waiting: a full group (waitlist) or an account pending approval. Not for emphasis, not for errors.

**The Finished Is Not an Error Rule.** Finished and hidden groups use muted wash, muted text and dashed or plain outline badges. Never red; destructive is reserved for real failures and destructive actions.

## Typography

**Display Font:** Noto Serif Georgian (500/600/700)
**Body Font:** Noto Sans Georgian (Georgian + Latin)

**Character:** A schoolbook serif for headings over a neutral sans for data, so Georgian script looks set rather than defaulted. All h1–h3 take the serif via `--font-heading`, with `text-wrap: balance`.

### Hierarchy
- **Display** (600; 1.75rem phone, 2.25rem `sm`, 2.6rem `lg`; 1.15–1.2): the home hero headline only.
- **Headline** (600, 1.5rem, sm 1.875rem on page titles): page h1s and home section h2s, tight tracking.
- **Title** (600, 1.125–1.25rem): card titles in dashboards, step titles, timetable caption, auth card title.
- **Body** (400, 0.875rem; 1rem for lead copy): content and controls. Lead paragraphs cap at 52–60ch.
- **Label** (500, 0.75rem): meta lines, weekday heads, hour marks (11px), badges.
- **Figure** (600, 1rem to 1.5rem, tabular): prices, seat counts.

### Named Rules
**The Tabular Figures Rule.** Global `tnum` is off; every time, date range, price, seat, count and rating opts in with `tabular-nums`.

**The Unbroken Slot Rule.** A schedule slot ("ორშ 18:00–19:30") never wraps between day and time, and a spaced dash is glued to the word before it (`glueDash`) so no line starts with a dash. Dates are "17 ოქტ – 5 მაი 2027", year shown only when needed.

## Layout

Single centred container (max 72rem) with 16px gutters. Sections breathe at 48px, 64px from `sm`. Home uses asymmetric 7/5 and 5/7 splits on `lg`; Operate pages use a main column plus a 17rem sticky aside (dashboards) or a filter panel that is a disclosure on phones and expanded on desktop. Card grids step 1, 2, 3 columns. Phone first for students: the class detail gets a fixed bottom action bar under `lg`, touch targets reach 44px (min-h-11), and the timetable collapses to a capped day agenda.

## Elevation & Depth

Flat by default: depth comes from white cards on cool paper, 1px rings and tonal washes. A few soft, navy-tinted shadows lift surfaces that act as sheets.

### Shadow Vocabulary
- **Timetable sheet**: lifts the home timetable like a pinned sheet.
- **Raised panel**: auth card and error panel.
- **Menu drop**: mobile nav sheet under the header.

Exact values live in `.impeccable/design.json`.

### Named Rules
**The Sheet, Not Shadow Rule.** Cards in lists carry no shadow; hover changes the fill, not the elevation. Only a timetable block lifts on hover (1px, small shadow).

## Shapes

Gently rounded and plain. Base radius 0.5rem: buttons, inputs, timetable sheet and the abiturient panel use it, cards round to 0.7rem, chips and timetable blocks to 0.4rem, badges and "soon" tags are pills, subject dots and step numerals are circles. Borders are 1px; dashed borders mean "not live" (hidden badge, coming-soon panel).

## Components

### Buttons
- **Shape:** gently rounded (0.5rem), 2rem tall, 2.25rem for `lg` calls to action.
- **Primary:** navy fill, near-white text; hover drops to 80% ink.
- **Outline / Ghost:** paper or transparent, wash on hover.
- **Focus / Press:** 3px ring in focus navy at 50%; press nudges down 1px.

### Chips
- **Subject chip:** white, 1px rule border, subject dot plus name, 44px tall; hover turns border navy-40% and fill to wash.
- **Soon tag:** muted pill, "მალე"/"soon", on every unbuilt feature.

### Cards / Containers
- **Class card:** white, 0.7rem corners, 1px foreground-10% ring, 16px padding, hover wash at 40%. Order: title, teacher plus verified mark and rating, meta line (subject dot · level · format/city · topics), schedule, then a ruled footer with price and seat meter, then a quiet sponsor line.
- **Coming-soon list:** dashed border, wash fill, one muted row per planned section with a soon tag.

### Inputs / Fields
- **Style:** transparent, 1px input stroke, 0.5rem corners, 2rem tall; caret in navy.
- **Focus:** ring-colour border plus 3px ring at 50%. **Error:** destructive border and 20% ring.

### Navigation
- Sticky 56px header, paper at 85–95% with backdrop blur, bottom rule. Serif navy wordmark at left; links and locale switcher at right; a dropdown sheet on phones.

### Seat Meter (signature)
Label and "active/capacity" in tabular figures over a 6px pill track; navy fill on wash, switching to amber fill on amber-soft with "full, waitlist" when full.

### Weekly Timetable (signature, home only)
Seven-day grid on squared paper where one hour equals two squares (40px), blocks tinted by subject ink. On phones it becomes a day agenda capped at six rows with a "more" link.

## Do's and Don'ts

### Do:
- **Do** call product groups ჯგუფი / ჯგუფები; კლასი means school grade only.
- **Do** label every unbuilt feature (applications, chat, timetable, reviews) with a "მალე"/soon tag instead of implying it works.
- **Do** set times, dates, prices, seats and counts in tabular figures.
- **Do** keep sponsor credit visible but quieter than class facts (0.8125rem, muted, names in foreground).
- **Do** keep every existing section and control reachable in every mode and breakpoint when refactoring a screen.

### Don't:
- **Don't** use the grid-paper texture anywhere but the home weekly timetable.
- **Don't** colour text with subject inks.
- **Don't** use amber for emphasis or red for finished/hidden groups.
- **Don't** bring Persuade devices (display headline, navy panel, grid paper) into Operate screens.
- **Don't** present demo numbers, ratings or sponsors as real.
