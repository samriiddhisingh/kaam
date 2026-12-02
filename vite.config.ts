import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The cloud preview hostname is supplied at start time, never committed.
const env = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } })
  .process?.env;
const previewHosts = (env?.VITE_PREVIEW_HOSTS ?? "")
  .split(",")
  .map((host) => host.trim())
  .filter(Boolean);

export default defineConfig({
  // GitHub Pages serves the project site under /kaam/. Override locally with
  // VITE_BASE (e.g. VITE_BASE=/ npm run dev) for root hosting.
  base: env?.VITE_BASE ?? "/",
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 3001,
    strictPort: true,
    allowedHosts: ["localhost", "127.0.0.1", ...previewHosts],
  },
});
