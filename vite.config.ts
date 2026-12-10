import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative base ensures GitHub Pages works under both /repo-name/ and custom domains
  base: "./",
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom"],
          "motion-vendor": ["framer-motion"],
          "three-vendor": ["three", "@react-three/fiber", "@react-three/postprocessing", "postprocessing"],
        },
      },
    },
  },
});
