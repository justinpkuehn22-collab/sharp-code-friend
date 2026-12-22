import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type Room = "shelf" | "study" | "back";
type Spot = "here" | "left" | "right" | "past" | "far" | "gone";

const spots: Record<Room, Record<Room, Spot>> = {
  shelf: { shelf: "here", study: "right", back: "far" },
  study: { shelf: "left", study: "here", back: "far" },
  back: { shelf: "left", study: "past", back: "here" },
};

// Which room you're standing in. `busy` is true while a poem is open over the room.
// `inWorld` is true when the 3D world does the travelling, instead of the flat pan.
export const useRooms = (allowed: boolean, busy: boolean, inWorld: boolean) => {
  const [chosen, setRoom] = useState<Room>("shelf");
  const [opening, setOpening] = useState(false);
  const [found, setFound] = useState(false);
  // Guests (and the owner looking as one) only ever have the shelf
  const room: Room = allowed ? chosen : "shelf";
  const timer = useRef<number>();
  const go = useCallback((to: Room) => {
    window.clearTimeout(timer.current);
    setOpening(false);
    setRoom(to);
  }, []);
  // Where the camera has actually arrived; behind `room` while travelling
  const [settled, setSettled] = useState<Room>("shelf");
  const openSecret = useCallback(() => {
    setFound(true);
    if (inWorld) return go("back");
    setOpening(true);
    timer.current = window.setTimeout(() => setRoom("back"), 1050);
  }, [inWorld, go]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!allowed) {
      setRoom("shelf");
      setSettled("shelf");
    }
  }, [allowed]);
  // Back in the study, the bookcase slides shut again
  useEffect(() => {
    if (room === "back") {
      const t = window.setTimeout(() => setOpening(false), 900);
      return () => window.clearTimeout(t);
    }
  }, [room]);

  // The page behind doesn't scroll while you're in another room
  useEffect(() => {
    if (room === "shelf") return;
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = before;
    };
  }, [room]);

  // Arrow keys and swipes walk between the rooms
  useEffect(() => {
    if (!allowed || busy) return;
    const blocked = (t: EventTarget | null) => t instanceof Element && t.closest('input, textarea, select, [role="dialog"], [role="menu"], [data-no-swipe]') !== null;
    const step = (dir: 1 | -1) => {
      if (dir === 1 && room === "shelf") go("study");
      else if (dir === -1 && room === "study") go("shelf");
      else if (dir === -1 && room === "back") go("study");
    };
    const onKey = (e: KeyboardEvent) => {
      if (blocked(e.target) || document.querySelector('[role="dialog"]')) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft" || (e.key === "Escape" && room !== "shelf")) step(-1);
    };
    let from: { x: number; y: number } | null = null;
    const onStart = (e: TouchEvent) => {
      from = blocked(e.target) || e.touches.length > 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onEnd = (e: TouchEvent) => {
      if (!from) return;
      const dx = e.changedTouches[0].clientX - from.x;
      const dy = e.changedTouches[0].clientY - from.y;
      from = null;
      if (Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * 2) step(dx < 0 ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, [allowed, busy, room, go]);

  const here = allowed && inWorld ? settled : room;
  const props = (r: Room) => {
    // In the 3D world a room's page only shows once you've arrived
    const at: Spot = inWorld && allowed ? (r === room && r === here ? "here" : "gone") : spots[room][r];
    return { "data-at": at, "aria-hidden": at === "here" ? undefined : true };
  };
  return {
    travelling: allowed && inWorld && settled !== room,
    settled,
    setSettled,
    room, found, opening, go, openSecret, shelfProps: props("shelf"), studyProps: props("study"), backProps: props("back") };
};

const names: Record<Room, string> = { shelf: "The shelf", study: "The study", back: "The back room" };

export const RoomSwitcher = ({ room, found, go }: { room: Room; found: boolean; go: (r: Room) => void }) => (
  <nav aria-label="Rooms" className="fixed bottom-4 left-3 z-30 flex gap-0.5 sm:left-1/2 sm:-translate-x-1/2 rounded-full border border-amber-300/35 bg-stone-950/90 p-1 shadow-[0_10px_30px_rgba(0,0,0,0.7)]">
    {(["shelf", "study", ...(found ? (["back"] as const) : [])] as Room[]).map((r) => (
      <button
        key={r}
        type="button"
        aria-current={room === r ? "true" : undefined}
        onClick={() => go(r)}
        className={cn("whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition sm:px-4 sm:text-sm", room === r ? "brass-plate font-semibold text-stone-900" : "text-amber-100/80 hover:text-amber-50")}
      >
        {names[r]}
      </button>
    ))}
  </nav>
);
