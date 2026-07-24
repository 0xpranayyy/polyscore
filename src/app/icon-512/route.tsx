import { ImageResponse } from "next/og";

// A larger, maskable-safe PNG for PWA install prompts (Android/Chrome
// specifically check for a >=512px icon). "Maskable" means extra padding
// around the mark so OS-applied circular/rounded masks don't clip it.
export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b1120",
        }}
      >
        <svg width="300" height="300" viewBox="0 0 64 64" fill="none">
          <path
            d="M32 8L52.49 20V44L32 56L11.51 44V20L32 8Z"
            stroke="url(#g)"
            strokeWidth="6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M20.5 32.7L27.2 39L44.5 21.5"
            stroke="#f5f5f2"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="g" x1="11" y1="8" x2="53" y2="56">
              <stop stopColor="#8cb4f5" />
              <stop offset="1" stopColor="#3d6ef0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    ),
    { width: 512, height: 512 }
  );
}
