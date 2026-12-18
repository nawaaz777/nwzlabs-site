import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://nwzlabs.com",
  trailingSlash: "always",
  build: {
    format: "directory",
  },
});
