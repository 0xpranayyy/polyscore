import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PolyScore — Credit Infrastructure for Prediction Markets",
    short_name: "PolyScore",
    description:
      "Reputation scores, risk grades, and wallet passports for Polymarket, computed from real trading behavior.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a09",
    theme_color: "#0b1120",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/icon-512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
