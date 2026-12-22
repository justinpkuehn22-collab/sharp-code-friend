import type { Poem, Role } from "@/data/poems";
import type { RoomTheme } from "@/stores/lounge-store";

// An older version saved the owner's theme as a hidden record on the shelf. It's no longer
// used; this keeps it from ever showing up as a book.
export const settingsId = "settings-room";
export const isSettingsRecord = (p: Pick<Poem, "id">) => p.id === settingsId;

// The room opens in Gatsby green for everyone
export const houseTheme: RoomTheme = "emerald";

// Which theme the room should wear right now. The owner's change lasts for the visit;
// a guest's pick is remembered on their device.
export const effectiveTheme = (o: { role: Role | null; guestPreview: boolean; ownerChoice: RoomTheme | null; localChoice: RoomTheme | null }): RoomTheme => {
  if (o.guestPreview) return houseTheme;
  return (o.role === "admin" ? o.ownerChoice : o.localChoice) ?? houseTheme;
};
