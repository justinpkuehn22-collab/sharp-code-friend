// Passages from great poems, world poems and famous novels, for the "From the greats" row.
import { masterExamples } from "@/data/master-examples";
import { worldPoems } from "@/data/world-poems";
import { bookLines } from "@/data/book-lines";
import { famousPoems } from "@/data/famous-poems";
import { songLines } from "@/data/song-lines";
import { listenUrl, lyricsUrl, modernSongs } from "@/data/modern-songs";
import { themeProfile } from "@/lib/poem-themes";
import { shuffled } from "@/lib/critique-coach";
import { spineName } from "@/lib/world-shelf";

export interface Great {
  key: string;
  kind: "poem" | "world" | "book" | "song";
  themes: string[]; // what it's about, strongest first
  title: string;
  poet: string;
  shortName: string; // Bashō, Li Bai, Dickinson
  detail: string; // year, or language and dates
  lines: string; // English
  original?: { text: string; lang: string; rtl?: boolean };
  note: string;
  save: { title: string; author: string; content: string; tags?: string[] };
  masterId?: string;
  // Songs whose words aren't printed here: where to listen and read them
  links?: { listen: string; lyrics: string };
  extraThemes?: string[];
}

const firstLines = (text: string, n: number) => text.split("\n").filter((l) => l.trim()).slice(0, n).join("\n");
const lastName = (name: string) => name.split(/[\s,]+/).filter(Boolean).pop() ?? name;

const themesOf = (text: string) =>
  [...themeProfile(text).themes.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t).slice(0, 3);

export const greats: Great[] = [
  ...masterExamples.map<Omit<Great, "themes">>((m) => ({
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
  ...famousPoems.map<Omit<Great, "themes">>((f) => ({
    key: `famous-${f.id}`,
    kind: "poem",
    title: f.title,
    poet: f.poet,
    shortName: lastName(f.poet),
    detail: f.excerpt ? `${f.year} · from the poem` : String(f.year),
    lines: firstLines(f.text, 8),
    note: f.note,
    save: { title: f.title, author: f.poet, content: f.text, tags: f.excerpt ? ["excerpt"] : undefined },
  })),
  ...worldPoems.map<Omit<Great, "themes">>((w) => ({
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
  ...bookLines.map<Omit<Great, "themes">>((b) => ({
    key: `book-${b.id}`,
    kind: "book",
    title: b.book,
    poet: b.author,
    shortName: lastName(b.author),
    detail: `${b.year} · ${b.form ?? "novel"}`,
    lines: b.line,
    note: b.note,
    save: { title: `From ${b.book.replace(/\s*\(.*\)/, "")}`, author: b.author, content: b.line, tags: ["book"] },
  })),
  ...songLines.map<Omit<Great, "themes">>((s) => ({
    key: `song-${s.id}`,
    kind: "song",
    title: s.song,
    poet: s.artist,
    shortName: s.artist.split(/,| sung by | & /)[0].trim(),
    detail: `${s.year} · song`,
    lines: s.line,
    note: s.note,
    save: { title: s.song, author: s.artist, content: s.line, tags: ["song"] },
  })),
  ...modernSongs.map<Omit<Great, "themes">>((m) => ({
    key: `modern-${m.id}`,
    kind: "song",
    title: m.song,
    poet: m.artist,
    shortName: m.artist,
    detail: `${m.year} · song`,
    lines: "",
    note: m.note,
    save: { title: m.song, author: m.artist, content: `${m.note}\n\nListen: ${listenUrl(m)}`, tags: ["song"] },
    links: { listen: listenUrl(m), lyrics: lyricsUrl(m) },
    extraThemes: m.themes,
  })),
].map((g) => ({ ...g, themes: [...new Set([...(g.extraThemes ?? []), ...themesOf(`${g.title}\n${g.lines}\n${g.note}`)])].slice(0, 3) }));

export type Category = "all" | "poems" | "world" | "books" | "songs";
export const categories: Array<{ id: Category; label: string }> = [
  { id: "all", label: "Everything" },
  { id: "poems", label: "Poems" },
  { id: "world", label: "World poems" },
  { id: "books", label: "Books" },
  { id: "songs", label: "Songs" },
];
const kindsFor: Record<Category, Great["kind"][]> = {
  all: ["poem", "book", "song", "world"],
  poems: ["poem"],
  world: ["world"],
  books: ["book"],
  songs: ["song"],
};

// The themes worth offering as quick filters: ones at least a few passages share
export const themeCounts = (list: Great[] = greats): Array<[string, number]> => {
  const counts = new Map<string, number>();
  for (const g of list) for (const t of g.themes) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]);
};

// A mix of the chosen kinds, in a new order each day (or on request), taking turns by kind
export const rotation = (seed: number, count = 12, category: Category = "all", theme: string | null = null): Great[] => {
  const pool = greats.filter((g) => kindsFor[category].includes(g.kind) && (!theme || g.themes.includes(theme)));
  const lists = kindsFor[category].map((k) => shuffled(pool.filter((g) => g.kind === k), seed));
  const out: Great[] = [];
  for (let i = 0; out.length < count && lists.some((l) => l[i]); i++) for (const l of lists) if (l[i] && out.length < count) out.push(l[i]);
  return out;
};
