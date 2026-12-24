import { useEffect, useState } from "react";
import { MODEL_SURUM } from "./model-surum";
import { modeliHazirla, OZELLIKLER, type Sozlesme } from "./tahmin";

/** ?masa=1: modeli oyundan ayrı dener. Parite testi de girdisini buradan verir: ?masa=1&g=2,3,1.5,0,0,1 */
export function ModelMasasi() {
  const verilen = new URLSearchParams(location.search).get("g")?.split(",").map(Number);
  const [sozlesme, setSozlesme] = useState<Sozlesme | null>(null);
  const [x, setX] = useState<number[]>([]);
  const [p, setP] = useState<number | null>(null);
  const [yok, setYok] = useState(false);

  useEffect(() => {
    modeliHazirla().then((m) => {
      if (!m) return setYok(true);
      setSozlesme(m.sozlesme);
      setX(verilen?.length === OZELLIKLER.length && verilen.every(Number.isFinite) ? verilen : m.sozlesme.features.map((f) => f.example));
    });
  }, []);
  useEffect(() => {
    if (!x.length || !x.every(Number.isFinite)) return;
    let gecerli = true;
    modeliHazirla().then((m) => m?.tahmin(x)).then((v) => { if (gecerli && v !== undefined) setP(v); });
    return () => { gecerli = false; };
  }, [x]);

  return (
    <main className="gece">
      <header className="ust ust-soru"><p>Model masası, {MODEL_SURUM.surum}</p></header>
      <article className="sayfa">
        <h1>Bu oyuncu riskli seçeneğe gider mi?</h1>
        {yok && <p className="hata" role="alert">Model indirilemedi.</p>}
        {!sozlesme && !yok && <p>Model indiriliyor…</p>}
        {sozlesme && p !== null && (
          <>
            <p className="olasilik"><output data-cy="p">{p.toFixed(8)}</output></p>
            <p data-cy="masa-karar">{p >= sozlesme.threshold ? "Kitap araya girer." : "Kitap karışmaz."} Eşik: {sozlesme.threshold}</p>
          </>
        )}
        {sozlesme?.features.map((f, i) => (
          <label key={f.name} className="alan">{f.label}
            <input type="number" step="any" min={f.min} max={f.max} value={Number.isFinite(x[i]) ? x[i] : ""}
              onChange={(e) => setX(x.map((v, j) => (j === i ? e.target.valueAsNumber : v)))} />
          </label>
        ))}
      </article>
    </main>
  );
}
