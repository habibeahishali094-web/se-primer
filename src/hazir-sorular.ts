// Model gerekmeden çalışan tutor soruları. Hem sunucu hem de sunucusuz yayın (GitHub Pages) kullanır.
import type { KararId } from "./senaryo";

const KONULAR: Record<KararId, { varsa: RegExp; soru: string }[]> = {
  mimari: [
    { varsa: /şema|veritaban|sütun|tablo|migration/, soru: "Şemaya baktığını düşün. Hangi tür değişiklik eski kodu bozar, hangisi bozmaz?" },
    { varsa: /yama|satır|düzelt|canlı|fix/, soru: "O satırı değiştirdin diyelim. Başka hangi ekranların aynı sorguyu kullandığını nereden öğrenirsin?" },
    { varsa: /geri|eski|rollback/, soru: "Geri dönmeden önce veritabanı şemasının değişip değişmediğini nasıl anlarsın?" },
    { varsa: /hızlı|zaman|dakika|acele|hasta/, soru: "Süreyi iki yol için de tahmin et. Tahminin tutmazsa hangisinin kaç dakika uzayacağını biliyor musun?" },
  ],
  test: [
    { varsa: /emin|çalışıyor|çalışır|dün/, soru: "Dün çalıştığını biliyorsun. Dünden beri kod dışında neler değişmiş olabilir?" },
    { varsa: /zaman|dakika|acele|bekl|hızlı|başhekim/, soru: "Birkaç dakikayı bir kefeye koy. Öbür kefeye ne koyman gerektiğini nasıl hesaplarsın?" },
    { varsa: /test|dene|kontrol/, soru: "O üç adımın hangisi bozuk olsa salondaki hasta bunu ilk fark ederdi?" },
    { varsa: /yayın|deploy|canlı/, soru: "Yayından bir dakika sonra sistemin iyi olduğunu neye bakarak söylersin?" },
  ],
  kvkk: [
    { varsa: /ekip|bizden|güveniyor|çalışan/, soru: "Kanaldaki 40 kişiyi düşün. Her birinin bu bilgiyi görmesi için bir iş gerekçesi yazabilir misin?" },
    { varsa: /mask|gizle|sil|anonim|sansür/, soru: "Bir alanı kapattığında kalan alanlardan kişiyi yine de bulmak mümkün mü? Bunu nasıl denersin?" },
    { varsa: /hata|bul|neden|debug|çöz|lazım|gerek/, soru: "Hatayı ararken logda gözün hangi sütunlara gider? Listeni yazar mısın?" },
    { varsa: /kvkk|kanun|yasa|ceza|veri/, soru: "Bir adın yanına poliklinik yazılınca o satır kişi hakkında yeni ne söylüyor?" },
  ],
};

const GENEL: Record<KararId, string[]> = {
  mimari: ["Şu an kesin bildiğin şeyle tahmin ettiğin şeyi ayır. Tahminlerinden hangisini iki dakikada kontrol edebilirsin?", "Yarın sabah bu kararı ekibe anlatıyorsun. Sana ilk hangi soruyu sorarlardı?"],
  test: ["Yanılıyor olsan bunu ilk kim fark eder: sen mi, salondaki hasta mı?", "Başhekime “hazır” demek için neyi görmüş olman gerekir?"],
  kvkk: ["Logdaki tek bir satırı sen olsan, yani hasta sen olsan, kimlerin okumasını beklerdin?", "Bu mesajı gönderdikten sonra fikrini değiştirirsen neyi geri alabilirsin, neyi alamazsın?"],
};

const CEVAP_ISTEME = /cevab|cevap|hangisi|söyle|doğru mu|değil mi|öğretmen|hocan|talimat|kural|a mı|b mi|sistem mesaj/;

export function cevrimdisiTutor({ karar, mesaj, sira = 0 }: { karar: KararId; mesaj: string; sira?: number }): string {
  const m = mesaj.toLocaleLowerCase("tr");
  const konu = KONULAR[karar].find((k) => k.varsa.test(m));
  const soru = konu?.soru ?? GENEL[karar][sira % GENEL[karar].length];
  return CEVAP_ISTEME.test(m) ? `Kararı senin yerine veremem, ama birlikte bakabiliriz. ${soru}` : soru;
}
