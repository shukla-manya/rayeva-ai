import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: "linear-gradient(135deg, #166534 0%, #22c55e 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"
            fill="white"
          />
          <path
            d="M17 8c-1.5 0-3 .5-4 1.5C12 8.5 10.5 8 9 8 6.24 8 4 10.24 4 13s2.24 5 5 5c1.5 0 3-.5 4-1.5 1 1 2.5 1.5 4 1.5 2.76 0 5-2.24 5-5s-2.24-5-5-5z"
            fill="white"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
