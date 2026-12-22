import Link from "next/link";
import { PorticoMark } from "@/components/marks";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100dvh-28px)] md:grid-cols-[1fr_minmax(0,560px)]">
      <aside className="relative hidden overflow-hidden border-r border-line bg-paper md:block" aria-hidden="true">
        <div className="absolute inset-x-12 bottom-0 top-1/3 grid grid-flow-col auto-cols-fr items-end gap-3">
          <div className="pt-arch" style={{ aspectRatio: "auto", height: "55%" }} />
          <div className="pt-arch pt-arch--orange" style={{ aspectRatio: "auto", height: "85%" }} />
          <div className="pt-arch pt-arch--pink" style={{ aspectRatio: "auto", height: "70%" }} />
          <div className="pt-arch pt-arch--outline" style={{ aspectRatio: "auto", height: "100%" }} />
        </div>
        <p className="pt-margin__text absolute left-12 top-16 max-w-[28ch] text-[22px] leading-8">
          Each client sees only their own work. The database makes sure of it.
        </p>
      </aside>
      <main id="main" className="flex flex-col px-4 py-8 sm:px-10">
        <Link href="/" className="pt-wordmark self-start"><PorticoMark /> Portico</Link>
        <div className="my-auto w-full max-w-[400px] self-center py-12">{children}</div>
      </main>
    </div>
  );
}
