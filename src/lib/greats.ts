// Passages from great poems, world poems and famous novels, for the "From the greats" row.
import { masterExamples } from "@/data/master-examples";
import { worldPoems } from "@/data/world-poems";
import { bookLines } from "@/data/book-lines";
import { shuffled } from "@/lib/critique-coach";
import { spineName } from "@/lib/world-shelf";

export interface Great {
  key: string;
  kind: "poem" | "world" | "book";
  title: string;
  poet: string;
  shortName: string; // Bashō, Li Bai, Dickinson
  detail: string; // year, or language and dates
  lines: string; // English
  original?: { text: string; lang: string; rtl?: boolean };
  note: string;
  save: { title: string; author: string; content: string; tags?: string[] };
  masterId?: string;
}

const firstLines = (text: string, n: number) => text.split("\n").filter((l) => l.trim()).slice(0, n).join("\n");
const lastName = (name: string) => name.split(/[\s,]+/).filter(Boolean).pop() ?? name;

export const greats: Great[] = [
  ...masterExamples.map<Great>((m) => ({
    key: `master-${m.id}`,
    kind: "poem",
    title: m.poem,
    poet: m.poet,
    shortName: lastName(m.poet),
    detail: String(m.year),
    lines: m.lines,
    note: m.lesson,
    save: { title: m.poem, author: m.poet, content: m.lines, tags: ["excerpt"] },
    masterId: m.id,
  })),
  ...worldPoems.map<Great>((w) => ({
    key: `world-${w.id}`,
    kind: "world",
    title: w.title,
    poet: w.poet,
    shortName: spineName(w),
    detail: `${w.language} · ${w.dates}`,
    lines: firstLines(w.translation, 8),
    original: { text: firstLines(w.original, 8), lang: w.lang, rtl: w.rtl },
    note: w.note,
    save: { title: w.title, author: w.poet, content: w.translation },
  })),
  ...bookLines.map<Great>((b) => ({
    key: `book-${b.id}`,
    kind: "book",
    title: b.book,
    poet: b.author,
    shortName: lastName(b.author),
    detail: `${b.year} · novel`,
    lines: b.line,
    note: b.note,
    save: { title: `From ${b.book.replace(/\s*\(.*\)/, "")}`, author: b.author, content: b.line, tags: ["book"] },
  })),
];

// A mix of poems, world poems and book lines, in a new order each day (or on request)
export const rotation = (seed: number, count = 12): Great[] => {
  const byKind = (k: Great["kind"]) => shuffled(greats.filter((g) => g.kind === k), seed);
  const lists = [byKind("poem"), byKind("book"), byKind("world")];
  const out: Great[] = [];
  for (let i = 0; out.length < count && lists.some((l) => l[i]); i++) for (const l of lists) if (l[i] && out.length < count) out.push(l[i]);
  return out;
};
