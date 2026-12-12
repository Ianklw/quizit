/**
 * Vergleich von Freitext-Antworten mit Filmtiteln.
 * Akzeptiert deutschen und Originaltitel, ignoriert Gross-/Kleinschreibung,
 * Satzzeichen, Akzente, führende Artikel und kleine Tippfehler.
 */

const LEADING_ARTICLES = /^(der|die|das|the|a|an|le|la|les|il|el)\s+/;

export function normalizeTitle(input: string): string {
  return input
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " und ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(LEADING_ARTICLES, "")
    .replace(/\s+/g, " ");
}

/** Variante ohne Untertitel («Der Marsianer – Rettet Mark Watney» → «Der Marsianer»). */
function withoutSubtitle(title: string): string | null {
  const cut = title.split(/\s[–—:-]\s|:\s/)[0];
  return cut && cut !== title ? cut : null;
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = temp;
    }
  }
  return prev[b.length];
}

/** Erlaubte Tippfehler je nach Länge: kurze Titel exakt, längere mit 1–2 Fehlern. */
function allowedTypos(length: number): number {
  if (length <= 4) return 0;
  if (length <= 10) return 1;
  return 2;
}

export function titleMatches(answer: string, titles: readonly string[]): boolean {
  const given = normalizeTitle(answer);
  if (!given) return false;
  const candidates = new Set<string>();
  for (const title of titles) {
    candidates.add(normalizeTitle(title));
    const short = withoutSubtitle(title);
    if (short) candidates.add(normalizeTitle(short));
  }
  for (const candidate of candidates) {
    if (!candidate) continue;
    if (candidate === given) return true;
    if (levenshtein(candidate, given) <= allowedTypos(candidate.length)) return true;
  }
  return false;
}
