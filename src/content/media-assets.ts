/**
 * Medien-Einträge (entspricht später der Tabelle media_assets).
 * Phase 2: nur eigene Platzhalterbilder (Lizenz: eigene Erstellung).
 * Echte Filmbilder kommen in Phase 3 über einen TMDB-Adapter dazu.
 */
export type MediaAsset = {
  id: string;
  type: "image";
  /** Quelle, die das Bild liefert (Adapter) */
  source: "placeholder";
  licenseType: "own";
  licenseSource: string;
  licenseNote: string;
  approved: boolean;
};

const placeholder = (id: string): MediaAsset => ({
  id,
  type: "image",
  source: "placeholder",
  licenseType: "own",
  licenseSource: "Quizit! (selbst erstellt)",
  licenseNote: "Entwicklungs-Platzhalter mit Filmtitel als Text, kein Filmmaterial",
  approved: true,
});

export const PLACEHOLDER_TITLES: Record<string, string> = {
  "ph-matrix": "Matrix",
  "ph-titanic": "Titanic",
  "ph-jurassic-park": "Jurassic Park",
  "ph-der-weisse-hai": "Der weisse Hai",
  "ph-inception": "Inception",
  "ph-forrest-gump": "Forrest Gump",
  "ph-toy-story": "Toy Story",
  "ph-findet-nemo": "Findet Nemo",
  "ph-der-pate": "Der Pate",
  "ph-interstellar": "Interstellar",
};

export const mediaAssets: readonly MediaAsset[] = Object.keys(PLACEHOLDER_TITLES).map(placeholder);
