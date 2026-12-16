# Plan

Mesozoic Mile: the age of dinosaurs as a one-mile walk, plus a collection of dinosaur dossiers. Static Next.js site, no backend, nothing stored.

## Milestones

- [x] **Tier 1:** the walk (13 stops, ruler, continuous 3D landscape), 12 dossiers, info pages, live on Vercel
- [ ] **Tier 2:** about 60 dossiers, search and filters, linked relatives, "alive at the same time"
- [ ] **Tier 3:** the impact as the signature moment, more life in the landscape, share images per dossier
- [ ] **Tier 4:** full pre-launch audit

Stop for the owner's review after each tier.

## How it works

- `src/data/stops.ts` and `src/data/dossiers.ts` hold all content. `src/data/periods.ts` holds the period dates.
- `src/lib/walk.ts` turns scroll progress into a stop, a date and a distance. Progress is measured in stops (2.5 is halfway from stop 2 to stop 3).
- The page is 13 screens tall with a sticky stage. Each screen has a snap point with the stop's id, so `/#spinosaurus` links straight to it. Nothing listens to wheel or touch.
- `src/scene` is the 3D world. It knows only about progress. `creature.ts` builds every animal from the measurements in `species.ts`.
- `npm run plates` renders the same models to `public/plates/*.webp` for the dossiers. Run it after changing a model.

## Decisions

- **Scale:** the Mesozoic is one mile, so a 2.5 ft step is about 88,000 years.
- **Ruler true to scale, stops evenly spaced in scroll.** Stops 1 million years apart would otherwise be unreachable, and the 40-million-year gaps empty. The ruler shows the real distance covered.
- **Scene sizes are evened out** (display length grows with the square root of real length). At true scale Archaeopteryx is a speck beside Brachiosaurus. Dossiers show true size.
- **60 dossiers, not 100.** Pictures are the limit, not pages. One parametric builder covers about 60 genera before animals start to look alike, and each fact needs checking by hand.
- **Plain CSS, three.js used directly.** Few screens and one scene don't need more.
- **Each stop's animals disappear 0.9 stops away,** and plants are batched per stop. The first keeps species that never met apart on wide screens. The second keeps the scene under 80,000 triangles and 40 draw calls.
- **The world is built in slices with blended colors cached,** because building it in one go froze slow phones. Lighthouse on a machine with no graphics card still reports about 1.7 s of blocking time on the walk. Check on a real phone in tier 4.
- **Follow the system's light or dark setting,** with no switch.

## Facts to watch

- Period boundaries: ICS chart. The Jurassic/Cretaceous boundary is 143.1 Ma in the 2024 and later charts (older sources say 145).
- Euparkeria is a close relative of the dinosaurs' ancestors, not an ancestor. Dated to about 247 Ma, tentatively.
- Brachiosaurus and Stegosaurus shared the Morrison Formation. Archaeopteryx is from Germany, so it has its own stop.
- Euparkeria has no reliable published weight, so its dossier says so. Archaeopteryx's weight (0.5 to 1 kg) comes from secondary sources.
