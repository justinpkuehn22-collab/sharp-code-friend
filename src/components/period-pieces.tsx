import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// Things a man of letters might have owned between 1925 and 1945. All drawn here.
const Bronze = ({ id }: { id: string }) => (
  <linearGradient id={id} x1="0" x2="1">
    <stop offset="0" stopColor="hsl(32 34% 13%)" />
    <stop offset=".3" stopColor="hsl(37 40% 38%)" />
    <stop offset=".46" stopColor="hsl(42 52% 58%)" />
    <stop offset=".7" stopColor="hsl(34 38% 27%)" />
    <stop offset="1" stopColor="hsl(30 36% 12%)" />
  </linearGradient>
);
const Marble = () => (
  <>
    <path d="M4 126h60v14H4z" fill="hsl(160 12% 9%)" />
    <path d="M4 126h60v2.5H4z" fill="hsl(150 14% 30%)" />
    <path d="M10 139c8-6 14-2 22-9M40 139c6-5 12-3 20-8" stroke="hsl(150 14% 34%)" strokeWidth=".8" fill="none" />
  </>
);

// A skyscraper with setbacks, a knight, a fan of rays, a globe: each comes as a matching pair
const Tower = ({ fill }: { fill: string }) => (
  <>
    <path d="M12 126V70h7V44h7V22h5V6h6v16h5v22h7v26h7v56z" fill={fill} />
    <path d="M34 8v118M29 26v100M39 26v100M23 48v78M45 48v78M17 74v52M51 74v52" stroke="hsl(28 40% 10% / .7)" strokeWidth="1.3" />
    <path d="M12 70h7M19 44h7M26 22h5M37 22h5M42 44h7M49 70h7" stroke="hsl(45 70% 72%)" strokeWidth="1.6" />
  </>
);
const Knight = ({ fill }: { fill: string }) => (
  <>
    <path d="M14 126c-1-8 4-13 9-17-3-10 0-20 5-28l-13 8c-4 2-8-1-8-5 1-15 8-29 20-38l-2-13c14 3 26 11 31 25 6 17 1 34-1 46-1 8 1 11 4 14 2 2 2 5 1 8z" fill={fill} />
    <path d="M36 42c10 8 14 20 12 36-1 12-4 20-2 30M43 40c9 9 12 22 9 40M13 80l8-4" stroke="hsl(28 40% 10% / .7)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <circle cx="26" cy="58" r="2.4" fill="hsl(28 40% 8%)" />
  </>
);
const Rays = ({ fill }: { fill: string }) => (
  <>
    <path d="M60 126H6C6 84 28 46 60 34z" fill={fill} />
    <path d="M60 126L8 108M60 126L16 82M60 126L30 60M60 126L46 42M46 126a14 14 0 0 1 14-14M32 126a28 28 0 0 1 28-28" stroke="hsl(28 40% 10% / .75)" strokeWidth="1.8" fill="none" />
    <path d="M6 126C6 84 28 46 60 34" stroke="hsl(45 70% 72%)" strokeWidth="1.8" fill="none" />
  </>
);
const World = ({ fill }: { fill: string }) => (
  <>
    <path d="M30 104h8v12h12v10H18v-10h12z" fill={fill} />
    <circle cx="34" cy="72" r="28" fill="hsl(162 30% 13%)" />
    <path d="M20 54c6-7 14-5 16 0s-6 6-6 12 8 6 7 13-7 12-10 7-1-9-6-13-6-12-1-19zM44 56c6 0 11 6 12 13s-5 8-8 3-9-6-9-10 1-6 5-6zM46 84c4-2 7 0 5 5s-7 6-8 2 0-5 3-7z" fill="hsl(40 34% 44%)" />
    <circle cx="34" cy="72" r="28" fill="none" stroke="hsl(162 20% 30%)" />
    <path d="M22 50a24 24 0 0 0-10 22" stroke="hsl(160 30% 70% / .5)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <path d="M34 36a36 36 0 1 0 25 62" stroke={fill} strokeWidth="4.5" fill="none" />
  </>
);
const pairs = [Tower, Knight, Rays, World];

export const Bookend = ({ kind, flip = false, className }: { kind: number; flip?: boolean; className?: string }) => {
  const id = useId();
  const Piece = pairs[kind % pairs.length];
  return (
    <svg viewBox="0 0 68 140" className={cn("period-piece block", flip && "-scale-x-100", className)} aria-hidden="true">
      <defs>
        <Bronze id={id} />
      </defs>
      <Piece fill={`url(#${id})`} />
      <Marble />
    </svg>
  );
};

// A tombstone radio, about 1934. The dial lights up when it's playing.
export const Radio = ({ on, className }: { on: boolean; className?: string }) => {
  const id = useId();
  return (
    <svg viewBox="0 0 150 200" className={cn("period-piece block", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}w`} x1="0" x2="1">
          <stop offset="0" stopColor="hsl(24 30% 9%)" />
          <stop offset=".22" stopColor="hsl(27 32% 20%)" />
          <stop offset=".5" stopColor="hsl(30 34% 26%)" />
          <stop offset=".8" stopColor="hsl(26 32% 18%)" />
          <stop offset="1" stopColor="hsl(22 30% 8%)" />
        </linearGradient>
        <pattern id={`${id}c`} width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="hsl(38 36% 34%)" />
          <path d="M0 0l5 5M5 0L0 5" stroke="hsl(34 40% 20%)" strokeWidth="1" />
        </pattern>
        <radialGradient id={`${id}d`} cx=".5" cy=".6" r=".7">
          <stop offset="0" stopColor="hsl(46 95% 82%)" />
          <stop offset="1" stopColor="hsl(41 80% 52%)" />
        </radialGradient>
      </defs>
      <path d="M8 192V82C8 34 38 8 75 8s67 26 67 74v110z" fill={`url(#${id}w)`} />
      <path d="M17 184V84c0-40 25-66 58-66s58 26 58 66v100z" fill="none" stroke="hsl(42 50% 46% / .75)" strokeWidth="1.6" />
      <path d="M30 104V84c0-32 18-52 45-52s45 20 45 52v20z" fill={`url(#${id}c)`} stroke="hsl(20 46% 10%)" strokeWidth="2.5" />
      <path d="M75 32v72M58 35v69M92 35v69M43 48v56M107 48v56" stroke={`url(#${id}w)`} strokeWidth="6" />
      <path d="M30 84h90" stroke={`url(#${id}w)`} strokeWidth="5" />
      {on && <ellipse cx="75" cy="133" rx="52" ry="34" fill="hsl(44 95% 60% / .28)" />}
      <path d="M45 152v-12c0-15 13-26 30-26s30 11 30 26v12z" fill={on ? `url(#${id}d)` : "hsl(40 34% 46%)"} stroke="hsl(42 55% 46%)" strokeWidth="3" />
      <path d="M52 143a24 22 0 0 1 46 0" fill="none" stroke="hsl(24 50% 16%)" strokeWidth="1.2" />
      {[-60, -40, -20, 0, 20, 40, 60].map((a) => (
        <path key={a} d="M75 121v6" stroke="hsl(24 50% 16%)" strokeWidth="1.6" transform={`rotate(${a} 75 146)`} />
      ))}
      <path d="M75 148V124" stroke="hsl(354 62% 32%)" strokeWidth="2.2" strokeLinecap="round" className="transition-transform duration-1000 [transform-origin:75px_148px]" style={{ transform: `rotate(${on ? 28 : -44}deg)` }} />
      {[38, 75, 112].map((x) => (
        <g key={x}>
          <circle cx={x} cy="171" r="9" fill="hsl(20 30% 8%)" />
          <circle cx={x} cy="170" r="7.4" fill="hsl(24 34% 22%)" stroke="hsl(42 50% 46%)" strokeWidth="1.2" />
          <path d={`M${x} 164v5`} stroke="hsl(44 60% 70%)" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      ))}
      <path d="M2 190h146v9H2z" fill="hsl(24 30% 8%)" />
      <path d="M2 190h146" stroke="hsl(30 50% 38%)" strokeWidth="1.5" />
    </svg>
  );
};

export const Globe = ({ className }: { className?: string }) => {
  const id = useId();
  return (
    <svg viewBox="0 0 68 140" className={cn("period-piece block", className)} aria-hidden="true">
      <defs>
        <Bronze id={id} />
      </defs>
      <World fill={`url(#${id})`} />
      <Marble />
    </svg>
  );
};

// A ribbon microphone, the kind that hung over every bandstand by 1940
export const Microphone = ({ className }: { className?: string }) => {
  const id = useId();
  return (
    <svg viewBox="0 0 90 190" className={cn("block", className)} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor="hsl(40 8% 22%)" />
          <stop offset=".35" stopColor="hsl(44 18% 82%)" />
          <stop offset=".6" stopColor="hsl(40 8% 46%)" />
          <stop offset="1" stopColor="hsl(40 8% 18%)" />
        </linearGradient>
      </defs>
      <ellipse cx="45" cy="182" rx="40" ry="7" fill="hsl(0 0% 0% / .5)" />
      <path d="M41 112h8v56h-8zM12 180c0-10 14-14 33-14s33 4 33 14z" fill={`url(#${id})`} />
      <path d="M18 34C18 14 30 4 45 4s27 10 27 30v44c0 22-10 38-27 38S18 100 18 78z" fill={`url(#${id})`} stroke="hsl(40 10% 14%)" strokeWidth="1.5" />
      <path d="M26 20h38M22 30h46M22 70h46M23 80h44M25 90h40M29 100h32" stroke="hsl(30 14% 9%)" strokeWidth="5" strokeLinecap="round" />
      <path d="M45 6v32M45 64v50" stroke={`url(#${id})`} strokeWidth="7" />
      <path d="M18 42h54v20H18z" fill="hsl(162 42% 14%)" stroke="hsl(43 56% 52%)" strokeWidth="2" />
      <path d="M27 52h36" stroke="hsl(43 60% 62%)" strokeWidth="2.4" strokeDasharray="6 4 14 4" />
    </svg>
  );
};

// Something on the shelf that does something, with a small brass plate saying what
export const ShelfThing = ({ name, onClick, pressed, children }: { name: string; onClick: () => void; pressed?: boolean; children: ReactNode }) => (
  <button type="button" onClick={onClick} aria-pressed={pressed} className="group flex min-w-0 flex-col items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">
    <span className="block transition duration-300 ease-out group-hover:-translate-y-1 group-hover:brightness-125 group-active:scale-[0.98]">{children}</span>
    <span className="room-tag relative z-10 !-mt-2 mb-1.5">{name}</span>
  </button>
);
