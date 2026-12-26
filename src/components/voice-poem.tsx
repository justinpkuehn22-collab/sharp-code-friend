import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { RhymedPoem } from "@/components/rhymed-poem";
import { phonograph } from "@/lib/audio/phonograph";
import { addSpeech, canListen, listen, type Listener } from "@/lib/dictation";
import { cn } from "@/lib/utils";

const problems: Record<string, string> = {
  blocked: "The microphone is blocked for this site. Allow it in your browser's address bar, then try again.",
  "no-mic": "No microphone found. Plug one in, or try this on your phone.",
  offline: "The microphone lost its connection. Try again in a moment.",
};

// Speak a poem and watch it land on the page, a line for every breath
export const VoicePoem = ({ onSave, saveClass, plainClass }: { onSave: (text: string) => void; saveClass: string; plainClass: string }) => {
  const [text, setText] = useState("");
  const [hearing, setHearing] = useState("");
  const [on, setOn] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [rhymes, setRhymes] = useState(false);
  const mic = useRef<Listener | null>(null);
  const wasPlaying = useRef(false);
  const page = useRef<HTMLTextAreaElement>(null);
  const supported = canListen();

  const resumeMusic = () => {
    if (wasPlaying.current) phonograph.start();
    wasPlaying.current = false;
  };
  const stop = useCallback(() => {
    mic.current?.stop();
    mic.current = null;
  }, []);
  const start = () => {
    setProblem(null);
    setRhymes(false);
    // The band rests while you talk, so the microphone only hears you
    wasPlaying.current = phonograph.playing;
    phonograph.stop();
    mic.current = listen({
      phrase: (p) => setText((t) => addSpeech(t, p)),
      hearing: setHearing,
      stopped: (why) => {
        setOn(false);
        setHearing("");
        mic.current = null;
        resumeMusic();
        if (why !== "done") setProblem(problems[why]);
      },
    });
    setOn(mic.current !== null);
  };

  // Closing early never loses what was said
  // (including a line still being heard)
  const whole = hearing ? addSpeech(text, hearing) : text;
  const latest = useRef({ text: whole, onSave });
  latest.current = { text: whole, onSave };
  const saved = useRef(false);
  const keep = () => {
    const { text: t, onSave: save } = latest.current;
    if (saved.current || !t.trim()) return;
    saved.current = true;
    save(t.trim());
  };
  useEffect(
    () => () => {
      stop();
      keep();
    },
    [stop],
  );
  useEffect(() => {
    if (on && page.current) page.current.scrollTop = page.current.scrollHeight;
  }, [text, hearing, on]);

  const lines = text.split("\n").filter((l) => l.trim()).length;
  return (
    <div>
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={on ? stop : start}
          disabled={!supported}
          aria-pressed={on}
          aria-label={on ? "Stop listening" : "Start speaking"}
          className={cn(
            "relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full transition active:scale-[0.97] disabled:opacity-40",
            on ? "bg-[hsl(354_62%_38%)] text-amber-50" : "brass-plate text-stone-900",
          )}
        >
          {on && <span className="absolute -inset-2 animate-candle rounded-full border-2 border-[hsl(354_62%_52%/0.7)]" aria-hidden="true" />}
          {on ? <Square size={24} fill="currentColor" aria-hidden="true" /> : <Mic size={32} aria-hidden="true" />}
        </button>
        <div className="min-w-0 text-sm leading-relaxed text-amber-100/80" aria-live="polite">
          {problem ?? (!supported ? "This browser can't listen. Use Chrome, Safari or Edge, or tap the page below and use your keyboard's microphone." : on ? "Listening. Pause to end a line." : text ? "Tap to keep going, or fix anything by hand." : "Tap and say your poem out loud. Every pause starts a new line.")}
        </div>
      </div>

      {rhymes ? (
        <div className="mt-6 min-h-[34vh] rounded-md border border-amber-100/15 bg-black/30 p-4">
          <RhymedPoem text={text} />
        </div>
      ) : (
        <textarea
          ref={page}
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 20000))}
          aria-label="Your poem"
          className="mt-6 min-h-[34vh] w-full resize-none rounded-md border border-amber-100/15 bg-black/30 p-4 font-body text-lg leading-[1.9] text-amber-50 outline-none focus:border-amber-300/50"
        />
      )}
      <p className="mt-1 min-h-6 truncate font-body text-base italic text-amber-300/80">{hearing}</p>
      {supported && (
        <p className="mt-2 text-xs leading-relaxed text-amber-100/60">
          Say <b className="font-semibold text-amber-100/85">new stanza</b> for a break, <b className="font-semibold text-amber-100/85">scratch that</b> to drop the last line, or <b className="font-semibold text-amber-100/85">comma</b> for a comma.
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className={saveClass} disabled={!text.trim()} onClick={() => { stop(); keep(); }}>
          Keep as a draft
        </button>
        <button type="button" className={plainClass} disabled={lines < 2 || on} onClick={() => setRhymes((v) => !v)}>
          {rhymes ? "Back to the page" : "Show the rhymes"}
        </button>
      </div>
    </div>
  );
};
