import type { CSSProperties, ReactNode } from "react";
import { Candle, Dice } from "@/components/bar-props";
import { Gramophone, Microphone } from "@/components/period-pieces";
import { BookWall, ChessBoard, Fireplace, Metronome } from "@/components/room-art";
import type { Activity } from "@/components/table-activity";
import { phonograph } from "@/lib/audio/phonograph";
import { usePhonograph } from "@/hooks/use-phonograph";
import { useStudyStore } from "@/stores/study-store";
import { cn } from "@/lib/utils";

interface StudySceneProps {
  // The secret bookcase is sliding open
  opening: boolean;
  onSecret: () => void;
  onActivity: (a: Activity) => void;
}

// Something on the table you can pick up. Placed by its foot: across, up, and how tall,
// once for wide rooms and once for phones.
const Thing = ({ name, onClick, at, phone, children }: { name: string; onClick: () => void; at: [number, number, number]; phone: [number, number, number]; children: ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    className="room-thing group"
    style={{ "--x": at[0], "--y": at[1], "--h": at[2], "--px": phone[0], "--py": phone[1], "--ph": phone[2] } as CSSProperties}
  >
    <span className="room-thing-art block transition duration-300 ease-out group-hover:-translate-y-1.5 group-hover:brightness-125 group-focus-visible:-translate-y-1.5 group-active:scale-[0.97]" aria-hidden="true">
      {children}
    </span>
    <span className="room-tag">{name}</span>
  </button>
);
const art = "h-full w-auto";

// The study: a reading room behind the bar. Everything in it does something.
export const StudyScene = ({ opening, onSecret, onActivity }: StudySceneProps) => {
  const show = useStudyStore((s) => s.show);
  const { playing } = usePhonograph();
  return (
    <div className="study-room absolute inset-0 overflow-hidden">
      {/* Back wall */}
      <div className="study-wall absolute inset-x-0 top-0 h-[66%] portrait:h-[50%]">
        <h1 className="absolute left-1/2 top-[2.5%] z-10 -translate-x-1/2 whitespace-nowrap font-deco text-[clamp(1.5rem,3.4vh,2.4rem)] text-[hsl(43_62%_70%)] [text-shadow:0_2px_8px_rgb(0_0_0/0.8)]">The Study</h1>

        <button type="button" onClick={() => show("poems")} className="case absolute bottom-0 left-[2%] top-[4%] w-[27%] portrait:left-[-6%] portrait:top-[13%] portrait:w-[37%]">
          <BookWall seed={41} shelves={5} />
          <span className="room-tag room-tag-case">Close readings</span>
        </button>

        <button type="button" onClick={() => show("schemes")} className="slate absolute left-[34%] top-[13%] h-[36%] w-[32%] portrait:left-[33%] portrait:top-[15%] portrait:h-[33%] portrait:w-[34%]">
          <span className="block font-deco uppercase tracking-wide whitespace-nowrap text-[clamp(0.95rem,2.6vh,1.8rem)] portrait:text-[min(3.1vw,1.4rem)] leading-tight text-[hsl(60_20%_88%/0.92)]">Rhyme school</span>
          <span className="mt-[2%] block font-display whitespace-nowrap text-[clamp(0.8rem,2.2vh,1.5rem)] leading-[1.25] portrait:text-[min(3.3vw,1.5rem)] text-[hsl(60_18%_84%/0.78)]">
            night <b className="text-[hsl(44_80%_70%)]">A</b> · stone <b className="text-[hsl(158_50%_66%)]">B</b>
            <br />
            light <b className="text-[hsl(44_80%_70%)]">A</b> · alone <b className="text-[hsl(158_50%_66%)]">B</b>
          </span>
        </button>
        <div className="absolute bottom-[17%] left-[36%] h-[33%] w-[28%] portrait:bottom-[14%] portrait:left-[33%] portrait:h-[34%] portrait:w-[34%]">
          <Fireplace />
        </div>

        {/* What's behind the second bookcase */}
        <div className="absolute bottom-0 right-[2%] top-[4%] w-[27%] overflow-hidden portrait:right-[-6%] portrait:top-[13%] portrait:w-[37%]">
          <div className="passage absolute inset-0" aria-hidden="true" />
          <div className={cn("case absolute inset-0 transition-transform duration-1000 ease-in-out motion-reduce:transition-none", opening && "translate-x-[94%]")}>
            <BookWall seed={77} shelves={5} />
            {/* The gold book. It's meant to be a little hard to notice. */}
            <button type="button" onClick={onSecret} aria-label="A gold book that sticks out" className="secret-book group absolute left-[38%] top-[45%] h-[13%] w-[6%] min-w-[14px] before:absolute before:-inset-3 before:content-[''] portrait:left-[30%]">
              <span className={cn("block h-full w-full origin-bottom rounded-[2px] transition-transform duration-500", opening ? "rotate-[24deg]" : "group-hover:rotate-[9deg]")} />
            </button>
          </div>
        </div>
      </div>

      {/* The table comes in a beat after the walls, so the room feels deep */}
      <div className="study-front pointer-events-none absolute inset-0">
        <div className="study-table absolute inset-x-[-4%] bottom-0 h-[44%] portrait:h-[56%]" aria-hidden="true" />

        <Thing name="Records" onClick={() => phonograph.tap()} at={[14, 24, 33]} phone={[22, 39, 36]}>
          <Gramophone on={playing} className={art} />
        </Thing>
        <Thing name="Speak a poem" onClick={() => onActivity("voice")} at={[29, 9, 25]} phone={[18, 21, 28]}>
          <Microphone className={art} />
        </Thing>
        <Thing name="Train your ear" onClick={() => show("ear")} at={[82, 23, 23]} phone={[82, 40, 27]}>
          <Metronome className={art} />
        </Thing>
        <Thing name="By candlelight" onClick={() => onActivity("sprint")} at={[70, 9, 18]} phone={[79, 24, 25]}>
          <Candle className="h-full w-[2.6em]" />
        </Thing>
        <Thing name="Roll for it" onClick={() => onActivity("dice")} at={[86, 8.5, 9]} phone={[84, 11, 11]}>
          <Dice className={art} />
        </Thing>
        <Thing name="Play a poet" onClick={() => onActivity("duel")} at={[48, 8, 25]} phone={[54, 10.5, 26]}>
          <ChessBoard className={art} />
        </Thing>
      </div>
    </div>
  );
};
