import { defineConfig } from "vite";

export default defineConfig({
  // Custom domain is served from the domain root.
  base: "/",
  server: { host: "0.0.0.0" },
  build: { target: "es2022" },
});
