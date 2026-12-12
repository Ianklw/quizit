import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { mediaAssets, type MediaAsset } from "@/content/media-assets";

/**
 * Bildquelle (Adapter). Phase 2: Platzhalter aus assets/. In Phase 3 kommen
 * TMDB-Backdrops und Admin-Uploads (Supabase Storage) als weitere Quellen dazu.
 */
export interface ImageSource {
  load(asset: MediaAsset): Promise<Buffer | null>;
}

const placeholderSource: ImageSource = {
  async load(asset) {
    if (!/^[a-z0-9-]+$/.test(asset.id)) return null;
    try {
      return await readFile(path.join(process.cwd(), "assets", "pixel-placeholders", `${asset.id}.png`));
    } catch {
      return null;
    }
  },
};

const sources: Record<MediaAsset["source"], ImageSource> = { placeholder: placeholderSource };

const assetsById = new Map(mediaAssets.map((a) => [a.id, a]));

/** Lädt ein freigegebenes Bild. Nicht freigegebene Medien werden nie ausgeliefert. */
export async function loadApprovedImage(assetId: string): Promise<Buffer | null> {
  const asset = assetsById.get(assetId);
  if (!asset || !asset.approved) return null;
  return sources[asset.source].load(asset);
}
