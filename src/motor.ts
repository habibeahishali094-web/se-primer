// Oyunun durum makinesi. Saf fonksiyon: aynı durum + aynı olay = aynı yeni durum.
import { KARARLAR, SORULAR, sonucBul, type KararId, type Profil, type SecenekId, type Secimler } from "./senaryo";

export const BASLANGIC_DK = 8 * 60;
export const SURE_SN = 60;
export const GECIKME_DK = 5;

export type Durum = {
  ekran: "kapak" | "soru" | "karar" | "sonuc" | "son";
  soruNo: number;
  kararNo: number;
  profil: Partial<Profil>;
  secimler: Secimler;
  gecenDk: number;
  /** Bu kararda süre doldu mu? Ceza karar başına bir kez yazılır. */
  sureDoldu: boolean;
  /** v2: modelin bu karar için verdiği riskli seçim olasılığı. Model çalışmadıysa null. */
  p: number | null;
  /** v2: kitap bu kararda araya girdi mi? */
  mudahale: boolean;
};

export type Olay =
  | { tur: "BASLA" }
  | { tur: "CEVAPLA"; deger: string }
  | { tur: "SEC"; secenek: SecenekId }
  | { tur: "SURE_DOLDU" }
  | { tur: "DEVAM"; tahmin?: { p: number; esik: number } | null }
  | { tur: "BASKA_YOL" }
  | { tur: "BASTAN" };

export const ILK: Durum = {
  ekran: "kapak", soruNo: 0, kararNo: 0, profil: {}, secimler: {}, gecenDk: 0, sureDoldu: false, p: null, mudahale: false,
};

export function gecis(d: Durum, o: Olay): Durum {
  switch (o.tur) {
    case "BASLA":
      return d.ekran === "kapak" ? { ...d, ekran: "soru" } : d;
    case "CEVAPLA": {
      if (d.ekran !== "soru") return d;
      const profil = { ...d.profil, [SORULAR[d.soruNo].alan]: o.deger };
      return d.soruNo < SORULAR.length - 1
        ? { ...d, profil, soruNo: d.soruNo + 1 }
        : { ...d, profil, ekran: "karar" };
    }
    case "SEC": {
      if (d.ekran !== "karar") return d;
      const id = KARARLAR[d.kararNo].id;
      return {
        ...d,
        ekran: "sonuc",
        gecenDk: d.gecenDk + sonucBul(id, o.secenek, d.secimler).dakika,
        secimler: { ...d.secimler, [id]: o.secenek },
      };
    }
    case "SURE_DOLDU":
      return d.ekran === "karar" && !d.sureDoldu
        ? { ...d, sureDoldu: true, gecenDk: d.gecenDk + GECIKME_DK }
        : d;
    case "DEVAM":
      if (d.ekran !== "sonuc") return d;
      return d.kararNo < KARARLAR.length - 1
        ? { ...d, ekran: "karar", kararNo: d.kararNo + 1, sureDoldu: false, p: o.tahmin?.p ?? null, mudahale: !!o.tahmin && o.tahmin.p >= o.tahmin.esik }
        : { ...d, ekran: "son" };
    case "BASKA_YOL":
      return d.ekran === "son" ? { ...ILK, ekran: "karar", profil: d.profil } : d;
    case "BASTAN":
      return ILK;
  }
}

/**
 * İki son var ve onları KVKK kararı ayırır. Gecikme telafi edilir,
 * görülmüş bir hasta kaydı geri alınamaz. İlk iki karar kurtarma saatini belirler.
 */
export const hangiSon = (s: Secimler): "iyi" | "kotu" => (s.kvkk === "a" ? "iyi" : "kotu");

export const saat = (gecenDk: number) => {
  const t = BASLANGIC_DK + gecenDk;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

/** Salona dakikada ortalama 6 hasta geldiği varsayılır (kurgu). */
export const bekleyen = (gecenDk: number) => 300 + gecenDk * 6;

export const kararBul = (id: KararId) => KARARLAR.find((k) => k.id === id)!;
