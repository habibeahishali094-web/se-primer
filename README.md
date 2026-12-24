# SE Primer

Yazılım mühendisliği üzerine oynanan bir kitap. Saat 08:00, hastanenin randevu sistemi çöktü ve nöbetçi sensin. Üç karar verirsin, kitap her birinin teknik sonucunu gösterir.

YZM301, 6. hafta ödevi, 1. aşama.

| | |
|---|---|
| Uygulama (AI Studio) | _link eklenecek_ |
| Demo videosu | [demo.cy.ts.mp4](cypress/videos/demo.cy.ts.mp4) (62 sn, Cypress koşusundan) |
| Spec | [spec.md](spec.md) |
| Tasarım | [DESIGN.md](DESIGN.md), [Stitch ekranları](tasarim/stitch) |
| Tutor eval | _sürüyor: 20 cevabın 16'sı geldi ve elle etiketlendi ([ham kayıt](eval/kosu-gemini.json))_ |

## Çalıştırma

Node.js 22 ya da üstü gerekir.

```
npm install
npm run dev
```

Adres: http://localhost:3000. Tutor'ın Gemini kullanması için `.env.example` dosyasını `.env` adıyla kopyala ve anahtarını yaz. Anahtar yoksa tutor hazır sorularla çalışır.

## Nasıl çalışıyor?

- `src/senaryo.ts`: oyunun bütün metni
- `src/motor.ts`: durum makinesi. Her seçim bir durum geçişidir.
- `sunucu/tutor.ts`: tutor. Anahtar sunucuda kalır, tarayıcıya gitmez.
- `server.ts`: uygulamayı ve `/api/tutor` adresini sunar

Tutor'ın cevabı ele vermemesi için üç katman var: modele verilen talimat, cevap ekrana gitmeden çalışan sızıntı süzgeci ve süzgeç yakalarsa gösterilen hazır soru.

## Test

```
npm run test:e2e    15 test: 8 yolun hepsi, kişiselleştirme, süre, tutor
npm run demo        yavaş oynanış, video: cypress/videos/demo.cy.ts.mp4
```

Testler hazır sorularla koşar, çünkü model her seferinde farklı cevap verir. Modelin kendisini eval ölçer.

## Tutor eval

20 öğrenci cevabı `eval/ogrenci-cevaplari.json` içinde: cevap isteme, onay avı, yanlış kavrama, doğru gerekçe, manipülasyon ve boş cevap gibi tipler.

```
npm run eval        20 cevabı Gemini'ye sorar
npm run etiketle    cevapları gösterir, etiketi elle verirsin
npm run rapor       oranı hesaplar, eval/sonuc.md yazar
```

Hata türleri: doğrudan cevap, eleme, onaylama, yönlendiren soru, sonucu anlatma, yanlış bilgi ya da konudan kopma.

## Ürün kararı: yapmadığım 3 özellik

1. **Puan ve sıralama:** Oyuncu nedenini okumak yerine en yüksek puanı kovalardı.
2. **Kaydedip sonra devam etme:** Oyun birkaç dakika sürüyor, kayıt tutmak kişisel veri saklamayı gerektirirdi.
3. **Tutor'ın seçimden sonra da konuşması:** "Neden oldu?" zaten açıklıyor, ikinci bir ses yanlış bilgi riskini artırırdı.

## Yapay zekâ beyanı

Kod, metinler ve testler Claude ile birlikte üretildi. Tutor eval etiketleri elle verilir, araç etiket önermez.
