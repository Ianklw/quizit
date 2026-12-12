import { shuffle } from "./random";
import { categoryOf, type CategorySlug, type Question } from "./types";

export type SelectionOptions = {
  count: number;
  category?: CategorySlug;
  includeUnverified: boolean;
};

/** Zieht zufällig Fragen, gemischt über alle Typen. Ungeprüfte nur, wenn ausdrücklich erlaubt. */
export function pickQuestions(
  pool: readonly Question[],
  options: SelectionOptions,
  random: () => number,
): Question[] {
  const eligible = pool.filter(
    (q) =>
      (options.includeUnverified || q.verified) &&
      (!options.category || categoryOf(q.type) === options.category),
  );
  return shuffle(eligible, random).slice(0, options.count);
}
