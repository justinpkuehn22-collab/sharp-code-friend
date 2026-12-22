import { describe, expect, it } from "vitest";
import { famousPoems } from "@/data/famous-poems";
import { poemStudies } from "@/data/poem-study";

const stanzas = (t: string) => t.split(/\n\s*\n/).map((s) => s.split("\n").filter((l) => l.trim()).length);

describe("close readings", () => {
  it("covers every famous poem", () => {
    expect(famousPoems.filter((p) => !poemStudies[p.id]).map((p) => p.id)).toEqual([]);
    expect(Object.keys(poemStudies).length).toBe(famousPoems.length);
  });
  it("has one scheme letter for every line, stanza by stanza", () => {
    for (const p of famousPoems) {
      const want = stanzas(p.text);
      const got = poemStudies[p.id].scheme.split("/").map((s) => s.length);
      expect({ id: p.id, got }).toEqual({ id: p.id, got: want });
    }
  });
  it("only quotes words that are really in the poem", () => {
    const bad = famousPoems.flatMap((p) => {
      const lines = p.text.split("\n");
      return poemStudies[p.id].notice.filter(([q]) => !lines.some((l) => l.includes(q))).map(([q]) => `${p.id}: ${q}`);
    });
    expect(bad).toEqual([]);
  });
  it("uses every rhyme letter at least twice", () => {
    const bad = famousPoems.flatMap((p) => {
      const s = poemStudies[p.id].scheme.replace(/[/x]/g, "");
      return [...new Set(s)].filter((c) => s.split(c).length < 3).map((c) => `${p.id}: ${c}`);
    });
    expect(bad).toEqual([]);
  });
});

describe("rhyme school and flights", () => {
  it("points only at poems and lessons that exist", async () => {
    const { rhymeSchemes, schemeById } = await import("@/data/rhyme-schemes");
    const { flights } = await import("@/data/reading-flights");
    const ids = new Set(famousPoems.map((p) => p.id));
    for (const f of flights) for (const p of f.pours) expect(ids.has(p.poemId), p.poemId).toBe(true);
    for (const s of Object.values(poemStudies)) expect(schemeById(s.schemeId), s.schemeId).toBeTruthy();
    for (const s of rhymeSchemes) {
      if ("poemId" in s.example) expect(ids.has(s.example.poemId)).toBe(true);
      else expect(s.example.scheme.split("/").map((x) => x.length)).toEqual(stanzas(s.example.text));
    }
  });
});

describe("rhyme detector against the hand-marked answer key", () => {
  it("hears at least 93% of true rhymes in the classics", async () => {
    const { lastWord, pairKind } = await import("@/lib/rhyme");
    let heard = 0;
    let total = 0;
    for (const p of famousPoems) {
      const lines = p.text.split("\n").filter((l) => l.trim());
      const letters = poemStudies[p.id].scheme.replace(/\//g, "");
      lines.forEach((line, i) => {
        for (let j = Math.max(0, i - 8); j < i; j++) {
          if (!/[A-Z]/.test(letters[i]) || letters[i] !== letters[j] || lastWord(line) === lastWord(lines[j])) continue;
          total++;
          if (pairKind(line, lines[j])) heard++;
        }
      });
    }
    expect(heard / total).toBeGreaterThan(0.93);
  });
});
