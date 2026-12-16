import type { Metadata } from "next";
import { Suspense } from "react";
import { Browser, Collection } from "@/components/Collection";
import { Page } from "@/components/Page";
import { entries } from "@/lib/collection";

export const metadata: Metadata = {
  title: "Dinosaur dossiers",
  description: `${entries.length} dinosaurs and close kin, with a map of where they were found. Search by name, or filter by period, place, food and group.`,
};

export default function Dinosaurs() {
  return (
    <Page>
      <h1>Dinosaur dossiers</h1>
      <p className="lead">Oldest first. Dates are in millions of years ago.</p>
      {/* The whole list is in the page itself, so it also works without JavaScript. */}
      <Suspense fallback={<Browser entries={entries} />}>
        <Collection entries={entries} />
      </Suspense>
    </Page>
  );
}
