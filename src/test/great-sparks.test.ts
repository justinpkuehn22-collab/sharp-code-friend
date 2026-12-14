import { describe, expect, it } from "vitest";
import { greatPoems, rotation, sparkFor } from "@/lib/great-sparks";

describe("sparks from the greats", () => {
  it("draws on the famous passages and the world library", () => {
    expect(greatPoems.some((p) => p.kind === "master")).toBe(true);
    expect(greatPoems.some((p) => p.kind === "world" && p.original)).toBe(true);
  });

  it("writes a prompt naming the poet the way readers know them", () => {
    for (const p of greatPoems) {
      const s = sparkFor(p);
      expect(s.prompt).not.toContain("{poet}");
      expect(s.prompt).toContain(p.shortName);
    }
    const basho = greatPoems.find((p) => p.key === "world-basho-old-pond")!;
    expect(basho.shortName).toBe("Bashō");
  });

  it("rotates: different seeds give different sets, the same seed the same set", () => {
    const a = rotation(1).map((s) => s.poem.key);
    expect(rotation(1).map((s) => s.poem.key)).toEqual(a);
    expect(rotation(2).map((s) => s.poem.key)).not.toEqual(a);
    expect(new Set(a).size).toBe(a.length);
  });
});
