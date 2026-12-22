// Tasting flights: a few poems poured in an order that says something, with a line on
// why each one follows the last.
export interface Flight {
  id: string;
  name: string;
  tasting: string; // the menu line
  pours: Array<{ poemId: string; because: string }>;
  after: string; // a question to sit with, or write from
}

export const flights: Flight[] = [
  {
    id: "heartbreak",
    name: "Heartbreak, neat",
    tasting: "Bitter first, long finish.",
    pours: [
      { poemId: "byron-parted", because: "The raw stage. Silence, tears, and other people's gossip." },
      { poemId: "keats-belle-dame", because: "Now it's a haunting. He knows she's gone and can't leave the spot." },
      { poemId: "yeats-when-you-are-old", because: "Decades of not getting over it, turned into something gentle." },
      { poemId: "dickinson-life-closed-twice", because: "Eight lines. Everything the others said, and no names." },
      { poemId: "byron-roving", because: "To finish: not healed, just ready to stop." },
    ],
    after: "Which stage are you writing from?",
  },
  {
    id: "defiance",
    name: "Defiance, cask strength",
    tasting: "Burns all the way down.",
    pours: [
      { poemId: "donne-death", because: "Start at the top: pick a fight with Death." },
      { poemId: "bronte-no-coward-soul", because: "Same enemy, no swagger. She just isn't afraid." },
      { poemId: "henley-invictus", because: "Written from a hospital bed. The famous one, and now you know why." },
      { poemId: "dunbar-mask", because: "What defiance looks like when you're not allowed to show it." },
      { poemId: "mckay-if-we-must-die", because: "The mask comes off, in a perfect sonnet." },
    ],
    after: "Write the line you'd say to the thing that's trying to beat you.",
  },
  {
    id: "clock",
    name: "The clock is running",
    tasting: "Bright, young, gone too soon.",
    pours: [
      { poemId: "herrick-virgins", because: "The cheerful version: pick the roses while they're there." },
      { poemId: "marvell-coy-mistress", because: "The same advice, with a graveyard in it." },
      { poemId: "poe-dream", because: "What it feels like when it's actually slipping." },
      { poemId: "housman-athlete", because: "A dark twist: maybe leaving early is winning." },
      { poemId: "millay-first-fig", because: "Four lines from someone who chose to burn anyway." },
    ],
    after: "What are you putting off?",
  },
  {
    id: "war",
    name: "Before and after the war",
    tasting: "Starts sweet. Doesn't stay that way.",
    pours: [
      { poemId: "tennyson-light-brigade", because: "War as glory, though someone had blundered." },
      { poemId: "brooke-soldier", because: "1914. He hasn't seen the front yet." },
      { poemId: "mccrae-flanders-fields", because: "1915. The dead start talking." },
      { poemId: "owen-anthem", because: "Written in 1917. No glory left, only the guns and the blinds." },
      { poemId: "teasdale-soft-rains", because: "And the birds don't notice any of it." },
    ],
    after: "Read Brooke again now. What changed?",
  },
  {
    id: "night",
    name: "After dark",
    tasting: "Smoke, stars, a little salt.",
    pours: [
      { poemId: "byron-she-walks", because: "Night as beauty." },
      { poemId: "dickinson-wild-nights", because: "Night as wanting." },
      { poemId: "whitman-astronomer", because: "Night as escape from someone explaining it." },
      { poemId: "keats-bright-star", because: "Night as the thing he'd like to be." },
      { poemId: "frost-stopping-by-woods", because: "Night as a place you could just stay." },
    ],
    after: "What do you only think about after midnight?",
  },
  {
    id: "sonnets",
    name: "Five ways to break a sonnet",
    tasting: "One glass, five hands.",
    pours: [
      { poemId: "shakespeare-130", because: "Use the love form to be rude, then mean it." },
      { poemId: "milton-blindness", because: "Make the turn come early, because the answer can't wait." },
      { poemId: "keats-chapman", because: "Put the whole sonnet's weight on one word: silent." },
      { poemId: "hopkins-grandeur", because: "Overload the beat until it sparks." },
      { poemId: "lazarus-new-colossus", because: "Let the subject interrupt and speak for itself." },
    ],
    after: "Pick a rule and break it once, on purpose.",
  },
  {
    id: "masks",
    name: "Who am I tonight?",
    tasting: "Changes in the glass.",
    pours: [
      { poemId: "dickinson-much-madness", because: "First, who gets to decide what's normal?" },
      { poemId: "wilcox-solitude", because: "The version of you other people want." },
      { poemId: "dunbar-sympathy", because: "The version of you that can't get out." },
      { poemId: "tennyson-ulysses", because: "The version that refuses to be finished." },
      { poemId: "hughes-rivers", because: "And the one that's older than you are." },
    ],
    after: "Write four lines as the version of you nobody meets.",
  },
];
