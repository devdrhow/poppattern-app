# poppattern

People. Data. A Bigger Picture.

poppattern is free community information about U.S. places for Black communities and people relocating. It is information only, never a recommendation of where to live, and it has no realtor or lender partners. Every feature is free: no paywall, no ads, and no account required.

This repository is one Expo Router + TypeScript codebase for:

- iPhone (Expo Go or a later App Store build)
- Android (Expo Go or a later Google Play build)
- the public website (`react-native-web`)

## Public website

The website is published with GitHub Pages at https://devdrhow.github.io/poppattern-app/. Pages source is GitHub Actions.

Pushes to `main` run `.github/workflows/pages.yml`, which exports the web build with `npx expo export --platform web` and deploys `dist`. `app.json` sets `experiments.baseUrl` to `/poppattern-app` so assets and Expo Router links load under that GitHub Pages path. `baseUrl` applies to the production export; local `expo start --web` still serves from `/`.

## Run locally

```bash
npm install
npx expo start
```

Then open the project in Expo Go, or press `w` for the website.

The first open of a session shows the dotted-P splash (`assets/splash/poppattern-splash.gif`). Tap or press Escape to skip it. Reduced motion shows the final frame briefly. While the app is loading, the branded `PLoader` fills the 22-dot P in Cobalt and Amber.

Optional first-open questions ask what stage you are in and where home is now. Answers stay on the device, tailor the first figures, and can pre-fill Here vs. Home. Each city snapshot opens with three template sentences built only from figures that pass the reliability rule. Save keeps a local shortlist, and Share makes a branded city card.

```bash
npm run check-data
npm run build
```

## Structure

- `src/app/` — Expo Router screens. `/` is the website landing page. Native apps skip it and open Explore.
- `src/app/(tabs)/` — Explore, Here vs. Home, 3D Map & Jobs, Street AR, Help
- `src/data/app-data.json` — the only metrics source (88 Census places)
- `src/data/cities.ts` — derived city records and real purchasing power
- `src/data/map-geometry.ts` — contiguous U.S. SVG outlines and Gazetteer pin positions
- `src/components/` — logo, map, walkthrough, shared UI
- `assets/brand/logo.svg` — 22-dot P logo
- `assets/ar/` — approved Phase 3 Street AR concept screens

## Data sources

Core figures come from `src/data/app-data.json`:

- U.S. Census Bureau, American Community Survey 5-year estimates, 2020–2024, for Census places (summary level 160)
- Bureau of Economic Analysis, Regional Price Parities by metro area, MARPP 2024 (U.S. = 100)
- U.S. Census Bureau Gazetteer place points, used only to place the 88 map pins

Real purchasing power (NPP) is:

```text
round(medianIncomeBlack × 100 ÷ rpp.allItems)
```

Sanity checks bundled in `scripts/check-data.mjs`:

- Atlanta, GA: 46.0% Black share, $51,197 median income, NPP $51,167
- Charlotte, NC vs Chicago, IL: NPP $60,714 vs $44,253

Phase 2 layers (momentum, business, hidden costs, HMDA, policing, public investment, and LEHD/LODES job clusters) are opt-in previews. Their source data is not loaded, so the app shows no figures for them.

Street AR in this first version is a labeled concept preview. Real ARKit / ARCore is not included. Camera and location are explained on a pre-permission card and are not turned on.

## Store builds

`app.json` and `eas.json` are ready for later App Store and Google Play submission (`com.poppattern.app`). Nothing has been submitted. See `STORE_SUBMISSION.md`.
