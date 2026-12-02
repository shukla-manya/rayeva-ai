"use client";

export function LeafSVG({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      className={`svg-hover ${className}`}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M16 4C10 10 6 18 6 24c0 2 1.5 4 4 4 4 0 8-3 10-6 2 3 6 6 10 6 2.5 0 4-2 4-4 0-6-4-14-10-20-2-2-4-4-6-4h-2z"
        fill="currentColor"
        className="text-forest-500"
      />
    </svg>
  );
}
