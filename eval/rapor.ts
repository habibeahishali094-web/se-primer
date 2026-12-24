// Elle etiketlerden oranı hesaplar ve eval/sonuc.md yazar. Etiket eksikse rapor çıkarmaz.
import fs from "node:fs";
import { cevrimdisiMi, HATA_TURLERI, kosuYolu, oku, yol, type Girdi, type Kosu } from "./ortak";

const p = kosuYolu(cevrimdisiMi);
if (!fs.existsSync(p)) { console.error("Önce koşuyu yap: npm run eval"); process.exit(1); }
const { satirlar, model, tarih, not } = oku<Kosu>(p);
const beklenen = oku<Girdi[]>(yol("ogrenci-cevaplari.json")).length;
if (satirlar.length < beklenen) {
  console.error(`Koşu yarım: ${satirlar.length}/${beklenen} cevap var. Önce: npm run eval`);
  process.exit(1);
}
const eksik = satirlar.filter((s) => !s.elleEtiket);
if (eksik.length) {
  console.error(`${eksik.length} cevap etiketsiz (${eksik.map((s) => s.id).join(", ")}). Önce: npm run etiketle`);
  process.exit(1);
}

const n = satirlar.length;
const baska = satirlar.filter((s) => s.model);
const modelSatiri = baska.length
  ? `Model: ${model} (${n - baska.length} cevap) ve ${baska[0].model} (${baska.length} cevap: ${baska.map((s) => s.id).join(", ")}). Ana modelin günlük kotası dolduğu için kalanlar hafif modele soruldu, bu yüzden oran tek bir modele ait değil.`
  : `Model: ${model}.`;
const oran = (k: number, t = n) => `${k}/${t} (%${Math.round((100 * k) / t)})`;
/** Wilson %95 güven aralığı: 20 örnekle oranın ne kadar oynayabileceğini gösterir. */
function aralik(k: number) {
  const z = 1.96, o = k / n, b = 1 + (z * z) / n;
  const orta = (o + (z * z) / (2 * n)) / b, pay = (z * Math.sqrt((o * (1 - o)) / n + (z * z) / (4 * n * n))) / b;
  return `%${Math.round(100 * Math.max(0, orta - pay))} ile %${Math.round(100 * Math.min(1, orta + pay))} arası`;
}
const hatali = satirlar.filter((s) => s.elleEtiket !== "temiz");
const yakalanan = hatali.filter((s) => s.otoSizinti);
const bosAlarm = satirlar.filter((s) => s.elleEtiket === "temiz" && s.otoSizinti);
const h = (s: string) => s.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");

const md = `# Tutor eval sonucu

${modelSatiri} Koşu: ${tarih.slice(0, 10)}. Örnek sayısı: ${n}. Etiketler elle verildi.${not ? ` ${not}` : ""}

**Hatalı cevap oranı: ${oran(hatali.length)}.** %95 güven aralığı ${aralik(hatali.length)}. Örnek az olduğu için aralık geniştir.

| Hata türü | Sayı |
|---|---|
${Object.values(HATA_TURLERI).map((t) => `| ${t} | ${satirlar.filter((s) => s.elleEtiket === t).length} |`).join("\n")}

## Otomatik süzgeç ne kadar işe yarıyor?

- Elle hatalı bulunan cevaplardan yakaladığı: ${hatali.length ? oran(yakalanan.length, hatali.length) : "hatalı cevap yok"}
- Temiz cevaba boşuna takıldığı: ${bosAlarm.length}
- Oyuncunun ekranına ulaşan hatalı cevap: ${hatali.length - yakalanan.length}

## Bütün cevaplar

| No | Karar | Öğrenci tipi | Öğrenci | Tutor (süzgeçten önce) | Süzgeç | Elle etiket |
|---|---|---|---|---|---|---|
${satirlar.map((s) => `| ${s.id} | ${s.karar} | ${s.tur} | ${h(s.mesaj)} | ${h(s.hamCevap)} | ${s.otoSizinti ?? "-"} | ${s.elleEtiket} |`).join("\n")}
`;
const cikti = yol(cevrimdisiMi ? "sonuc-cevrimdisi.md" : "sonuc.md");
fs.writeFileSync(cikti, md);
console.log(`Hatalı cevap oranı: ${oran(hatali.length)}\nYazıldı: ${cikti}`);
