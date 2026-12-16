import type { MetadataRoute } from "next";
import { dossiers } from "@/data/dossiers";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/dinosaurs", ...dossiers.map((d) => `/dinosaurs/${d.slug}`), "/about", "/privacy", "/terms"].map((path) => ({ url: site.url + path }));
}
