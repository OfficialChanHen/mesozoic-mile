import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Page } from "@/components/Page";
import { dossiers } from "@/data/dossiers";
import { periods } from "@/data/periods";
import { describeRange } from "@/lib/describe";
import { periodAt } from "@/lib/walk";

export const metadata: Metadata = {
  title: "Dinosaur dossiers",
  description: "Every animal on the walk: where it lived, when, how big it was, its closest relatives and one fun fact.",
};

export default function Dinosaurs() {
  return (
    <Page>
      <h1>Dinosaur dossiers</h1>
      <p className="lead">Every animal on the walk, oldest first. Dates are in millions of years ago.</p>
      {periods.map((period) => (
        <section key={period.name} className={`collection plate-${period.name.toLowerCase()}`}>
          <h2 className={`band ${period.name.toLowerCase()}`}>{period.name}</h2>
          <ul>
            {dossiers
              .filter((dossier) => periodAt(dossier.from) === period)
              .map((dossier) => (
                <li key={dossier.slug}>
                  <Link href={`/dinosaurs/${dossier.slug}`}>
                    <Image src={`/plates/${dossier.slug}.webp`} alt="" width={1200} height={800} />
                    <strong>{dossier.name}</strong>
                    <span>{describeRange(dossier.from, dossier.to).replace(" million years ago", "")}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </Page>
  );
}
