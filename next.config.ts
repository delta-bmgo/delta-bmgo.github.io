import type { NextConfig } from "next";

/* ─────────────────────────────────────────────────────────────
   static export — the archive ships as a folder of plain files
   (out/): every page prerendered to HTML, every asset a static
   file. it hosts anywhere: GitHub Pages (the workflow in
   .github/workflows/deploy.yml builds and publishes on every
   push), or any static file server. no server runtime needed —
   media is served straight from /assets/ and byte-range
   requests (video seek, download resume) are native to the host.

   NEXT_PUBLIC_BASE_PATH — set only by the deploy workflow, and
   only while the site lives at github.io/<repo> instead of a
   domain root (see DEPLOYMENT.md). it prefixes every asset
   reference; on the custom domain it stays empty and all paths
   are absolute from the root ── */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  devIndicators: false,
};

export default nextConfig;
