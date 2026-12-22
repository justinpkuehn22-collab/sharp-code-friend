import { colorIndexForLetter, rhymeBadgeColors } from "@/lib/rhyme-colors";
import { cn } from "@/lib/utils";

// A rhyme pattern as coloured letters: ABAB / CDCD
export const SchemeTiles = ({ pattern, small = false }: { pattern: string; small?: boolean }) => (
  <span className="inline-flex flex-wrap items-center gap-1" role="img" aria-label={`Pattern ${pattern.replace(/\//g, ", ").replace(/x/g, "–")}`}>
    {[...pattern].map((c, i) =>
      c === "/" ? (
        <span key={i} className="w-1.5" />
      ) : (
        <span
          key={i}
          className={cn(
            "flex items-center justify-center rounded font-semibold",
            small ? "h-5 w-5 text-[10px]" : "h-7 w-7 text-xs",
            c === "x" ? "border border-dashed border-amber-100/20 text-amber-100/35" : c === "R" ? "bg-amber-50/90 text-stone-900" : rhymeBadgeColors[colorIndexForLetter(c)],
          )}
        >
          {c === "x" ? "·" : c}
        </span>
      ),
    )}
  </span>
);
