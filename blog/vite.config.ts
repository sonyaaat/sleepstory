import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base "./" so the same build works on GitHub Pages (any repo name) and as a shared draft.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  // Tailwind runs through the Vite plugin above. An empty PostCSS config stops Vite from picking up
  // the app's postcss.config.mjs one folder up, which is written for Next.js and breaks this build.
  css: { postcss: {} },
});
