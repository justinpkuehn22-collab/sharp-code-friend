import type { Poem, Role } from "@/data/poems";
import { openShelf, sealShelf } from "@/lib/drafts";

// On Vercel the site has its own relay at /api/shelf; on Lovable it calls the backend directly
const onVercel = typeof window !== "undefined" && (window.location.hostname.endsWith(".vercel.app") || import.meta.env.VITE_SHELF_RELAY === "1");
const baseUrl = onVercel ? "/api/shelf" : `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/shelf`;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

// The publishable key only lets the request reach the function; the shelf session does the real work
const baseHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = { "Content-Type": "application/json", apikey: publishableKey };
  if (!publishableKey.startsWith("sb_")) headers.Authorization = `Bearer ${publishableKey}`;
  return headers;
};

export class WrongCodeError extends Error {}
export class TooManyAttemptsError extends Error {}
export class SignedOutError extends Error {}

export interface SessionInfo {
  token: string;
  role: Role;
  expiresAt: number;
}

export const signIn = async (code: string): Promise<SessionInfo> => {
  const res = await fetch(`${baseUrl}?action=login`, {
    method: "POST",
    headers: baseHeaders(),
    body: JSON.stringify({ code }),
  });
  if (res.status === 401) throw new WrongCodeError("Wrong code");
  if (res.status === 429) throw new TooManyAttemptsError("Too many attempts");
  if (!res.ok) throw new Error("Could not sign in");
  return (await res.json()) as SessionInfo;
};

export const fetchShelf = async (token: string): Promise<{ role: Role; poems: Poem[] }> => {
  const res = await fetch(baseUrl, { headers: { ...baseHeaders(), "x-shelf-session": token } });
  if (res.status === 401) throw new SignedOutError("Signed out");
  if (!res.ok) throw new Error("Could not load the shelf");
  const shelf = (await res.json()) as { role: Role; poems: Poem[] };
  return { role: shelf.role, poems: openShelf(shelf.poems, shelf.role === "admin") };
};

export const saveShelf = async (token: string, poems: Poem[], options: { keepalive?: boolean } = {}): Promise<void> => {
  const body = JSON.stringify({ poems: sealShelf(poems) });
  const res = await fetch(`${baseUrl}?action=save`, {
    method: "POST",
    // Browsers only allow small keepalive bodies, so use it just for the close-the-tab save
    keepalive: options.keepalive === true && body.length < 60_000,
    headers: { ...baseHeaders(), "x-shelf-session": token },
    body,
  });
  if (res.status === 401 || res.status === 403) throw new SignedOutError("Signed out");
  if (!res.ok) throw new Error("Could not save the shelf");
};

// Admin only: the reader's code, to share with friends
export const fetchReaderCode = async (token: string): Promise<string | null> => {
  const res = await fetch(`${baseUrl}?action=invite`, { headers: { ...baseHeaders(), "x-shelf-session": token } });
  if (res.status === 401 || res.status === 403) throw new SignedOutError("Signed out");
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Could not load the reader's code");
  const data = (await res.json()) as { readerCode: string };
  return data.readerCode;
};

// Invite links carry the reader's code after "#", which browsers never send to any server
export const inviteLink = (origin: string, readerCode: string): string =>
  `${origin}/#word=${encodeURIComponent(readerCode)}`;

export const codeFromInviteHash = (hash: string): string | null => {
  const match = /(?:^#|&)word=([^&]+)/.exec(hash);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]).slice(0, 64);
  } catch {
    return null;
  }
};

export const inviteMessage = (link: string, code: string): string =>
  `I'd love for you to read my poems. This link lets you straight in: ${link}\nIf it ever asks for the word, it's: ${code}`;

// Which features the deployed backend supports (it can lag behind the site)
export const fetchBackendFeatures = async (): Promise<string[]> => {
  const res = await fetch(`${baseUrl}?action=status`, { headers: baseHeaders() });
  if (!res.ok) return [];
  const data = (await res.json()) as { features?: unknown };
  return Array.isArray(data.features) ? data.features.filter((f): f is string => typeof f === "string") : [];
};
