// Poems from the greats, each paired with a new writing idea drawn from its themes,
// for the "Need a spark?" section.
import type { Mood } from "@/data/poems";
import { masterExamples } from "@/data/master-examples";
import { worldPoems } from "@/data/world-poems";
import { themeProfile } from "@/lib/poem-themes";
import { seedOf, shuffled } from "@/lib/critique-coach";
import { spineName } from "@/lib/world-shelf";

export interface GreatPoem {
  key: string;
  title: string;
  poet: string;
  shortName: string; // how the prompt refers to the poet: Bashō, Li Bai, Dickinson
  detail: string; // year, or language and dates
  lines: string; // what's shown on the card (English)
  original?: { text: string; lang: string; rtl?: boolean };
  lesson: string; // what the poet does, in a sentence or two
  themes: string[];
  // How it goes on the shelf
  save: { title: string; author: string; content: string; tags?: string[] };
  kind: "master" | "world";
  masterId?: string;
}

// Which mood a new poem in that theme belongs to
export const themeMood: Record<string, Mood> = {
  love: "love",
  heartbreak: "heartbreak",
  grief: "grief",
  longing: "longing",
  home: "family",
  night: "reflection",
  nature: "reflection",
  sea: "reflection",
  time: "reflection",
  anger: "anger",
  hope: "hope",
  self: "reflection",
  conflict: "anger",
};

// Ideas for a new poem on a theme, written to borrow the great poet's angle; {poet} is filled in
const sparks: Record<string, string[]> = {
  love: [
    "Write a love poem using only objects from one room, the way {poet} lets things carry the feeling.",
    "Describe someone you love by one habit of theirs, and never use the word love. {poet} would approve.",
  ],
  heartbreak: [
    "Write the poem you'd leave in a drawer after it ended. Answer {poet}: what did your heartbreak look like?",
    "List what you kept after the breakup and what each thing still says, in {poet}'s spirit.",
  ],
  grief: [
    "Write to someone you lost, describing only what they left behind, as {poet} lets objects hold the grief.",
    "Pick one ordinary day after a loss and write it hour by hour. {poet} shows how small details carry it.",
  ],
  longing: [
    "Write to a place you can't go back to. {poet} longed from far away; where is your far away?",
    "Write a letter you'll never send, ending on the image you miss most, after {poet}.",
  ],
  home: [
    "Write about the house you grew up in, through one room only, the way {poet} builds a world from one scene.",
    "Write about a family member using their hands: what they built, held or fixed. {poet} would start there.",
  ],
  night: [
    "Write a poem set at 3 a.m., when the only light is a screen or the moon, in conversation with {poet}.",
    "Start with what you can hear at night when you can't sleep. {poet} lets the dark do the talking.",
  ],
  nature: [
    "Go outside and write five lines about one thing you can touch. Then let it stand for something, as {poet} does.",
    "Write about a season changing in Arizona heat, using {poet}'s eye for the small and exact.",
  ],
  sea: [
    "Write about water: a pool, a storm, a river you've stood beside. Let it mean what {poet} makes water mean.",
  ],
  time: [
    "Write to yourself ten years from now, built on one image, the way {poet} makes time visible.",
    "Write about a clock, calendar or birthday that changed how you saw time. {poet} would begin with the object.",
  ],
  anger: [
    "Write an angry poem where the anger becomes a thing that grows, like {poet}'s.",
    "Write what you didn't say in the argument, in short lines that hit hard. Borrow {poet}'s heat.",
  ],
  hope: [
    "Turn hope into a creature or a light and follow it for a whole poem, as {poet} does.",
    "Write about the moment something turned around for you, ending on an image, not an explanation. {poet} style.",
  ],
  self: [
    "Write a self-portrait in a mirror that isn't a mirror: a window, a puddle, a phone screen. {poet} would.",
    "Write a poem that begins 'I am' and only uses things you can see, answering {poet}.",
  ],
  conflict: [
    "Write about feeling trapped, using one cage-like object from your real life, as {poet} does with bars.",
  ],
};
const fallback = ["Take one line of {poet}'s and write the poem that comes after it, in your own voice."];

const topThemes = (text: string) =>
  [...themeProfile(text).themes.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t).slice(0, 3);

const firstLines = (text: string, n: number) => text.split("\n").filter((l) => l.trim()).slice(0, n).join("\n");

export const greatPoems: GreatPoem[] = [
  ...masterExamples.map<GreatPoem>((m) => ({
    key: `master-${m.id}`,
    title: m.poem,
    poet: m.poet,
    shortName: m.poet.split(/[\s,]+/).filter(Boolean).pop() ?? m.poet,
    detail: String(m.year),
    lines: m.lines,
    lesson: m.lesson,
    themes: topThemes(`${m.poem}\n${m.lines}\n${m.lesson}`),
    save: { title: m.poem, author: m.poet, content: m.lines, tags: ["excerpt"] },
    kind: "master",
    masterId: m.id,
  })),
  ...worldPoems.map<GreatPoem>((w) => ({
    key: `world-${w.id}`,
    title: w.title,
    poet: w.poet,
    shortName: spineName(w),
    detail: `${w.language} · ${w.dates}`,
    lines: firstLines(w.translation, 8),
    original: { text: firstLines(w.original, 8), lang: w.lang, rtl: w.rtl },
    lesson: w.note,
    themes: topThemes(`${w.title}\n${w.translation}`),
    save: { title: w.title, author: w.poet, content: w.translation },
    kind: "world",
  })),
];

export interface GreatSpark {
  poem: GreatPoem;
  theme: string | null;
  mood: Mood;
  prompt: string;
}

// The writing idea for one great poem; variation picks a different idea for the same poem
export const sparkFor = (poem: GreatPoem, variation = 0): GreatSpark => {
  const theme = poem.themes.find((t) => sparks[t]) ?? null;
  const options = theme ? sparks[theme] : fallback;
  const prompt = options[(seedOf(poem.key) + variation) % options.length].replace(/\{poet\}/g, poem.shortName);
  return { poem, theme, mood: theme ? themeMood[theme] : "reflection", prompt };
};

// Today's rotation: a different order each day, reshuffled on request
export const rotation = (seed: number, count = 10): GreatSpark[] =>
  shuffled(greatPoems, seed).slice(0, count).map((p) => sparkFor(p, seed));
