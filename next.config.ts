import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Platzhalterbilder liegen ausserhalb von public/ und müssen für den Bild-Endpunkt mitgeliefert werden.
  outputFileTracingIncludes: {
    "/api/pixel/**": ["./assets/pixel-placeholders/**"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
