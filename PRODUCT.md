# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

Web app (Nuxt 4 / Vue 3, mobile-first, used on phones and desktops) and a native Android app (Flutter). Both consume the same NestJS API.

## Users

Primary: motorcycle couriers (motoboys), app drivers (Uber, 99, iFood) and delivery workers in Cuiabá and Várzea Grande (MT), who work with their own vehicle. Fuel is their biggest daily cost. They check prices between rides or deliveries, often outdoors, on a phone, in a hurry, sometimes one-handed or on the move.

Secondary: the student team and professor evaluating the project (UFMT course, 2026/2), who also use the analytics area to understand the data.

## Product Purpose

Find the cheapest fuel near you and know whether the detour to that station pays off. Success: a driver opens the app and in a few seconds knows where to fill up, with a price they can trust and its date.

## Positioning

Official ANP price survey and ANP station registry joined by CNPJ, plus prices reported by drivers themselves, in one map focused on Cuiabá/VG, with the age and source of every price shown. Competitors (Waze, state app Menor Preço) either depend on stale crowd data or require login and show no source.

## Operating Context

- Used outdoors under strong sunlight (Cuiabá), on phones, between deliveries; also on desktop for the analytics area.
- Prices: ANP weekly survey (CSV "últimas 4 semanas", ~36 stations/week in Cuiabá/VG), imported daily; driver reports (no login, rate limited).
- Stations: OpenStreetMap (names) + ANP reseller API (CNPJ, coordinates, brand). ~237 stations.
- Ratings: drivers, 1 to 5 stars. ANP quality program (PMQC) does not cover MT.

## Capabilities and Constraints

- Real data only. Never invent prices, stations, statistics or history. Missing or stale data is shown as such.
- Price history exists only from what was imported (ANP weekly samples, driver reports); [inferred] older ANP monthly files can extend history with real data.
- No user accounts: favorites live on the device.
- Credits must stay visible: OpenStreetMap, ANP.
- College project: code must stay simple enough for the team to explain.

## Brand Commitments

- Name: Abastece Certo.
- [inferred] The existing presentation deck (apresentacao/) uses deep teal-ink, warm off-white and fuel amber; the redesign may replace the look but the name stays.

## Evidence on Hand

- Real data in the local database (ANP prices, stations, driver reports, ratings).
- No testimonials, users, partners or press. None may be fabricated.

## Product Principles

1. The cheapest trustworthy price, in seconds: the answer comes before the interface.
2. Every price shows its source and age; stale is visibly stale.
3. Distance matters as much as price: show whether the detour pays off.
4. Big targets, high contrast, readable in sunlight, usable with one hand.
5. Simple enough to explain in a class presentation.

## Accessibility & Inclusion

WCAG AA contrast; touch targets at least 44 px; outdoor readability (high contrast, no low-contrast grays on colour).
