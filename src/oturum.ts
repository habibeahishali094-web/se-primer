// Oyuncunun davranışını ölçer ve veri toplama modunda (?veri=1) cihazda biriktirir.
// Ad, e-posta, cihaz bilgisi ve saat yazılmaz. Kayıt, oyuncu kendisi göndermedikçe cihazdan çıkmaz.
import type { Ozellikler } from "./tahmin";
import type { Seviye } from "./senaryo";

const SEVIYE_NO: Record<Seviye, number> = { yeni: 0, orta: 1, deneyimli: 2 };
const EN_COK_SN = 120, EN_COK_YARDIM = 5;
const sn = (ms: number) => Math.round(Math.min(EN_COK_SN, Math.max(0, ms / 1000)) * 10) / 10;

export type Onceki = { karar_sn: number; okuma_sn: number; yardim: number; riskli: number };
export const ONCEKI_YOK: Onceki = { karar_sn: 0, okuma_sn: 0, yardim: 0, riskli: 0 };

export const ozellikCikar = (seviye: Seviye, kararNo: number, o: Onceki): Ozellikler => ({
  seviye: SEVIYE_NO[seviye], karar_no: kararNo, onceki_karar_sn: o.karar_sn,
  onceki_okuma_sn: o.okuma_sn, onceki_yardim: o.yardim, onceki_riskli: o.riskli,
});

/** Tek bir oyunun kronometresi. */
export class Olcum {
  private an = 0;
  private yardimSayisi = 0;
  private kararSn = 0;
  onceki: Onceki = ONCEKI_YOK;

  kararAcildi() { this.an = Date.now(); this.yardimSayisi = 0; }
  yardimAlindi() { this.yardimSayisi++; }
  secildi() { this.kararSn = sn(Date.now() - this.an); this.an = Date.now(); return this.kararSn; }
  okundu(riskliMi: boolean) {
    this.onceki = {
      karar_sn: this.kararSn, okuma_sn: sn(Date.now() - this.an),
      yardim: Math.min(EN_COK_YARDIM, this.yardimSayisi), riskli: this.onceki.riskli + Number(riskliMi),
    };
  }
}

/* ---------- Veri toplama modu ---------- */

export const SUTUNLAR = ["oturum", "kaynak", "oyun_no", "karar_no", "seviye", "onceki_karar_sn", "onceki_okuma_sn", "onceki_yardim", "onceki_riskli", "karar_sn", "riskli"] as const;
export type Satir = Ozellikler & { karar_sn: number; riskli: number };

const DEPO = "se-primer-oturumlar";
export const veriModu = () => new URLSearchParams(location.search).get("veri") === "1";

let bellek: string[][] = [];
/** Biten oyunlar. Her oyun, CSV satırlarından oluşan bir dizi. */
export function oyunlar(): string[][] {
  try { return JSON.parse(localStorage.getItem(DEPO) ?? "[]"); } catch { return bellek; }
}
export function oyunuKaydet(satirlar: Satir[]) {
  const eski = oyunlar();
  const oturum = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, "0")).join("");
  const yeni = satirlar.map((s) =>
    SUTUNLAR.map((k) => (k === "oturum" ? oturum : k === "kaynak" ? "gercek" : k === "oyun_no" ? eski.length + 1 : s[k])).join());
  bellek = [...eski, yeni];
  try { localStorage.setItem(DEPO, JSON.stringify(bellek)); } catch { /* bellekte kalır */ }
}
export const csvMetni = () => [SUTUNLAR.join(), ...oyunlar().flat()].join("\n");
export function kayitlariSil() {
  bellek = [];
  try { localStorage.removeItem(DEPO); } catch { /* zaten yok */ }
}
