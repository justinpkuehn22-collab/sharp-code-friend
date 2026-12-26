import { useEffect, useState, useSyncExternalStore } from "react";
import { Pause, Play, SkipBack, SkipForward, Volume1, Volume2 } from "lucide-react";
import { phonograph } from "@/lib/audio/phonograph";
import { houseBand, originals, records, type RecordSide } from "@/lib/audio/records";
import { useLoungeStore } from "@/stores/lounge-store";
import { cn } from "@/lib/utils";

const useRecordState = () =>
  useSyncExternalStore(
    (cb) => phonograph.subscribe(cb),
    () => `${phonograph.playing ? 1 : 0}:${phonograph.track}`,
  );

// The record player in the corner: the house band, and original records from the twenties
export const PhonographPlayer = () => {
  useRecordState();
  const playing = phonograph.playing;
  const side = phonograph.side;
  const [open, setOpen] = useState(false);
  const { musicVolume, setMusicVolume } = useLoungeStore();

  useEffect(() => {
    phonograph.setVolume(musicVolume);
  }, [musicVolume]);

  // Lift the needle when leaving the room
  useEffect(() => () => phonograph.stop(), []);

  const toggle = () => {
    phonograph.setVolume(musicVolume);
    phonograph.toggle();
    if (!playing) setOpen(true);
  };

  const row = (r: RecordSide) => {
    const current = r.id === side.id;
    return (
      <li key={r.id}>
        <button
          type="button"
          onClick={() => {
            phonograph.setVolume(musicVolume);
            phonograph.choose(records.indexOf(r));
          }}
          className={cn("flex w-full items-baseline gap-2 rounded px-1.5 py-1.5 text-left hover:bg-white/5", current ? "text-amber-300" : "text-amber-100/85")}
          aria-current={current ? "true" : undefined}
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] leading-tight">{r.title}</span>
            <span className="block text-[11px] leading-snug text-amber-100/55">{r.by}</span>
          </span>
          {r.year && <span className="text-[11px] tabular-nums text-amber-100/55">{r.year}</span>}
        </button>
      </li>
    );
  };

  return (
    <div className="fixed bottom-3 right-3 z-40 flex items-end gap-2 sm:bottom-4 sm:right-4">
      {open && (
        <div className="mb-1 flex max-h-[min(30rem,72vh)] w-[min(18rem,calc(100vw-6rem))] flex-col animate-fade-in rounded-md border border-amber-300/25 bg-stone-950/95 p-3 text-amber-100 shadow-xl backdrop-blur">
          <p className="text-[10px] uppercase tracking-[0.2em] text-amber-400/80">{playing ? "Now playing" : "On the turntable"}</p>
          <p className="font-display text-sm italic text-amber-50">{side.title}</p>
          <p className="text-[11px] text-amber-100/60">{side.by}{side.year ? `, ${side.year}` : ""}</p>

          <div className="mt-2 flex items-center justify-between">
            <button type="button" onClick={() => phonograph.skip(-1)} className="rounded-full p-1.5 text-amber-100/70 hover:text-amber-50" aria-label="Previous record">
              <SkipBack size={14} />
            </button>
            <button type="button" onClick={toggle} className="brass-plate rounded-full p-2 text-stone-900" aria-label={playing ? "Pause the music" : "Play the music"}>
              {playing ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <button type="button" onClick={() => phonograph.skip(1)} className="rounded-full p-1.5 text-amber-100/70 hover:text-amber-50" aria-label="Next record">
              <SkipForward size={14} />
            </button>
          </div>

          <label className="mt-2 flex items-center gap-2 text-[11px] text-amber-100/60">
            <Volume1 size={12} aria-hidden="true" />
            <span className="sr-only">Music volume</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={musicVolume}
              onChange={(e) => setMusicVolume(Number(e.target.value))}
              className="h-1 flex-1 cursor-pointer accent-[hsl(43_62%_56%)]"
            />
            <Volume2 size={12} aria-hidden="true" />
          </label>

          <div className="-mr-2 mt-3 min-h-0 overflow-y-auto border-t border-amber-100/10 pr-2 pt-2" data-no-swipe>
            <p className="px-1.5 pb-1 font-deco text-lg text-amber-200">The house band</p>
            <ol>{houseBand.map(row)}</ol>
            <p className="px-1.5 pb-1 pt-3 font-deco text-lg text-amber-200">Original records</p>
            <ol>{originals.map(row)}</ol>
            <a href="/music/CREDITS.txt" target="_blank" rel="noreferrer" className="block px-1.5 pb-1 pt-3 text-[11px] text-amber-100/50 underline-offset-2 hover:underline">
              Credits
            </a>
          </div>
        </div>
      )}

      <div className="relative">
        <button
          type="button"
          onClick={toggle}
          className="group relative h-14 w-14 rounded-md sm:h-20 sm:w-20 border border-amber-300/30 bg-[linear-gradient(160deg,hsl(22_34%_22%),hsl(18_30%_10%))] p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          aria-label={playing ? "Stop the music" : "Play some music"}
          aria-pressed={playing}
        >
          <div className={cn("vinyl relative h-full w-full rounded-full", playing && "animate-[spin_1.8s_linear_infinite] motion-reduce:animate-none")}>
            <div className="vinyl-shine absolute inset-0 rounded-full" />
          </div>
          <div
            className={cn(
              "brass-plate absolute right-1 top-1 h-9 w-1 origin-top sm:h-12 rounded-full transition-transform duration-700",
              playing ? "rotate-[28deg]" : "rotate-[4deg]",
            )}
          />
          <span className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
            <span className="rounded-full bg-black/70 p-1.5 text-amber-100">
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="absolute -left-2 -top-2 flex items-center gap-1 rounded-full border border-amber-300/30 bg-stone-950 px-2 py-0.5 text-[10px] text-amber-100/80 hover:text-amber-50"
          aria-label={open ? "Hide the record list" : "Show the record list"}
          aria-expanded={open}
        >
          {open ? "Hide" : "Records"}
        </button>
      </div>
    </div>
  );
};
