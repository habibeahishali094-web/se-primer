---
license: mit
language: tr
library_name: onnx
pipeline_tag: tabular-classification
tags: [onnx, scikit-learn, logistic-regression, education]
---

# SE Primer: riskli karar tahmini (v2.0)

## Amaç

[SE Primer](https://github.com/habibeahishali094-web/se-primer) oyununda, oyuncu bir karar sahnesine girerken riskli seçeneğe gitme olasılığını tahmin eder. Olasılık 0,50 ya da üstündeyse kitap iki seçeneğe eşit uzak bir soru sorar. Seçeneği engellemez.

Model: standartlaştırma + lojistik regresyon, tohum 42. Tarayıcıda `onnxruntime-web` ile çalışır.

## Girdi ve çıktı

Girdi `input`: float32 `[n, 6]`, sıra aşağıdaki gibi. Çıktı `probabilities`: `[n, 2]`, ikinci sütun riskli olasılığı.

| Özellik | Anlamı | Aralık | Katsayı (standart) |
|---|---|---|---|
| `seviye` | Seviye (0 yeni, 1 birkaç kez, 2 deneyimli) | 0-2 | 0,15 |
| `karar_no` | Kaçıncı karar (2 ya da 3) | 2-3 | -0,28 |
| `onceki_karar_sn` | Önceki kararı kaç saniyede verdi | 0-120 | -0,43 |
| `onceki_okuma_sn` | Önceki açıklamada kaç saniye kaldı | 0-120 | -0,52 |
| `onceki_yardim` | Önceki kararda kaç kez yardım aldı | 0-5 | -0,07 |
| `onceki_riskli` | Şimdiye kadar kaç riskli seçim yaptı | 0-2 | 0,45 |

## Veri

15 gerçek ve 1200 sentetik oturum. Her oturumda 3 karar var, model 2. ve 3. kararı kullanır. Sentetik üretici ve tohumu: repodaki `veri.py`. Kişi bilgisi toplanmadı.

## Metrikler

Ayrılmış test kümesi, oturuma göre bölündü, n = 608 karar.

| Metrik | Değer |
|---|---|
| ROC AUC (kabul eşiği 0,70) | 0,76 |
| Doğruluk | 0,71 |
| Hep çoğunluğu söyleyen taban | 0,56 |
| Duyarlılık | 0,65 |
| Kesinlik | 0,67 |

**Gerçek oyuncu sınavı:** yalnız sentetikle eğitilen model, hiç görmediği gerçek kararlarda (n = 30) AUC 0,52, doğruluk 0,50, hep çoğunluğu söyleyen taban 0,57. Örnek çok az, bu sayılardan genelleme yapılamaz.

## Sınırlar

- Veri tek senaryodan geliyor. Başka bir hikâyede geçerli olduğu gösterilmedi.
- Aynı kişi oyunu birkaç kez oynadıysa sonraki oyunlarda sonucu bilerek seçmiş olabilir. `oyun_no` bunun için kayıtlı, model onu kullanmaz.
- 15 gerçek oturumun 5'i oyunun geliştiricisine ait. O kişi sonuçları önceden biliyordu.
- Bölme oturuma göredir, kişiye göre değil. Aynı kişinin farklı oyunları iki kümeye düşebilir.
- Hızlı okuyan ya da ekrandan uzaklaşan oyuncuyu yanlış yorumlayabilir.

## Kullanılmaması gereken durumlar

- Not verme, işe alma ya da bir kişinin yeteneğini değerlendirme
- Gerçek bir kriz ya da hastane sisteminde karar desteği
- Kişileri profillemek ya da oturumlar arasında tanımak
