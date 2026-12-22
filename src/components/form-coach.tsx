import { useMemo } from "react";
import { Check, X } from "lucide-react";
import { rhymeSchemes, schemeById } from "@/data/rhyme-schemes";
import { guideFor } from "@/lib/form-guide";
import { SchemeTiles } from "@/components/scheme-tiles";
import { useStudyStore } from "@/stores/study-store";

// At the writer's desk: pick a form and it says what the next line needs
export const FormCoach = ({ content }: { content: string }) => {
  const { writingForm, setWritingForm, openScheme } = useStudyStore();
  const scheme = writingForm ? schemeById(writingForm) : null;
  const guide = useMemo(() => (scheme?.cycle ? guideFor(scheme.cycle, content) : null), [scheme, content]);
  const misses = guide?.lines.map((l, i) => ({ ...l, n: i + 1 })).filter((l) => !l.ok) ?? [];
  const answered = guide?.lines.filter((l) => l.answers).length ?? 0;

  return (
    <section>
      <h3 className="mb-2 text-[11px] uppercase tracking-[0.2em] text-amber-400/80">Write in a form</h3>
      <select
        value={writingForm ?? ""}
        onChange={(e) => setWritingForm(e.target.value || null)}
        aria-label="Form to write in"
        className="w-full rounded border border-amber-100/15 bg-stone-950 px-2 py-1.5 text-sm text-amber-50"
      >
        <option value="">No form, just write</option>
        {rhymeSchemes.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
      {scheme && (
        <div className="mt-3 space-y-2 text-xs leading-relaxed text-amber-100/75">
          <SchemeTiles pattern={scheme.pattern} small />
          <p>{scheme.recipe}</p>
          {guide && (
            <p className="rounded border border-amber-300/25 bg-amber-300/[0.06] px-2.5 py-2 text-sm text-amber-50" aria-live="polite">
              {guide.next.kind === "done"
                ? "That's every line. Read it aloud."
                : guide.next.kind === "rhyme"
                  ? <>Next line: rhyme with <strong className="text-amber-300">{guide.next.word}</strong></>
                  : guide.next.kind === "new"
                    ? "Next line: start a new sound"
                    : "Next line: end it however you like"}
            </p>
          )}
          {guide && answered > 0 && misses.length === 0 && (
            <p className="flex items-center gap-1.5 text-emerald-300">
              <Check size={12} aria-hidden="true" /> Every rhyme is landing so far.
            </p>
          )}
          {misses.slice(0, 4).map((l) => (
            <p key={l.n} className="flex items-start gap-1.5">
              <X size={12} aria-hidden="true" className="mt-1 shrink-0 text-rose-300" />
              <span>
                Line {l.n}: “{l.word}” doesn't answer “{l.answers}”.
              </span>
            </p>
          ))}
          <button type="button" onClick={() => openScheme(scheme.id)} className="text-amber-300 underline-offset-4 hover:underline">
            See how it works
          </button>
        </div>
      )}
    </section>
  );
};
