import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import { PorticoMark } from "./marks";
import { NavLink } from "./nav-link";

export function AppHeader({ area, links, who }: { area: string; links: { href: string; label: string }[]; who: string }) {
  return (
    <header className="border-b border-line bg-paper">
      <div className="pt-container flex flex-wrap items-center gap-x-8 gap-y-2 py-3">
        <Link href="/" className="pt-wordmark"><PorticoMark /> Portico</Link>
        <span className="pt-eyebrow hidden sm:inline">{area}</span>
        <nav className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto" aria-label={area}>
          {links.map((l) => (
            <NavLink key={l.href} href={l.href} className="pt-btn pt-btn--quiet pt-btn--sm text-ink aria-[current=page]:bg-verdigris-soft aria-[current=page]:text-verdigris">
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden max-w-[24ch] truncate text-[14px] text-ink-muted md:inline">{who}</span>
          <form action={signOut}><button className="pt-btn pt-btn--secondary pt-btn--sm">Sign out</button></form>
        </div>
      </div>
    </header>
  );
}
