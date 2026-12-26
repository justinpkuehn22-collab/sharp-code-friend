import { cn } from "@/lib/utils";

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
