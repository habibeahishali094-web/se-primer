// Oyunun bütün metni burada. Kod (motor.ts) metni bilmez, metin kodu bilmez.

export type Seviye = "yeni" | "orta" | "deneyimli";
export type Rol = "backend" | "test" | "veri";
export type Hedef = "sakin" | "neden" | "kvkk";
export type Profil = { seviye: Seviye; rol: Rol; hedef: Hedef };

export type KararId = "mimari" | "test" | "kvkk";
export type SecenekId = "a" | "b";
export type Secimler = Partial<Record<KararId, SecenekId>>;

export const SORULAR = [
  {
    alan: "seviye",
    baslik: "Daha önce canlı bir sistemi ayağa kaldırdın mı?",
    secenekler: [
      { deger: "yeni", metin: "Yeni başladım", not: "Her kararda bir ipucu görürsün." },
      { deger: "orta", metin: "Birkaç kez", not: "İpucu kapalı durur, istersen açarsın." },
      { deger: "deneyimli", metin: "Deneyimliyim", not: "İpucu yok. Her karar için 60 saniyen var." },
    ],
  },
  {
    alan: "rol",
    baslik: "Bu sabah ekipteki yerin ne?",
    secenekler: [
      { deger: "backend", metin: "Backend geliştirici", not: "Sunucu ve veritabanı sende." },
      { deger: "test", metin: "Test mühendisi", not: "Neyin çalıştığını sen söylersin." },
      { deger: "veri", metin: "Veri sorumlusu ekibi", not: "Hasta verisi senin gözetiminde." },
    ],
  },
  {
    alan: "hedef",
    baslik: "Bu hikâyeden ne almak istiyorsun?",
    secenekler: [
      { deger: "sakin", metin: "Krizde sakin karar vermek", not: "Açıklamalar öncelik sırasına bakar." },
      { deger: "neden", metin: "Teknik nedenini anlamak", not: "Açıklamalar mekanizmaya iner." },
      { deger: "kvkk", metin: "Hasta verisini korumak", not: "Açıklamalar veriye bakar." },
    ],
  },
] as const;

export const GIRIS =
  "Saat 08:00. Hastanenin randevu sistemi çöktü, nöbetçi sensin. Dün gece yeni sürüm yayına çıktı. Bekleme salonunda 300 hasta var ve hiçbirinin sırası görünmüyor.";

export type Karar = {
  id: KararId;
  konu: string;
  baslik: string;
  sahne: string;
  rol: Record<Rol, string>;
  /** Ekrandaki sıra. Üstteki seçenek her zaman "iyi" olmasın diye karışık. */
  sira: [SecenekId, SecenekId];
  secenekler: Record<SecenekId, { metin: string; not: string }>;
  ipucu: string;
  /** v2: model araya girince sorulan soru. İki seçeneğe eşit uzak olmalı. */
  mudahale: string;
};

export const KARARLAR: Karar[] = [
  {
    id: "mimari",
    konu: "Mimari",
    baslik: "Sistemi nasıl ayağa kaldıracaksın?",
    sahne:
      "Hata, dün geceki sürümle gelen randevu sorgusundan geliyor. Eski sürümün paketi sunucuda duruyor. Bir arkadaşın da hatalı satırı bulduğunu söylüyor.",
    rol: {
      backend: "O sorguyu geçen hafta sen gözden geçirmiştin. Satırı tanıyorsun.",
      test: "Yeni sürümün test raporunda randevu ekranı için tek satır yok. Şimdi fark ediyorsun.",
      veri: "Ekrandaki hata mesajında tablo adları açık açık yazıyor. Gözün ona takılıyor.",
    },
    sira: ["a", "b"],
    secenekler: {
      a: { metin: "Eski sürüme geri dön", not: "Dün akşam çalışan paketi yeniden yayına al." },
      b: { metin: "Canlıda yama yap", not: "Hatalı satırı doğrudan sunucuda düzelt." },
    },
    ipucu:
      "İki yolda da bilmediğin bir şey var. Hangisinde bilmediğin şeyi daha çabuk kontrol edebilirsin?",
    mudahale: "İki yolu da birer cümleyle savun. Hangisini savunurken zorlandın?",
  },
  {
    id: "test",
    konu: "Test",
    baslik: "Paket hazır. Şimdi ne yapıyorsun?",
    sahne:
      "Başhekim telefonda: “Kaç dakika?” Yanında randevu al, iptal et ve sıra göster adımlarını deneyen kısa bir test var. Koşması birkaç dakika sürüyor.",
    rol: {
      backend: "Değişiklik senin elinden çıktı. Çalıştığına neredeyse eminsin.",
      test: "Kısa testi sen yazdın. Üç adımı da ezbere biliyorsun.",
      veri: "Yayına çıkan her sürüm hasta kaydına dokunuyor. Bunu bir kez daha hatırlatıyorsun.",
    },
    sira: ["b", "a"],
    secenekler: {
      a: { metin: "Önce kısa testi koş", not: "Üç adımı dene, sonra yayına al." },
      b: { metin: "Hemen yayına al", not: "Her dakika salonda bekleyen insan demek." },
    },
    ipucu: "“Eminim” ile “gördüm” arasındaki fark burada kaç dakika tutar? Yanılırsan kaç dakika tutar?",
    mudahale: "İki yolun da bir kazancı, bir bedeli var. Dördünü de say. Hangisi aklına gelmedi?",
  },
  {
    id: "kvkk",
    konu: "KVKK",
    baslik: "Ekip logu istiyor. Nasıl gönderirsin?",
    sahne:
      "Sistem açıldı, sıra kök nedende. Destek kanalından log istiyorlar. Kanalda 40 kişi var, bir kısmı dışarıdan çalışan firma. Logun içinde hasta adı ve gittiği poliklinik yazıyor.",
    rol: {
      backend: "Log satırlarını yazan kodu tanıyorsun. Adlar her istekte basılmış.",
      test: "Hatayı yeniden üretmek için loga gerçekten ihtiyaç var. Bunu en iyi sen biliyorsun.",
      veri: "Kanaldaki 40 kişinin kaçının hasta verisi görme yetkisi olduğunu bilmiyorsun.",
    },
    sira: ["a", "b"],
    secenekler: {
      a: { metin: "Adları maskele, sonra gönder", not: "Birkaç dakika sürer, hata satırları kalır." },
      b: { metin: "Ekibe olduğu gibi at", not: "Ekip hemen bakmaya başlar." },
    },
    ipucu: "Hatayı bulmak için logdaki hangi alanlara bakılır? Kanaldakiler başka neyi görmüş olur?",
    mudahale: "Bu kararı yarın iki kişiye anlatacaksın: hatayı arayan mühendise ve salondaki bir hastaya. Her birine ne dersin?",
  },
];

export type Sonuc = { dakika: number; neOldu: string; nedenOldu: string; bakis: Record<Hedef, string> };

/** Bir seçimin sonucu. Test kararının sonucu, mimari kararına bağlıdır. */
export function sonucBul(id: KararId, secim: SecenekId, onceki: Secimler): Sonuc {
  if (id === "mimari")
    return secim === "a"
      ? {
          dakika: 12,
          neOldu: "Eski paketi geri koydun, sunucu hatasız açıldı. Salondaki ekran henüz bakımda.",
          nedenOldu:
            "Dün geceki sürüm veritabanına yalnızca boş kalabilen bir sütun eklemişti. Eski kod o sütunu görmezden geldi. Sütun silinmiş olsaydı geri dönüş de çökerdi.",
          bakis: {
            sakin: "Önce hizmeti geri getirdin, hatayı bulmayı sonraya bıraktın. İkisi ayrı iştir.",
            neden: "Geri dönüş, şema değişikliği eski kodla uyumluysa güvenlidir. Bunu yayından önce sormak gerekir.",
            kvkk: "Geri dönüşte hasta kayıtlarına yazan yeni bir kod çalışmadı. Kayıtlar olduğu gibi kaldı.",
          },
        }
      : {
          dakika: 20,
          neOldu: "Satırı sunucuda düzelttin, hata mesajı kayboldu. İş 20 dakika sürdü, salondaki ekran hâlâ bakımda.",
          nedenOldu:
            "Canlıdaki kod artık depodaki kodla aynı değil. Yaptığın değişikliği gözden geçiren olmadı ve bir sonraki yayın onu sessizce silecek.",
          bakis: {
            sakin: "Baskı altında yeni kod yazdın. Yeni kod, yeni hata ihtimali demek.",
            neden: "Buna sürüm sapması denir: çalışan sistemle kaynağı ayrılır, hatayı yeniden üretmek zorlaşır.",
            kvkk: "Canlı sunucuya elle girdin. Kimin neye eriştiğini sonradan göstermek zorlaşır.",
          },
        };

  if (id === "test") {
    const yamali = onceki.mimari === "b";
    if (secim === "a")
      return yamali
        ? {
            dakika: 14,
            neOldu: "Test, randevu iptalinin bozulduğunu gösterdi. Düzelttin, yeniden koştun, sonra yayına aldın.",
            nedenOldu:
              "Yaman randevu almayı düzeltirken iptal adımının kullandığı aynı sorguyu bozmuştu. Hatayı hasta değil, test buldu.",
            bakis: {
              sakin: "Test sana zaman kaybettirmedi. İkinci bir çöküşü salona çıkmadan durdurdu.",
              neden: "Bir düzeltmenin başka yeri bozmasına regresyon denir. Kısa test tam bunun içindir.",
              kvkk: "İptal bozuk kalsaydı bir hastanın randevusu başkasına görünebilirdi.",
            },
          }
        : {
            dakika: 8,
            neOldu: "Üç adım da geçti. Yayına aldın, salondaki ekranda sıra numaraları geri geldi.",
            nedenOldu:
              "Test, eski kodun bugünkü veritabanı ve ayarlarla da çalıştığını gösterdi. Dün akşam çalışması bunu tek başına kanıtlamazdı.",
            bakis: {
              sakin: "Başhekime tahmin değil, gördüğün bir şeyi söyleyebildin.",
              neden: "Kod aynı olsa da ortam değişmişti. Test, kodu değil ikisini birlikte dener.",
              kvkk: "Kayıtların doğru hastaya bağlandığını yayından önce gördün.",
            },
          };
    return yamali
      ? {
          dakika: 35,
          neOldu: "Sistem on dakika çalıştı, sonra yeniden çöktü. İptal edilen her randevu hata veriyordu.",
          nedenOldu:
            "Yaman, iptal adımının kullandığı aynı sorguyu bozmuştu. Bunu üç adımlık test gösterirdi. Onun yerine salondaki hastalar gösterdi.",
          bakis: {
            sakin: "Kazandığın birkaç dakikayı ikinci çöküşte kat kat geri verdin.",
            neden: "Denenmemiş bir düzeltmeyi denenmeden yayına almak, iki bilinmeyeni üst üste koyar.",
            kvkk: "Yarım kalan iptaller yüzünden kayıtları elle kontrol etmek gerekti.",
          },
        }
      : {
          dakika: 26,
          neOldu: "Sıra ekranı açıldı ama randevu alma çalışmadı. Yeniden kapatıp düzeltmen gerekti.",
          nedenOldu:
            "Kod eskiye döndü, ayar dosyası yeni sürümde kaldı. İkisi birbirini tanımadı. Kısa testin ilk adımı bunu gösterirdi.",
          bakis: {
            sakin: "“Dün çalışıyordu” bir kanıt değil, bir umuttu.",
            neden: "Geri dönüş yalnızca kodu değil, ayarları da kapsar. Test eksik kalanı gösterir.",
            kvkk: "Hastalar bilgilerini yeniden verdi. Aynı veri iki kez toplandı.",
          },
        };
  }

  return secim === "a"
    ? {
        dakika: 5,
        neOldu: "Adların yerine kod koydun, polikliniği sildin. Ekip hatayı saat ve istek numarasından buldu.",
        nedenOldu:
          "Hatayı bulmak için kimin hasta olduğu gerekmiyordu. İşe yetecek kadar veri paylaştın, fazlasını değil.",
        bakis: {
          sakin: "Acele, veriyi korumayı atlamak için bir neden olmadı.",
          neden: "Logda adın hiç olmaması daha iyidir. Kalıcı çözüm, maskelemeyi logu yazan koda koymaktır.",
          kvkk: "Eşleşme listesi sende durdukça bu veri hâlâ kişiseldir. Maskeleme riski azaltır, sıfırlamaz.",
        },
      }
    : {
        dakika: 1,
        neOldu: "Log bir dakikada kanala düştü. 40 kişi, hangi hastanın hangi polikliniğe gittiğini gördü.",
        nedenOldu:
          "Ad ile poliklinik yan yana gelince sağlık verisi olur. KVKK bunu özel nitelikli sayar. Yetkisi olmayanlara açıldığı için bu bir veri ihlalidir.",
        bakis: {
          sakin: "Mesajı silebilirsin ama görülmüş olmasını geri alamazsın.",
          neden: "Log bir hata ayıklama aracıdır, ama içindeki veri yüzünden aynı zamanda bir veri tabanıdır.",
          kvkk: "İhlalin Kişisel Verileri Koruma Kurulu'na 72 saat içinde, etkilenen hastalara da makul sürede bildirilmesi gerekir.",
        },
      };
}
