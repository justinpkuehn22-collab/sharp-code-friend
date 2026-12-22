import type { ReactNode } from "react";
import { BookWall } from "@/components/room-art";

// Behind the bookcase: a small library with the lamps low, where the greats are kept
// In the 3D world the room is already there, so only the page is drawn
export const BackRoom = ({ children, bare = false }: { children: ReactNode; bare?: boolean }) => (
  <div className="back-room absolute inset-0 overflow-y-auto overflow-x-hidden">
    {!bare && <div className="pointer-events-none fixed inset-0" aria-hidden="true">
      <div className="absolute inset-y-0 left-0 w-1/2 sm:w-1/3">
        <BookWall seed={5} shelves={7} columns={2} />
      </div>
      <div className="absolute inset-y-0 right-0 w-1/2 sm:w-1/3">
        <BookWall seed={13} shelves={7} columns={2} />
      </div>
      <div className="back-room-center absolute inset-y-0 left-1/2 hidden w-[40%] -translate-x-1/2 sm:block" />
      <div className="back-room-dark absolute inset-0" />
    </div>}
    <div className="relative mx-auto flex min-h-full max-w-4xl flex-col justify-center px-3 pb-28 pt-16 sm:px-6">
      {!bare && <div className="mb-6 flex justify-center gap-24 sm:gap-72" aria-hidden="true">
        {[0, 1].map((i) => (
          <svg key={i} viewBox="0 0 120 96" className="h-16 w-auto overflow-visible sm:h-20">
            <defs>
              <radialGradient id={`lamp-${i}`}>
                <stop offset="0" stopColor="hsl(44 95% 66%)" stopOpacity=".5" />
                <stop offset="1" stopColor="hsl(44 95% 60%)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse className="lamp-lit" cx="60" cy="58" rx="130" ry="80" fill={`url(#lamp-${i})`} />
            <path d="M8 34C10 14 28 8 60 8s50 6 52 26z" fill="hsl(156 58% 24%)" stroke="hsl(150 50% 52%)" strokeWidth="1.5" />
            <path d="M20 26c6-9 18-11 34-12" fill="none" stroke="hsl(150 50% 80% / .6)" strokeWidth="3" strokeLinecap="round" />
            <path className="lamp-lit" d="M12 35h96" stroke="hsl(46 100% 84%)" strokeWidth="4" />
            <path d="M60 36v46M36 90c0-8 48-8 48 0z" fill="hsl(43 58% 46%)" stroke="hsl(43 62% 52%)" strokeWidth="4" />
          </svg>
        ))}
      </div>}
      {children}
    </div>
  </div>
);
