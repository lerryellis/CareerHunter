import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  serverExternalPackages: ["pdf-parse", "@napi-rs/canvas"],
  turbopack: {
    root: __dirname,
  },
  // pdf-parse's worker file (pdf.worker.mjs) is resolved dynamically at
  // runtime, so Next's file tracer misses it on Vercel, producing
  // "Setting up fake worker failed: Cannot find module .../pdf.worker.mjs"
  // in production. Explicitly include it in the traced bundle.
  outputFileTracingIncludes: {
    "/api/cv/upload": [
      "./node_modules/pdf-parse/dist/**/*",
      "./node_modules/@napi-rs/canvas/**/*",
    ],
  },
};

export default nextConfig;
