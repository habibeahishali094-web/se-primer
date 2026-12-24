import path from "node:path";
import express from "express";
import { KARARLAR } from "./src/senaryo";
import { cevrimdisiTutor, tutoraSor } from "./sunucu/tutor";

try { process.loadEnvFile(".env"); } catch { /* .env yoksa tutor hazır sorularla çalışır */ }

const app = express();
const PORT = Number(process.env.PORT) || 3000;
app.use(express.json({ limit: "4kb" }));

app.post("/api/tutor", async (req, res) => {
  const { karar, mesaj, sira, profil } = req.body ?? {};
  if (!KARARLAR.some((k) => k.id === karar) || typeof mesaj !== "string" || !mesaj.trim() || mesaj.length > 300) {
    res.status(400).json({ hata: "Geçersiz istek" });
    return;
  }
  const istek = {
    karar, mesaj,
    sira: Number.isInteger(sira) && sira >= 0 ? sira : 0,
    profil: { seviye: ["yeni", "orta", "deneyimli"].includes(profil?.seviye) ? profil.seviye : "orta" },
  };
  try {
    const { cevap, kaynak } = await tutoraSor(istek);
    res.json({ cevap, kaynak });
  } catch (e) {
    // Model cevap vermezse oyun durmasın. Oyuncunun mesajı loga yazılmaz.
    console.error("Tutor modeli cevap vermedi:", e instanceof Error ? e.message.slice(0, 200) : "bilinmeyen hata");
    res.json({ cevap: cevrimdisiTutor(istek), kaynak: "cevrimdisi" });
  }
});

if (process.env.NODE_ENV === "production") {
  const dist = path.resolve("dist");
  app.use(express.static(dist, { index: "index.html" }));
} else {
  const { createServer } = await import("vite");
  const vite = await createServer({ server: { middlewareMode: true }, appType: "spa" });
  app.use(vite.middlewares);
}

app.listen(PORT, "0.0.0.0", () => console.log(`SE Primer: http://localhost:${PORT}`));
