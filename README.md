# Mesozoic Mile

The whole age of dinosaurs, laid out as a one-mile walk.

**[mesozoic-mile.vercel.app](https://mesozoic-mile.vercel.app)**

Scroll, swipe or use the arrows to walk from 251.9 million years ago to the asteroid. A ruler shows the date and how far you've come. 186 million years fit in the mile, so one step is about 88,000 years. Along the way are 14 stops, the last one a few steps past the end, with the birds that survived.

There are 62 dossiers: a map of where each animal was found, with a switch to where the continents were in its time, when it lived, how big it was beside a person, its closest relatives, who else was alive and one fun fact. Search them by name, or filter by period, place, food and group. Purple is Triassic, blue is Jurassic, green is Cretaceous and orange is the Paleogene that followed.

It works with a keyboard, with reduced motion, and without 3D.

## Facts and guesses

Period dates come from the [International Chronostratigraphic Chart](https://stratigraphy.org/chart/). Every dossier links to its sources and says when it was checked. Found a mistake? Please open an issue.

Colors, skin and poses are educated guesses, and so are most of the families, herds and nests. Sizes in the landscape are evened out so small animals can be seen; dossiers show true size.

Every animal is built in code from a few measurements. There are no outside models, photos or artwork. Fossil sites come from the [Paleobiology Database](https://paleobiodb.org/) and coastlines from [Natural Earth](https://www.naturalearthdata.com/). Past plate positions come from the [plate model of Merdith and others (2021)](https://doi.org/10.5281/zenodo.4485738), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), redrawn as triangles.

The site stores nothing on your device and has no cookies, ads or analytics.

## Run it

```
npm install
npm run dev
```

`npx playwright install chromium`, then `npm run check`, runs every test. `AGENTS.md` explains the code.

## License

[MIT](LICENSE) for this site's own code and models. [GSAP](https://gsap.com/standard-license) is used under its standard no-charge license. The National Park typeface is under the [SIL Open Font License](assets/fonts/OFL-NationalPark.txt).
