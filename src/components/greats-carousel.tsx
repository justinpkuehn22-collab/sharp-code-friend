import { useMemo, useRef, useState } from "react";
import { BookOpen, Check, ChevronLeft, ChevronRight, PenLine, Shuffle, Star } from "lucide-react";
import { toast } from "sonner";
import type { WritingPrompt } from "@/data/writing-prompts";
import { rotation, type GreatSpark } from "@/lib/great-sparks";
import { SaveMasterButton } from "@/components/save-master-button";
import { masterExamples } from "@/data/master-examples";
import { favoriteId, usePoemStore } from "@/stores/poem-store";
import { cn } from "@/lib/utils";

interface GreatsCarouselProps {
  onWrite: (prompt: WritingPrompt) => void;
  onOpenLibrary?: () => void;
}

// A new order every day
const today = () => Math.floor(Date.now() / 86_400_000);

const SaveWorld = ({ spark }: { spark: GreatSpark }) => {
  const { poems, addFavorite, deletePoem } = usePoemStore();
  const { title, author, content, tags } = spark.poem.save;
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

// Admin only: swipe through poems by the greats, each with a fresh idea for a new poem on its theme
export const GreatsCarousel = ({ onWrite, onOpenLibrary }: GreatsCarouselProps) => {
  const [seed, setSeed] = useState(today);
  const sparks = useMemo(() => rotation(seed, 12), [seed]);
  const strip = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.85, behavior: "smooth" });

  return (
    <div className="mt-5 border-t border-amber-200/10 pt-4">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="font-display text-base text-amber-100">From the greats</h3>
          <p className="text-[11px] text-amber-100/50">Swipe through famous poems. Each one comes with an idea for a new poem of your own on its theme.</p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setSeed((s) => s + 13)} className="mr-1 flex items-center gap-1 text-xs text-amber-100/70 hover:text-amber-50">
            <Shuffle size={12} aria-hidden="true" /> New set
          </button>
          <button type="button" onClick={() => scroll(-1)} className="hidden rounded-full border border-amber-100/15 p-1 text-amber-100/70 hover:text-amber-50 sm:block" aria-label="Previous poems">
            <ChevronLeft size={14} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scroll(1)} className="hidden rounded-full border border-amber-100/15 p-1 text-amber-100/70 hover:text-amber-50 sm:block" aria-label="More poems">
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div ref={strip} className="-mx-1 flex items-start snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {sparks.map((s) => {
          const master = s.poem.masterId ? masterExamples.find((m) => m.id === s.poem.masterId) : undefined;
          return (
            <article key={s.poem.key} className="flex w-[85%] shrink-0 snap-start flex-col rounded-md border border-amber-100/10 bg-white/[0.03] p-4 sm:w-80">
              <p className="font-display text-base font-semibold leading-snug text-amber-50">{s.poem.title}</p>
              <p className="text-[11px] italic text-amber-100/55">
                {s.poem.poet} · {s.poem.detail}
              </p>
              {s.poem.original && (
                <p lang={s.poem.original.lang} dir={s.poem.original.rtl ? "rtl" : undefined} className="mt-2 line-clamp-3 whitespace-pre-line text-sm text-amber-100/60">
                  {s.poem.original.text}
                </p>
              )}
              <blockquote className="mt-2 max-h-44 overflow-y-auto whitespace-pre-line border-l-2 border-amber-400/40 pl-2 font-body text-sm italic leading-relaxed text-amber-50/90">
                {s.poem.lines}
              </blockquote>
              <div className="mt-3 rounded border border-amber-300/15 bg-black/25 p-2.5">
                <p className="mb-1 text-[10px] uppercase tracking-[0.18em] text-amber-400/80">
                  Your turn{s.theme ? ` · ${s.theme}` : ""}
                </p>
                <p className="text-sm leading-relaxed text-amber-50/90">{s.prompt}</p>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onWrite({ id: `great-${s.poem.key}`, mood: s.mood, prompt: s.prompt })}
                  className="brass-plate flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-stone-900"
                >
                  <PenLine size={12} aria-hidden="true" /> Write from this
                </button>
                {master ? <SaveMasterButton master={master} /> : <SaveWorld spark={s} />}
              </div>
            </article>
          );
        })}
        {onOpenLibrary && (
          <button
            type="button"
            onClick={onOpenLibrary}
            className="flex w-[60%] shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-md border border-dashed border-amber-300/30 p-4 text-amber-100/80 hover:text-amber-50 sm:w-52"
          >
            <BookOpen size={22} aria-hidden="true" />
            <span className="font-display text-sm">Open the whole library</span>
            <span className="text-[11px] text-amber-100/50">Classics and world poems</span>
          </button>
        )}
      </div>
    </div>
  );
};
