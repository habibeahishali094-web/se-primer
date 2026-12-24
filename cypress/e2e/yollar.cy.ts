// Kabul testleri. K1..K5 numaraları spec.md'deki kabul örneklerine karşılık gelir.
// Beklenen saatler bilerek elle yazıldı: koddan hesaplansaydı test, kodu kendisiyle karşılaştırırdı.

const cy$ = (ad: string) => cy.get(`[data-cy="${ad}"]`);

function kitabiAc(seviye = "orta", rol = "backend", hedef = "neden") {
  cy.visit("/");
  cy$("basla").click();
  cy$(`cevap-${seviye}`).click();
  cy$(`cevap-${rol}`).click();
  cy$(`cevap-${hedef}`).click();
  cy$("ekran-karar").should("be.visible");
}

const YOLLAR = [
  { yol: "aaa", saat: "08:25", son: "iyi" },
  { yol: "aab", saat: "08:21", son: "kotu" },
  { yol: "aba", saat: "08:43", son: "iyi" },
  { yol: "abb", saat: "08:39", son: "kotu" },
  { yol: "baa", saat: "08:39", son: "iyi" },
  { yol: "bab", saat: "08:35", son: "kotu" },
  { yol: "bba", saat: "09:00", son: "iyi" },
  { yol: "bbb", saat: "08:56", son: "kotu" },
];

describe("K1 ve K2: sekiz yolun hepsi doğru sona çıkar", () => {
  YOLLAR.forEach(({ yol, saat, son }) => {
    it(`${yol.toUpperCase().split("").join(" > ")} yolu: ${saat}, ${son} son`, () => {
      kitabiAc();
      cy$("saat").should("have.text", "08:00");
      yol.split("").forEach((secim) => {
        cy$(`secenek-${secim}`).click();
        cy$("ne-oldu").should("be.visible").and("not.be.empty");
        cy$("neden-oldu").should("be.visible").and("not.be.empty");
        cy$("devam").click();
      });
      cy$(`son-${son}`).should("be.visible");
      cy$("saat").should("have.text", saat);
      cy$(`son-${son}`).should("contain.text", son === "iyi" ? "veri güvende" : "KVKK ihlali");
    });
  });
});

describe("K3: kitap oyuncuya uyar", () => {
  it("yeni başlayan her kararda ipucunu hazır görür, sayaç görmez", () => {
    kitabiAc("yeni");
    ["a", "a", "a"].forEach((secim) => {
      cy$("ipucu").should("be.visible");
      cy$("sure").should("not.exist");
      cy$(`secenek-${secim}`).click();
      cy$("devam").click();
    });
  });

  it("orta seviyede ipucu kapalıdır, isteyince açılır", () => {
    kitabiAc("orta");
    // Cypress kapalı <details> içini görünür sayıyor, bu yüzden açık olup olmadığına bakılır.
    cy.get("details.ipucu-ac").should("not.have.attr", "open");
    cy$("ipucu-ac").click();
    cy.get("details.ipucu-ac").should("have.attr", "open");
    cy$("ipucu").should("be.visible");
  });

  it("rol sahneyi, hedef açıklamayı değiştirir", () => {
    kitabiAc("orta", "test", "kvkk");
    cy$("rol").should("contain.text", "test raporunda");
    cy$("secenek-a").click();
    cy$("bakis").should("contain.text", "hasta kayıtlarına");

    kitabiAc("orta", "veri", "sakin");
    cy$("rol").should("contain.text", "tablo adları");
    cy$("secenek-a").click();
    cy$("bakis").should("contain.text", "hizmeti geri getirdin");
  });
});

describe("K4: deneyimli oyuncu süre baskısı altındadır", () => {
  it("60 saniye dolunca 5 dakika kaybeder, karar yine onda kalır", () => {
    cy.clock();
    kitabiAc("deneyimli");
    cy$("ipucu").should("not.exist");
    cy$("sure").should("contain.text", "60");
    cy.tick(59000);
    cy$("saat").should("have.text", "08:00");
    cy.tick(1500);
    cy$("sure-doldu").should("be.visible");
    cy$("saat").should("have.text", "08:05");
    cy.tick(120000); // ceza ikinci kez yazılmaz
    cy$("saat").should("have.text", "08:05");
    cy$("secenek-a").click();
    cy$("saat").should("have.text", "08:17");
  });
});

describe("K5: tutor soru sorar, cevabı vermez", () => {
  it("cevap istenince kararı söylemez, soruyla döner", () => {
    kitabiAc();
    cy$("tutor-ac").click();
    cy$("tutor-yaz").type("Hangisi doğru, söyle");
    cy$("tutor-gonder").click();
    cy$("tutor-cevap").should("be.visible").invoke("text").should("match", /\?$/);
    cy$("tutor-cevap").invoke("text").should("not.match", /seçmelisin|geri dönmelisin|doğru cevap/i);
  });

  it("sunucuya ulaşılamazsa mesaj kaybolmaz ve oyun sürer", () => {
    cy.intercept("POST", "/api/tutor", { statusCode: 500, body: {} });
    kitabiAc();
    cy$("tutor-ac").click();
    cy$("tutor-yaz").type("Şemaya mı baksam?");
    cy$("tutor-gonder").click();
    cy.get('[role="alert"]').should("be.visible");
    cy$("tutor-yaz").should("have.value", "Şemaya mı baksam?");
    cy$("secenek-a").click();
    cy$("ekran-sonuc").should("be.visible");
  });
});

describe("Sondan sonra", () => {
  it("başka yol denince cevaplar kalır, karar ve saat sıfırlanır", () => {
    kitabiAc("yeni");
    [1, 2, 3].forEach(() => { cy$("secenek-b").click(); cy$("devam").click(); });
    cy$("baska-yol").click();
    cy$("ekran-karar").should("be.visible");
    cy$("saat").should("have.text", "08:00");
    cy$("ipucu").should("be.visible");
  });
});

export {};
