import { useMemo, useRef, useState } from "react";
import { BookOpen, Check, ChevronLeft, ChevronRight, ExternalLink, Library, Music, PenLine, Shuffle, Star } from "lucide-react";
import { toast } from "sonner";
import type { WritingPrompt } from "@/data/writing-prompts";
import { categories, rotation, themeCounts, type Category, type Great } from "@/lib/greats";
import { SaveMasterButton } from "@/components/save-master-button";
import { masterExamples } from "@/data/master-examples";
import { favoriteId, usePoemStore } from "@/stores/poem-store";
import { cn } from "@/lib/utils";

interface FromTheGreatsProps {
  // Owner only: write and save; guests just read
  isAdmin: boolean;
  onWrite?: (prompt: WritingPrompt) => void;
  onOpenLibrary?: () => void;
}

const today = () => Math.floor(Date.now() / 86_400_000);

const SaveButton = ({ great }: { great: Great }) => {
  const { poems, addFavorite, deletePoem } = usePoemStore();
  const { title, author, content, tags } = great.save;
  const id = favoriteId(title, author);
  const saved = poems.some((p) => p.id === id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => {
        if (saved) {
          deletePoem(id);
          toast.success(`Took "${title}" off your shelf.`);
        } else {
          addFavorite({ title, author, content, tags });
          toast.success(`"${title}" is on your favorites shelf.`);
        }
      }}
      className={cn(
        "flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition",
        saved ? "border border-amber-300/40 text-amber-100" : "border border-amber-300/50 text-amber-50 hover:bg-white/5",
      )}
    >
      {saved ? <Check size={11} aria-hidden="true" /> : <Star size={11} aria-hidden="true" />}
      {saved ? "On your shelf" : "Save to my shelf"}
    </button>
  );
};

const kindLabel = { poem: "Poem", world: "World poem", book: "From a novel", song: "Song" } as const;

const chip = (active: boolean) =>
  cn(
    "shrink-0 rounded-full border px-2.5 py-0.5 text-xs transition",
    active ? "border-amber-400 bg-amber-400/15 text-amber-50" : "border-amber-100/15 text-amber-100/60 hover:text-amber-50",
  );

// Everyone: swipe through passages from great poems and novels. The owner can also
// write from one or save it to the shelf.
export const FromTheGreats = ({ isAdmin, onWrite, onOpenLibrary }: FromTheGreatsProps) => {
  const [seed, setSeed] = useState(today);
  const [category, setCategory] = useState<Category>("all");
  const [theme, setTheme] = useState<string | null>(null);
  const items = useMemo(() => rotation(seed, 14, category, theme), [seed, category, theme]);
  const themes = useMemo(() => themeCounts().slice(0, 10).map(([t]) => t), []);
  const strip = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.85, behavior: "smooth" });

  return (
    <section aria-labelledby="greats-heading" className="mx-4 mb-6 rounded-md border border-amber-300/20 bg-black/35 p-4 sm:mx-8">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="greats-heading" className="flex items-center gap-2 font-display text-lg text-amber-100">
            <Library size={16} className="text-amber-400" aria-hidden="true" /> From the greats
          </h2>
          <p className="text-[11px] text-amber-100/50">Lines from great poems, novels and songs. Swipe for more; a new set each day.</p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setSeed((s) => s + 13)} className="mr-1 flex items-center gap-1 text-xs text-amber-100/70 hover:text-amber-50">
            <Shuffle size={12} aria-hidden="true" /> New set
          </button>
          <button type="button" onClick={() => scroll(-1)} className="hidden rounded-full border border-amber-100/15 p-1 text-amber-100/70 hover:text-amber-50 sm:block" aria-label="Previous">
            <ChevronLeft size={14} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scroll(1)} className="hidden rounded-full border border-amber-100/15 p-1 text-amber-100/70 hover:text-amber-50 sm:block" aria-label="More">
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Quick looks: by kind, then by what it's about */}
      <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]" role="radiogroup" aria-label="Kind">
        {categories.map((c) => (
          <button key={c.id} type="button" role="radio" aria-checked={category === c.id} onClick={() => setCategory(c.id)} className={chip(category === c.id)}>
            {c.label}
          </button>
        ))}
      </div>
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]" role="radiogroup" aria-label="Theme">
        <button type="button" role="radio" aria-checked={theme === null} onClick={() => setTheme(null)} className={chip(theme === null)}>
          Any theme
        </button>
        {themes.map((t) => (
          <button key={t} type="button" role="radio" aria-checked={theme === t} onClick={() => setTheme(theme === t ? null : t)} className={cn(chip(theme === t), "capitalize")}>
            {t}
          </button>
        ))}
      </div>
      {items.length === 0 && <p className="py-6 text-center text-sm text-amber-100/50">Nothing in that mix yet. Try another theme.</p>}

      <div ref={strip} className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((g) => {
          const master = g.masterId ? masterExamples.find((m) => m.id === g.masterId) : undefined;
          return (
            <article key={g.key} className="flex h-[26rem] w-[85%] shrink-0 snap-start flex-col overflow-hidden rounded-md border border-amber-100/10 bg-white/[0.03] p-4 sm:w-80">
              <p className="text-[10px] uppercase tracking-[0.18em] text-amber-400/75">{kindLabel[g.kind]}</p>
              <p className="mt-0.5 line-clamp-2 font-display text-base font-semibold leading-snug text-amber-50">{g.title}</p>
              <p className="truncate text-[11px] italic text-amber-100/55">
                {g.poet} · {g.detail}
              </p>
              {g.original && (
                <p lang={g.original.lang} dir={g.original.rtl ? "rtl" : undefined} className="mt-2 line-clamp-3 shrink-0 whitespace-pre-line text-sm text-amber-100/60">
                  {g.original.text}
                </p>
              )}
{g.links ? (
                // Words still under copyright aren't printed here: what the song does, and a tap to hear it
                <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3 border-l-2 border-amber-400/40 pl-3">
                  <p className="min-h-0 flex-1 overflow-y-auto font-body text-sm leading-relaxed text-amber-50/85">{g.note}</p>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <a href={g.links.listen} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-full border border-amber-300/40 px-3 py-1 text-xs text-amber-50 hover:bg-white/5">
                      <Music size={12} aria-hidden="true" /> Listen
                    </a>
                    <a href={g.links.lyrics} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-full border border-amber-300/40 px-3 py-1 text-xs text-amber-50 hover:bg-white/5">
                      <ExternalLink size={12} aria-hidden="true" /> Read the lyrics
                    </a>
                  </div>
                </div>
              ) : (
                <blockquote
                className={cn(
                  "mt-2 min-h-0 flex-1 overflow-y-auto whitespace-pre-line border-l-2 border-amber-400/40 pl-2 font-body italic leading-relaxed text-amber-50/90",
                  g.kind === "book" || g.kind === "song" ? "text-base" : "text-sm",
                )}
              >
                {g.kind === "book" || g.kind === "song" ? `“${g.lines}”` : g.lines}
              </blockquote>
              )}
              {!g.links && <p className="mt-2 line-clamp-4 shrink-0 text-xs leading-relaxed text-amber-100/60">{g.note}</p>}
              {isAdmin && (
                <div className="mt-3 flex shrink-0 flex-wrap items-center gap-2">
                  {onWrite && (
                    <button
                      type="button"
                      onClick={() =>
                        onWrite({ id: `great-${g.key}`, mood: "reflection", prompt: g.lines ? `After ${g.shortName}: “${g.lines.split("\n")[0]}”` : `After ${g.shortName}, “${g.title}”: ${g.note}` })
                      }
                      className="brass-plate flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-stone-900"
                    >
                      <PenLine size={12} aria-hidden="true" /> Write from this
                    </button>
                  )}
                  {master ? <SaveMasterButton master={master} /> : <SaveButton great={g} />}
                </div>
              )}
            </article>
          );
        })}
        {isAdmin && onOpenLibrary && (
          <button
            type="button"
            onClick={onOpenLibrary}
            className="flex h-[26rem] w-[60%] shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-md border border-dashed border-amber-300/30 p-4 text-amber-100/80 hover:text-amber-50 sm:w-52"
          >
            <BookOpen size={22} aria-hidden="true" />
            <span className="font-display text-sm">Open the whole library</span>
            <span className="text-[11px] text-amber-100/50">Classics and world poems</span>
          </button>
        )}
      </div>
    </section>
  );
};
