import { describe, expect, it } from "vitest";
import { greats, rotation, themeCounts } from "@/lib/greats";
import { songLines } from "@/data/song-lines";
import { bookLines } from "@/data/book-lines";
import { famousPoems } from "@/data/famous-poems";
import { masterExamples } from "@/data/master-examples";
import { worldPoems } from "@/data/world-poems";

describe("from the greats", () => {
  it("mixes poems, world poems and novels", () => {
    const kinds = new Set(rotation(5).map((g) => g.kind));
    expect(kinds).toEqual(new Set(["poem", "world", "book", "song"]));
  });

  it("only uses books old enough to be in the public domain", () => {
    // In 2026, US works published in 1930 or earlier are in the public domain
    for (const b of bookLines) expect(b.year).toBeLessThan(1931);
    for (const s of songLines) expect(s.year).toBeLessThan(1931);
    for (const p of famousPoems) expect(p.year).toBeLessThan(1931);
  });

  it("keeps every passage once", () => {
    for (const list of [famousPoems, bookLines, songLines, worldPoems]) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    const masters = new Set(masterExamples.map((m) => m.poem.toLowerCase()));
    for (const p of famousPoems) expect(masters.has(p.title.toLowerCase())).toBe(false);
  });

  it("has a real library to browse", () => {
    expect(famousPoems.length).toBeGreaterThanOrEqual(60);
    expect(greats.filter((g) => g.kind === "poem" || g.kind === "world").length).toBeGreaterThanOrEqual(130);
    expect(greats.filter((g) => g.kind === "book").length).toBeGreaterThanOrEqual(40);
    expect(greats.filter((g) => g.kind === "song").length).toBeGreaterThanOrEqual(60);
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

describe("modern songs", () => {
  it("link out for the lyrics instead of printing them", async () => {
    const { greats } = await import("@/lib/greats");
    const modern = greats.filter((g) => g.key.startsWith("modern-"));
    expect(modern.length).toBeGreaterThan(15);
    for (const g of modern) {
      expect(g.lines).toBe("");
      expect(g.links?.listen).toMatch(/^https:\/\/open\.spotify\.com\/search\//);
      expect(g.links?.lyrics).toMatch(/^https:\/\/genius\.com\/search\?q=/);
    }
  });
});
