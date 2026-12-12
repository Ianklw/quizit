import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { mediaAssets } from "@/content/media-assets";
import { includeUnverifiedQuestions } from "@/lib/game/config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { tmdbImageUrl } from "@/lib/tmdb/client";

/**
 * Bildquellen (Adapter). Neue Quellen (z. B. Admin-Uploads) werden hier ergänzt.
 * Nicht freigegebene Medien werden nie ausgeliefert (ausser im Entwicklungs-/Vorschaumodus).
 */
export type ResolvedAsset = {
  id: string;
  provider: "placeholder" | "tmdb" | "upload";
  path: string;
  approved: boolean;
};

const localAssets = new Map(mediaAssets.map((a) => [a.id, a]));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function resolveAsset(assetId: string): Promise<ResolvedAsset | null> {
  const local = localAssets.get(assetId);
  if (local) return { id: local.id, provider: "placeholder", path: local.id, approved: local.approved };
  if (!UUID.test(assetId)) return null;
  const db = createSupabaseAdminClient();
  if (!db) return null;
  const { data } = await db
    .from("media_assets")
    .select("id, provider, storage_path, approved, type")
    .eq("id", assetId)
    .maybeSingle();
  if (!data || data.type !== "image") return null;
  return { id: data.id, provider: data.provider, path: data.storage_path, approved: data.approved };
}

const loaders: Record<ResolvedAsset["provider"], (asset: ResolvedAsset) => Promise<Buffer | null>> = {
  async placeholder(asset) {
    if (!/^[a-z0-9-]+$/.test(asset.path)) return null;
    try {
      return await readFile(path.join(process.cwd(), "assets", "pixel-placeholders", `${asset.path}.png`));
    } catch {
      return null;
    }
  },
  async tmdb(asset) {
    const response = await fetch(tmdbImageUrl(asset.path), { cache: "no-store" });
    return response.ok ? Buffer.from(await response.arrayBuffer()) : null;
  },
  async upload(asset) {
    const db = createSupabaseAdminClient();
    if (!db) return null;
    const { data } = await db.storage.from("uploads").download(asset.path);
    return data ? Buffer.from(await data.arrayBuffer()) : null;
  },
};

export function isServable(asset: ResolvedAsset): boolean {
  return asset.approved || includeUnverifiedQuestions();
}

export async function loadImage(asset: ResolvedAsset): Promise<Buffer | null> {
  return isServable(asset) ? loaders[asset.provider](asset) : null;
}
