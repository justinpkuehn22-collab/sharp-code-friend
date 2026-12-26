import { useEffect } from "react";
import { Pause, Play, SkipBack, SkipForward, Volume1, Volume2, X } from "lucide-react";
import { phonograph } from "@/lib/audio/phonograph";
import { houseBand, originals, records, type RecordSide } from "@/lib/audio/records";
import { usePhonograph } from "@/hooks/use-phonograph";
import { useLoungeStore } from "@/stores/lounge-store";
import { cn } from "@/lib/utils";

// What's playing. It only appears once someone puts a record on, on the shelf or in the study.
export const PhonographPlayer = () => {
  const { playing, open, side } = usePhonograph();
  const { musicVolume, setMusicVolume } = useLoungeStore();

  useEffect(() => {
    phonograph.setVolume(musicVolume);
  }, [musicVolume]);

  // Lift the needle when leaving the room
  useEffect(
    () => () => {
      phonograph.stop();
      phonograph.close();
    },
    [],
  );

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

  if (!open) return null;
  return (
    <section
      aria-label="Record player"
      className="fixed bottom-3 right-3 z-40 flex max-h-[min(30rem,68vh)] w-[min(18rem,calc(100vw-1.5rem))] animate-fade-in flex-col rounded-md border border-amber-300/25 bg-stone-950/95 p-3 text-amber-100 shadow-xl backdrop-blur max-sm:bottom-[4.25rem] max-sm:max-h-[44vh] sm:bottom-4 sm:right-4"
    >
          <button type="button" onClick={() => phonograph.close()} className="absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full text-amber-100/65 hover:bg-white/5 hover:text-amber-50" aria-label="Close the record list">
            <X size={15} aria-hidden="true" />
          </button>
          <p className="text-xs text-amber-400/85">{playing ? "Now playing" : "On the turntable"}</p>
          <p className="pr-8 font-display text-base font-semibold text-amber-50">{side.title}</p>
          <p className="text-[11px] text-amber-100/60">{side.by}{side.year ? `, ${side.year}` : ""}</p>

          <div className="mt-2 flex items-center justify-between">
            <button type="button" onClick={() => phonograph.skip(-1)} className="rounded-full p-1.5 text-amber-100/70 hover:text-amber-50" aria-label="Previous record">
              <SkipBack size={14} />
            </button>
            <button type="button" onClick={() => phonograph.toggle()} className="brass-plate rounded-full p-2 text-stone-900" aria-label={playing ? "Pause the music" : "Play the music"}>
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
            <p className="px-1.5 pb-1 font-deco text-sm text-amber-200">The house band</p>
            <ol>{houseBand.map(row)}</ol>
            <p className="px-1.5 pb-1 pt-3 font-deco text-sm text-amber-200">Original records</p>
            <ol>{originals.map(row)}</ol>
            <a href="/music/CREDITS.txt" target="_blank" rel="noreferrer" className="block px-1.5 pb-1 pt-3 text-[11px] text-amber-100/50 underline-offset-2 hover:underline">
              Credits
            </a>
          </div>
    </section>
  );
};
