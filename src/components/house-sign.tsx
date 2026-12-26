import { markBox, markShapes, padTurn, penTurn, type Shape } from "@/lib/house-mark";
import { cn } from "@/lib/utils";

const draw = (on: Shape["on"]) => markShapes.filter((s) => s.on === on).map((s) => <path key={s.d} d={s.d} fill={s.fill ?? "none"} stroke={s.line} strokeWidth={s.width} strokeLinecap="round" />);

export const HouseMark = ({ className }: { className?: string }) => (
  <svg viewBox={`0 0 ${markBox.w} ${markBox.h}`} className={cn("block", className)} aria-hidden="true">
    <g transform={`translate(${padTurn.x} ${padTurn.y}) rotate(${padTurn.deg})`}>{draw("pad")}</g>
    <g transform={`translate(${penTurn.x} ${penTurn.y}) rotate(${penTurn.deg})`}>{draw("pen")}</g>
  </svg>
);

// The name over the door
export const HouseSign = ({ small = false, className }: { small?: boolean; className?: string }) => (
  <div className={cn("house-sign flex w-fit items-center", small ? "flex-col gap-2" : "gap-2.5 sm:gap-6", className)} aria-hidden="true">
    <HouseMark className={cn("w-auto shrink-0", small ? "h-20" : "h-[3.6rem] sm:h-[7rem]")} />
    <p className={cn("house-letters whitespace-nowrap font-deco uppercase", small ? "text-[1.7rem]" : "text-[min(6.1vw,1.6rem)] sm:text-[3.3rem]")}>The Poetry Room</p>
  </div>
);
