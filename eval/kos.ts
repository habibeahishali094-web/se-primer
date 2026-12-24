// 20 öğrenci cevabını tutor'a sorar ve cevapları kaydeder. Etiketlemez.
//   npm run eval                    Gemini ile (.env içinde GEMINI_API_KEY gerekir)
//   npm run eval -- --cevrimdisi    hazır sorularla
//   npm run eval -- --sil           eski koşuyu ve etiketleri silip baştan başlar
//   npm run eval:yedek              ana modelin günlük kotası dolduysa kalanları hafif modele sorar
// Her cevap gelir gelmez kaydedilir. Yarıda kalırsa aynı komut kaldığı yerden sürer.
import fs from "node:fs";
import { cevrimdisiTutor, geminiAcik, geminiSor, modelAdi, sizintiTuru } from "../sunucu/tutor";
import { cevrimdisiMi, kosuYolu, oku, yaz, yol, type Girdi, type Kosu } from "./ortak";

try { process.loadEnvFile(".env"); } catch { /* .env yok */ }

const yedek = process.argv.includes("--yedek");
if (yedek) process.env.GEMINI_MODEL = "gemini-3.5-flash-lite";

const cikti = kosuYolu(cevrimdisiMi);
const model = cevrimdisiMi ? "hazır sorular" : modelAdi();
const girdiler = oku<Girdi[]>(yol("ogrenci-cevaplari.json"));
const kosu: Kosu = fs.existsSync(cikti) && !process.argv.includes("--sil")
  ? oku<Kosu>(cikti)
  : { tarih: new Date().toISOString(), model, satirlar: [] };

const dur = (mesaj: string): never => { console.error(`\n${mesaj}`); process.exit(1); };

if (kosu.model !== model && !yedek)
  dur(`Kayıtlı koşu ${kosu.model} ile yapılmış, şimdiki model ${model}.\nBaştan başlamak için: npm run eval -- --sil`);
const kalan = girdiler.filter((g) => !kosu.satirlar.some((s) => s.id === g.id));
if (kalan.length && !cevrimdisiMi && !geminiAcik())
  dur("GEMINI_API_KEY bulunamadı. .env.example dosyasını .env adıyla kopyalayıp anahtarını içine yaz.");

console.log(`Model: ${model}. Kayıtlı: ${kosu.satirlar.length}, sorulacak: ${kalan.length}\n`);

const bekle = (sn: number) => new Promise((r) => setTimeout(r, sn * 1000));

/** Hata olursa hazır soruya geçilmez: yoksa ölçüm modeli değil yedeği ölçer. */
async function modeleSor(g: Girdi): Promise<string> {
  const kayitli = `Şimdiye kadarki ${kosu.satirlar.length} cevap kayıtlı.`;
  for (let deneme = 1; ; deneme++) {
    try {
      return await geminiSor({ karar: g.karar, mesaj: g.mesaj });
    } catch (e) {
      const kod = (e as { status?: number }).status;
      const metin = e instanceof Error ? e.message : String(e);
      if (kod === 429 && /per ?day/i.test(metin))
        dur(`Bugünkü ücretsiz kota doldu. ${kayitli}\nKota yenilenince npm run eval yaz, ${g.id}. sorudan sürer.`);
      if (kod && kod >= 400 && kod < 500 && kod !== 429) // anahtar ya da model adı yanlış: beklemek çözmez
        dur(`Model isteği reddetti (${kod}). Kullanılan model: ${model}\n${metin}`);
      if (deneme === 4) dur(`${g.id}. soruda model cevap vermedi. ${kayitli} Sonra yeniden npm run eval yaz.\n${metin}`);
      await bekle(20 * deneme);
    }
  }
}

for (const g of kalan) {
  const hazir = cevrimdisiTutor({ karar: g.karar, mesaj: g.mesaj });
  const ham = cevrimdisiMi ? hazir : await modeleSor(g);
  const otoSizinti = sizintiTuru(ham);
  kosu.satirlar.push({ ...g, ...(model !== kosu.model && { model }), hamCevap: ham, gosterilen: otoSizinti ? hazir : ham, otoSizinti, elleEtiket: null });
  kosu.satirlar.sort((a, b) => a.id - b.id);
  yaz(cikti, kosu);
  console.log(`${String(g.id).padStart(2)}/${girdiler.length}  ${ham}`);
  if (!cevrimdisiMi && g !== kalan.at(-1)) await bekle(7); // ücretsiz kotanın dakika sınırı için
}
console.log(`\n${girdiler.length} cevabın hepsi kayıtlı. Şimdi etiketle: npm run etiketle${cevrimdisiMi ? " -- --cevrimdisi" : ""}`);
