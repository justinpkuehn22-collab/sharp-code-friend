import { useId, useMemo } from "react";
import { cn } from "@/lib/utils";

// Drawn furniture for the study and the back room.

const seeded = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};

const leathers = ["hsl(355 45% 22%)", "hsl(158 42% 17%)", "hsl(220 36% 20%)", "hsl(30 42% 24%)", "hsl(20 10% 15%)", "hsl(38 34% 34%)", "hsl(345 30% 26%)", "hsl(170 26% 24%)"];

// Shelves full of old books. Stretches to fit whatever it's given.
export const BookWall = ({ seed, shelves = 5, columns = 1, className }: { seed: number; shelves?: number; columns?: number; className?: string }) => {
  const W = 200 * columns;
  const H = 90 * shelves;
  const books = useMemo(() => {
    const rnd = seeded(seed);
    const out: Array<{ x: number; y: number; w: number; h: number; c: string; lean: number; bands: boolean }> = [];
    for (let s = 0; s < shelves; s++) {
      let x = 8;
      while (x < W - 14) {
        const w = 7 + rnd() * 9;
        const h = 50 + rnd() * 24;
        if (rnd() > 0.07) out.push({ x, y: s * 90 + 82 - h, w, h, c: leathers[Math.floor(rnd() * leathers.length)], lean: rnd() > 0.94 ? 7 : 0, bands: rnd() > 0.35 });
        x += w + (rnd() > 0.93 ? 12 : 0.8);
      }
    }
    return out;
  }, [seed, shelves, W]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={cn("block h-full w-full", className)} aria-hidden="true">
      <rect width={W} height={H} fill="hsl(calc(var(--wood-h) - 2) 34% 7%)" />
      {Array.from({ length: shelves }, (_, s) => (
        <g key={s}>
          <rect x="0" y={s * 90 + 2} width={W} height="22" fill={`hsl(var(--lamp-h) 80% 50% / 0.2)`} style={{ opacity: "var(--lamp)" }} />
        </g>
      ))}
      {books.map((b, i) => (
        <g key={i} transform={b.lean ? `rotate(${b.lean} ${b.x + b.w} ${b.y + b.h})` : undefined}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="1" fill={b.c} />
          <rect x={b.x + b.w * 0.25} y={b.y} width={b.w * 0.2} height={b.h} fill="hsl(44 70% 80% / 0.1)" />
          {b.bands && <path d={`M${b.x + 1} ${b.y + 8}h${b.w - 2}M${b.x + 1} ${b.y + b.h - 10}h${b.w - 2}`} stroke="hsl(43 62% 55% / 0.85)" strokeWidth="1.3" />}
        </g>
      ))}
      {Array.from({ length: shelves }, (_, s) => (
        <g key={s}>
          <rect x="0" y={s * 90 + 82} width={W} height="8" fill="hsl(calc(var(--wood-h) + 4) 38% 23%)" />
          <rect x="0" y={s * 90 + 82} width={W} height="1.2" fill="hsl(42 55% 52% / 0.7)" />
        </g>
      ))}
      {Array.from({ length: columns + 1 }, (_, c) => (
        <rect key={c} x={c === 0 ? 0 : c === columns ? W - 7 : c * 200 - 4} y="0" width={c === 0 || c === columns ? 7 : 8} height={H} fill="hsl(calc(var(--wood-h) + 3) 36% 19%)" />
      ))}
    </svg>
  );
};

export const Fireplace = ({ className }: { className?: string }) => {
  const id = useId();
  return (
    <svg viewBox="0 0 300 200" preserveAspectRatio="none" className={cn("block h-full w-full", className)} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="hsl(48 100% 82%)" />
          <stop offset=".55" stopColor="hsl(43 95% 58%)" />
          <stop offset="1" stopColor="hsl(38 85% 38%)" />
        </linearGradient>
      </defs>
      <path d="M0 0h300v20h-12v180H12V20H0z" fill="hsl(calc(var(--wood-h) + 3) 38% 21%)" />
      <path d="M0 0h300M12 20h276" stroke="hsl(42 55% 52% / .8)" strokeWidth="2" />
      <path d="M26 34h248v166H26z" fill="none" stroke="hsl(42 50% 45% / .5)" strokeWidth="1.5" />
      <path d="M58 200v-92c0-40 184-40 184 0v92z" fill="hsl(18 24% 5%)" />
      <path d="M58 200v-92c0-40 184-40 184 0v92" fill="none" stroke="hsl(42 58% 48%)" strokeWidth="4" />
      <ellipse className="animate-candle" cx="150" cy="190" rx="86" ry="62" fill="hsl(43 95% 55% / .22)" />
      {[[112, 0.8], [150, 1.15], [188, 0.85]].map(([x, s], i) => (
        <path key={x} className="animate-candle" style={{ animationDelay: `${i * -0.9}s` }} d={`M${x} ${200 - 74 * s}c${20 * s} ${28 * s} ${24 * s} ${44 * s} ${10 * s} ${62 * s}h${-20 * s}c${-16 * s} ${-18 * s} ${-8 * s} ${-36 * s} ${10 * s} ${-62 * s}z`} fill={`url(#${id})`} />
      ))}
      <path d="M92 190l116-10M96 180l112 12" stroke="hsl(20 40% 12%)" strokeWidth="11" strokeLinecap="round" />
    </svg>
  );
};

// ---------- Chess ----------
type PieceKind = "p" | "r" | "n" | "b" | "q" | "k";
export interface Piece {
  kind: PieceKind;
  white: boolean;
  file: number;
  rank: number; // 0 at the far side
}
const base = "M-11 0h22l-2-5h-18zM-8 -5h16l-3-5h-10z";
const bodies: Record<PieceKind, string> = {
  p: "M-4 -10h8l-1.6-13h-4.8zM0 -36a7 7 0 1 1 0 14a7 7 0 1 1 0-14z",
  r: "M-6 -10h12l-1.5-20h-9zM-8 -42h4v4h3v-4h2v4h3v-4h4v12h-16z",
  n: "M-6 -10h12c2-10 0-14-1-20 0-9-6-13-12-15l1 5c-4 3-7 7-8 12l3 3 7-3c0 6-3 9-2 18z",
  b: "M-5 -10h10l-2-16h-6zM0 -48c6 6 7 11 7 15 0 5-3 8-7 8s-7-3-7-8c0-4 1-9 7-15zM0 -53a2.6 2.6 0 1 1 0 5.2a2.6 2.6 0 1 1 0-5.2z",
  q: "M-6 -10h12l-2-24h-8zM-10 -52l5 7 5-9 5 9 5-7-4 18h-12zM0 -58a2.6 2.6 0 1 1 0 5.2a2.6 2.6 0 1 1 0-5.2z",
  k: "M-6 -10h12l-2-26h-8zM-9 -48c3-4 6-4 9 0 3-4 6-4 9 0l-4 14h-10zM-1.5 -62h3v4h4v3h-4v6h-3v-6h-4v-3h4z",
};

// The board seen from a chair at the table
const near = 400;
const boardH = 170;
const point = (u: number, v: number) => {
  const w = 1 / (1.55 - 0.55 * v);
  const far = 1 / 1.55;
  return { x: 220 + (u - 0.5) * near * w, y: 70 + ((w - far) / (1 - far)) * boardH, s: w };
};
const quad = (f: number, r: number) =>
  [[f, r], [f + 1, r], [f + 1, r + 1], [f, r + 1]].map(([a, b]) => { const p = point(a / 8, b / 8); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(" ");

export const midGame: Piece[] = [
  ["k", false, 6, 0], ["r", false, 5, 0], ["r", false, 0, 0], ["q", false, 3, 1], ["p", false, 0, 1], ["p", false, 1, 1], ["p", false, 5, 1], ["p", false, 6, 1], ["p", false, 7, 2], ["n", false, 5, 2], ["b", false, 2, 3], ["p", false, 4, 3],
  ["p", true, 4, 4], ["n", true, 3, 4], ["b", true, 2, 4], ["p", true, 2, 6], ["p", true, 1, 6], ["p", true, 0, 5], ["q", true, 4, 6], ["p", true, 5, 6], ["p", true, 6, 6], ["p", true, 7, 6], ["r", true, 3, 7], ["k", true, 6, 7],
].map(([kind, white, file, rank]) => ({ kind, white, file, rank }) as Piece);

export const ChessBoard = ({ pieces = midGame, className }: { pieces?: Piece[]; className?: string }) => {
  const id = useId();
  const c = [point(0, 0), point(1, 0), point(1, 1), point(0, 1)];
  const frame = `M${c[0].x - 12} ${c[0].y - 8}L${c[1].x + 12} ${c[1].y - 8}L${c[2].x + 16} ${c[2].y + 12}L${c[3].x - 16} ${c[3].y + 12}z`;
  return (
    <svg viewBox="0 0 440 270" className={cn("block", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}w`} x1="0" x2="1">
          <stop offset="0" stopColor="hsl(38 34% 58%)" />
          <stop offset=".4" stopColor="hsl(44 50% 88%)" />
          <stop offset="1" stopColor="hsl(34 28% 50%)" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" x2="1">
          <stop offset="0" stopColor="hsl(158 40% 7%)" />
          <stop offset=".4" stopColor="hsl(156 34% 26%)" />
          <stop offset="1" stopColor="hsl(158 40% 6%)" />
        </linearGradient>
      </defs>
      <ellipse cx="220" cy="250" rx="216" ry="16" fill="hsl(0 0% 0% / .45)" />
      <path d={`M${c[3].x - 16} ${c[3].y + 12}L${c[2].x + 16} ${c[2].y + 12}v12H${c[3].x - 16}z`} fill="hsl(calc(var(--wood-h) + 2) 42% 13%)" />
      <path d={frame} fill="hsl(calc(var(--wood-h) + 5) 44% 24%)" stroke="hsl(42 55% 50%)" strokeWidth="1.5" />
      {Array.from({ length: 64 }, (_, i) => {
        const f = i % 8;
        const r = Math.floor(i / 8);
        return <polygon key={i} points={quad(f, r)} fill={(f + r) % 2 ? "hsl(24 40% 15%)" : "hsl(40 40% 68%)"} />;
      })}
      {[...pieces].sort((a, b) => a.rank - b.rank).map((p) => {
        const at = point((p.file + 0.5) / 8, (p.rank + 0.62) / 8);
        return (
          <g key={`${p.file}-${p.rank}`} transform={`translate(${at.x} ${at.y}) scale(${at.s * 1.25})`} className="transition-opacity duration-500">
            <ellipse cx="3" cy="0" rx="14" ry="4.5" fill="hsl(0 0% 0% / .4)" />
            <path d={`${base}${bodies[p.kind]}`} fill={`url(#${id}${p.white ? "w" : "b"})`} stroke={p.white ? "hsl(30 30% 28%)" : "hsl(150 25% 38%)"} strokeWidth=".7" />
          </g>
        );
      })}
    </svg>
  );
};

export const Typewriter = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 240 190" className={cn("block", className)} aria-hidden="true">
    <ellipse cx="120" cy="180" rx="112" ry="9" fill="hsl(0 0% 0% / .5)" />
    <path d="M70 4h100v72H70z" fill="hsl(42 42% 88%)" />
    <path d="M82 20h60M82 31h74M82 42h50M82 53h66" stroke="hsl(20 15% 30%)" strokeWidth="2.4" strokeDasharray="13 3 7 3 18 3" />
    <rect x="22" y="66" width="196" height="19" rx="9.5" fill="hsl(20 8% 14%)" />
    <rect x="22" y="69" width="196" height="4" rx="2" fill="hsl(0 0% 100% / .16)" />
    <circle cx="16" cy="75" r="11" fill="hsl(42 55% 46%)" />
    <circle cx="224" cy="75" r="11" fill="hsl(42 55% 46%)" />
    <path d="M12 66l-8-18" stroke="hsl(42 20% 72%)" strokeWidth="4" strokeLinecap="round" />
    <path d="M44 84h152l20 56 14 36H10l14-36z" fill="hsl(158 40% 12%)" />
    <path d="M44 84h152l6 17H38z" fill="hsl(158 38% 20%)" />
    <path d="M92 90a28 20 0 0 0 56 0z" fill="hsl(20 10% 6%)" stroke="hsl(42 55% 46%)" strokeWidth="1.6" />
    {[0, 1, 2, 3].map((r) => (
      <g key={r}>
        {Array.from({ length: 10 }, (_, k) => (
          <g key={k} transform={`translate(${46 - r * 5 + k * (16.4 + r * 1.1)} ${116 + r * 14})`}>
            <ellipse rx="6.4" ry="4.8" cy="1.6" fill="hsl(0 0% 0% / .6)" />
            <ellipse rx="6.4" ry="4.8" fill="hsl(42 40% 84%)" stroke="hsl(42 52% 44%)" strokeWidth="1.3" />
          </g>
        ))}
      </g>
    ))}
  </svg>
);

export const Metronome = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 110 180" className={cn("block", className)} aria-hidden="true">
    <ellipse cx="55" cy="172" rx="50" ry="7" fill="hsl(0 0% 0% / .5)" />
    <path d="M38 14h34l26 146H12z" fill="hsl(calc(var(--wood-h) + 6) 48% 26%)" stroke="hsl(42 50% 42%)" strokeWidth="1.4" />
    <path d="M43 28h24l17 104H26z" fill="hsl(20 20% 8%)" stroke="hsl(42 58% 50%)" strokeWidth="1.6" />
    <path d="M55 36v88M48 50h14M46 66h18M44 82h22M42 98h26" stroke="hsl(42 45% 60% / .7)" strokeWidth="1.2" />
    <g className="origin-[55px_130px] animate-pendulum">
      <path d="M55 132V26" stroke="hsl(45 40% 80%)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M46 54h18l-3 15H49z" fill="hsl(43 64% 56%)" />
    </g>
    <path d="M12 160h86l4 12H8z" fill="hsl(calc(var(--wood-h) + 2) 44% 16%)" />
    <path d="M47 14L55 3l8 11z" fill="hsl(43 60% 50%)" />
  </svg>
);

// Five small pours on a paddle
export const FlightPaddle = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 260 96" className={cn("block", className)} aria-hidden="true">
    <ellipse cx="130" cy="88" rx="126" ry="7" fill="hsl(0 0% 0% / .5)" />
    <path d="M8 70h226c10 0 18 5 18 9s-8 8-18 8H8z" fill="hsl(calc(var(--wood-h) + 7) 46% 30%)" stroke="hsl(42 50% 45%)" strokeWidth="1.2" />
    {[["hsl(48 75% 62%)", 0.5], ["hsl(43 72% 50%)", 0.62], ["hsl(38 65% 38%)", 0.45], ["hsl(350 52% 26%)", 0.58], ["hsl(90 38% 42%)", 0.5]].map(([c, f], i) => {
      const x = 14 + i * 44;
      const h = 50 * Number(f);
      return (
        <g key={i}>
          <path d={`M${x + 3.5} ${72 - h}h25l-2 ${h - 2}h-21z`} fill={String(c)} />
          <path d={`M${x} 16h32l-5 56h-22z`} fill="hsl(180 20% 92% / .1)" stroke="hsl(45 50% 88% / .6)" strokeWidth="1.5" />
          <path d={`M${x + 6} 22l3 42`} stroke="white" strokeOpacity=".45" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    })}
  </svg>
);

export const InkedPage = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 180 130" className={cn("block", className)} aria-hidden="true">
    <path d="M14 122L30 8l138 10-8 108z" fill="hsl(0 0% 0% / .4)" transform="translate(4 5)" />
    <path d="M14 118L30 6l138 8-10 110z" fill="hsl(42 42% 84%)" />
    {[24, 37, 50, 63, 76, 89, 102].map((y, i) => (
      <path key={y} d={`M${34 - i * 1.7} ${y}L${156 - i * 0.9} ${y + 7}`} stroke="hsl(20 18% 10%)" strokeWidth="8.5" strokeDasharray={["70 26 200", "14 20 200", "96 18 200", "40 30 200", "200", "62 34 200", "20 24 200"][i]} />
    ))}
    <path d="M150 128l26-54 6 3-26 54-8 7z" fill="hsl(158 40% 14%)" />
    <path d="M172 82l4-8 6 3-4 8z" fill="hsl(43 62% 52%)" />
  </svg>
);
