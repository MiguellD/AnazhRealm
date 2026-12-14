// DIE BÜHNE DES ENTWURFS mikroben — GESCHRIEBEN von `werkbank entwurf einbau mikroben` aus artifacts/entwurf/mikroben/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: phyto-wald.js MIKROBEN (wirt.kern).
// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).
import * as __THREE from 'three/webgpu';
import { Fn, attribute, vec2, vec3, vec4, float, mix, smoothstep, exp, uniform, positionWorld, mx_noise_float, mx_fractal_noise_float, uv, time, instancedBufferAttribute, clamp, max, min, pow, dot, normalize, length, sin, cos, fog, densityFogFactor, hash, instanceIndex, normalView, fract, cameraPosition } from 'three/tsl';
export const KERN = {"entwurf":"mikroben","datei":"phyto-wald.js","ns":"MIKROBEN","namen":["werte","derive","feld","NAEHE","build","lehren"]};
// DIE WAHL DER SEITE (entwurfWahl): Nebenlichter, Grund, Nebel, Auge und Umgebung als Zahlen an die EINE Bühne der Hülle (B.wahl) — der
// Entwurf trägt keine eigene Szene; das Studio stellt das Werk des Bauers auf die Bühne der Welt
export const WAHL = {"neben":[],"grund":null,"nebel":null,"auge":null,"umgebung":{"staerke":1}};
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
const fenster = await seite(wirt, { WebGPURenderer: function () { return __r; }, RenderPipeline: function () { return __stumm; }, PostProcessing: function () { return __stumm; }, PMREMGenerator: function () { return __stumm; }, __steuerung: function () { return __stumm; }, Scene, PerspectiveCamera }); // prettier-ignore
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
if (__s0 && !__erkl.length) { const __azE = 1; const wb=new __THREE.Box3(),wv=new __THREE.Vector3(),bx=new __THREE.Box3(),bodenAb=function bodenAb(stufen) { let luecke = 3; let ab = stufen.length; for (let i = 0; i < stufen.length; i++) { const q = stufen[i][1] > 0 ? stufen[i][0] / stufen[i][1] : Infinity; if (q > luecke) (luecke = q), (ab = i); } return ab; };const __azWerkAus=function(o,werk){if(o.isGridHelper||o.isSprite||o.isLine||o.isPoints)return true;if(!o.isMesh)return false;if(werk){let p=o;while(p&&p!==werk)p=p.parent;return!p}wb.setFromObject(o);wb.getSize(wv);const g=Math.max(wv.x,wv.y,wv.z);return g>40/__azE||(Math.min(wv.x,wv.y,wv.z)<0.02*g&&g>2/__azE)||!!(o.material&&o.material.side===__THREE.BackSide)};const __azBoden=function(sc,werk){const kand=[],rest=new __THREE.Box3(),B=new Set();sc.traverseVisible(o=>{if(!o.isMesh||__azWerkAus(o,werk))return;bx.setFromObject(o);bx.getSize(wv);const h=Math.max(wv.x,wv.z);if(wv.y<0.1*h)kand.push([o,h,bx.clone()]);else rest.union(bx)});if(rest.isEmpty())return B;kand.sort((a,b)=>a[1]-b[1]);const st=kand.map(k=>{rest.getSize(wv);const r=Math.max(wv.x,wv.z);rest.union(k[2]);return[k[1],r]});for(let i=bodenAb(st);i<kand.length;i++)B.add(kand[i][0]);return B}; __s0.updateMatrixWorld(true); const __B = __azBoden(__s0, null), __W = new __THREE.Group(), __raus = []; __W.userData.werk = true; for (const c of [...__s0.children]) { let n = 0; c.traverse((o) => { if (o.isMesh) (__B.has(o) || __azWerkAus(o, null) ? __raus.push(o) : n++); else if (o.isGridHelper || o.isSprite) __raus.push(o); }); if (n) __W.add(c); } for (const o of __raus) o.removeFromParent(); if (__W.children.length) gruppe.add(__W); } // prettier-ignore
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
const { werte, derive, feld, NAEHE, build, lehren } = __k;
const __T = Object.assign({}, __THREE, tausch);
// DIE STEUERUNG DER SEITE IST STUMM (platz2 A138, aufzug: THREE.OrbitControls aus examples/js warf im Bauer): eine *Controls ist Eingabe
// der Maus an der Kamera der Seite, nie Werk — die Kamera des Wirts führt; jeder andere fehlende Name wirft weiter beim Namen
const THREE = new Proxy(__T, { get: (o, k) => (k in o || typeof k !== 'string' || !/Controls$/.test(k) ? o[k] : tausch.__steuerung) }); // prettier-ignore
// das Dokument der Seite: ihre Knöpfe und Regler sind stumm (jeder unbekannte Griff ein stummer Knoten), eine Leinwand ist echt —
// die Seite malt Umgebung und Rauch auf getContext('2d')
const __nichts = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : __nichts), apply: () => __nichts, construct: () => __nichts, set: () => true }); // prettier-ignore
const __el = () => new Proxy({ value: '', textContent: '', innerHTML: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, appendChild() {} }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
const document = new Proxy({ body: __el(), hidden: false, getElementById: __el, createElement: (t) => (t === 'canvas' && globalThis.document ? globalThis.document.createElement('canvas') : __el()), querySelector: __el, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, title: '' }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
const addEventListener = () => {}, location = { search: wirt.suche || '' }; // prettier-ignore
// das Fenster der Seite liest Getter und Methoden des echten Fensters AN IHM (Object.create(globalThis) rief sie am falschen Träger:
// „Illegal invocation“ bei devicePixelRatio, requestAnimationFrame — platz6 A107) und schreibt in sein eigenes Fach, nie ins Spiel
const window = (() => { const eigen = {}; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore
const info = document.getElementById('info');
const Q = new URLSearchParams(location.search);
const logS = (m) => fetch('/log', { method: 'POST', body: m }).catch(() => {});
window.addEventListener('error', e => logS('FEHLER ' + e.message));
window.addEventListener('unhandledrejection', e => logS('FEHLER ' + (e.reason && e.reason.stack || e.reason)));

const p = werte();
const ohne = (Q.get('ohne') || '').split(','); // Messschalter: baeume, baeume0/1/2, dampf, schatten
const W = Q.has('w') ? +Q.get('w') : innerWidth, Hh = Q.has('h') ? +Q.get('h') : innerHeight;
const FOV = Q.has('fov') ? +Q.get('fov') : 28;
const naehe = { ...NAEHE, alpha: (FOV * Math.PI / 180) / Hh, px: Q.has('px') ? +Q.get('px') : NAEHE.px };
const d0 = derive(p), oo = {};
naehe.kamera = [NAEHE.kamera[0], feld(p, d0, NAEHE.kamera[0], NAEHE.kamera[2], oo).h + 5.5, NAEHE.kamera[2]]; // Felsnase am Hang
const t0 = performance.now();
const B = build(p, naehe);
const tBau = performance.now() - t0;
const d = B.derive;

const renderer = new THREE.WebGPURenderer({ antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(W, Hh);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = Q.has('ev') ? +Q.get('ev') : 0.62;
renderer.shadowMap.enabled = !ohne.includes('schatten');
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
await renderer.init();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(FOV, W / Hh, 0.5, 40000);
camera.position.set(...naehe.kamera);
camera.lookAt(naehe.ziel[0], d.quellen[0].spiegel + (Q.has('zy') ? +Q.get('zy') : -15), naehe.ziel[2]);

// ---- Licht: Himmel aus Rayleigh+Mie (eine Quelle: Hintergrund UND Umgebungslicht)
const sd = d.sonne.dir;
const betaR = [5.8e-6, 13.5e-6, 33.1e-6], betaM = 2.6e-5;
function luftmasse(elev) { const e = Math.max(elev, -0.02); return 1 / (Math.sin(e) + 0.50572 * Math.pow(Math.max(0.1, e * 180 / Math.PI + 6.07995), -1.6364)); }
function himmel(dx, dy, dz) {
  const el = Math.asin(Math.max(-1, Math.min(1, dy))), m = luftmasse(Math.max(el, 0.0));
  const cg = dx * sd[0] + dy * sd[1] + dz * sd[2];
  const pr = 0.0597 * (1 + cg * cg), g = 0.76, pm = 0.0796 * (1 - g * g) / Math.pow(1 + g * g - 2 * g * cg, 1.5);
  const ms = luftmasse(d.sonne.alt), out = [0, 0, 0];
  for (let c = 0; c < 3; c++) {
    const ext = Math.exp(-(betaR[c] * 8400 + betaM * 1250) * m);
    const sonneT = Math.exp(-(betaR[c] * 8400 + betaM * 1250) * ms);
    const lin = (betaR[c] * pr + betaM * pm) / (betaR[c] + betaM) * (1 - ext);
    out[c] = 22 * sonneT * lin * (dy < 0 ? Math.max(0.15, 1 + dy * 6) : 1);
  }
  if (dy < 0) { const b = 0.35 * Math.min(1, -dy * 8); out[0] = out[0] * (1 - b) + 0.55 * b; out[1] = out[1] * (1 - b) + 0.52 * b; out[2] = out[2] * (1 - b) + 0.42 * b; }
  return out;
}
const sonneFarbe = [0, 1, 2].map(c => Math.exp(-(betaR[c] * 8400 + betaM * 1250) * luftmasse(d.sonne.alt)));
{
  const w = 512, h = 256, data = new Float32Array(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = (j + 0.5) / h, u = (i + 0.5) / w, el = (v - 0.5) * Math.PI, ph = (u - 0.5) * 2 * Math.PI;
    const c = himmel(Math.cos(ph) * Math.cos(el), Math.sin(el), Math.sin(ph) * Math.cos(el)), o = (j * w + i) * 4;
    data[o] = c[0]; data[o + 1] = c[1]; data[o + 2] = c[2]; data[o + 3] = 1;
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType);
  tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.LinearSRGBColorSpace; tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
  scene.background = tex; scene.environment = tex;
}
const fv = camera.getWorldDirection(new THREE.Vector3());
const nebelC = himmel(fv.x, 0.03, fv.z);
scene.fogNode = fog(vec3(nebelC[0] * 1.25, nebelC[1] * 1.25, nebelC[2] * 1.22), densityFogFactor(Q.has('dunst') ? +Q.get('dunst') : 0.000095));

const sonne = new THREE.DirectionalLight(new THREE.Color(sonneFarbe[0], sonneFarbe[1], sonneFarbe[2]), 3.4);
const mitte = new THREE.Vector3(20, 0, 60);
sonne.position.set(mitte.x + sd[0] * 900, mitte.y + sd[1] * 900, mitte.z + sd[2] * 900);
sonne.target.position.copy(mitte);
sonne.castShadow = true;
sonne.shadow.mapSize.set(4096, 4096);
Object.assign(sonne.shadow.camera, { left: -330, right: 330, top: 330, bottom: -330, near: 100, far: 1900 });
sonne.shadow.bias = -0.0004; sonne.shadow.normalBias = 0.15;
scene.add(sonne, sonne.target);

// ---- Stoff
const lin = (r, g, b) => vec3(Math.pow(r / 255, 2.2), Math.pow(g / 255, 2.2), Math.pow(b / 255, 2.2));
const uLicht = uniform(d.licht), uTmax = uniform(p.T_photo_max);

// Gesetz: Farbe der Matte = Pigment der Gilde, die bei T lebt (Brock 1978); Carotinoide steigen mit Licht
const mattenFarbe = Fn(([T]) => {
  const l = uLicht;
  // Brock 1978 (Octopus-/GPS-Abfluss): < 30 °C Calothrix braun, 30–45 Phormidium rostbraun, 45–65 Chloroflexus/Synechococcus orange, 65–73 Synechococcus gelbgrün
  const oliv = mix(lin(74, 70, 42), lin(120, 88, 58), l);
  const braun = mix(lin(96, 82, 46), lin(168, 98, 54), l);
  const rost = mix(lin(140, 92, 42), lin(212, 108, 42), l);
  const orange = mix(lin(178, 128, 44), lin(240, 140, 40), l);
  const gelb = mix(lin(150, 168, 62), lin(236, 200, 80), l);
  const blank = lin(222, 222, 214);
  let c = mix(oliv, braun, smoothstep(26, 36, T));
  c = mix(c, rost, smoothstep(36, 47, T));
  c = mix(c, orange, smoothstep(47, 58, T));
  c = mix(c, gelb, smoothstep(64, 69, T));
  c = mix(c, blank, smoothstep(uTmax.sub(1.2), uTmax.add(0.6), T));
  return c;
});

const korn = Fn(([P]) => {
  const a = mx_noise_float(vec3(P.mul(0.31), 1.7)), b = mx_noise_float(vec3(P.mul(1.9), 4.1)), c = mx_noise_float(vec3(P.mul(8.3), 9.3));
  return a.mul(0.5).add(b.mul(0.32)).add(c.mul(0.18));
});

const bodenFarbe = Fn(() => {
  const f = attribute('aF1', 'vec4'), g = attribute('aF2', 'vec4');
  const T = f.x, nass = f.y, alt = f.z, wald = f.w, wiese = g.x, fluss = g.y, sinter = g.z, brand = g.w;
  const P = positionWorld.xz, k = korn(P);
  // Gesetz: Faserkorn — Matten und Sinter wachsen in Strömungsrichtung (Filamente, Streamer)
  const fd = attribute('aF3', 'vec2'), hatFluss = smoothstep(0.02, 0.2, max(nass, alt));
  const quer = fd.x, entlang = fd.y;
  const s1 = smoothstep(-0.18, 0.18, mx_noise_float(vec3(quer.mul(0.5), entlang.mul(0.03), 5.0)));
  const s2 = smoothstep(-0.15, 0.15, mx_noise_float(vec3(quer.mul(1.7), entlang.mul(0.09), 11.0)));
  const s3 = smoothstep(-0.12, 0.12, mx_noise_float(vec3(quer.mul(5.5), entlang.mul(0.3), 17.0)));
  const fern = smoothstep(30.0, 120.0, entlang);
  const faser = mix(s1.mul(0.5).add(s2.mul(0.3)).add(s3.mul(0.2)), s1.mul(0.2).add(s2.mul(0.45)).add(s3.mul(0.35)), fern).sub(0.5).mul(mix(2.0, 1.4, fern)).mul(hatFluss);
  const Tf = T.add(faser.mul(14.0).mul(nass));
  const nassF = clamp(nass.add(faser.mul(0.8)), 0, 1);
  const trocken = mix(lin(184, 182, 175), lin(122, 120, 115), smoothstep(-0.35, 0.5, k.add(faser.mul(0.6))));
  const relikt = mix(trocken, mix(lin(170, 132, 98), lin(124, 104, 88), smoothstep(-0.3, 0.4, k)), clamp(alt.mul(0.75).add(faser.mul(0.3)), 0, 1));
  const matte = mattenFarbe(Tf).mul(float(0.84).add(k.mul(0.18)).add(faser.mul(0.35)));
  let c = mix(relikt, matte, smoothstep(0.08, 0.55, nassF));
  const gras = mix(lin(96, 98, 56), lin(150, 138, 92), smoothstep(-0.2, 0.45, k.mul(-1.3).add(0.1)));
  const land = mix(mix(gras, lin(132, 128, 76), wiese), mix(gras, lin(104, 92, 74), smoothstep(-0.1, 0.3, k)), brand.mul(0.6));
  const waldBoden = mix(land, mix(lin(40, 50, 30), lin(26, 38, 22), smoothstep(-0.2, 0.3, k)), wald);
  c = mix(waldBoden.mul(float(0.9).add(k.mul(0.25))), c, sinter);
  c = mix(c, lin(52, 64, 70), fluss);
  return c;
});

const gel = B.schichten.gelaende;
{
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(gel.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(gel.nrm, 3));
  g.setAttribute('aF1', new THREE.BufferAttribute(gel.f1, 4));
  g.setAttribute('aF2', new THREE.BufferAttribute(gel.f2, 4));
  g.setAttribute('aF3', new THREE.BufferAttribute(gel.f3, 2));
  g.setIndex(new THREE.BufferAttribute(gel.idx, 1));
  const m = new THREE.MeshStandardNodeMaterial();
  m.colorNode = bodenFarbe();
  const f = attribute('aF1', 'vec4'), g2 = attribute('aF2', 'vec4');
  m.roughnessNode = mix(mix(float(0.92), float(0.5), smoothstep(0.1, 0.8, f.y).mul(g2.z)), float(0.06), g2.y);
  m.metalnessNode = float(0);
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
}

// Gesetz: Wasserkörper nach Beer-Lambert mit Rückstreuung kolloidaler Kieselsäure (λ⁻⁴)
const wasserFarbe = Fn(([tief, Tb]) => {
  const a = vec3(0.34, 0.0565, 0.0092);
  const bb = vec3(Math.pow(450 / 650, 4), Math.pow(450 / 550, 4), 1).mul(p.kolloid);
  const K = a.add(bb);
  const att = exp(K.mul(tief).mul(-2.0));
  const Rinf = bb.div(K.mul(2.0)).mul(1.6);
  const boden = mattenFarbe(Tb).mul(0.85);
  return boden.mul(att).add(Rinf.mul(float(1).sub(att)));
});
for (const w of B.schichten.wasser) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(w.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(w.pos.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  g.setAttribute('aW', new THREE.BufferAttribute(w.attr, 4));
  g.setIndex(new THREE.BufferAttribute(w.idx, 1));
  const m = new THREE.MeshStandardNodeMaterial();
  const aw = attribute('aW', 'vec4');
  m.colorNode = wasserFarbe(aw.x, aw.y);
  m.roughnessNode = float(0.035);
  m.metalnessNode = float(0);
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; scene.add(mesh);
}

// Bäume
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3(), yAx = new THREE.Vector3(0, 1, 0);
const nadelMat = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
{
  const ih = hash(instanceIndex.add(7));
  const ao = attribute('aAO', 'float');
  nadelMat.colorNode = mix(lin(38, 58, 22), lin(72, 92, 36), ih).mul(ao.mul(ao).mul(0.9).add(0.12));
  nadelMat.roughnessNode = float(0.95);
  nadelMat.normalNode = normalView;
}
const rindeMat = new THREE.MeshStandardNodeMaterial();
rindeMat.colorNode = lin(92, 78, 64).mul(attribute('aAO', 'float').mul(0.6).add(0.4));
rindeMat.roughnessNode = float(0.9);
const totMat = new THREE.MeshStandardNodeMaterial();
totMat.colorNode = lin(112, 106, 98).mul(attribute('aAO', 'float').mul(0.4).add(0.6));
totMat.roughnessNode = float(0.85);
let baumInst = 0;
for (const V of B.schichten.baeume) {
  const n = V.inst.length / 6; if (!n) continue; baumInst += n;
  for (const [teil, mat] of [['rinde', V.art === 'tot' ? totMat : rindeMat], ['nadel', nadelMat]]) {
    const G = V[teil]; if (!G.idx.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(G.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(G.nrm, 3));
    g.setAttribute('aAO', new THREE.BufferAttribute(G.ao, 1));
    g.setIndex(new THREE.BufferAttribute(G.idx, 1));
    const im = new THREE.InstancedMesh(g, mat, n);
    for (let i = 0; i < n; i++) {
      const o = i * 6; tmpP.set(V.inst[o], V.inst[o + 1], V.inst[o + 2]); tmpQ.setFromAxisAngle(yAx, V.inst[o + 3]); tmpS.set(V.inst[o + 4], V.inst[o + 5], V.inst[o + 4]);
      im.setMatrixAt(i, tmpM.compose(tmpP, tmpQ, tmpS));
    }
    im.castShadow = V.lod < 2; im.receiveShadow = V.lod < 2; im.frustumCulled = false;
    if (!ohne.includes('baeume' + V.lod) && !ohne.includes('baeume')) scene.add(im);
  }
}

// Steg und Menschen
{
  const S = B.schichten.steg, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(S.pos, 3)); g.setIndex(new THREE.BufferAttribute(S.idx, 1)); g.computeVertexNormals();
  const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide }); m.colorNode = lin(128, 112, 96); m.roughnessNode = float(0.85);
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh);
  const M = B.schichten.menschen, n = M.inst.length / 4;
  const kg = new THREE.CylinderGeometry(0.2, 0.15, 1, 6); kg.translate(0, 0.5, 0);
  const pm = new THREE.MeshStandardNodeMaterial(); pm.roughnessNode = float(0.8);
  const im = new THREE.InstancedMesh(kg, pm, n), col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    tmpP.set(M.inst[i * 4], M.inst[i * 4 + 1], M.inst[i * 4 + 2]); tmpS.set(1, M.inst[i * 4 + 3], 1);
    im.setMatrixAt(i, tmpM.compose(tmpP, tmpQ.identity(), tmpS));
    im.setColorAt(i, col.setRGB(M.farbe[i * 3], M.farbe[i * 3 + 1], M.farbe[i * 3 + 2]));
  }
  im.castShadow = true; scene.add(im);
}

// Dampf: Partikel steigen, driften mit dem Wind, wachsen und lösen sich auf
const D = B.schichten.dampf, nD = D.a.length / 4;
{
  const zA = instancedBufferAttribute(new THREE.InstancedBufferAttribute(D.a, 4));
  const zB = instancedBufferAttribute(new THREE.InstancedBufferAttribute(D.b, 4));
  const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false });
  const leben = zB.z, alter = fract(time.div(leben).add(zA.w));
  const tt = alter.mul(leben);
  const wind = vec3(d.windVek[0], 0, d.windVek[2]).mul(0.7);
  const steig = tt.mul(1.6).mul(float(1).sub(alter.mul(0.35)));
  const wirbel = vec3(sin(tt.mul(0.4).add(zB.y)), 0, cos(tt.mul(0.33).add(zB.y.mul(1.3)))).mul(alter.mul(4));
  m.positionNode = zA.xyz.add(wind.mul(tt)).add(vec3(0, steig, 0)).add(wirbel);
  m.scaleNode = zB.x.mul(alter.mul(2.6).add(0.5));
  const u2 = uv().sub(0.5);
  const weich = float(1).sub(smoothstep(0.05, 0.5, length(u2)));
  const n1 = mx_fractal_noise_float(vec3(uv().mul(2.2), zB.y.add(time.mul(0.04))), 4, 2.0, 0.5).mul(0.5).add(0.5);
  const dichte = weich.mul(n1.mul(n1)).mul(sin(alter.sqrt().mul(Math.PI))).mul(zB.w).mul(0.42);
  m.colorNode = vec3(sonneFarbe[0], sonneFarbe[1], sonneFarbe[2]).mul(2.2).add(vec3(0.45, 0.55, 0.7));
  m.opacityNode = dichte;
  const sp = new THREE.Sprite(m); sp.count = nD; sp.frustumCulled = false; if (!ohne.includes('dampf')) scene.add(sp);
}

// ---- Lauf
let frames = 0, acc = 0, last = performance.now(), msAvg = 0;
if (Q.has('speichern')) {
  info.style.display = 'none';
  await renderer.compileAsync(scene, camera);
  for (let i = 0; i < 3; i++) await renderer.renderAsync(scene, camera);
  const ta = performance.now(); renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/jpeg', 0.93);
  await fetch('/speichern', { method: 'POST', body: url });
  logS('bild gespeichert ' + url.length + ' · ' + zeile() + ' · Sonne ' + (d.sonne.alt * 180 / Math.PI).toFixed(1) + '° · h ' + d.waerme.h.toFixed(0) + ' · lehren ' + lehren(p).wahr + '/' + lehren(p).von + ' · cpu-submit ' + (performance.now() - ta).toFixed(1));
}
const zeigen = !Q.has('rein');
function zeile() {
  const ri = renderer.info.render;
  return `Bau ${tBau.toFixed(0)} ms · Bild ${msAvg.toFixed(1)} ms · Dreiecke ${(ri.triangles / 1e6).toFixed(2)} M · Aufrufe ${ri.drawCalls ?? ri.calls} · Bäume ${baumInst} · Dampf ${nD} · Gelände ${gel.ringe}×${gel.segmente}`;
}
renderer.setAnimationLoop(() => {
  const now = performance.now(); const dt = now - last; last = now;
  renderer.render(scene, camera);
  frames++; if (frames > 5) { acc += dt; msAvg = acc / (frames - 5); }
  if (zeigen && frames % 20 === 0) info.textContent = zeile();
  if (frames === 120) logS('lauf · ' + zeile());
});
return window;
}
