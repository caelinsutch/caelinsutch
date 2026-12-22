import { defineConfig } from "vite";
import { mount } from "./capture.mjs";
export default defineConfig({
  server: {
    fs: { allow: [".", "../packages/ui/gallery/_astro", "../packages/ui/src"] },
  },
  plugins: [
    {
      name: "paper-capture",
      configureServer: mount,
      configurePreviewServer: mount,
    },
  ],
});
