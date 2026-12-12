import { describe, expect, it } from "vitest";
import { readPublicEnv } from "./env";

describe("readPublicEnv", () => {
  it("liest gültige Werte", () => {
    expect(
      readPublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x",
      }),
    ).toEqual({
      NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x",
    });
  });

  it("gibt null zurück, wenn etwas fehlt oder ungültig ist", () => {
    expect(readPublicEnv({})).toBeNull();
    expect(
      readPublicEnv({ NEXT_PUBLIC_SUPABASE_URL: "keine-url", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "x" }),
    ).toBeNull();
  });
});
