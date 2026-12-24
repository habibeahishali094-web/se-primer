import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // Test videoları yazılırken sayfa kendini yenilemesin.
  server: { hmr: process.env.DISABLE_HMR !== "true", watch: { ignored: ["**/cypress/**", "**/eval/**"] } },
});
