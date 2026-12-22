// Drafts are private. The backend hands guests every poem that has words in it, so a
// draft's words are encrypted in the owner's browser before they're saved. The key rides
// along in a record with no words, which the backend never sends to guests.
import { xchacha20poly1305 } from "@noble/ciphers/chacha.js";
import { deflateSync, inflateSync } from "fflate";
import type { Mood, Poem } from "@/data/poems";

const sealMark = "draft1:";
const keyPrefix = "drafts-key-";
const keyStore = "poetry-drafts-keys";

export const isSealed = (p: Pick<Poem, "content">) => p.content.startsWith(sealMark);
export const isKeyRecord = (p: Pick<Poem, "id">) => p.id.startsWith(keyPrefix);

const hex = (b: Uint8Array) => Array.from(b, (n) => n.toString(16).padStart(2, "0")).join("");
const unhex = (s: string) => Uint8Array.from(s.match(/../g) ?? [], (h) => Number.parseInt(h, 16));
const toBase64 = (b: Uint8Array) => {
  let s = "";
  for (const n of b) s += String.fromCharCode(n);
  return btoa(s);
};
const fromBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const bytes = (s: string) => new TextEncoder().encode(s);

// Every key this device knows: from the shelf, and remembered here in case another copy
// of the shelf is saved without it
const keys = new Map<string, string>();
const isKey = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
const remember = () => {
  try {
    localStorage.setItem(keyStore, JSON.stringify([...keys]));
  } catch {
    // Private windows can refuse storage; the shelf still carries the key
  }
};
const recall = () => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(keyStore) ?? "[]");
    if (Array.isArray(saved)) for (const [id, key] of saved) if (typeof id === "string" && isKey(key)) keys.set(id, key);
  } catch {
    // Nothing usable saved
  }
};
const currentKey = (): [string, string] => {
  const known = [...keys].sort(([a], [b]) => a.localeCompare(b))[0];
  if (known) return known;
  const id = hex(crypto.getRandomValues(new Uint8Array(4)));
  const key = hex(crypto.getRandomValues(new Uint8Array(32)));
  keys.set(id, key);
  remember();
  return [id, key];
};
export const forgetKeysForTests = () => keys.clear();

interface Inside {
  title: string;
  content: string;
  tags: string[];
  mood: Mood | null;
  revises: string | null;
}

const seal = (p: Poem): Poem => {
  if (p.sealed) return { id: p.id, title: "Draft", content: p.content, tags: [], mood: null, createdAt: p.createdAt, updatedAt: p.updatedAt, kind: "own", author: null };
  const [keyId, key] = currentKey();
  const inside: Inside = { title: p.title, content: p.content, tags: p.tags, mood: p.mood, revises: p.revises ?? null };
  const nonce = crypto.getRandomValues(new Uint8Array(24));
  // The poem's id is bound in, so one draft can't be swapped for another
  const locked = xchacha20poly1305(unhex(key), nonce, bytes(p.id)).encrypt(deflateSync(bytes(JSON.stringify(inside)), { level: 9 }));
  const packed = new Uint8Array(nonce.length + locked.length);
  packed.set(nonce);
  packed.set(locked, nonce.length);
  return { id: p.id, title: "Draft", content: `${sealMark}${keyId}:${toBase64(packed)}`, tags: [], mood: null, createdAt: p.createdAt, updatedAt: p.updatedAt, kind: "own", author: null };
};

const unseal = (p: Poem): Poem => {
  const [, keyId, data] = p.content.split(":");
  const key = keys.get(keyId);
  try {
    if (!key) throw new Error("No key");
    const packed = fromBase64(data);
    const inside = JSON.parse(new TextDecoder().decode(inflateSync(xchacha20poly1305(unhex(key), packed.slice(0, 24), bytes(p.id)).decrypt(packed.slice(24))))) as Inside;
    return { ...p, ...inside, draft: true };
  } catch {
    // Kept exactly as it is, so a later visit with the key can still open it
    return { ...p, draft: true, sealed: true };
  }
};

// From the server: the owner's drafts are opened; anyone else never sees them
export const openShelf = (poems: Poem[], isOwner: boolean): Poem[] => {
  if (!isOwner) return poems.filter((p) => !isSealed(p) && !isKeyRecord(p));
  recall();
  for (const p of poems) if (isKeyRecord(p) && isKey(p.title)) keys.set(p.id.slice(keyPrefix.length), p.title);
  if (keys.size > 0) remember();
  return poems.filter((p) => !isKeyRecord(p)).map((p) => (isSealed(p) ? unseal(p) : p));
};

// To the server: drafts are locked, and the keys go with them
export const sealShelf = (poems: Poem[]): Poem[] => {
  const out = poems.map((p) => (p.draft ? seal(p) : { ...p, draft: undefined, revises: undefined, sealed: undefined }));
  const records = [...keys].map(([id, key]): Poem => ({ id: `${keyPrefix}${id}`, title: key, content: "", tags: [], mood: null, createdAt: null, updatedAt: null, kind: "own", author: null }));
  return [...out, ...records];
};
