import { useEffect, useReducer, useRef, useState } from "react";
import { bekleyen, gecis, GECIKME_DK, hangiSon, ILK, saat, SURE_SN } from "./motor";
import { GIRIS, KARARLAR, SORULAR, sonucBul, type Profil, type SecenekId } from "./senaryo";
import { Olcum, ozellikCikar, oyunuKaydet, veriModu, type Satir } from "./oturum";
import { modeliHazirla, OZELLIKLER } from "./tahmin";
import { Tutor } from "./Tutor";
import { Aydinlatma, Gonder } from "./VeriModu";
import { Yol } from "./Yol";

const VERI = veriModu();
const PANEL = new URLSearchParams(location.search).get("panel") === "1";

export function Oyun() {
  const [d, olay] = useReducer(gecis, ILK);
  const [onayli, setOnayli] = useState(!VERI);
  const olcum = useRef(new Olcum());
  const satirlar = useRef<Satir[]>([]);
  const mesgul = useRef(false);
  const [modelHazir, setModelHazir] = useState<boolean | null>(null);
  const baslik = useRef<HTMLHeadingElement>(null);
  const anahtar = `${d.ekran}-${d.soruNo}-${d.kararNo}`;

  // Yeni sayfada başa dön ve ekran okuyucuya başlığı okut.
  useEffect(() => {
    if (d.ekran === "kapak") return;
    window.scrollTo(0, 0);
    baslik.current?.focus({ preventScroll: true });
  }, [anahtar, d.ekran]);

  // Veri toplarken model kapalıdır: kitap araya girerse ölçtüğümüz davranış değişirdi.
  useEffect(() => {
    if (!VERI) modeliHazirla().then((m) => setModelHazir(!!m));
  }, []);

  useEffect(() => {
    if (d.ekran !== "karar") return;
    if (d.kararNo === 0) { olcum.current = new Olcum(); satirlar.current = []; }
    olcum.current.kararAcildi();
  }, [d.ekran, d.kararNo]);

  function sec(secenek: SecenekId) {
    const riskli = Number(secenek === "b");
    const ozellikler = ozellikCikar(profil.seviye, d.kararNo + 1, olcum.current.onceki);
    satirlar.current.push({ ...ozellikler, karar_sn: olcum.current.secildi(), riskli });
    olay({ tur: "SEC", secenek });
  }

  async function devam() {
    if (mesgul.current) return;
    olcum.current.okundu(d.secimler[karar.id] === "b");
    if (d.kararNo === KARARLAR.length - 1) {
      if (VERI) oyunuKaydet(satirlar.current);
      return olay({ tur: "DEVAM" });
    }
    // Model hazır değilse beklenmez: soru, oyuncu tam basacakken sonradan belirmesin.
    if (!modelHazir) return olay({ tur: "DEVAM" });
    mesgul.current = true;
    try {
      const m = (await modeliHazirla())!;
      const x = ozellikCikar(profil.seviye, d.kararNo + 2, olcum.current.onceki);
      olay({ tur: "DEVAM", tahmin: { p: await m.tahmin(OZELLIKLER.map((k) => x[k])), esik: m.sozlesme.threshold } });
    } catch {
      olay({ tur: "DEVAM" });
    } finally {
      mesgul.current = false;
    }
  }

  const profil = d.profil as Profil;
  const karar = KARARLAR[d.kararNo];

  if (!onayli)
    return (
      <main className="gece">
        <header className="ust ust-soru"><p>SE Primer</p></header>
        <Aydinlatma onay={() => setOnayli(true)} />
      </main>
    );

  if (d.ekran === "kapak")
    return (
      <main className="gece kapak" data-cy="ekran-kapak">
        <KapakCizimi />
        <h1>SE Primer</h1>
        <p className="kapak-alt">Yazılım mühendisliği, oynanan bir kitap. Üç karar verirsin, kitap her birinin teknik sonucunu gösterir.</p>
        <button className="ana-dugme" data-cy="basla" onClick={() => olay({ tur: "BASLA" })}>Kitabı aç</button>
      </main>
    );

  if (d.ekran === "soru") {
    const s = SORULAR[d.soruNo];
    return (
      <main className="gece" data-cy="ekran-soru">
        <header className="ust ust-soru"><p>Kitap seni tanıyor: {d.soruNo + 1} / {SORULAR.length}</p></header>
        <article className="sayfa" key={anahtar}>
          <h1 ref={baslik} tabIndex={-1}>{s.baslik}</h1>
          <div className="secenekler">
            {s.secenekler.map((o) => (
              <button key={o.deger} className="secenek" data-cy={`cevap-${o.deger}`} onClick={() => olay({ tur: "CEVAPLA", deger: o.deger })}>
                <strong>{o.metin}</strong><span>{o.not}</span>
              </button>
            ))}
          </div>
        </article>
      </main>
    );
  }

  const son = d.ekran === "son" ? hangiSon(d.secimler) : undefined;

  return (
    <main className={`gece${son ? ` son-${son}` : ""}`} data-cy={`ekran-${d.ekran}`}>
      <header className="ust">
        <div className="gosterge">
          <p className="saat" data-cy="saat">{saat(d.gecenDk)}</p>
          <p className="salon"><strong>{bekleyen(d.gecenDk)}</strong> hasta bekliyor</p>
        </div>
        {PANEL && (
          <p className="panel" data-cy="panel">
            {modelHazir === null ? "Model indiriliyor" : !modelHazir ? "Model yok" : d.p === null ? "Model hazır" : <>Riskli seçim olasılığı <span data-cy="p">{d.p.toFixed(4)}</span></>}
          </p>
        )}
        <Yol secimler={d.secimler} aktif={d.ekran === "karar" ? d.kararNo : -1} son={son} />
      </header>

      {d.ekran === "karar" && (
        <article className="sayfa" key={anahtar}>
          {profil.seviye === "deneyimli" && !d.mudahale && <Sure key={`sure-${karar.id}`} doldu={d.sureDoldu} bitti={() => olay({ tur: "SURE_DOLDU" })} />}
          <p className="konu" data-cy="konu">{karar.konu}</p>
          <h1 ref={baslik} tabIndex={-1}>{karar.baslik}</h1>
          {d.kararNo === 0 && <p>{GIRIS}</p>}
          <p>{karar.sahne}</p>
          <p className="rol" data-cy="rol">{karar.rol[profil.rol]}</p>
          {profil.seviye === "yeni" && <p className="ipucu" data-cy="ipucu">{karar.ipucu}</p>}
          {profil.seviye === "orta" && (
            <details className="ipucu-ac" onToggle={(e) => e.currentTarget.open && olcum.current.yardimAlindi()}><summary data-cy="ipucu-ac">İpucu göster</summary><p className="ipucu" data-cy="ipucu">{karar.ipucu}</p></details>
          )}
          {d.mudahale && (
            <aside className="mudahale" data-cy="mudahale">
              <strong>Kitap bir dakika istiyor</strong>
              <p>{karar.mudahale}</p>
              {profil.seviye === "deneyimli" && <p className="mudahale-not">Bu kararda süre yok.</p>}
            </aside>
          )}
          <div className="secenekler">
            {karar.sira.map((id) => (
              <button key={id} className="secenek" data-cy={`secenek-${id}`} onClick={() => sec(id)}>
                <strong>{karar.secenekler[id].metin}</strong><span>{karar.secenekler[id].not}</span>
              </button>
            ))}
          </div>
          <Tutor key={`tutor-${karar.id}`} karar={karar.id} profil={profil} soruldu={() => olcum.current.yardimAlindi()} />
        </article>
      )}

      {d.ekran === "sonuc" && (() => {
        const secim = d.secimler[karar.id]!;
        const r = sonucBul(karar.id, secim, d.secimler);
        return (
          <article className="sayfa" key={anahtar}>
            <p className="konu">Seçimin: {karar.secenekler[secim].metin} <span className="sure-bedel">+{r.dakika} dk</span></p>
            <h1 ref={baslik} tabIndex={-1}>Ne oldu?</h1>
            <p data-cy="ne-oldu">{r.neOldu}</p>
            <h2>Neden oldu?</h2>
            <p data-cy="neden-oldu">{r.nedenOldu}</p>
            <p className="bakis" data-cy="bakis">{r.bakis[profil.hedef]}</p>
            <button className="ana-dugme" data-cy="devam" onClick={devam}>
              {d.kararNo < KARARLAR.length - 1 ? "Sayfayı çevir" : "Sonu gör"}
            </button>
          </article>
        );
      })()}

      {son && (
        <article className="sayfa" key={anahtar} data-cy={`son-${son}`}>
          <h1 ref={baslik} tabIndex={-1}>
            {son === "iyi" ? `${saat(d.gecenDk)}. Sistem ayakta, veri güvende.` : `${saat(d.gecenDk)}. Sistem ayakta ama KVKK ihlali var.`}
          </h1>
          <p>
            {son === "kotu"
              ? "Randevular yeniden açıldı. Ama 40 kişi hastaların adını ve gittiği polikliniği gördü. Şimdi ihlal bildirimi hazırlıyorsun."
              : d.gecenDk <= 25
                ? "Salondaki ekranda sıra numaraları akıyor. Hiçbir hastanın bilgisi ekibin dışına çıkmadı."
                : "Yol uzun sürdü ve salon kalabalıklaştı. Yine de hiçbir hastanın bilgisi ekibin dışına çıkmadı."}
          </p>
          <h2>Yürüdüğün yol</h2>
          <ul className="ozet" data-cy="ozet">
            {KARARLAR.map((k) => {
              const s = d.secimler[k.id]!;
              return <li key={k.id}><span>{k.secenekler[s].metin}</span><span>+{sonucBul(k.id, s, d.secimler).dakika} dk</span></li>;
            })}
          </ul>
          <p className="bakis">Sonu KVKK kararı belirledi: gecikme telafi edilir, görülen bir hasta kaydı geri alınamaz. İlk iki karar saati belirledi.</p>
          {VERI && <Gonder />}
          <button className="ana-dugme" data-cy="baska-yol" onClick={() => olay({ tur: "BASKA_YOL" })}>Başka bir yol dene</button>
          <button className="metin-dugme" data-cy="bastan" onClick={() => olay({ tur: "BASTAN" })}>Kitabı baştan aç</button>
        </article>
      )}
    </main>
  );
}

function Sure({ doldu, bitti }: { doldu: boolean; bitti: () => void }) {
  const [kalan, setKalan] = useState(SURE_SN);
  useEffect(() => {
    const bitis = Date.now() + SURE_SN * 1000;
    const t = setInterval(() => {
      const k = Math.max(0, Math.ceil((bitis - Date.now()) / 1000));
      setKalan(k);
      if (k === 0) { clearInterval(t); bitti(); }
    }, 250);
    return () => clearInterval(t);
    // Sayaç karar başına bir kez kurulur (key ile sıfırlanır).
  }, []);
  return (
    <div className={`sure${kalan <= 15 ? " az" : ""}`}>
      <div className="sure-cubuk" style={{ transform: `scaleX(${kalan / SURE_SN})` }} />
      {doldu
        ? <p role="alert" data-cy="sure-doldu">Süre doldu, {GECIKME_DK} dakika kaybettin. Karar hâlâ sende.</p>
        : <p data-cy="sure">{kalan} saniye</p>}
    </div>
  );
}

function KapakCizimi() {
  return (
    <svg className="kapak-cizim" viewBox="0 0 320 300" aria-hidden="true">
      <defs>
        <radialGradient id="isik" cx="50%" cy="60%" r="40%"><stop offset="0" stopColor="#f39a3a" stopOpacity=".5" /><stop offset="1" stopColor="#f39a3a" stopOpacity="0" /></radialGradient>
        <linearGradient id="kagit" x1="0" x2="1"><stop offset="0" stopColor="#e9d3a8" /><stop offset="1" stopColor="#fff1d6" /></linearGradient>
        <linearGradient id="kagit2" x1="1" x2="0"><stop offset="0" stopColor="#e9d3a8" /><stop offset="1" stopColor="#fff1d6" /></linearGradient>
      </defs>
      <rect width="320" height="300" fill="url(#isik)" />
      <path className="kapak-yol" pathLength={1} d="M160 236C160 196 118 190 118 158S204 134 204 104 160 78 160 34" />
      <path className="kapak-dal" d="M118 158C84 150 66 136 58 112M204 104C240 98 256 84 264 58" />
      <circle cx="118" cy="158" r="11" className="kapak-dugum" /><circle cx="204" cy="104" r="11" className="kapak-dugum" /><circle cx="160" cy="34" r="11" className="kapak-dugum" />
      <path d="M160 232C128 212 78 210 26 220V276C78 266 128 268 160 288Z" fill="url(#kagit)" />
      <path d="M160 232C192 212 242 210 294 220V276C242 266 192 268 160 288Z" fill="url(#kagit2)" />
      <path d="M50 234c34-4 64-2 90 9M50 248c34-4 64-2 90 9M270 234c-34-4-64-2-90 9M270 248c-34-4-64-2-90 9" stroke="#0b1734" strokeOpacity=".22" strokeWidth="2" fill="none" />
    </svg>
  );
}
