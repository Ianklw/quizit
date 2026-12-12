import { createHmac, timingSafeEqual } from "node:crypto";
import type { Stage } from "./pixel";

function stageSignature(secret: string, sessionId: string, questionId: string, stage: Stage): string {
  return createHmac("sha256", secret)
    .update(`pixel|${sessionId}|${questionId}|${stage}`)
    .digest("base64url")
    .slice(0, 22);
}

/** Nicht erratbare URL einer Pixel-Stufe; gilt nur für dieses Spiel. */
export function pixelStageUrl(secret: string, sessionId: string, questionId: string, stage: Stage): string {
  return `/api/pixel/${encodeURIComponent(questionId)}/${stage}?s=${stageSignature(secret, sessionId, questionId, stage)}`;
}

export function isValidStageSignature(
  secret: string,
  sessionId: string,
  questionId: string,
  stage: Stage,
  signature: string | null,
): boolean {
  if (!signature) return false;
  const expected = Buffer.from(stageSignature(secret, sessionId, questionId, stage));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
