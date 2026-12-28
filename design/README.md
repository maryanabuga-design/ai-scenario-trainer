# Design reference

The screens of the Design canvas "Scenario Trainer" (2026-12 redesign), exported so the app can be built from them. This folder is the visual source of truth for the rebuild; `DESIGN.md` turns it into tokens and rules, and `docs/mvp-matrix-and-ia.md` lists the scope.

## What is here
- `index.html` — every screen, grouped by the rows of the canvas. Open it in a browser.
- `screens/*.html` — one static HTML file per screen, exactly as designed (inline styles, Inter). Student screens are 390px wide, instructor screens 1440px. Links between screens work, so the files can be clicked through.
- `screenshots/*.webp` — a picture of every screen at 1x, for quick comparison.
- `assets/` — the illustrations, badges and certificate images the screens use.
- `screens.json` — the groups and screens in canvas order: file, title, width and height.

## How to use it when building
1. Pick a group from `screens.json` (for example "4 · Learning: topic → lesson → quiz → result").
2. Open its screens and build them as React components with the tokens in `DESIGN.md`; never copy the inline styles or hex values into components.
3. Move illustrations you need from `assets/` into `public/`.
4. Compare the built screen with its screenshot at the same width.

The HTML files are a reference, not app code: they are not imported, built or tested. Text, numbers and names on them are demo data (the demo date is about 17 Dec).
