// DIE BÜHNE DES ZERFALLS (einbauer2 13.12., D4/Leib) — der freie Entwurf artifacts/entwurf/zerfall wird das Tier-Studio: das
// Gesetzbuch zahlengleich im Kern (tetrapoda-core.js ZERFALL: Leib, Fell, Verwesung, Eier, Maden, Fliegen, Boden, Krümel, Streu),
// seine Netze und Stoffe baut der BAUER des Entwurfs (entwurf-zerfall.js, aus index.html gesogen — derselbe, den die Welt am Leichnam
// ruft), hier stehen nur das Licht
// (Abendsonne durch Kronenlücken: kronenLuecken als Lochkamera-Gesetz, Himmel, Umgebung des Kronendachs) und die Kamera (duenneLinse,
// filmKorn) auf dem Renderer des Studios. Die Töne der Verwesung liest der Stoff aus dem Kern (KADAVER_TON — derselbe Satz wie der
// Stempel der Welt kadaverFarbe). Die Eingänge sind die Namen der Welt (ZERFALL.PARAMETER, kadaverParameter).
// Griffe: kadaverBuehne(p) · kadaverBuehne({aus: true}) · kadaverBild(o) · kadaverMessen(n) · kadaverStueck(i, n)
import * as THREE from 'three/webgpu';
import { Fn, attribute, uniform, float, vec2, vec3, vec4, mix, smoothstep, clamp, saturate, abs, max, pow, exp, dot, normalize, length, fract,
  positionWorld, normalWorld, cameraPosition, uv, instancedBufferAttribute, mx_noise_float, mx_fractal_noise_float, mx_worley_noise_float,
  pass, screenUV, screenSize, perspectiveDepthToViewZ, hash, oneMinus, sin } from 'three/tsl';

import { bauer } from './entwurf-zerfall.js';
const warte = () => new Promise((r) => { const t = () => (window.STUDIO && window.renderer && window.__tetrapodaCore ? r() : setTimeout(t, 100)); t(); });
await warte();
await window.STUDIO.steht;
const Z = window.__tetrapodaCore.ZERFALL;
const derive = Z.derive, PARAMETER = Z.PARAMETER;
const renderer = window.renderer;
const such = new URLSearchParams(location.search);
let P = Z.szene();
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
const camera = new THREE.PerspectiveCamera(27, 16 / 9, 0.05, 20);
const KAM0 = { pos: new THREE.Vector3(0.05, 0.66, 0.31), ziel: new THREE.Vector3(0.01, 0.02, 0.01) }, KAM = { pos: KAM0.pos.clone(), ziel: KAM0.ziel.clone() };
camera.position.copy(KAM.pos); camera.lookAt(KAM.ziel);

// ---- Licht: tiefe Abendsonne durch Unterwuchs (Sonnenflecken), Himmel durch das Kronendach ----
const SONNE = new THREE.Vector3(-2.2, 1.25, 0.55).normalize(); // ~29° Höhe, von links, streifend
const sonne = new THREE.SpotLight(new THREE.Color(1.0, 0.8, 0.6), 7.5, 0, 0.19, 0.0, 0);
sonne.position.copy(SONNE.clone().multiplyScalar(3.2)).add(new THREE.Vector3(0.0, 0, 0));
sonne.target.position.set(0, 0, 0);
sonne.castShadow = true;
sonne.shadow.mapSize.set(4096, 4096);
sonne.shadow.camera.near = 2.0; sonne.shadow.camera.far = 4.6;
sonne.shadow.bias = -0.00004; sonne.shadow.normalBias = 0.0004; sonne.shadow.radius = 2.5;
scene.add(sonne, sonne.target);
const U = {
  fleckSkala: uniform(2 * 3.2 * Math.tan(0.19)), halbschatten: uniform(0.06),
  gruen: uniform(0), marmor: uniform(0), dunkel: uniform(0), insel: uniform(0), inselR: uniform(0.05),
  sonneRichtung: uniform(SONNE.clone()), sonneFarbe: uniform(new THREE.Color(1.0, 0.8, 0.6)), sonneStaerke: uniform(7.5),
  fokus: uniform(0.7), belichtung: uniform(parseFloat(such.get('belichtung') || '1.0')), cocSkala: uniform(1), near: uniform(camera.near), far: uniform(camera.far),
};
// Gesetz: Sonnenflecken sind Lochkamera-Bilder der Sonnenscheibe (0.53°) — Rand-Halbschatten = H·tan(0.53°)
const kronenLuecken = Fn(([lc]) => {
  const p = lc.xy.sub(0.5).mul(U.fleckSkala);
  const lichtung = oneMinus(smoothstep(float(0.17).sub(U.halbschatten.mul(0.5)), float(0.17).add(U.halbschatten.mul(0.5)), length(p.sub(vec2(0.0, -0.01)).mul(vec2(1.0, 1.1)))));
  const z1 = mx_worley_noise_float(p.mul(9.0).add(vec2(3.1, 1.7)));
  const z2 = mx_worley_noise_float(p.mul(17.0).add(vec2(8.3, 4.2)));
  const f1 = oneMinus(smoothstep(float(0.18), float(0.18).add(U.halbschatten.mul(9.0)), z1)).mul(0.55);
  const f2 = oneMinus(smoothstep(float(0.16), float(0.16).add(U.halbschatten.mul(17.0)), z2)).mul(0.3);
  const s = max(lichtung, max(f1, f2));
  return mix(vec3(0.045, 0.06, 0.035), vec3(1.0), s);
});
sonne.colorNode = kronenLuecken;
const himmel = new THREE.HemisphereLight(new THREE.Color(0.5, 0.62, 0.72), new THREE.Color(0.1, 0.075, 0.05), 0.8);
scene.add(himmel);

// Umgebung fürs Spiegeln: Kronendach mit Lücken über, Stämme am Horizont
{
  const umwelt = new THREE.Scene();
  const mat = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide });
  mat.colorNode = Fn(() => {
    const d = normalize(positionWorld);
    const laub = mx_fractal_noise_float(d.mul(7.0), 4, 2.0, 0.5);
    const luecke = smoothstep(0.08, 0.3, laub).mul(smoothstep(0.1, 0.6, d.y));
    const himmelF = vec3(0.75, 0.85, 1.0).mul(1.6);
    const blatt = vec3(0.025, 0.05, 0.02);
    const stamm = vec3(0.03, 0.026, 0.022);
    const oben = mix(blatt, himmelF, luecke);
    const c = mix(stamm, oben, smoothstep(-0.05, 0.25, d.y));
    const sonnenScheibe = smoothstep(0.995, 0.999, dot(d, U.sonneRichtung)).mul(40.0);
    return c.add(vec3(1.0, 0.75, 0.5).mul(sonnenScheibe));
  })();
  umwelt.add(new THREE.Mesh(new THREE.SphereGeometry(10, 64, 32), mat));
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(umwelt, 0.0).texture;
  scene.environmentIntensity = 0.45;
}

// ---- Aufbau: der BAUER des Entwurfs (entwurf-zerfall.js — dieselbe Bühne mit ihren Stoffen, die die Welt am Leichnam zieht;
// die Stoffe stehen EINMAL dort, hier tragen Licht, Umgebung und Kamera des Studios sie) ----
let welt = null;
function naeheJetzt(L) { // Pixel, die der Leib füllt
  const dist = camera.position.distanceTo(KAM.ziel);
  return L / (2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) * renderer.domElement.height;
}
async function aufbauen() {
  const t0 = performance.now();
  if (welt) { welt.gruppe.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); scene.remove(welt.gruppe); }
  const naehe = parseFloat(such.get('naehe') || '0') || naeheJetzt(derive(P).L);
  const { gruppe, fenster } = await bauer({ kern: Z, p: P, suche: '?naehe=' + naehe });
  const B = fenster.ZERFALL.welt().B;
  scene.add(gruppe);
  U.halbschatten.value = B.d.halbschatten;
  welt = { gruppe, B, ms: performance.now() - t0, naehe };
  tafel();
  return welt;
}

// ---- Bild: Linse und Korn ----
const pipeline = new THREE.RenderPipeline(renderer);
// der Szenen-Pass mit 4 Abtastungen: der Entwurf erbte sie vom Renderer (antialias: true → renderer.samples 4), der Renderer des
// Studios zeichnet ohne (TRAA der Welt) — die Kanten des Fells brauchen sie
const szenePass = pass(scene, camera, { samples: 4 });
const bildT = szenePass.getTextureNode('output');
const tiefeT = szenePass.getTextureNode('depth');
const sichtZ = Fn(([q]) => perspectiveDepthToViewZ(tiefeT.sample(q).x, U.near, U.far).negate());
// Gesetz: dünne Linse — Zerstreuungskreis c = A·f·|z−z_f| / (z·(z_f−f)), Blende f/5.6, Vollformat
const duenneLinse = Fn(() => {
  const q0 = screenUV;
  const z = sichtZ(q0);
  const coc = abs(z.sub(U.fokus)).div(z).mul(U.cocSkala).min(14.0);
  const px = vec2(1.0).div(screenSize);
  const summe = bildT.sample(q0).rgb.toVar();
  const gew = float(1).toVar();
  for (let i = 0; i < 28; i++) {
    const r = Math.sqrt((i + 0.5) / 28), a = i * 2.399963;
    const off = vec2(Math.cos(a) * r, Math.sin(a) * r);
    const qi = q0.add(off.mul(coc).mul(px));
    const zi = sichtZ(qi);
    const ci = abs(zi.sub(U.fokus)).div(zi).mul(U.cocSkala).min(14.0);
    const w = saturate(ci.sub(coc.mul(r)).add(1.0)).mul(saturate(coc.sub(0.4)));
    summe.addAssign(bildT.sample(qi).rgb.mul(w));
    gew.addAssign(w);
  }
  return summe.div(gew);
});
const filmKorn = Fn(([c]) => {
  const pk = screenUV.mul(screenSize);
  const g = hash(pk.x.add(pk.y.mul(4096.0))).sub(0.5);
  const lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  const vign = oneMinus(pow(length(screenUV.sub(0.5).mul(vec2(1.0, 0.75))).mul(1.32), 2.4).mul(0.55));
  return c.mul(vign).mul(float(1.0).add(g.mul(0.09).mul(oneMinus(smoothstep(0.0, 0.6, lum)).add(0.25))));
});
// die Ausgabe des Entwurfs (ACES, Belichtung 1, sRGB) als eigener Knoten: der Renderer des Studios trägt die Tonkurve und
// Belichtung der Hülle (eigene Kurve, Belichtung 3,6), die Bühne des Zerfalls zeichnet unter ihrem eigenen Licht
const { toneMapping: tonKurve, workingToColorSpace: zumSchirm } = THREE.TSL;
if (typeof tonKurve !== "function" || typeof zumSchirm !== "function") throw new Error("kadaver.js: TSL toneMapping/workingToColorSpace fehlt (r184-Bundle?)");
pipeline.outputColorTransform = false;
pipeline.outputNode = vec4(zumSchirm(tonKurve(THREE.ACESFilmicToneMapping, U.belichtung, filmKorn(duenneLinse())), THREE.SRGBColorSpace).rgb, 1.0);

function linse() {
  const w = renderer.domElement.width, hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.aspect);
  const f = 18 / Math.tan(hfov / 2) / 1000, N = 5.6, A = f / N; // m
  const zf = camera.position.distanceTo(new THREE.Vector3(0.08, 0.05, 0.0));
  U.fokus.value = zf; U.cocSkala.value = (A * f / (zf - f)) / 0.036 * w;
}


// ---- Die Bühne im Studio: der Zerfall zeichnet auf dem Renderer des Studios, solange er steht (der Takt der Hülle ruht) ----
let alt = null;
function tafel() {
  const d = welt.B.d, S = welt.B.schichten;
  let el = document.getElementById('kadaverTafel');
  if (!el) { el = document.createElement('div'); el.id = 'kadaverTafel'; el.style.cssText = 'margin-top:6px;font-family:monospace;font-size:10px;color:#ccaa66'; (document.getElementById('ui') || document.body).appendChild(el); }
  el.textContent = d.gattung + ' · ' + d.stufeName + ' · ' + d.ADD.toFixed(0) + ' ADD · Gelege ' + d.gelege.length + ' · Eier ' + S.eier.gesamt + ' · Maden ' + S.maden.n + ' · Fliegen ' + S.fliegen.n + ' · Haare ' + S.haare.n;
}
function anschalten() {
  if (alt) return;
  alt = { tm: renderer.toneMapping, tb: renderer.toneMappingExposure, sm: renderer.shadowMap.enabled, st: renderer.shadowMap.type, pr: renderer.getPixelRatio(), cs: renderer.outputColorSpace };
  renderer.setAnimationLoop(null);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(1);
  const ui = document.getElementById('ui'); if (ui) ui.style.opacity = '0.9';
}
function abschalten() {
  if (!alt) return;
  if (welt) { welt.gruppe.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); scene.remove(welt.gruppe); welt = null; }
  renderer.toneMapping = alt.tm; renderer.toneMappingExposure = alt.tb; renderer.shadowMap.enabled = alt.sm; renderer.shadowMap.type = alt.st;
  renderer.outputColorSpace = alt.cs; renderer.setPixelRatio(alt.pr); renderer.setSize(innerWidth, innerHeight);
  alt = null;
  renderer.setAnimationLoop(() => window.STUDIO.schritt && window.STUDIO.schritt(1 / 60));
}
function groesse(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
function zeichnen() { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; if (renderer.getPixelRatio() !== 1) renderer.setPixelRatio(1); linse(); pipeline.render(); }
// die Parameter: jeder Name aus ZERFALL.PARAMETER (gattung, stunden, temperatur, feuchte, masse, alterWochen, haarDichte, tageszeit,
// kornBoden, kronenHoehe, saat) oder add (Grad-Tage: stunden = add·24/temperatur) — oder welt: die Eingänge der Welt (kadaverParameter)
function setzen(o) {
  P = o.welt ? Z.kadaverParameter(o.welt) : Object.assign(Z.szene(), o.basis || {});
  for (const e of PARAMETER) if (o[e.name] != null) P[e.name] = o[e.name];
  if (o.add != null) P.stunden = o.add * 24 / Math.max(1e-6, P.temperatur);
  // die Kamera des Entwurfs (KAM0); kamera: 'leib' rückt sie mit der Länge des Leibs gegen die der Szene, {pos, ziel} setzt sie
  KAM.pos.copy(KAM0.pos); KAM.ziel.copy(KAM0.ziel);
  if (o.kamera === 'leib') { const s = derive(P).L / derive(Z.szene()).L; KAM.pos.multiplyScalar(s); KAM.ziel.multiplyScalar(s); }
  else if (o.kamera) { KAM.pos.fromArray(o.kamera.pos); KAM.ziel.fromArray(o.kamera.ziel); }
  camera.position.copy(KAM.pos); camera.lookAt(KAM.ziel);
}
window.kadaverBuehne = async function (o = {}) {
  if (o.aus) { abschalten(); return 'aus'; }
  anschalten(); setzen(o);
  groesse(o.w || innerWidth, o.h || innerHeight);
  await aufbauen(); await renderer.compileAsync(scene, camera); zeichnen();
  const d = welt.B.d, S = welt.B.schichten;
  welt.gruppe.userData.werk = { kind: 'zerfall', preset: d.gattung, seed: d.saat }; // das Werk des Reiters ist die Bühne des Bauers
  // die Bühne zeichnet sich selbst in der Pose K des Studios (Licht, Umgebung, Linse dieser Bühne; der Bildschuss rahmt sonst die Hülle)
  welt.gruppe.userData.zeichne = (K) => { camera.position.copy(K.position); camera.quaternion.copy(K.quaternion); camera.fov = K.fov; camera.aspect = K.aspect; camera.updateProjectionMatrix(); zeichnen(); return true; }; // prettier-ignore
  window.__g = welt.gruppe;
  return { kind: 'zerfall', preset: d.gattung, seed: d.saat, gattung: d.gattung, stufe: d.stufeName, ADD: +d.ADD.toFixed(1), L: +d.L.toFixed(3), k: +d.k.toFixed(3), gelege: d.gelege.length, eier: S.eier.n, maden: S.maden.n, fliegen: S.fliegen.n, haare: S.haare.n, kruemel: S.kruemel.n, naehe: Math.round(welt.naehe), aufbauMs: Math.round(welt.ms) };
};
// EIN Feld der Bühne (w × h, wie der Entwurf speichert: 1920 × 1080, naehe aus dem Schirm) — es liegt als Bild unter seinem Platz i
window.__kadaverFelder = [];
window.kadaverFeld = async function (i, o = {}, w = 1920, h = 1080) {
  anschalten(); setzen(o); groesse(w, h);
  await aufbauen(); await renderer.compileAsync(scene, camera);
  zeichnen(); await new Promise((r) => setTimeout(r, 60)); zeichnen();
  const blob = await new Promise((r) => renderer.domElement.toBlob(r, 'image/png'));
  const d = welt.B.d, S = welt.B.schichten;
  window.__kadaverFelder[i] = { blob, text: (o.titel ? o.titel + ' · ' : '') + d.gattung + ' · ' + d.ADD.toFixed(0) + ' ADD · ' + d.stufeName + ' · Saat ' + d.saat + ' · Feuchte ' + d.p.feuchte + ' · ' + d.p.masse + ' kg · Eier ' + S.eier.n + ' · Maden ' + S.maden.n + ' · Fliegen ' + S.fliegen.n };
  return { i, laenge: blob.size, text: window.__kadaverFelder[i].text };
};
// DAS BLATT: die liegenden Felder 0 … n−1 und optional das Zielbild daneben, je Feld fw × fh, in Spalten; Beschriftung unten links
window.kadaverBild = async function (o) {
  const fw = o.fw || 960, fh = o.fh || 540, sp = o.spalten || 2, felder = window.__kadaverFelder.slice(0, o.n).map((f) => ({ blob: f.blob, text: f.text }));
  if (o.neben) felder.push({ blob: await (await fetch(o.neben)).blob(), text: 'Zielbild ' + o.neben.split('/').slice(-3).join('/') });
  for (const f of felder) f.img = await createImageBitmap(f.blob);
  const zeilen = Math.ceil(felder.length / sp), c = document.createElement('canvas'); c.width = fw * Math.min(sp, felder.length); c.height = fh * zeilen;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  felder.forEach((f, i) => { const x = (i % sp) * fw, y = Math.floor(i / sp) * fh; g.drawImage(f.img, x, y, fw, fh); g.font = Math.round(fh / 34) + 'px monospace'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, y + fh - fh / 22, fw, fh / 22); g.fillStyle = '#f0e6d0'; g.fillText(f.text, x + 8, y + fh - fh / 80); });
  const bl = await new Promise((r) => c.toBlob(r, 'image/png'));
  window.__kadaverBlatt = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(bl); });
  return { laenge: window.__kadaverBlatt.length, breite: c.width, hoehe: c.height };
};
// DER VERGLEICH mit dem Zielbild (Feld i gegen das Bild unter neben, gleiche Größe): mittlere Abweichung je Kanal in 1/255, der Anteil
// der Pixel mit mehr als 8/255 und mehr als 24/255 im größten Kanal, die mittlere Helligkeit beider
window.kadaverVergleich = async function (i, neben) {
  const a = await createImageBitmap(window.__kadaverFelder[i].blob), b = await createImageBitmap(await (await fetch(neben)).blob());
  const w = b.width, h = b.height, lies = (bm) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(bm, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const A = lies(a), B = lies(b); let s = [0, 0, 0], ueber8 = 0, ueber24 = 0, hA = 0, hB = 0; const n = w * h;
  for (let k = 0; k < A.length; k += 4) { let m = 0; for (let c = 0; c < 3; c++) { const d = Math.abs(A[k + c] - B[k + c]); s[c] += d; if (d > m) m = d; } if (m > 8) ueber8++; if (m > 24) ueber24++; hA += A[k] + A[k + 1] + A[k + 2]; hB += B[k] + B[k + 1] + B[k + 2]; }
  return { breite: w, hoehe: h, mittelR: +(s[0] / n).toFixed(2), mittelG: +(s[1] / n).toFixed(2), mittelB: +(s[2] / n).toFixed(2), ueber8: +(100 * ueber8 / n).toFixed(2) + ' %', ueber24: +(100 * ueber24 / n).toFixed(2) + ' %', hellStudio: +(hA / n / 3).toFixed(2), hellZiel: +(hB / n / 3).toFixed(2) };
};
window.kadaverStueck = (i, n) => window.__kadaverBlatt.slice(i * n, (i + 1) * n);
// DIE KOSTEN am Schirm: Dreiecke und Aufrufe des Bilds (Schattenpass eingeschlossen), ms je Bild bis die GPU fertig ist
window.kadaverMessen = async function (n = 20) {
  const info = renderer.info; info.autoReset = true; zeichnen();
  const dreiecke = info.render.triangles, aufrufe = info.render.drawCalls ?? info.render.calls;
  const dev = renderer.backend && renderer.backend.device, t0 = performance.now();
  for (let i = 0; i < n; i++) { zeichnen(); if (dev) await dev.queue.onSubmittedWorkDone(); }
  const S = welt.B.schichten, ms = (performance.now() - t0) / n;
  const vt = (a) => a.index.length / 3;
  return { dreiecke, aufrufe, msJeBild: +ms.toFixed(2), breite: renderer.domElement.width, hoehe: renderer.domElement.height, naehe: Math.round(welt.naehe),
    schichten: { leib: S.leib.dreiecke, boden: S.boden.dreiecke, streu: S.streu.dreiecke, haare: S.haare.n, eier: S.eier.n, maden: S.maden.n, fliegen: S.fliegen.n, kruemel: S.kruemel.n },
    vorlagen: { haar: vt(welt.B.vorlagen.haar), ei: vt(welt.B.vorlagen.ei), made: vt(welt.B.vorlagen.made), fliege: vt(welt.B.vorlagen.fliege), fluegel: vt(welt.B.vorlagen.fluegel), kruemel: vt(welt.B.vorlagen.kruemel) } };
};
