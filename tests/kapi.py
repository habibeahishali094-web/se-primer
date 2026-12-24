"""Eval kapısı ve tekrarlanabilirlik testi.

    python tests/kapi.py

1) Etiketleri karıştırılmış veride train.py 1 koduyla durmalı ve dosya bırakmamalı.
2) Gerçek veride iki koşu bayt bayt aynı modeli üretmeli.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import pandas as pd

KOK = Path(__file__).parent.parent


def egit(cikti, veri=KOK / "data" / "oturumlar.csv"):
    return subprocess.run([sys.executable, KOK / "train.py", "--veri", veri, "--cikti", cikti, "--parite", cikti.with_suffix(".json")],
                          capture_output=True).returncode


with tempfile.TemporaryDirectory() as t:
    t = Path(t)
    d = pd.read_csv(KOK / "data" / "oturumlar.csv")
    d["riskli"] = d.riskli.sample(frac=1, random_state=0).to_numpy()
    d.to_csv(t / "bozuk.csv", index=False)
    assert egit(t / "bozuk", t / "bozuk.csv") == 1, "kapı bozuk veride durmadı"
    assert not (t / "bozuk").exists(), "kapıdan geçmeyen model yazıldı"
    print("GEÇTİ  kapı: eşik altı model yayınlanmıyor")

    assert egit(t / "bir") == 0 and egit(t / "iki") == 0
    for ad in ("model.onnx", "config.json"):
        assert (t / "bir" / ad).read_bytes() == (t / "iki" / ad).read_bytes(), f"{ad} iki koşuda farklı"
    print("GEÇTİ  tekrarlanabilirlik: iki koşu aynı dosyayı üretiyor")
