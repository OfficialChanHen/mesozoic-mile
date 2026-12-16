import type { Metadata } from "next";
import { CreatorIcon } from "@/components/CreatorIcon";
import { Page } from "@/components/Page";
import { creator } from "@/data/creator";

export const metadata: Metadata = { title: "About", description: "How the walk is measured, where the facts come from, and what is a guess." };

export default function About() {
  return (
    <Page reading>
      <h1>About the mile</h1>
      <h2>The scale</h2>
      <p>
        The age of dinosaurs, the Mesozoic Era, ran from 251.9 to 66 million years ago. Here that is one mile, so a single step covers about 88,000 years. At the same scale, the walk from the
        asteroid to today is another third of a mile, and our own species fits in the last nine feet.
      </p>
      <p>The last stop lies a few steps past the mile, in the Paleogene Period, because some dinosaurs outlived the asteroid: the birds.</p>
      <p>The ruler is true to scale. The stops are evenly spaced as you scroll, so some stretches of time pass faster than others.</p>
      <h2>What is a guess</h2>
      <p>
        Colors, skin and poses are educated guesses. Sizes in the landscape are evened out so small animals can be seen; dossiers show true size. The places are impressions.
      </p>
      <p>
        Animals at one stop shared a place and a time. Tracks suggest young Stegosaurus walked with adults. Three young Triceratops were found together, and a Velociraptor was found locked in a fight with a
        Protoceratops. The other families, herds, packs and nests are reasonable guesses.
      </p>
      <h2>The facts</h2>
      <p>
        Period dates come from the{" "}
        <a href="https://stratigraphy.org/chart/" target="_blank" rel="noopener noreferrer">
          International Chronostratigraphic Chart
        </a>
        . Each dossier links to its sources and says when it was checked. Where scientists disagree, it says so.
      </p>
      <p>
        The dots on the maps are rough. They come from{" "}
        <a href="https://paleobiodb.org/" target="_blank" rel="noopener noreferrer">
          the Paleobiology Database
        </a>
        , and show the main places each animal was found, not all of them. The coastlines are from{" "}
        <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">
          Natural Earth
        </a>
        , which is in the public domain.
      </p>
      <p>
        On a dossier, the map can also show where the plates were in the animal&apos;s time, to the nearest 5 million years. The positions come from the{" "}
        <a href="https://doi.org/10.5281/zenodo.4485738" target="_blank" rel="noopener noreferrer">
          plate model of Merdith and others (2021)
        </a>
        , used under{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
          CC BY 4.0
        </a>{" "}
        and redrawn as triangles. The coastlines are modern ones, so continents can be recognized. The real seas and shores were different, and the farther back, the less certain the positions.
      </p>
      <h2>The models</h2>
      <p>Every animal is built in code from a handful of measurements and drawn with three.js. Scrolling is smoothed with GSAP. No outside models, photos or artwork are used.</p>
      <h2>Who made it</h2>
      <p>{creator.name}. Corrections are welcome by email.</p>
      <div className="creator">
        <a href={`mailto:${creator.email}`} className="button">
          {creator.email}
        </a>
        {creator.links.map((link) => (
          <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="button" aria-label={`${link.label} (opens in new tab)`}>
            <CreatorIcon label={link.label} />
            {link.label}
          </a>
        ))}
      </div>
    </Page>
  );
}
