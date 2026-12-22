import { create } from "zustand";
import { isOwn, isWritten, type Mood, type Poem } from "@/data/poems";
import { isSettingsRecord } from "@/lib/room-settings";

type EditablePoemFields = Pick<Poem, "title" | "content" | "tags" | "mood">;

interface PoemStore {
  poems: Poem[];
  // Poems deleted on this device since the shelf loaded, so saving never brings them back
  deletedIds: Set<string>;
  // Takes in poems and edits made on another device, without counting as a new edit here
  absorbServer: (poems: Poem[]) => void;
  // What gets saved: every poem with words in it, drafts included
  shelfPayload: () => Poem[];
  // Bumps on every local edit so the sync hook knows when to save
  revision: number;
  setPoems: (poems: Poem[]) => void;
  createPoem: (options?: { mood?: Mood | null }) => string;
  updatePoem: (id: string, updates: Partial<EditablePoemFields>) => void;
  deletePoem: (id: string) => void;
  // Drops a poem if it was left blank, so empty books never sit on the shelf
  discardIfEmpty: (id: string) => void;
  // Puts a draft on the shelf (or its changes into the live poem); returns the live poem's id
  publishPoem: (id: string) => string | null;
  // Takes a live poem off the shelf and back into the drafts drawer
  unpublishPoem: (id: string) => void;
  // Opens a private copy of a live poem to work on; guests keep seeing the live one
  startRevision: (id: string) => string | null;
  // Drops a copy that ended up the same as the live poem
  dropRevisionIfSame: (id: string) => void;
  importPoems: (items: Array<Pick<Poem, "title" | "content">>) => number;
  // Classics from the library that the owner favorites; guests see them on the shelf
  addFavorite: (item: { title: string; author: string; content: string; tags?: string[] }) => string;
}

const newId = (): string =>
  `poem-${typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;

const nowIso = (): string => new Date().toISOString();

// The same poem, word for word, tags and mood included
export const sameWords = (a: Poem, b: Poem): boolean =>
  a.title === b.title && a.content === b.content && a.mood === b.mood && a.tags.join("\n") === b.tags.join("\n");

// The drafts worth showing, newest first (a copy identical to its live poem isn't one)
export const draftsOf = (poems: Poem[]): Poem[] =>
  poems
    .filter((p) => p.draft && isWritten(p) && !poems.some((q) => q.id === p.revises && sameWords(p, q)))
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));

// Stable id for a classic, so the same poem can't be favorited twice
export const favoriteId = (title: string, author: string): string =>
  `fav-${`${author}-${title}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90)}`;

export const usePoemStore = create<PoemStore>()((set, get) => ({
  poems: [],
  deletedIds: new Set<string>(),
  revision: 0,
  setPoems: (poems) => set({ poems: poems.filter((p) => !isSettingsRecord(p) && isWritten(p)) }),
  absorbServer: (incoming) => set({ poems: incoming.filter((p) => !isSettingsRecord(p) && isWritten(p)) }),
  shelfPayload: () => get().poems.filter(isWritten),
  createPoem: (options = {}) => {
    const id = newId();
    const stamp = nowIso();
    set((state) => ({
      poems: [...state.poems, { id, title: "", content: "", tags: [], mood: options.mood ?? null, createdAt: stamp, updatedAt: stamp, kind: "own", author: null, draft: true }],
    }));
    return id;
  },
  updatePoem: (id, updates) =>
    set((state) => ({
      poems: state.poems.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: nowIso() } : p)),
      revision: state.revision + 1,
    })),
  deletePoem: (id) =>
    set((state) => ({ poems: state.poems.filter((p) => p.id !== id), deletedIds: new Set(state.deletedIds).add(id), revision: state.revision + 1 })),
  discardIfEmpty: (id) => {
    const poem = get().poems.find((p) => p.id === id);
    if (poem && !isWritten(poem)) {
      set((state) => ({ poems: state.poems.filter((p) => p.id !== id), deletedIds: new Set(state.deletedIds).add(id), revision: state.revision + 1 }));
    }
  },
  publishPoem: (id) => {
    const draft = get().poems.find((p) => p.id === id);
    if (!draft?.draft || draft.sealed || !isWritten(draft)) return null;
    const live = draft.revises ? get().poems.find((p) => p.id === draft.revises && !p.draft) : undefined;
    const stamp = nowIso();
    if (live) {
      const { title, content, tags, mood } = draft;
      set((state) => ({
        poems: state.poems.filter((p) => p.id !== id).map((p) => (p.id === live.id ? { ...p, title, content, tags, mood, updatedAt: stamp } : p)),
        deletedIds: new Set(state.deletedIds).add(id),
        revision: state.revision + 1,
      }));
      return live.id;
    }
    set((state) => ({ poems: state.poems.map((p) => (p.id === id ? { ...p, draft: false, revises: null, updatedAt: stamp } : p)), revision: state.revision + 1 }));
    return id;
  },
  unpublishPoem: (id) =>
    set((state) => ({
      poems: state.poems.map((p) => (p.id === id && isOwn(p) ? { ...p, draft: true, revises: null, updatedAt: nowIso() } : p)),
      revision: state.revision + 1,
    })),
  startRevision: (id) => {
    const live = get().poems.find((p) => p.id === id);
    if (!live || live.draft || !isOwn(live)) return null;
    const open = get().poems.find((p) => p.draft && !p.sealed && p.revises === id);
    if (open) return open.id;
    const copy: Poem = { ...live, id: newId(), draft: true, revises: id, createdAt: nowIso(), updatedAt: nowIso() };
    // Not a change worth saving until something is edited
    set((state) => ({ poems: [...state.poems, copy] }));
    return copy.id;
  },
  dropRevisionIfSame: (id) => {
    const copy = get().poems.find((p) => p.id === id);
    const live = copy?.revises ? get().poems.find((p) => p.id === copy.revises) : undefined;
    if (copy && live && sameWords(copy, live)) {
      set((state) => ({ poems: state.poems.filter((p) => p.id !== id), deletedIds: new Set(state.deletedIds).add(id), revision: state.revision + 1 }));
    }
  },
  addFavorite: (item) => {
    const id = favoriteId(item.title, item.author);
    if (get().poems.some((p) => p.id === id)) return id;
    const stamp = nowIso();
    const favorite: Poem = { id, title: item.title, content: item.content, tags: item.tags ?? [], mood: null, createdAt: stamp, updatedAt: stamp, kind: "favorite", author: item.author };
    set((state) => ({ poems: [...state.poems, favorite], revision: state.revision + 1 }));
    return id;
  },
  importPoems: (items) => {
    const stamp = nowIso();
    const fresh: Poem[] = items
      .filter((item) => item.content.trim() !== "")
      .map((item) => ({ id: newId(), title: item.title, content: item.content, tags: [], mood: null, createdAt: stamp, updatedAt: stamp, kind: "own" as const, author: null, draft: true }));
    if (fresh.length > 0) set((state) => ({ poems: [...state.poems, ...fresh], revision: state.revision + 1 }));
    return fresh.length;
  },
}));
