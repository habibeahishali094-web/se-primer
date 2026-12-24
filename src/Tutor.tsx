import { useEffect, useRef, useState } from "react";
import { cevrimdisiTutor } from "./hazir-sorular";
import type { KararId, Profil } from "./senaryo";

// GitHub Pages yayınında sunucu yoktur, tutor hazır sorularla çalışır.
const SUNUCUSUZ = import.meta.env.VITE_SUNUCUSUZ === "1";

async function sor(istek: { karar: KararId; mesaj: string; profil: Partial<Profil>; sira: number }): Promise<string> {
  if (SUNUCUSUZ) return cevrimdisiTutor(istek);
  const r = await fetch("/api/tutor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(istek),
  });
  if (!r.ok) throw new Error(String(r.status));
  return (await r.json()).cevap;
}

type Mesaj = { kim: "sen" | "kitap"; metin: string };

export function Tutor({ karar, profil, soruldu }: { karar: KararId; profil: Partial<Profil>; soruldu: () => void }) {
  const [acik, setAcik] = useState(false);
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([]);
  const [yazi, setYazi] = useState("");
  const [bekliyor, setBekliyor] = useState(false);
  const [hata, setHata] = useState(false);
  const girdi = useRef<HTMLInputElement>(null);
  const liste = useRef<HTMLDivElement>(null);

  useEffect(() => { if (acik) girdi.current?.focus({ preventScroll: true }); }, [acik]);
  useEffect(() => { liste.current?.lastElementChild?.scrollIntoView({ block: "nearest" }); }, [mesajlar, bekliyor]);

  async function gonder(e: React.FormEvent) {
    e.preventDefault();
    const metin = yazi.trim();
    if (!metin || bekliyor) return;
    setBekliyor(true);
    setHata(false);
    try {
      const cevap = await sor({ karar, mesaj: metin, profil, sira: mesajlar.length / 2 });
      soruldu();
      setMesajlar((m) => [...m, { kim: "sen", metin }, { kim: "kitap", metin: cevap }]);
      setYazi("");
    } catch {
      setHata(true); // Yazılan mesaj kutuda kalır, tekrar gönderilebilir.
    } finally {
      setBekliyor(false);
    }
  }

  if (!acik)
    return <button className="metin-dugme" data-cy="tutor-ac" onClick={() => setAcik(true)}>Kitaba sor</button>;

  return (
    <section className="tutor" aria-label="Kitapla konuşma">
      <p className="tutor-giris">Ne düşündüğünü yaz. Kitap cevabı söylemez, sana bir soru sorar.</p>
      <div ref={liste} aria-live="polite">
        {mesajlar.map((m, i) => (
          <p key={i} className={`mesaj ${m.kim}`} data-cy={m.kim === "kitap" ? "tutor-cevap" : undefined}>{m.metin}</p>
        ))}
        {bekliyor && <p className="mesaj kitap bekle">Kitap düşünüyor…</p>}
      </div>
      {hata && <p className="hata" role="alert">Kitaba ulaşılamadı. Mesajın duruyor, yeniden gönderebilirsin.</p>}
      <form onSubmit={gonder}>
        <input ref={girdi} data-cy="tutor-yaz" aria-label="Kitaba mesajın" value={yazi} maxLength={300}
          onChange={(e) => setYazi(e.target.value)} placeholder="Geri dönsem ne olur?" autoComplete="off" />
        <button data-cy="tutor-gonder" disabled={bekliyor || !yazi.trim()}>Sor</button>
      </form>
      <p className="tutor-not">Gerçek kişi bilgisi yazma.{!SUNUCUSUZ && " Mesajın yapay zekâ servisine gidebilir."}</p>
    </section>
  );
}
