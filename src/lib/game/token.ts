import { createHmac, timingSafeEqual } from "node:crypto";

/** Signiert ein JSON-Objekt (HMAC-SHA256). Der Client kann es lesen, aber nicht verändern. */
export function signToken(payload: unknown, secret: string): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

/** Gibt das Objekt zurück, wenn die Signatur stimmt, sonst null. */
export function verifyToken(token: string | undefined, secret: string): unknown {
  if (!token) return null;
  const [body, sig, ...rest] = token.split(".");
  if (!body || !sig || rest.length > 0) return null;
  const expected = createHmac("sha256", secret).update(body).digest();
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

/** Nicht erratbare Antwort-ID, stabil pro Spiel, Frage und Antwort. */
export function optionId(secret: string, sessionId: string, questionId: string, text: string): string {
  return createHmac("sha256", secret)
    .update(`${sessionId}|${questionId}|${text}`)
    .digest("base64url")
    .slice(0, 12);
}
