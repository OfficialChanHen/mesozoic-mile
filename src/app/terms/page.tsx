import type { Metadata } from "next";
import { Page } from "@/components/Page";

export const metadata: Metadata = { title: "Terms", description: "Terms of use and disclaimer." };

export default function Terms() {
  return (
    <Page reading>
      <h1>Terms</h1>
      <h2>Use</h2>
      <p>Mesozoic Mile is free and non-commercial. Use it to learn, teach or wander. It comes as is, with no promise that it is complete, correct or always online.</p>
      <h2>Disclaimer</h2>
      <p>
        Colors, skin and poses are educated guesses. Sizes in the landscape are evened out so small animals can be seen; dossiers show true size. Dates and measurements are published estimates and
        change as new fossils are found, so check the linked sources before relying on them.
      </p>
      <h2>Code and content</h2>
      <p>This site&apos;s own code and models are open source under the MIT License. GSAP is used under its standard license. The National Park typeface is used under the SIL Open Font License.</p>
      <p>Last updated December 16, 2026.</p>
    </Page>
  );
}
