import "server-only";
import { PIXEL_SIZES, type Stage } from "@/lib/game/pixel";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isServable, loadImage, resolveAsset, type ResolvedAsset } from "./image-source";
import { pixelate } from "./pixelate";

/**
 * Pixel-Stufen: zuerst Speicher der Instanz, dann Supabase Storage (privater Bucket),
 * sonst neu berechnen und für die nächsten Anfragen ablegen.
 */
const BUCKET = "pixel-stages";
const MAX_ENTRIES = 300;
const memory = new Map<string, Promise<Buffer | null>>();

async function fromStorageOrCompute(asset: ResolvedAsset, stage: Stage): Promise<Buffer | null> {
  const db = asset.provider === "placeholder" ? null : createSupabaseAdminClient();
  const key = `${asset.id}/${stage}.webp`;
  if (db) {
    const { data } = await db.storage.from(BUCKET).download(key);
    if (data) return Buffer.from(await data.arrayBuffer());
  }
  const original = await loadImage(asset);
  if (!original) return null;
  const image = await pixelate(original, PIXEL_SIZES[stage - 1]);
  if (db) await db.storage.from(BUCKET).upload(key, image, { contentType: "image/webp", upsert: true });
  return image;
}

export async function getStageImage(assetId: string, stage: Stage): Promise<Buffer | null> {
  const asset = await resolveAsset(assetId);
  // Freigabe bei jeder Anfrage prüfen, auch wenn die Stufe schon zwischengespeichert ist.
  if (!asset || !isServable(asset)) return null;
  const key = `${asset.id}:${stage}`;
  const hit = memory.get(key);
  if (hit) {
    memory.delete(key);
    memory.set(key, hit);
    return hit;
  }
  const job = fromStorageOrCompute(asset, stage);
  job.then((img) => !img && memory.delete(key)).catch(() => memory.delete(key));
  memory.set(key, job);
  if (memory.size > MAX_ENTRIES) memory.delete(memory.keys().next().value as string);
  return job;
}
