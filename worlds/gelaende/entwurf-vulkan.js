// DIE BÜHNE DES ENTWURFS vulkan — GESCHRIEBEN von `werkbank entwurf einbau vulkan` aus artifacts/entwurf/vulkan/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: gelaende-core.js VULKAN (wirt.kern).
// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).
import * as __THREE from 'three/webgpu';
import * as TSL from 'three/tsl';
export const KERN = {"entwurf":"vulkan","datei":"gelaende-core.js","ns":"VULKAN","namen":["PLANETEN","MAGMEN","ARTEN","PARAMETER","parameter","profil","derive","bau","hoeheMakro","lavaZustand","stromAn","build","augenblick","lehren","zeichne","JAHR","TAG","STD"],"sha":"e87340dd51e0"};
// DIE WAHL DER SEITE (entwurfWahl): Nebenlichter, Grund, Nebel, Auge und Umgebung als Zahlen an die EINE Bühne der Hülle (B.wahl) — der
// Entwurf trägt keine eigene Szene; das Studio stellt das Werk des Bauers auf die Bühne der Welt
export const WAHL = {"neben":[],"grund":null,"nebel":null,"auge":null,"umgebung":null};
// DER BAUER (die Art der Welt): die Seite auf einem stummen Renderer — was sie in ihre Szene legt (Gitter, Instanzen, Gruppen
// mit IHREN Stoffen), ohne Licht, Kamera und Linse; wirt.p setzt Parameter über die Vorgabe des Kerns (szene/standard)
export async function bauer(wirt) {
const __stumm = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => 0 : __stumm), apply: () => __stumm, construct: () => __stumm, set: () => true }); // prettier-ignore
const __szenen = [], Scene = class extends __THREE.Scene { constructor() { super(); __szenen.push(this); } };
const __kameras = [], PerspectiveCamera = class extends __THREE.PerspectiveCamera { constructor(...a) { super(...a); __kameras.push(this); } }; // prettier-ignore
// DIE NÄHE (Kosten je Nähe aus dem Kern): wirt.naehe (Pixel, die das Werk am Schirm des Wirts füllt) geht als Adresse `naehe` an die
// Seite; ohne sie misst die Seite an IHRER Kamera auf dem Schirm des Wirts — der stumme Renderer trägt dessen Maß, nie 0 (zerfall:
// naeheJetzt() las domElement.height = 0 → build(p, 0), die gröbste Stufe, 48 532 Dreiecke, der Streifen des Kleids zerfiel im Gitter)
const __schirm = { width: wirt.breite || globalThis.innerWidth || 1920, height: wirt.hoehe || globalThis.innerHeight || 1080, style: {}, toBlob: () => {}, addEventListener() {}, removeEventListener() {} }; // prettier-ignore
// er trägt auch das Koordinatensystem des Wirts (three r17x: die Kamera rechnet ihre Projektion für renderer.coordinateSystem; die Seite
// des Vulkans liest es, ein stummer Renderer ohne es ließ ihre Projektion ohne System)
// und sein Können: die höchste Anisotropie ist die der WebGPU-Spezifikation (W3C 2024, GPUSamplerDescriptor maxAnisotropy ≤ 16) — der
// stumme Wert 0 ließ die GPU jeden Sampler der Seite verwerfen (platz2 A138, aufzug: „Max anisotropy (0) is less than 1“)
const __kann = new Proxy({ getMaxAnisotropy: () => 16 }, { get: (o, k) => (k in o ? o[k] : __stumm[k]) }); // prettier-ignore
const __r = new Proxy(__stumm, { get: (t, k) => (k === 'domElement' ? __schirm : k === 'coordinateSystem' ? __THREE.WebGPUCoordinateSystem : k === 'capabilities' ? __kann : __stumm[k]) }); // prettier-ignore
if (wirt.naehe > 0) { const s = new URLSearchParams(wirt.suche || ''); s.set('naehe', String(wirt.naehe)); wirt = { ...wirt, suche: '?' + s }; } // prettier-ignore
// die Ziele des WebGL-Renderers (Würfel-, Bild- und Spiegel-Ziel, die Würfel-Kamera) zeichnen nur auf IHN — r163 trägt sie nicht mehr
// unter three/webgpu, die Seite brach am Konstruktor (B15a moos: `new WebGLCubeRenderTarget` → „is not a constructor“); sie sind stumm
// wie er, das Werk der Seite (Netze und Stoffe) baut weiter
const fenster = await seite(wirt, { WebGPURenderer: function () { return __r; }, RenderPipeline: function () { return __stumm; }, PostProcessing: function () { return __stumm; }, PMREMGenerator: function () { return __stumm; }, WebGLRenderTarget: function () { return __stumm; }, WebGLCubeRenderTarget: function () { return __stumm; }, CubeCamera: function () { return __stumm; }, __steuerung: function () { return __stumm; }, Scene, PerspectiveCamera }); // prettier-ignore
const gruppe = new __THREE.Group();
// nennt die Seite ihr Werk (userData.werk === true, wie die Maske es liest), ist nur das Werk die Gruppe — Boden, Gitter und Grund bleiben Bühne
// das Werk ist die ERSTE Szene der Seite (die, die sie zeichnet) — spätere sind Werkzeug (zerfall: die Spiegel-Umwelt, eine Kugel r 10 m
// für PMREMGenerator.fromScene; sie im Werk blähte die Kiste auf 36 m, das Studio rahmte eine Kugel statt des Leichnams)
// das erklärte Werk liegt, wo die Seite es hängt (zerfall: tier in g neben dem Boden, eine Ebene tief): der Sucher steigt bis zum ersten
// erklärten Knoten je Ast, attach hält seinen Ort in der Welt (Object3D.attach) — nur die Kinder der Szene zu lesen stellte den Boden mit
const __s0 = __szenen[0], __erkl = []; if (__s0) { __s0.updateMatrixWorld(true); (function __such(o) { for (const c of [...o.children]) c.userData && c.userData.werk === true ? __erkl.push(c) : __such(c); })(__s0); } // prettier-ignore
for (const o of __erkl) if (o.isMesh || o.isPoints || o.isLine || (o.isGroup && o.children.length)) gruppe.attach(o);
// DAS WERK OHNE ERKLÄRUNG (A128): nennt die Seite keines, gilt die Regel der Maske ihres Studio-Bilds (scripts/lib/werkbank-werk-baum.cjs
// ENTWURF_WERK, wortgleich; Jenks 1967: Boden ist, was über der größten Lücke > 3 liegt) — jedes Kind der Szene, das ein Netz des Werks
// trägt, tritt in EINE Gruppe mit userData.werk; Boden, Himmel, Gitter und Schilder bleiben Bühne. Ohne ein Netz des Werks bleibt die
// Gruppe leer, und die Welt sagt es (stamm/feld-dsl.js _entwurfBauen)
if (__s0 && !__erkl.length) { const __azE = 1; const wb=new __THREE.Box3(),wv=new __THREE.Vector3(),bx=new __THREE.Box3(),bodenAb=function bodenAb(stufen) { let luecke = 3; let ab = stufen.length; for (let i = 1; i < stufen.length; i++) { const q = stufen[i][1] > 0 ? stufen[i][0] / stufen[i][1] : Infinity; if (q > luecke && (stufen[i][2] ? 2 * i >= stufen.length : 2 * i > stufen.length)) (luecke = q), (ab = i); } return ab; },grundTraegt=function grundTraegt(g, r) { const e = 0.01 * Math.max(g.max.x - g.min.x, g.max.z - g.min.z); const um = r.min.x >= g.min.x - e && r.max.x <= g.max.x + e && r.min.z >= g.min.z - e && r.max.z <= g.max.z + e; return um && r.min.y - g.min.y > 0.25 * (g.max.y - g.min.y); },werkKiste=function werkKiste(T, wurzel, benannt, aus, boden) { const k = new T.Box3(); const b = new T.Box3(); const w = benannt || wurzel; if (!w) return k; w.updateMatrixWorld(true); const B = benannt || !boden ? null : boden(wurzel, null); w.traverseVisible((o) => { if (o.isMesh && !(B && B.has(o)) && !(aus && aus(o, benannt))) k.union(b.setFromObject(o)); }); return k; };const __azWerkKiste=(sc,werk)=>werkKiste({Box3:__THREE.Box3},sc,werk,__azWerkAus,__azBoden);const __azWerkAus=function(o,werk){if(o.isGridHelper||o.isSprite||o.isLine||o.isPoints)return true;if(!o.isMesh)return false;if(werk){let p=o;while(p&&p!==werk)p=p.parent;return!p}wb.setFromObject(o);wb.getSize(wv);const g=Math.max(wv.x,wv.y,wv.z);return g>40/__azE||(Math.min(wv.x,wv.y,wv.z)<0.02*g&&g>2/__azE)||!!(o.material&&o.material.side===__THREE.BackSide)};const __azBoden=function(sc,werk){const kand=[],rest=new __THREE.Box3(),B=new Set();if(werk)return B;sc.traverseVisible(o=>{if(!o.isMesh||__azWerkAus(o,werk))return;bx.setFromObject(o);bx.getSize(wv);const h=Math.max(wv.x,wv.z);kand.push([o,h,bx.clone(),wv.y<0.1*h])});kand.sort((a,b)=>a[1]-b[1]);const st=kand.map(k=>{rest.getSize(wv);const r=rest.isEmpty()?0:Math.max(wv.x,wv.z);rest.union(k[2]);return[k[1],r,k[3]]});const ab=bodenAb(st);for(let i=ab;i<kand.length;i++)B.add(kand[i][0]);if(ab>=2){const r=new __THREE.Box3();for(let i=0;i<ab-1;i++)r.union(kand[i][2]);if(grundTraegt(kand[ab-1][2],r))B.add(kand[ab-1][0])}return B}; __s0.updateMatrixWorld(true); const __B = __azBoden(__s0, null), __W = new __THREE.Group(), __raus = []; __W.userData.werk = true; for (const c of [...__s0.children]) { let n = 0; c.traverse((o) => { if (o.isMesh) (__B.has(o) || __azWerkAus(o, null) ? __raus.push(o) : n++); else if (o.isGridHelper || o.isSprite) __raus.push(o); }); if (n) __W.add(c); } for (const o of __raus) o.removeFromParent(); if (__W.children.length) gruppe.add(__W); } // prettier-ignore
// DAS LICHT IST DER BÜHNE (platz2 A138, aufzug: die Kabinen-Leuchte, ein PointLight im erklärten Werk, ließ die Bühne der Welt verweigern):
// ein Licht im Werk tritt aus — sein Glühen trägt der Stoff (emissive), Sonne und Nebenlichter trägt die EINE Bühne (WAHL)
{ const __l = []; gruppe.traverse((o) => { if (o.isLight) __l.push(o); }); for (const o of __l) o.removeFromParent(); } // prettier-ignore
// DIE EINHEIT DER SEITE (einheitDerSeite, „Einheit: 1 = 1 cm“): Meter je Einheit — die Welt spricht Meter (BIPM 2019) und stellt das Werk damit
gruppe.userData.einheit = 1;
gruppe.userData.werk = { kind: 'entwurf', preset: KERN.entwurf, seed: (wirt.p && wirt.p.saat) || 0 };
// DIE SICHT DER ADRESSE: die Kamera der Seite (Ort, Blick, Öffnung), wie der Entwurf sich selbst zeigt — das Ziel ist der Punkt
// ihrer Achse, der dem Mittelpunkt des Werks am nächsten liegt; das Studio rahmt das Werk dort (studioSeiteDesWerks)
const __k0 = __kameras[__kameras.length - 1];
if (__k0) { __k0.updateMatrixWorld(true); const b = new __THREE.Box3().setFromObject(gruppe), c = b.isEmpty() ? new __THREE.Vector3() : b.getCenter(new __THREE.Vector3()), d = __k0.getWorldDirection(new __THREE.Vector3()), z = __k0.position.clone().addScaledVector(d, Math.max(0.01, c.clone().sub(__k0.position).dot(d))); gruppe.userData.sicht = { ort: __k0.position.toArray(), ziel: z.toArray(), fov: __k0.fov }; } // prettier-ignore
return { gruppe, fenster };
}
async function seite(wirt, tausch) {
const __k = wirt.p ? Object.assign({}, wirt.kern, ...['szene', 'standard'].filter((n) => typeof wirt.kern[n] === 'function').map((n) => ({ [n]: () => Object.assign(wirt.kern[n](), wirt.p) }))) : wirt.kern; // prettier-ignore
const { PLANETEN, MAGMEN, ARTEN, PARAMETER, parameter, profil, derive, bau, hoeheMakro, lavaZustand, stromAn, build, augenblick, lehren, zeichne, JAHR, TAG, STD } = __k;
const __T = Object.assign({}, __THREE, tausch);
// DIE STEUERUNG DER SEITE IST STUMM (platz2 A138, aufzug: THREE.OrbitControls aus examples/js warf im Bauer): eine *Controls ist Eingabe
// der Maus an der Kamera der Seite, nie Werk — die Kamera des Wirts führt; jeder andere fehlende Name wirft weiter beim Namen
const THREE = new Proxy(__T, { get: (o, k) => (k in o || typeof k !== 'string' || !/Controls$/.test(k) ? o[k] : tausch.__steuerung) }); // prettier-ignore
// das Dokument der Seite: ihre Knöpfe und Regler sind stumm (jeder unbekannte Griff ein stummer Knoten), eine Leinwand ist echt —
// die Seite malt Umgebung und Rauch auf getContext('2d')
const __nichts = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : __nichts), apply: () => __nichts, construct: () => __nichts, set: () => true }); // prettier-ignore
const __el = () => new Proxy({ value: '', textContent: '', innerHTML: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, appendChild() {} }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
const document = new Proxy({ body: __el(), hidden: false, getElementById: __el, createElement: (t) => (t === 'canvas' && globalThis.document ? globalThis.document.createElement('canvas') : __el()), querySelector: __el, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, title: '' }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
const addEventListener = () => {}, location = { search: wirt.suche || '', hash: '', pathname: '/', href: '', origin: '', host: '', hostname: '', protocol: 'https:', reload() {}, assign() {}, replace() {} }; // prettier-ignore
// das Fenster der Seite liest Getter und Methoden des echten Fensters AN IHM (Object.create(globalThis) rief sie am falschen Träger:
// „Illegal invocation“ bei devicePixelRatio, requestAnimationFrame — platz6 A107) und schreibt in sein eigenes Fach, nie ins Spiel
const window = (() => { const eigen = {}; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore
const KERN = { PARAMETER, PLANETEN, MAGMEN, ARTEN, parameter, derive, build, zeichne, lehren, augenblick, hoeheMakro, bau, profil, lavaZustand, stromAn, JAHR, TAG, STD };
// DIE BUEHNE: Renderer, Kamera, Uhr. Gestalt (build), Stoff und Licht (zeichne) kommen aus dem Kern — eine Zeichnung, nicht zwei.


const q = Object.fromEntries(new URLSearchParams(location.search));
const P = KERN.parameter(q);
const fang = q.fang ? { w: 1920, h: 1080 } : null;
const renderer = new THREE.WebGPURenderer({ antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(fang ? 1 : Math.min(devicePixelRatio, 1.5));
if (fang) renderer.setSize(fang.w, fang.h, false); else renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.AgXToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
await renderer.init();
const scene = new THREE.Scene();
const breitePx = fang ? fang.w : innerWidth * renderer.getPixelRatio();
const aspekt = fang ? fang.w / fang.h : innerWidth / innerHeight;
// die Naehe (Pixel, die das Werk fuellt) aus Abstand, Brennweite und Bildbreite
const d0 = KERN.derive(P);
const hfov = 2 * Math.atan(Math.tan(Math.atan(10.125 / P.brennweite)) * (16 / 9));
const naehe = q.naehe ? Number(q.naehe) : (breitePx * d0.L) / (2 * P.abstand * Math.tan(hfov / 2));
const t0 = performance.now();
const B = KERN.build(P, naehe, q.nurWerk === '1');
const Z = KERN.zeichne(B, { THREE, ...TSL });
const msBau = performance.now() - t0;
scene.add(Z.gruppe);
const k = B.kam;
const camera = new THREE.PerspectiveCamera((k.vfov * 180) / Math.PI, aspekt, Math.max(0.03, Math.min(1, (k.z - k.boden) * 0.2)), 5e6);
camera.position.set(k.x, k.z, -k.y);
camera.rotation.order = 'YXZ'; camera.rotation.set(k.pitch, -k.yaw, 0);
renderer.toneMappingExposure = Z.belichtung;
document.getElementById('warte').remove();

const start = performance.now();
let tWelt = P.t, letzte = start, msMittel = 16, nBild = 0;
const hud = document.getElementById('hud');
const zeitText = (t) => { const a = Math.abs(t), s = t < 0 ? '−' : ''; if (a < 120) return s + a.toFixed(0) + ' s'; if (a < 7200) return s + (a / 60).toFixed(1) + ' min'; if (a < 3 * 86400) return s + (a / 3600).toFixed(1) + ' h'; if (a < 3 * KERN.JAHR) return s + (a / 86400).toFixed(1) + ' d'; if (a < 3e6 * KERN.JAHR) return s + (a / KERN.JAHR).toFixed(0) + ' a'; return s + (a / KERN.JAHR / 1e6).toFixed(2) + ' Ma'; };
// Dreiecke und Zeichen-Aufrufe aus der Szene selbst: je sichtbarem Gitter Index/3 · Instanzen (unabhaengig von der Zahl der Bilder)
function zaehle() {
  let dreiecke = 0, aufrufe = 0;
  scene.traverseVisible((o) => { if (!o.isMesh) return; const g = o.geometry; const n = (g.index ? g.index.count : g.attributes.position.count) / 3; const c = o.isInstancedMesh ? o.count : 1; if (c > 0 && n > 0) { dreiecke += n * c; aufrufe++; } });
  return { dreiecke, aufrufe };
}
function stempel() {
  const d = B.d, z = k.ziel, e = 3;
  const zz = KERN.hoeheMakro(d, z.x, z.y, 1);
  const hg = (Math.atan(Math.abs(KERN.hoeheMakro(d, z.x + e, z.y, 1) - KERN.hoeheMakro(d, z.x - e, z.y, 1)) / (2 * e)) * 180) / Math.PI;
  return { planet: P.planet, breite: P.breite, hoeheUeberMeer: Math.round(zz - (P.meer > -5e4 ? P.meer : 0)), hang: Math.round(hg), klima: `${P.temperatur} °C · ${P.niederschlag} mm`, epoche: '—', tagImJahr: P.tagImJahr, stunde: P.stunde, wetter: P.wetter, art: `${P.art}/${P.magma}/${d.stil}`, alter: zeitText(tWelt), zahl: '—', kultur: '—', saat: P.saat, naehe: `${Math.round(naehe)} px · ${P.abstand} m`, ...zaehle(), ms: +msMittel.toFixed(1), bau: Math.round(msBau) };
}
function bild(now) {
  tWelt += ((now - letzte) / 1000) * P.tempo; letzte = now;
  Z.U.zeit.value = ((now - start) / 1000) * Math.min(P.tempo, 50);
  Z.bewege(tWelt, camera.position);
  const t1 = performance.now();
  renderer.render(scene, camera);
  msMittel = msMittel * 0.9 + (performance.now() - t1) * 0.1;
  if (++nBild % 15 === 0 && !fang) { const s = stempel(); hud.textContent = `${s.art} · t ${s.alter} · ${(s.dreiecke / 1e6).toFixed(2)} M Dreiecke · ${s.aufrufe} Aufrufe · ${s.ms} ms · Bau ${s.bau} ms · naehe ${s.naehe}`; }
}
renderer.setAnimationLoop(bild);
// Fang: Standbild fuer Bild und Reihe (Werkzeug des Entwurfs)
window.__stempel = stempel; window.__Z = Z; window.__B = B; window.__kamera = camera; window.__r = renderer;
window.__lehren = () => KERN.lehren(P);
window.__fang = async (datei) => {
  for (let i = 0; i < 4; i++) await new Promise((r) => requestAnimationFrame(r));
  renderer.setAnimationLoop(null);
  bild(performance.now());
  const url = renderer.domElement.toDataURL('image/jpeg', 0.93);
  renderer.setAnimationLoop(bild);
  const bin = Uint8Array.from(atob(url.split(',')[1]), (c) => c.charCodeAt(0));
  const meta = JSON.stringify(Object.assign(stempel(), { adresse: location.search }));
  const r = await fetch('/save?f=' + encodeURIComponent(datei) + '&meta=' + encodeURIComponent(meta), { method: 'POST', body: bin });
  return (await r.text()) + ' ' + meta;
};
window.__bereit = true;
return window;
}
// PRÄGUNG DES EINBAUS a0ab61f187408cb0 — eine Hand an dieser Datei bricht sie, der nächste Einbau hält dann
