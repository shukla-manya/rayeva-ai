"use client";

export function ImpactSVG({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      className={`svg-hover ${className}`}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="20" cy="20" r="14" stroke="currentColor" strokeWidth="1.5" className="text-forest-500" fill="none" />
      <path d="M20 10v20M10 20h20" stroke="currentColor" strokeWidth="1.2" className="text-sage-500" />
      <path d="M14 14l12 12M26 14L14 26" stroke="currentColor" strokeWidth="1" className="text-sage-400" />
    </svg>
  );
}
