import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { vitePlugin as remix } from "@react-router/dev";

export default defineConfig({
  plugins: [remix(), tsconfigPaths()],
});
