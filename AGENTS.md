# Mesozoic Mile: guide for agents

A static, scroll-driven timeline of the dinosaurs with a 3D landscape, plus a page for each animal. Read `PLAN.md` first: it records every decision and why.

## Two rules that come first
1. **Test first.** Start every feature, fix or behavior change with a failing test and see it fail for the right reason. How the 3D looks is checked by eye with `npm run look`.
2. **Mobile first.** Design, build and test at 390 by 664px first, then check 320, 768 and 1280px, and a phone on its side.

## Commands
- `npm test`: unit tests (Vitest), in `src` beside the code
- `npm run test:e2e`: browser tests (Playwright), in `e2e`. Builds and starts the site on port 3124
- `npm run check`: everything. Run it before every commit
- `npm run plates`: re-renders the pictures in `public` from the 3D models. Run it after changing anything in `src/scene`
- `npm run plates -- share/`: only the share images. Run it after adding a dossier or changing its name or dates
- `npm run plates -- plates/iguanodon stills/`: the same, for only the names that start that way
- `npm run map`: redraws today's map (`public/map.svg`), the maps of the past (`public/then`) and the moved fossil sites (`src/data/ancient-sites.json`). Needs the internet. Run it after changing `src/lib/map.ts`, or an animal's dates or sites
- `npm run look -- phone dark`: with the site running on port 3124, saves a picture of every stop and page to `test-results/look`. Sizes: small, phone, tablet, desktop, sideways

## Where things are
- `src/data`: stops, dossiers (one file per period in `dossiers/`), period dates. All content lives here
- `src/lib`: pure logic for dates, distance and wording
- `src/scene`: the 3D world. `species.ts` holds the measurements of animals on the walk and `gallery.ts` those of the rest, `creature.ts` builds them, `biomes.ts` sets the land and sky at each stop, `cast.ts` says who is at each stop, how old they are and what they do, `rig.ts` moves them, `impact.ts` times the last day, `air.ts` places leaves, ash and sand, `world.ts` draws it
- `src/lib/motion.ts`: the only file that uses GSAP. Loaded late, and the walk works without it
- `src/components/Walk.tsx`: ties scrolling to the ruler, captions and scene

## Adding an animal
For one with only a dossier, do steps 1 and 2, with its measurements in `gallery.ts`, then render its pictures and run `npm run map`.
1. Add its dossier with real sources. If scientists disagree, say so.
2. Add its measurements to `species.ts`, in tenths of its length, facing +x and standing on y = 0.
3. Add it to its stop in `cast.ts` and to that stop's list in `stops.ts`. `cast.test.ts` checks that nobody overlaps, walks into deep water or walks backwards.
4. Run `npm run plates` and look at the result beside a published skeleton.

## Limits that must hold
- Never take over the wheel or up and down touches. Scrolling belongs to the visitor: the walk only eases onto a stop that's already close, after a pause. Only sideways swipes are handled in code, in `Walk.tsx`.
- Text never depends on the 3D. Only `world.ts` and the files it imports may import three.js, and the page loads it late.
- Period colors mean periods and nothing else, and the period is always named beside them.
- The walk must not import `dossiers.ts` or `gallery.ts`: visitors would download every dossier and model. Client code takes what it needs as props.
- No copied text, pictures or models, and nothing from games or films.
- Birds are dinosaurs, so never write that all dinosaurs died out. Euparkeria is neither a dinosaur nor a proven ancestor.
- Animals shown together must have lived in the same place at the same time.
- No backend, storage, trackers or cookies. If that changes, update the privacy page in the same commit.
