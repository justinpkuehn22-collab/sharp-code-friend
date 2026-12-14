import { describe, expect, it } from "vitest";
import { greats, rotation, themeCounts } from "@/lib/greats";
import { songLines } from "@/data/song-lines";
import { bookLines } from "@/data/book-lines";

describe("from the greats", () => {
  it("mixes poems, world poems and novels", () => {
    const kinds = new Set(rotation(5).map((g) => g.kind));
    expect(kinds).toEqual(new Set(["poem", "world", "book", "song"]));
  });

  it("only uses books old enough to be in the public domain", () => {
    for (const b of bookLines) expect(b.year).toBeLessThan(1929);
    for (const s of songLines) expect(s.year).toBeLessThan(1929);
  });

  it("rotates without repeats", () => {
    const a = rotation(1).map((g) => g.key);
    expect(new Set(a).size).toBe(a.length);
    expect(rotation(2).map((g) => g.key)).not.toEqual(a);
  });

  it("gives every passage a shelf title and author", () => {
    for (const g of greats) expect(g.save.title && g.save.author && g.save.content).toBeTruthy();
  });
});

describe("quick looks", () => {
  it("filters by kind", () => {
    expect(rotation(3, 14, "songs").every((g) => g.kind === "song")).toBe(true);
    expect(rotation(3, 14, "books").every((g) => g.kind === "book")).toBe(true);
  });
  it("filters by a theme many passages share", () => {
    const [theme] = themeCounts()[0];
    const picked = rotation(3, 14, "all", theme);
    expect(picked.length).toBeGreaterThan(2);
    expect(picked.every((g) => g.themes.includes(theme))).toBe(true);
  });
});
