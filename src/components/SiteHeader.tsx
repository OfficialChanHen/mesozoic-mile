import Link from "next/link";
import type { ReactNode } from "react";

export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="header">
      <Link href="/" className="wordmark">
        Mesozoic Mile
      </Link>
      <nav aria-label="Main">
        {children}
        <Link href="/dinosaurs">Dossiers</Link>
      </nav>
    </header>
  );
}
