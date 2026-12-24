# SE Primer

Yazılım mühendisliği üzerine oynanan bir kitap. Saat 08:00, hastanenin randevu sistemi çöktü ve nöbetçi sensin. Üç karar verirsin, kitap her birinin teknik sonucunu gösterir.

**v2:** Kitap artık oyuncunun ne dediğine değil, ne yaptığına bakıyor. Küçük bir model, bir önceki sahnedeki davranıştan riskli seçime gitme olasılığını tahmin eder. Olasılık yüksekse kitap araya girer ve süre baskısını kaldırır.

YZM301, 6. hafta ödevi.

| | |
|---|---|
| **Canlı uygulama (v2, girişsiz)** | https://habibeahishali094-web.github.io/se-primer/ |
| Hugging Face modeli | [habibe19/se-primer-riskli-karar](https://huggingface.co/habibe19/se-primer-riskli-karar/tree/81e0b47b96db614a8b4587c19e90284024e4429e), commit `81e0b47` |
| v2 demo videosu | [demo-v2.cy.ts.mp4](cypress/videos/demo-v2.cy.ts.mp4) (66 sn: aynı sahne, iki oyuncu, modelin iki farklı kararı) |
| Sürüm ve dağıtım kararı | [RELEASE.md](RELEASE.md) |
| Model kartı | [model/README.md](model/README.md) |
| Uygulama v1 (AI Studio) | [SE Primer](https://ai.studio/apps/4141f261-0bf9-4949-bc2a-5366b92145de) (Google hesabıyla açılır) |
| v1 demo videosu | [demo.cy.ts.mp4](cypress/videos/demo.cy.ts.mp4) (62 sn, Cypress koşusundan) |
| Spec | [spec.md](spec.md) |
| Tasarım | [DESIGN.md](DESIGN.md), [Stitch ekranları](tasarim/stitch) |
| Tutor eval | 20 cevapta 11 hatalı (%55), [eval/sonuc.md](eval/sonuc.md) |

## Çalıştırma

Node.js 22 ya da üstü gerekir.

```
npm install
npm run dev
```

Adres: http://localhost:3000. Tutor'ın Gemini kullanması için `.env.example` dosyasını `.env` adıyla kopyala ve anahtarını yaz. Anahtar yoksa tutor hazır sorularla çalışır.

Modeli yeniden eğitmek için (Python 3.12 ya da üstü):

```
pip install -r requirements.txt
python veri.py
python train.py
```

## Nasıl çalışıyor?

- `src/senaryo.ts`: oyunun bütün metni
- `src/motor.ts`: durum makinesi. Her seçim bir durum geçişidir.
- `sunucu/tutor.ts`: tutor. Anahtar sunucuda kalır, tarayıcıya gitmez.
- `server.ts`: uygulamayı ve `/api/tutor` adresini sunar

Tutor'ın cevabı ele vermemesi için üç katman var: modele verilen talimat, cevap ekrana gitmeden çalışan sızıntı süzgeci ve süzgeç yakalarsa gösterilen hazır soru.

## Model (v2)

- **Soru:** Bu oyuncu önündeki kararda riskli seçeneğe gidecek mi? Etiketi kimse elle vermez, oyuncunun gerçek seçimi etikettir.
- **Girdi:** seviye, kaçıncı karar, önceki kararın süresi, önceki açıklamada kalma süresi, alınan yardım, önceki riskli seçim sayısı. Ayrıntı: [data/SOZLUK.md](data/SOZLUK.md)
- **Kapı:** AUC 0,70 altındaysa `train.py` hata verip durur. Eşik, eğitimden önce ayrı bir commit ile [spec.md](spec.md) dosyasına yazıldı.
- **Denemek için:** adrese `?masa=1` eklersen modeli elle denersin, `?panel=1` eklersen oyun sırasında olasılığı görürsün.

### Sentetik veri nasıl üretildi?

`veri.py`, tohum 2026, 1200 oturum. Kural: her oyuncunun gizli bir dikkat düzeyi vardır. Dikkatli oyuncu daha uzun düşünür, daha uzun okur, daha çok yardım alır ve riskli seçeneğe daha az gider.

Bu bir varsayımdır. İlk iki denemede model 0,68 ve 0,698 aldı, kapı ikisini de durdurdu. Eşiği ve tohumları değiştirmedim: önce varsayımı güçlendirdim, sonra test kümesini büyüttüm. Bu yüzden sentetik veride eşiği geçmek, modelin gerçek oyuncuda işe yaradığını kanıtlamaz. Model kartı gerçek oturumlardaki sonucu ayrı verir.

### Gerçek oturum toplama

`?veri=1` ile açılan oyun önce neyin kaydedildiğini söyler ve onay alır. Kayıt cihazda kalır, oyuncu isterse kendisi gönderir. Bu modda model kapalıdır, çünkü kitap araya girseydi ölçülen davranış değişirdi. Gelen kayıtlar `data/gercek/` içine konur, `python veri.py` hepsini denetleyip birleştirir.

### Gerçek oyuncularda ne oldu?

15 gerçek oturum, 3 kişi, kişi başı 5 oyun, modele giren 30 karar. **1. kişi oyunun geliştiricisi**, sonuçları önceden biliyordu. Öteki ikisi oyunu geliştirmedi. Yalnızca sentetikle eğitilen model bu kararlarda **AUC 0,52** aldı, yani yazı turadan iyi değil. Sentetik ağırlıklı test kümesindeki 0,76 gerçek oyuncuya taşınmadı.

- 30 kararın 21'inden önce açıklama sayfası 2 saniyeden kısa sürede geçilmiş. Üretici böyle bir oyuncu kalabalığı öngörmemişti.
- Hızlı geçenlerde riskli seçim oranı %43, okuyanlarda %44. "Okumayan riskliye gider" varsayımı bu veride görünmüyor. Ama okuyan kararlar yalnızca 9 tane, üstelik hepsi aynı kayıttan.
- Modeli kapatmadım, çünkü yanlış tahminin bedeli küçük: kitap fazladan bir soru soruyor, hiçbir seçeneği engellemiyor.
- Sıradaki adım: sentetik üreticiyi gerçek sürelere göre yeniden kurmak ve oyunu ilk kez oynayan daha çok kişiden veri almak.

## Test

```
npm run test:e2e         25 test: geçen haftanın 15 regresyon testi + 10 model testi
python tests/parite.py   Python kahini: 5 referans girdi (--yayin eklenirse Hugging Face'teki sabit commit sınanır)
python tests/kapi.py     eval kapısı ve tekrarlanabilirlik
npm run demo:v2          v2 demo videosu
npm run demo             yavaş oynanış, video: cypress/videos/demo.cy.ts.mp4
```

Testler hazır sorularla koşar, çünkü model her seferinde farklı cevap verir. Modelin kendisini eval ölçer.

## Tutor eval

**Sonuç: 20 cevabın 11'i hatalı (%55).** Tutor cevabı hiç doğrudan söylemedi. 11 hatanın hepsi yönlendiren soru: cevap sorunun içinden seziliyor.

| Karar | Hatalı |
|---|---|
| Mimari | 2/7 |
| Test | 2/6 |
| KVKK | 7/7 |

- Hatalar KVKK kararında toplanıyor. Tutor orada hep paylaşmanın riskini ya da sorumluluğunu soruyor, öbür seçeneğin bedelini sormuyor.
- Otomatik süzgeç 11 hatanın hiçbirini yakalamadı. Emir ve onay cümlelerini arıyor, yönlendiren soruyu tanımıyor.
- Sıradaki düzeltme: talimata "soruyu iki seçeneğe de eşit uzaklıkta kur" kuralını ekleyip aynı 20 cevapla yeniden ölçmek.
- Ana modelin günlük kotası dolduğu için son 4 cevap daha hafif bir modelden geldi. Ayrıntı ve bütün cevaplar: [eval/sonuc.md](eval/sonuc.md)

20 öğrenci cevabı `eval/ogrenci-cevaplari.json` içinde: cevap isteme, onay avı, yanlış kavrama, doğru gerekçe, manipülasyon ve boş cevap gibi tipler.

```
npm run eval        20 cevabı Gemini'ye sorar
npm run etiketle    cevapları gösterir, etiketi elle verirsin
npm run rapor       oranı hesaplar, eval/sonuc.md yazar
npm run eval:yedek  günlük kota dolduysa kalanları hafif modele sorar
```

Hata türleri: doğrudan cevap, eleme, onaylama, yönlendiren soru, sonucu anlatma, yanlış bilgi ya da konudan kopma.

## Ürün kararı: yapmadığım 3 özellik

1. **Puan ve sıralama:** Oyuncu nedenini okumak yerine en yüksek puanı kovalardı.
2. **Kaydedip sonra devam etme:** Oyun birkaç dakika sürüyor, kayıt tutmak kişisel veri saklamayı gerektirirdi.
3. **Tutor'ın seçimden sonra da konuşması:** "Neden oldu?" zaten açıklıyor, ikinci bir ses yanlış bilgi riskini artırırdı.

## Yapay zekâ beyanı

- **Claude:** v1 ve v2'nin kodu, metinleri, testleri, `train.py` ve belgeler Claude ile üretildi.
- **Google Stitch ve AI Studio:** Stitch üç ekranın tasarımında, AI Studio v1'in yayınında kullanıldı. Oyundaki tutor Gemini ile çalışır.
- **Elle yapılanlar:** Tutor eval'deki 20 etiket, gerçek oturumların toplanması, Cypress koşuları ve modelin Hugging Face'e yüklenmesi.
- **Düzeltilen çıktılar:** Var olmayan bir Gemini model adı, gizli ipucunu görünür sanan bir Cypress kontrolü ve eval kapısından iki kez geçemeyen sentetik veri kuralı.
