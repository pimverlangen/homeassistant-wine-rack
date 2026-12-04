import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: "src/wine-rack-card.ts",
      formats: ["es"],
      fileName: () => "wine-rack-card.js",
    },
    outDir: "../custom_components/wine_rack/frontend",
    emptyOutDir: true,
  },
});
