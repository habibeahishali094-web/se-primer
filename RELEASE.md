# Sürüm notu: v2.0

## Ne değişti?

- Kitap 2. ve 3. karara girerken modele sorar. Riskli seçim olasılığı 0,50 ya da üstündeyse araya girer ve süre baskısını kaldırır.
- Model oyuncunun tarayıcısında çalışır.
- Veri toplama modu eklendi (`?veri=1`).
- v1'in sekiz yolu, saatleri ve sonları aynı kaldı. Geçen haftanın 15 testi değiştirilmeden geçiyor.

## Hangi model yayında?

| | |
|---|---|
| Hugging Face reposu | https://huggingface.co/habibe19/se-primer-riskli-karar |
| Sabitlenen commit | `81e0b47b96db614a8b4587c19e90284024e4429e` |
| Model adresi | https://huggingface.co/habibe19/se-primer-riskli-karar/resolve/81e0b47b96db614a8b4587c19e90284024e4429e/model.onnx |
| Dosya özeti (sha256) | `model/config.json` içindeki `model_sha256` |
| Uygulamadaki yeri | `src/model-surum.ts` |

Uygulama modeli `main` dalından değil, tek bir commit'ten indirir. `main` sonradan değişse bile oyuncunun gördüğü model değişmez.

## Geri alma

1. `src/model-surum.ts` içindeki `commit` değerini bir önceki sürümünkiyle değiştir. v2.0'dan önce model olmadığı için bu sürümde bunun yerine `acik: false` yazılır ve oyun v1 gibi çalışır.
2. `main` dalına gönder. GitHub Actions siteyi yeniden yayınlar.
3. `python tests/parite.py --yayin` ile yayındaki modelin beklenen model olduğunu doğrula.

Hugging Face'teki dosyayı silmeye ya da üstüne yazmaya gerek yoktur.

**Ne zaman geri alınır?** Parite testi kalırsa, sayfada model hatası görülürse ya da kitap kararların yarısından çoğunda araya girmeye başlarsa.

## Yeni sürümü güvenle açma planı

Aşağıdaki adımlar v2.1 için plandır, v2.0'da uygulanmadı. Oyunun sunucusu olmadığı için ölçümler, oyuncunun kendi gönderdiği kayıtlardan gelir.

| Adım | Bu oyunda nasıl işler? | Sonraki adıma geçme koşulu |
|---|---|---|
| Gölge | Yeni model de çalışır, kararı yalnızca kayda yazılır. Oyuncu eski modelin davranışını görür. | En az 50 kararda yeni modelin AUC'si eskisinden düşük değil |
| Kanarya (%5) | Oturum başında 0-99 arası rastgele sayı üretilir, 5'ten küçükse yeni model kullanılır. | Model hatası yok, araya girme oranı gölgedekiyle uyumlu |
| Aşamalı geçiş | Aynı sayı ile sınır %25, %50 ve %100'e çıkarılır. | Her basamakta aynı kontroller |

Sınıf ölçeğinde %5 birkaç oyuncu demektir ve istatistik vermez. Bu yüzden kanarya burada başarıyı değil, bozulmayı yakalamak içindir. Başarı kararı gölge adımında verilir.

## Model nerede çalışmalı?

| Soru | Tarayıcı (seçilen) | Mobil uygulamaya gömülü | Kendi sunucumuz |
|---|---|---|---|
| İnternet şart mı, gecikme nasıl? | İlk açılışta yaklaşık 4 MB sıkıştırılmış çalıştırıcı iner. Sonra tahmin cihazda yapılır. | İnternet gerekmez, indirme uygulamayla gelir | Her tahminde ağ gecikmesi, bağlantı yoksa tahmin yok |
| Veri cihazdan çıkar mı? | Hayır | Hayır | Evet, davranış verisi sunucuya gider |
| Model gizli kalır mı? | Hayır, dosyayı herkes indirebilir | Hayır, uygulama paketinden çıkarılabilir | Dosya gizli kalır, ama çok sayıda istekle davranışı kopyalanabilir |

**Karar: tarayıcı.** Davranış verisinin cihazdan çıkmaması bizim için en önemli koşul. Oyuncu bir şey kurmadan linkten oynayabiliyor.

**Neden vazgeçtik?**
- *Modelin gizliliğinden.* Altı katsayılı bir eğitim modeli, saklanacak bir sırrı yok.
- *İlk açılış hızından.* Çalıştırıcı modelden çok daha büyük (model 1 KB'tan küçük). Bunu, oyuncu giriş sorularını cevaplarken indirerek gizliyoruz. Yetişmezse oyun modelsiz sürüyor.

Model hasta verisi gibi gizli bir veriyle eğitilseydi ya da ticari değer taşısaydı karar sunucu olurdu.

## Kaynaklar

- Ders sunumu: Modelden Ürüne (30 Ekim 2026) ve başlangıç reposu [huggingface-hello-web](https://github.com/seyyah/huggingface-hello-web): ONNX'e çevirme, sözleşme dosyası ve Pages yayını fikri
- Mitchell vd. (2019), *Model Cards for Model Reporting*: model kartının başlıkları
- [Hugging Face Hub belgeleri](https://huggingface.co/docs/hub): commit'e sabit `resolve` adresi
- [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/)
