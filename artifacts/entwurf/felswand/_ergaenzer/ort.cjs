// ort.cjs — der Ursachen-Satz w eines Orts der Welt (dieselbe Rechnung wie nerv.cjs §2): ort(samen, b, l) → w für WELT.bindung
const fs = require("fs"), path = require("path");
const WURZEL = "C:/Users/micha/AnazhRealm-mp";
let C = null;
module.exports = function ort(samen, b, l, naehe) {
  if (!C) { const H = require(path.join(WURZEL, "scripts/lib/asset-worker-harness.cjs")), lies = (d) => fs.readFileSync(path.join(WURZEL, d), "utf8"); C = H.kernAusText([lies("vendor/simplex-noise.js"), lies("samen-core.js"), lies("planet-core.js"), lies("gelaende-core.js")]); }
  const P = C.__planetCore, GK = C.__gelaendeCore, og = GK.ortGesetz(), R = Math.PI / 180;
  const plan = P.planetPlan(samen, P.PLANET_ERDE), S = P.planetScheibe(plan, 0), pt = {};
  P.planetPunkt(S, b * R, l * R, 16, pt);
  const o = P.planetOrt(S, b * R, l * R, og, undefined, plan), wi = o.wildnis;
  const gestein = GK.ortGestein(pt, o.krusteAlterMa), m = Math.hypot(wi.streichC, wi.streichS);
  const fall = m > 0 ? Math.atan2(wi.streichS, wi.streichC) / 2 + Math.PI / 2 : 0;
  const h = (k) => { const x = Math.sin((b * 12.9898 + l * 78.233 + k * 37.719) * 43758.5453); return x - Math.floor(x); };
  return {
    gestein, saat: Math.floor(h(1) * 999999), breite: b, hoeheM: Math.min(6000, pt.hoeheM), schwere: 9.81, faltung: wi.faltung || 0,
    fallAzimut: (((fall / R) % 360) + 360) % 360, wandRichtung: 360 * h(2), kliffWinkel: 74, tSommer: o.klima.sommer, tWinter: o.klima.winter,
    regenMm: o.regenMm, seegang: 0.5 + 2 * h(3), zeitKa: 0, hebungEndeMa: pt.orogenAktiv ? 0 : pt.orogenStaerke > 0.05 ? pt.orogenAlterMa : Math.min(600, o.krusteAlterMa),
    vereist: o.eis && o.eis.zeit ? 1 : 0, alter: 20 + 4000 * h(4) * h(4), saison: h(5), uhr: 0.25 + 0.5 * h(6), gezeit: 2 * h(7) - 1, wetter: h(8), naehe: naehe || [8, 30, 120, 400][Math.floor(4 * h(9))],
  };
};
