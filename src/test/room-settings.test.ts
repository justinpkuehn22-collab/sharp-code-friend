import { describe, expect, it } from "vitest";
import { effectiveTheme, settingsId } from "@/lib/room-settings";
import { useLoungeStore } from "@/stores/lounge-store";
import { usePoemStore } from "@/stores/poem-store";
import type { Poem } from "@/data/poems";

const base = { guestPreview: false, ownerChoice: null, localChoice: null } as const;

describe("room theme", () => {
  it("opens in Gatsby green for everyone", () => {
    for (const role of ["admin", "reader", null] as const) expect(effectiveTheme({ ...base, role })).toBe("emerald");
  });
  it("lets the owner change it for the visit, and a guest on their device", () => {
    expect(effectiveTheme({ ...base, role: "admin", ownerChoice: "rouge", localChoice: "midnight" })).toBe("rouge");
    expect(effectiveTheme({ ...base, role: "reader", ownerChoice: "rouge", localChoice: "midnight" })).toBe("midnight");
    expect(effectiveTheme({ ...base, role: "admin", guestPreview: true, ownerChoice: "rouge" })).toBe("emerald");
  });
  it("doesn't remember the owner's change, but does remember late night", () => {
    useLoungeStore.getState().setOwnerTheme("midnight");
    useLoungeStore.getState().setLateNight(true);
    const saved = JSON.parse(localStorage.getItem("poetry-shelf-lounge") ?? "{}").state;
    expect(saved.ownerTheme).toBeUndefined();
    expect(saved.lateNight).toBe(true);
  });
  it("never shows the old settings record as a book", () => {
    const old = { id: settingsId, title: "Room settings", content: "{}", tags: [], mood: null, createdAt: null, updatedAt: null, kind: "favorite", author: "x" } as Poem;
    usePoemStore.getState().setPoems([old]);
    expect(usePoemStore.getState().poems).toEqual([]);
  });
});
