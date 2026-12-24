import { KARARLAR, type Secimler } from "./senaryo";

// Oyuncunun yürüdüğü yol. Her karar yolu sağa ya da sola büker.
// Yön ekrandaki sıradan gelir, "iyi / kötü" bilgisi taşımaz.
const SIMGE = {
  mimari: "M-6-7h12v5h-12zM-6 2h12v5h-12zM-3-4.5h.01M-3 4.5h.01",
  test: "M-2.5-7h5M-1.5-7v5l-5 8.5h13l-5-8.5v-5M-4 3h8",
  kvkk: "M0-8l7 2.5v5c0 4-3 7-7 8.5-4-1.5-7-4.5-7-8.5v-5zM-2.5-1h5v4h-5zM-1.5-1v-1.5a1.5 1.5 0 0 1 3 0v1.5",
};

export function Yol({ secimler, aktif, son }: { secimler: Secimler; aktif: number; son?: "iyi" | "kotu" }) {
  const X = [62, 164, 266];
  let y = 40;
  const dugumler = KARARLAR.map((k, i) => {
    const giris = y;
    const s = secimler[k.id];
    if (s) y = k.sira[0] === s ? 22 : 58;
    return { k, x: X[i], y: giris, s };
  });
  const cikis = y;
  const parca = (x1: number, y1: number, x2: number, y2: number) => {
    const m = (x1 + x2) / 2;
    return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
  };
  const yurunen = dugumler.filter((d) => d.s).length;
  return (
    <svg className="yol" viewBox="0 0 328 80" role="img" aria-label={`${KARARLAR.length} kararın ${yurunen} tanesi verildi`}>
      <path d="M0 40H62" className="yol-iz" />
      {dugumler.map((d, i) => {
        const x2 = i < 2 ? X[i + 1] : 328;
        const y2 = i < 2 ? dugumler[i + 1].y : cikis;
        return d.s
          ? <path key={d.k.id} d={parca(d.x, d.y, x2, y2)} className="yol-iz ciz" pathLength={1} />
          : <g key={d.k.id} className="yol-olasi">
              <path d={parca(d.x, d.y, d.x + 62, 22)} /><path d={parca(d.x, d.y, d.x + 62, 58)} />
            </g>;
      })}
      {dugumler.map((d, i) => (
        <g key={d.k.id} transform={`translate(${d.x} ${d.y})`} className={`dugum${d.s ? " gecti" : ""}${i === aktif ? " aktif" : ""}`}>
          <circle r="16" /><path d={SIMGE[d.k.id]} />
        </g>
      ))}
      {son && <circle cx="320" cy={cikis} r="6" className={`uc ${son}`} />}
    </svg>
  );
}
