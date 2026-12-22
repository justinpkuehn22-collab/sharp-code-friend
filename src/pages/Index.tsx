import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchBackendFeatures } from "@/services/shelf-service";
import { Check, CloudOff, Eye, Loader2, Plus, BookOpen } from "lucide-react";
import { toast } from "sonner";
import { draftsOf, usePoemStore } from "@/stores/poem-store";
import { useSessionStore } from "@/stores/session-store";
import { useShelfAutosave, type SaveStatus } from "@/hooks/use-shelf";
import { PoemBook } from "@/components/poem-book";
import { bookSizes } from "@/lib/book-size";
import { PoemReader } from "@/components/poem-reader";
import { BackBar } from "@/components/back-bar";
import { Candle, Coupe, Dice, Shaker } from "@/components/bar-props";
import { NeonSign } from "@/components/neon-sign";
import { DraftsDrawer } from "@/components/drafts-drawer";
import { ShelfSearch } from "@/components/shelf-search";
import { InsightsPanel } from "@/components/insights-panel";
import { PhonographPlayer } from "@/components/phonograph-player";
import { CheersCelebration } from "@/components/cheers-celebration";
import { RoomMenu } from "@/components/room-menu";
import { ShareInvite } from "@/components/share-invite";
import { LibraryPanel } from "@/components/library-panel";
import { useLoungeStore } from "@/stores/lounge-store";
import { FromTheGreats } from "@/components/from-the-greats";
import { BackRoom } from "@/components/back-room";
import { RoomSwitcher, useRooms } from "@/components/room-switcher";
import { StudyScene } from "@/components/study-scene";
import { can3D, World3D } from "@/components/world-3d";
import { TableActivity, type Activity, type NewDraft } from "@/components/table-activity";
import { StudyRoom } from "@/components/study-room";
import { useStudyStore } from "@/stores/study-store";
import type { WritingPrompt } from "@/data/writing-prompts";
import { copyText, poemsToText, textToPoems } from "@/lib/poem-clipboard";
import { chunk, emptyFilter, filterPoems, moodsInUse, tagCounts, type PoemFilter } from "@/lib/poem-search";
import { isLive, isOwn, isWritten, type Poem } from "@/data/poems";
import { useIsMobile } from "@/hooks/use-mobile";


const pill =
  "flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300";

const SaveIndicator = ({ status }: { status: SaveStatus }) => {
  if (status === "saving")
    return (
      <span className="flex items-center gap-1 text-xs text-amber-100/60">
        <Loader2 size={12} className="animate-spin" aria-hidden="true" /> Saving…
      </span>
    );
  if (status === "saved")
    return (
      <span className="flex items-center gap-1 text-xs text-amber-100/60">
        <Check size={12} aria-hidden="true" /> Saved
      </span>
    );
  if (status === "error")
    return (
      <span className="flex items-center gap-1 text-xs font-semibold text-red-400">
        <CloudOff size={12} aria-hidden="true" /> Not saved — check your connection
      </span>
    );
  return null;
};

// Something for each end of a shelf that isn't full
const ends = [
  [<Candle key="l" className="h-20 w-auto sm:h-24" />, <Coupe key="r" className="h-14 w-auto sm:h-[4.5rem]" />],
  [<Dice key="l" className="h-8 w-auto sm:h-10" />, <Candle key="r" className="h-20 w-auto sm:h-24" />],
  [<Coupe key="l" className="h-14 w-auto sm:h-[4.5rem]" />, <Shaker key="r" className="h-[4.5rem] w-auto sm:h-24" />],
];

// One shelf of books with its plank
const Shelf = ({ books, bookIndex, sizes, onOpen, row, full }: { books: Poem[]; bookIndex: Map<string, number>; sizes: Map<string, number>; onOpen: (id: string) => void; row: number; full: boolean }) => {
  const [left, right] = ends[row % ends.length];
  // On a phone there's only room when the shelf is short of books
  const room = full ? "hidden sm:flex" : "flex";
  return (
    <div className="lamp-wash relative">
      <div className="flex items-end justify-between gap-2 px-3 pt-9 sm:px-6">
        <span className={`${room} w-14 shrink-0 justify-center sm:w-20`} aria-hidden="true">{left}</span>
        <div className="flex flex-1 items-end justify-center gap-1.5 sm:gap-2.5">
          {books.map((poem) => (
            <div key={poem.id} className="animate-fade-in">
              <PoemBook poem={poem} index={bookIndex.get(poem.id) ?? 0} size={sizes.get(poem.id)} onOpen={onOpen} />
            </div>
          ))}
        </div>
        <span className={`${room} w-14 shrink-0 justify-center sm:w-20`} aria-hidden="true">{right}</span>
      </div>
      <div className="shelf-plank relative h-4 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-white/10" />
      </div>
      <div className="shelf-plank-front h-3" />
      <div className="shelf-plank-shadow h-1" />
    </div>
  );
};

export const Index = () => {
  const { poems, createPoem, updatePoem, discardIfEmpty, dropRevisionIfSame, importPoems, publishPoem, startRevision } = usePoemStore();
  const { token, role, signOut } = useSessionStore();
  const isOwner = role === "admin";
  // Lets the owner see the shelf exactly as guests with the reader's code do
  const [viewAsGuest, setViewAsGuest] = useState(false);
  const isAdmin = isOwner && !viewAsGuest;
  // The room's colours follow "View as guest" too
  const setGuestPreview = useLoungeStore((s) => s.setGuestPreview);
  useEffect(() => {
    setGuestPreview(viewAsGuest);
    return () => setGuestPreview(false);
  }, [viewAsGuest, setGuestPreview]);
  const saveStatus = useShelfAutosave(token, isOwner);
  // The library only appears once the backend can store favorites properly
  const features = useQuery({ queryKey: ["backend-features"], queryFn: fetchBackendFeatures, enabled: isOwner, staleTime: 5 * 60_000 });
  const canFavorite = features.data?.includes("favorites") ?? false;

  const booksPerShelf = useIsMobile() ? 5 : 7;
  const [filter, setFilter] = useState<PoemFilter>(emptyFilter);
  const [openId, setOpenId] = useState<string | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [freshPrompt, setFreshPrompt] = useState<string | null>(null);
  const [insightsOpen, setInsightsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [cheers, setCheers] = useState<number | null>(null);
  const withSound = useLoungeStore((s) => s.typewriterSounds);
  const setWritingForm = useStudyStore((s) => s.setWritingForm);
  const [activity, setActivity] = useState<Activity | null>(null);
  const endCheers = useCallback(() => setCheers(null), []);

  // Everything guests can see; drafts stay in their drawer
  const written = useMemo(() => poems.filter(isLive), [poems]);
  // JK's own poems, used for insights and writing prompts
  const own = useMemo(() => written.filter(isOwn), [written]);
  const visible = useMemo(() => filterPoems(written, filter), [written, filter]);
  const visibleOwn = useMemo(() => visible.filter(isOwn), [visible]);
  const visibleFavorites = useMemo(() => visible.filter((p) => !isOwn(p)), [visible]);
  // Own poems first, then the favorites, so reading order follows the shelves
  const readingOrder = useMemo(() => [...visibleOwn, ...visibleFavorites], [visibleOwn, visibleFavorites]);
  const shelves = useMemo(() => chunk(visibleOwn, booksPerShelf), [visibleOwn, booksPerShelf]);
  const favoriteShelves = useMemo(() => chunk(visibleFavorites, booksPerShelf), [visibleFavorites, booksPerShelf]);
  const tags = useMemo(() => tagCounts(written), [written]);
  // Each book keeps its own size no matter how the shelf is filtered
  const bookIndex = useMemo(() => new Map(written.map((p, i) => [p.id, i])), [written]);
  // The longer the poem, the bigger its book, compared with the rest of the shelf
  const sizes = useMemo(() => bookSizes(written), [written]);
  const moods = useMemo(() => moodsInUse(written), [written]);

  const openPoem = poems.find((p) => p.id === openId) ?? null;
  const openIndex = readingOrder.findIndex((p) => p.id === openId);

  const close = () => {
    if (openId) {
      discardIfEmpty(openId);
      dropRevisionIfSame(openId);
    }
    setOpenId(null);
    setFreshId(null);
    setFreshPrompt(null);
  };

  const writeNew = (prompt?: WritingPrompt) => {
    const id = createPoem({ mood: prompt?.mood ?? null });
    setFreshId(id);
    setFreshPrompt(prompt?.prompt ?? null);
    setOpenId(id);
  };

  // Editing a live poem works on a private copy; guests see the change once it's published
  const editLive = (id: string) => {
    const copy = startRevision(id);
    if (!copy) return;
    setFreshPrompt(null);
    setFreshId(copy);
    setOpenId(copy);
  };

  const publish = (id: string) => {
    const wasChange = Boolean(poems.find((p) => p.id === id)?.revises);
    const live = publishPoem(id);
    if (!live) return;
    setOpenId(null);
    setFreshId(null);
    setFreshPrompt(null);
    setCheers(Date.now());
    toast.success(wasChange ? "Your changes are live." : "Published. It's on the shelf.");
  };

  // The study and the room behind it are the owner's alone
  const [in3D, setIn3D] = useState(can3D);
  const rooms = useRooms(isAdmin, openId !== null, in3D);
  const studyOpen = useStudyStore((st) => st.open);
  const saveDraft = ({ title, content, tags = [] }: NewDraft) => {
    const id = createPoem();
    updatePoem(id, { title, content, tags });
    toast.success("Saved in your drafts drawer.");
  };
  const writeWith = (note: string, formId?: string) => {
    if (formId) setWritingForm(formId);
    writeNew({ id: "study-table", mood: "reflection", prompt: note });
  };

  const random = () => {
    if (visible.length === 0) return;
    setOpenId(visible[Math.floor(Math.random() * visible.length)].id);
  };

  const paste = async () => {
    let text = "";
    try {
      text = await navigator.clipboard.readText();
    } catch {
      text = window.prompt("Paste your poems here:") ?? "";
    }
    const added = importPoems(textToPoems(text));
    if (added === 0) toast.error("Nothing to paste. Copy some poems first.");
    else toast.success(`Added ${added} ${added === 1 ? "poem" : "poems"} to your drafts drawer.`);
  };

  const copyAll = () => {
    copyText(poemsToText([...own, ...draftsOf(poems).filter((p) => !p.revises && !p.sealed)]))
      .then(() => toast.success("All your poems are copied. Paste them anywhere to save or share."))
      .catch(() => toast.error("Couldn't copy your poems. Please try again."));
  };

  const leave = () => {
    if (isOwner && saveStatus === "saving") {
      toast.message("Hold on, still saving your last change.");
      return;
    }
    signOut();
  };

  return (
    <>
    <div {...rooms.shelfProps} className="room-backdrop room-pan flex min-h-screen overflow-x-clip flex-col items-center px-3 pt-7 sm:px-4 sm:pt-10">
      <NeonSign />
      <header className="mb-4 flex w-full max-w-3xl flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-display text-sm italic text-amber-100/70">
          <span className="rounded-sm border border-amber-400/40 px-1.5 py-px font-body text-[10px] not-italic uppercase tracking-[0.2em] text-amber-300">
            {isOwner ? (viewAsGuest ? "Guest view" : "Admin") : "Guest"}
          </span>
          {isOwner && viewAsGuest && <Eye size={13} aria-hidden="true" className="not-italic" />}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && <SaveIndicator status={saveStatus} />}
          {isAdmin && (
            <button type="button" onClick={() => writeNew()} className={`${pill} brass-plate text-stone-900 hover:brightness-110`}>
              <Plus size={12} aria-hidden="true" /> Write a new poem
            </button>
          )}
          <RoomMenu
            isOwner={isOwner}
            viewAsGuest={viewAsGuest}
            className={`${pill} border border-amber-100/20 bg-black/30 text-amber-100/85 hover:text-amber-50`}
            onShare={() => setShareOpen(true)}
            onLibrary={canFavorite ? () => setLibraryOpen(true) : undefined}
            onStudy={() => rooms.go("study")}
            onInsights={() => setInsightsOpen(true)}
            onToggleGuestView={() => {
              setOpenId(null);
              setViewAsGuest((v) => !v);
            }}
            onCopyAll={copyAll}
            onPaste={() => void paste()}
            onLeave={leave}
          />
        </div>
      </header>

      <div className="shelf-cabinet relative w-full max-w-3xl">
        <div className="shelf-crown flex h-12 items-center justify-center rounded-t-[8px]">
          <span className="house-plaque rounded-[2px] px-6 py-1 font-deco text-base leading-tight text-stone-900 sm:text-lg">Poems by JK</span>
        </div>

        <div className="shelf-back mx-3 sm:mx-5">
          <BackBar onWrite={isAdmin ? () => writeNew() : undefined} />

          {isAdmin && <DraftsDrawer onOpen={setOpenId} onPublish={publish} />}

          <div className="pt-4" />
          <ShelfSearch
            filter={filter}
            onChange={setFilter}
            moods={moods}
            tags={tags}
            shown={visible.length}
            total={written.length}
            onRandom={random}
          />
          <div className="pb-7" />

          {shelves.length === 0 && favoriteShelves.length === 0 && (
            <div className="px-6 pb-2 pt-10 text-center">
              <p className="font-display text-lg italic text-amber-100/70">
                {written.length === 0
                  ? isAdmin
                    ? "Your shelf is waiting for its first poem."
                    : "No poems on the shelf yet."
                  : "No poems match that."}
              </p>
              <div className="shelf-plank mt-8 h-4" />
              <div className="shelf-plank-front h-3" />
            </div>
          )}

          {shelves.map((books, shelfIdx) => (
            <Shelf key={`own-${shelfIdx}`} books={books} bookIndex={bookIndex} sizes={sizes} onOpen={setOpenId} row={shelfIdx} full={books.length === booksPerShelf} />
          ))}

          {favoriteShelves.length > 0 && (
            <>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-8">
                <span className="house-plaque rounded-[2px] px-5 py-1 font-deco text-base leading-tight text-stone-900">
                  JK's favorites
                </span>
                {isAdmin && canFavorite && (
                  <button
                    type="button"
                    onClick={() => setLibraryOpen(true)}
                    className="flex items-center gap-1.5 rounded-full border border-amber-300/40 px-3 py-0.5 text-[11px] text-amber-100/80 hover:text-amber-50"
                  >
                    <BookOpen size={12} aria-hidden="true" /> Browse the library
                  </button>
                )}
              </div>
              {favoriteShelves.map((books, shelfIdx) => (
                <Shelf key={`fav-${shelfIdx}`} books={books} bookIndex={bookIndex} sizes={sizes} onOpen={setOpenId} row={shelfIdx + shelves.length} full={books.length === booksPerShelf} />
              ))}
            </>
          )}

          <div className="pb-6 pt-6" />
        </div>

        <div className="shelf-base h-6 rounded-b-sm" />
        <div className="flex justify-between px-6">
          <div className="shelf-foot h-3 w-8 rounded-b-md" />
          <div className="shelf-foot h-3 w-8 rounded-b-md" />
        </div>
      </div>

      {/* The bar at the foot of the room */}
      <div className="mt-10 self-stretch" aria-hidden="true">
        <div className="relative z-10 -mb-3 flex items-end justify-center gap-6 sm:gap-10">
          <Dice className="h-9 w-auto" />
          <Candle className="h-24 w-auto" />
          <Coupe className="h-[4.5rem] w-auto" />
        </div>
        <div className="bar-top -mx-3 h-20 sm:-mx-4 sm:h-24" />
      </div>
    </div>

      {isAdmin && (
        <>
          {in3D ? (
            <World3D
              room={rooms.room}
              settled={rooms.settled}
              onSettled={rooms.setSettled}
              busy={openId !== null || activity !== null || studyOpen || libraryOpen}
              onSecret={rooms.openSecret}
              onActivity={setActivity}
              onWrite={() => writeNew()}
              onFail={() => setIn3D(false)}
            />
          ) : (
            <div {...rooms.studyProps} className="room-pan room-layer">
              <StudyScene opening={rooms.opening} onSecret={rooms.openSecret} onActivity={setActivity} onWrite={() => writeNew()} />
            </div>
          )}
          <div {...rooms.backProps} className={`room-pan room-layer room-behind ${in3D ? "room-glass" : ""}`}>
            <BackRoom bare={in3D}>
              <FromTheGreats isAdmin onWrite={writeNew} onOpenLibrary={canFavorite ? () => setLibraryOpen(true) : undefined} />
            </BackRoom>
          </div>
          {!rooms.travelling && <RoomSwitcher room={rooms.room} found={rooms.found} go={rooms.go} />}
          <TableActivity activity={activity} onClose={() => setActivity(null)} onSaveDraft={saveDraft} onWrite={writeWith} />
          <StudyRoom isAdmin canSave={canFavorite} onWrite={writeNew} />
        </>
      )}

      {openPoem && (
        <PoemReader
          key={openPoem.id}
          poem={openPoem}
          isAdmin={isAdmin}
          startEditing={openPoem.id === freshId}
          prompt={openPoem.id === freshId ? (freshPrompt ?? undefined) : undefined}
          onFinishedWriting={() => toast.success("Saved in your drafts drawer.")}
          onEditLive={() => editLive(openPoem.id)}
          onPublish={() => publish(openPoem.id)}
          onClose={close}
          onPrevious={openIndex > 0 ? () => setOpenId(readingOrder[openIndex - 1].id) : undefined}
          onNext={openIndex >= 0 && openIndex < readingOrder.length - 1 ? () => setOpenId(readingOrder[openIndex + 1].id) : undefined}
        />
      )}

      <PhonographPlayer />

      {cheers !== null && <CheersCelebration key={cheers} trigger={cheers} withSound={withSound} onDone={endCheers} />}

      {isAdmin && <InsightsPanel open={insightsOpen} onOpenChange={setInsightsOpen} poems={own} onOpenPoem={setOpenId} />}
      {isAdmin && token && <ShareInvite token={token} open={shareOpen} onOpenChange={setShareOpen} />}
      {isAdmin && <LibraryPanel open={libraryOpen} onOpenChange={setLibraryOpen} />}
    </>
  );
};
