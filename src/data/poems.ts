import { moods, type Mood } from "../../supabase/functions/_shared/shelf-core";

export { moods };
export type { Mood };

export interface Poem {
  id: string;
  title: string;
  content: string;
  tags: string[];
  mood: Mood | null;
  createdAt: string | null;
  updatedAt: string | null;
  // "own" for JK's poems; "favorite" for a classic saved from the library
  kind: "own" | "favorite";
  author: string | null;
  // Only the owner sees a draft until it's published
  draft?: boolean;
  // A draft of changes to a live poem: that poem's id
  revises?: string | null;
  // A draft this device has no key for
  sealed?: boolean;
}

export type Role = "reader" | "admin";

export const moodLabels: Record<Mood, string> = {
  love: "Love",
  heartbreak: "Heartbreak",
  anger: "Anger",
  grief: "Grief",
  hope: "Hope",
  longing: "Longing",
  reflection: "Reflection",
  family: "Family",
};

export const isWritten = (poem: Pick<Poem, "content">): boolean => poem.content.trim() !== "";

// On the shelf, where guests can see it
export const isLive = (poem: Poem): boolean => isWritten(poem) && !poem.draft;

export const isOwn = (poem: Pick<Poem, "kind">): boolean => poem.kind !== "favorite";
