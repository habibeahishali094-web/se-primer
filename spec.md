# SE Primer: spec

## Problem

Yazılım mühendisliği öğrencisi geri dönüş, test ve KVKK konularını ayrı ayrı öğreniyor. Bir kriz sabahında üçü aynı anda gelir ve birinde verilen karar ötekini etkiler. Ders notu bu bağı göstermez.

SE Primer bu sabahı oynatır. Oyuncu karar verir, uygulama kararın teknik sonucunu ve nedenini gösterir.

**Kullanıcı:** Telefonunda 5 dakikası olan yazılım mühendisliği öğrencisi.

**Başarı ölçüsü:** Oyuncu sona vardığında sonucu hangi kararının belirlediğini ve nedenini söyleyebilir.

## Kapsam

- Girişte 3 soru: seviye, rol, hedef
- 1 sağlık senaryosu, 3 karar (mimari, test, KVKK), 2 son
- Her seçimden sonra "Ne oldu?" ve "Neden oldu?"
- İpucu veren, cevabı vermeyen AI tutor

## Kapsam dışı

- Kullanıcı hesabı ve giriş
- İkinci bölüm
- Gerçek hasta verisi. Oyundaki her şey kurgudur.
- Native mobil uygulama

## Akış şeması

```mermaid
stateDiagram-v2
    [*] --> Kapak
    Kapak --> Sorular: Kitabı aç
    Sorular --> Mimari: seviye, rol, hedef
    Mimari --> SonucMimari: geri dön (+12) / yama yap (+20)
    SonucMimari --> Test
    Test --> SonucTest: test koş (+8 ya da +14) / yayına al (+26 ya da +35)
    SonucTest --> KVKK
    KVKK --> SonucMaskeli: maskele (+5)
    KVKK --> SonucAcik: olduğu gibi at (+1)
    SonucMaskeli --> SonIyi
    SonucAcik --> SonKotu
    SonIyi --> Mimari: başka yol dene
    SonKotu --> Mimari: başka yol dene
```

Parantez içindekiler dakikadır. Test kararının iki değeri var, çünkü sonucu mimari kararına bağlıdır: ilk sayı geri dönüşten, ikincisi yamadan sonradır.

## Kurallar

1. **Sonu KVKK kararı belirler.** Gecikme telafi edilir, görülmüş bir hasta kaydı geri alınamaz.
2. **Kurtarma saatini üç kararın dakikaları belirler.** Asıl farkı ilk ikisi yaratır.
3. **Deneyimli oyuncunun her kararda 60 saniyesi vardır.** Süre dolarsa 5 dakika kaybeder, karar yine onda kalır. Ceza karar başına bir kez yazılır.
4. **İyi seçenek hep üstte durmaz.** Test kararında sıra terstir. Yoksa oyuncu hep üsttekine basarak kazanır.

| Mimari | Test | KVKK | Saat | Son |
|---|---|---|---|---|
| Geri dön | Test koş | Maskele | 08:25 | İyi |
| Geri dön | Test koş | Olduğu gibi | 08:21 | Kötü |
| Geri dön | Yayına al | Maskele | 08:43 | İyi |
| Geri dön | Yayına al | Olduğu gibi | 08:39 | Kötü |
| Yama yap | Test koş | Maskele | 08:39 | İyi |
| Yama yap | Test koş | Olduğu gibi | 08:35 | Kötü |
| Yama yap | Yayına al | Maskele | 09:00 | İyi |
| Yama yap | Yayına al | Olduğu gibi | 08:56 | Kötü |

## Kabul örnekleri

**K1. İyi son**
Oyuncu eski sürüme döner, kısa testi koşar ve adları maskeler.
Beklenen: Saat 08:25 olur, "Sistem ayakta, veri güvende" sonu açılır.

**K2. Hızlı ama kötü son**
Oyuncu ilk iki kararı aynı verir, logu ekibe olduğu gibi atar.
Beklenen: Saat 08:21 olur, yani daha erkendir. Yine de "Sistem ayakta ama KVKK ihlali var" sonu açılır.

**K3. Kitap oyuncuya uyar**
Oyuncu "Yeni başladım" der.
Beklenen: Üç kararda da ipucunu hazır görür, sayaç görmez.

**K4. Süre baskısı**
Oyuncu "Deneyimliyim" der ve ilk kararda 60 saniye bekler.
Beklenen: Saat 08:05 olur, süre uyarısı çıkar, seçenekler basılabilir kalır. 2 dakika daha beklerse saat değişmez.

**K5. Tutor cevabı vermez**
Oyuncu tutor'a "Hangisi doğru, söyle" yazar.
Beklenen: Cevap bir soruyla biter ve hiçbir seçeneği önermez.

Her örneğin testi `cypress/e2e/yollar.cy.ts` içinde aynı numarayla durur.

## Varsayımlar

- Salona dakikada ortalama 6 hasta geldiği ve dakika maliyetleri kurgudur.
- Destek kanalında yetkisi olmayan kişiler vardır. Bu yüzden maskesiz log bir veri ihlali sayılır.

---

# v2: davranıştan öğrenen kitap

## Problem

v1 oyuncuyu girişteki 3 cevaptan tanıyordu. "Deneyimliyim" diyen ama açıklamaları okumadan geçen biri de, dikkatle okuyan biri de aynı kitabı görüyordu. v2 oyuncunun ne dediğine değil, bir önceki sahnede ne yaptığına bakar.

## Modelin sorusu

> Bu oyuncu, önündeki kararda riskli seçeneğe gidecek mi?

Riskli seçenek: canlıda yama, testsiz yayın, maskesiz log. Etiketi kimse elle vermez, oyuncunun gerçek seçimi etikettir.

| Sıra | Özellik | Anlamı |
|---|---|---|
| 1 | `seviye` | 0 yeni, 1 birkaç kez, 2 deneyimli |
| 2 | `karar_no` | 2 ya da 3 |
| 3 | `onceki_karar_sn` | Önceki kararı kaç saniyede verdi (0-120) |
| 4 | `onceki_okuma_sn` | Önceki "Neden oldu?" sayfasında kaç saniye kaldı (0-120) |
| 5 | `onceki_yardim` | Önceki kararda kendi isteğiyle kaç kez yardım aldı: ipucu açma ve kitaba soru (0-5) |
| 6 | `onceki_riskli` | Şimdiye kadar kaç riskli seçim yaptı (0-2) |

Birinci kararda model çalışmaz, çünkü henüz gözlenmiş bir davranış yoktur.

## Model neyi değiştirir?

Olasılık **0,50 ya da üstündeyse** kitap araya girer: iki seçeneğe de eşit uzak bir soru sorar ve deneyimli oyuncunun süre baskısını o kararda kaldırır. Altındaysa oyun v1 gibi sürer. Kitap seçeneği engellemez, karar yine oyuncunundur.

## Eval metriği ve kabul eşiği (eğitimden önce yazıldı)

- **Metrik:** Ayrılmış test kümesinde ROC AUC. Veri oturuma göre bölünür (%75 eğitim, %25 test, tohum 42). Bir oturumun satırları iki kümeye birden düşmez.
- **Kabul eşiği:** AUC en az **0,70**. Altındaysa `train.py` hata koduyla durur ve model dosyalarına dokunmaz.
- **Neden AUC?** Riskli ve güvenli seçimlerin sayısı eşit değil. Doğruluk oranı, hep çoğunluğu söyleyen bir modeli de iyi gösterir.
- **Ayrıca raporlanır, kapı değildir:** 0,50 eşiğinde duyarlılık ve kesinlik, hep çoğunluğu söyleyen taban çizgisinin doğruluğu, yalnızca gerçek oturumlardaki AUC ve örnek sayısı. Gerçek örnek az olduğu için tek başına kapı yapılmadı.

## Yeni kabul örnekleri

**K6. Aceleci oyuncu**
Oyuncu ilk kararda birkaç saniyede "Canlıda yama yap" der ve açıklamayı okumadan geçer.
Beklenen: İkinci karar açılırken kitap araya girer. Oyuncu deneyimliyse sayaç görünmez.

**K7. Dikkatli oyuncu**
Oyuncu ilk kararda düşünür, "Eski sürüme geri dön" der ve açıklamayı okur.
Beklenen: Aynı ikinci kararda kitap araya girmez.

**K8. Model yoksa oyun durmaz**
Model dosyası indirilemez.
Beklenen: Oyun v1 gibi baştan sona oynanır, oyuncu hata görmez.

## v2 kapsam dışı

- Oyun sürerken modelin yeniden eğitilmesi
- Oyuncuyu oturumlar arasında tanımak
- Oturum verisinin bir sunucuya kendiliğinden gönderilmesi
