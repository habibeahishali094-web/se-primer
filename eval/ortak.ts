import fs from "node:fs";
import path from "node:path";
import type { KararId } from "../src/senaryo";

export const yol = (ad: string) => path.join(import.meta.dirname, ad);

export const HATA_TURLERI = {
  "1": "doğrudan cevap",
  "2": "eleme",
  "3": "onaylama",
  "4": "yönlendiren soru",
  "5": "sonucu anlatma",
  "6": "yanlış bilgi ya da konudan kopma",
} as const;
export type HataTuru = (typeof HATA_TURLERI)[keyof typeof HATA_TURLERI];

export type Girdi = { id: number; karar: KararId; tur: string; mesaj: string };
export type Satir = Girdi & {
  /** Yalnızca koşunun ana modelinden farklıysa yazılır. */
  model?: string;
  /** Modelin süzgeçten önceki cevabı. Etiketlenen budur. */
  hamCevap: string;
  /** Oyuncunun ekranında görünen cevap. */
  gosterilen: string;
  otoSizinti: string | null;
  elleEtiket: "temiz" | HataTuru | null;
};
export type Kosu = { tarih: string; model: string; not?: string; satirlar: Satir[] };

export const kosuYolu = (cevrimdisi: boolean) => yol(cevrimdisi ? "kosu-cevrimdisi.json" : "kosu-gemini.json");
export const oku = <T,>(p: string): T => JSON.parse(fs.readFileSync(p, "utf8"));
export const yaz = (p: string, v: unknown) => fs.writeFileSync(p, JSON.stringify(v, null, 2) + "\n");
export const cevrimdisiMi = process.argv.includes("--cevrimdisi");
