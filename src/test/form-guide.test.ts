import { describe, expect, it } from "vitest";
import { expectedKeys, guideFor, patternOf, patternsIn } from "@/lib/form-guide";
import { famousPoems } from "@/data/famous-poems";
import { schemeById } from "@/data/rhyme-schemes";
import { earQuestion, hideWords, studyIdForShelf } from "@/lib/study";
import { favoriteId } from "@/stores/poem-store";

const cycle = (id: string) => schemeById(id)!.cycle!;
const poem = (id: string) => famousPoems.find((p) => p.id === id)!.text;

describe("form guide", () => {
  it("says what the next line needs", () => {
    expect(guideFor(cycle("alternating"), "The moon is bright\nI walk alone").next).toEqual({ kind: "rhyme", word: "bright" });
    expect(guideFor(cycle("couplet"), "The moon is bright\nI own the night").next).toEqual({ kind: "new" });
    expect(guideFor(cycle("ballad"), "").next).toEqual({ kind: "free" });
  });
  it("flags a line that misses its rhyme", () => {
    const g = guideFor(cycle("couplet"), "The moon is bright\nI drank the water");
    expect(g.lines[1]).toMatchObject({ answers: "bright", ok: false });
  });
  it("chains the Rubaiyat like Frost does", () => {
    expect(guideFor(cycle("rubaiyat"), poem("frost-stopping-by-woods")).lines.filter((l) => !l.ok)).toEqual([]);
    const k = expectedKeys(cycle("terza-rima"), 6);
    expect(k[1]).toBe(k[3]);
  });
  it("knows when a fixed form is finished", () => {
    expect(guideFor(cycle("shakespearean"), poem("shakespeare-29")).next.kind).toBe("done");
    expect(guideFor(cycle("villanelle"), (schemeById("villanelle")!.example as { text: string }).text)).toMatchObject({ next: { kind: "done" } });
  });
});

describe("patterns in a finished poem", () => {
  it("names them", () => {
    expect(patternOf(["A", "B", "C", "B"])).toBe("xAxA");
    expect(patternsIn(poem("housman-athlete"))[0].schemeId).toBe("couplet");
    expect(patternsIn(poem("henley-invictus"))[0].schemeId).toBe("alternating");
    expect(patternsIn("one two three\nnothing here agrees\nat all my friend")).toEqual([]);
  });
});

describe("study helpers", () => {
  it("asks fair ear questions", () => {
    for (let i = 0; i < 200; i++) {
      const q = earQuestion();
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.lines.length).toBe(q.answer.length);
    }
  });
  it("hides words without losing the shape of the line", () => {
    const line = "Nature's first green is gold,";
    expect(hideWords(line, 0)).toBe(line);
    expect(hideWords(line, 2)).toBe("N_______ f____ g____ i_ g___,");
    for (const l of [1, 2, 3]) expect(hideWords(line, l).length).toBe(line.length);
  });
  it("finds the study for a classic on the shelf", () => {
    expect(studyIdForShelf(favoriteId("Invictus", "William Ernest Henley"))).toBe("henley-invictus");
    expect(studyIdForShelf("my-own-poem")).toBeNull();
  });
});
