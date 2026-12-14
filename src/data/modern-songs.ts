// Great songs whose words are still under copyright. The site doesn't print their
// lyrics; each card says, in our own words, what the songwriter does, and links out to
// listen and to read the lyrics where they're licensed.
export interface ModernSong {
  id: string;
  song: string;
  artist: string;
  year: number;
  note: string;
  themes: string[];
}

export const modernSongs: ModernSong[] = [
  { id: "like-a-rolling-stone", song: "Like a Rolling Stone", artist: "Bob Dylan", year: 1965, themes: ["self", "time"], note: "A six-minute question thrown at someone who fell from comfort. Dylan builds pressure by asking the same thing every chorus and never letting the listener off the hook." },
  { id: "yesterday", song: "Yesterday", artist: "The Beatles", year: 1965, themes: ["heartbreak", "time"], note: "Two minutes, one guitar, a string quartet. McCartney makes a breakup feel like a sudden change in the weather of a whole life." },
  { id: "hallelujah", song: "Hallelujah", artist: "Leonard Cohen", year: 1984, themes: ["love", "hope"], note: "Cohen reportedly wrote dozens of verses. Each one braids the holy and the bodily until one word has to carry everything." },
  { id: "both-sides-now", song: "Both Sides, Now", artist: "Joni Mitchell", year: 1969, themes: ["love", "self", "time"], note: "Three images (clouds, love, life), each seen twice: once young, once wiser. A whole philosophy in a simple pattern." },
  { id: "thunder-road", song: "Thunder Road", artist: "Bruce Springsteen", year: 1975, themes: ["hope", "longing", "home"], note: "A screen door, a porch, a car with the engine running. Springsteen tells a love story as an escape plan, all in concrete images." },
  { id: "whats-going-on", song: "What's Going On", artist: "Marvin Gaye", year: 1971, themes: ["hope", "grief", "home"], note: "A protest song that never shouts. Gaye asks questions, gently, as if talking to family, and that gentleness is the force." },
  { id: "change-is-gonna-come", song: "A Change Is Gonna Come", artist: "Sam Cooke", year: 1964, themes: ["hope", "time"], note: "Born by a river, tired of running: Cooke moves from his own life to a whole people's, and ends on a promise." },
  { id: "feeling-good", song: "Feeling Good", artist: "Nina Simone", year: 1965, themes: ["hope", "nature", "self"], note: "Birds, sun, breeze: an ordinary morning turned into a declaration. Simone's slow build makes freedom sound earned." },
  { id: "respect", song: "Respect", artist: "Aretha Franklin", year: 1967, themes: ["love", "self"], note: "Otis Redding wrote it as a man's complaint; Aretha turned it into a demand. Spelling out one word became an anthem." },
  { id: "purple-rain", song: "Purple Rain", artist: "Prince", year: 1984, themes: ["love", "heartbreak", "hope"], note: "An apology that becomes a hymn. Prince leaves the central image unexplained and lets the guitar say the rest." },
  { id: "redemption-song", song: "Redemption Song", artist: "Bob Marley", year: 1980, themes: ["hope", "self"], note: "Just a voice and an acoustic guitar, written while Marley was ill. A song about freeing your own mind, sung like a last word." },
  { id: "sound-of-silence", song: "The Sound of Silence", artist: "Simon & Garfunkel", year: 1964, themes: ["night", "self"], note: "Paul Simon talks to darkness as an old friend. The whole song is built on a contradiction in its title." },
  { id: "strange-fruit", song: "Strange Fruit", artist: "Billie Holiday", year: 1939, themes: ["grief", "nature", "anger"], note: "Written by Abel Meeropol as a poem about lynching. It hides horror inside the image of a Southern tree, so the listener discovers it." },
  { id: "dock-of-the-bay", song: "(Sittin' On) The Dock of the Bay", artist: "Otis Redding", year: 1968, themes: ["longing", "sea", "time"], note: "A man watching ships and wasting time, recorded days before Redding died. Stillness as a whole mood." },
  { id: "hurt", song: "Hurt", artist: "Johnny Cash", year: 2002, themes: ["grief", "time", "self"], note: "Trent Reznor's song, sung by Cash near the end of his life. The same words mean something new in an old man's voice." },
  { id: "dear-mama", song: "Dear Mama", artist: "2Pac", year: 1995, themes: ["home", "love", "grief"], note: "A love letter to his mother that refuses to hide the hard parts. Gratitude is stronger because the pain is named." },
  { id: "alright", song: "Alright", artist: "Kendrick Lamar", year: 2015, themes: ["hope", "anger", "self"], note: "Verses full of temptation and danger, a chorus of stubborn hope. The contrast is the message." },
  { id: "back-to-black", song: "Back to Black", artist: "Amy Winehouse", year: 2006, themes: ["heartbreak", "grief"], note: "A breakup told with a girl-group sound and a funeral's weight. Winehouse names the feeling with one colour." },
  { id: "ex-factor", song: "Ex-Factor", artist: "Lauryn Hill", year: 1998, themes: ["heartbreak", "love"], note: "A relationship you can't stay in and can't leave, told with brutal honesty and a soaring bridge." },
  { id: "thinkin-bout-you", song: "Thinkin Bout You", artist: "Frank Ocean", year: 2012, themes: ["love", "longing", "time"], note: "Weather, a tornado, a lie about not caring. Ocean's falsetto chorus admits everything the verses try to hide." },
  { id: "fast-car", song: "Fast Car", artist: "Tracy Chapman", year: 1988, themes: ["hope", "home", "longing"], note: "A story told plainly, verse by verse, about wanting out. The car is the symbol, and the details make it real." },
  { id: "wish-you-were-here", song: "Wish You Were Here", artist: "Pink Floyd", year: 1975, themes: ["longing", "grief"], note: "Written for a bandmate lost to mental illness. A list of either-or questions that end in a plain wish." },
  { id: "imagine", song: "Imagine", artist: "John Lennon", year: 1971, themes: ["hope", "home"], note: "A list of things to imagine away (borders, religion, possessions), set to a lullaby piano. The gentleness makes it radical." },
  { id: "bohemian-rhapsody", song: "Bohemian Rhapsody", artist: "Queen", year: 1975, themes: ["self", "grief"], note: "Ballad, opera, hard rock, then a quiet ending: six minutes, no chorus. A confession told as a mock opera." },
  { id: "teen-spirit", song: "Smells Like Teen Spirit", artist: "Nirvana", year: 1991, themes: ["self", "anger"], note: "Quiet verse, explosive chorus, half the words mumbled on purpose. Cobain made boredom sound like a riot." },
  { id: "lose-yourself", song: "Lose Yourself", artist: "Eminem", year: 2002, themes: ["hope", "self", "time"], note: "Three verses, three tries at one moment that won't come again. The rhyme packing makes the pressure audible." },
  { id: "vincent", song: "Vincent", artist: "Don McLean", year: 1971, themes: ["self", "night", "grief"], note: "A song to Van Gogh, built from the colors of his paintings. It imagines what he was trying to tell the world." },
  { id: "blowin-in-the-wind", song: "Blowin' in the Wind", artist: "Bob Dylan", year: 1963, themes: ["hope", "time"], note: "Nothing but questions, and the answer is that there's no answer yet. Written in ten minutes, sung at the March on Washington." },
  { id: "fortunate-son", song: "Fortunate Son", artist: "Creedence Clearwater Revival", year: 1969, themes: ["anger", "home"], note: "Two minutes and twenty seconds of anger at who gets sent to war and who doesn't. Every verse is a rich kid's privilege." },
  { id: "god-only-knows", song: "God Only Knows", artist: "The Beach Boys", year: 1966, themes: ["love"], note: "It opens by doubting love, then promises it. Paul McCartney called it the best song ever written." },
  { id: "bridge-over-troubled-water", song: "Bridge Over Troubled Water", artist: "Simon & Garfunkel", year: 1970, themes: ["love", "hope", "sea"], note: "Paul Simon wrote it, Art Garfunkel sang it alone. A promise to be there, built slowly to a gospel finish." },
  { id: "jolene", song: "Jolene", artist: "Dolly Parton", year: 1973, themes: ["heartbreak", "love"], note: "A woman begging a rival not to take her man, because she could. Parton makes the plea and the fear the same thing." },
  { id: "fly-me-to-the-moon", song: "Fly Me to the Moon", artist: "Frank Sinatra", year: 1964, themes: ["love", "night"], note: "Bart Howard's 1954 song, swung by Sinatra and Count Basie. Grand space imagery that turns out to mean three plain words." },
  { id: "superstition", song: "Superstition", artist: "Stevie Wonder", year: 1972, themes: ["self"], note: "A clavinet riff, horns, and a warning not to believe in things you don't understand. Wonder played nearly everything himself." },
  { id: "crazy", song: "Crazy", artist: "Patsy Cline", year: 1961, themes: ["love", "heartbreak"], note: "Written by a young Willie Nelson, sung by Cline after a car crash. A woman calling herself foolish for still caring." },
  { id: "hotel-california", song: "Hotel California", artist: "Eagles", year: 1976, themes: ["night", "self"], note: "A desert highway, a mysterious hotel, and a trap you can't check out of. A ghost story about fame and excess." },
  { id: "juicy", song: "Juicy", artist: "The Notorious B.I.G.", year: 1994, themes: ["hope", "home", "self"], note: "From nothing to everything, told in specific before-and-after details. A rags-to-riches story that remembers the rags." },
  { id: "ms-jackson", song: "Ms. Jackson", artist: "OutKast", year: 2000, themes: ["heartbreak", "home"], note: "An apology to an ex's mother. Rare in any genre: a breakup song about the family left behind." },
  { id: "rolling-in-the-deep", song: "Rolling in the Deep", artist: "Adele", year: 2010, themes: ["heartbreak", "anger"], note: "Scorn turned into a stomping gospel beat. Adele wrote it the day after a breakup." },
  { id: "blackbird", song: "Blackbird", artist: "The Beatles", year: 1968, themes: ["hope", "night", "nature"], note: "One voice, one guitar, a bird singing in the dark. McCartney said it was inspired by the civil rights movement." },
  { id: "wonderful-world", song: "What a Wonderful World", artist: "Louis Armstrong", year: 1967, themes: ["nature", "hope"], note: "Trees, skies, friends shaking hands: plain wonders, sung by a gravelly voice in a year of war. Written by Bob Thiele and George David Weiss." },
  { id: "lean-on-me", song: "Lean on Me", artist: "Bill Withers", year: 1972, themes: ["hope", "home", "love"], note: "Withers drew on the mining town where he grew up, where neighbors carried each other. A hymn to asking for help." },
];

// Where to hear the song and read its lyrics (sites that license them)
export const listenUrl = (s: Pick<ModernSong, "song" | "artist">) =>
  `https://open.spotify.com/search/${encodeURIComponent(`${s.song} ${s.artist}`)}`;
export const lyricsUrl = (s: Pick<ModernSong, "song" | "artist">) =>
  `https://genius.com/search?q=${encodeURIComponent(`${s.artist} ${s.song}`)}`;
