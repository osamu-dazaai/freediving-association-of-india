import Image from "next/image";
import { PHOTO_CREDIT, type EventPhoto as Photo } from "@/lib/nwaiPhotos";

/**
 * A credited event photo. Fills its box (the caller sets the shape with
 * `aspect`), so portrait and landscape shots sit in the same grid. The credit
 * is part of the caption on purpose: every use of these photos must carry it.
 */
export default function EventPhoto({
  photo,
  aspect = "3 / 2",
  sizes,
  caption,
  priority = false,
  className = "",
  focus,
}: {
  photo: Photo;
  aspect?: string;
  /** next/image sizes hint for the box's rendered width. */
  sizes: string;
  /** Overrides the photo's own title. */
  caption?: string;
  priority?: boolean;
  className?: string;
  /** object-position override; defaults to the photo's own focus, else centred. */
  focus?: string;
}) {
  return (
    <figure className={`m-0 min-w-0 ${className}`}>
      <div className="relative overflow-hidden" style={{ aspectRatio: aspect, borderRadius: "var(--radius-card)" }}>
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} className="object-cover" style={{ objectPosition: focus ?? photo.focus ?? "50% 50%" }} />
      </div>
      <figcaption className="font-body text-xs text-on-surface-variant mt-2">
        {caption ?? photo.title} <span style={{ opacity: 0.6 }}>· {PHOTO_CREDIT}</span>
      </figcaption>
    </figure>
  );
}
