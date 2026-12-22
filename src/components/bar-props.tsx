import { useId } from "react";
import { cn } from "@/lib/utils";

// Things that live on a back bar. All drawn here; no real brands.
export type Glass = "emerald" | "whiskey" | "gin" | "port" | "absinthe";
const glass: Record<Glass, [dark: string, mid: string, light: string]> = {
  emerald: ["hsl(158 60% 9%)", "hsl(156 55% 20%)", "hsl(150 50% 42%)"],
  whiskey: ["hsl(28 60% 12%)", "hsl(32 62% 28%)", "hsl(42 72% 58%)"],
  gin: ["hsl(185 18% 26%)", "hsl(180 18% 48%)", "hsl(175 30% 82%)"],
  port: ["hsl(350 60% 9%)", "hsl(350 55% 20%)", "hsl(350 50% 42%)"],
  absinthe: ["hsl(90 40% 14%)", "hsl(86 40% 32%)", "hsl(76 48% 62%)"],
};

type Shape = "tall" | "round" | "square" | "flask";
const shapes: Record<Shape, { d: string; label: [number, number, number, number]; neck: number }> = {
  tall: { d: "M24 6h12v34c0 6 10 10 10 20v94c0 4-3 6-6 6H20c-3 0-6-2-6-6V60c0-10 10-14 10-20z", label: [17, 84, 26, 44], neck: 24 },
  round: { d: "M25 20h10v38c12 6 19 18 19 34v52c0 9-6 16-14 16H20c-8 0-14-7-14-16V92c0-16 7-28 19-34z", label: [12, 100, 36, 30], neck: 25 },
  square: { d: "M24 34h12v22h8c5 0 8 3 8 8v88c0 5-3 8-8 8H16c-5 0-8-3-8-8V64c0-5 3-8 8-8h8z", label: [14, 84, 32, 40], neck: 24 },
  flask: { d: "M25 26h10v40l18 70c3 14-3 24-13 24H20c-10 0-16-10-13-24l18-70z", label: [18, 112, 24, 26], neck: 25 },
};

export const Bottle = ({ shape, color, className }: { shape: Shape; color: Glass; className?: string }) => {
  const id = useId();
  const [dark, mid, light] = glass[color];
  const { d, label: [x, y, w, h], neck } = shapes[shape];
  const top = shape === "tall" ? 6 : shape === "round" ? 20 : shape === "square" ? 34 : 26;
  return (
    <svg viewBox="0 0 60 162" className={cn("bar-glass block", className)} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor={dark} />
          <stop offset=".22" stopColor={mid} />
          <stop offset=".5" stopColor={light} />
          <stop offset=".78" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke="hsl(45 60% 85% / .22)" strokeWidth="1" />
      {/* Foil and stopper */}
      <rect x={neck - 1} y={top - 5} width={62 - 2 * neck} height="13" rx="2" fill="hsl(42 52% 46%)" />
      <rect x={neck - 1} y={top - 5} width="4" height="13" rx="2" fill="hsl(46 80% 78% / .7)" />
      {/* Paper label with a deco fan */}
      <rect x={x} y={y} width={w} height={h} rx="1.5" fill="hsl(42 38% 82%)" />
      <rect x={x + 2} y={y + 2} width={w - 4} height={h - 4} rx="1" fill="none" stroke="hsl(36 45% 38%)" strokeWidth=".7" />
      {[-50, -25, 0, 25, 50].map((a) => (
        <line key={a} x1={30} y1={y + h / 2 + 5} x2={30} y2={y + h / 2 - 5} stroke="hsl(158 45% 20%)" strokeWidth="1" transform={`rotate(${a} 30 ${y + h / 2 + 5})`} />
      ))}
      <line x1={x + 6} x2={x + w - 6} y1={y + h - 6} y2={y + h - 6} stroke="hsl(158 45% 20%)" strokeWidth="1" />
      {/* Light down one side */}
      <clipPath id={`${id}c`}>
        <path d={d} />
      </clipPath>
      <g clipPath={`url(#${id}c)`} fill="white">
        <rect x="13" y="60" width="2.6" height="92" rx="1.3" opacity=".42" />
        <rect x="27" y="20" width="1.8" height="34" rx=".9" opacity=".5" />
      </g>
    </svg>
  );
};

export const Coupe = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 70 86" className={cn("bar-glass block", className)} aria-hidden="true">
    <path d="M7 18c2 18 12 25 28 25s26-7 28-25z" fill="hsl(44 70% 62% / .62)" />
    <path d="M4 8c0 24 12 36 31 36S66 32 66 8z" fill="hsl(180 20% 90% / .1)" stroke="hsl(45 50% 88% / .7)" strokeWidth="1.4" />
    <path d="M35 44v34M17 80c4-3 32-3 36 0" fill="none" stroke="hsl(45 50% 88% / .7)" strokeWidth="2" strokeLinecap="round" />
    <circle cx="46" cy="16" r="5" fill="hsl(350 60% 34%)" />
    <path d="M46 11c2-6 7-8 12-9" fill="none" stroke="hsl(90 30% 40%)" strokeWidth="1.3" />
    <path d="M12 14c1 9 4 15 9 19" fill="none" stroke="white" strokeOpacity=".55" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const Shaker = ({ className }: { className?: string }) => {
  const id = useId();
  return (
    <svg viewBox="0 0 56 124" className={cn("bar-glass block", className)} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor="hsl(40 14% 22%)" />
          <stop offset=".25" stopColor="hsl(42 18% 72%)" />
          <stop offset=".45" stopColor="hsl(40 12% 38%)" />
          <stop offset=".75" stopColor="hsl(44 24% 82%)" />
          <stop offset="1" stopColor="hsl(40 14% 24%)" />
        </linearGradient>
      </defs>
      <path d="M21 4h14v12H21z M14 18h28l5 22H9z M8 42h40l-6 80H14z" fill={`url(#${id})`} />
      <path d="M9 40h38M11 64h34M12 70h32M13 76h30" stroke="hsl(40 45% 34%)" strokeWidth="1.4" />
    </svg>
  );
};

export const Candle = ({ className }: { className?: string }) => (
  <span className={cn("relative block", className)} aria-hidden="true">
    <span className="candle-pool absolute left-1/2 top-[25%] -ml-24 -mt-24 h-48 w-48 animate-candle rounded-full" />
    <svg viewBox="0 0 50 96" className="relative block h-full w-full">
      <path className="origin-[25px_30px] animate-candle" d="M25 8c5 8 7 12 7 17a7 7 0 0 1-14 0c0-5 2-9 7-17z" fill="hsl(44 100% 72%)" />
      <path d="M25 18c2 4 3 6 3 8a3 3 0 0 1-6 0c0-2 1-4 3-8z" fill="hsl(50 100% 94%)" />
      <path d="M25 30v6" stroke="hsl(20 30% 10%)" strokeWidth="1.4" />
      <path d="M17 38c0-3 16-3 16 0v36H17z" fill="hsl(42 45% 84%)" />
      <path d="M17 40c3 3 2 12 4 12s0-9 3-9 2 5 4 5 1-6 5-7v-4H17z" fill="hsl(44 60% 93%)" />
      <path d="M8 74h34c0 6-6 9-12 9v5h8v4H12v-4h8v-5c-6 0-12-3-12-9z" fill="hsl(42 52% 44%)" />
      <path d="M10 75h30" stroke="hsl(46 80% 78%)" strokeWidth="1.2" />
    </svg>
  </span>
);

// Two dice and a small stack of chips
export const Dice = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 76 48" className={cn("block", className)} aria-hidden="true">
    {[0, 6, 12].map((y) => (
      <g key={y}>
        <ellipse cx="56" cy={40 - y} rx="16" ry="5" fill={y === 6 ? "hsl(42 40% 78%)" : "hsl(350 50% 26%)"} stroke="hsl(20 30% 8%)" strokeWidth=".8" />
      </g>
    ))}
    <g transform="rotate(-8 18 32)">
      <rect x="6" y="20" width="24" height="24" rx="4" fill="hsl(42 40% 86%)" />
      {[[12, 26], [24, 26], [18, 32], [12, 38], [24, 38]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.1" fill="hsl(20 30% 12%)" />
      ))}
    </g>
  </svg>
);
