import Link from "next/link";
import { PorticoMark } from "./marks";
import { buttonClass } from "./ui";
import { NavLink } from "./nav-link";

const LINKS = [
  { href: "/services", label: "Services" },
  { href: "/journal", label: "Journal" },
  { href: "/portal", label: "Client login" },
];

export function SiteNav() {
  return (
    <nav className="pt-nav relative" aria-label="Main">
      <Link className="pt-wordmark" href="/">
        <PorticoMark /> Portico
      </Link>
      <div className="pt-nav__links">
        {LINKS.map((l) => (
          <NavLink key={l.href} href={l.href}>{l.label}</NavLink>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <Link className={`${buttonClass("primary", "sm")} pt-nav__cta hidden sm:inline-flex`} href="/request">
          Start a request
        </Link>
        {/* No-JS mobile menu */}
        <details className="md:hidden">
          <summary className={`${buttonClass("secondary", "sm")} list-none [&::-webkit-details-marker]:hidden`}>Menu</summary>
          <div className="pt-sheet">
            {[{ href: "/", label: "Home" }, ...LINKS, { href: "/request", label: "Start a request" }].map((l) => (
              <NavLink key={l.href} href={l.href}>{l.label}</NavLink>
            ))}
          </div>
        </details>
      </div>
    </nav>
  );
}
