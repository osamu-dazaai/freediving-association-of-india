import Image from "next/image";
import { initialsOf } from "@/lib/profileFields";

/**
 * A member's profile picture, or their initials when they have none.
 * `tint` overrides the initials colours (the feed colours members by name).
 */
export default function MemberAvatar({
  name,
  url,
  size = 44,
  tint,
  fallback = "?",
}: {
  name: string | null | undefined;
  url: string | null | undefined;
  size?: number;
  tint?: { bg: string; text: string; border: string };
  fallback?: string;
}) {
  const border = tint?.border ?? "rgba(var(--fai-accent-rgb),0.3)";
  if (url) {
    return (
      <Image
        src={url}
        alt={name ? `${name}'s profile picture` : "Profile picture"}
        width={size}
        height={size}
        className="rounded-full object-cover flex-shrink-0"
        style={{ width: size, height: size, border: `2px solid ${border}` }}
      />
    );
  }
  return (
    <div
      aria-hidden
      className="rounded-full flex items-center justify-center font-headline font-bold flex-shrink-0"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
        background: tint?.bg ?? "rgba(var(--fai-accent-rgb),0.12)",
        border: `2px solid ${border}`,
        color: tint?.text ?? "var(--fai-accent)",
      }}
    >
      {initialsOf(name, fallback)}
    </div>
  );
}
