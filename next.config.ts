import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Agent prompts are read from /prompts at run time; ship them with
  // the server code (SPEC.md section 5).
  outputFileTracingIncludes: {
    "/api/runs": ["./prompts/**/*"],
    "/": ["./prompts/**/*"],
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
