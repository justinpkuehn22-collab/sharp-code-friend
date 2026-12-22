import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, GraduationCap, PenLine, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { famousPoems } from "@/data/famous-poems";
import { poemStudies } from "@/data/poem-study";
import { flights } from "@/data/reading-flights";
import { rhymeSchemes, schemeById, type RhymeScheme } from "@/data/rhyme-schemes";
import type { WritingPrompt } from "@/data/writing-prompts";
import { EarTrainer } from "@/components/ear-trainer";
import { MarkedVerse } from "@/components/marked-verse";
import { PoemStudyView } from "@/components/poem-study-view";
import { SchemeTiles } from "@/components/scheme-tiles";
import { famousById } from "@/lib/study";
import { useStudyStore, type StudyTab } from "@/stores/study-store";
import { cn } from "@/lib/utils";

interface StudyRoomProps {
  isAdmin: boolean;
  canSave: boolean;
  onWrite?: (prompt: WritingPrompt) => void;
}

const tabs: Array<{ id: StudyTab; label: string }> = [
  { id: "poems", label: "Close readings" },
  { id: "schemes", label: "Rhyme school" },
  { id: "flights", label: "Tasting flights" },
  { id: "ear", label: "Train your ear" },
];
const label = "text-[11px] uppercase tracking-[0.2em] text-amber-400/80";
const byYear = [...famousPoems].sort((a, b) => a.year - b.year);

const exampleOf = (s: RhymeScheme) => {
  if (!("poemId" in s.example)) return { ...s.example, poemId: null };
  const { poemId, from, to } = s.example;
  const poem = famousById.get(poemId)!;
  let n = 0;
  const text = poem.text
    .split("\n")
    .filter((l) => (l.trim() ? ++n >= from && n <= to : n >= from && n < to))
    .join("\n");
  return { title: poem.title, poet: poem.poet, year: poem.year, text, scheme: poemStudies[poemId].scheme.replace(/\//g, "").slice(from - 1, to), poemId };
};

const SchemeLesson = ({ scheme, onWrite }: { scheme: RhymeScheme; onWrite?: (id: string) => void }) => {
  const openPoem = useStudyStore((s) => s.openPoem);
  const ex = exampleOf(scheme);
  const more = famousPoems.filter((p) => poemStudies[p.id].schemeId === scheme.id && p.id !== ex.poemId).slice(0, 5);
  return (
    <article>
      <h3 className="font-display text-2xl font-bold text-[hsl(38,55%,70%)]">{scheme.name}</h3>
      <p className="mt-0.5 font-display italic text-amber-100/70">{scheme.feel}</p>
      <div className="my-5">
        <SchemeTiles pattern={scheme.pattern} />
        <p className="mt-2 text-sm text-amber-50/90">{scheme.recipe}</p>
      </div>
      <p className="text-sm leading-relaxed text-amber-100/80">{scheme.why}</p>

      <div className="mt-6 rounded-md border border-amber-100/10 bg-white/[0.03] p-4 sm:p-5">
        <MarkedVerse text={ex.text} scheme={ex.scheme} />
        <p className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-100/55">
          <span>
            <em>{ex.title}</em>, {ex.poet}, {ex.year}
          </span>
          {ex.poemId && (
            <button type="button" onClick={() => openPoem(ex.poemId!)} className="text-amber-300 underline-offset-4 hover:underline">
              Study the poem
            </button>
          )}
        </p>
      </div>

      <dl className="mt-6 space-y-4 text-sm leading-relaxed">
        <div>
          <dt className={label}>Reach for it when</dt>
          <dd className="mt-1 text-amber-50/90">{scheme.useWhen}</dd>
        </div>
        <div>
          <dt className={label}>Where it comes from</dt>
          <dd className="mt-1 text-amber-100/70">{scheme.history}</dd>
        </div>
        {more.length > 0 && (
          <div>
            <dt className={label}>Hear it again in</dt>
            <dd className="mt-2 flex flex-wrap gap-2">
              {more.map((p) => (
                <button key={p.id} type="button" onClick={() => openPoem(p.id)} className="rounded-full border border-amber-100/15 px-3 py-1 text-xs text-amber-100/80 hover:text-amber-50">
                  {p.title}
                </button>
              ))}
            </dd>
          </div>
        )}
      </dl>
      {onWrite && (
        <button type="button" onClick={() => onWrite(scheme.id)} className="brass-plate mt-6 flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-stone-900">
          <PenLine size={13} aria-hidden="true" /> Write one, with a guide
        </button>
      )}
    </article>
  );
};

// The study: close readings, the rhyme school, tasting flights and the ear trainer.
// Open to guests; writing and saving are the owner's.
export const StudyRoom = ({ isAdmin, canSave, onWrite }: StudyRoomProps) => {
  const { open, tab, poemId, schemeId, flightId, studied, setOpen, show, openPoem, openScheme, openFlight, back, setWritingForm } = useStudyStore();
  const [filter, setFilter] = useState("");
  const poem = tab === "poems" && poemId ? famousById.get(poemId) : undefined;
  const scheme = tab === "schemes" && schemeId ? schemeById(schemeId) : null;
  const flight = flightId ? flights.find((f) => f.id === flightId) : undefined;
  const step = poem && flight ? flight.pours.findIndex((p) => p.poemId === poem.id) : -1;
  const nextPour = step >= 0 ? flight?.pours[step + 1] : undefined;
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
  }, [tab, poemId, schemeId, flightId]);

  const list = useMemo(() => {
    const f = filter.trim().toLowerCase();
    return f ? byYear.filter((p) => `${p.title} ${p.poet} ${poemStudies[p.id].form}`.toLowerCase().includes(f)) : byYear;
  }, [filter]);

  const write = onWrite
    ? (prompt: WritingPrompt) => {
        setOpen(false);
        onWrite(prompt);
      }
    : undefined;
  const writeForm = write
    ? (id: string) => {
        const s = schemeById(id);
        if (!s) return;
        setWritingForm(id);
        write({ id: `form-${id}`, mood: "reflection", prompt: `${s.name}: ${s.recipe}` });
      }
    : undefined;
  const inside = Boolean(poem || scheme || (tab === "flights" && flight));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="z-[60] flex h-[92dvh] max-w-3xl flex-col gap-0 overflow-hidden border-amber-200/15 bg-[hsl(20,18%,9%)] p-0 text-amber-50">
        <DialogHeader className="space-y-0 px-5 pb-3 pt-5 text-left sm:px-8">
          <DialogTitle className="flex items-center gap-2 font-display text-2xl text-amber-100">
            <GraduationCap size={20} className="text-amber-400" aria-hidden="true" /> The study
          </DialogTitle>
          <DialogDescription className="sr-only">Close readings of famous poems, how rhyme schemes work, reading flights and an ear trainer</DialogDescription>
        </DialogHeader>
        <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-amber-200/10 px-4 pb-3 [scrollbar-width:none] sm:px-7">
          {tabs.map((t) => (
            <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => show(t.id)} className={cn("shrink-0 rounded-full px-3 py-1 text-xs transition", tab === t.id ? "bg-amber-400 font-semibold text-stone-900" : "text-amber-100/70 hover:text-amber-50")}>
              {t.label}
            </button>
          ))}
        </div>

        <div ref={body} className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
          {inside && (
            <button type="button" onClick={back} className="mb-4 flex items-center gap-1.5 text-xs text-amber-100/60 hover:text-amber-50">
              <ArrowLeft size={13} aria-hidden="true" /> {poem && flight ? flight.name : poem && schemeId ? schemeById(schemeId)?.name : tabs.find((t) => t.id === tab)?.label}
            </button>
          )}

          {poem ? (
            <>
              {step >= 0 && flight && (
                <p className="mb-5 border-l-2 border-amber-400/60 pl-3 font-display text-sm italic text-amber-100/80">
                  Glass {step + 1} of {flight.pours.length}. {flight.pours[step].because}
                </p>
              )}
              <PoemStudyView key={poem.id} poem={poem} isAdmin={isAdmin} canSave={canSave} onWrite={write} />
              {step >= 0 && flight && (
                <div className="mt-8 border-t border-amber-100/10 pt-5">
                  {nextPour ? (
                    <button type="button" onClick={() => openPoem(nextPour.poemId)} className="brass-plate rounded-full px-4 py-2 text-xs font-semibold text-stone-900">
                      Next glass: {famousById.get(nextPour.poemId)?.title}
                    </button>
                  ) : (
                    <p className="font-display text-lg italic text-amber-100/85">{flight.after}</p>
                  )}
                </div>
              )}
            </>
          ) : scheme ? (
            <SchemeLesson scheme={scheme} onWrite={writeForm} />
          ) : tab === "flights" && flight ? (
            <article>
              <h3 className="font-display text-2xl font-bold text-[hsl(38,55%,70%)]">{flight.name}</h3>
              <p className="mb-6 mt-0.5 font-display italic text-amber-100/70">{flight.tasting}</p>
              <ol className="space-y-1">
                {flight.pours.map((p, i) => {
                  const item = famousById.get(p.poemId)!;
                  return (
                    <li key={p.poemId}>
                      <button type="button" onClick={() => openPoem(p.poemId)} className="flex w-full items-start gap-4 rounded-md px-3 py-3 text-left transition hover:bg-white/5">
                        <span className="mt-0.5 font-display text-xl tabular-nums text-amber-400/80">{i + 1}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-base text-amber-50">{item.title}</span>
                          <span className="block text-xs text-amber-100/50">{item.poet}, {item.year}</span>
                          <span className="mt-1 block text-sm leading-relaxed text-amber-100/75">{p.because}</span>
                        </span>
                        {studied.includes(p.poemId) && <Check size={14} className="mt-1 shrink-0 text-emerald-300" aria-label="Studied" />}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-6 border-t border-amber-100/10 px-3 pt-5 font-display italic text-amber-100/80">{flight.after}</p>
            </article>
          ) : tab === "poems" ? (
            <>
              <div className="mb-3 flex items-center gap-2 rounded-full border border-amber-100/15 bg-black/30 px-3 py-2">
                <Search size={13} className="text-amber-100/40" aria-hidden="true" />
                <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="A title, a poet or a form, like sonnet" aria-label="Find a poem to study" className="w-full bg-transparent text-sm text-amber-50 outline-none placeholder:text-amber-100/40" />
              </div>
              <p className="mb-2 px-2 text-xs text-amber-100/50">
                {studied.length > 0 ? `${studied.length} of ${famousPoems.length} studied` : `${famousPoems.length} poems, oldest first`}
              </p>
              <ul className="grid sm:grid-cols-2 sm:gap-x-4">
                {list.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => openPoem(p.id)} className="flex w-full items-start justify-between gap-2 rounded px-2 py-2 text-left transition hover:bg-white/5">
                      <span className="min-w-0">
                        <span className="block text-sm text-amber-50/95">{p.title}</span>
                        <span className="block text-[11px] text-amber-100/50">{p.poet} · {p.year}</span>
                      </span>
                      {studied.includes(p.id) && <Check size={13} className="mt-1 shrink-0 text-emerald-300" aria-label="Studied" />}
                    </button>
                  </li>
                ))}
              </ul>
              {list.length === 0 && <p className="px-2 text-sm text-amber-100/50">Nothing by that name. Try a poet's last name.</p>}
            </>
          ) : tab === "schemes" ? (
            (["Short stanzas", "Whole poems", "Without rhyme"] as const).map((family) => (
              <section key={family} className="mb-6">
                <h3 className={cn(label, "mb-1 px-2")}>{family}</h3>
                <ul>
                  {rhymeSchemes.filter((s) => s.family === family).map((s) => (
                    <li key={s.id}>
                      <button type="button" onClick={() => openScheme(s.id)} className="flex w-full flex-col gap-2 rounded px-2 py-2.5 text-left transition hover:bg-white/5 sm:flex-row sm:items-center sm:justify-between">
                        <span>
                          <span className="block text-sm text-amber-50/95">{s.name}</span>
                          <span className="block text-xs text-amber-100/55">{s.feel}</span>
                        </span>
                        <SchemeTiles pattern={family === "Whole poems" ? s.pattern.split("/").slice(0, 2).join("/") : s.pattern} small />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          ) : tab === "flights" ? (
            <ul className="space-y-1">
              {flights.map((f) => (
                <li key={f.id}>
                  <button type="button" onClick={() => openFlight(f.id)} className="flex w-full items-baseline justify-between gap-4 rounded-md px-3 py-3 text-left transition hover:bg-white/5">
                    <span>
                      <span className="block font-display text-lg text-amber-50">{f.name}</span>
                      <span className="block text-sm italic text-amber-100/60">{f.tasting}</span>
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-amber-100/50">
                      {f.pours.filter((p) => studied.includes(p.poemId)).length}/{f.pours.length}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EarTrainer />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
