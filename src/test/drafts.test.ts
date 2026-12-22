import { beforeEach, describe, expect, it } from "vitest";
import type { Poem } from "@/data/poems";
import { forgetKeysForTests, isKeyRecord, openShelf, sealShelf } from "@/lib/drafts";
import { draftsOf, usePoemStore } from "@/stores/poem-store";
import { normaliseStored, readerView, validatePoems } from "../../supabase/functions/_shared/shelf-core";

const live: Poem = { id: "poem-live", title: "Wolf", content: "Back to being alone", tags: ["dad"], mood: "grief", createdAt: null, updatedAt: "2026-01-01T00:00:00.000Z", kind: "own", author: null };
const draft: Poem = { ...live, id: "poem-draft", title: "Secret title", content: "Unfinished secret words\nmore “curly” words — ñ", draft: true, updatedAt: "2026-01-02T00:00:00.000Z" };

// Exactly what the live backend does with a save
const throughBackend = (poems: Poem[]) => {
  const checked = validatePoems(JSON.parse(JSON.stringify(sealShelf(poems))));
  if ("error" in checked) throw new Error(checked.error);
  return normaliseStored(checked.poems) as Poem[];
};

beforeEach(() => {
  localStorage.clear();
  forgetKeysForTests();
  usePoemStore.setState({ poems: [], revision: 0, deletedIds: new Set() });
});

describe("drafts stay private", () => {
  it("never sends a guest a draft's words, its title or the key", () => {
    const stored = throughBackend([live, draft]);
    const guest = readerView(stored) as Poem[];
    const sent = JSON.stringify(guest);
    expect(sent).toContain("Back to being alone");
    expect(sent).not.toContain("secret");
    expect(sent).not.toContain("Secret");
    const key = stored.find(isKeyRecord)!.title;
    expect(key).toMatch(/^[0-9a-f]{64}$/);
    expect(sent).not.toContain(key);
    expect(openShelf(guest, false).map((p) => p.id)).toEqual(["poem-live"]);
  });

  it("opens for the owner on another device, word for word", () => {
    const stored = throughBackend([live, { ...draft, revises: "poem-live" }]);
    localStorage.clear();
    forgetKeysForTests();
    const back = openShelf(stored, true).find((p) => p.id === draft.id)!;
    expect(back).toMatchObject({ title: draft.title, content: draft.content, tags: ["dad"], mood: "grief", draft: true, revises: "poem-live" });
  });

  it("keeps a draft it can't open exactly as it was", () => {
    const stored = throughBackend([draft]).filter((p) => !isKeyRecord(p));
    localStorage.clear();
    forgetKeysForTests();
    const opened = openShelf(stored, true);
    expect(opened[0].sealed).toBe(true);
    expect(sealShelf(opened)[0].content).toBe(stored[0].content);
  });

  it("fits the longest poem the backend allows", () => {
    const words = "moon river silence shadow burning whisper hollow ember winter forgiven".split(" ");
    let long = "";
    for (let i = 0; long.length < 19900; i++) long += `${words[(i * 7 + ((i * i) % 11)) % words.length]}${i % 9 === 0 ? "\n" : " "}`;
    expect(() => throughBackend([{ ...draft, content: long }])).not.toThrow();
  });

  it("the relay hides that drafts exist at all", async () => {
    const stored = readerView(throughBackend([live, draft]));
    process.env.SHELF_BACKEND_URL = "https://example.supabase.co";
    const real = globalThis.fetch;
    const { GET } = await import("../../api/shelf");
    const answer = async (role: string) => {
      globalThis.fetch = (async () => new Response(JSON.stringify({ role, poems: stored }))) as typeof fetch;
      return ((await (await GET(new Request("https://x.vercel.app/api/shelf"))).json()) as { poems: Poem[] }).poems.length;
    };
    expect(await answer("reader")).toBe(1);
    expect(await answer("admin")).toBe(2);
    globalThis.fetch = real;
  });
});

describe("from drawer to shelf", () => {
  const store = () => usePoemStore.getState();
  it("starts new poems as drafts and publishes them when asked", () => {
    const id = store().createPoem();
    store().updatePoem(id, { content: "words" });
    expect(draftsOf(store().poems).map((p) => p.id)).toEqual([id]);
    expect(store().publishPoem(id)).toBe(id);
    expect(store().poems[0].draft).toBe(false);
    store().unpublishPoem(id);
    expect(store().poems[0].draft).toBe(true);
  });
  it("edits a live poem on a private copy", () => {
    store().setPoems([live]);
    const copy = store().startRevision(live.id)!;
    expect(draftsOf(store().poems)).toEqual([]);
    store().updatePoem(copy, { content: "Better words" });
    expect(store().poems.find((p) => p.id === live.id)?.content).toBe(live.content);
    expect(store().startRevision(live.id)).toBe(copy);
    expect(store().publishPoem(copy)).toBe(live.id);
    expect(store().poems).toHaveLength(1);
    expect(store().poems[0]).toMatchObject({ id: live.id, content: "Better words" });
  });
  it("throws away a copy that wasn't changed", () => {
    store().setPoems([live]);
    store().dropRevisionIfSame(store().startRevision(live.id)!);
    expect(store().poems).toEqual([live]);
  });
});
