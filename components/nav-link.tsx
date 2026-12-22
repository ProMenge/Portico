"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children, className, siblings = [] }: { href: string; children: React.ReactNode; className?: string; siblings?: string[] }) {
  const path = usePathname();
  const covers = (h: string) => (h === "/" ? path === "/" : path === h || path.startsWith(`${h}/`));
  // In a section with nested links (/admin, /admin/journal) only the closest one is current.
  const active = covers(href) && !siblings.some((s) => s.length > href.length && covers(s));
  return (
    <Link href={href} className={className} aria-current={active ? "page" : undefined}>
      {children}
    </Link>
  );
}
