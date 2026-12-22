import { useCallback, useEffect, useRef, useState } from "react";
import type { Room } from "@/components/room-switcher";
import type { Activity } from "@/components/table-activity";
import { useRoomTheme } from "@/components/room-theme-picker";
import { poemOfTheDay } from "@/lib/study";
import { useLoungeStore } from "@/stores/lounge-store";
import { useStudyStore } from "@/stores/study-store";
import type { ThingId, World } from "@/world/world";

// Anyone who asked their device for less motion, or can't draw 3D, gets the flat rooms
export const can3D = (): boolean => {
  if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return gl !== null && gl !== undefined;
  } catch {
    return false;
  }
};

const names: Record<Exclude<ThingId, "secret">, string> = {
  readings: "Close readings",
  schemes: "Rhyme school",
  write: "Write",
  pour: "Tonight's pour",
  flights: "Tasting flights",
  ear: "Train your ear",
  blackout: "Blackout",
  sprint: "By candlelight",
  dice: "Roll for it",
  duel: "Play a poet",
};
const order = Object.keys(names) as Array<keyof typeof names>;

// The first trip takes its time; after that you know the way
const seconds = (from: Room, to: Room, seen: boolean) => {
  if (from === "shelf") return (to === "back" ? 9.5 : 7.4) * (seen ? 0.62 : 1);
  if (to === "shelf") return from === "back" ? 5.4 : 3.9;
  return to === "back" ? (seen ? 3.4 : 4.4) : 2.8;
};

interface World3DProps {
  room: Room;
  settled: Room;
  onSettled: (room: Room) => void;
  // Something is open over the room
  busy: boolean;
  onSecret: () => void;
  onActivity: (a: Activity) => void;
  onWrite: () => void;
  onFail: () => void;
}

export const World3D = ({ room, settled, onSettled, busy, onSecret, onActivity, onWrite, onFail }: World3DProps) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
  const labels = useRef(new Map<ThingId, HTMLButtonElement>());
  const trips = useRef(new Set<string>());
  const [ready, setReady] = useState(0);
  const [hot, setHot] = useState<ThingId | null>(null);
  const [portrait, setPortrait] = useState(() => window.innerHeight > window.innerWidth);
  const theme = useRoomTheme();
  const lateNight = useLoungeStore((s) => s.lateNight);
  const show = useStudyStore((s) => s.show);
  const openPoem = useStudyStore((s) => s.openPoem);
  const now = useRef({ room, settled, onSettled, onFail });
  now.current = { room, settled, onSettled, onFail };

  useEffect(() => {
    const onResize = () => {
      setPortrait(window.innerHeight > window.innerWidth);
      world.current?.setSize(window.innerWidth, window.innerHeight);
      if (now.current.room === "shelf" && now.current.settled === "shelf") world.current?.stop();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Build the place quietly in the background, and again if the light or the paper changes
  useEffect(() => {
    let gone = false;
    let built: World | null = null;
    // If the device takes the graphics away, carry on with the flat rooms
    const lost = () => !gone && now.current.onFail();
    const build = async () => {
      try {
        const [{ World: Place }] = await Promise.all([
          import("@/world/world"),
          ...["700 40px 'Dancing Script'", "400 40px 'Dancing Script'", "700 40px 'Playfair Display'", "600 40px 'Playfair Display'", "400 40px Lora"].map((f) => document.fonts?.load(f).catch(() => [])),
        ]);
        if (gone || !canvas.current) return;
        const css = getComputedStyle(document.documentElement);
        const poem = poemOfTheDay(Math.floor(Date.now() / 86_400_000));
        built = new Place(canvas.current, {
          wallHue: Number(css.getPropertyValue("--wall-h")) || 165,
          neonHue: Number(css.getPropertyValue("--glow-h")) || 140,
          lateNight,
          portrait,
          poet: poem.poet,
          title: poem.title,
        });
        built.onLabels = (list) => {
          for (const { id, x, y } of list) {
            const el = labels.current.get(id);
            if (el) el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          }
        };
        built.setSize(window.innerWidth, window.innerHeight);
        built.stop();
        built.compile();
        const at = now.current.settled;
        if (at !== "shelf") {
          built.settle(at);
          built.start();
        }
        canvas.current.addEventListener("webglcontextlost", lost);
        world.current = built;
        setReady(1);
      } catch (e) {
        console.error("The 3D rooms couldn't be built", e);
        if (!gone) now.current.onFail();
      }
    };
    // Give the shelf a moment to finish loading first, unless you're already on your way
    const wait = window.setTimeout(() => void build(), now.current.room === "shelf" ? 900 : 0);
    return () => {
      gone = true;
      window.clearTimeout(wait);
      if (world.current === built) world.current = null;
      setReady(0);
      built?.dispose();
    };
  }, [portrait, lateNight, theme]);

  // Set off whenever the room changes
  useEffect(() => {
    const w = world.current;
    if (!w || room === settled) return;
    const key = `${settled}-${room}`;
    let live = true;
    w.start();
    void w.travel(room, seconds(settled, room, trips.current.has(key))).then(() => {
      if (!live) return;
      trips.current.add(key);
      now.current.onSettled(room);
    });
    return () => {
      live = false;
    };
    // `ready` starts a trip that was asked for before the place was built
  }, [room, settled, ready]);

  const away = room !== "shelf" || settled !== "shelf";
  // Back at the shelf, stop drawing once the canvas has faded
  useEffect(() => {
    if (away) return;
    const t = window.setTimeout(() => world.current?.stop(), 900);
    return () => window.clearTimeout(t);
  }, [away]);

  const travelling = room !== settled;
  // Scrolling, dragging or a key hurries you along
  useEffect(() => {
    if (!travelling) return;
    let y: number | null = null;
    const onWheel = (e: WheelEvent) => world.current?.nudge(Math.min(0.5, Math.abs(e.deltaY) / 260));
    const onTouch = (e: TouchEvent) => {
      const at = e.touches[0].clientY;
      if (y !== null) world.current?.nudge(Math.min(0.3, Math.abs(at - y) / 90));
      y = at;
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && world.current?.skip();
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("keydown", onKey);
    };
  }, [travelling]);

  // Step back from the table when whatever was open closes; rest while it's open
  useEffect(() => {
    const w = world.current;
    if (!w || settled === "shelf") return;
    if (!busy) {
      w.lean(null);
      return;
    }
    const t = window.setTimeout(() => w.stop(), 1100);
    return () => window.clearTimeout(t);
  }, [busy, settled]);

  const inStudy = room === "study" && settled === "study";
  const use = useCallback(
    (id: ThingId) => {
      if (id === "secret") return onSecret();
      world.current?.lean(id);
      window.setTimeout(() => {
        if (id === "readings") show("poems");
        else if (id === "schemes") show("schemes");
        else if (id === "flights") show("flights");
        else if (id === "ear") show("ear");
        else if (id === "pour") openPoem(poemOfTheDay(Math.floor(Date.now() / 86_400_000)).id);
        else if (id === "write") onWrite();
        else onActivity(id);
      }, 520);
    },
    [onSecret, onWrite, onActivity, show, openPoem],
  );

  const lastLook = useRef(0);
  const look = (e: React.PointerEvent) => {
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = 1 - (e.clientY / window.innerHeight) * 2;
    if (e.pointerType === "mouse") world.current?.point2(x, y);
    if (!inStudy || e.pointerType !== "mouse" || performance.now() - lastLook.current < 60) return;
    lastLook.current = performance.now();
    const id = world.current?.pick(x, y) ?? null;
    if (id !== hot) {
      setHot(id);
      world.current?.hover(id);
    }
  };

  return (
    <div className="world-layer" data-on={away} aria-hidden={away ? undefined : true}>
      <canvas
        ref={canvas}
        key={`${portrait}-${lateNight}-${theme}`}
        className="absolute inset-0 h-full w-full touch-pan-y"
        style={{ cursor: hot && inStudy ? "pointer" : undefined }}
        onPointerMove={look}
        onClick={(e) => {
          if (!inStudy || busy) return;
          const id = world.current?.pick((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
          if (id) use(id);
        }}
        aria-hidden="true"
      />
      <div style={{ opacity: inStudy && !busy ? 1 : 0, visibility: inStudy ? undefined : "hidden", transition: "opacity 0.5s ease" }}>
        <h1 className="sr-only">The study</h1>
        {order.map((id) => (
          <button
            key={id}
            ref={(el) => {
              if (el) labels.current.set(id, el);
              else labels.current.delete(id);
            }}
            type="button"
            data-hot={hot === id}
            onClick={() => use(id)}
            onFocus={() => world.current?.hover(id)}
            onBlur={() => world.current?.hover(null)}
            onPointerEnter={() => world.current?.hover(id)}
            className="world-label"
          >
            <span className="room-tag">{names[id]}</span>
          </button>
        ))}
        <button type="button" onClick={onSecret} className="sr-only">
          A gold book that sticks out
        </button>
      </div>
      {away && !ready && <p className="absolute inset-0 flex items-center justify-center font-body text-sm italic text-amber-100/70">Lighting the lamps…</p>}
      {travelling && (
        <button type="button" onClick={() => (world.current ? world.current.skip() : onSettled(room))} className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-amber-100/25 bg-stone-950/70 px-4 py-1.5 text-xs text-amber-100/80 transition hover:text-amber-50">
          Skip
        </button>
      )}
    </div>
  );
};
