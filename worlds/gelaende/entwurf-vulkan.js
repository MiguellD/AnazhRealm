// DIE BÜHNE DES ENTWURFS vulkan — GESCHRIEBEN von `werkbank entwurf einbau vulkan` aus artifacts/entwurf/vulkan/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: gelaende-core.js VULKAN (wirt.kern).
// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).
import * as __THREE from 'three/webgpu';
import { Fn, attribute, uniform, texture, vec2, vec3, float, pow, log, exp2, mix, smoothstep, clamp, max, min, dFdx, dFdy, positionView, normalView,
  positionWorld, mx_noise_float, mx_worley_noise_float, normalize, cross, dot, sign, abs, length, cameraPosition, positionWorldDirection, fog, densityFogFactor,
  saturate, sin, uv } from 'three/tsl';
export const KERN = {"entwurf":"vulkan","datei":"gelaende-core.js","ns":"VULKAN","namen":["werte","krusteDicke","oberflaechenTemp","LUT_LG0","standardNaehe","build","lichtquellen","lehren","LUT_LG1","LUT_N"],"sha":"f2d77fce551c"};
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
const { werte, krusteDicke, oberflaechenTemp, LUT_LG0, standardNaehe, build, lichtquellen, lehren, LUT_LG1, LUT_N } = __k;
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
// ============================================================================================
// Die Bühne: three.js r184 · WebGPURenderer · Stoff und Licht als TSL-Knoten
// ============================================================================================



const url = new URLSearchParams(location.search);
const p = werte();
if (url.has('t_zehe')) p.alter_zehe = +url.get('t_zehe');
if (url.has('lux')) p.himmel_lux = +url.get('lux');

const tafel = document.getElementById('tafel');
const renderer = new THREE.WebGPURenderer({ antialias: true, trackTimestamp: true });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);
await renderer.init();

const hoehePx = innerHeight * renderer.getPixelRatio();
const naehe0 = standardNaehe(1080);
if (url.has('px')) naehe0.pxKante = +url.get('px');
const t0 = performance.now();
const bau = build(p, naehe0);
const bauMs = performance.now() - t0;
const d = bau.d;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(naehe0.fovGrad, innerWidth / innerHeight, 0.02, 400);
camera.position.fromArray(bau.naehe.kamera);
const ziel = new THREE.Vector3().fromArray(bau.naehe.ziel);
camera.lookAt(ziel);

// ---------- Gedächtnis Gesetz 2∘3 als Textur: log-Alter → log2-Glut ----------
const halb = new Uint16Array(LUT_N * 4);
for (let i = 0; i < LUT_N * 4; i++) halb[i] = THREE.DataUtils.toHalfFloat(i % 4 === 3 ? d.lut[i] / 1000 : Math.max(-60, d.lut[i]));
const lutTex = new THREE.DataTexture(halb, LUT_N, 1, THREE.RGBAFormat, THREE.HalfFloatType);
lutTex.magFilter = lutTex.minFilter = THREE.LinearFilter;
lutTex.wrapS = lutTex.wrapT = THREE.ClampToEdgeWrapping;
lutTex.needsUpdate = true;

const uZeit = uniform(0);
const uHimmel = uniform(p.himmel_lux / Math.PI); // mittlere Himmelsleuchtdichte cd/m²

// Gesetz 2∘3 im Stoff: Hautalter → Oberflächentemperatur → Planck × CIE → Leuchtdichte (cd/m²)
const glutStrahlung = Fn(([lgAlter]) => {
  const a = pow(float(10), lgAlter).add(uZeit);
  const lg = log(a).div(Math.LN10);
  const u = lg.sub(LUT_LG0).div(LUT_LG1 - LUT_LG0).mul((LUT_N - 1) / LUT_N).add(0.5 / LUT_N);
  return exp2(texture(lutTex, vec2(u, 0.5)).rgb);
});

// Das Korn der Haut: drei geteilte Rauschfelder je Bildpunkt (grob 2 cm · fein 6 mm · Farbe 30 cm), von allen Stoff-Gesetzen gelesen
const nGrob = mx_noise_float(positionWorld.mul(48.0));
const nFein = mx_noise_float(positionWorld.mul(vec3(160.0, 130.0, 160.0)));
const nFarbe = mx_noise_float(positionWorld.mul(3.1)).mul(0.5).add(0.5);
const pore = Fn(([lgAlter]) => smoothstep(0.5, 0.78, nFein).mul(smoothstep(0.6, 2.2, lgAlter)).mul(smoothstep(3.2, 2.4, lgAlter)));

// Blasenfenster: platzende Blasen der Haut zeigen jüngere, heißere Haut (Hautalter lokal verkürzt)
const blasenFenster = Fn(([lgAlter]) => lgAlter.add(nGrob.mul(0.12)).add(nFein.mul(0.05)).sub(pore(lgAlter).mul(0.3)));

// Glas der Haut: frisches Sideromelan ist schwarz-glasig mit Silberglanz, altert zu stumpfem Braungrau
const glasHaut = Fn(([lgAlter]) => {
  const alt = smoothstep(1.5, 6.5, lgAlter);
  const frisch = vec3(0.034, 0.033, 0.036);
  const verwittert = mix(vec3(0.062, 0.054, 0.05), vec3(0.075, 0.06, 0.052), nFarbe);
  return mix(frisch, verwittert, alt);
});
const glasRauheit = Fn(([lgAlter]) => clamp(mix(float(0.2), float(0.52), smoothstep(1.8, 6.0, lgAlter)).add(nGrob.mul(0.06)), 0.08, 0.9));

// Korn der Haut: Blasenporen und Glasrunzeln als Höhe → Normale (Mikkelsen 2010), fern ausgeblendet
const kornNormal = Fn(([lgAlter]) => {
  const dist = length(positionWorld.sub(cameraPosition));
  const fern = saturate(float(4.0).sub(dist).div(3.0));
  const h = nGrob.mul(0.0007).add(nFein.mul(0.00022)).sub(pore(lgAlter).mul(0.0003)).mul(fern);
  const dpdx = dFdx(positionView), dpdy = dFdy(positionView);
  const dhdx = dFdx(h), dhdy = dFdy(h);
  const N = normalView;
  const R1 = cross(dpdy, N), R2 = cross(N, dpdx);
  const det = dot(dpdx, R1);
  const grad = sign(det).mul(R1.mul(dhdx).add(R2.mul(dhdy)));
  return normalize(abs(det).mul(N).sub(grad));
});
// Himmel der Dämmerung über Kīlauea: bedeckt, im Westen warm, Leuchtdichte aus himmel_lux
const himmelsLicht = Fn(([dir]) => {
  const y = dir.y;
  const hor = pow(saturate(float(1.0).sub(y.max(0.0))), 3.0);
  const west = saturate(dir.x.negate().mul(0.6).add(dir.z.mul(-0.3))).mul(hor);
  const zen = vec3(0.52, 0.6, 0.78), horiz = vec3(1.0, 0.86, 0.72), glut2 = vec3(1.25, 0.7, 0.42);
  const oben = mix(zen, horiz, hor).add(glut2.mul(west).mul(0.5));
  const unten = vec3(0.05, 0.045, 0.042).mul(smoothstep(-0.25, 0.0, y).mul(0.6).add(0.4));
  return mix(unten, oben, smoothstep(-0.02, 0.03, y)).mul(uHimmel).mul(1.15);
});

function stoff(instanz) {
  const m = new THREE.MeshPhysicalNodeMaterial();
  const lgA = attribute('lgAlter', 'float');
  m.colorNode = glasHaut(lgA);
  m.roughnessNode = glasRauheit(lgA);
  m.metalness = 0;
  m.ior = 1.55;
  m.specularIntensity = 1;
  m.normalNode = kornNormal(lgA);
  m.emissiveNode = glutStrahlung(blasenFenster(lgA));
  m.aoNode = attribute('himmel', 'float');
  return m;
}
const stoffLava = stoff();

// ---------- Geometrie: Loben + Feld in EINEM Zug ----------
function geo(teile) {
  let nv = 0, ni = 0;
  for (const t of teile) { nv += t.pos.length / 3; ni += t.idx.length; }
  const pos = new Float32Array(nv * 3), lg = new Float32Array(nv), hi = new Float32Array(nv), idx = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const t of teile) {
    pos.set(t.pos, ov * 3); lg.set(t.lgA, ov); hi.set(t.himmel, ov);
    for (let i = 0; i < t.idx.length; i++) idx[oi + i] = t.idx[i] + ov;
    ov += t.pos.length / 3; oi += t.idx.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('lgAlter', new THREE.BufferAttribute(lg, 1));
  g.setAttribute('himmel', new THREE.BufferAttribute(hi, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  return g;
}
// DAS WERK (VERTRAG.md: GESETZT, das Motiv): Lavafeld mit Loben und Scherben ist das Motiv — Himmel und Licht bleiben Bühne
const werk = new THREE.Group(); werk.userData.werk = true; scene.add(werk);
const welt = new THREE.Mesh(geo([...bau.schichten.loben, bau.schichten.feld]), stoffLava);
werk.add(welt);

const sch = bau.schichten.scherben;
const sg = new THREE.BufferGeometry();
sg.setAttribute('position', new THREE.BufferAttribute(sch.pos, 3));
sg.setAttribute('lgAlter', new THREE.BufferAttribute(new Float32Array(sch.pos.length / 3).fill(sch.lgF), 1));
sg.setAttribute('himmel', new THREE.BufferAttribute(sch.himmel, 1));
sg.setIndex(sch.idx);
sg.computeVertexNormals();
const scherben = new THREE.InstancedMesh(sg, stoffLava, sch.anzahl);
scherben.instanceMatrix.array.set(sch.matrizen);
scherben.instanceMatrix.needsUpdate = true;
scherben.frustumCulled = false;
werk.add(scherben);

// ---------- DER GUSS ALS EREIGNIS (C8 platz5): Rate Q und Dauer τ (gelaende-core `lavaStrom`, wie `lava x y z alter rate dauer` der Welt) ----------
// Die Decke unter dem Ziel hebt sich, solange gefördert wird (Hon et al. 1994); ihr Inflationsriss (w = Δh/5) zeigt die Basis der Kruste
// mit der Sicht min(1, w/C) (Sparrow & Cess 1978) und erlischt nach τ wie die Haut. Regler: `?alter=30|300|4200|7800&rate=1&dauer=7200`.
const GK = globalThis.__gelaendeCore;
const guss = { Q: url.has('rate') ? +url.get('rate') : 1, tau: url.has('dauer') ? +url.get('dauer') : 7200, hang: url.has('hang') ? +url.get('hang') : 0.28 }; // prettier-ignore
const gussStein = { stein: { rho: 2650, c: 790, tSchmelz: 1500 } };
const gussBild = GK.glutBild(GK.LAVA.glueht, GK.LAVA.ausbruch);
const rissFarbe = uniform(new THREE.Color(0, 0, 0));
const rissStoff = new THREE.MeshBasicNodeMaterial({ colorNode: rissFarbe, fog: false });
const rissNetz = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.6), rissStoff);
rissNetz.rotation.x = -Math.PI / 2;
rissNetz.position.set(ziel.x, ziel.y + 0.004, ziel.z);
werk.add(rissNetz);
let gussStand = null;
function gussSetzen(t) {
  const s = GK.lavaStrom(guss, t);
  const z = GK.lava(t, false, 20, gussStein, 0, guss);
  const rK = z.riss + 273.15, l0 = GK.glutAus(rK, GK.LAVA.ausbruch);
  const k = l0 > 0 ? z.rissGlut / l0 : 0; // die Sicht des Spalts: Leuchtdichte, nie Grade
  rissFarbe.value.setRGB(...[0, 1, 2].map((i) => GK.glutKanal(gussBild, i, rK) * k), THREE.LinearSRGBColorSpace);
  rissNetz.visible = s.w > 0;
  rissNetz.scale.set(Math.max(1e-3, s.w), 1, 1);
  gussStand = { t, s, z, nerv: GK.lavaInflationsRissHaelt(z, s, t), zunge: GK.lavaStromHaelt(GK.lavaStrom({ ...guss, hang: 0.28 }, 300)) };
  return gussStand;
}
gussSetzen(url.has('alter') ? +url.get('alter') : 0);

// ---------- Himmel, Umgebung, Dunst ----------
scene.backgroundNode = himmelsLicht(positionWorldDirection);
const envSzene = new THREE.Scene();
const envKugel = new THREE.Mesh(new THREE.SphereGeometry(50, 64, 32), new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide }));
envKugel.material.colorNode = himmelsLicht(normalize(positionWorld));
envSzene.add(envKugel);
const cubeRT = new THREE.CubeRenderTarget(256, { type: THREE.HalfFloatType });
const cubeCam = new THREE.CubeCamera(0.1, 100, cubeRT);
cubeCam.update(renderer, envSzene);
scene.environment = cubeRT.texture;
scene.fogNode = fog(himmelsLicht(vec3(0, 0.05, -1)).mul(0.22), densityFogFactor(0.012));

// ---------- Licht der Glut ----------
const lichter = [];
for (let i = 0; i < 5; i++) {
  const l = new THREE.PointLight(0xffffff, 0, 0, 2);
  scene.add(l);
  lichter.push(l);
}
function lichtSetzen(tPlus) {
  const q = lichtquellen(p, bau, tPlus, lichter.length, bau.naehe.ziel);
  lichter.forEach((l, i) => {
    const e = q[i];
    if (!e) { l.intensity = 0; return; }
    l.position.fromArray(e.pos);
    l.color.setRGB(e.farbe[0], e.farbe[1], e.farbe[2], THREE.LinearSRGBColorSpace);
    l.intensity = e.I * 0.9;
  });
  return q;
}
const lq = lichtSetzen(0);

// Belichtung: der vom Himmel beschienene Basalt sitzt im unteren Grau
renderer.toneMappingExposure = (url.has('ev') ? 2 ** +url.get('ev') : 1) * 0.02 / (0.05 * p.himmel_lux / Math.PI);

// ---------- Lauf ----------
let tStart = performance.now(), letzteLicht = 0, rahmen = [], gpuMs = 0, zeitPlus = url.has('alter') ? +url.get('alter') : 0;
if (zeitPlus) lichtSetzen(zeitPlus);
const zeitraffer = url.has('raffer') ? +url.get('raffer') : 0;
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
const lehre = lehren(p);
function tafelSchreiben() {
  const t = uZeit.value;
  tafel.textContent =
    `PĀHOEHOE-ZEHE · KĪLAUEA · Kruste C = ${p.C_k} m·√(t/h)  (Hon et al. 1994)\n` +
    `Zehe ${(p.alter_zehe + t).toFixed(0)} s alt · Kruste ${(krusteDicke(p, p.alter_zehe + t) * 100).toFixed(2)} cm · Haut ${oberflaechenTemp(p, p.alter_zehe + t).toFixed(0)} °C · Kern ${p.T_eruption} °C · Platten ${(d.platte_zehe * 100).toFixed(1)} cm\n` +
    (gussStand ? `Guss Q ${guss.Q} m³/s · τ ${(guss.tau / 60).toFixed(0)} min · Hang ${guss.hang} · Rinne ${gussStand.s.W.toFixed(2)} m · Zunge ${gussStand.s.L.toFixed(0)} m (L/W ${(gussStand.s.L / gussStand.s.W).toFixed(0)}) · Hebung ${(gussStand.s.dh * 100).toFixed(0)} cm · Riss ${(gussStand.s.w * 100).toFixed(1)} cm · Glut ${gussStand.z.rissGlut.toFixed(3)} · Nerv ${gussStand.nerv || gussStand.zunge || 'still'}\n` : '') + // prettier-ignore
    `${(bau.dreiecke / 1e6).toFixed(2)} M Dreiecke · ${renderer.info.render.drawCalls} Züge · ${gpuMs ? gpuMs.toFixed(1) + ' ms GPU' : ''} · lehren ${lehre.wahr}/${lehre.von}`;
}
async function schleife() {
  if (document.hidden) return;
  const jetzt = performance.now();
  uZeit.value = zeitPlus + ((jetzt - tStart) / 1000) * zeitraffer;
  if (zeitraffer && jetzt - letzteLicht > 2000) { lichtSetzen(uZeit.value); letzteLicht = jetzt; }
  renderer.render(scene, camera);
  rahmen.push(jetzt);
  if (rahmen.length > 60) rahmen.shift();
  if (rahmen.length % 20 === 0) {
    try { await renderer.resolveTimestampsAsync(THREE.TimestampQuery.RENDER); gpuMs = renderer.info.render.timestamp || gpuMs; } catch (e) {}
    tafelSchreiben();
  }
}
renderer.setAnimationLoop(schleife);
tafelSchreiben();

window.__vulkan = {
  p, d, bau, bauMs, lehre, lq, renderer, scene, camera,
  // der Guss ist ein Ereignis mit Zeit: jede Haut der Bühne um `s` Sekunden älter, ohne zu warten (wie `lava x y z <alter>` der Welt)
  zeit(s) { zeitPlus = +s || 0; uZeit.value = zeitPlus; lichtSetzen(zeitPlus); gussSetzen(zeitPlus); tafelSchreiben(); },
  guss() { return gussStand; },
  async bild(w = 1920, h = 1080, name = 'bild.jpg') {
    const alt = [renderer.domElement.width, renderer.domElement.height, renderer.getPixelRatio(), innerWidth, innerHeight];
    renderer.setAnimationLoop(null);
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    tafel.style.display = 'none';
    await renderer.renderAsync(scene, camera);
    const url2 = renderer.domElement.toDataURL('image/jpeg', 0.93);
    const r = await fetch('/speichern?name=' + name, { method: 'POST', body: url2 }).then((x) => x.text());
    renderer.setPixelRatio(alt[2]); renderer.setSize(alt[3], alt[4]);
    camera.aspect = alt[3] / alt[4]; camera.updateProjectionMatrix();
    tafel.style.display = '';
    renderer.setAnimationLoop(schleife);
    return r;
  },
  info() { return { dreiecke: bau.dreiecke, zuege: renderer.info.render.drawCalls, gpuMs, bauMs: Math.round(bauMs), backend: renderer.backend.isWebGPUBackend ? 'webgpu' : 'webgl2', lehren: `${lehre.wahr}/${lehre.von}` }; },
};
return window;
}
