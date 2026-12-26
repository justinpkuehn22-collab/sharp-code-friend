import { useId } from "react";
import { cn } from "@/lib/utils";

// The mark: a pen nib with a keyhole in it. You need the word to get in.
export const HouseMark = ({ className }: { className?: string }) => {
  const id = useId();
  return (
    <svg viewBox="0 0 64 96" className={cn("block", className)} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="hsl(45 66% 76%)" />
          <stop offset=".45" stopColor="hsl(40 48% 48%)" />
          <stop offset=".6" stopColor="hsl(43 58% 64%)" />
          <stop offset="1" stopColor="hsl(34 46% 30%)" />
        </linearGradient>
      </defs>
      <path
        fillRule="evenodd"
        fill={`url(#${id})`}
        d="M18 2h28v13h-3v4c0 7 15 15 15 33 0 17-15 29-26 43C21 81 6 69 6 52c0-18 15-26 15-33v-4h-3z M32 33a9 9 0 0 0-4.6 16.7L24 65h16l-3.4-15.3A9 9 0 0 0 32 33z M31.1 65h1.8v23h-1.8z"
      />
      <path d="M18 8h28" stroke="hsl(30 40% 18%)" strokeWidth="1.6" />
    </svg>
  );
};

// Cast letters over the door
export const HouseSign = ({ small = false, className }: { small?: boolean; className?: string }) => (
  <div className={cn("house-sign flex items-center justify-center", small ? "gap-3" : "gap-4 sm:gap-6", className)} aria-hidden="true">
    <HouseMark className={small ? "h-14 w-auto" : "h-[4.2rem] w-auto sm:h-[6.2rem]"} />
    <p className={cn("house-letters font-deco uppercase", small ? "text-[2.9rem]" : "text-[3.3rem] sm:text-[5.4rem]")}>The Poetry Room</p>
  </div>
);
