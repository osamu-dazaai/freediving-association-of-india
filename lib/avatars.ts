import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

/**
 * Profile pictures live in the public `avatars` bucket at <user id>/avatar.webp
 * (migration 0009). The browser crops the chosen image to a centred square and
 * resizes it to AVATAR_SIZE before upload, so files stay small whatever the
 * phone camera produced. Storage policies let a member write only their own
 * folder; an admin or president can write anyone's.
 */
export const AVATAR_BUCKET = "avatars";
const AVATAR_SIZE = 512;
const MAX_INPUT_BYTES = 15 * 1024 * 1024;

const pathFor = (userId: string) => `${userId}/avatar.webp`;

async function toSquareWebp(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  if (file.size > MAX_INPUT_BYTES) throw new Error("That image is too large (15 MB max).");

  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error("That image could not be read. Try a JPEG or PNG.");
  });
  const side = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - side) / 2;
  const sy = (bitmap.height - side) / 2;
  const out = Math.min(AVATAR_SIZE, side);

  const canvas = document.createElement("canvas");
  canvas.width = out;
  canvas.height = out;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not process the image.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, out, out);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
  if (!blob) throw new Error("Your browser could not process the image.");
  return blob;
}

/** Upload a new picture for `userId` and point their profile at it. Returns the new URL. */
export async function uploadAvatar(userId: string, file: File): Promise<string> {
  if (!isSupabaseConfigured) throw new Error("Supabase is not configured.");
  const blob = await toSquareWebp(file);
  const path = pathFor(userId);

  const { error: upErr } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, blob, { upsert: true, contentType: "image/webp", cacheControl: "3600" });
  if (upErr) throw new Error(upErr.message);

  // The path never changes, so a version query makes browsers and the image
  // optimiser fetch the new file instead of a cached old one.
  const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);
  const url = `${data.publicUrl}?v=${Date.now()}`;

  const { data: rows, error: dbErr } = await supabase
    .from("profiles").update({ avatar_url: url }).eq("id", userId).select("id");
  if (dbErr) throw new Error(dbErr.message);
  if (!rows?.length) throw new Error("The picture uploaded but the profile was not updated — you may not have permission.");
  return url;
}

/** Remove `userId`'s picture and clear it from their profile. */
export async function removeAvatar(userId: string): Promise<void> {
  if (!isSupabaseConfigured) throw new Error("Supabase is not configured.");
  const { data: rows, error: dbErr } = await supabase
    .from("profiles").update({ avatar_url: null }).eq("id", userId).select("id");
  if (dbErr) throw new Error(dbErr.message);
  if (!rows?.length) throw new Error("The profile was not updated — you may not have permission.");
  const { error } = await supabase.storage.from(AVATAR_BUCKET).remove([pathFor(userId)]);
  if (error) throw new Error(error.message);
}
