"use client";

export function HeroBranchSVG() {
  return (
    <svg
      className="absolute bottom-0 left-0 w-full h-20 text-earth-200/60 pointer-events-none"
      viewBox="0 0 1200 80"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        d="M0 80 Q200 20 400 50 T800 40 T1200 70 L1200 80 Z"
        fill="currentColor"
      />
      <path
        d="M0 80 Q300 30 600 55 T1200 65 L1200 80 Z"
        fill="currentColor"
        opacity="0.5"
      />
    </svg>
  );
}
