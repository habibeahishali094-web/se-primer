import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:3000",
    supportFile: false,
    viewportWidth: 390,
    viewportHeight: 844,
    video: true,
    videoCompression: 28,
    trashAssetsBeforeRuns: false, // v1 demo videosu silinmesin
    setupNodeEvents(on, config) {
      on("before:browser:launch", (tarayici, ayar) => {
        // Video daha net çıksın.
        if (tarayici.name === "electron") { ayar.preferences.width = 1280; ayar.preferences.height = 960; }
        return ayar;
      });
      return config;
    },
  },
});
