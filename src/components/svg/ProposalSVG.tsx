"use client";

export function ProposalSVG({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg
      className={`svg-hover ${className}`}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M16 12h32v8H16v-8zm0 14h32v4H16v-4zm0 10h24v4H16v-4z"
        fill="currentColor"
        className="text-forest-600"
      />
      <path
        d="M12 8v48l6-4 6 4 6-4 6 4V8H12z"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-forest-500"
        fill="none"
      />
    </svg>
  );
}
