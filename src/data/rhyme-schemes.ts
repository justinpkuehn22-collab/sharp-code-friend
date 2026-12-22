// The rhyme school: each scheme with what it feels like, where it came from and a real
// example. `cycle` drives the live form guide at the writer's desk.
export interface RhymeScheme {
  id: string;
  name: string;
  pattern: string; // shown as coloured tiles; "/" between stanzas, "x" no rhyme, "R" refrain
  feel: string; // one line
  why: string;
  history: string;
  useWhen: string;
  // A stanza or two from a famous poem, or a passage of its own
  example: { poemId: string; from: number; to: number } | { title: string; poet: string; year: number; text: string; scheme: string };
  // How the pattern runs down a poem, for the form guide. Lower-case letters are carried
  // over from the stanza before; null when there's nothing to check.
  cycle: { stanza: string; chain?: "rubaiyat" | "terza"; lines?: number } | null;
  recipe: string; // the instructions, in a breath
  family: "Short stanzas" | "Whole poems" | "Without rhyme";
}

export const rhymeSchemes: RhymeScheme[] = [
  {
    id: "couplet",
    name: "Couplets",
    pattern: "AABB",
    feel: "Quick, certain, punchy.",
    why: "The answer comes one line after the question, so every pair feels finished. That makes it perfect for jokes, verdicts and stories that need to keep moving, and risky for doubt, because couplets always sound sure of themselves.",
    history: "Chaucer brought it into English in the 1300s. It's also the default engine of rap: two bars, one rhyme.",
    useWhen: "you want to land a punch, tell a story fast, or sound certain.",
    example: { poemId: "housman-athlete", from: 1, to: 8 },
    cycle: { stanza: "AABB" },
    recipe: "Lines 1 and 2 rhyme, then lines 3 and 4. New sounds each time.",
    family: "Short stanzas",
  },
  {
    id: "alternating",
    name: "Alternating rhyme",
    pattern: "ABAB",
    feel: "Balanced, musical, forward-moving.",
    why: "Every rhyme makes you wait one line. That small delay pulls the reader down the page, and the two sounds can stand for two sides of an idea: light and dark, then and now.",
    history: "The most common stanza in English. With five-beat lines it's called the elegiac stanza, after Gray's Elegy.",
    useWhen: "you have two ideas to weave together, or want a poem that sings without sounding like a jingle.",
    example: { poemId: "henley-invictus", from: 1, to: 4 },
    cycle: { stanza: "ABAB" },
    recipe: "Lines 1 and 3 rhyme, lines 2 and 4 rhyme.",
    family: "Short stanzas",
  },
  {
    id: "ballad",
    name: "Ballad rhyme",
    pattern: "xAxA",
    feel: "Plain, honest, singable.",
    why: "Only half the lines rhyme, so you can say what you mean on the free ones. It sounds like talking that happens to be a song.",
    history: "Folk ballads and hymns. It's Emily Dickinson's home base, and still the shape of countless pop and country verses.",
    useWhen: "you want rhyme but keep twisting sentences to get it. This frees up half your lines.",
    example: { poemId: "keats-belle-dame", from: 1, to: 8 },
    cycle: { stanza: "xAxA" },
    recipe: "Only lines 2 and 4 rhyme. Say anything you like on 1 and 3.",
    family: "Short stanzas",
  },
  {
    id: "enclosed",
    name: "Enclosed rhyme",
    pattern: "ABBA",
    feel: "Held, inward, reflective.",
    why: "The middle pair hugs together while the outer pair waits. By the time line 4 answers line 1, you've half forgotten it, so the rhyme arrives like a memory.",
    history: "The first half of an Italian sonnet is two of these. Tennyson used it for all of In Memoriam, his long poem of grief for a friend.",
    useWhen: "you're writing about memory, secrets, or being stuck inside a feeling.",
    example: { poemId: "yeats-when-you-are-old", from: 1, to: 4 },
    cycle: { stanza: "ABBA" },
    recipe: "Lines 1 and 4 rhyme on the outside, 2 and 3 on the inside.",
    family: "Short stanzas",
  },
  {
    id: "rubaiyat",
    name: "Chained Rubaiyat",
    pattern: "AABA/BBCB",
    feel: "Hypnotic, pulling you deeper.",
    why: "Three lines agree and one doesn't. That odd line nags at you, until it turns out to be the next stanza's main sound. Every stanza is a hook for the one after it.",
    history: "AABA is a Persian pattern, made famous in English by Omar Khayyam's Rubaiyat. Frost added the chain.",
    useWhen: "you want a spell, a slow walk, or an obsession.",
    example: { poemId: "frost-stopping-by-woods", from: 1, to: 8 },
    cycle: { stanza: "AABA", chain: "rubaiyat" },
    recipe: "Lines 1, 2 and 4 rhyme. Line 3's sound becomes the main rhyme of the next stanza.",
    family: "Short stanzas",
  },
  {
    id: "monorhyme",
    name: "Building monorhyme",
    pattern: "AAAB/CCCB",
    feel: "Pressure, then release.",
    why: "The same sound three times builds tension like a drum roll. The fourth line breaks it, and its partner is a whole stanza away.",
    history: "One-rhyme verse runs deep in Arabic poetry, where a single sound can carry a whole ode. Rappers call it staying on one flow.",
    useWhen: "you want to build intensity, then let it go.",
    example: { poemId: "stevenson-requiem", from: 1, to: 8 },
    cycle: { stanza: "AAABCCCB" },
    recipe: "Three rhymes in a row, then a line that rhymes with the last line of the next stanza.",
    family: "Short stanzas",
  },
  {
    id: "tail-rhyme",
    name: "Tail rhyme",
    pattern: "AABCCB",
    feel: "Two quick steps and a long one.",
    why: "Each couplet runs, then a \"tail\" line catches it, and the two tails rhyme. It gives you speed and a refrain in six lines.",
    history: "Medieval knights' tales used it so much that Chaucer made fun of it. Poe took it back for a knight of his own.",
    useWhen: "you're telling a quest, a chase, or a story with a chorus.",
    example: { poemId: "poe-eldorado", from: 1, to: 6 },
    cycle: { stanza: "AABCCB" },
    recipe: "A couplet, then a tail. Another couplet, then a tail that rhymes with the first tail.",
    family: "Short stanzas",
  },
  {
    id: "sixain",
    name: "Four and a couplet",
    pattern: "ABABCC",
    feel: "Explore, then conclude.",
    why: "Four woven lines think it through, then a couplet clicks it shut. It's a tiny sonnet you can repeat as many times as you like.",
    history: "Shakespeare used it for his long poem Venus and Adonis, and it's named the \"Venus and Adonis stanza\" after it.",
    useWhen: "every stanza has a point to arrive at.",
    example: { poemId: "wordsworth-daffodils", from: 1, to: 6 },
    cycle: { stanza: "ABABCC" },
    recipe: "Four alternating lines, then two that rhyme with each other and sum it up.",
    family: "Short stanzas",
  },
  {
    id: "terza-rima",
    name: "Terza rima",
    pattern: "ABA/BCB/CDC",
    feel: "Unstoppable, one step ahead of itself.",
    why: "The middle line of each three starts the next three, so the poem is always leaning forward. There's no natural place to stop, which is the point.",
    history: "Dante invented it to walk through Hell, Purgatory and Heaven. English has fewer rhymes than Italian, so it's a real test.",
    useWhen: "you're writing a journey, a storm, or a train of thought you can't get off.",
    example: {
      title: "Ode to the West Wind",
      poet: "Percy Bysshe Shelley",
      year: 1820,
      scheme: "ABA/BCB",
      text: `O wild West Wind, thou breath of Autumn's being,
Thou, from whose unseen presence the leaves dead
Are driven, like ghosts from an enchanter fleeing,

Yellow, and black, and pale, and hectic red,
Pestilence-stricken multitudes: O thou,
Who chariotest to their dark wintry bed`,
    },
    cycle: { stanza: "ABA", chain: "terza" },
    recipe: "Threes. Outer lines rhyme; the middle line gives the next three their rhyme.",
    family: "Short stanzas",
  },
  {
    id: "shakespearean",
    name: "Shakespearean sonnet",
    pattern: "ABAB/CDCD/EFEF/GG",
    feel: "Three tries and a verdict.",
    why: "Three chances to say it, each from a new angle, then two lines to win the argument. If your couplet could be cut, the sonnet isn't finished.",
    history: "English poets loosened the Italian sonnet because English is short on rhymes. Shakespeare published 154 of them in 1609.",
    useWhen: "you have an argument, or a love you need to prove.",
    example: { poemId: "shakespeare-116", from: 1, to: 14 },
    cycle: { stanza: "ABABCDCDEFEFGG", lines: 14 },
    recipe: "14 lines: three sets of four (each alternating), then a couplet with the twist.",
    family: "Whole poems",
  },
  {
    id: "petrarchan",
    name: "Petrarchan sonnet",
    pattern: "ABBAABBA/CDCDCD",
    feel: "A problem, then a turn.",
    why: "Eight lines wind up on just two sounds. At line 9 (the volta, or turn) the rhymes change and so does the mind. The whole form exists for that hinge.",
    history: "Named for Petrarch, who wrote hundreds of poems to Laura in the 1300s. He's in the World shelf here.",
    useWhen: "you change your mind halfway through.",
    example: { poemId: "lazarus-new-colossus", from: 1, to: 14 },
    cycle: { stanza: "ABBAABBACDCDCD", lines: 14 },
    recipe: "8 lines on two sounds (ABBAABBA), turn, then 6 lines on two or three new ones.",
    family: "Whole poems",
  },
  {
    id: "rondeau",
    name: "Rondeau",
    pattern: "AABBA/AABR/AABBAR",
    feel: "Tolling, circling back.",
    why: "Only two rhyme sounds for fifteen lines, and the opening words return twice as a refrain. The refrain never changes, but everything around it does.",
    history: "A French song form from the Middle Ages. Two of the greatest in English were written within twenty years of each other: Dunbar's and McCrae's.",
    useWhen: "there's one phrase you keep coming back to.",
    example: { poemId: "dunbar-mask", from: 1, to: 15 },
    cycle: null,
    recipe: "15 lines, two rhyme sounds. The first few words come back as line 9 and line 15.",
    family: "Whole poems",
  },
  {
    id: "villanelle",
    name: "Villanelle",
    pattern: "ABA/ABA/ABA/ABA/ABA/ABAA",
    feel: "Obsession you can dance to.",
    why: "Lines 1 and 3 keep returning, taking turns, then meet at the end. Pick two lines you can stand to say four times each, and make each return mean something new.",
    history: "Once an Italian country dance song. Dylan Thomas's plea to his dying father is the most famous in English.",
    useWhen: "you can't stop thinking about something.",
    example: {
      title: "The House on the Hill",
      poet: "Edwin Arlington Robinson",
      year: 1897,
      scheme: "ABA/ABA/ABA/ABA/ABA/ABAA",
      text: `They are all gone away,
The House is shut and still,
There is nothing more to say.

Through broken walls and gray
The winds blow bleak and shrill:
They are all gone away.

Nor is there one to-day
To speak them good or ill:
There is nothing more to say.

Why is it then we stray
Around that sunken sill?
They are all gone away,

And our poor fancy-play
For them is wasted skill:
There is nothing more to say.

There is ruin and decay
In the House on the Hill:
They are all gone away,
There is nothing more to say.`,
    },
    cycle: { stanza: "ABAABAABAABAABAABAA", lines: 19 },
    recipe: "19 lines, two sounds. Line 1 returns as lines 6, 12 and 18; line 3 as 9, 15 and 19.",
    family: "Whole poems",
  },
  {
    id: "blank-verse",
    name: "Blank verse",
    pattern: "xxxx",
    feel: "Grand, but still a voice in the room.",
    why: "A steady five-beat line and no rhyme. The beat gives it dignity; dropping the rhyme lets it think out loud.",
    history: "Most of Shakespeare's plays and all of Paradise Lost.",
    useWhen: "you're writing a speech, a confession, or someone who isn't you.",
    example: { poemId: "tennyson-ulysses", from: 1, to: 6 },
    cycle: null,
    recipe: "Five beats a line (da-DUM ×5), no rhymes at all.",
    family: "Without rhyme",
  },
  {
    id: "free-verse",
    name: "Free verse",
    pattern: "xxxx",
    feel: "Breath, not a pattern.",
    why: "With no rhyme to lean on, everything else has to work: repetition, line breaks, images, silence. It's free of rules, not of craft.",
    history: "Whitman broke it open in 1855, borrowing his music from the Bible and from opera. Hughes took it up from him.",
    useWhen: "rhyme would make it sound too neat to be true.",
    example: { poemId: "hughes-rivers", from: 1, to: 10 },
    cycle: null,
    recipe: "No rhyme. Repeat a word or a shape instead, and break the line where you'd breathe.",
    family: "Without rhyme",
  },
];

export const schemeById = (id: string) => rhymeSchemes.find((s) => s.id === id) ?? null;
