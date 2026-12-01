import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  input: {
    main: resolve(import.meta.dirname, "index.html"),
    wyspa: resolve(import.meta.dirname, "wyspa.html"),
    lochy: resolve(import.meta.dirname, "lochy-zgliszcz.html"),
  },
});
