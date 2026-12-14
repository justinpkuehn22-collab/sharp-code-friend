import { describe, expect, it } from "vitest";
import { greats, rotation } from "@/lib/greats";
import { bookLines } from "@/data/book-lines";

describe("from the greats", () => {
  it("mixes poems, world poems and novels", () => {
    const kinds = new Set(rotation(5).map((g) => g.kind));
    expect(kinds).toEqual(new Set(["poem", "world", "book"]));
  });

  it("only uses books old enough to be in the public domain", () => {
    for (const b of bookLines) expect(b.year).toBeLessThan(1929);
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
