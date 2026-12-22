import { useMemo } from "react";
import { GraduationCap } from "lucide-react";
import { schemeById } from "@/data/rhyme-schemes";
import { patternsIn } from "@/lib/form-guide";
import { useStudyStore } from "@/stores/study-store";

const span = ([a, b]: [number, number]) => `${a}–${b}`;

// Under a poem's rhyme colours: the patterns it uses by name, each a door to its lesson
export const SchemeNotes = ({ text }: { text: string }) => {
  const found = useMemo(() => patternsIn(text), [text]);
  const openScheme = useStudyStore((s) => s.openScheme);
  const items = found.length > 0 ? found : [{ schemeId: "free-verse", spans: [] }];
  return (
    <div className="mt-4 border-t border-amber-200/10 pt-3">
      <p className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-amber-400/80">
        <GraduationCap size={12} aria-hidden="true" /> {found.length > 0 ? "Patterns in this poem" : "No set pattern"}
      </p>
      <div className="flex flex-wrap gap-2">
        {items.map(({ schemeId, spans }) => (
          <button
            key={schemeId}
            type="button"
            onClick={() => openScheme(schemeId)}
            className="rounded-full border border-amber-300/30 px-3 py-1 text-left text-xs text-amber-50/90 hover:bg-white/5"
          >
            {found.length > 0 ? schemeById(schemeId)?.name : "It's free verse. See how that works"}
            {spans.length > 0 && <span className="text-amber-100/50"> · lines {spans.slice(0, 4).map(span).join(", ")}{spans.length > 4 ? "…" : ""}</span>}
          </button>
        ))}
      </div>
    </div>
  );
};
