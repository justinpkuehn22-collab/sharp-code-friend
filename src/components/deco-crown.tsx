// The stepped deco pediment over the bar: a gilt sunburst by day, the moon late at night
export const DecoCrown = () => (
  <svg viewBox="0 0 768 132" className="relative z-10 -mb-px block w-full" aria-hidden="true">
    <defs>
      <linearGradient id="crown-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="hsl(46 78% 74%)" />
        <stop offset=".5" stopColor="hsl(40 55% 44%)" />
        <stop offset="1" stopColor="hsl(38 50% 30%)" />
      </linearGradient>
      <linearGradient id="crown-wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="hsl(calc(var(--wood-h) + 3) 36% 25%)" />
        <stop offset="1" stopColor="hsl(var(--wood-h) 34% 12%)" />
      </linearGradient>
      <radialGradient id="crown-glow" cx=".5" cy="1" r=".9">
        <stop offset="0" stopColor="hsl(44 90% 66%)" stopOpacity=".55" />
        <stop offset="1" stopColor="hsl(44 90% 50%)" stopOpacity="0" />
      </radialGradient>
      <clipPath id="crown-arch">
        <path d="M252 132V104a132 98 0 0 1 264 0v28z" />
      </clipPath>
    </defs>
    <path d="M0 132v-28h60V88h62V72h66V56h64C268 22 320 4 384 4s116 18 132 52h64v16h66v16h62v16h60v28z" fill="url(#crown-wood)" />
    <path d="M0 105h61V89h62V73h66V57h64C269 23 321 5 384 5s115 18 131 52h64v16h66v16h62v16h61" fill="none" stroke="url(#crown-gold)" strokeWidth="2.5" />
    <path d="M14 118h61V102h62V86h66V70h58" fill="none" stroke="url(#crown-gold)" strokeWidth="1" opacity=".7" />
    <path d="M754 118h-61V102h-62V86h-66V70h-58" fill="none" stroke="url(#crown-gold)" strokeWidth="1" opacity=".7" />
    <g clipPath="url(#crown-arch)">
      <rect x="240" width="288" height="132" fill="hsl(var(--wall-h) 34% 9%)" />
      <rect className="lamp-lit" x="240" width="288" height="132" fill="url(#crown-glow)" />
      {Array.from({ length: 17 }, (_, i) => (
        <path key={i} d="M384 130l-2.6-116h5.2z" fill="url(#crown-gold)" opacity={i % 2 ? 0.55 : 1} transform={`rotate(${(i - 8) * 11} 384 130)`} />
      ))}
      <circle className="crown-sun" cx="384" cy="130" r="42" fill="url(#crown-gold)" />
      <circle className="crown-sun" cx="384" cy="130" r="36" fill="none" stroke="hsl(30 50% 22%)" strokeWidth="1.2" />
      <g className="crown-moon">
        <circle cx="384" cy="78" r="60" fill="hsl(48 60% 80%)" opacity=".1" />
        <path d="M396 44a36 36 0 1 0 22 56 30 30 0 1 1-22-56z" fill="hsl(48 62% 84%)" />
        {[[320, 60], [342, 94], [446, 66], [460, 98], [428, 38], [336, 34]].map(([x, y]) => (
          <path key={x} d={`M${x} ${y - 5}l1.3 3.7 3.7 1.3-3.7 1.3-1.3 3.7-1.3-3.7-3.7-1.3 3.7-1.3z`} fill="hsl(48 70% 88%)" />
        ))}
      </g>
    </g>
    <path d="M252 132V104a132 98 0 0 1 264 0v28" fill="none" stroke="url(#crown-gold)" strokeWidth="4" />
  </svg>
);

// The neon over the door
export const NeonSign = () => (
  <div className="neon-sign mb-4 flex items-center gap-3 sm:mb-6 sm:gap-5" aria-hidden="true">
    <svg viewBox="0 0 60 72" className="neon-tube-alt h-14 w-auto sm:h-[4.5rem]" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 10h50L30 38zM30 38v26M17 66h26" />
      <path className="neon-tube-main" d="M15 21h30M39 14l10-11" />
      <circle className="neon-tube-main" cx="38" cy="16" r="4" />
    </svg>
    <p className="neon-amber font-['Dancing_Script',cursive] text-[2.6rem] font-bold leading-none sm:text-6xl">The poetry room</p>
  </div>
);
