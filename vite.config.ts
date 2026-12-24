import fs from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** model/ klasörü tek kaynaktır: geliştirmede oradan sunulur, yayında dist/model/ altına kopyalanır. */
function modelKlasoru(): Plugin {
  const dosyalar = ["model.onnx", "config.json"];
  return {
    name: "model-klasoru",
    configureServer(s) {
      s.middlewares.use((req, res, next) => {
        const ad = dosyalar.find((d) => req.url?.split("?")[0].endsWith(`/model/${d}`));
        const yol = ad && path.resolve("model", ad);
        if (!yol || !fs.existsSync(yol)) return next();
        res.setHeader("Content-Type", ad.endsWith(".json") ? "application/json" : "application/octet-stream");
        fs.createReadStream(yol).pipe(res);
      });
    },
    generateBundle() {
      for (const d of dosyalar)
        if (fs.existsSync(`model/${d}`)) this.emitFile({ type: "asset", fileName: `model/${d}`, source: fs.readFileSync(`model/${d}`) });
    },
  };
}

export default defineConfig({
  base: "./", // GitHub Pages uygulamayı alt klasörde sunar
  plugins: [react(), modelKlasoru()],
  optimizeDeps: { exclude: ["onnxruntime-web"] },
  server: {
    host: "0.0.0.0",
    allowedHosts: true, // AI Studio önizlemesi
    // Test videoları yazılırken sayfa kendini yenilemesin.
    hmr: process.env.DISABLE_HMR !== "true",
    watch: { ignored: ["**/cypress/**", "**/eval/**", "**/data/**", "**/.venv/**"] },
  },
});
