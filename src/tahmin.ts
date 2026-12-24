// Modeli tarayıcıda çalıştırır. Oyuncunun davranışı cihazdan çıkmaz.
import type { InferenceSession } from "onnxruntime-web/wasm";
import { MODEL_SURUM, modelAdresi } from "./model-surum";

export type Sozlesme = {
  title: string; version: string; threshold: number;
  classes: number[]; class_labels: Record<string, string>;
  features: { name: string; label: string; min: number; max: number; example: number }[];
};

export const OZELLIKLER = ["seviye", "karar_no", "onceki_karar_sn", "onceki_okuma_sn", "onceki_yardim", "onceki_riskli"] as const;
export type Ozellikler = Record<(typeof OZELLIKLER)[number], number>;

type Hazir = { sozlesme: Sozlesme; tahmin: (x: number[]) => Promise<number> };

async function yukle(): Promise<Hazir> {
  if (!MODEL_SURUM.acik) throw new Error("Model kapalı");
  const [ort, { default: wasm }, yanitConfig, yanitModel] = await Promise.all([
    import("onnxruntime-web/wasm"),
    import("onnxruntime-web/ort-wasm-simd-threaded.wasm?url"),
    fetch(modelAdresi("config.json")),
    fetch(modelAdresi("model.onnx")),
  ]);
  if (!yanitConfig.ok || !yanitModel.ok) throw new Error("Model indirilemedi");
  const sozlesme: Sozlesme = await yanitConfig.json();
  // Sözleşme kontrolü: özelliklerin adı ve sırası uygulamanınkiyle aynı değilse model kullanılmaz.
  if (sozlesme.features.map((f) => f.name).join() !== OZELLIKLER.join()) throw new Error("Model sözleşmesi uyuşmuyor");
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = { wasm };
  const oturum: InferenceSession = await ort.InferenceSession.create(new Uint8Array(await yanitModel.arrayBuffer()));
  const riskli = sozlesme.classes.indexOf(1);
  return {
    sozlesme,
    async tahmin(x) {
      const { probabilities } = await oturum.run({ input: new ort.Tensor("float32", Float32Array.from(x), [1, x.length]) }, ["probabilities"]);
      return Number(probabilities.data[riskli]);
    },
  };
}

let istek: Promise<Hazir | null> | null = null;
/** Modeli bir kez indirir. Olmazsa null döner ve oyun modelsiz sürer. */
export const modeliHazirla = () =>
  (istek ??= yukle().catch((e) => { console.warn("Model kullanılamıyor, oyun modelsiz sürüyor:", e); return null; }));
