import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/Page";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Page reading>
      <h1>No trail here</h1>
      <p className="lead">This page went extinct, or never existed.</p>
      <div className="actions">
        <Link href="/" className="button">
          Walk the mile
        </Link>
        <Link href="/dinosaurs" className="button">
          See the dossiers
        </Link>
      </div>
    </Page>
  );
}
