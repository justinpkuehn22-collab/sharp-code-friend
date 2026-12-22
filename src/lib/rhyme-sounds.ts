// Approximate sounds of English line endings, from spelling alone.
// Good enough to hear that "night" and "bright" rhyme perfectly, "night" and "life"
// share a vowel (slant), and "hold it" and "moment" rhyme across two syllables.

export type RhymeKind = "perfect" | "multi" | "slant" | "consonance";

// Strongest first
export const rhymeKindOrder: RhymeKind[] = ["perfect", "multi", "slant", "consonance"];

export const rhymeKindLabels: Record<RhymeKind, string> = {
  perfect: "Perfect rhyme",
  multi: "Multi-syllable rhyme",
  slant: "Slant rhyme",
  consonance: "Consonance",
};

export const rhymeKindHints: Record<RhymeKind, string> = {
  perfect: "Same vowel and same sound after it: night / bright",
  multi: "Two or more syllables echo: hold it / moment",
  slant: "Same vowel, different ending: night / life",
  consonance: "Different vowel, same closing consonants: heart / hurt",
};

interface Syllable {
  vowel: string; // sound class, e.g. "AI", "OH", "IH"
  after: string; // consonant sound that follows, up to the next vowel
}

export interface Ending {
  stressed: string; // the last stressed vowel sound
  stressedAfter: string; // consonants right after it
  tail: Syllable[]; // unstressed syllables after it (possibly from a small word like "it")
  coda: string; // final consonant sound of the line
  plural: boolean; // ends on a plural or possessive "s", which may be ignored
  open: boolean; // the last syllable is a bare "ee" ("me", "memory")
}

// Small words that lean on the word before them at a line end ("hold it", "show 'em")
const clitics = new Set(["it", "em", "a", "an", "the", "of", "to"]);

// Main (stressed) vowel for words spelling can't predict
const exceptions: Record<string, string> = {
  they: "AY", grey: "AY", prey: "AY", obey: "AY", whey: "AY", hey: "AY", convey: "AY", survey: "AY",
  you: "OO", through: "OO", to: "OO", do: "OO", who: "OO", two: "OO", shoe: "OO", lose: "OO", move: "OO", prove: "OO", whose: "OO",
  soul: "OH", though: "OH", dough: "OH", both: "OH", most: "OH", post: "OH", ghost: "OH", host: "OH", over: "OH", only: "OH", open: "OH", go: "OH", so: "OH", no: "OH",
  love: "UH", above: "UH", glove: "UH", dove: "UH", come: "UH", some: "UH", done: "UH", none: "UH", one: "UH", won: "UH", son: "UH", blood: "UH", flood: "UH", mother: "UH", brother: "UH", other: "UH", nothing: "UH", money: "UH", honey: "UH", young: "UH", touch: "UH", enough: "UH", rough: "UH", tough: "UH",
  give: "IH", live: "IH", been: "IH", forgive: "IH", river: "IH", given: "IH", women: "IH", busy: "IH",
  heart: "AR", hearth: "AR",
  were: "ER", word: "ER", words: "ER", world: "ER", work: "ER", worth: "ER", heard: "ER", learn: "ER", earth: "ER", search: "ER",
  eye: "AI", eyes: "AI", lie: "AI", die: "AI", tie: "AI", lies: "AI", cries: "AI", skies: "AI", tries: "AI", goodbye: "AI", goodbyes: "AI", buy: "AI",
  said: "EH", says: "EH", friend: "EH", friends: "EH", head: "EH", dead: "EH", bread: "EH", read: "EH", spread: "EH", thread: "EH", breath: "EH", death: "EH", ready: "EH", heaven: "EH", weather: "EH", heavy: "EH", meant: "EH", any: "EH", many: "EH", never: "EH", ever: "EH", every: "EH", clever: "EH", seven: "EH", forever: "EH", whatever: "EH", together: "EH",
  wind: "IH",
  could: "UU", would: "UU", should: "UU", good: "UU", wood: "UU", stood: "UU", hood: "UU", foot: "UU", look: "UU", book: "UU", took: "UU", put: "UU", full: "UU", pull: "UU",
  now: "OW", how: "OW", cow: "OW", vow: "OW", allow: "OW", brow: "OW", plow: "OW",
  down: "OW", town: "OW", crown: "OW", gown: "OW", frown: "OW", drown: "OW", brown: "OW", clown: "OW",
  where: "AIR", there: "AIR", their: "AIR", wear: "AIR", bear: "AIR", swear: "AIR", pear: "AIR",
  your: "OR", yours: "OR", four: "OR", pour: "OR", door: "OR", floor: "OR", poor: "OR", war: "OR", warm: "OR",
  bough: "OW", aloud: "OW", proud: "OW", unbowd: "OW", unbowed: "OW", bowed: "OW", allowed: "OW", nowhere: "OH",
  gone: "AW", on: "AW", upon: "AW", dawn: "AW", great: "AY", break: "AY", steak: "AY",
  toll: "OH", scroll: "OH", roll: "OH", stroll: "OH", control: "OH", woe: "OH", foe: "OH",
  replied: "AI", denied: "AI", tried: "AI", cried: "AI", died: "AI", lied: "AI", tied: "AI", dried: "AI", fried: "AI", spied: "AI", relied: "AI", applied: "AI", implied: "AI", supplied: "AI",
  replies: "AI", denies: "AI", dies: "AI", flies: "AI", spies: "AI", dries: "AI", relies: "AI", ties: "AI", pies: "AI", supplies: "AI",
  reply: "AI", deny: "AI", apply: "AI", supply: "AI", imply: "AI", rely: "AI", defy: "AI",
  overhead: "EH", ahead: "EH", instead: "EH", everywhere: "AIR", anywhere: "AIR",
  what: "UH", was: "UH", want: "AA", water: "AW", father: "AA",
};

// Two-syllable words stressed on the end ("a-LONE", "be-LIEVE", "to-NIGHT")
const unstressedPrefix = /^(a|be|de|re|un|in|en|em|ex|pre|for|to|ad|al|con|dis|mis|sur|ob|per|up|with)(?=[a-z]{2,})/;
const finalStress = new Set([
  "divine", "serene", "complete", "surmise", "surprise", "machine", "parade", "brigade", "supreme", "extreme", "sincere", "severe", "desire", "polite", "escape", "erase", "guitar", "hotel", "goodnight", "reply", "deny", "apply", "supply", "imply", "suffice", "possessed", "possessd", "command", "control", "compare", "correct", "collapse", "obscene",
  "understand", "misunderstand", "underneath", "overcome", "overhead", "overthrow", "disappear", "afternoon", "anymore", "nevermore", "evermore", "unaware", "unafraid", "entertain", "defy", "rely",
  "goodbye", "goodbyes", "tonight", "today", "hello", "okay", "inside", "outside", "myself", "yourself", "himself", "herself",
  "upon", "until", "unless", "within", "without", "despite", "cannot", "alright", "alone", "above", "again", "away", "awake",
]);
const firstStress = new Set(["every", "after", "answer", "anger", "ember", "enter", "empty", "even", "evening", "open", "over", "only", "under", "other", "ever", "never", "any", "many", "money", "honey", "river", "weather", "heaven", "heavy", "ready", "promise", "prison", "pressure", "perfect", "person", "pretty", "purpose", "constant", "comfort", "conscience", "distance", "silence", "sudden", "summer", "winter", "water", "father", "mother", "brother", "sister", "other", "nothing", "something", "candle", "angel", "angels", "anchor", "ashes", "image", "into", "onto", "endless", "restless", "reckless", "rebel", "record", "deadly", "devil", "demon", "precious", "presence", "present", "prayer", "tender", "temple"]);

// Endings that pull the stress further back ("e-LEC-tri-ci-ty" -> "-CI-ty")
const antepenultSuffix = /(ity|ety|ible|able|ence|ance|ent|ant|ous|ful|less|ness|ial|ian|y)$/;

const stressIndexFor = (word: string, count: number): number => {
  if (count <= 1) return 0;
  if (finalStress.has(word)) return count - 1;
  if (count === 2) {
    if (firstStress.has(word)) return 0;
    return unstressedPrefix.test(word) ? 1 : 0;
  }
  if (/(ity|ety)$/.test(word)) return Math.max(0, count - 3);
  if (/(tion|sion|cian|ic|ical)$/.test(word)) return count - 2;
  if (antepenultSuffix.test(word)) return Math.max(0, count - 3);
  return count - 2;
};

const longVowel: Record<string, string> = { a: "AY", e: "EE", i: "AI", o: "OH", u: "OO" };
const shortVowel: Record<string, string> = { a: "AE", e: "EH", i: "IH", o: "AA", u: "UH" };

// Sound class for a vowel spelling in its context
const vowelSound = (g: string, next: string, nextNext: string, word: string, atEnd: boolean, magicE: boolean, openBefore: boolean): string => {
  // A silent "e" after r: "fire", "share", "more", "here", "pure"
  if (magicE && next === "r") return { a: "AIR", e: "EER", i: "IRE", y: "IRE", o: "OR", u: "OOR" }[g] ?? "ER";
  // Other r-coloured vowels: "star", "storm", "her", "bird", "turn", "learn"
  if (next === "r" && !/[aeiouy]/.test(nextNext)) {
    if (g === "a") return "AR";
    if (g === "o" || g === "oa" || g === "oo" || g === "ou") return "OR";
    if (g === "ea") return atEnd || nextNext === "" ? "EER" : "ER";
    if (g === "e" || g === "i" || g === "u") return "ER";
    if (g === "ai") return "AIR";
    if (g === "ee" || g === "ie") return "EER";
  }
  if (g === "igh") return "AI";
  if (g === "eigh") return "AY";
  if (g === "ai" || g === "ay" || g === "ei") return "AY";
  if (g === "ey") return word.length > 4 ? "EE" : "AY";
  if (g === "ee" || g === "ie" || g === "ea") return "EE";
  if (g === "oa" || g === "oe") return "OH";
  if (g === "oo" || g === "ew" || g === "ue" || g === "ui") return "OO";
  if (g === "oi" || g === "oy") return "OY";
  if (g === "au" || g === "aw") return "AW";
  if (g === "ou") return next === "g" && nextNext === "h" ? "AW" : "OW";
  if (g === "ow") return atEnd || next === "n" ? "OH" : "OW";
  if (g === "ye") return "AI";
  if (g === "y") return atEnd ? (word.length <= 4 ? "AI" : "EE") : "IH";
  if (g.length > 1) return shortVowel[g[0]] ?? "UH";
  // Single letters: long with a silent "e", at the end of a short word, or before a single consonant and another vowel
  if (magicE || (atEnd && word.length <= 3) || openBefore) return longVowel[g] ?? "UH";
  if (g === "o" && next === "l" && /[dt]/.test(nextNext)) return "OH"; // hold, bolt
  if (g === "a" && next === "l" && /[lkt]/.test(nextNext)) return "AW"; // all, walk, salt
  if (g === "i" && /^(nd|ld)$/.test(next + nextNext)) return "AI"; // mind, wild
  return shortVowel[g] ?? "UH";
};

// Consonant spelling to sound
const consonantSound = (letters: string): string =>
  letters
    .replace(/gh/g, "")
    .replace(/ck/g, "k")
    .replace(/ph/g, "f")
    .replace(/c(?=[eiy])/g, "s")
    .replace(/c/g, "k")
    .replace(/q/g, "k")
    .replace(/x/g, "ks")
    .replace(/dge/g, "j")
    .replace(/(.)\1+/g, "$1");

// Splits a word into syllables: each a vowel sound plus the consonants after it
// Words whose spelling hides their sound completely
const respelled: Record<string, string> = { eyes: "ies", hour: "ower", hours: "owers", our: "ower", ours: "owers", choir: "kwire", choirs: "kwires", oer: "ore" };
// "-ed" that keeps its own syllable
const spokenEd = new Set(["hundred", "kindred", "hatred", "sacred", "naked", "wicked", "beloved", "crooked", "ragged", "rugged", "learned", "blessed"]);

export const syllables = (rawWord: string): Syllable[] => {
  let word = rawWord.toLowerCase().replace(/[^a-z]/g, "");
  if (!word) return [];
  word = respelled[word] ?? word;
  // A silent "-ed" is just a "d" or "t" on the end: "unfurled", "passed", "hoped"
  if (/[^aeioudt]ed$/.test(word) && word.length > 4 && !spokenEd.has(word)) {
    let stem = word.slice(0, -1);
    if (/[^aeiouy]{2}e$/.test(stem) && !/[cg]e$/.test(stem) && !/[bdfgkpstz]le$/.test(stem)) stem = stem.slice(0, -1);
    if (/[aeo]ye$/.test(stem)) stem = stem.slice(0, -1);
    const parts = syllables(stem);
    const last = parts[parts.length - 1];
    if (last) last.after += /(ss|sh|ch|k|p|f|x|c)e?$/.test(stem) ? "t" : "d";
    return parts;
  }
  // A leading "y" before a vowel is a consonant ("you", "yours", "yearn")
  const spelled = word.replace(/^y(?=[aeiou])/, "j");
  word = spelled;
  // Silent final "e" ("life", "stone", "lines"), but not "-le" ("table") or "ee"/"ye"
  const silentE = word.length > 2 && /[^aeiouy]es?$/.test(word) && !/[^aeiouy]les?$/.test(word) && !/(ee|ye)s?$/.test(word);
  let body = word;
  if (silentE) body = word.replace(/ces?$/, (m) => (m.endsWith("s") ? "ss" : "s")).replace(/ges?$/, (m) => (m.endsWith("s") ? "js" : "j")).replace(/es?$/, (m) => (m === "es" ? "s" : ""));
  // Vowel pairs that are really two syllables ("vi-o-lence", "cre-ate")
  const parts = body.match(/[^aeiouy]+|igh|eigh|ye(?=s?$)|[ae]w(?![aeiouy])|ow(?!a)|ia|io|eo|iu|ua|uo|[aeiouy]{1,2}/g) ?? [];
  // Re-split pairs that are two syllables
  const tokens: string[] = [];
  for (const p of parts) {
    if (/^(ia|io|eo|iu|ua|uo)$/.test(p)) tokens.push(p[0], p[1]);
    else tokens.push(p);
  }
  const result: Syllable[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const isVowel = /^[aeiouy]/.test(t) || t === "igh" || t === "eigh";
    if (!isVowel) {
      if (result.length > 0) result[result.length - 1].after += t;
      continue;
    }
    const next = tokens[i + 1] ?? "";
    const afterNext = tokens[i + 2] ?? "";
    const nextIsConsonant = next !== "" && !/^[aeiouy]/.test(next);
    const isLastVowel = tokens.slice(i + 1).every((p) => !/^[aeiouy]/.test(p) && p !== "igh");
    const magicE = silentE && isLastVowel && next.length === 1;
    // "mo-ment", "bro-ken", "si-lence": one consonant, then another vowel (but not before v: "never", "river")
    const openBefore =
      (nextIsConsonant && next.length === 1 && next !== "v" && next !== "x" && /^[aeiouy]/.test(afterNext) && !isLastVowel) ||
      (/^[aeiou]$/.test(next) && t.length === 1);
    result.push({
      vowel: vowelSound(t, next[0] ?? "", next[1] ?? afterNext[0] ?? "", word, i === tokens.length - 1, magicE, openBefore),
      after: "",
    });
  }
  return result.map((s) => ({ ...s, after: consonantSound(s.after) }));
};

const words = (line: string): string[] =>
  line
    .toLowerCase()
    .replace(/[’]/g, "'")
    .split(/[\s—–-]+/)
    .map((w) => w.replace(/[^a-z']/g, "").replace(/'s$/, "s").replace(/'/g, ""))
    .filter(Boolean);

// Plural or possessive "s" doesn't break a rhyme ("score" / "yours"), but the "s" in
// "race" or "kiss" is part of the word
const isPlural = (w: string) => /[^s]s$/.test(w) && !/(us|is|as|os|ss)$/.test(w);
const dropS = (c: string) => c.replace(/s$/, "");

// The sound of a line's ending, from its last stressed vowel onwards
export const lineEnding = (line: string): Ending | null => {
  const ws = words(line);
  if (ws.length === 0) return null;
  let last = ws[ws.length - 1];
  const tailWords: string[] = [];
  // "hold it": the stress sits on the word before the small one
  if (ws.length >= 2 && clitics.has(last)) {
    tailWords.push(last);
    last = ws[ws.length - 2];
  }
  const syl = syllables(last);
  if (syl.length === 0) return null;
  const s = stressIndexFor(last, syl.length);
  const known = exceptions[last];
  if (known) syl[s] = { ...syl[s], vowel: known };
  const tail = [...syl.slice(s + 1), ...tailWords.flatMap(syllables)];
  const all = [syl[s], ...tail];
  const final = all[all.length - 1];
  return {
    stressed: syl[s].vowel,
    stressedAfter: syl[s].after,
    tail,
    coda: final.after,
    plural: isPlural(ws[ws.length - 1]),
    open: final.after === "" && final.vowel === "EE",
  };
};

// Unstressed vowels blur together in speech
const soundKey = (e: Ending, drop: boolean) => {
  const parts = [e.stressedAfter, ...e.tail.map((t) => t.after)];
  if (drop) parts[parts.length - 1] = dropS(parts[parts.length - 1]);
  return parts.join("@");
};
const variants = (e: Ending, of: (drop: boolean) => string) => (e.plural ? [of(false), of(true)] : [of(false)]);
const sameWithPlurals = (a: string[], b: string[]) => a.some((x) => b.includes(x));
const codas = (e: Ending) => variants(e, (drop) => (drop ? dropS(e.coda) : e.coda));

export const classifyRhyme = (a: Ending, b: Ending): RhymeKind | null => {
  const sameVowel = a.stressed === b.stressed;
  const sameLength = a.tail.length === b.tail.length;
  if (sameVowel && sameLength && sameWithPlurals(variants(a, (d) => soundKey(a, d)), variants(b, (d) => soundKey(b, d)))) return "perfect";
  if (sameVowel && sameLength && a.tail.length >= 1) return "multi";
  // Both run past the stressed syllable and land on the same sound ("silence" / "violence")
  if (sameVowel && a.tail.length >= 1 && b.tail.length >= 1 && sameWithPlurals(codas(a), codas(b))) return "multi";
  if (sameVowel && sameLength) return "slant";
  // Same vowel, one ending a syllable longer ("night" / "frighten")
  if (sameVowel && Math.abs(a.tail.length - b.tail.length) === 1 && a.stressedAfter === b.stressedAfter && a.stressedAfter !== "") return "slant";
  // A long word's last "-y" leaning up to meet a full "ee" ("me" / "immortality")
  if (a.open && b.open && Math.min(a.tail.length, b.tail.length) === 0 && Math.max(a.tail.length, b.tail.length) >= 2) return "slant";
  // Different vowels, same closing consonants ("heart" / "hurt", "mind" / "sound")
  if (!sameVowel && sameLength && sameWithPlurals(codas(a).filter((c) => c.length >= 2), codas(b).filter((c) => c.length >= 2))) return "consonance";
  return null;
};
