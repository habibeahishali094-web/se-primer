// v2 testleri. K6-K8 numaraları spec.md'deki kabul örnekleridir.
// Geçen haftanın regresyon testleri yollar.cy.ts içinde, model devredeyken değiştirilmeden koşar.
import parite from "../../tests/parite.json";

const cy$ = (ad: string) => cy.get(`[data-cy="${ad}"]`);

function kitabiAc(seviye: string) {
  cy.visit("/?panel=1");
  cy$("basla").click();
  cy$(`cevap-${seviye}`).click();
  cy$("cevap-backend").click();
  cy$("cevap-neden").click();
  cy$("panel").should("contain.text", "Model hazır");
}

describe("Diferansiyel test: tarayıcı ile Python aynı olasılığı verir", () => {
  parite.referans.forEach(({ girdi, p }) => {
    it(`girdi ${girdi.join(", ")}`, () => {
      cy.visit(`/?masa=1&g=${girdi.join(",")}`);
      cy$("p").should((el) => {
        expect(Math.abs(Number(el.text()) - p)).to.be.lessThan(parite.tolerans);
      });
    });
  });
});

describe("Model oyunun davranışını değiştirir", () => {
  it("K6: aceleci oyuncuda kitap araya girer, süre baskısı kalkar", () => {
    kitabiAc("deneyimli");
    cy$("sure").should("be.visible");
    cy$("mudahale").should("not.exist");
    cy$("secenek-b").click();
    cy$("devam").click();
    cy$("mudahale").should("be.visible");
    cy$("sure").should("not.exist");
    cy$("secenek-a").click();
    cy$("ne-oldu").should("be.visible");
  });

  it("K7: dikkatli oyuncuda aynı sahnede kitap araya girmez", () => {
    cy.clock();
    kitabiAc("deneyimli");
    cy.tick(20000);
    cy$("secenek-a").click();
    cy.tick(20000);
    cy$("devam").click();
    cy$("konu").should("have.text", "Test");
    cy$("p").should("be.visible");
    cy$("mudahale").should("not.exist");
    cy$("sure").should("be.visible");
  });

  it("model devredeyken en riskli yol yine doğru sona çıkar", () => {
    kitabiAc("orta");
    [1, 2, 3].forEach(() => { cy$("secenek-b").click(); cy$("devam").click(); });
    cy$("son-kotu").should("be.visible");
    cy$("saat").should("have.text", "08:56");
  });
});

describe("K8: model yoksa oyun durmaz", () => {
  it("model indirilemezse oyun v1 gibi biter", () => {
    cy.intercept("GET", "**/model.onnx", { statusCode: 404, body: "" });
    cy.visit("/?panel=1");
    cy$("basla").click();
    cy$("cevap-orta").click();
    cy$("cevap-test").click();
    cy$("cevap-sakin").click();
    cy$("panel").should("contain.text", "Model yok");
    [1, 2, 3].forEach(() => { cy$("secenek-b").click(); cy$("mudahale").should("not.exist"); cy$("devam").click(); });
    cy$("son-kotu").should("be.visible");
  });
});

describe("Veri toplama modu", () => {
  it("onaysız başlamaz, biten oyunu sayar, kitap araya girmez", () => {
    cy.visit("/?veri=1");
    cy$("aydinlatma").should("be.visible");
    cy$("basla").should("not.exist");
    cy$("veri-onay").click();
    cy$("basla").click();
    cy$("cevap-orta").click();
    cy$("cevap-test").click();
    cy$("cevap-sakin").click();
    [1, 2, 3].forEach(() => { cy$("secenek-b").click(); cy$("devam").click(); cy$("mudahale").should("not.exist"); });
    cy$("oyun-sayisi").should("contain.text", "1 / 5");
  });
});
