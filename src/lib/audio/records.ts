// What's in the record rack. The house band's own tunes were arranged for this site and
// played with sampled instruments. The rest are the original 78s, in the public domain in
// the United States and streamed from Wikimedia Commons.
export interface RecordSide {
  id: string;
  title: string;
  by: string;
  year?: number;
  src: string;
}

const commons = "https://upload.wikimedia.org/wikipedia/commons/";
// Commons keeps an MP3 copy of files uploaded in formats some phones can't play
const asMp3 = (path: string) => `${commons}transcoded/${path}/${path.split("/").pop()}.mp3`;

export const houseBand: RecordSide[] = [
  { id: "midnight", title: "Midnight at the Poetry Room", by: "Quintet", src: "/music/midnight.mp3" },
  { id: "blue-smoke", title: "Blue Smoke", by: "Slow blues", src: "/music/blue-smoke.mp3" },
  { id: "last-call", title: "Last Call", by: "Tenor sax ballad", src: "/music/last-call.mp3" },
  { id: "ink-and-ivory", title: "Ink and Ivory", by: "Stride piano", src: "/music/ink-and-ivory.mp3" },
  { id: "quiet-hours", title: "Quiet Hours", by: "Solo piano, for writing", src: "/music/quiet-hours.mp3" },
];

export const originals: RecordSide[] = [
  { id: "st-louis-blues", title: "St. Louis Blues", by: "Bessie Smith and Louis Armstrong", year: 1925, src: `${commons}b/b2/Bessie_Smith_and_Louis_Armstrong_-_The_St._Louis_Blues_%281925%29.mp3` },
  { id: "had-to-be-you", title: "It Had to Be You", by: "Isham Jones and His Orchestra", year: 1924, src: asMp3("f/fc/Isham_Jones_%26_his_Orchestra_-_%22It_Had_to_Be_You%22_%281924%29.oga") },
  { id: "riverboat", title: "Riverboat Shuffle", by: "Bix Beiderbecke and the Wolverines", year: 1924, src: asMp3("3/31/Riverboat_Shuffle_-_Bix_Beiderbecke_%26_Wolverine_Orchestra_%281924%29.ogg") },
  { id: "dippermouth", title: "Dippermouth Blues", by: "King Oliver's Jazz Band", year: 1923, src: asMp3("e/e6/Dippermouth_Blues_-_KING_OLIVER%27S_JAZZ_BAND.flac") },
  { id: "my-dreams", title: "I'll See You in My Dreams", by: "Isham Jones with Ray Miller", year: 1924, src: asMp3("5/58/I%27ll_See_You_In_My_Dreams_-_Isham_Jones_%26_Ray_Miller_Orch_%281924%29.ogg") },
  { id: "downhearted", title: "Downhearted Blues", by: "Bessie Smith", year: 1923, src: asMp3("2/27/Bessie_Smith_-_Downhearted_Blues_%281923%29.ogg") },
  { id: "tin-roof", title: "Tin Roof Blues", by: "The Original Memphis Five", year: 1923, src: `${commons}d/df/Tin_Roof_Blues_-_Victor_19170_-_The_Original_Memphis_Five.mp3` },
  { id: "whatll-i-do", title: "What'll I Do", by: "Paul Whiteman and His Orchestra", year: 1924, src: `${commons}c/cf/What%27ll_I_do_%281924_sound_recording%29.mp3` },
  { id: "31st-street", title: "31st Street Blues", by: "Fletcher Henderson's Orchestra", year: 1923, src: `${commons}6/6f/31st_Street_Blues_-_Henderson%27s_Club_Alabam%27_Orchestra_%281923%29.mp3` },
  { id: "rhapsody", title: "Rhapsody in Blue", by: "George Gershwin with Paul Whiteman", year: 1924, src: asMp3("1/16/1st_recording_of_Rhapsody_In_Blue_-_Paul_Whiteman_Orch._and_George_Gershwin_piano_%281924_version%29.ogg") },
];

export const records: RecordSide[] = [...houseBand, ...originals];
