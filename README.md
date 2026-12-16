# Mesozoic Mile

The whole age of dinosaurs, laid out as a one-mile walk.

**[mesozoic-mile.vercel.app](https://mesozoic-mile.vercel.app)**

Scroll, swipe or use the arrows to walk from 251.9 million years ago to the asteroid. A ruler shows the date and how far you've come. 186 million years fit in the mile, so one step is about 88,000 years. Along the way are 13 stops, and each animal you meet has a dossier: where it lived, when, how big it was beside a person, its closest relatives and one fun fact.

It works with a keyboard, with reduced motion, and without 3D.

## Facts and guesses

Period dates come from the [International Chronostratigraphic Chart](https://stratigraphy.org/chart/). Every dossier links to its sources and says when it was checked. Found a mistake? Please open an issue.

Colors, skin and poses are educated guesses, and so are most of the families, herds and nests. Sizes in the landscape are evened out so small animals can be seen; dossiers show true size.

Every animal is built in code from a few measurements. There are no outside models, photos or artwork.

The site stores nothing on your device and has no cookies, ads or analytics.

## Run it

```
npm install
npm run dev
```

`npx playwright install chromium`, then `npm run check`, runs every test. `AGENTS.md` explains the code.

## License

[MIT](LICENSE) for this site's own code and models. [GSAP](https://gsap.com/standard-license) is used under its standard no-charge license. The National Park typeface is under the [SIL Open Font License](assets/fonts/OFL-NationalPark.txt).
