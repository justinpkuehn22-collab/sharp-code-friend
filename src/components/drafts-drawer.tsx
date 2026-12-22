import { useState } from "react";
import { ChevronDown, Lock, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Poem } from "@/data/poems";
import { draftsOf, usePoemStore } from "@/stores/poem-store";
import { cn } from "@/lib/utils";

interface DraftsDrawerProps {
  onOpen: (id: string) => void;
  onPublish: (id: string) => void;
}

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "");

const DraftRow = ({ draft, liveTitle, onOpen, onPublish }: { draft: Poem; liveTitle: string | null } & DraftsDrawerProps) => {
  const deletePoem = usePoemStore((s) => s.deletePoem);
  const title = draft.title.trim() || "Untitled";
  const first = draft.content.split("\n").find((l) => l.trim()) ?? "";
  if (draft.sealed)
    return (
      <li className="flex items-center gap-2 px-3 py-3 text-sm text-stone-700">
        <Lock size={13} aria-hidden="true" /> A draft this device can't unlock. Open it on the device you wrote it on.
      </li>
    );
  return (
    <li className="flex items-center gap-2 px-1 py-1 sm:px-2">
      <button type="button" onClick={() => onOpen(draft.id)} className="min-w-0 flex-1 rounded px-2 py-2 text-left hover:bg-stone-900/5">
        <span className="block truncate font-display text-base font-semibold text-stone-900">{title}</span>
        <span className="block truncate font-body text-sm italic text-stone-700">{first}</span>
        <span className="mt-0.5 block text-xs text-stone-600">
          {liveTitle !== null ? "Changes to a live poem · " : ""}
          {when(draft.updatedAt)}
        </span>
      </button>
      <button type="button" onClick={() => onPublish(draft.id)} className="shrink-0 rounded-full bg-[hsl(158_50%_16%)] px-3.5 py-2 text-xs font-semibold text-amber-50 transition hover:bg-[hsl(158_50%_22%)] active:scale-[0.97]">
        Publish
      </button>
      <button
        type="button"
        aria-label={`Throw away ${title}`}
        onClick={() => {
          if (!window.confirm(liveTitle !== null ? `Throw away your changes to "${title}"? The live poem stays as it is.` : `Throw away "${title}"?`)) return;
          deletePoem(draft.id);
          toast.success("Thrown away.");
        }}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-stone-600 hover:bg-stone-900/10 hover:text-stone-900"
      >
        <Trash2 size={15} aria-hidden="true" />
      </button>
    </li>
  );
};

// Owner only: a drawer in the bar where poems wait until they're ready for guests
export const DraftsDrawer = ({ onOpen, onPublish }: DraftsDrawerProps) => {
  const poems = usePoemStore((s) => s.poems);
  const [open, setOpen] = useState(false);
  const drafts = draftsOf(poems);
  return (
    <section aria-label="Drafts" className="mx-3 my-5 sm:mx-8">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="drawer-front relative z-10 flex w-full items-center justify-between gap-3 rounded-[4px] px-4 py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:px-6">
        <span className="drawer-label rounded-[2px] px-3 py-1 font-deco text-sm text-stone-900">Drafts</span>
        <span className="drawer-pull absolute left-1/2 top-1/2 h-4 w-20 -translate-x-1/2 -translate-y-1/2 rounded-b-full" aria-hidden="true" />
        <span className="flex items-center gap-1.5 text-xs text-amber-100/85">
          {drafts.length === 0 ? "Empty" : `${drafts.length} waiting`}
          <ChevronDown size={14} aria-hidden="true" className={cn("transition-transform duration-300", open && "rotate-180")} />
        </span>
      </button>
      <div className={cn("grid transition-[grid-template-rows] duration-300 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className={cn("min-h-0 overflow-hidden transition-[visibility] duration-300", !open && "invisible")}>
          <div className="drawer-well mx-2 rounded-b-[4px] p-2.5 sm:p-3">
            <div className="paper rounded-[3px] py-1">
              {drafts.length === 0 ? (
                <p className="px-4 py-5 text-center font-body text-sm text-stone-700">New poems start here. Nobody sees them until you publish.</p>
              ) : (
                <ul className="divide-y divide-stone-900/10">
                  {drafts.map((d) => (
                    <DraftRow key={d.id} draft={d} liveTitle={poems.find((p) => p.id === d.revises)?.title ?? null} onOpen={onOpen} onPublish={onPublish} />
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
