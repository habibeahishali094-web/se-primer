"""Modeli eğitir, ölçer ve eşiği geçerse model/ klasörüne paketler.

    python train.py

Eşiğin altında kalırsa 1 koduyla durur ve model/ klasörüne dokunmaz. Eşik spec.md'de eğitimden önce yazıldı.
"""
import argparse
import hashlib
import json
import platform
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
import pandas as pd
import sklearn
from skl2onnx import to_onnx
from skl2onnx.common.data_types import FloatTensorType
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

KOK = Path(__file__).parent
SURUM = "v2.0"
TOHUM = 42
AUC_ESIGI = 0.70       # kabul eşiği (spec.md)
KARAR_ESIGI = 0.50     # kitabın araya girdiği olasılık (spec.md)
ONNX_TOLERANSI = 1e-4

# Sözleşme: ad, sıra, etiket, sınırlar, örnek değer
OZELLIKLER = [
    ("seviye", "Seviye (0 yeni, 1 birkaç kez, 2 deneyimli)", 0, 2, 1),
    ("karar_no", "Kaçıncı karar (2 ya da 3)", 2, 3, 2),
    ("onceki_karar_sn", "Önceki kararı kaç saniyede verdi", 0, 120, 8),
    ("onceki_okuma_sn", "Önceki açıklamada kaç saniye kaldı", 0, 120, 10),
    ("onceki_yardim", "Önceki kararda kaç kez yardım aldı", 0, 5, 0),
    ("onceki_riskli", "Şimdiye kadar kaç riskli seçim yaptı", 0, 2, 1),
]
ADLAR = [o[0] for o in OZELLIKLER]

# Parite testinin 5 referans girdisi: uçlar ve ortası
REFERANS = [
    [2, 2, 1.5, 0.8, 0, 1],
    [0, 2, 25, 30, 2, 0],
    [1, 3, 8, 10, 0, 1],
    [2, 3, 0, 0, 0, 2],
    [1, 2, 120, 120, 5, 0],
]


def onnx_olasilik(baytlar, x):
    oturum = ort.InferenceSession(baytlar, providers=["CPUExecutionProvider"])
    return oturum.run(["probabilities"], {"input": np.asarray(x, dtype=np.float32)})[0][:, 1]


def olc(y, p):
    t = p >= KARAR_ESIGI
    return {
        "auc": round(float(roc_auc_score(y, p)), 4) if len(set(y)) == 2 else None,
        "dogruluk": round(float(accuracy_score(y, t)), 4),
        "duyarlilik": round(float(recall_score(y, t, zero_division=0)), 4),
        "kesinlik": round(float(precision_score(y, t, zero_division=0)), 4),
        "taban_dogruluk": round(float(max(y.mean(), 1 - y.mean())), 4),
        "satir": int(len(y)),
    }


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--veri", type=Path, default=KOK / "data" / "oturumlar.csv")
    a.add_argument("--cikti", type=Path, default=KOK / "model")
    a.add_argument("--parite", type=Path, default=KOK / "tests" / "parite.json")
    arg = a.parse_args()

    tum = pd.read_csv(arg.veri)
    # Birinci kararda gözlenmiş davranış yok, model orada çalışmaz.
    veri = tum[tum.karar_no >= 2].reset_index(drop=True)
    x, y = veri[ADLAR].to_numpy(dtype=np.float32), veri.riskli.to_numpy()

    egitim, test = next(GroupShuffleSplit(1, test_size=0.25, random_state=TOHUM).split(x, y, veri.oturum))
    model = make_pipeline(StandardScaler(), LogisticRegression(random_state=TOHUM))
    model.fit(x[egitim], y[egitim])
    p = model.predict_proba(x[test])[:, 1]
    metrik = olc(y[test], p)

    # Asıl sınav: yalnız sentetikle eğitilmiş model, hiç görmediği gerçek oturumların hepsinde ne yapıyor?
    g = veri.kaynak.to_numpy() == "gercek"
    gercek = {"satir": 0}
    if g.any():
        aktarim = make_pipeline(StandardScaler(), LogisticRegression(random_state=TOHUM)).fit(x[~g], y[~g])
        gercek = olc(y[g], aktarim.predict_proba(x[g])[:, 1])
    oturum = tum.drop_duplicates("oturum").kaynak.value_counts()
    sayi = {k: int(oturum.get(k, 0)) for k in ("gercek", "sentetik")}

    print(f"Oturum: {sayi['gercek']} gerçek, {sayi['sentetik']} sentetik")
    print(f"Test AUC {metrik['auc']} (eşik {AUC_ESIGI}), n = {metrik['satir']} karar")
    print(f"Sentetikle eğitilip gerçek oturumlarda sınanan: {gercek}")
    if metrik["auc"] is None or metrik["auc"] < AUC_ESIGI:
        print("DURDU: model kabul eşiğinin altında. model/ klasörü değişmedi.", file=sys.stderr)
        sys.exit(1)

    onx = to_onnx(model, initial_types=[("input", FloatTensorType([None, len(ADLAR)]))],
                  options={id(model): {"zipmap": False}}, target_opset=17).SerializeToString()
    fark = float(np.abs(onnx_olasilik(onx, x) - model.predict_proba(x)[:, 1]).max())
    print(f"ONNX ile sklearn arasındaki en büyük fark: {fark:.2e}")
    if fark > ONNX_TOLERANSI:
        print("DURDU: ONNX çıktısı sklearn ile uyuşmuyor. model/ klasörü değişmedi.", file=sys.stderr)
        sys.exit(1)

    lr = model[-1]
    config = {
        "title": "SE Primer: riskli karar tahmini",
        "version": SURUM,
        "description": "Oyuncunun önündeki kararda riskli seçeneğe gitme olasılığı",
        "target": "riskli",
        "input": {"name": "input", "dtype": "float32", "shape": [None, len(ADLAR)]},
        "output": {"name": "probabilities", "dtype": "float32", "shape": [None, 2]},
        "features": [dict(name=n, label=e, min=mn, max=mx, example=o) for n, e, mn, mx, o in OZELLIKLER],
        "classes": [int(c) for c in lr.classes_],
        "class_labels": {"0": "güvenli", "1": "riskli"},
        "threshold": KARAR_ESIGI,
        "acceptance": {"metric": "roc_auc", "min": AUC_ESIGI},
        "metrics": {"test": metrik, "test_gercek": gercek},
        "sessions": sayi,
        "coefficients_standardized": {n: round(float(k), 4) for n, k in zip(ADLAR, lr.coef_[0])},
        "seed": TOHUM,
        "sklearn_version": sklearn.__version__,
        "python_version": ".".join(platform.python_version_tuple()[:2]),
        "data_sha256": hashlib.sha256(arg.veri.read_bytes().replace(b"\r\n", b"\n")).hexdigest(),
        "model_sha256": hashlib.sha256(onx).hexdigest(),
    }
    arg.cikti.mkdir(parents=True, exist_ok=True)
    (arg.cikti / "model.onnx").write_bytes(onx)
    yaz(arg.cikti / "config.json", json.dumps(config, ensure_ascii=False, indent=2) + "\n")
    yaz(arg.cikti / "README.md", kart(config))
    kayit = [{"girdi": r, "p": float(q)} for r, q in zip(REFERANS, onnx_olasilik(onx, REFERANS))]
    yaz(arg.parite, json.dumps({"tolerans": ONNX_TOLERANSI, "ozellikler": ADLAR, "referans": kayit}, ensure_ascii=False, indent=2) + "\n")
    print(f"Paketlendi: {arg.cikti}/model.onnx, config.json, README.md ve {arg.parite.name}")


def yaz(yol, metin):
    yol.write_text(metin, encoding="utf-8", newline="\n")


def kart(c):
    m, g, s = c["metrics"]["test"], c["metrics"]["test_gercek"], c["sessions"]
    tr = lambda v: "ölçülemedi" if v is None else f"{v:.2f}".replace(".", ",")
    if not s["gercek"]:
        gercek = "Eğitimde **hiç gerçek oturum yok**. Yukarıdaki sayılar yalnızca sentetik üreticinin varsayımını ne kadar öğrendiğini gösterir."
    else:
        gercek = (f"**Gerçek oyuncu sınavı:** yalnız sentetikle eğitilen model, hiç görmediği gerçek kararlarda (n = {g['satir']}) AUC {tr(g.get('auc'))}, doğruluk {tr(g['dogruluk'])}, "
                  f"hep çoğunluğu söyleyen taban {tr(g['taban_dogruluk'])}. Örnek çok az, bu sayılardan genelleme yapılamaz.")
    satirlar = "\n".join(f"| `{f['name']}` | {f['label']} | {f['min']}-{f['max']} | {tr(c['coefficients_standardized'][f['name']])} |" for f in c["features"])
    return f"""---
license: mit
language: tr
library_name: onnx
pipeline_tag: tabular-classification
tags: [onnx, scikit-learn, logistic-regression, education]
---

# SE Primer: riskli karar tahmini ({c['version']})

## Amaç

[SE Primer](https://github.com/habibeahishali094-web/se-primer) oyununda, oyuncu bir karar sahnesine girerken riskli seçeneğe gitme olasılığını tahmin eder. Olasılık {tr(c['threshold'])} ya da üstündeyse kitap iki seçeneğe eşit uzak bir soru sorar. Seçeneği engellemez.

Model: standartlaştırma + lojistik regresyon, tohum {c['seed']}. Tarayıcıda `onnxruntime-web` ile çalışır.

## Girdi ve çıktı

Girdi `input`: float32 `[n, {len(c['features'])}]`, sıra aşağıdaki gibi. Çıktı `probabilities`: `[n, 2]`, ikinci sütun riskli olasılığı.

| Özellik | Anlamı | Aralık | Katsayı (standart) |
|---|---|---|---|
{satirlar}

## Veri

{s['gercek']} gerçek ve {s['sentetik']} sentetik oturum. Her oturumda 3 karar var, model 2. ve 3. kararı kullanır. Sentetik üretici ve tohumu: repodaki `veri.py`. Kişi bilgisi toplanmadı.

## Metrikler

Ayrılmış test kümesi, oturuma göre bölündü, n = {m['satir']} karar.

| Metrik | Değer |
|---|---|
| ROC AUC (kabul eşiği {tr(c['acceptance']['min'])}) | {tr(m['auc'])} |
| Doğruluk | {tr(m['dogruluk'])} |
| Hep çoğunluğu söyleyen taban | {tr(m['taban_dogruluk'])} |
| Duyarlılık | {tr(m['duyarlilik'])} |
| Kesinlik | {tr(m['kesinlik'])} |

{gercek}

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
"""


if __name__ == "__main__":
    main()
