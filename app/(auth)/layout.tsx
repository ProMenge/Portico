import Link from "next/link";
import { PorticoMark } from "@/components/marks";
import { Photo } from "@/components/photo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pt-split min-h-[calc(100dvh-34px)]">
      <aside className="pt-split__side hidden min-[960px]:block">
        <Photo id="journal-security" alt="" sizes="(min-width: 960px) 80vw, 1px" position="58% 50%" preload />
        <div className="pt-split__copy">
          <p className="font-display m-0 max-w-[22ch] text-[34px] leading-[1.1] text-balance text-accent">
            Each client sees only their own work. The database makes sure of it.
          </p>
        </div>
      </aside>
      <main id="main" className="flex flex-col px-5 py-5 sm:px-10">
        <Link href="/" className="pt-wordmark self-start"><PorticoMark /> Portico</Link>
        <div className="my-auto w-full max-w-[440px] self-center py-10">{children}</div>
      </main>
    </div>
  );
}
