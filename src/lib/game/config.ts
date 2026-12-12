import "server-only";

const DEV_SECRET = "quizit-dev-secret-nicht-in-produktion-verwenden";

/** Secret zum Signieren der Spielstände. In Produktion Pflicht. */
export function getSessionSecret(): string {
  const secret = process.env.QUIZ_SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === "production" && process.env.QUIZ_ALLOW_DEV_SECRET !== "true") {
    throw new Error("QUIZ_SESSION_SECRET fehlt oder ist kürzer als 32 Zeichen.");
  }
  return DEV_SECRET;
}

/** Ungeprüfte (z. B. KI-generierte) Fragen zulassen? Standard: nur in der Entwicklung. */
export function includeUnverifiedQuestions(): boolean {
  const flag = process.env.QUIZ_INCLUDE_UNVERIFIED;
  if (flag !== undefined) return flag === "true";
  return process.env.NODE_ENV !== "production";
}
