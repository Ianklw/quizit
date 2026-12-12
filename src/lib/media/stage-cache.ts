import "server-only";
import { PIXEL_SIZES, type Stage } from "@/lib/game/pixel";
import { loadApprovedImage } from "./image-source";
import { pixelate } from "./pixelate";

/** Berechnete Stufen im Speicher halten (pro Server-Instanz). Ab Phase 3 zusätzlich in Supabase Storage. */
const MAX_ENTRIES = 300;
const cache = new Map<string, Promise<Buffer | null>>();

export function getStageImage(assetId: string, stage: Stage): Promise<Buffer | null> {
  const key = `${assetId}:${stage}`;
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  const job = loadApprovedImage(assetId).then((img) => (img ? pixelate(img, PIXEL_SIZES[stage - 1]) : null));
  job.catch(() => cache.delete(key));
  cache.set(key, job);
  if (cache.size > MAX_ENTRIES) cache.delete(cache.keys().next().value as string);
  return job;
}
