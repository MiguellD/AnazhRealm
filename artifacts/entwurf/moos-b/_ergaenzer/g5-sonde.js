// fünfter Gang: Sonde in der Seite (eigener Tab, eigener Dienst _werkzeug/dienst.cjs). Baut mit WELT.KERN.build/zeichne (das Werk des
// Studios wird verborgen), liest die Szene linear (ohne Nachlauf) und vergleicht Fläche mit Trieben gegen dieselbe Fläche als Körper.
//   await import('/artifacts/entwurf/moos-b/_ergaenzer/g5-sonde.js?' + Date.now())  → window.P5
const THREE = await import('three/webgpu'); const TSL = await import('three/tsl');
const I = studio.intern, R = I.renderer, cam = I.camera, sc = I.scene;
document.getElementById('tafel').classList.add('zu');
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const P5 = (window.P5 = {
  THREE, TSL, g: null, rt: null, direkt: 0.54, box: [0.42, 0.54, 0.6, 0.6], n: 0.7,
  licht() {
    const s = I.K.sonneRicht.value.clone().normalize(); const e = cam.position.clone().sub(studio.kam.ziel).normalize();
    return { el: Math.asin(s.y), blick: Math.acos(Math.max(-1, Math.min(1, e.y))), phase: Math.acos(Math.max(-1, Math.min(1, s.dot(e)))), direkt: P5.direkt };
  },
  bau(o = {}) {
    if (P5.g) { sc.remove(P5.g); P5.g.traverse((x) => x.geometry && x.geometry.dispose()); P5.g = null; }
    if (studio.werk) studio.werk.visible = false;
    const p = Object.assign({}, studio.S.p); const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    const h = R.domElement.height, w = R.domElement.width;
    const auge = o.fern ? { pos: [0, 1e4, 0.0001], dir: [0, -1, 0], fov: cam.fov, aspekt: w / h, px: h, qualitaet: 1 } : { pos: cam.position.toArray(), dir: dir.toArray(), fov: cam.fov, aspekt: w / h, px: h, qualitaet: 1 };
    auge.licht = P5.licht();
    const K = WELT.KERN; const t0 = performance.now(); const bau = K.build(p, o.n ?? P5.n, false, auge); const ms = performance.now() - t0;
    if (o.fern) bau.schichten = bau.schichten.filter((s) => s.name === 'polster');
    const g = K.zeichne(bau, { THREE, TSL }); K.bewege(g, p); sc.add(g); P5.g = g; P5.bau_ = bau;
    return { ms: Math.round(ms), dreiecke: bau.dreiecke, fern: bau.stoffFern && bau.stoffFern.farbe.map((v) => +v.toFixed(4)) };
  },
  async lies2(sonne = true, himmel = true, b = P5.box) {
    const w = R.domElement.width, h = R.domElement.height;
    if (!P5.rt || P5.rt.width !== w || P5.rt.height !== h) P5.rt = new THREE.RenderTarget(w, h, { type: THREE.FloatType });
    if (studio.werk) studio.werk.visible = false;
    const si = I.sonne.intensity, hi = I.himmelLicht.intensity, ei = sc.environmentIntensity;
    if (!sonne) I.sonne.intensity = 0; if (!himmel) { I.himmelLicht.intensity = 0; sc.environmentIntensity = 0; }
    R.setRenderTarget(P5.rt); R.render(sc, cam); await R.backend.device.queue.onSubmittedWorkDone(); await warte(150); R.render(sc, cam); R.setRenderTarget(null);   // zweimal: neue Stoffe übersetzen im ersten Bild
    I.sonne.intensity = si; I.himmelLicht.intensity = hi; sc.environmentIntensity = ei;
    P5.px = await R.readRenderTargetPixelsAsync(P5.rt, 0, 0, w, h); P5.w = w; P5.h = h;
    return b ? P5.mittel(b).map((v) => +v.toFixed(4)) : null;
  },
  mittel(box, px = P5.px) {
    const w = P5.w, h = P5.h; let s = [0, 0, 0], n = 0;
    for (let y = Math.floor(box[1] * h); y < box[3] * h; y++) for (let x = Math.floor(box[0] * w); x < box[2] * w; x++) { const i = (y * w + x) * 4; s[0] += px[i]; s[1] += px[i + 1]; s[2] += px[i + 2]; n++; }
    return s.map((v) => v / n);
  },
  // Streuung der Helligkeit auf der Größe eines Triebs: Mittel in Kacheln von k×k Pixeln, Standardabweichung über die Kacheln / Mittel
  korn(box, k, px = P5.px) {
    const w = P5.w, h = P5.h, L = []; k = Math.max(1, Math.round(k));
    for (let y0 = Math.floor(box[1] * h); y0 + k <= box[3] * h; y0 += k) for (let x0 = Math.floor(box[0] * w); x0 + k <= box[2] * w; x0 += k) {
      let s = 0; for (let y = y0; y < y0 + k; y++) for (let x = x0; x < x0 + k; x++) { const i = (y * w + x) * 4; s += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]; } L.push(s / (k * k));
    }
    const m = L.reduce((a, b) => a + b, 0) / L.length; return Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / L.length) / m;
  },
  pxTrieb() { const d = WELT.KERN.derive(studio.S.p); const dist = cam.position.distanceTo(studio.kam.ziel); return d.s / (2 * dist * Math.tan((cam.fov * Math.PI) / 360)) * R.domElement.height; },
  pose(abst, pol, ziel = [0, 0.1, 0]) { const k = studio.kam; k.abst = abst; k.pol = pol; k.ziel.set(...ziel); },
  async probe(o = {}) {
    P5.bau({ n: o.n }); await warte(400); const mit = await P5.lies2(); P5.pxM = P5.px;
    P5.bau({ n: o.n, fern: true }); await warte(400); const k = await P5.lies2(); P5.pxK = P5.px;
    const kp = P5.pxTrieb(); const kornM = P5.korn(P5.box, kp, P5.pxM), kornK = P5.korn(P5.box, kp, P5.pxK);
    return { mit, koerper: k, abw: k.map((v, i) => Math.round(100 * (v / mit[i] - 1))), pxTrieb: +kp.toFixed(2), kornTriebe: +kornM.toFixed(3), kornKoerper: +kornK.toFixed(3), kornAbw: Math.round(100 * (kornK / kornM - 1)) };
  },
  async typ(n) { const b = [...document.querySelectorAll('#typen button')].find((x) => x.textContent === n); b.click(); await warte(1500); },
  async bild(datei) { if (studio.werk) studio.werk.visible = false; return studio.blick(datei); },
});
