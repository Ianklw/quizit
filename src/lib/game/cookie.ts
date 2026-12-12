import "server-only";
import { cookies } from "next/headers";
import { getSessionSecret } from "./config";
import { sessionStateSchema, type SessionState } from "./session";
import { signToken, verifyToken } from "./token";

const COOKIE = "quizit_game";

export async function readGameState(): Promise<SessionState | null> {
  const store = await cookies();
  const raw = verifyToken(store.get(COOKIE)?.value, getSessionSecret());
  const parsed = sessionStateSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export async function writeGameState(state: SessionState): Promise<void> {
  const store = await cookies();
  store.set(COOKIE, signToken(state, getSessionSecret()), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 6,
  });
}
