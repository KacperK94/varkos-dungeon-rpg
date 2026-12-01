import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), "index.html"),
        wyspa: resolve(process.cwd(), "wyspa.html"),
        lochy: resolve(process.cwd(), "lochy-zgliszcz.html"),
      },
    },
  },
});
