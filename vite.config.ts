import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [sveltekit()],
  server: {
    fs: {
      // Allow serving files from one level up from the package root
      allow: ['..']
    }
  },
  build: {
    rollupOptions: {
      external: ['node:fs']
    },
    // Increase the build timeout to 5 minutes (in milliseconds)
    chunkSizeWarningLimit: 2000,
    commonjsOptions: {
      include: [/node_modules/],
      extensions: ['.js', '.cjs'],
      strictRequires: true
    }
  }
});
