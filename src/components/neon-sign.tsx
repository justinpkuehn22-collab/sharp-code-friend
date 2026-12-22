// The neon over the door
export const NeonSign = () => (
  <div className="neon-sign mb-4 flex items-center gap-3 sm:mb-6 sm:gap-5" aria-hidden="true">
    <svg viewBox="0 0 60 72" className="neon-tube-alt h-14 w-auto sm:h-[4.5rem]" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 10h50L30 38zM30 38v26M17 66h26" />
      <path className="neon-tube-main" d="M15 21h30M39 14l10-11" />
      <circle className="neon-tube-main" cx="38" cy="16" r="4" />
      <path className="neon-moon" d="M56 14a8 8 0 1 1-7-12 6.5 6.5 0 0 0 7 12z" />
    </svg>
    <p className="neon-amber font-['Dancing_Script',cursive] text-[2.6rem] font-bold leading-none sm:text-6xl">The poetry room</p>
  </div>
);
