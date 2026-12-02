"use client";

export function SparkleSVG({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M12 2l1.5 6 6 1.5-6 1.5L12 18l-1.5-6.5L4 10l6.5-1.5L12 2z"
        fill="currentColor"
        className="text-sage-500"
      />
    </svg>
  );
}
