import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Page } from "@/components/Page";
import { CHECKED, dossiers, findDossier } from "@/data/dossiers";
import { periods } from "@/data/periods";
import { stops } from "@/data/stops";
import { describeLength, describeRange } from "@/lib/describe";
import { formatMa, milesWalked, periodAt } from "@/lib/walk";

export const dynamicParams = false;
export const generateStaticParams = () => dossiers.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/dinosaurs/[slug]">): Promise<Metadata> {
  const dossier = findDossier((await params).slug);
  if (!dossier) return {};
  return { title: dossier.name, description: `${dossier.name} lived ${describeRange(dossier.from, dossier.to)}. ${dossier.fact}` };
}

/** Height of the person in the size picture. */
const PERSON = 1.8;

/** Side views are cropped tight, so their width is the animal's length. Importing them gives their real proportions. */
const sideView = async (name: string): Promise<StaticImageData> => (await import(`../../../../public/side/${name}.webp`)).default;

export default async function DossierPage({ params }: PageProps<"/dinosaurs/[slug]">) {
  const dossier = findDossier((await params).slug);
  if (!dossier) notFound();

  const period = periodAt(dossier.from);
  const stop = stops.find((s) => s.animals.includes(dossier.slug))!;
  const longest = dossier.length[1];
  const [personView, animalView] = await Promise.all([sideView("person"), sideView(dossier.slug)]);
  const person = (PERSON * personView.width) / personView.height;
  // A wide enough stage that a small animal doesn't make the person fill the screen.
  const total = Math.max(longest + person, 3.4);
  const facts = [
    ["Length", describeLength(dossier.length)],
    ["Weight", dossier.weight],
    ["Food", dossier.diet],
    ["Fossils", dossier.found],
    ["Home", dossier.home],
    ["Group", dossier.group],
  ];

  return (
    <Page>
      <article className={`dossier plate-${period.name.toLowerCase()}`}>
        <div className="dossier-plate">
          <Image src={`/plates/${dossier.slug}.webp`} alt={`Model of ${dossier.name}`} width={1200} height={800} priority />
        </div>
        <div className="dossier-intro">
          <h1>{dossier.name}</h1>
          <p>
            {dossier.say}. {dossier.meaning}.
          </p>
          {!dossier.dinosaur && <p className="badge">Not a dinosaur</p>}
          <p className="fact">{dossier.fact}</p>
          <div className="actions">
            <Link href={`/#${stop.id}`} className="button">
              See it on the walk
            </Link>
          </div>
        </div>
        <section>
          <h2>When it lived</h2>
          <p>{sentence(describeRange(dossier.from, dossier.to))}</p>
          <div className="range" aria-hidden="true">
            <div className="range-bands">
              {periods.map((p) => (
                <span key={p.name} className={`band ${p.name.toLowerCase()}`} style={{ "--span": p.from - p.to } as CSSProperties}>
                  {p.name}
                </span>
              ))}
            </div>
            <span className="range-mark" style={{ "--from": milesWalked(dossier.from), "--to": milesWalked(dossier.to) } as CSSProperties} />
            <div className="range-ends">
              <span>{formatMa(periods[0].from)} million years ago</span>
              <span>{formatMa(periods.at(-1)!.to)}</span>
            </div>
          </div>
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
            {dossier.relatives.map((relative) => {
              const known = findDossier(relative.name.toLowerCase());
              return (
                <li key={relative.name}>
                  {known ? <Link href={`/dinosaurs/${known.slug}`}>{relative.name}</Link> : <strong>{relative.name}</strong>}, {relative.note}
                </li>
              );
            })}
          </ul>
          <div className="sources">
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
          </div>
        </section>
      </article>
    </Page>
  );
}

const sentence = (text: string) => `${text[0].toUpperCase()}${text.slice(1)}.`;
