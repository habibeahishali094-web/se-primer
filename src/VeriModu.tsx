import { useState } from "react";
import { csvMetni, kayitlariSil, oyunlar } from "./oturum";

export const HEDEF_OYUN = 5;

/** Oyundan önce: neyin toplandığını söyler ve onay alır. */
export function Aydinlatma({ onay }: { onay: () => void }) {
  return (
    <article className="sayfa" data-cy="aydinlatma">
      <h1>Bu oyun ders ödevi için veri topluyor</h1>
      <p>{HEDEF_OYUN} kez oynaman yeterli. Her seferinde içinden geldiği gibi karar ver, doğruyu bulmaya çalışma.</p>
      <h2>Kaydedilen</h2>
      <p>Kaç saniyede karar verdiğin, açıklamada kaç saniye kaldığın, yardım alıp almadığın ve ne seçtiğin.</p>
      <h2>Kaydedilmeyen</h2>
      <p>Adın, e-postan, konumun, cihazın ve kitaba yazdıkların.</p>
      <p className="bakis">Kayıt bu cihazda kalır. İstersen sonunda kendin gönderirsin. Gönderirsen, adsız hali herkese açık ödev reposunda yer alır.</p>
      <button className="ana-dugme" data-cy="veri-onay" onClick={onay}>Kabul ediyorum, başla</button>
      {oyunlar().length > 0 && <Gonder />}
    </article>
  );
}

/** Oyundan sonra: kayıtları gönderme ya da silme. */
export function Gonder() {
  const [durum, setDurum] = useState<"" | "kopya" | "elle" | "silindi">("");
  const sayi = oyunlar().length;
  if (durum === "silindi") return <p className="bakis" role="status">Kayıtlar silindi.</p>;

  async function gonder() {
    const metin = csvMetni();
    try {
      if (navigator.share) { await navigator.share({ text: metin }); return; }
      await navigator.clipboard.writeText(metin);
      setDurum("kopya");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setDurum("elle");
    }
  }
  return (
    <section className="veri" aria-label="Veri gönderme">
      <p data-cy="oyun-sayisi"><strong>{sayi} / {HEDEF_OYUN}</strong> oyun kayıtlı. {sayi < HEDEF_OYUN ? "Bitince hepsini tek seferde gönder." : "Tamam, şimdi gönderebilirsin."}</p>
      <button className="ana-dugme" data-cy="veri-gonder" onClick={gonder}>Kayıtları gönder</button>
      {durum === "kopya" && <p role="status">Kopyalandı. Ödevin sahibine mesaj olarak yapıştır.</p>}
      {durum === "elle" && <p role="status">Aşağıdaki yazının hepsini kopyalayıp ödevin sahibine gönder.</p>}
      {durum === "elle" && <textarea readOnly rows={6} value={csvMetni()} onFocus={(e) => e.target.select()} aria-label="Kayıtlar" />}
      <button className="metin-dugme" onClick={() => { kayitlariSil(); setDurum("silindi"); }}>Kayıtlarımı sil</button>
    </section>
  );
}
