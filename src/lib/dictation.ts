// Turns speech into lines of verse. Every pause ends a line; a few spoken commands shape the rest.
const commands = /\b(new stanza|new verse|new line|next line|scratch that)\b/i;
const marks: Array<[RegExp, string]> = [
  [/\s*\bexclamation (?:point|mark)\b/gi, "!"],
  [/\s*\bquestion mark\b/gi, "?"],
  [/\s*\bsemicolon\b/gi, ";"],
  [/\s*\bfull stop\b/gi, "."],
  [/\s*\bcomma\b/gi, ","],
  // Only at the end of a breath, since a poem may well mean the word itself
  [/\s+period$/i, "."],
];

const tidy = (s: string) => {
  let out = s.trim();
  for (const [from, to] of marks) out = out.replace(from, to);
  out = out.replace(/\s+/g, " ").trim();
  return out ? out[0].toUpperCase() + out.slice(1) : "";
};

export const addSpeech = (poem: string, phrase: string): string => {
  let lines = poem === "" ? [] : poem.split("\n");
  for (const part of phrase.split(commands)) {
    const word = part.trim().toLowerCase();
    if (word === "new line" || word === "next line") continue;
    if (word === "new stanza" || word === "new verse") {
      if (lines.length > 0 && lines[lines.length - 1] !== "") lines.push("");
      continue;
    }
    if (word === "scratch that") {
      while (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
      lines = lines.slice(0, -1);
      continue;
    }
    const line = tidy(part);
    if (/^[,.;!?]+$/.test(line)) {
      // Punctuation said on its own belongs to the line before
      if (lines.length > 0) lines[lines.length - 1] += line;
    } else if (line) lines.push(line);
  }
  return lines.join("\n");
};

// ---------- The browser's own listening ----------
interface Result {
  isFinal: boolean;
  0: { transcript: string };
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<Result> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
const maker = (): (new () => Recognition) | undefined => {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition) as (new () => Recognition) | undefined;
};
export const canListen = () => maker() !== undefined;

export interface Listener {
  stop: () => void;
}
// Keeps listening until told to stop, even though browsers give up after a silence
export const listen = (on: { phrase: (text: string) => void; hearing: (text: string) => void; stopped: (why: "done" | "blocked" | "no-mic" | "offline") => void }): Listener | null => {
  const Maker = maker();
  if (!Maker) return null;
  const r = new Maker();
  const android = /android/i.test(navigator.userAgent);
  r.lang = navigator.language || "en-US";
  // Android repeats itself in continuous mode, so there it listens one breath at a time
  r.continuous = !android;
  r.interimResults = true;
  let live = true;
  let quick = 0;
  let started = 0;
  const finish = (why: Parameters<typeof on.stopped>[0]) => {
    if (!live) return;
    live = false;
    on.hearing("");
    on.stopped(why);
  };
  r.onresult = (e) => {
    let heard = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const text = e.results[i][0].transcript;
      if (e.results[i].isFinal) on.phrase(text);
      else heard += text;
    }
    on.hearing(heard.trim());
  };
  r.onerror = ({ error }) => {
    if (error === "not-allowed" || error === "service-not-allowed") finish("blocked");
    else if (error === "audio-capture") finish("no-mic");
    else if (error === "network") finish("offline");
  };
  r.onend = () => {
    if (!live) return;
    // If it keeps dying straight away, stop asking
    quick = performance.now() - started < 400 ? quick + 1 : 0;
    if (quick > 4) return finish("offline");
    window.setTimeout(() => live && begin(), 120);
  };
  const begin = () => {
    started = performance.now();
    try {
      r.start();
    } catch {
      finish("blocked");
    }
  };
  begin();
  return {
    stop: () => {
      if (!live) return;
      live = false;
      // stop() still delivers the last words; the handlers stay on to catch them
      r.stop();
      on.stopped("done");
    },
  };
};
