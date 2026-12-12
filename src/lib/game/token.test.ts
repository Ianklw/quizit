import { describe, expect, it } from "vitest";
import { optionId, signToken, verifyToken } from "./token";

describe("signToken / verifyToken", () => {
  it("liest ein gültiges Token", () => {
    const token = signToken({ a: 1 }, "geheim");
    expect(verifyToken(token, "geheim")).toEqual({ a: 1 });
  });

  it("erkennt Manipulation", () => {
    const token = signToken({ score: 10 }, "geheim");
    const [, sig] = token.split(".");
    const forged = `${Buffer.from(JSON.stringify({ score: 9999 })).toString("base64url")}.${sig}`;
    expect(verifyToken(forged, "geheim")).toBeNull();
  });

  it("lehnt falsches Secret und Müll ab", () => {
    expect(verifyToken(signToken({ a: 1 }, "geheim"), "anders")).toBeNull();
    expect(verifyToken("kaputt", "geheim")).toBeNull();
    expect(verifyToken(undefined, "geheim")).toBeNull();
  });
});

describe("optionId", () => {
  it("ist stabil, aber pro Spiel verschieden", () => {
    expect(optionId("s", "spiel1", "q1", "Matrix")).toBe(optionId("s", "spiel1", "q1", "Matrix"));
    expect(optionId("s", "spiel1", "q1", "Matrix")).not.toBe(optionId("s", "spiel2", "q1", "Matrix"));
  });
});
