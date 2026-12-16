import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

/** The frame around every page except the walk. */
export function Page({ children, reading = false }: { children: ReactNode; reading?: boolean }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className={reading ? "page reading" : "page"}>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
