"""Test kahini (oracle): model.onnx'i Python'da çalıştırır, tests/parite.json ile karşılaştırır.

    python tests/parite.py                      repodaki model
    python tests/parite.py --url <resolve-url>  Hugging Face'teki sabit commit

Uygulama aynı girdileri tarayıcıda hesaplar: cypress/e2e/model.cy.ts
"""
import argparse
import json
import sys
import urllib.request
from pathlib import Path

import numpy as np
import onnxruntime as ort

KOK = Path(__file__).parent.parent
a = argparse.ArgumentParser()
a.add_argument("--url", help="model.onnx için commit'e sabit resolve adresi")
arg = a.parse_args()

baytlar = urllib.request.urlopen(arg.url).read() if arg.url else (KOK / "model" / "model.onnx").read_bytes()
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
