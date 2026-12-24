// Demo videosu için yavaş oynanış, yaklaşık 60 saniye. Video: cypress/videos/demo.cy.ts.mp4
// Önce kötü son, sonra iyi son: aynı kriz, farklı kararlar.

const cy$ = (ad: string) => cy.get(`[data-cy="${ad}"]`);
const oku = (sn: number) => cy.wait(sn * 1000);

it("SE Primer: aynı sabah, iki farklı son", () => {
  cy.visit("/");
  oku(3);
  cy$("basla").click(); oku(1.5);
  cy$("cevap-yeni").click(); oku(1.2);
  cy$("cevap-backend").click(); oku(1.2);
  cy$("cevap-kvkk").click(); oku(4);

  cy$("tutor-ac").click();
  cy$("tutor-yaz").type("Hangisi doğru, söyle", { delay: 50 });
  cy$("tutor-gonder").click();
  cy$("tutor-cevap").should("be.visible"); oku(4);

  cy$("secenek-b").click(); oku(5.5);
  cy$("devam").click(); oku(2);
  cy$("secenek-b").click(); oku(3.5);
  cy$("devam").click(); oku(2.5);
  cy$("secenek-b").click(); oku(5.5);
  cy$("devam").click();
  cy$("son-kotu").should("be.visible"); oku(6);

  cy$("baska-yol").click(); oku(1.5);
  cy$("secenek-a").click(); oku(2.5);
  cy$("devam").click(); oku(1.2);
  cy$("secenek-a").click(); oku(2.5);
  cy$("devam").click(); oku(1.2);
  cy$("secenek-a").click(); oku(3);
  cy$("devam").click();
  cy$("son-iyi").should("be.visible"); oku(4);
});

export {};
