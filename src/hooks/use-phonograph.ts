import { useSyncExternalStore } from "react";
import { phonograph } from "@/lib/audio/phonograph";

// What the record player is doing right now, wherever it's drawn
export const usePhonograph = () => {
  useSyncExternalStore(
    (cb) => phonograph.subscribe(cb),
    () => `${phonograph.playing}:${phonograph.open}:${phonograph.track}`,
  );
  return { playing: phonograph.playing, open: phonograph.open, side: phonograph.side };
};
