import { useState } from "react";
import { MarkedVerse } from "@/components/marked-verse";
import { SchemeTiles } from "@/components/scheme-tiles";
import { earQuestion } from "@/lib/study";
import { useStudyStore } from "@/stores/study-store";
import { cn } from "@/lib/utils";

// Read a real stanza, say which lines rhyme
export const EarTrainer = () => {
  const [q, setQ] = useState(() => earQuestion());
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const { bestStreak, recordStreak, openPoem } = useStudyStore();
  const pick = (o: string) => {
    if (picked) return;
    setPicked(o);
    const next = o === q.answer ? streak + 1 : 0;
    setStreak(next);
    recordStreak(next);
  };
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-5 flex items-baseline justify-between gap-3">
        <h3 className="font-display text-xl text-amber-100">Which lines rhyme?</h3>
        <p className="text-xs tabular-nums text-amber-100/60">
          Streak {streak} · Best {bestStreak}
        </p>
      </div>
      <MarkedVerse text={q.lines.join("\n")} scheme={q.answer} reveal={picked !== null} />
      <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Rhyme schemes">
        {q.options.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => pick(o)}
            disabled={picked !== null}
            className={cn(
              "flex items-center justify-center rounded-md border px-3 py-2.5 font-display text-lg tracking-[0.25em] transition",
              picked === null && "border-amber-100/20 text-amber-50 hover:border-amber-300/60 hover:bg-white/5",
              picked !== null && o === q.answer && "border-emerald-300/60 bg-emerald-400/10 text-emerald-100",
              picked !== null && o !== q.answer && (o === picked ? "border-rose-300/60 text-rose-200" : "border-amber-100/10 text-amber-100/30"),
            )}
          >
            {o.replace(/x/g, "–")}
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-amber-100/45">Same letter means the lines rhyme. A dash means no rhyme.</p>
      {picked && (
        <div className="mt-5 animate-fade-in border-t border-amber-100/10 pt-4" aria-live="polite">
          <p className="text-sm text-amber-50/90">
            {picked === q.answer ? "That's it." : "Not this time. Look at the colours above:"} <SchemeTiles pattern={q.answer} small />
          </p>
          <p className="mt-1.5 text-xs text-amber-100/60">
            From <em>{q.poem.title}</em> by {q.poem.poet}.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setQ(earQuestion());
                setPicked(null);
              }}
              className="brass-plate rounded-full px-4 py-1.5 text-xs font-semibold text-stone-900"
            >
              Next one
            </button>
            <button type="button" onClick={() => openPoem(q.poem.id)} className="rounded-full border border-amber-300/40 px-4 py-1.5 text-xs text-amber-50 hover:bg-white/5">
              Study this poem
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
