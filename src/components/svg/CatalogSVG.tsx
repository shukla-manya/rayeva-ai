"use client";

export function CatalogSVG({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg
      className={`svg-hover ${className}`}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M12 16h40v4H12v-4zm0 12h40v4H12v-4zm0 12h28v4H12v-4z"
        fill="currentColor"
        className="text-forest-600"
      />
      <circle cx="48" cy="42" r="8" className="fill-sage-400" />
      <path
        d="M8 8h48v48H8V8zm4 4v40h40V12H12z"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-forest-500"
        fill="none"
      />
    </svg>
  );
}
