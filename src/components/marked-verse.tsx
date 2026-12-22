import { splitEnding } from "@/lib/rhyme";
import { colorIndexForLetter, rhymeTextColors } from "@/lib/rhyme-colors";
import { SchemeTiles } from "@/components/scheme-tiles";
import { cn } from "@/lib/utils";

// Verse with a hand-marked scheme: rhyming endings coloured, a letter beside each line
export const MarkedVerse = ({ text, scheme, reveal = true }: { text: string; scheme: string; reveal?: boolean }) => {
  const letters = scheme.replace(/\//g, "");
  let n = -1;
  return (
    <div className="font-body text-base leading-[1.95] text-[hsl(34,22%,74%)]">
      {text.split("\n").map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-5" />;
        n++;
        const c = letters[n] ?? "x";
        const { head, end, tail } = splitEnding(line);
        const lit = reveal && c !== "x";
        return (
          <div key={i} className="flex items-baseline justify-between gap-3">
            <span className="min-w-0">
              {head}
              <span className={cn("transition-colors duration-500", lit && "font-semibold", lit && (c === "R" ? "text-amber-50" : rhymeTextColors[colorIndexForLetter(c)]))}>{end}</span>
              {tail}
            </span>
            <span className={cn("shrink-0 transition-opacity duration-500", !reveal && "opacity-0")}>
              <SchemeTiles pattern={c} small />
            </span>
          </div>
        );
      })}
    </div>
  );
};
