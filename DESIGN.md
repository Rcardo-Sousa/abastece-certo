---
name: Abastece Certo
description: The cheapest trustworthy fuel near you in Cuiabá and Várzea Grande, drawn on red-earth contour terrain.
colors:
  laterite: "#a3361e"
  laterite-deep: "#7e2614"
  laterite-soft: "#f6e1d9"
  gold: "#e8a92a"
  gold-soft: "#fbedc9"
  buriti: "#2e6b45"
  buriti-soft: "#dfece2"
  stone: "#8a8580"
  stone-soft: "#e1e6e9"
  ink: "#1e1b18"
  ink-muted: "#5b554f"
  ground: "#edf2f5"
  surface: "#ffffff"
  line: "#d3dbe0"
  danger: "#9f1d3a"
  you-blue: "#1f5fbf"
typography:
  display:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0em"
  headline:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.25
  figure-lg:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.333
    fontFeature: "tnum"
  figure:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
    fontFeature: "tnum"
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  action:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.5
  label:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.43
  caption:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.33
  marker:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  micro:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: 1.4
    fontFeature: "tnum"
  wordmark:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.01em"
rounded:
  focus: "6px"
  card: "10px"
  full: "999px"
spacing:
  xs: "4px"
  tight: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.laterite}"
    textColor: "{colors.surface}"
    typography: "{typography.action}"
    rounded: "{rounded.card}"
    padding: "0 16px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.laterite-deep}"
  button-primary-compact:
    backgroundColor: "{colors.laterite}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.card}"
    padding: "0 14px"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.card}"
    padding: "0 16px"
    height: "48px"
  button-quiet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.card}"
    padding: "0 16px"
    height: "44px"
  button-report:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.card}"
    height: "48px"
  button-icon:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: "44px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.card}"
    padding: "0 16px"
  chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
  chip-toggle-on:
    backgroundColor: "{colors.laterite-soft}"
    textColor: "{colors.laterite-deep}"
  input-search:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.card}"
    padding: "0 16px"
    height: "48px"
  input-price:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.figure}"
    rounded: "{rounded.card}"
    padding: "0 12px"
    height: "56px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "12px"
  card-roomy:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "16px"
  sheet:
    backgroundColor: "{colors.ground}"
    rounded: "{rounded.card}"
    width: "400px"
  nav-top:
    backgroundColor: "{colors.laterite}"
    textColor: "{colors.surface}"
    typography: "{typography.action}"
    height: "56px"
  nav-bottom:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.caption}"
    height: "64px"
  nav-bottom-active:
    textColor: "{colors.laterite}"
  pin-price:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    typography: "{typography.marker}"
    rounded: "{rounded.full}"
    padding: "3px 7px"
  pin-best:
    backgroundColor: "{colors.buriti}"
    textColor: "{colors.surface}"
  pin-none:
    backgroundColor: "{colors.stone-soft}"
    rounded: "{rounded.full}"
    size: "14px"
  cluster:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    typography: "{typography.marker}"
    rounded: "{rounded.full}"
    padding: "2px 8px 2px 2px"
  cluster-count:
    backgroundColor: "{colors.laterite}"
    textColor: "{colors.surface}"
    typography: "{typography.micro}"
    rounded: "{rounded.full}"
    height: "20px"
  cluster-none:
    backgroundColor: "{colors.stone-soft}"
  ring-label:
    backgroundColor: "{colors.laterite}"
    textColor: "{colors.surface}"
    typography: "{typography.micro}"
    rounded: "{rounded.full}"
    padding: "1px 6px"
  rank-badge:
    backgroundColor: "{colors.stone-soft}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.full}"
    size: "40px"
  rank-badge-first:
    backgroundColor: "{colors.buriti}"
    textColor: "{colors.surface}"
  drop-badge:
    backgroundColor: "{colors.buriti-soft}"
    textColor: "{colors.buriti}"
    typography: "{typography.label}"
    rounded: "{rounded.card}"
    padding: "4px 12px"
  status-pill:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.card}"
    padding: "6px 12px"
  banner-error:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    padding: "8px 16px"
---

# Design System: Abastece Certo

## Overview

**Creative North Star: "The Red-Earth Contour Map"**

Abastece Certo is a price map that reads like cerrado terrain. The shell is laterite, the red earth of Mato Grosso; prices sit on it as golden-grass pills; the single best value turns buriti green; anything without a fresh price drops to stone. Distance is drawn as contour lines (1, 2 and 5 km rings) around the driver, so whether a detour pays off is visible before a single number is read. Everything is set in Barlow, a face with road-sign lineage, and every figure is tabular so prices and distances stack in true columns.

The system is built for a courier reading a phone in Cuiabá noon sun, one-handed, between deliveries. That sets its density: big solid targets, full borders instead of hairline separation, high-contrast ink on a pale noon-sky ground, no translucency that the sun would wash out. The map is ground, not subject: its tiles are desaturated so the only saturated things on screen are the shell, the prices and the driver's rings. It refuses the grey fintech dashboard with one green accent and the dark neon gamer map.

Proof travels with every number. A price never appears without its source and age, stale data is visibly stone, and the analytics area shows sample size honestly (dashed lines for thin weeks) rather than smoothing it away.

**Key Characteristics:**
- Laterite shell and actions, gold prices, one buriti best value, stone for missing or stale.
- Barlow 400/700 only; tabular figures on every price, distance, date and count.
- Square-ish 10px corners on every rectangle; fully round only for markers, badges and icon buttons.
- Full 1-2px borders, flat in-flow surfaces; shadows only on things floating over the map.
- Desaturated map tiles; distance as laterite contour rings, solid when the driver is located, dotted when not.
- No glass, no glow, no gradients.

Platform note: the Flutter Android app (app/) consumes these same tokens. Map each `colors.*` entry 1:1 into a Flutter `ThemeExtension` (laterite as the ColorScheme primary, ground as the scaffold background, surface for cards), bundle Barlow 400/700 with `FontFeature.tabularFigures()` on numeric styles, and use `BorderRadius.circular(10)` for the card radius. The web build stays the source of truth.

## Colors

A warm earth-and-grass palette on a cool, pale sky: one brand color for the shell and actions, one for prices, one for "best", one for "missing", and ink.

### Primary
- **Laterite Red Earth** (#a3361e): the shell and the act. Top bar background, primary action buttons (Rota, Enviar preço, Ir para o mapa), the focus ring (3px outline, 2px offset), text caret, inline text links, the driver's distance contour rings and their km labels, cluster count badges, the price-history chart line, the active bottom-nav item. White on laterite measures about 6.8:1.
- **Laterite Deep** (#7e2614): hover state of every laterite button; text of an active toggle chip; the stroke of the filled favorite star; a price that is pricier than the nearest alternative in the ranking.
- **Laterite Soft** (#f6e1d9): background of an active toggle chip and of the active favorite button.

### Secondary
- **Capim Dourado Gold** (#e8a92a): price. The fill of every map price pill and cluster pill, the filled favorite and rating star, the wordmark's "Certo" on the laterite bar, the underline of the active desktop tab, and the "Sabe o preço? Informe" call to action when a station has no recent price. Ink text on gold only.
- **Gold Soft** (#fbedc9): text selection highlight, and the wash (60%) behind the currently selected fuel row in a station's price table.

### Tertiary
- **Buriti Green** (#2e6b45): savings and the single best value. The best-value pin on the map (only one at a time), the rank-1 badge and border in the ranking, "melhor custo" and "economiza" text, "O mais barato", price-drop amounts, coverage meter fills, the thank-you toast. White on buriti measures about 6.4:1.
- **Buriti Soft** (#dfece2): background of the "Baixou R$ x desde dd/mm" drop badge on favorites.

### Neutral
- **Burnt Ink** (#1e1b18): all primary text, the 2px border around every map marker, the selected state of fuel chips and segmented controls (ink fill, white text), outline buttons, the map status pill (at 90%), the chart crosshair.
- **Ink Muted** (#5b554f): secondary text, proof lines (source and age), placeholders, inactive bottom-nav items, chart tick labels. About 6.5:1 on ground.
- **Noon-Sky Ground** (#edf2f5): page background and the station sheet body.
- **Surface White** (#ffffff): cards, inputs, chips, the bottom navigation, popovers.
- **Line** (#d3dbe0): 1px card borders, 2px resting chip and input borders, table and list dividers.
- **Pedra Stone** (#8a8580): missing or stale data. Border of the no-price map dot and the empty cluster, its count badge, the empty rating star, scrollbar thumb.
- **Stone Soft** (#e1e6e9): fill of the no-price dot and empty cluster, rank badges below first place, meter tracks, empty-state panels, hover wash on list rows and round icon buttons, the map container background behind tiles.

### Functional
- **Danger** (#9f1d3a): the offline banner, inline error banners and form error text. Not a price color.
- **You-Are-Here Blue** (#1f5fbf): reserved for the driver's own position only: the draggable location dot (20px, 3px white border), its accuracy circle (1px stroke, 8% fill) and the "Localização aproximada" banner. It follows the universal map convention and appears nowhere else.

### Named Rules
**The Gold Means Price Rule.** Gold on the map means a price that exists and is fresh (15 days or less). A station with no fresh price is a 14px stone dot, never a gold pill with a dash or a placeholder.

**The One Green Rule.** Buriti marks the best value: one pin on the map, the first row of the ranking, and savings figures. It is never decoration or a generic "success" accent for chrome.

**The Laterite Shell Rule.** Laterite is the shell and the action (header, primary buttons, focus, the driver's contour rings, chart lines). It is never used to fill a price.

## Typography

**Display Font:** Barlow (with system-ui, sans-serif)
**Body Font:** Barlow (with system-ui, sans-serif)
**Label/Mono Font:** Barlow with tabular figures (no separate mono)

**Character:** One road-sign grotesque in two weights. Hierarchy comes from size and the 400/700 contrast, never from a second family, italics or uppercase tracking.

Barlow is self-hosted as woff2, weights 400 and 700, latin and latin-ext subsets, `font-display: swap`. Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`.

### Hierarchy
- **Display** (700, 1.875rem, 1.2): page titles of Ranking, Favoritos and Painel ("Onde vale a pena abastecer").
- **Headline** (700, 1.25rem, 1.25): the station sheet title.
- **Title** (700, 1.125rem, 1.25): card and section titles, station names in ranking, favorites and the best-value card.
- **Figure Large** (700, 1.5rem, tabular): the current price on a favorite.
- **Figure** (700, 1.25rem, tabular): the real cost in a ranking row, the price input; price-table values use the same weight at 1.125rem.
- **Body** (400, 1rem, 1.5): explanatory copy, methodology lists, the dashboard summary sentence (at 1.125rem, relaxed leading).
- **Body Small** (400, 0.875rem, 1.43): proof lines (source and age), metadata, captions under section titles. The most used size in the system.
- **Action** (700, 1rem): button and tab text.
- **Label** (700, 0.875rem): chips, form labels, banners, compact buttons.
- **Caption** (700, 0.75rem): bottom navigation labels.
- **Marker** (700, 13px, line-height 1, tabular): prices inside map pills and clusters.
- **Micro** (700, 11px, tabular): ring km labels, cluster count badges; chart axis ticks use 11px at 400.
- **Wordmark** (700, 1.15rem, -0.01em): "Abastece Certo" beside the symbol; the only negative tracking in the system.

### Named Rules
**The Tabular Figure Rule.** Every price, distance, date, count and rank is set with `font-variant-numeric: tabular-nums` (the `num` utility). Numbers line up in columns and do not jitter when they change.

**The Two Weights Rule.** Barlow 400 and 700 are the only weights shipped. Emphasis inside a proof line is 700 in ink against 400 in ink-muted, not a size jump.

## Layout

Mobile-first, one column, with the map as a full-bleed layer on the map route.

- **Shell:** a 56px laterite top bar (logo left, desktop tabs right) and, below 768px, a 64px white bottom navigation with four equal cells (Mapa, Ranking, Favoritos, Painel; 22px icon over a 0.75rem label) that respects the safe-area inset. At 768px and up the bottom bar disappears and the same four items become top tabs (18px icon plus label, 3px gold underline when active). Order is identical on both.
- **Map route:** the map fills `main`. Overlays float with a 12px inset: search (48px, max 36rem on desktop) and a horizontally scrolling chip row (toggle chips, a 1px divider, fuel chips) at the top; at the bottom the status pill and a 48px round locate button, then the best-value card. On desktop the bottom stack is 420px wide, left-aligned. The station sheet is a bottom sheet capped at 78% height on mobile and a 400px right-hand panel inset 12px on desktop.
- **Content routes:** a centered column with 16px side padding and 24px top and bottom padding; 48rem max for Ranking and Favoritos, 64rem for Painel, which goes two-column at 1024px. Data tables switch to stacked rows below 640px.
- **Spacing rhythm:** a 4px base. 8px between sibling chips, list rows and buttons; 12px inside compact cards and between an icon and its text block; 16px inside roomy cards and between form groups; 20px and 24px between page sections.
- **Target sizes:** 48px for primary actions and search, 44px for secondary buttons, inputs and round icon buttons, 56px for the price input. 44px is the floor (PRODUCT.md). Chips, compact list buttons and Painel segments are currently built smaller (40px, 36px, 32px); that is drift below the floor, not a size to copy.

### Named Rules
**The Map Is Ground Rule.** Map tiles render through `grayscale(1) contrast(0.92) brightness(1.04)` on a stone-soft container. The map never competes with the prices on it.

## Elevation & Depth

Flat by default, with full borders doing the separating. In-flow cards, lists and tables sit on the ground with a 1px line border and no shadow. Shadows appear only on elements that float over the map or over other content, and all of them are tinted with ink (rgb 30 27 24), never black, never colored, never glowing.

### Shadow Vocabulary
- **Marker lift** (`box-shadow: 0 2px 4px rgb(30 27 24 / 0.25)`): price pills and cluster pills, so they read as objects on the grey map. The no-price dot has none.
- **Floating control** (`box-shadow: 0 4px 12px rgb(30 27 24 / 0.2)`): the round locate button over the map.
- **Chart tooltip** (`box-shadow: 0 4px 12px rgb(30 27 24 / 0.12)`): the price-history readout.
- **Floating card** (`box-shadow: 0 6px 18px rgb(30 27 24 / 0.16)`): the best-value card pinned over the map.
- **Popover** (`box-shadow: 0 8px 24px rgb(30 27 24 / 0.16)`): search results and the station filter dropdown.
- **Sheet** (`box-shadow: 0 -8px 24px rgb(30 27 24 / 0.18)`): the station bottom sheet, cast upward.
- **Location dot** (`box-shadow: 0 1px 4px rgb(0 0 0 / 0.4)`): the you-are-here dot only.

### Named Rules
**The Float-Only Shadow Rule.** If it scrolls with the page, it has a border and no shadow. If it floats over the map or another surface, it takes the matching shadow above.

## Shapes

Square-ish and solid. Every rectangle (buttons, chips, inputs, cards, panels, segmented controls, banners) uses the 10px card radius; the station sheet rounds only its top corners on mobile and all four on desktop. Full rounding is reserved for things that are objects or counts rather than containers: map pills, the no-price dot, cluster badges, ring labels, rank badges, round icon buttons (close, favorite, locate, pagination) and meter bars. Borders are full and visible: 2px on interactive resting controls (line at rest, ink on hover, ink or laterite when selected), 2px ink around every map marker, 1px line around cards. The focus ring is a 3px laterite outline, 2px offset, 6px radius.

The brand symbol is a laterite drop carrying two pale contour ellipses around a gold dot (the best price), the same contour language as the map rings. On the laterite bar it sits inside a ground-colored circular seal so it does not vanish into the bar.

### Named Rules
**The 10px Rule.** A container is 10px. A marker, badge or icon button is a full circle or pill. Nothing in between.

## Components

### Buttons
Solid and blunt, sized for a thumb.
- **Shape:** gently squared corners (10px).
- **Primary:** laterite fill, white bold text, 48px tall with 16px side padding, optional 17-18px leading icon (Navigation for Rota). Compact variant in lists: 14px padding, 0.875rem bold, at least 44px tall (currently built at 40px).
- **Hover / Focus:** fill shifts to laterite deep over 150ms; focus shows the 3px laterite ring. Disabled drops to 60% opacity.
- **Outline:** 2px ink border, ink text, no fill (Waze, Informar preço when a price exists, Mostrar todos).
- **Quiet:** 2px line border on surface, ink text, border turns ink on hover (Avaliar, Ver no mapa, Cancelar).
- **Report call to action:** gold fill with ink text, used only when a station has no recent price ("Sabe o preço? Informe").
- **Icon buttons:** 44px circles; close and remove are borderless with a stone-soft hover wash; favorite is a 48px circle with a 2px border (line at rest, laterite on laterite-soft when saved, star filled gold).

### Chips
- **Fuel picker:** a radiogroup of chips (44px minimum; currently built at 40px), 2px line border on surface, 0.875rem bold. Selected is an ink fill with white text. Scrolls horizontally on phones with the scrollbar hidden.
- **Toggle chip:** same shape; on state is laterite-soft fill, laterite border, laterite-deep text and a leading 16px check.
- **Segmented control (Painel):** chips inside a 2px-bordered surface track with 4px padding; selected segment is ink with white text, others get a stone-soft hover.

### Cards / Containers
- **Corner Style:** 10px.
- **Background:** surface white on the ground.
- **Shadow Strategy:** none in flow; the floating-card shadow only for the best-value card over the map (see Elevation & Depth).
- **Border:** 1px line; rank 1 in the ranking switches the border to buriti.
- **Internal Padding:** 12px for list items and compact cards, 16px for section cards, 20px for empty states.

### Inputs / Fields
- **Style:** surface fill, 2px line border, 10px radius; search is 48px with a leading 18px muted search icon; numeric fields are 44px; the price field is 56px with "R$" prefix and a 1.25rem bold tabular value.
- **Focus:** the border turns laterite (`focus-within` on composite fields); the caret is laterite.
- **Error / Disabled:** errors are 0.875rem bold danger text under the field; suspicious-value warnings are laterite-deep text.

### Navigation
- **Top bar:** laterite, 56px, white text. Desktop tabs are full-height, bold, white at 80% with full white on hover, active tab gets a 3px gold bottom border.
- **Bottom bar (mobile):** white with a 1px line top border, four equal cells, ink-muted icon and caption, active item laterite.

### Map Markers (signature)
The marker system is the core of the product.
- **Price pill:** gold fill, 2px ink border, ink 13px bold tabular price, 3px by 7px padding, fully round, marker-lift shadow, centered on the coordinate. Prices show two decimals unless the third is meaningful.
- **Best pill:** the same pill in buriti with white text. Exactly one on the map: the top of the real-cost ranking near the driver.
- **No-price dot:** a 14px stone-soft circle with a 2px stone border and no shadow, used for any station without a fresh price for the selected fuel.
- **Selected:** a 3px laterite outline at 2px offset around whichever marker is open.
- **Hover:** the pill scales to 1.08 over 160ms.
- **Cluster pill:** a gold pill (2px ink border) showing the lowest price in the group, led by a 20px laterite count badge with white 11px figures; padding 2px 8px 2px 2px. A cluster with no prices is a stone-soft pill holding only a stone count badge. Clustering stops at zoom 14, radius 40px.

### Contour Rings (signature)
Distance rings at 1, 2 and 5 km, always drawn, centered on the driver or, without a location, on the map center.
- **Located:** solid laterite strokes, 2px, 80% opacity.
- **Not located:** the same strokes dotted (`1 6` dash, round caps) at 55% opacity, so "distances from map center" looks provisional.
- **Labels:** a laterite pill with white 11px bold tabular text ("1 km") sitting on the top of each ring.
- **You-are-here:** a draggable 20px you-are-here-blue dot with a 3px white border over a blue accuracy circle.

### Best-Value Card (signature)
A floating white card pinned at the bottom of the map: station name (title), a tabular proof line (price in bold ink, "melhor custo" in bold buriti, distance "de você" or "do centro do mapa"), the savings sentence, a 48px laterite Rota button on the right and a laterite underlined link to the full ranking. Drops to 60% opacity while recalculating.

### Ranking Row
A bordered card with a 40px round rank badge (stone-soft; buriti with white for first), the station name, the real cost as the large figure on the right with the savings line under it (buriti when cheaper, laterite deep when pricier, muted when equal), then two tabular proof lines (pump price, distance, city; fill plus trip cost, source and date) and compact Rota and Ver no mapa buttons. Rows that change position slide to their new place (220ms).

### Proof Line
Every price is followed by its source and age in body-small ink-muted: "ANP, coleta de 25/11" or "motorista, há 2 h". Prices older than 15 days do not rank and do not appear as gold on the map; in the station price table they are marked "antigo".

### Data Visualization
- **Price history:** one series. A 2px laterite line with round joins; the min-to-max band as a laterite 10% fill; weeks with too few stations drawn as a `3 5` dashed segment with hollow points (white fill, laterite stroke); the last point solid laterite with a 2px white ring and a direct 12px bold tabular label. Y axis in R$ 0.10 steps (0.50 when the range exceeds R$ 1.20), at most about five X labels, 11px muted tabular ticks. A 1px ink crosshair follows the pointer or the arrow keys, with a surface tooltip. A "Ver em tabela" disclosure repeats every number.
- **Fuel range chart:** fuels on a shared reais axis; a 1px line track, the min-max range as a 10px laterite-25% bar, the mean as a 3px by 20px laterite tick; the numbers are written beside each row so nothing depends on hover.
- **Meters:** 10px fully rounded stone-soft track with a buriti fill and `role="meter"`, value and share written above.

### Motion
Short, functional and rare. One easing, `cubic-bezier(0.16, 1, 0.3, 1)`, for movement.
- Color and border changes on controls: 150ms.
- Marker hover scale: 1.08 over 160ms.
- Ranking rerank: rows slide to their new position over 220ms.
- Contour rings: fade in from 15% opacity over 420ms when the reference settles; the only ambient motion on the map.
- Map fly-to for search and selection: 0.6s.
- Loading: content dims to 60% opacity instead of spinners; the locate icon pulses while locating.
- `prefers-reduced-motion: reduce` collapses all transitions and animations to 0.01ms.

## Do's and Don'ts

### Do:
- **Do** fill every map price with gold (#e8a92a) and ink text inside a 2px ink border, and show stations without a fresh price as the 14px stone dot.
- **Do** give exactly one station the buriti best pill: the top of the real-cost ranking.
- **Do** set every price, distance, date and count with tabular figures.
- **Do** pair every price with its source and age ("ANP, coleta de 25/11", "motorista, há 2 h").
- **Do** use the 10px radius for every container and full rounding only for markers, badges and icon buttons.
- **Do** separate in-flow surfaces with full 1px line borders and keep shadows for elements floating over the map.
- **Do** draw distance as laterite contour rings at 1, 2 and 5 km, solid when the driver is located and dotted when measuring from the map center.
- **Do** keep primary actions at 48px and every other tap target at 44px or more.
- **Do** keep the OpenStreetMap and ANP credits visible on the map and on data pages.

### Don't:
- **Don't** use glass, backdrop blur, glows, neon or gradients; the world is solid earth under strong sun.
- **Don't** build the grey fintech dashboard with one green accent, or a dark neon gamer map.
- **Don't** use buriti for decoration or generic success chrome; it means savings and best value.
- **Don't** fill prices with laterite, or use you-are-here blue for anything but the driver's position.
- **Don't** add a second typeface, italics, uppercase tracking or weights other than 400 and 700.
- **Don't** show a price without its source and date, or let stale data look fresh.
- **Don't** tint the map tiles with color; they stay greyscale ground.
- **Don't** convey low confidence by fading text below AA contrast; use stone, dashed strokes or an explicit word ("antigo").
