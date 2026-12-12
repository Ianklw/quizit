import { cacheLife } from "next/cache";

/** Aktuelles Jahr für den Copyright-Hinweis, einmal pro Tag neu berechnet. */
export async function getFooterYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
