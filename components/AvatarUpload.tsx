"use client";

import { useRef, useState } from "react";
import MemberAvatar from "@/components/MemberAvatar";
import { uploadAvatar, removeAvatar } from "@/lib/avatars";

/** Profile picture with change / remove controls. Saves immediately, separately from the form. */
export default function AvatarUpload({
  userId,
  name,
  url,
  onChange,
}: {
  userId: string;
  name: string;
  url: string | null;
  onChange: (url: string | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (work: () => Promise<string | null>) => {
    setBusy(true);
    setError(null);
    try {
      onChange(await work());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2 flex-shrink-0">
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        className="relative rounded-full"
        aria-label={url ? "Change profile picture" : "Add a profile picture"}
        style={{ opacity: busy ? 0.5 : 1 }}
      >
        <MemberAvatar name={name} url={url} size={80} />
        <span
          className="material-symbols-outlined absolute bottom-0 right-0 rounded-full p-1"
          style={{ fontSize: 16, background: "var(--fai-accent)", color: "#003640" }}
          aria-hidden
        >
          photo_camera
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) run(() => uploadAvatar(userId, file));
        }}
      />
      <div className="flex gap-3 font-label text-[10px] uppercase tracking-widest">
        <button type="button" disabled={busy} onClick={() => input.current?.click()} style={{ color: "var(--fai-accent)" }}>
          {busy ? "Saving…" : url ? "Change" : "Add photo"}
        </button>
        {url && !busy && (
          <button type="button" onClick={() => run(async () => { await removeAvatar(userId); return null; })} style={{ color: "#ff716c" }}>
            Remove
          </button>
        )}
      </div>
      {error && <p className="font-body text-xs max-w-[12rem] text-center" style={{ color: "#ff716c" }}>{error}</p>}
    </div>
  );
}
