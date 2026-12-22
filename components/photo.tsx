import Image from "next/image";
import manifest from "@/public/images/generated/manifest.json";

export type PhotoId = keyof typeof manifest;

/** An AI-generated photo from public/images/generated. Size it with a class on the frame. */
export function Photo({
  id,
  alt,
  sizes,
  position,
  preload,
  className,
}: {
  id: PhotoId;
  alt: string;
  sizes: string;
  position?: string;
  preload?: boolean;
  className?: string;
}) {
  return (
    <div className={className ? `pt-photo ${className}` : "pt-photo"}>
      <Image
        src={`/images/generated/${id}.webp`}
        alt={alt}
        fill
        sizes={sizes}
        preload={preload}
        placeholder="blur"
        blurDataURL={manifest[id].blurDataURL}
        style={{ objectPosition: position }}
      />
    </div>
  );
}

/** Journal covers follow the article's topic, so new articles get one without extra data. */
const COVERS: Record<string, { id: PhotoId; alt: string }> = {
  Operations: { id: "journal-operations", alt: "A dark file box of pink index cards with one orange card standing taller" },
  Security: { id: "journal-security", alt: "Three brass keys resting on a pink envelope" },
  Billing: { id: "journal-billing", alt: "An orange and a pink envelope, both sealed, with a few coins where they overlap" },
};

export function coverFor(topic: string) {
  return COVERS[topic] ?? COVERS.Operations;
}
