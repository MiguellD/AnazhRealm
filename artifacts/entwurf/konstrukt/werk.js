// Werker — ein Web Worker je Kern-Faden. Die Kerne sind reine Funktionen (Zahlen hinein, Typed Arrays heraus): sie laufen hier,
// der Bildtakt im Haupt-Faden hält nie an, egal wie groß eine Scheibe des Kerns ist. Die Teile wandern ohne Kopie zurück (transfer).
globalThis.__FLACH = /flach=1/.test(location.search); importScripts('bauteil.js', 'stecker/sockel-recht.js', 'stecker/boden.js', 'stecker/hain.js', 'stecker/wald.js', 'stecker/tal.js', 'stecker/zerfall.js');
const kerne = {}, welten = new Map();
async function kern(n) {
  if (!kerne[n]) { const st = STECKER[n]; kerne[n] = { bauteil: st, K: BAUTEIL.steckeKern(await (await fetch(st.quelle)).text(), st.exporte) }; }
  return kerne[n];
}
onmessage = async (e) => {
  const m = e.data;
  const boden = await kern('boden'), g = await kern(m.gesetz);
  let W = welten.get(m.adrQ);
  if (!W) { W = SOCKEL_RECHT.welt(BAUTEIL, boden, BAUTEIL.ausSuche(m.adrQ)); welten.set(m.adrQ, W); if (welten.size > 3) welten.delete(welten.keys().next().value); }
  W.pxProMeter = m.px;
  const t0 = performance.now(), gen = g.bauteil.bau(g.K, m.p, m.kachel, m.stufe, W), teile = [], scheiben = [];
  for (;;) { const t = performance.now(), r = gen.next(); scheiben.push(performance.now() - t); if (r.value) teile.push(...[].concat(r.value)); if (r.done) break; }
  const bufs = new Set();
  const sammle = (o) => { for (const v of Object.values(o)) { if (ArrayBuffer.isView(v)) bufs.add(v.buffer); else if (Array.isArray(v) && ArrayBuffer.isView(v[0])) bufs.add(v[0].buffer); else if (v && typeof v === 'object' && !Array.isArray(v)) sammle(v); } };
  teile.forEach(sammle);
  postMessage({ id: m.id, teile, scheiben, ms: performance.now() - t0 }, [...bufs]);
};
