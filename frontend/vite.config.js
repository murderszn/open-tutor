import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { localLearningCenter } from './scripts/local-learning-center.mjs';

export default defineConfig({
  plugins: [react(), localLearningCenter()],
  base: "/site/",
  build: { outDir: "dist", emptyOutDir: true },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'https://open-tutor.pages.dev',
        changeOrigin: true,
      },
    },
  },
});
