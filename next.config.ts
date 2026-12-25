import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Pin the root to this folder, so Next uses this project's lockfile and config even if a parent folder has its own.
  outputFileTracingRoot: __dirname,
  // The site is one page. The old page addresses still work: each goes to its section of the homepage.
  // Temporary (307), so a page could come back without browsers having cached the move.
  async redirects() {
    return ["about", "research", "contact", "projects"].map((section) => ({
      source: `/${section}`,
      destination: `/#${section}`,
      permanent: false,
    }));
  },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
