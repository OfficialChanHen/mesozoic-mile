import Link from "next/link";
import { CreatorIcon } from "@/components/CreatorIcon";
import { creator } from "@/data/creator";

const links = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="footer-credit">
        <span>Made by {creator.name}</span>
        <a href={`mailto:${creator.email}`}>{creator.email}</a>
        <span className="footer-icons">
          {creator.links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${link.label} (opens in new tab)`} title={link.label}>
              <CreatorIcon label={link.label} />
            </a>
          ))}
        </span>
      </div>
      <nav aria-label="Footer">
        {links.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
