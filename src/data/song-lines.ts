// Lines from great songs. Only songs published before 1929, which are in the public
// domain in the US, so their words can live on the site. The notes are ours.
export interface SongLine {
  id: string;
  song: string;
  artist: string; // who wrote it, and who made it famous
  year: number;
  line: string;
  note: string;
}

export const songLines: SongLine[] = [
  {
    id: "st-louis-blues",
    song: "St. Louis Blues",
    artist: "W. C. Handy",
    year: 1914,
    line: "I hate to see the evening sun go down",
    note: "The father of the blues opens on a sunset that means another lonely night. Bessie Smith's 1925 recording with Louis Armstrong made it a standard.",
  },
  {
    id: "nobody-knows-you",
    song: "Nobody Knows You When You're Down and Out",
    artist: "Jimmie Cox, sung by Bessie Smith",
    year: 1923,
    line: "Once I lived the life of a millionaire",
    note: "Bessie Smith recorded it in 1929, months before the stock market crash made it prophecy.",
  },
  {
    id: "see-see-rider",
    song: "See See Rider Blues",
    artist: "Ma Rainey",
    year: 1924,
    line: "See see rider, see what you have done",
    note: "The Mother of the Blues, accusing a lover in the first line. Covered for a century since.",
  },
  {
    id: "someone-to-watch",
    song: "Someone to Watch Over Me",
    artist: "George & Ira Gershwin",
    year: 1926,
    line: "There's a somebody I'm longing to see\nI hope that he turns out to be\nSomeone who'll watch over me",
    note: "Ira's words are plain and George's melody does the aching.",
  },
  {
    id: "the-man-i-love",
    song: "The Man I Love",
    artist: "George & Ira Gershwin",
    year: 1924,
    line: "Some day he'll come along, the man I love",
    note: "A love song about someone who hasn't arrived yet. Billie Holiday's version is the one to hear.",
  },
  {
    id: "lets-do-it",
    song: "Let's Do It, Let's Fall in Love",
    artist: "Cole Porter",
    year: 1928,
    line: "Birds do it, bees do it\nEven educated fleas do it\nLet's do it, let's fall in love",
    note: "Porter's wit: a list that keeps getting sillier, landing on something sweet.",
  },
  {
    id: "blue-skies",
    song: "Blue Skies",
    artist: "Irving Berlin",
    year: 1926,
    line: "Blue skies smiling at me\nNothing but blue skies do I see",
    note: "Written as a wedding present. Al Jolson sang it in the first talking picture.",
  },
  {
    id: "whatll-i-do",
    song: "What'll I Do",
    artist: "Irving Berlin",
    year: 1924,
    line: "What'll I do when you are far away\nAnd I am blue, what'll I do?",
    note: "A waltz about someone far away. Berlin asks the question twice and never answers it.",
  },
  {
    id: "aint-we-got-fun",
    song: "Ain't We Got Fun",
    artist: "Richard Whiting, Raymond Egan & Gus Kahn",
    year: 1921,
    line: "In the meantime, in between time\nAin't we got fun?",
    note: "The song Daisy and Gatsby's crowd would have danced to. Fitzgerald quotes it in The Great Gatsby.",
  },
  {
    id: "amazing-grace",
    song: "Amazing Grace",
    artist: "John Newton",
    year: 1779,
    line: "I once was lost, but now am found,\nWas blind, but now I see.",
    note: "Written by a former slave-ship captain who became an abolitionist.",
  },
  {
    id: "auld-lang-syne",
    song: "Auld Lang Syne",
    artist: "Robert Burns",
    year: 1788,
    line: "Should auld acquaintance be forgot,\nAnd never brought to mind?",
    note: "Burns wrote down an old Scots song and made it the world's goodbye.",
  },
  {
    id: "danny-boy",
    song: "Danny Boy",
    artist: "Frederic Weatherly",
    year: 1913,
    line: "Oh Danny boy, the pipes, the pipes are calling\nFrom glen to glen, and down the mountain side",
    note: "Written by an English lawyer to an old Irish air, and sung at a century of farewells.",
  },
  {
    id: "hard-times",
    song: "Hard Times Come Again No More",
    artist: "Stephen Foster",
    year: 1854,
    line: "Let us pause in life's pleasures and count its many tears",
    note: "America's first great songwriter, asking comfortable listeners to remember the poor.",
  },
  {
    id: "swing-low",
    song: "Swing Low, Sweet Chariot",
    artist: "Traditional spiritual",
    year: 1872,
    line: "Swing low, sweet chariot,\nComing for to carry me home",
    note: "A spiritual from the era of slavery, carrying hope of escape and of heaven at once.",
  },
  {
    id: "shenandoah",
    song: "Shenandoah",
    artist: "Traditional",
    year: 1882,
    line: "Oh Shenandoah, I long to see you",
    note: "A river-men's and sailors' song of longing, passed from voice to voice before anyone printed it.",
  },
];
