// v2 demo videosu, 60-90 saniye: aynı sahne, iki oyuncu, modelin iki farklı kararı.
// Video: cypress/videos/demo-v2.cy.ts.mp4

const cy$ = (ad: string) => cy.get(`[data-cy="${ad}"]`);
const oku = (sn: number) => cy.wait(sn * 1000);

function basla() {
  cy.visit("/?panel=1");
  oku(2);
  cy$("basla").click(); oku(1);
  cy$("cevap-deneyimli").click(); oku(0.8);
  cy$("cevap-backend").click(); oku(0.8);
  cy$("cevap-neden").click();
  cy$("panel").should("contain.text", "Model hazır");
}

it("Aynı sahne, iki oyuncu", () => {
  // 1. oyuncu: okumadan basıyor. Kitap araya giriyor, süre kalkıyor.
  basla(); oku(1.5);
  cy$("secenek-b").click(); oku(1);
  cy$("devam").click();
  cy$("mudahale").should("be.visible"); oku(9);
  cy$("secenek-a").click(); oku(3);

  // 2. oyuncu: düşünüyor ve açıklamayı okuyor. Kitap karışmıyor, süre işliyor.
  basla(); oku(14);
  cy$("secenek-a").click(); oku(14);
  cy$("devam").click();
  cy$("sure").should("be.visible");
  cy$("mudahale").should("not.exist"); oku(7);
  cy$("secenek-a").click(); oku(2);
});
