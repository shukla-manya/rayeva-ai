"use client";

export function WhatsAppSVG({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      className={`svg-hover ${className}`}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M20 4a16 16 0 0 1 14 24l-2.2 6.4-6.2-1.6A16 16 0 1 1 20 4z"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-forest-500"
        fill="none"
      />
      <path
        d="M14 16c0 2 .8 4 2 5.2l-.4 1.4 1.4-.4c1.2.8 2.6 1.2 4 1.2 3.4 0 6-2.8 6-6.2 0-1.6-.6-3.2-1.8-4.4-1.2-1.2-2.8-1.8-4.4-1.8-3.4 0-6.2 2.6-6.2 6z"
        fill="currentColor"
        className="text-sage-500"
      />
    </svg>
  );
}
