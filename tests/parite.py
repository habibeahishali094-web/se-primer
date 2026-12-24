"""Test kahini (oracle): model.onnx'i Python'da çalıştırır, tests/parite.json ile karşılaştırır.

    python tests/parite.py                      repodaki model
    python tests/parite.py --yayin              uygulamanın kullandığı, Hugging Face'teki sabit commit

Uygulama aynı girdileri tarayıcıda hesaplar: cypress/e2e/model.cy.ts
"""
import argparse
import json
import re
import sys
import urllib.request
from pathlib import Path

import numpy as np
import onnxruntime as ort

KOK = Path(__file__).parent.parent
a = argparse.ArgumentParser()
a.add_argument("--yayin", action="store_true", help="repodaki dosya yerine yayındaki sabit commit'i sına")
arg = a.parse_args()


def yayindaki():
    """Adresi uygulamanın sürüm dosyasından okur: uygulama ne indiriyorsa o sınanır."""
    s = (KOK / "src" / "model-surum.ts").read_text(encoding="utf-8")
    repo, commit = (re.search(rf'{k}: "([^"]+)"', s).group(1) for k in ("repo", "commit"))
    adres = f"https://huggingface.co/{repo}/resolve/{commit}/model.onnx"
    print(adres)
    return urllib.request.urlopen(adres).read()


baytlar = yayindaki() if arg.yayin else (KOK / "model" / "model.onnx").read_bytes()
beklenen = json.loads((KOK / "tests" / "parite.json").read_text(encoding="utf-8"))
oturum = ort.InferenceSession(baytlar, providers=["CPUExecutionProvider"])

hata = 0
for r in beklenen["referans"]:
    p = float(oturum.run(["probabilities"], {"input": np.array([r["girdi"]], dtype=np.float32)})[0][0, 1])
    fark = abs(p - r["p"])
    uygun = fark < beklenen["tolerans"]
    hata += not uygun
    print(f"{'GEÇTİ' if uygun else 'KALDI'}  {r['girdi']}  p = {p:.8f}  fark = {fark:.1e}")
sys.exit(1 if hata else 0)
