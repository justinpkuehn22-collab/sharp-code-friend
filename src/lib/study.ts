import { famousPoems, type FamousPoem } from "@/data/famous-poems";
import { poemStudies } from "@/data/poem-study";
import { patternOf } from "@/lib/form-guide";
import { favoriteId } from "@/stores/poem-store";

export const famousById = new Map(famousPoems.map((p) => [p.id, p]));
const byShelfId = new Map(famousPoems.map((p) => [favoriteId(p.title, p.poet), p.id]));
// A classic on the favorites shelf that has a close reading
export const studyIdForShelf = (shelfId: string): string | null => byShelfId.get(shelfId) ?? null;

export const poemOfTheDay = (day: number): FamousPoem => famousPoems[(day * 31) % famousPoems.length];

export interface EarQuestion {
  poem: FamousPoem;
  lines: string[];
  answer: string;
  options: string[];
}

interface Clip {
  poem: FamousPoem;
  lines: string[];
  pattern: string;
}
// Four- to six-line stanzas with at least one rhyme, from the hand-marked schemes
const clips: Clip[] = famousPoems.flatMap((poem) => {
  const stanzas = poem.text.split(/\n\s*\n/).map((s) => s.split("\n").filter((l) => l.trim()));
  return poemStudies[poem.id].scheme.split("/").flatMap((letters, i) => {
    const pattern = patternOf([...letters]);
    return letters.length >= 4 && letters.length <= 6 && !letters.includes("R") && /[A-Z]/.test(pattern) ? [{ poem, lines: stanzas[i], pattern }] : [];
  });
});
const decoys: Record<number, string[]> = {
  4: ["AABB", "ABAB", "ABBA", "xAxA", "AABA", "AAAB"],
  5: ["ABABB", "AABBA", "ABAAB", "ABABA"],
  6: ["AABCCB", "ABABCC", "ABABAB", "AABBCC", "ABCABC"],
};
const shuffle = <T,>(items: T[], random: () => number): T[] =>
  items.map((v) => [random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

export const earQuestion = (random: () => number = Math.random): EarQuestion => {
  // Pick the pattern first, so rare schemes come up as often as common ones
  const patterns = [...new Set(clips.map((c) => c.pattern))];
  const answer = patterns[Math.floor(random() * patterns.length)];
  const pool = clips.filter((c) => c.pattern === answer);
  const clip = pool[Math.floor(random() * pool.length)];
  const others = shuffle((decoys[answer.length] ?? []).filter((d) => d !== answer), random).slice(0, 3);
  return { poem: clip.poem, lines: clip.lines, answer, options: shuffle([answer, ...others], random) };
};

// For learning a poem by heart: hides more of each word at every level
export const hideWords = (line: string, level: number): string => {
  let n = 0;
  return line.replace(/[\p{L}][\p{L}'’]*/gu, (w) => {
    n++;
    if (level === 0) return w;
    if (level === 1) return n % 3 === 0 ? "_".repeat(w.length) : w;
    if (level === 2) return w[0] + "_".repeat(w.length - 1);
    return "_".repeat(w.length);
  });
};
