import { GrandfatherClock } from "@/components/grandfather-clock";
import { Bottle, Coupe, Shaker } from "@/components/bar-props";

const rail = <span className="bar-rail block h-[7px] w-full" />;
const b = "h-[86px] w-auto shrink-0 sm:h-[118px]";
const wide = "hidden sm:block";

// The back bar: the clock in the middle, lit bottles on glass shelves either side
export const BackBar = ({ onWrite }: { onWrite?: () => void }) => (
  <div className="back-bar relative">
    <div className="flex items-end justify-between px-1.5 pt-7 sm:px-5 sm:pt-9">
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-6" aria-hidden="true">
        <div>
          <div className="flex items-end justify-evenly">
            <Bottle shape="tall" color="emerald" className={b} />
            <Bottle shape="square" color="whiskey" className={`${b} ${wide}`} />
            <Bottle shape="round" color="gin" className={`${b} ${wide}`} />
          </div>
          {rail}
        </div>
        <div className="flex items-end justify-evenly">
          <Bottle shape="round" color="whiskey" className={b} />
          <Bottle shape="tall" color="port" className={`${b} ${wide}`} />
          <Coupe className="hidden h-[74px] w-auto shrink-0 sm:block" />
        </div>
      </div>

      <div className="relative z-10 shrink-0 [zoom:0.72] sm:[zoom:0.8]">
        {onWrite ? (
          <button
            type="button"
            onClick={onWrite}
            className="relative flex flex-col items-center rounded-md transition hover:drop-shadow-[0_0_24px_hsl(42_80%_60%/0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            aria-label="Write a new poem"
          >
            <GrandfatherClock />
          </button>
        ) : (
          <GrandfatherClock />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-6" aria-hidden="true">
        <div>
          <div className="flex items-end justify-evenly">
            <Bottle shape="flask" color="absinthe" className={`${b} ${wide}`} />
            <Bottle shape="tall" color="whiskey" className={`${b} ${wide}`} />
            <Bottle shape="square" color="port" className={b} />
          </div>
          {rail}
        </div>
        <div className="flex items-end justify-evenly">
          <Shaker className="hidden h-[92px] w-auto shrink-0 sm:block" />
          <Bottle shape="round" color="emerald" className={`${b} ${wide}`} />
          <Bottle shape="flask" color="gin" className={b} />
        </div>
      </div>
    </div>
    <div className="shelf-plank relative h-4" />
    <div className="shelf-plank-front h-3" />
    <div className="shelf-plank-shadow h-1" />
  </div>
);
