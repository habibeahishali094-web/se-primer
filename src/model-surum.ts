// Uygulamanın hangi modeli çalıştıracağı. Sürüm değiştirmek ya da geri almak = bu dosyayı değiştirmek.
// commit boşsa model Hugging Face yerine repodaki model/ klasöründen okunur (yayından önceki hal).
// acik: false yapılırsa model hiç indirilmez, oyun v1 gibi çalışır.
export const MODEL_SURUM = { surum: "v2.0", repo: "", commit: "", acik: true };

export const modelAdresi = (dosya: "model.onnx" | "config.json") =>
  MODEL_SURUM.commit
    ? `https://huggingface.co/${MODEL_SURUM.repo}/resolve/${MODEL_SURUM.commit}/${dosya}`
    : `${import.meta.env.BASE_URL}model/${dosya}`;
