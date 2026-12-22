// A game of lines against a dead poet: they give a line, you find the one that answers it.
import { famousPoems, type FamousPoem } from "@/data/famous-poems";
import { poemStudies } from "@/data/poem-study";
import { lastWord } from "@/lib/rhyme";

export interface DuelMove {
  poem: FamousPoem;
  given: string[]; // what the poet plays, ending just before the answer
  answer: string;
  options: string[];
}
export interface Opponent {
  poet: string;
  style: string;
}

export const opponents: Opponent[] = [
  { poet: "Emily Dickinson", style: "Short lines, sly rhymes" },
  { poet: "Edgar Allan Poe", style: "Falls in love with one sound" },
  { poet: "Lord Byron", style: "All charm, perfect rhymes" },
  { poet: "John Keats", style: "Long, rich lines" },
  { poet: "William Shakespeare", style: "Makes you wait for the rhyme" },
];

const end = (l: string) => (lastWord(l) ?? "").replace(/[^a-z]/gi, "").toLowerCase();

interface Pair {
  poem: FamousPoem;
  given: string[];
  answer: string;
}
const pairsFor = (poet: string): Pair[] =>
  famousPoems
    .filter((p) => p.poet === poet)
    .flatMap((poem) => {
      const letters = poemStudies[poem.id].scheme.split("/");
      const stanzas = poem.text.split(/\n\s*\n/).map((s) => s.split("\n").filter((l) => l.trim()));
      return stanzas.flatMap((lines, s) =>
        lines.flatMap((line, i) => {
          const letter = letters[s]?.[i];
          if (!letter || !/[A-Z]/.test(letter)) return [];
          // The line it rhymes with, no more than three back
          const back = [1, 2, 3].find((k) => letters[s][i - k] === letter);
          if (!back || end(lines[i - back]) === end(line)) return [];
          return [{ poem, given: lines.slice(i - back, i), answer: line }];
        }),
      );
    });

const shuffle = <T,>(items: T[], random: () => number): T[] => items.map((v) => [random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

export const duel = (poet: string, moves = 7, random: () => number = Math.random): DuelMove[] => {
  const pairs = pairsFor(poet);
  const seen = new Set<string>();
  const picked = shuffle(pairs, random).filter((p) => !seen.has(p.answer) && seen.add(p.answer)).slice(0, moves);
  return picked.map((p) => {
    // Wrong answers are real lines by the same poet, about as long, with other endings
    const near = shuffle(pairs, random)
      .map((o) => o.answer)
      .filter((l, i, all) => l !== p.answer && end(l) !== end(p.answer) && !p.given.includes(l) && all.indexOf(l) === i)
      .sort((a, b) => Math.abs(a.length - p.answer.length) - Math.abs(b.length - p.answer.length))
      .slice(0, 5);
    return { poem: p.poem, given: p.given, answer: p.answer, options: shuffle([p.answer, ...shuffle(near, random).slice(0, 2)], random) };
  });
};

export const constraints = [
  "No adjectives.",
  "End on a question.",
  "Never say what it's about.",
  "One real street name.",
  "Write to one person, by name.",
  "One sentence, however long.",
  "Something in it has to break.",
  "No word longer than two syllables.",
  "Put a sound in every stanza.",
  "The last line repeats the first, with one word changed.",
  "Nobody says \"love\".",
  "Every line starts with the same word.",
];
