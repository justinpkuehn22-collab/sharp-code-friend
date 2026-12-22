import { useState } from "react";
import { Check, PenLine } from "lucide-react";
import { famousPoems, type FamousPoem } from "@/data/famous-poems";
import { poemStudies } from "@/data/poem-study";
import { schemeById } from "@/data/rhyme-schemes";
import type { WritingPrompt } from "@/data/writing-prompts";
import { MarkedVerse } from "@/components/marked-verse";
import { SaveGreatButton } from "@/components/save-great-button";
import { hideWords } from "@/lib/study";
import { useStudyStore } from "@/stores/study-store";
import { cn } from "@/lib/utils";

type Mode = "notes" | "rhyme" | "heart";
const modes: Array<{ id: Mode; label: string }> = [
  { id: "notes", label: "Notice" },
  { id: "rhyme", label: "Rhyme" },
  { id: "heart", label: "By heart" },
];
const heartLevels = ["All the words", "Some gone", "First letters", "From memory"];
const verse = "font-body text-base leading-[1.95] text-[hsl(34,22%,74%)]";
const label = "text-[11px] uppercase tracking-[0.2em] text-amber-400/80";

// The poem with the noted phrases marked; tapping one opens its note right under the line
const NotedVerse = ({ text, notes }: { text: string; notes: Array<[string, string]> }) => {
  const [open, setOpen] = useState<number | null>(0);
  const seen = new Set<number>();
  return (
    <div className={verse}>
      {text.split("\n").map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-5" />;
        const n = notes.findIndex(([q], k) => !seen.has(k) && line.includes(q));
        if (n < 0) return <div key={i}>{line}</div>;
        seen.add(n);
        const [phrase, note] = notes[n];
        const at = line.indexOf(phrase);
        return (
          <div key={i}>
            {line.slice(0, at)}
            <button
              type="button"
              aria-expanded={open === n}
              onClick={() => setOpen(open === n ? null : n)}
              className={cn(
                "inline rounded-sm text-left underline decoration-amber-300/60 decoration-dotted underline-offset-4 transition",
                open === n ? "bg-amber-300/15 text-amber-50" : "text-amber-100 hover:bg-white/5",
              )}
            >
              {phrase}
            </button>
            {line.slice(at + phrase.length)}
            {open === n && <p className="mb-2 mt-1 animate-fade-in border-l-2 border-amber-400/60 pl-3 text-sm leading-relaxed text-amber-50/85">{note}</p>}
          </div>
        );
      })}
    </div>
  );
};

const HeartVerse = ({ text }: { text: string }) => {
  const [level, setLevel] = useState(1);
  const [peeked, setPeeked] = useState<number | null>(null);
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label="How much to hide">
        {heartLevels.map((l, i) => (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={level === i}
            onClick={() => {
              setLevel(i);
              setPeeked(null);
            }}
            className={cn("rounded-full border px-2.5 py-0.5 text-xs transition", level === i ? "border-amber-400 bg-amber-400/15 text-amber-50" : "border-amber-100/15 text-amber-100/60 hover:text-amber-50")}
          >
            {l}
          </button>
        ))}
      </div>
      <p className="mb-4 text-xs text-amber-100/50">Say it aloud. Tap a line to check yourself.</p>
      <div className={verse}>
        {text.split("\n").map((line, i) =>
          line.trim() ? (
            <button key={i} type="button" onClick={() => setPeeked(peeked === i ? null : i)} className={cn("block w-full rounded-sm text-left", peeked === i && "text-amber-50")}>
              {peeked === i ? line : hideWords(line, level)}
            </button>
          ) : (
            <div key={i} className="h-5" />
          ),
        )}
      </div>
    </div>
  );
};

interface PoemStudyViewProps {
  poem: FamousPoem;
  isAdmin: boolean;
  canSave: boolean;
  onWrite?: (prompt: WritingPrompt) => void;
}

// A close reading: what to notice, how the rhyme works, old words, and a move to borrow
export const PoemStudyView = ({ poem, isAdmin, canSave, onWrite }: PoemStudyViewProps) => {
  const study = poemStudies[poem.id];
  const [mode, setMode] = useState<Mode>("notes");
  const { studied, toggleStudied, openPoem, openScheme } = useStudyStore();
  const done = studied.includes(poem.id);
  const scheme = schemeById(study.schemeId);
  const cousins = famousPoems.filter((p) => p.id !== poem.id && poemStudies[p.id].form === study.form).slice(0, 4);

  return (
    <article>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-bold text-[hsl(38,55%,70%)]">{poem.title}</h3>
          <p className="text-sm italic text-amber-100/60">
            {poem.poet} · {poem.year}
            {poem.excerpt && " · a passage from the poem"}
          </p>
        </div>
        {isAdmin && canSave && <SaveGreatButton great={{ save: { title: poem.title, author: poem.poet, content: poem.text, tags: poem.excerpt ? ["excerpt"] : undefined } }} large />}
      </div>
      <p className="mb-5 text-sm leading-relaxed text-amber-100/75">{poem.note}</p>

      <div className="mb-5 inline-flex rounded-full border border-amber-100/15 bg-black/30 p-0.5" role="radiogroup" aria-label="Way to read">
        {modes.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} onClick={() => setMode(m.id)} className={cn("rounded-full px-3.5 py-1 text-xs transition", mode === m.id ? "bg-amber-400 font-semibold text-stone-900" : "text-amber-100/70 hover:text-amber-50")}>
            {m.label}
          </button>
        ))}
      </div>

      {mode === "notes" && <NotedVerse text={poem.text} notes={study.notice} />}
      {mode === "rhyme" && (
        <>
          <MarkedVerse text={poem.text} scheme={study.scheme} />
          <p className="mt-5 border-l-2 border-amber-400/60 pl-3 text-sm leading-relaxed text-amber-50/85">{study.why}</p>
        </>
      )}
      {mode === "heart" && <HeartVerse text={poem.text} />}

      <dl className="mt-7 grid gap-x-6 gap-y-4 border-t border-amber-100/10 pt-5 text-sm sm:grid-cols-2">
        <div>
          <dt className={label}>Form</dt>
          <dd className="mt-1 text-amber-50/90">
            {study.form}
            {scheme && (
              <button type="button" onClick={() => openScheme(scheme.id)} className="mt-0.5 block text-xs text-amber-300 underline-offset-4 hover:underline">
                Learn: {scheme.name}
              </button>
            )}
          </dd>
        </div>
        <div>
          <dt className={label}>Beat</dt>
          <dd className="mt-1 text-amber-50/90">{study.beat}</dd>
        </div>
        {study.words && (
          <div className="sm:col-span-2">
            <dt className={label}>Old words</dt>
            <dd className="mt-1 leading-relaxed text-amber-100/70">
              {study.words.map(([w, m], i) => (
                <span key={w}>
                  {i > 0 && "; "}
                  <em className="text-amber-50/90">{w}</em>, {m}
                </span>
              ))}
              .
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-6 rounded-md border border-amber-300/25 bg-amber-300/[0.06] p-4">
        <p className={label}>Steal this</p>
        <p className="mt-1.5 text-sm leading-relaxed text-amber-50">{study.steal}</p>
        {onWrite && (
          <button
            type="button"
            onClick={() => onWrite({ id: `study-${poem.id}`, mood: "reflection", prompt: `After ${poem.poet}'s “${poem.title}”: ${study.steal}` })}
            className="brass-plate mt-3 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-stone-900"
          >
            <PenLine size={12} aria-hidden="true" /> Try it in a new poem
          </button>
        )}
      </div>

      {cousins.length > 0 && (
        <div className="mt-6">
          <p className={label}>Same form, different hands</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {cousins.map((c) => (
              <button key={c.id} type="button" onClick={() => openPoem(c.id)} className="rounded-full border border-amber-100/15 px-3 py-1 text-xs text-amber-100/80 hover:text-amber-50">
                {c.title} <span className="text-amber-100/45">· {c.poet.split(" ").pop()}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        aria-pressed={done}
        onClick={() => toggleStudied(poem.id)}
        className={cn("mt-7 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition", done ? "border-emerald-300/40 text-emerald-200" : "border-amber-100/20 text-amber-100/70 hover:text-amber-50")}
      >
        <Check size={13} aria-hidden="true" /> {done ? "Studied" : "Mark as studied"}
      </button>
    </article>
  );
};
