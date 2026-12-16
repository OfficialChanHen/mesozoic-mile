import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { creator } from "@/data/creator";

export const metadata: Metadata = { title: "Privacy", description: "This site stores nothing and tracks nobody." };

export default function Privacy() {
  return (
    <Page reading>
      <h1>Privacy</h1>
      <p className="lead">This site stores nothing on your device and has no accounts, cookies, ads or analytics.</p>
      <h2>What the host sees</h2>
      <p>
        The site runs on Vercel. Like any web host, it receives your IP address and browser details when you load a page, and may keep them in short-lived logs to run and protect the service. See{" "}
        <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">
          Vercel&apos;s privacy policy
        </a>
        .
      </p>
      <h2>Other sites</h2>
      <p>Fonts, pictures and 3D models load from this site only. Source links open other sites, which have their own policies.</p>
      <h2>Email</h2>
      <p>
        My address, {creator.email}, is public on this site. If you write, I use your message only to reply.
      </p>
      <p>Last updated December 16, 2026.</p>
    </Page>
  );
}
