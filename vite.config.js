import { defineConfig } from "vite";

export default defineConfig({
  base: "/old-portfolio/",
  server: {
    watch: {
      usePolling: true,
      interval: 100,
    },
  },
});
