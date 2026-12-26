import { useSyncExternalStore } from "react";
import { GrandfatherClock } from "@/components/grandfather-clock";
import { Globe, Radio, ShelfThing } from "@/components/period-pieces";
import { Typewriter } from "@/components/room-art";
import { phonograph } from "@/lib/audio/phonograph";
import { useLoungeStore } from "@/stores/lounge-store";

interface BackBarProps {
  onWrite?: () => void;
  onStudy?: () => void;
  onSurprise: () => void;
}

const clockButton = "relative flex flex-col items-center rounded-md transition hover:drop-shadow-[0_0_24px_hsl(42_80%_60%/0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300";

// The top shelf. Only three things on it, and each of them does something.
export const BackBar = ({ onWrite, onStudy, onSurprise }: BackBarProps) => {
  const playing = useSyncExternalStore((cb) => phonograph.subscribe(cb), () => phonograph.playing);
  const volume = useLoungeStore((s) => s.musicVolume);
  return (
    <div className="back-bar relative">
      <div className="flex items-end justify-between px-1.5 pt-7 sm:px-5 sm:pt-9">
        <div className="flex min-w-0 flex-1 justify-center">
          <ShelfThing
            name={playing ? "Stop" : "Music"}
            pressed={playing}
            onClick={() => {
              phonograph.setVolume(volume);
              phonograph.toggle();
            }}
          >
            <Radio on={playing} className="h-[118px] w-auto sm:h-[200px]" />
          </ShelfThing>
        </div>

        <div className="relative z-10 shrink-0 [zoom:0.72] sm:[zoom:0.8]">
          {onStudy ? (
            <button type="button" onClick={onStudy} className={clockButton} aria-label="Go through the clock to the study">
              <GrandfatherClock />
            </button>
          ) : (
            <GrandfatherClock />
          )}
        </div>

        <div className="flex min-w-0 flex-1 justify-center">
          {onWrite ? (
            <ShelfThing name="Write" onClick={onWrite}>
              <Typewriter className="h-auto w-[92px] sm:w-[190px]" />
            </ShelfThing>
          ) : (
            <ShelfThing name="Surprise me" onClick={onSurprise}>
              <Globe className="h-[112px] w-auto sm:h-[190px]" />
            </ShelfThing>
          )}
        </div>
      </div>
      <div className="shelf-plank relative h-4" />
      <div className="shelf-plank-front h-3" />
      <div className="shelf-plank-shadow h-1" />
    </div>
  );
};
