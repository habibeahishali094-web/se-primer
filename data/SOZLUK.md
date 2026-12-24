# Veri sözlüğü: oturumlar.csv

Her satır bir karardır. Bir oturum (baştan sona bir oyun) 3 satırdır.

| Sütun | Ne demek | Birim ve aralık |
|---|---|---|
| `oturum` | Rastgele üretilen oturum kimliği. Kişiye ya da cihaza bağlanmaz. | Gerçekte 8 onaltılık karakter, sentetikte `s0000` |
| `kaynak` | Satır nereden geldi | `gercek` ya da `sentetik` |
| `oyun_no` | Aynı cihazda kaçıncı oyun. Sonraki oyunlarda oyuncu sonucu bilir. | 1 ve üstü |
| `karar_no` | Oyundaki kaçıncı karar: 1 mimari, 2 test, 3 KVKK | 1-3 |
| `seviye` | Oyuncunun girişte söylediği deneyim | 0 yeni, 1 birkaç kez, 2 deneyimli |
| `onceki_karar_sn` | Bir önceki karar sahnesi açıldıktan sonra seçim yapana kadar geçen süre | Saniye, 0-120 |
| `onceki_okuma_sn` | Bir önceki "Ne oldu, neden oldu?" sayfasında kalma süresi | Saniye, 0-120 |
| `onceki_yardim` | Bir önceki kararda kendi isteğiyle aldığı yardım: ipucu açma + kitaba soru | Adet, 0-5 |
| `onceki_riskli` | Bu karardan önceki riskli seçim sayısı | Adet, 0-2 |
| `karar_sn` | Bu kararın süresi. **Model kullanmaz**, çünkü tahmin anında henüz bilinmez. | Saniye, 0-120 |
| `riskli` | **Etiket.** Oyuncu riskli seçeneği mi seçti? Yama, testsiz yayın ya da maskesiz log. | 0 hayır, 1 evet |

- Gerçek kayıtlar `data/gercek/` içinde kişi başına bir dosyadır. Dosya adları yalnızca sıra numarasıdır. `kisi-1` oyunun geliştiricisidir, sonuçları önceden biliyordu.
- Birinci kararda `onceki_*` sütunları 0'dır. Model bu satırlarda eğitilmez ve çalışmaz.
- 120 saniyeyi aşan süreler 120 yazılır. Oyuncu büyük ihtimalle ekrandan uzaklaşmıştır.
- Ad, e-posta, konum, cihaz bilgisi, tarih, saat ve kitaba yazılan mesajlar kaydedilmez.
