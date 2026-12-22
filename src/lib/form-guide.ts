// Turns a rhyme scheme into live help: which earlier line each line should answer, and
// what the next line needs. Also spots the known patterns inside a finished poem.
import { analyzeRhymes, lastWord, pairKind } from "@/lib/rhyme";
import type { RhymeScheme } from "@/data/rhyme-schemes";

// The rhyme each line belongs to, as a key shared by lines that should rhyme; null for free lines
export const expectedKeys = (cycle: NonNullable<RhymeScheme["cycle"]>, count: number): Array<string | null> =>
  Array.from({ length: count }, (_, i) => {
    if (cycle.lines && i >= cycle.lines) return null;
    const block = Math.floor(i / cycle.stanza.length);
    const letter = cycle.stanza[i % cycle.stanza.length];
    if (letter === "x") return null;
    // Chained forms: the odd line's sound becomes the next stanza's main rhyme
    if (cycle.chain) return `chain-${letter === "A" ? block : block + 1}`;
    return `${block}-${letter}`;
  });

const cleanWord = (line: string) => (lastWord(line) ?? "").replace(/[^a-z'’-]/gi, "").toLowerCase();

export interface GuideLine {
  word: string;
  // The earlier line it should rhyme with; null when it starts a sound or is free
  answers: string | null;
  ok: boolean;
}
export interface FormGuide {
  lines: GuideLine[];
  next: { kind: "rhyme"; word: string } | { kind: "new" } | { kind: "free" } | { kind: "done" };
}

export const guideFor = (cycle: NonNullable<RhymeScheme["cycle"]>, text: string): FormGuide => {
  const written = text.split("\n").filter((l) => lastWord(l) !== null);
  const keys = expectedKeys(cycle, written.length + 1);
  const latest = new Map<string, string>();
  const lines = written.map((line, i): GuideLine => {
    const key = keys[i];
    const partner = key ? latest.get(key) : undefined;
    if (key) latest.set(key, line);
    const word = cleanWord(line);
    if (!partner) return { word, answers: null, ok: true };
    return { word, answers: cleanWord(partner), ok: word === cleanWord(partner) || pairKind(line, partner) !== null };
  });
  const nextKey = keys[written.length];
  const target = nextKey ? latest.get(nextKey) : undefined;
  const next: FormGuide["next"] =
    cycle.lines && written.length >= cycle.lines ? { kind: "done" } : !nextKey ? { kind: "free" } : target ? { kind: "rhyme", word: cleanWord(target) } : { kind: "new" };
  return { lines, next };
};

// Letters from A, with "x" for lines that rhyme with nothing in the group
export const patternOf = (letters: Array<string | null>): string => {
  const names = new Map<string, string>();
  return letters
    .map((l) => {
      if (!l || l === "x" || letters.filter((o) => o === l).length < 2) return "x";
      if (!names.has(l)) names.set(l, String.fromCharCode(65 + names.size));
      return names.get(l);
    })
    .join("");
};

const schemeOfPattern = (p: string): string | null => {
  if (/^(?:([A-Z])\1)+$/.test(p) && !/^(.)\1{2,}$/.test(p)) return "couplet";
  if (/^([A-Z])\1{2,}[^x]?$/.test(p) || p === "AAAx") return "monorhyme";
  return ({ ABAB: "alternating", xAxA: "ballad", ABBA: "enclosed", AABA: "rubaiyat", AAxA: "rubaiyat", AABCCB: "tail-rhyme", ABABCC: "sixain" } as Record<string, string>)[p] ?? null;
};

export interface FoundPattern {
  schemeId: string;
  spans: Array<[from: number, to: number]>; // line numbers, counting written lines from 1
}

// The known patterns in a poem, stanza by stanza (or four lines at a time in one long block)
export const patternsIn = (text: string): FoundPattern[] => {
  const found = new Map<string, FoundPattern["spans"]>();
  let line = 1;
  for (const stanza of text.trim().split(/\n\s*\n/)) {
    const lines = stanza.split("\n").filter((l) => lastWord(l) !== null);
    const chunks = lines.length <= 6 ? [lines] : Array.from({ length: Math.ceil(lines.length / 4) }, (_, i) => lines.slice(i * 4, i * 4 + 4));
    for (const chunk of chunks) {
      const id = chunk.length >= 2 ? schemeOfPattern(patternOf(analyzeRhymes(chunk.join("\n")).map((r) => r.letter))) : null;
      if (id) found.set(id, [...(found.get(id) ?? []), [line, line + chunk.length - 1]]);
      line += chunk.length;
    }
  }
  return [...found].map(([schemeId, spans]) => ({ schemeId, spans })).sort((a, b) => b.spans.length - a.spans.length);
};
