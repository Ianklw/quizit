import { describe, expect, it } from "vitest";
import { isActive } from "./nav-items";

describe("isActive", () => {
  it("markiert Start nur auf der Startseite", () => {
    expect(isActive("/", "/")).toBe(true);
    expect(isActive("/kategorien", "/")).toBe(false);
  });

  it("markiert Unterseiten", () => {
    expect(isActive("/kategorien/pixel", "/kategorien")).toBe(true);
    expect(isActive("/kategorienxyz", "/kategorien")).toBe(false);
  });
});
