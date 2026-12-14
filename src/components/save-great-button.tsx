import { Check, Star } from "lucide-react";
import { toast } from "sonner";
import type { Great } from "@/lib/greats";
import { favoriteId, usePoemStore } from "@/stores/poem-store";
import { cn } from "@/lib/utils";

// Save a passage from the greats to the favorites shelf, or take it off again
export const SaveGreatButton = ({ great, large = false }: { great: Pick<Great, "save">; large?: boolean }) => {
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
        "flex shrink-0 items-center gap-1 rounded-full font-semibold transition",
        large ? "px-3 py-1.5 text-xs" : "px-2.5 py-1 text-[11px]",
        saved ? "border border-amber-300/40 text-amber-100" : large ? "brass-plate text-stone-900" : "border border-amber-300/50 text-amber-50 hover:bg-white/5",
      )}
    >
      {saved ? <Check size={11} aria-hidden="true" /> : <Star size={11} aria-hidden="true" />}
      {saved ? "On your shelf" : large ? "Add to favorites" : "Save to my shelf"}
    </button>
  );
};
