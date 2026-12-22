import { useEffect, useMemo, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Candle } from "@/components/bar-props";
import { ChessBoard, type Piece } from "@/components/room-art";
import { SchemeTiles } from "@/components/scheme-tiles";
import { famousPoems } from "@/data/famous-poems";
import { rhymeSchemes } from "@/data/rhyme-schemes";
import { constraints, duel, opponents, type DuelMove } from "@/lib/duel";
import { useStudyStore } from "@/stores/study-store";
import { cn } from "@/lib/utils";

export type Activity = "duel" | "blackout" | "sprint" | "dice";
export interface NewDraft {
  title: string;
  content: string;
  tags?: string[];
}
interface TableActivityProps {
  activity: Activity | null;
  onClose: () => void;
  onSaveDraft: (draft: NewDraft) => void;
  // Opens a new poem with a note above it, and a form to guide it
  onWrite: (note: string, formId?: string) => void;
}

const brass = "brass-plate rounded-full px-5 py-2.5 text-sm font-semibold text-stone-900 transition active:scale-[0.97] disabled:opacity-40";
const ghost = "rounded-full border border-amber-100/25 px-4 py-2 text-sm text-amber-100/85 transition hover:text-amber-50 active:scale-[0.97]";

// ---------- Chess: answer the poet's line ----------
const files = [0, 1, 2, 3, 4, 5, 6];
const kinds = ["r", "n", "b", "q", "k", "b", "n"] as const;
// Pieces fall from the edges in, so the king is last
const order = [0, 6, 1, 5, 2, 3, 4];

const Duel = () => {
  const [poet, setPoet] = useState<string | null>(null);
  const [moves, setMoves] = useState<DuelMove[]>([]);
  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ mine: 0, theirs: 0 });
  const { beaten, recordWin, openPoem } = useStudyStore();
  const move = moves[turn];
  const over = poet !== null && !move;

  const start = (name: string) => {
    setPoet(name);
    setMoves(duel(name));
    setTurn(0);
    setPicked(null);
    setScore({ mine: 0, theirs: 0 });
  };
  const answer = (line: string) => {
    if (picked || !move) return;
    setPicked(line);
    setScore((s) => (line === move.answer ? { ...s, mine: s.mine + 1 } : { ...s, theirs: s.theirs + 1 }));
  };
  const next = () => {
    if (turn === moves.length - 1 && poet && score.mine > score.theirs) recordWin(poet);
    setPicked(null);
    setTurn((t) => t + 1);
  };

  const pieces = useMemo<Piece[]>(() => {
    const gone = (n: number) => new Set(order.slice(0, n));
    const [t, m] = [gone(score.mine), gone(score.theirs)];
    return [
      ...files.filter((i) => !t.has(i)).map((i): Piece => ({ kind: kinds[i], white: false, file: i, rank: 1 })),
      ...files.filter((i) => !m.has(i)).map((i): Piece => ({ kind: kinds[i], white: true, file: i, rank: 6 })),
    ];
  }, [score]);

  if (!poet)
    return (
      <div>
        <p className="mb-5 text-sm leading-relaxed text-amber-100/80">They play a line. You find the one that comes next. Get it right and you take a piece; get it wrong and they take one of yours.</p>
        <ul className="space-y-1">
          {opponents.map((o) => (
            <li key={o.poet}>
              <button type="button" onClick={() => start(o.poet)} className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-3 text-left transition hover:bg-white/5">
                <span>
                  <span className="block font-display text-lg text-amber-50">{o.poet}</span>
                  <span className="block text-sm text-amber-100/60">{o.style}</span>
                </span>
                {beaten.includes(o.poet) && <span className="flex items-center gap-1 text-xs text-emerald-300"><Check size={13} aria-hidden="true" /> Beaten</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <div>
      <ChessBoard pieces={pieces} className="mx-auto -mt-4 mb-2 h-auto w-full max-w-[22rem]" />
      <p className="mb-5 text-center text-sm tabular-nums text-amber-100/70" aria-live="polite">
        You {score.mine}, {poet.split(" ").pop()} {score.theirs}
      </p>
      {over ? (
        <div className="text-center">
          <p className="font-deco text-2xl text-amber-100">{score.mine > score.theirs ? "Checkmate." : "Not tonight."}</p>
          <p className="mt-2 text-sm text-amber-100/75">
            {score.mine > score.theirs ? `You read ${poet} better than ${poet} expected.` : `${poet} takes it, ${score.theirs} to ${score.mine}.`}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" className={brass} onClick={() => start(poet)}>Play again</button>
            <button type="button" className={ghost} onClick={() => setPoet(null)}>Someone else</button>
          </div>
        </div>
      ) : (
        <>
          <blockquote className="border-l-2 border-amber-400/60 pl-4 font-body text-lg italic leading-relaxed text-amber-50">
            {move.given.map((l) => <span key={l} className="block">{l}</span>)}
          </blockquote>
          <div className="mt-5 grid gap-2">
            {move.options.map((o) => (
              <button
                key={o}
                type="button"
                disabled={picked !== null}
                onClick={() => answer(o)}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-md border px-4 py-3 text-left font-body text-base transition",
                  picked === null && "border-amber-100/20 text-amber-50/90 hover:border-amber-300/60 hover:bg-white/5",
                  picked !== null && o === move.answer && "border-emerald-300/60 bg-emerald-400/10 text-emerald-50",
                  picked !== null && o !== move.answer && (o === picked ? "border-rose-300/60 text-rose-100" : "border-amber-100/10 text-amber-100/35"),
                )}
              >
                {o}
                {picked !== null && o === move.answer && <Check size={15} aria-hidden="true" className="shrink-0" />}
                {picked === o && o !== move.answer && <X size={15} aria-hidden="true" className="shrink-0" />}
              </button>
            ))}
          </div>
          {picked && (
            <div className="mt-5 flex animate-fade-in flex-wrap items-center justify-between gap-3">
              <button type="button" onClick={() => openPoem(move.poem.id)} className="text-sm text-amber-300 underline-offset-4 hover:underline">
                From {move.poem.title}
              </button>
              <button type="button" className={brass} onClick={next}>{turn === moves.length - 1 ? "Finish" : "Next move"}</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ---------- Blackout: find a poem inside a poem ----------
const pages = famousPoems.filter((p) => p.text.length > 420);

const Blackout = ({ onSave }: { onSave: (d: NewDraft) => void }) => {
  const [n, setN] = useState(() => Math.floor(Math.random() * pages.length));
  const [kept, setKept] = useState<Set<string>>(new Set());
  const [dark, setDark] = useState(false);
  const page = pages[n];
  const lines = useMemo(() => page.text.split("\n").filter((l) => l.trim()).slice(0, 18).map((l) => l.split(/\s+/)), [page]);
  const found = lines.map((ws, i) => ws.filter((_, j) => kept.has(`${i}-${j}`)).map((w) => w.replace(/^["“‘(]+|["”’),.;:!?—-]+$/g, "")).join(" ")).filter(Boolean);
  const toggle = (k: string) =>
    setKept((s) => {
      const c = new Set(s);
      if (!c.delete(k)) c.add(k);
      return c;
    });
  return (
    <div>
      <p className="mb-4 text-sm leading-relaxed text-amber-100/80">Tap the words you want to keep, then black out the rest. What's left is yours.</p>
      <div className="paper rounded-[3px] px-5 py-6 text-stone-900 sm:px-8">
        {lines.map((ws, i) => (
          <p key={i} className="font-body text-[17px] leading-[2.1]">
            {ws.map((w, j) => {
              const k = `${i}-${j}`;
              const on = kept.has(k);
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(k)}
                  className={cn("rounded-[2px] px-1 transition-colors duration-300", on ? "bg-[hsl(44_80%_66%)] font-medium" : dark ? "rounded-none bg-stone-950 text-stone-950 shadow-[0_0_0_1.5px_rgb(12_10_9)]" : "hover:bg-stone-900/10")}
                >
                  {w}
                </button>
              );
            })}
          </p>
        ))}
        <p className="mt-4 text-sm italic text-stone-700">{page.title}, {page.poet}</p>
      </div>
      {found.length > 0 && <p className="mt-5 whitespace-pre-line border-l-2 border-amber-400/60 pl-4 font-body text-lg leading-relaxed text-amber-50" aria-live="polite">{found.join("\n")}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className={brass} disabled={found.length === 0} onClick={() => onSave({ title: `Found in ${page.title}`, content: found.join("\n"), tags: ["blackout"] })}>Keep as a draft</button>
        <button type="button" className={ghost} disabled={found.length === 0} onClick={() => setDark((d) => !d)}>{dark ? "Lift the ink" : "Black out the rest"}</button>
        <button
          type="button"
          className={ghost}
          onClick={() => {
            setN((x) => (x + 1 + Math.floor(Math.random() * (pages.length - 1))) % pages.length);
            setKept(new Set());
            setDark(false);
          }}
        >
          Another page
        </button>
      </div>
    </div>
  );
};

// ---------- Candle: write until it burns down ----------
const Sprint = ({ onSave }: { onSave: (d: NewDraft) => void }) => {
  const [minutes, setMinutes] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const [text, setText] = useState("");
  const latest = useRef("");
  latest.current = text;
  const save = useRef(onSave);
  save.current = onSave;
  const saved = useRef(false);
  useEffect(() => {
    if (minutes === null) return;
    const until = Date.now() + minutes * 60_000;
    const t = window.setInterval(() => setLeft(Math.max(0, until - Date.now())), 250);
    return () => window.clearInterval(t);
  }, [minutes]);
  const keep = () => {
    if (saved.current || !latest.current.trim()) return;
    saved.current = true;
    save.current({ title: "", content: latest.current.trim(), tags: ["candle"] });
  };
  // Closing early never loses what was written
  useEffect(() => () => keep(), []);
  if (minutes === null)
    return (
      <div className="text-center">
        <Candle className="mx-auto mb-5 h-32 w-16" />
        <p className="mx-auto mb-5 max-w-sm text-sm leading-relaxed text-amber-100/80">Pick a candle. Write until it burns down, and don't stop to fix anything.</p>
        <div className="flex flex-wrap justify-center gap-2">
          {[3, 5, 10].map((m) => (
            <button
              key={m}
              type="button"
              className={m === 5 ? brass : ghost}
              onClick={() => {
                setLeft(m * 60_000);
                setMinutes(m);
              }}
            >
              {m} minutes
            </button>
          ))}
        </div>
      </div>
    );
  const share = left / (minutes * 60_000);
  const secs = Math.ceil(left / 1000);
  return (
    <div>
      <div className="mb-4 flex items-end gap-4">
        <div className="relative h-28 w-10 shrink-0" aria-hidden="true">
          <div className="absolute bottom-3 left-1/2 w-6 -translate-x-1/2 rounded-t bg-[linear-gradient(90deg,hsl(40_35%_66%),hsl(44_60%_92%)_40%,hsl(40_35%_70%))] transition-[height] duration-500 ease-linear" style={{ height: `${6 + share * 66}px` }}>
            {left > 0 && <span className="absolute -top-5 left-1/2 -ml-[5px] h-5 w-[10px] origin-bottom animate-candle rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-[radial-gradient(ellipse_at_50%_75%,hsl(50_100%_92%),hsl(44_100%_64%)_60%,hsl(42_90%_50%))]" />}
          </div>
          <div className="brass-plate absolute bottom-0 h-3 w-full rounded-b-full" />
        </div>
        <p className="font-deco text-2xl tabular-nums text-amber-100" role="timer">
          {left > 0 ? `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}` : "Burned down."}
        </p>
      </div>
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, 20000))}
        aria-label="Write"
        placeholder="Go."
        className="min-h-[38vh] w-full resize-none rounded-md border border-amber-100/15 bg-black/30 p-4 font-body text-lg leading-[1.9] text-amber-50 outline-none placeholder:text-amber-100/40 focus:border-amber-300/50"
      />
      <button type="button" className={cn(brass, "mt-4")} disabled={!text.trim()} onClick={keep}>Keep as a draft</button>
    </div>
  );
};

// ---------- Dice: a form and a catch ----------
const forms = rhymeSchemes.filter((s) => s.cycle);
const pips: Record<number, Array<[number, number]>> = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] };
const Die = ({ face, rolling }: { face: number; rolling: boolean }) => (
  <svg viewBox="0 0 64 64" className={cn("h-20 w-20 drop-shadow-[0_8px_10px_rgba(0,0,0,0.6)] transition-transform duration-700 ease-out motion-reduce:transition-none", rolling && "rotate-[540deg] scale-75")} aria-hidden="true">
    <rect x="3" y="3" width="58" height="58" rx="11" fill="hsl(42 42% 86%)" stroke="hsl(38 40% 60%)" strokeWidth="1.5" />
    {pips[face].map(([x, y]) => <circle key={`${x}${y}`} cx={x * 16} cy={y * 16} r="5" fill="hsl(158 45% 14%)" />)}
  </svg>
);
const roll = () => ({ form: forms[Math.floor(Math.random() * forms.length)], rule: constraints[Math.floor(Math.random() * constraints.length)], faces: [1, 2].map(() => 1 + Math.floor(Math.random() * 6)) });

const DiceRoll = ({ onWrite }: { onWrite: TableActivityProps["onWrite"] }) => {
  const [r, setR] = useState(roll);
  const [rolling, setRolling] = useState(false);
  const again = () => {
    setRolling(true);
    window.setTimeout(() => {
      setR(roll());
      setRolling(false);
    }, 450);
  };
  return (
    <div className="text-center">
      <div className="mb-6 flex justify-center gap-6">
        {r.faces.map((f, i) => <Die key={i} face={f} rolling={rolling} />)}
      </div>
      <div className={cn("transition-opacity duration-300", rolling && "opacity-0")} aria-live="polite">
        <p className="text-sm text-amber-100/65">Write a poem in</p>
        <p className="mt-1 font-deco text-3xl text-amber-100">{r.form.name}</p>
        <div className="mt-3 flex justify-center"><SchemeTiles pattern={r.form.pattern.split("/").slice(0, 2).join("/")} small /></div>
        <p className="mt-6 text-sm text-amber-100/65">The catch</p>
        <p className="mt-1 font-display text-xl italic text-amber-50">{r.rule}</p>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <button type="button" className={brass} onClick={() => onWrite(`${r.form.name}. ${r.rule}`, r.form.id)}>Write it</button>
        <button type="button" className={ghost} onClick={again}>Roll again</button>
      </div>
    </div>
  );
};

const titles: Record<Activity, [string, string]> = {
  duel: ["Play a poet", "Answer a famous poet's line with the line that comes next"],
  blackout: ["Blackout", "Make a poem by keeping only some of the words on a page"],
  sprint: ["By candlelight", "A timed writing sprint"],
  dice: ["Roll for it", "Dice pick a form and a rule to write with"],
};

export const TableActivity = ({ activity, onClose, onSaveDraft, onWrite }: TableActivityProps) => (
  <Dialog open={activity !== null} onOpenChange={(o) => !o && onClose()}>
    <DialogContent className="max-h-[92dvh] max-w-xl gap-0 overflow-y-auto border-amber-200/15 bg-[hsl(20,18%,9%)] px-5 py-6 text-amber-50 sm:px-8">
      {activity && (
        <>
          <DialogHeader className="mb-4 space-y-0 text-left">
            <DialogTitle className="font-deco text-3xl font-normal text-amber-100">{titles[activity][0]}</DialogTitle>
            <DialogDescription className="sr-only">{titles[activity][1]}</DialogDescription>
          </DialogHeader>
          {activity === "duel" && <Duel />}
          {activity === "blackout" && <Blackout onSave={(d) => { onSaveDraft(d); onClose(); }} />}
          {activity === "sprint" && <Sprint onSave={(d) => { onSaveDraft(d); onClose(); }} />}
          {activity === "dice" && <DiceRoll onWrite={(n, f) => { onClose(); onWrite(n, f); }} />}
        </>
      )}
    </DialogContent>
  </Dialog>
);
