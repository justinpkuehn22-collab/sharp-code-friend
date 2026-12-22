import { useEffect } from "react";
import { useLoungeStore } from "@/stores/lounge-store";
import { useSessionStore } from "@/stores/session-store";
import { effectiveTheme } from "@/lib/room-settings";

// The theme the room is wearing right now
export const useRoomTheme = () => {
  const role = useSessionStore((s) => s.role);
  const { roomTheme: localChoice, ownerTheme: ownerChoice, guestPreview } = useLoungeStore();
  return effectiveTheme({ role, guestPreview, ownerChoice, localChoice });
};

// Keeps the page's colours and lighting in step with the choices
export const RoomThemeSync = () => {
  const theme = useRoomTheme();
  const lateNight = useLoungeStore((s) => s.lateNight);
  useEffect(() => {
    document.documentElement.dataset.roomTheme = theme;
  }, [theme]);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-late-night", lateNight);
  }, [lateNight]);
  return null;
};
