---
name: SE Primer
colors:
  gece: "#0b1734"
  gece-2: "#16264f"
  kagit: "#fff1d6"
  kagit-2: "#f7e2b8"
  murekkep: "#17213f"
  murekkep-2: "#4b5270"
  fener: "#f39a3a"
  fener-koyu: "#8f4a06"
  ipucu: "#ffe3ae"
  secenek: "#fffaf0"
  cizgi: "#d9c08d"
  iyi: "#7fd6b0"
  kotu: "#ff7a66"
typography:
  kitap: { fontFamily: Literata, use: "başlık, hikâye, saat" }
  arayuz: { fontFamily: Instrument Sans, use: "düğme, seçenek, not" }
  kapak: { fontSize: 52px, fontWeight: 700, lineHeight: 1 }
  saat: { fontSize: 40px, fontWeight: 600, lineHeight: 1 }
  baslik: { fontSize: 26px, fontWeight: 650, lineHeight: 1.2 }
  metin: { fontSize: 17px, fontWeight: 400, lineHeight: 1.55 }
  not: { fontSize: 15px, fontWeight: 400, lineHeight: 1.4 }
rounded: { secenek: 12px, ipucu: 10px, sayfa: "4px 20px 0 0" }
spacing: { kenar: 20px, blok: 14px, secenek: 12px }
---

# SE Primer tasarım kuralları

## Fikir

Gece vakti açılmış bir kitap. Lacivert üst bölüm hastanedir: saat, bekleyen hasta, yürünen yol. Aydınlık alt bölüm kitabın sayfasıdır: hikâye ve kararlar. Oyuncu bir bakışta hangisinin durum, hangisinin karar olduğunu ayırır.

## Renk

- Lacivert yalnızca hastane ve ana düğmedir. Kâğıt rengi yalnızca okunan yüzeydir.
- Turuncu fenerin ışığıdır: şu anki kararı, kapaktaki düğmeyi ve kalan süreyi gösterir.
- Yeşil ve kırmızı yalnızca sonda, saatte ve yolun ucunda çıkar. Karar anında kullanılırsa cevabı ele verir.

## Yazı

- Hikâye, başlık ve saat Literata ile yazılır.
- Basılan her şey Instrument Sans ile yazılır.
- Metin 17 px altına, notlar 14 px altına inmez.

## Yol

Üç düğümlü yol her ekranda üstte durur. Karar verildikçe yukarı ya da aşağı bükülür. Yön, seçeneğin ekrandaki yerinden gelir, iyi ya da kötü anlamı taşımaz.

## Bileşenler

- **Seçenek:** Tam genişlikte kart, kalın karar ve altında tek satır açıklama. İki kart her zaman aynı görünür, biri öne çıkmaz.
- **İpucu ve tutor cevabı:** Aynı sıcak sarı zemin. İkisi de kitabın sesidir.
- **Süre:** Azalan ince çubuk ve yazıyla saniye. Son 15 saniyede kırmızıya döner.

## Hareket

Yeni sayfa sol kenarından açılır (0,35 sn), yol çizilir (0,7 sn). Başka hareket yoktur. Cihazda hareket azaltma açıksa ikisi de kapanır.

## Erişilebilirlik

- Dokunulan her alan en az 44 px yüksekliktedir.
- Yeni sayfada odak başlığa gider, tutor cevabı ekran okuyucuya bildirilir.
- Bilgi yalnızca renkle verilmez, yanında her zaman yazı vardır.
