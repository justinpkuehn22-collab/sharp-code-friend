import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type TouchEvent as ReactTouchEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, ClipboardCheck, Copy, GraduationCap, Highlighter, Keyboard, Lamp, LampDesk, MoreHorizontal, NotebookPen, Pencil, Send, Undo2, Trash2, X } from "lucide-react";
import { RhymeTextarea } from "@/components/rhyme-textarea";
import { RhymedPoem } from "@/components/rhymed-poem";
import { SchemeNotes } from "@/components/scheme-notes";
import { studyIdForShelf } from "@/lib/study";
import { useStudyStore } from "@/stores/study-store";
import { WorldPoemView } from "@/components/world-poem-view";
import { worldPoemForShelfId } from "@/lib/world-shelf";
import { CritiquePanel } from "@/components/critique-panel";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WritersDesk } from "@/components/writers-desk";
import { keySoundFor, playKeySound } from "@/lib/audio/typewriter-sound";
import { useLoungeStore } from "@/stores/lounge-store";
import { toast } from "sonner";
import { moodLabels, moods, type Mood, type Poem } from "@/data/poems";
import { usePoemStore } from "@/stores/poem-store";
import { copyText, poemToText } from "@/lib/poem-clipboard";
import { useTypewriter } from "@/hooks/use-typewriter";
import { cn } from "@/lib/utils";

interface PoemReaderProps {
  poem: Poem;
  isAdmin: boolean;
  startEditing: boolean;
  // Shown above the editor when a poem was started from a writing prompt
  prompt?: string;
  // Called once when the admin finishes writing or editing a poem with words in it
  onFinishedWriting?: () => void;
  // A live poem is edited as a private copy
  onEditLive?: () => void;
  // Puts a draft on the shelf
  onPublish?: () => void;
  onClose: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
}

const pillButton =
  "flex h-10 items-center gap-1.5 rounded-full px-3 text-xs sm:h-9 font-semibold shadow-xl transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300";
const quiet = "border border-amber-300/40 bg-stone-900 text-amber-100";

const menuContent = "z-[70] w-52 border-amber-300/25 bg-stone-950/95 text-amber-100";
const menuItem = "gap-2 focus:bg-white/10 focus:text-amber-50";

const iconButton =
  "flex h-9 w-9 items-center justify-center rounded-full shadow-xl transition-all duration-200 hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300";

const TagEditor = ({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) => {
  const [draft, setDraft] = useState("");
  const add = () => {
    const tag = draft.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 30);
    if (tag && !tags.includes(tag) && tags.length < 12) onChange([...tags, tag]);
    setDraft("");
  };
  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    } else if (e.key === "Backspace" && draft === "" && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      {tags.map((tag) => (
        <span key={tag} className="flex items-center gap-1 rounded-full bg-amber-200/10 px-2.5 py-0.5 text-xs text-amber-100/80">
          #{tag}
          <button type="button" onClick={() => onChange(tags.filter((t) => t !== tag))} aria-label={`Remove tag ${tag}`} className="opacity-60 hover:opacity-100">
            <X size={10} />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        placeholder={tags.length ? "Add tag" : "Add tags, e.g. dad, summer"}
        aria-label="Add a tag"
        className="min-w-[8rem] flex-1 bg-transparent text-xs text-amber-100/80 outline-none placeholder:text-amber-100/25"
      />
    </div>
  );
};

// Long poems still reveal in a few seconds; short ones keep the slow, typed feel
// Typed at a readable cadence: a little quicker than reading aloud, with a breath at
// each line and a longer one between stanzas. Long poems type a bit faster so they
// never drag; a tap shows the rest at once.
export const bodyCadence = (text: string) => {
  const speed = Math.max(12, Math.min(30, Math.round(5000 / Math.max(1, text.length))));
  const f = text.length > 700 ? 0.55 : text.length > 350 ? 0.75 : 1;
  return { speed, pauses: { line: Math.round(260 * f), stanza: Math.round(560 * f), stop: Math.round(180 * f), comma: Math.round(90 * f) } };
};
const titleSpeed = (text: string) => Math.max(35, Math.min(70, Math.round(1100 / Math.max(1, text.length))));

export const PoemReader = ({ poem: stored, isAdmin, startEditing, prompt, onFinishedWriting, onEditLive, onPublish, onClose, onPrevious, onNext }: PoemReaderProps) => {
  const { updatePoem, deletePoem, unpublishPoem } = usePoemStore();
  const [isEditing, setIsEditing] = useState(isAdmin && startEditing);
  const { typewriterSounds, setTypewriterSounds, showRhymes, setShowRhymes, rhymeColorsWhileWriting, setRhymeColorsWhileWriting } = useLoungeStore();

  // While writing, the words live here and reach the shelf a moment after typing pauses.
  // Saving every keystroke straight to the shelf re-drew the whole room, which made
  // typing lag on phones.
  const [draft, setDraft] = useState({ title: stored.title, content: stored.content });
  const draftRef = useRef(draft);
  const commitTimer = useRef<number | null>(null);
  const flush = useCallback(() => {
    if (commitTimer.current) window.clearTimeout(commitTimer.current);
    commitTimer.current = null;
    const current = usePoemStore.getState().poems.find((p) => p.id === stored.id);
    const { title, content } = draftRef.current;
    if (current && (current.title !== title || current.content !== content)) updatePoem(stored.id, { title, content });
  }, [stored.id, updatePoem]);
  const edit = (patch: Partial<typeof draft>) => {
    const next = { ...draftRef.current, ...patch };
    draftRef.current = next;
    setDraft(next);
    if (commitTimer.current) window.clearTimeout(commitTimer.current);
    commitTimer.current = window.setTimeout(flush, 400);
  };
  // Whatever is still waiting is saved when the poem closes
  useEffect(() => flush, [flush]);
  const poem: Poem = isEditing ? { ...stored, title: draft.title, content: draft.content } : stored;
  // The poem as of the last finished line: what the rhyme tools read, so they don't
  // change (and shift the page) on every key
  const [settledContent, setSettledContent] = useState(stored.content);
  // Writer tools: the side desk, and a dimmer room for focus
  const [deskOpen, setDeskOpen] = useState(() => typeof window === "undefined" || window.innerWidth >= 1024);
  const [lightsDown, setLightsDown] = useState(false);
  const [critiqueOpen, setCritiqueOpen] = useState(false);
  const insertWord = (word: string) => {
    const el = contentRef.current;
    const text = poem.content;
    const start = el ? el.selectionStart : text.length;
    const end = el ? el.selectionEnd : text.length;
    const before = text.slice(0, start);
    const spacer = before === "" || /\s$/.test(before) ? "" : " ";
    const next = `${before}${spacer}${word}${text.slice(end)}`;
    edit({ content: next.slice(0, 20000) });
    const caret = start + spacer.length + word.length;
    window.setTimeout(() => {
      el?.focus();
      el?.setSelectionRange(caret, caret);
    }, 0);
  };
  const withDesk = isEditing && deskOpen;
  const isFavorite = poem.kind === "favorite";
  // A classic with a close reading in the study
  const studyId = isAdmin && isFavorite ? studyIdForShelf(poem.id) : null;
  const openStudy = useStudyStore((s) => s.openPoem);
  const onTypeKey = (e: ReactKeyboardEvent<HTMLElement>) => {
    if (typewriterSounds && !e.repeat) playKeySound(keySoundFor(e.key, e.metaKey || e.ctrlKey || e.altKey));
  };
  const contentRef = useRef<HTMLTextAreaElement>(null);
  // What the poem looked like when it was opened, to tell whether anything was written
  const openedWith = useRef(`${poem.title}\n${poem.content}`);
  const celebrated = useRef(false);
  const finishWriting = useCallback(() => {
    flush();
    const changed = `${poem.title}\n${poem.content}` !== openedWith.current;
    if (isAdmin && changed && poem.content.trim() !== "" && !celebrated.current) {
      celebrated.current = true;
      onFinishedWriting?.();
    }
  }, [flush, isAdmin, poem.title, poem.content, onFinishedWriting]);
  const close = useCallback(() => {
    finishWriting();
    onClose();
  }, [finishWriting, onClose]);
  const hasContent = poem.content.trim() !== "";
  // A poem from the world library opens in its own language as well as English
  const world = isFavorite ? worldPoemForShelfId(poem.id) : null;
  const showTypewriter = !isEditing && hasContent;

  const title = useTypewriter(poem.title, titleSpeed(poem.title), showTypewriter);
  const cadence = bodyCadence(poem.content);
  const body = useTypewriter(poem.content, cadence.speed, showTypewriter && title.done, cadence.pauses);
  // World poems skip the typed reveal of the body; the two languages appear together
  useEffect(() => {
    if (world && title.done) body.skip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world, title.done]);
  const revealed = title.done && body.done;

  const titleRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!isEditing) return;
    // A brand-new poem starts at the title; an existing one at the words
    const brandNew = poem.title === "" && poem.content === "";
    window.setTimeout(() => (brandNew ? titleRef.current : contentRef.current)?.focus(), 80);
    // Only when editing starts, not on every keystroke
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditing]);

  const skipAll = useCallback(() => {
    title.skip();
    body.skip();
  }, [title, body]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Keys pressed inside the critique panel or a menu belong to them, not the poem
      const target = e.target instanceof Element ? e.target : null;
      if (critiqueOpen || target?.closest('[role="dialog"][data-state], [role="menu"]')) return;
      if (e.key === "Escape") close();
      if (isEditing) return;
      if (e.key === "Enter" && !revealed) {
        e.preventDefault();
        skipAll();
      }
      if (e.key === "ArrowLeft" && onPrevious) onPrevious();
      if (e.key === "ArrowRight" && onNext) onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isEditing, revealed, skipAll, close, onPrevious, onNext, critiqueOpen]);

  // Swipe left or right on a phone to turn to the next or previous poem
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: ReactTouchEvent) => {
    const t = e.touches[0];
    touchStart.current = isEditing ? null : { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: ReactTouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) onNext?.();
    else onPrevious?.();
  };

  const onDelete = () => {
    const question = poem.kind === "favorite"
      ? `Take "${poem.title.trim()}" off your favorites shelf?`
      : `Remove "${poem.title.trim() || "this poem"}" from your shelf? It stays in your backups.`;
    if (window.confirm(question)) {
      deletePoem(poem.id);
      onClose();
    }
  };

  const onCopy = () => {
    copyText(poemToText(poem))
      .then(() => toast.success("Poem copied. Paste it anywhere to share."))
      .catch(() => toast.error("Couldn't copy the poem. Please try again."));
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-3 pb-3 pt-3 sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={poem.title.trim() || "Poem"}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 animate-fade-in transition-colors duration-700 sm:backdrop-blur-lg",
          // A full-screen blur is costly on phones; a deeper shade does the same job there
          lightsDown ? "bg-black/95" : "bg-black/90 sm:bg-black/80",
        )}
      />

      {onPrevious && !lightsDown && (
        <button type="button" onClick={onPrevious} className={cn(iconButton, "absolute left-6 z-20 hidden bg-white/10 text-amber-100 sm:flex")} aria-label="Previous poem">
          <ChevronLeft size={18} />
        </button>
      )}
      {onNext && !lightsDown && (
        <button type="button" onClick={onNext} className={cn(iconButton, "absolute right-6 z-20 hidden bg-white/10 text-amber-100 sm:flex")} aria-label="Next poem">
          <ChevronRight size={18} />
        </button>
      )}

      <div className={cn("relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-full animate-typewriter-roll flex-col sm:max-h-[88vh]", withDesk ? "max-w-5xl" : world && !isEditing ? "max-w-3xl" : "max-w-xl")}>
        {/* The main actions stay visible; the rest live in the ⋯ menu */}
        <div className="relative z-20 mb-2 flex shrink-0 justify-end gap-1.5 sm:absolute sm:-right-3 sm:-top-4 sm:mb-0 sm:max-w-[calc(100vw-2rem)] sm:flex-wrap">
          {!isEditing && (
            <button
              type="button"
              onClick={() => setShowRhymes(!showRhymes)}
              aria-pressed={showRhymes}
              className={cn(pillButton, showRhymes ? "bg-amber-400 text-stone-900" : quiet)}
            >
              {showRhymes ? "Hide rhymes" : <><span className="sm:hidden">Rhymes</span><span className="hidden sm:inline">Rhyme scheme</span></>}
            </button>
          )}
          {isEditing && (
            <button
              type="button"
              onClick={() => setDeskOpen((v) => !v)}
              aria-pressed={deskOpen}
              className={cn(pillButton, deskOpen ? "bg-amber-400 text-stone-900" : quiet)}
            >
              <NotebookPen size={13} aria-hidden="true" /> {deskOpen ? "Hide desk" : <><span className="sm:hidden">Desk</span><span className="hidden sm:inline">Writer's desk</span></>}
            </button>
          )}
          {studyId && !isEditing && (
            <button type="button" onClick={() => openStudy(studyId)} className={cn(pillButton, quiet)}>
              <GraduationCap size={13} aria-hidden="true" /> Study
            </button>
          )}
          {isAdmin && hasContent && (
            <button type="button" onClick={() => setCritiqueOpen(true)} className={cn(pillButton, quiet)}>
              <ClipboardCheck size={13} aria-hidden="true" /> Critique
            </button>
          )}
          {isAdmin && !isEditing && !isFavorite && (
            <button type="button" onClick={() => (poem.draft ? setIsEditing(true) : onEditLive?.())} className={cn(pillButton, poem.draft ? quiet : "brass-plate text-stone-900")}>
              <Pencil size={13} aria-hidden="true" /> Edit
            </button>
          )}
          {isAdmin && poem.draft && hasContent && (
            <button
              type="button"
              onClick={() => {
                flush();
                onPublish?.();
              }}
              className={cn(pillButton, "brass-plate text-stone-900")}
            >
              <Send size={13} aria-hidden="true" /> Publish
            </button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className={cn(pillButton, quiet, "px-2.5")} aria-label="More options">
                <MoreHorizontal size={15} aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className={menuContent}>
              {isEditing && (
                <>
                  <DropdownMenuItem className={menuItem} onSelect={() => setLightsDown((v) => !v)}>
                    {lightsDown ? <LampDesk size={14} aria-hidden="true" /> : <Lamp size={14} aria-hidden="true" />}
                    {lightsDown ? "Lights up" : "Lights down"}
                  </DropdownMenuItem>
                  <DropdownMenuCheckboxItem className={menuItem} checked={rhymeColorsWhileWriting} onCheckedChange={(v) => setRhymeColorsWhileWriting(v === true)}>
                    <Highlighter size={14} aria-hidden="true" /> Light up rhymes
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem className={menuItem} checked={typewriterSounds} onCheckedChange={(v) => setTypewriterSounds(v === true)}>
                    <Keyboard size={14} aria-hidden="true" /> Typewriter sounds
                  </DropdownMenuCheckboxItem>
                </>
              )}
              <DropdownMenuItem className={menuItem} onSelect={onCopy}>
                <Copy size={14} aria-hidden="true" /> Copy the poem
              </DropdownMenuItem>
              {isAdmin && (
                <>
                  <DropdownMenuSeparator className="bg-amber-100/10" />
                  {!isFavorite && !poem.draft && (
                    <DropdownMenuItem
                      className={menuItem}
                      onSelect={() => {
                        unpublishPoem(poem.id);
                        toast.success("Off the shelf and back in your drafts drawer.");
                        onClose();
                      }}
                    >
                      <Undo2 size={14} aria-hidden="true" /> Move to drafts
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem className={cn(menuItem, "text-red-300 focus:text-red-200")} onSelect={onDelete}>
                    <Trash2 size={14} aria-hidden="true" /> {isFavorite ? "Remove from favorites" : poem.revises ? "Throw away changes" : "Delete poem"}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <button type="button" onClick={close} aria-label="Close" className={cn(pillButton, "brass-plate text-stone-900")}>
            <X size={14} aria-hidden="true" /> <span className="hidden min-[400px]:inline">Close</span>
          </button>
        </div>

        <div className="relative flex min-h-0 flex-col overflow-hidden rounded-md bg-[hsl(30,10%,8%)] shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_0_0_1px_rgba(255,255,255,0.05)]">
          <div className="h-[2px] bg-gradient-to-r from-transparent via-[hsl(38,55%,50%)] to-transparent" />

          {/* One scroll for the page on phones; side-by-side panes scroll on their own on wide screens */}
          <div className={cn("grid min-h-0 flex-1 overflow-y-auto overscroll-contain", withDesk && "lg:grid-cols-[minmax(0,1fr)_300px] lg:overflow-hidden")}>
          <div className={cn("px-6 py-8 sm:px-14 sm:py-14", withDesk && "lg:min-h-0 lg:overflow-y-auto")}>
            {isAdmin && poem.draft && (
              <p className="mb-6 rounded border border-amber-300/25 bg-amber-300/[0.06] px-3 py-2 text-sm text-amber-100/90">
                {poem.revises ? "A private copy. Guests see the old version until you publish." : "A draft. Only you can see it until you publish."}
              </p>
            )}
            {isEditing ? (
              <>
                {prompt && (
                  <p className="mb-6 rounded-md border border-amber-400/25 bg-amber-400/10 px-4 py-3 font-body text-sm italic text-amber-100/85">
                    {prompt}
                  </p>
                )}
                <input
                  ref={titleRef}
                  value={poem.title}
                  onChange={(e) => edit({ title: e.target.value.slice(0, 200) })}
                  onKeyDown={(e) => {
                    onTypeKey(e);
                    // Enter in the title moves down to the poem
                    if (e.key === "Enter") {
                      e.preventDefault();
                      contentRef.current?.focus();
                    }
                  }}
                  className="mb-6 w-full border-none bg-transparent font-display text-2xl font-bold tracking-[0.04em] text-[hsl(38,55%,70%)] outline-none placeholder:text-amber-200/30 sm:text-3xl"
                  placeholder="Title"
                  aria-label="Poem title"
                />
                <div className="mb-6 space-y-3 border-y border-amber-200/10 py-4">
                  <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Mood">
                    {moods.map((mood: Mood) => (
                      <button
                        key={mood}
                        type="button"
                        role="radio"
                        aria-checked={poem.mood === mood}
                        onClick={() => updatePoem(poem.id, { mood: poem.mood === mood ? null : mood })}
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-xs transition",
                          poem.mood === mood
                            ? "border-amber-400 bg-amber-400/20 text-amber-100"
                            : "border-amber-200/15 text-amber-100/50 hover:text-amber-100/80",
                        )}
                      >
                        {moodLabels[mood]}
                      </button>
                    ))}
                  </div>
                  <TagEditor tags={poem.tags} onChange={(tags) => updatePoem(poem.id, { tags })} />
                </div>
                <RhymeTextarea
                  ref={contentRef}
                  value={poem.content}
                  highlight={rhymeColorsWhileWriting}
                  onSettle={setSettledContent}
                  onChange={(e) => edit({ content: e.target.value.slice(0, 20000) })}
                  onKeyDown={onTypeKey}
                  className="min-h-[280px] w-full resize-none border-none bg-transparent font-body text-base leading-[2] tracking-[0.01em] text-[hsl(34,30%,75%)] outline-none placeholder:text-amber-100/20 sm:text-lg"
                  placeholder="Write your poem here…"
                  aria-label="Poem"
                />
                {hasContent && (
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => {
                        finishWriting();
                        setIsEditing(false);
                      }}
                      className="text-xs text-amber-200/50 hover:text-amber-200/90"
                    >
                      Done editing
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div
                onClick={() => {
                  if (!revealed) skipAll();
                }}
                className="min-h-[300px] cursor-default"
              >
                <h2 className="mb-6 font-display text-2xl font-bold tracking-[0.04em] text-[hsl(38,55%,70%)] [text-shadow:0_0_20px_hsl(38_55%_50%/0.2)] sm:text-4xl">
                  {title.displayed}
                  {!title.done && <span className="ml-1 inline-block h-7 w-[3px] animate-blink rounded-sm bg-[hsl(38,55%,60%)] align-middle sm:h-9" />}
                </h2>

                {title.done && (poem.mood || poem.tags.length > 0) && (
                  <div className="mb-6 flex animate-fade-in flex-wrap gap-2 text-xs text-amber-200/50">
                    {poem.mood && <span className="rounded-full border border-amber-200/20 px-2 py-0.5">{moodLabels[poem.mood]}</span>}
                    {poem.tags.map((tag) => (
                      <span key={tag}>#{tag}</span>
                    ))}
                  </div>
                )}

                {title.done && (
                  <div className="mb-8 flex animate-fade-in items-center gap-3">
                    <div className="h-px flex-1 bg-gradient-to-r from-amber-600/40 to-transparent" />
                    <span className="text-xs text-amber-600/50">✦</span>
                    <div className="h-px flex-1 bg-gradient-to-l from-amber-600/40 to-transparent" />
                  </div>
                )}

                {title.done && world && (
                  <div className="-mt-3 mb-5 animate-fade-in">
                    <p lang={world.lang} dir={world.rtl ? "rtl" : undefined} className={cn("text-lg text-amber-100/75", world.rtl && "text-left")}>
                      {world.originalTitle}
                    </p>
                    <p className="text-xs text-amber-100/40">
                      {world.poet} · {world.language} · {world.place} · {world.dates}
                    </p>
                  </div>
                )}

                {title.done && world && !showRhymes ? (
                  <div className="animate-fade-in text-base sm:text-lg">
                    <WorldPoemView poem={world} showHeader={false} />
                  </div>
                ) : title.done && (
                  body.done && showRhymes ? (
                    <>
                      <RhymedPoem text={poem.content} />
                      {isAdmin && <SchemeNotes text={poem.content} />}
                    </>
                  ) : (
                    <div className="whitespace-pre-wrap font-body text-base leading-[2.2] tracking-[0.01em] text-[hsl(34,20%,65%)] sm:text-lg">
                      {body.done ? poem.content : body.displayed}
                      {!body.done && <span className="ml-0.5 inline-block h-4 w-[2px] animate-blink rounded-sm bg-[hsl(38,55%,60%)] align-middle sm:h-5" />}
                    </div>
                  )
                )}

                {revealed && (
                  <p className="mt-12 animate-fade-in text-right font-['Dancing_Script',cursive] text-2xl tracking-[0.02em] text-[hsl(38,55%,55%)] sm:text-3xl">
                    — {isFavorite ? poem.author : "JK"}
                  </p>
                )}
              </div>
            )}
          </div>
          {withDesk && <WritersDesk content={settledContent} onInsertWord={insertWord} />}
          </div>

          <div className="h-[2px] bg-gradient-to-r from-transparent via-[hsl(38,55%,50%)] to-transparent" />
        </div>
        {!isEditing && (onPrevious || onNext) && (
          <div className="mt-2 flex shrink-0 justify-between sm:hidden">
            <button type="button" onClick={onPrevious} disabled={!onPrevious} className={cn(pillButton, quiet, "disabled:opacity-0")} aria-label="Previous poem">
              <ChevronLeft size={15} aria-hidden="true" /> Previous
            </button>
            <button type="button" onClick={onNext} disabled={!onNext} className={cn(pillButton, quiet, "disabled:opacity-0")} aria-label="Next poem">
              Next <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      {isAdmin && <CritiquePanel poem={poem} open={critiqueOpen} onOpenChange={setCritiqueOpen} />}
    </div>,
    document.body,
  );
};
