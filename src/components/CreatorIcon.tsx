import { BsGithub, BsLinkedin } from "react-icons/bs";

const logos = { LinkedIn: BsLinkedin, GitHub: BsGithub };

/** Official logos for profile links, and a globe for any other site. */
export function CreatorIcon({ label }: { label: string }) {
  const Logo = logos[label as keyof typeof logos];
  if (Logo) return <Logo aria-hidden="true" size={24} />;
  return (
    <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12 H21 M12 3 C7 8 7 16 12 21 C17 16 17 8 12 3" />
    </svg>
  );
}
