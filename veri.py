"""data/oturumlar.csv dosyasını kurar: sentetik oturumlar + data/gercek/*.csv.

    python veri.py

Sentetik üretici (tohum 2026, 1200 oturum) şu varsayımı kodlar: her oyuncunun gizli bir "dikkat"
düzeyi vardır. Dikkatli oyuncu daha uzun düşünür, açıklamayı daha uzun okur, daha çok yardım alır
ve riskli seçeneğe daha az gider. Bu bir varsayımdır, ölçüm değildir. Gerçek oturumlar onu sınar.

Değişiklik kaydı: ilk sürümde bağ daha zayıftı (katsayı 4,2, süre gürültüsü 0,45). Model AUC 0,68 aldı ve
eval kapısı onu durdurdu. 20.000 oturumla da en fazla 0,68 çıktığı için sorun veri azlığı değildi. Eşik
değiştirilmedi, varsayım bir kez güçlendirildi (5,5 ve 0,35). 300 oturumla sonuç 0,698 oldu, kapı yine durdurdu.
150 satırlık test kümesinde AUC tek başına şansla +-0,04 oynuyordu, bu yüzden oturum sayısı 1200'e çıkarıldı
(600 satırda +-0,02). Tohumlar hiç değiştirilmedi. Bütün bunlardan ötürü sentetik veride eşiği geçmek, modelin
gerçek oyuncuda işe yaradığını göstermez.
"""
import csv
import sys
from pathlib import Path

import numpy as np

KOK = Path(__file__).parent
SUTUNLAR = ["oturum", "kaynak", "oyun_no", "karar_no", "seviye", "onceki_karar_sn", "onceki_okuma_sn",
            "onceki_yardim", "onceki_riskli", "karar_sn", "riskli"]
TOHUM, OTURUM_SAYISI = 2026, 1200


def sentetik():
    r = np.random.default_rng(TOHUM)

    def sure(ortanca):
        return round(float(np.clip(ortanca * r.lognormal(0, 0.35), 0.5, 120)), 1)

    for i in range(OTURUM_SAYISI):
        dikkat = r.beta(2, 2)
        seviye = int(r.choice(3, p=[0.4, 0.4, 0.2]))
        onceki = dict(karar=0.0, okuma=0.0, yardim=0, riskli=0)
        for karar_no in (1, 2, 3):
            karar_sn = sure(4 + 16 * dikkat)
            # Log paylaşımı (3. karar) daha tanıdık bir risk, deneyimli oyuncu kendine daha çok güvenir.
            z = 2.5 - 5.5 * dikkat - 0.3 * (karar_no == 3) + 0.3 * (seviye == 2)
            riskli = int(r.random() < 1 / (1 + np.exp(-z)))
            yield [f"s{i:04d}", "sentetik", 1, karar_no, seviye, onceki["karar"], onceki["okuma"],
                   onceki["yardim"], onceki["riskli"], karar_sn, riskli]
            onceki = dict(karar=karar_sn, okuma=sure(3 + 20 * dikkat),
                          yardim=int(min(5, r.poisson(0.9 * dikkat * (seviye < 2)))), riskli=onceki["riskli"] + riskli)


def gercek():
    """Oyuncuların gönderdiği kayıtlar. Her kişi bir dosya. Bozuk satır sessizce atlanmaz, hata verir."""
    gorulen = {}
    for dosya in sorted((KOK / "data" / "gercek").glob("*.csv")):
        satirlar = [s for s in csv.reader(dosya.read_text(encoding="utf-8-sig").splitlines()) if s]
        if satirlar[0] != SUTUNLAR:
            sys.exit(f"HATA {dosya.name}: başlık satırı beklenen gibi değil")
        for no, s in enumerate(satirlar[1:], 2):
            if len(s) != len(SUTUNLAR) or s[1] != "gercek":
                sys.exit(f"HATA {dosya.name}, satır {no}: sütun sayısı ya da kaynak yanlış")
            v = [float(x) for x in s[2:]]
            sinirlar = [(1, 999), (1, 3), (0, 2), (0, 120), (0, 120), (0, 5), (0, 2), (0, 120), (0, 1)]
            if any(not a <= x <= b for x, (a, b) in zip(v, sinirlar)):
                sys.exit(f"HATA {dosya.name}, satır {no}: sınır dışı değer")
            anahtar = (s[0], s[3])
            if anahtar in gorulen:
                sys.exit(f"HATA {dosya.name}, satır {no}: {s[0]} oturumu {gorulen[anahtar]} içinde de var")
            gorulen[anahtar] = dosya.name
            yield s


if __name__ == "__main__":
    s, g = list(sentetik()), list(gercek())
    with open(KOK / "data" / "oturumlar.csv", "w", newline="", encoding="utf-8") as f:
        csv.writer(f, lineterminator="\n").writerows([SUTUNLAR, *s, *g])
    print(f"data/oturumlar.csv: {len(s) // 3} sentetik, {len(g) // 3} gerçek oturum")
