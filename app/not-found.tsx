import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <main id="main" className="pt-container grid justify-items-center py-24 text-center">
      <div className="pt-arch pt-arch--outline w-16" style={{ aspectRatio: "3 / 4" }} aria-hidden="true" />
      <h1 className="display-lg mt-8 mb-6">This door doesn&rsquo;t lead anywhere</h1>
      <ButtonLink href="/">Back to the entrance</ButtonLink>
    </main>
  );
}
