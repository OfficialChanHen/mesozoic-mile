import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { FoundMap } from "@/components/FoundMap";
import { Page } from "@/components/Page";
import { SeeOnWalk } from "@/components/WalkLinks";
import { ancientSites } from "@/data/ancient";
import { CHECKED, dossiers, findDossier } from "@/data/dossiers";
import { MILE_END, PALEOGENE, periods } from "@/data/periods";
import { site } from "@/data/site";
import { stops } from "@/data/stops";
import { aliveWith, relativesOf } from "@/lib/collection";
import { describeLength, describeRange, shortRange } from "@/lib/describe";
import { formatMa, periodAt } from "@/lib/walk";

export const dynamicParams = false;
export const generateStaticParams = () => dossiers.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/dinosaurs/[slug]">): Promise<Metadata> {
  const dossier = findDossier((await params).slug);
  if (!dossier) return {};
  const { name, slug } = dossier;
  const description = `${name} lived ${describeRange(dossier.from, dossier.to)}. ${dossier.fact}`;
  return {
    title: name,
    description,
    // This replaces the whole site's entry, so it repeats the site's name.
    openGraph: { siteName: site.name, type: "article", title: name, description, images: [{ url: `/share/${slug}.jpg`, width: 1200, height: 630, alt: `Model of ${name}, with its name and dates` }] },
  };
}

/** Height of the person in the size picture. */
const PERSON = 1.8;

/** Side views are cropped tight, so their width is the animal's length. Importing them gives their real proportions. */
const sideView = async (name: string): Promise<StaticImageData> => (await import(`../../../../public/side/${name}.webp`)).default;

export default async function DossierPage({ params }: PageProps<"/dinosaurs/[slug]">) {
  const dossier = findDossier((await params).slug);
  if (!dossier) notFound();

  const period = periodAt(dossier.from);
  const stop = stops.find((s) => s.animals.includes(dossier.slug));
  /** Animals that aren't on the walk lead to the stop nearest their time. */
  const nearest = stops.reduce((best, s) => (Math.abs(s.ma - dossier.from) < Math.abs(best.ma - dossier.from) ? s : best));
  const neighbors = aliveWith(dossier);
  const timeline = period === PALEOGENE ? [...periods, PALEOGENE] : periods;
  const [start, end] = [periods[0].from, timeline.at(-1)!.to];
  const along = (ma: number) => (start - ma) / (start - end);
  const longest = dossier.length[1];
  const [personView, animalView] = await Promise.all([sideView("person"), sideView(dossier.slug)]);
  const person = (PERSON * personView.width) / personView.height;
  // A wide enough stage that a small animal doesn't make the person fill the screen.
  const total = Math.max(longest + person, 3.4);
  const facts = [
    ["Length", describeLength(dossier.length)],
    ["Weight", dossier.weight],
    ["Food", dossier.diet],
    ["Group", dossier.group],
  ];

  return (
    <Page>
      <article className={`dossier plate-${period.name.toLowerCase()}`}>
        <div className="dossier-plate">
          <Image src={`/plates/${dossier.slug}.webp`} alt={`Model of ${dossier.name}`} width={1200} height={800} priority />
          <p className={`lived band ${period.name.toLowerCase()}`}>
            <strong>{period.name}</strong> {describeRange(dossier.from, dossier.to)}
          </p>
        </div>
        <div className="dossier-intro">
          <h1>{dossier.name}</h1>
          <p>{dossier.say}</p>
          <p>{dossier.meaning}</p>
          {!dossier.dinosaur && <p className="badge">Not a dinosaur</p>}
          <p className="fact">{dossier.fact}</p>
          <SeeOnWalk stop={(stop ?? nearest).id} label={stop ? "See it on the walk" : "See its time on the walk"} />
        </div>
        <section>
          <h2>When it lived</h2>
          <div className="range" role="img" aria-label={`In the ${period.name}, ${describeRange(dossier.from, dossier.to)}`}>
            <div className="range-when" style={{ "--from": along(dossier.from), "--to": along(dossier.to) } as CSSProperties}>
              <strong className="range-dates">{shortRange(dossier.from, dossier.to)}</strong>
              <span className="range-pointer" />
              <span className="range-pointer" />
            </div>
            <div className="range-bands">
              {timeline.map((p) => (
                <span key={p.name} className={`band ${p.name.toLowerCase()}`} data-other={p !== period || undefined} style={{ "--span": p.from - p.to } as CSSProperties}>
                  {p === PALEOGENE ? "" : p.name}
                </span>
              ))}
            </div>
            {periods.map((p) => p.from).concat(MILE_END).map((ma) => (
              <span key={ma} className="range-line" style={{ "--at": along(ma) } as CSSProperties}>
                <span>{formatMa(ma)}</span>
              </span>
            ))}
            <p>million years ago</p>
          </div>
          {dossier.dateNote && <p className="aside">{dossier.dateNote}</p>}
        </section>
        <section>
          <h2>Where it was found</h2>
          <FoundMap period={period.name} sites={dossier.sites} then={ancientSites[dossier.slug]} />
          <p>{dossier.found}.</p>
          <p className="aside">Home: {dossier.home[0].toLowerCase() + dossier.home.slice(1)}.</p>
        </section>
        <section>
          <h2>Beside a person</h2>
          <div className="scale">
            <Image src={personView} alt="A person, 1.8 meters tall" style={{ "--share": person / total } as CSSProperties} />
            <Image src={animalView} alt={`${dossier.name}, side on`} style={{ "--share": longest / total } as CSSProperties} />
          </div>
          <p>{longest < 1 ? `${dossier.name} at its largest, ${Math.round(longest * 100)} cm.` : `${dossier.name} at its largest, ${formatMa(longest)} m.`}</p>
        </section>
        <section>
          <h2>At a glance</h2>
          <dl className="facts">
            {facts.map(([term, detail]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h2>Closest relatives</h2>
          <ul className="relatives">
            {relativesOf(dossier).map((relative) => {
              const known = findDossier(relative.name.toLowerCase());
              return (
                <li key={relative.name}>
                  {known ? <Link href={`/dinosaurs/${known.slug}`}>{relative.name}</Link> : <strong>{relative.name}</strong>}, {relative.note}
                </li>
              );
            })}
          </ul>
        </section>
        <section className="company">
          <h2>Alive at the same time</h2>
          {neighbors.length === 0 && <p>Nobody else in this collection.</p>}
          {([["In the same part of the world", true], ["Elsewhere", false]] as const).map(([title, near]) => {
            const group = neighbors.filter((other) => other.near === near);
            if (!group.length) return null;
            return (
              <div key={title}>
                <h3>{title}</h3>
                <ul className={`plate-${period.name.toLowerCase()}`}>
                  {group.map((other) => (
                    <li key={other.slug}>
                      <Link href={`/dinosaurs/${other.slug}`}>
                        <Image src={`/plates/${other.slug}.webp`} alt="" width={1200} height={800} />
                        <BreakableName name={other.name} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>
        <section className="sources">
          <h2>Sources</h2>
          <ul>
            {dossier.sources.map((source) => (
              <li key={source.href}>
                <a href={source.href} target="_blank" rel="noopener noreferrer">
                  {source.label} (opens in new tab)
                </a>
              </li>
            ))}
          </ul>
          <p>Checked {CHECKED}. Colors and skin are educated guesses.</p>
        </section>
      </article>
    </Page>
  );
}

/** Long names may break, but only before "saurus". */
function BreakableName({ name }: { name: string }) {
  const [start, end] = name.split(/(?=saurus$)/);
  return (
    <>
      {start}
      <wbr />
      {end}
    </>
  );
}
