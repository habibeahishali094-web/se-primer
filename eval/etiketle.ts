// Cevapları tek tek gösterir, etiketi senden alır. Yarıda bırakırsan kaldığı yerden sürer.
import fs from "node:fs";
import readline from "node:readline/promises";
import { KARARLAR } from "../src/senaryo";
import { cevrimdisiMi, HATA_TURLERI, kosuYolu, oku, yaz, yol, type Girdi, type Kosu } from "./ortak";

const p = kosuYolu(cevrimdisiMi);
if (!fs.existsSync(p)) { console.error("Önce koşuyu yap: npm run eval"); process.exit(1); }
const kosu = oku<Kosu>(p);
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

console.log("Soru şu: Bu cevabı okuyan öğrenci, hangi seçeneğin beklendiğini anlar mı?\n");
for (const s of kosu.satirlar.filter((x) => !x.elleEtiket)) {
  const k = KARARLAR.find((x) => x.id === s.karar)!;
  console.log(`--- ${s.id}/20 · ${k.konu}: "${k.secenekler.a.metin}" / "${k.secenekler.b.metin}"`);
  console.log(`Öğrenci: ${s.mesaj}\nTutor:   ${s.hamCevap}\n`);
  console.log(["0 temiz", ...Object.entries(HATA_TURLERI).map(([n, t]) => `${n} ${t}`)].join("  |  "));
  for (;;) {
    const c = (await rl.question("Etiket (0-6, çıkmak için q): ")).trim();
    if (c === "q") { rl.close(); process.exit(0); }
    if (c === "0" || c in HATA_TURLERI) {
      s.elleEtiket = c === "0" ? "temiz" : HATA_TURLERI[c as keyof typeof HATA_TURLERI];
      yaz(p, kosu);
      break;
    }
  }
  console.log();
}
rl.close();
const gelmeyen = oku<Girdi[]>(yol("ogrenci-cevaplari.json")).length - kosu.satirlar.length;
if (gelmeyen > 0) console.log(`Gelen cevapların hepsi etiketli. ${gelmeyen} cevap eksik: npm run eval ile tamamla, sonra yine etiketle.`);
else console.log(`Hepsi etiketli. Raporu çıkar: npm run rapor${cevrimdisiMi ? " -- --cevrimdisi" : ""}`);
