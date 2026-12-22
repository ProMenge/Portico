import type { Metadata, Viewport } from "next";
import { Figtree, Gloock } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";

const gloock = Gloock({ subsets: ["latin"], weight: "400", variable: "--font-gloock", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Portico — operations for small service firms (concept)", template: "%s · Portico (concept)" },
  description:
    "Concept project: an operations portal for law practices, agencies and consultancies. Intake with AI triage, client portal with two-step login, and Stripe billing. Fictional business, sample data, AI-generated images.",
  openGraph: { type: "website", siteName: "Portico (concept project)" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdeff7" },
    { media: "(prefers-color-scheme: dark)", color: "#2a1328" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = (await cookies()).get("theme")?.value;
  return (
    <html
      lang="en"
      data-theme={theme === "day" || theme === "night" ? theme : undefined}
      className={`${gloock.variable} ${figtree.variable}`}
    >
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 pt-btn pt-btn--secondary">
          Skip to content
        </a>
        <div className="pt-concept">Concept project · fictional business, sample data · images are AI-generated</div>
        {children}
      </body>
    </html>
  );
}
