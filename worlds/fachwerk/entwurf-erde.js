// DIE BÜHNE DES ENTWURFS erde — GESCHRIEBEN von `werkbank entwurf einbau erde` aus artifacts/entwurf/erde/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: phyto-wald.js ERDE (wirt.kern).
// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).
import * as __THREE from 'three/webgpu';
import { Fn, uniform, attribute, float, vec2, vec3, vec4, positionWorld, positionView, normalView, normalViewGeometry, normalWorld, cameraPosition,
  dot, normalize, length, mix, smoothstep, clamp, max, min, exp, pow, abs, sin, cos, fract, floor, sqrt, cross, sign, dFdx, dFdy, asin,
  mx_noise_float, mx_fractal_noise_float, mx_worley_noise_float, fog, pass, renderOutput, screenUV, screenCoordinate, hash, time, select, PI, reflector, luminance, frameId } from 'three/tsl';
export const KERN = {"entwurf":"erde","datei":"phyto-wald.js","ns":"ERDE","namen":["PARAMETER","werte","RAD","build","lehren"],"sha":"854d0387ff3d"};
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
const { PARAMETER, werte, RAD, build, lehren } = __k;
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
// ─────────────────────────────────────────────────────────────────────────────
// BÜHNE: three.js r184 · WebGPURenderer · Stoff und Licht als TSL-Knoten
// ─────────────────────────────────────────────────────────────────────────────



const hud = document.getElementById('hud');
const q = new URLSearchParams(location.search);
const p = werte(PARAMETER);
for (const e of PARAMETER) if (q.has(e.name)) p[e.name] = +q.get(e.name);
const W = +q.get('w') || Math.round(innerWidth * Math.min(devicePixelRatio, 1.5)), Hh = +q.get('h') || Math.round(innerHeight * Math.min(devicePixelRatio, 1.5));
const t0 = performance.now();
const WELT = build(p, { breite_px: W, hoehe_px: Hh, px_dreieck: +q.get('px') || 2.5 });
const tBau = performance.now() - t0;
const d = WELT.d;

const renderer = new THREE.WebGPURenderer({ antialias: false, reversedDepthBuffer: q.get('tiefe') === 'umgekehrt', logarithmicDepthBuffer: q.get('tiefe') !== 'umgekehrt', trackTimestamp: true });
await renderer.init();
renderer.setPixelRatio(1); renderer.setSize(W, Hh, false);
renderer.toneMapping = q.get('tm') === 'agx' ? THREE.AgXToneMapping : q.get('tm') === 'neutral' ? THREE.NeutralToneMapping : THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = +q.get('belichtung') || 2.2;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(d.kamera.fovV / RAD, W / Hh, 0.08, 45000);
camera.position.set(...WELT.kamera); camera.rotation.set(d.kamera.neigung, 0, 0);

// ── Uniforms: ein Licht-Gesetz für Himmel, Sonne, Luft ──
const U = {
  sonne: uniform(new THREE.Vector3(...d.sonne)), sonneOben: uniform(new THREE.Vector3(...d.sonneOben)), sonneBoden: uniform(new THREE.Vector3(...d.sonneBoden)),
  betaR: uniform(new THREE.Vector3(...d.betaR)), betaM: uniform(d.betaM), HR: uniform(d.HR), HM: uniform(d.HM), g: uniform(d.g), vielfach: uniform(d.vielfach),
  sand: uniform(new THREE.Vector3(...d.sand)), schlamm: uniform(new THREE.Vector3(...d.schlamm)), pegel: uniform(d.pegel), rippelL: uniform(d.rippelL), rippelH: uniform(d.rippelH),
  sigma2: uniform(d.glanzSigma2), trocken: uniform(d.trockenheit), kamY: uniform(WELT.kamera[1]),
};
const E_SONNE = 3.0; // Bestrahlungsstärke-Maßstab (Belichtung gleicht aus)

// Kasten & Young: Luftmasse
const luftmasseT = Fn(([sinH]) => { const hg = asin(clamp(sinH, 0.0, 1.0)).mul(57.29578); return float(1).div(max(sinH, 0.0).add(pow(hg.add(6.07995), -1.6364).mul(0.50572))); });
// Phasenfunktionen
const phaseRayleigh = Fn(([mu]) => mu.mul(mu).add(1).mul(3 / (16 * Math.PI)));
const phaseMie = Fn(([mu, g]) => { const g2 = g.mul(g); return g2.oneMinus().div(pow(g2.add(1).sub(g.mul(mu).mul(2)), 1.5).mul(4 * Math.PI)); });
// Himmelslicht: Einfachstreuung Rayleigh + Mie entlang der Luftmasse (= himmelJS im Kern)
const himmelLicht = Fn(([dir]) => {
  const mu = dot(dir, U.sonne), m = luftmasseT(dir.y);
  const tau = U.betaR.mul(U.HR).add(vec3(U.betaM.mul(1.11).mul(U.HM))).mul(m);
  const streu = U.betaR.mul(U.HR).mul(phaseRayleigh(mu)).add(vec3(U.betaM.mul(U.HM).mul(phaseMie(mu, U.g)))).mul(m);
  const L = U.sonneOben.mul(streu).mul(exp(tau.negate()).oneMinus()).div(max(tau, vec3(1e-5))).add(U.sonneOben.mul(U.betaR).mul(U.HR).mul(U.vielfach));
  // Sonnenscheibe mit Randverdunklung (Eddington)
  const c = dot(dir, U.sonne), r = clamp(float(1).sub(c).div(1 - Math.cos(0.267 * RAD)), 0, 1);
  const scheibe = select(c.greaterThan(Math.cos(0.267 * RAD)), sqrt(r.oneMinus()).mul(0.6).add(0.4).mul(2200), float(0));
  const boden = smoothstep(-0.02, 0.0, dir.y);
  return L.add(U.sonneBoden.mul(scheibe).mul(boden)).mul(E_SONNE);
});
// Luftperspektive: Transmission über die Strecke, Einstreuung mit Höhenprofil der Teilchen
const luftStrecke = Fn(() => {
  const dv = positionWorld.sub(cameraPosition), s = length(dv), dir = dv.div(max(s, 1e-3));
  const yM = positionWorld.y.add(cameraPosition.y).mul(0.5).max(0);
  const rhoR = exp(yM.negate().div(U.HR)), rhoM = exp(yM.negate().div(U.HM));
  const bR = U.betaR.mul(rhoR), bM = U.betaM.mul(rhoM);
  const tau = bR.add(vec3(bM.mul(1.11))).mul(s);
  const mu = dot(dir, U.sonne);
  const ein = bR.mul(phaseRayleigh(mu)).add(vec3(bM.mul(phaseMie(mu, U.g)))).div(bR.add(vec3(bM.mul(1.11))));
  const L = U.sonneOben.mul(ein.add(U.betaR.mul(U.HR).mul(U.vielfach))).mul(exp(tau.negate()).oneMinus()).mul(E_SONNE);
  const f = exp(tau.y.negate()).oneMinus();
  return vec4(L.div(max(f, 1e-4)), f);
});
const luft = luftStrecke(); scene.fogNode = fog(luft.xyz, luft.w);

// Himmel als Kugel (der Shader gibt Licht, keine Gestalt)
{
  const m = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false });
  m.fog = false;
  m.colorNode = himmelLicht(normalize(positionWorld.sub(cameraPosition)));
  const kugel = new THREE.Mesh(new THREE.SphereGeometry(40000, 96, 48), m);
  kugel.position.copy(camera.position); kugel.frustumCulled = false; kugel.renderOrder = -1;
  scene.add(kugel);
}
// Sonne + Himmelslicht (Halbkugel), beide aus demselben Gesetz
const sonneV = new THREE.Vector3(...d.sonne);
const sonneL = new THREE.DirectionalLight(new THREE.Color(...d.sonneBoden.map((v) => v / Math.max(...d.sonneBoden))), E_SONNE * Math.max(...d.sonneBoden));
const fokus = new THREE.Vector3(0.5, 0, -15);
sonneL.position.copy(fokus).addScaledVector(sonneV, 300); sonneL.target.position.copy(fokus);
sonneL.castShadow = true; sonneL.shadow.mapSize.set(4096, 4096);
Object.assign(sonneL.shadow.camera, { left: -30, right: 30, top: 22, bottom: -22, near: 200, far: 420 });
sonneL.shadow.bias = -0.0004; sonneL.shadow.normalBias = 0.025; sonneL.shadow.radius = 2;
scene.add(sonneL, sonneL.target);
const hm = d.himmelMittel, hmMax = Math.max(...hm);
const himmelL = new THREE.HemisphereLight(new THREE.Color(...hm.map((v) => v / hmMax)), new THREE.Color(...d.sand.map((v, i) => v * d.sonneBoden[i])), Math.PI * hmMax * E_SONNE);
scene.add(himmelL);

// Normale aus einer Höhenfunktion im Schirmraum (Mikkelsen, Oberflächengradient) — das Korn der Oberfläche
const kornNormale = Fn(([h]) => {
  const N = normalViewGeometry, dpx = dFdx(positionView), dpy = dFdy(positionView);
  const r1 = cross(dpy, N), r2 = cross(N, dpx), det = dot(dpx, r1);
  const grad = sign(det).mul(dFdx(h).mul(r1).add(dFdy(h).mul(r2)));
  return normalize(abs(det).mul(N).sub(grad));
});
// Lekner & Dorf 1988: nasser Sand ist dunkler (innere Totalreflexion im Wasserfilm, n = 1,33)
const nassDunkel = Fn(([A, nass]) => { const ri = 1 - 0.98 / (1.33 * 1.33); const Aw = A.mul(0.98 * (1 - ri)).div(A.mul(-ri).add(1).mul(1.33 * 1.33)); return mix(A, Aw, nass); });
// Rippel als Stoff in der Ferne (die Gestalt trägt sie nah; hier nur, wo das Gitter sie nicht mehr fasst)
const rippelFern = Fn(([P]) => {
  const ph = P.x.mul(0.8).sub(P.z.mul(0.6)).div(U.rippelL.mul(0.45)).add(mx_noise_float(P.xz.mul(0.7)).mul(0.9));
  const fw = length(vec2(dFdx(ph), dFdy(ph)));
  return fract(ph).mul(1.4).min(fract(ph).oneMinus().mul(3.3)).mul(U.rippelH.mul(0.25)).mul(smoothstep(0.6, 0.25, fw)).mul(smoothstep(0.08, 0.02, fw).oneMinus());
});
// Sand, Schlamm, Streu, Nässe
const sandStoff = (() => {
  const m = new THREE.MeshStandardNodeMaterial();
  const merk = attribute('merk', 'vec3'), P = positionWorld;
  const flecken = mx_fractal_noise_float(P.xz.mul(0.18), 4, 2.0, 0.5, 1.0), fein = mx_noise_float(P.xz.mul(7.0));
  const korn = mx_noise_float(P.xz.mul(260.0)).mul(0.5).add(mx_noise_float(P.xz.mul(41.0)).mul(0.5));
  let A = mix(U.sand, U.schlamm, merk.z.mul(0.8)).mul(flecken.mul(0.22).add(0.95)).mul(fein.mul(0.05).add(1)).mul(korn.mul(0.08).add(1));
  // Streu: Blattreste und Holzstückchen auf dem Boden unter den Pflanzen
  const streuN = mx_worley_noise_float(P.xz.mul(5.5)).add(mx_noise_float(P.xz.mul(2.2)).mul(0.3));
  const streu = smoothstep(0.62, 0.38, streuN.sub(merk.y.max(0).mul(0.45)).add(0.25)).mul(merk.y.max(0).mul(1.2).min(1));
  const streuF = mix(vec3(0.16, 0.11, 0.06), vec3(0.3, 0.24, 0.13), mx_noise_float(P.xz.mul(13.0)).mul(0.5).add(0.5));
  A = mix(A, streuF, streu.mul(0.85));
  // fern als Fläche: Wald jenseits (merk.y < 0)
  const wald = merk.y.min(0).negate();
  A = mix(A, vec3(0.035, 0.05, 0.025).mul(mx_noise_float(P.xz.mul(0.02)).mul(0.4).add(1)), wald);
  m.colorNode = nassDunkel(A, merk.x);
  m.roughnessNode = mix(float(0.92), float(0.42), pow(merk.x, 3.0));
  const h = korn.mul(0.0012).add(rippelFern(P)).add(fein.mul(0.004));
  m.normalNode = kornNormale(h);
  return m;
})();
// Blatt: Chlorophyll, Alterung (gelb → braun), Spitzenbräune der Trockenzeit, Mittelrippe — Licht geht durch den Stoff
const blattFarbe = Fn(([gruen]) => {
  const wd = attribute('merk', 'vec3'), id = attribute('iDaten', 'vec4'), P = positionWorld;
  const alter = id.x, jit = id.y, ao = id.z;
  let c = gruen.mul(jit.mul(0.12).add(1)).mul(mx_noise_float(P.mul(3.0)).mul(0.12).add(1));
  c = mix(c, vec3(0.32, 0.27, 0.07), smoothstep(0.5, 0.78, alter));
  c = mix(c, vec3(0.2, 0.12, 0.055), smoothstep(0.78, 0.96, alter));
  const spitze = smoothstep(0.78, 1.0, wd.y).mul(U.trocken).mul(0.75).mul(smoothstep(0.3, 1.0, wd.x));
  c = mix(c, vec3(0.28, 0.2, 0.08), spitze);
  c = mix(c, c.mul(1.35).add(vec3(0.02, 0.02, 0.0)), smoothstep(0.2, 0.0, abs(wd.z)).mul(select(wd.z.lessThan(2.5), float(1), float(0))));
  // Rhachis und Fiederachsen: grünbraun
  c = select(wd.z.greaterThan(2.5), mix(vec3(0.12, 0.11, 0.05), vec3(0.2, 0.14, 0.07), alter), c);
  // Crozier: braune Spreuschuppen
  c = select(abs(wd.z.sub(2.0)).lessThan(0.1), mix(vec3(0.16, 0.2, 0.06), vec3(0.24, 0.13, 0.06), mx_noise_float(P.mul(60.0)).mul(0.5).add(0.5)), c);
  return c.mul(float(1).sub(ao.mul(0.45).mul(smoothstep(0.7, 0.1, wd.x))));
});
const blattStoff = (art) => {
  const m = new THREE.MeshSSSNodeMaterial({ side: THREE.DoubleSide });
  const gruen = [vec3(0.05, 0.095, 0.025), vec3(0.075, 0.12, 0.035), vec3(0.07, 0.115, 0.035), vec3(0.022, 0.036, 0.02)][art];
  const c = blattFarbe(gruen);
  m.colorNode = c;
  m.roughnessNode = float([0.42, 0.62, 0.58, 0.7][art]);
  m.thicknessColorNode = c.mul(vec3(1.15, 1.2, 0.6));
  m.thicknessDistortionNode = float(0.25); m.thicknessAmbientNode = float(0.0); m.thicknessAttenuationNode = float(1.0);
  m.thicknessPowerNode = float(6.0); m.thicknessScaleNode = float(1.6);
  return m;
};
// Rinde: Blattbasen-Polster (Palmfarn), Faser und Wurzelmantel (Baumfarn)
const rindeStoff = (() => {
  const m = new THREE.MeshStandardNodeMaterial();
  const rd = attribute('merk', 'vec3'), P = positionWorld;
  const n = mx_noise_float(P.mul(vec3(30, 4, 30))).mul(0.5).add(0.5), n2 = mx_noise_float(P.mul(140.0)).mul(0.5).add(0.5);
  const palm = mix(vec3(0.075, 0.06, 0.04), vec3(0.24, 0.19, 0.12).mul(n.mul(0.4).add(0.8)), rd.x).mul(n2.mul(0.3).add(0.85));
  const baum = mix(vec3(0.06, 0.045, 0.03), vec3(0.15, 0.1, 0.06), n).mul(rd.x.mul(0.7).add(1)).mul(n2.mul(0.35).add(0.8));
  m.colorNode = select(rd.z.lessThan(1.5), palm, baum);
  m.roughnessNode = float(0.88);
  m.normalNode = kornNormale(n.mul(0.004).add(n2.mul(0.0015)));
  return m;
})();
const halmStoff = (() => {
  const m = new THREE.MeshSSSNodeMaterial();
  const hd = attribute('merk', 'vec3'), id = attribute('iDaten', 'vec4'), P = positionWorld;
  const gr = mix(vec3(0.07, 0.1, 0.035), vec3(0.13, 0.13, 0.05), id.x).mul(mx_noise_float(P.mul(vec3(8, 1, 8))).mul(0.2).add(1));
  const rille = sin(P.x.add(P.z).mul(0).add(attribute('merk', 'vec3').y)).mul(0);
  let c = mix(gr, vec3(0.05, 0.045, 0.03), hd.y.add(rille));
  c = select(hd.x.greaterThan(0.93).and(id.y.greaterThan(0.5)), vec3(0.2, 0.15, 0.07), c); // Sporenähre
  m.colorNode = c; m.roughnessNode = float(0.5);
  m.thicknessColorNode = c.mul(vec3(1.0, 1.4, 0.5)); m.thicknessPowerNode = float(6); m.thicknessScaleNode = float(1.6); m.thicknessAttenuationNode = float(1);
  return m;
})();
const nadelStoff = (() => {
  const m = new THREE.MeshSSSNodeMaterial();
  const nd = attribute('merk', 'vec3'), id = attribute('iDaten', 'vec4'), P = positionWorld;
  const n = mx_noise_float(P.mul(0.9)).mul(0.5).add(0.5);
  const c = select(nd.x.greaterThan(0.5), mix(vec3(0.035, 0.055, 0.025), vec3(0.07, 0.085, 0.035), n.mul(id.x.mul(0.5).add(0.5))), vec3(0.09, 0.07, 0.05));
  m.colorNode = c; m.roughnessNode = float(0.85);
  m.thicknessColorNode = c.mul(vec3(1.2, 1.3, 0.7)).mul(nd.x); m.thicknessPowerNode = float(4); m.thicknessScaleNode = float(1.2); m.thicknessDistortionNode = float(0.5); m.thicknessAttenuationNode = float(1);
  return m;
})();
const steinStoff = (() => { const m = new THREE.MeshStandardNodeMaterial(); const id = attribute('iDaten', 'vec4'); const P = positionWorld; m.colorNode = mix(vec3(0.33, 0.27, 0.2), vec3(0.45, 0.38, 0.3), id.x).mul(mx_noise_float(P.mul(90.0)).mul(0.15).add(0.92)); m.roughnessNode = float(0.8); return m; })();
const holzStoff = (() => { const m = new THREE.MeshStandardNodeMaterial(); const id = attribute('iDaten', 'vec4'); m.colorNode = mix(vec3(0.14, 0.1, 0.065), vec3(0.3, 0.24, 0.17), id.x); m.roughnessNode = float(0.9); return m; })();
// Haut: Schuppenrosetten (Worley), Gegenschattierung, Schlamm an den Beinen bis über die Wasserlinie
const hautStoff = (() => {
  const m = new THREE.MeshStandardNodeMaterial();
  const P = positionWorld, hm = attribute('merk', 'vec3');
  const sch = mx_worley_noise_float(P.mul(7.0)), gross = mx_noise_float(P.mul(0.6)).mul(0.5).add(0.5);
  let c = mix(vec3(0.17, 0.15, 0.12), vec3(0.27, 0.23, 0.18), smoothstep(0.2, -0.6, normalWorld.y)).mul(gross.mul(0.3).add(0.85));
  c = c.mul(sch.mul(0.35).add(0.8));
  const schl = smoothstep(U.pegel.add(1.2), U.pegel.add(0.3), P.y);
  c = mix(c, vec3(0.13, 0.1, 0.07), schl.mul(0.85));
  m.colorNode = c; m.roughnessNode = mix(float(0.75), float(0.35), schl);
  m.normalNode = kornNormale(sch.mul(0.02).add(mx_noise_float(P.mul(vec3(2.5, 9, 2.5))).mul(0.012)));
  return m;
})();

// Wasser: Spiegel mit Wellenverzerrung, Fresnel (n = 1,333), trübe Fracht, Sonnenglitzern nach Cox & Munk
const spiegel = reflector({ resolutionScale: +q.get('spiegel') || 0.5 });
spiegel.target.rotateX(-Math.PI / 2); spiegel.target.position.y = d.pegel; scene.add(spiegel.target);
const wasserStoff = (() => {
  const m = new THREE.MeshBasicNodeMaterial();
  const P = positionWorld, t = time.mul(0.35);
  const wx = mx_noise_float(vec3(P.x.mul(0.9), P.z.mul(2.2), t)).add(mx_noise_float(vec3(P.x.mul(3.1), P.z.mul(5.3), t.mul(1.7))).mul(0.4));
  const wz = mx_noise_float(vec3(P.x.mul(1.1).add(31), P.z.mul(2.0), t)).add(mx_noise_float(vec3(P.x.mul(2.7), P.z.mul(6.1).add(7), t.mul(1.5))).mul(0.4));
  const N = normalize(vec3(wx.mul(0.05), 1, wz.mul(0.05)));
  const V = normalize(cameraPosition.sub(P)), cosV = max(dot(N, V), 0.001);
  const F = pow(cosV.oneMinus(), 5).mul(0.98).add(0.02);
  spiegel.uvNode = spiegel.uvNode.add(vec2(wx, wz).mul(0.012).div(length(cameraPosition.sub(P)).mul(0.02).add(1)));
  const ref = spiegel.rgb;
  // Glitzern: Facettenverteilung nach Cox & Munk, σ² = 0,003 + 0,00512·U
  const Hn = normalize(U.sonne.add(V)), hy = max(Hn.y, 0.01), tan2 = hy.mul(hy).oneMinus().div(hy.mul(hy));
  const pf = exp(tan2.negate().div(U.sigma2)).div(U.sigma2.mul(Math.PI).mul(pow(hy, 4)));
  const glanz = U.sonneBoden.mul(pf).mul(F).div(cosV.mul(4)).mul(E_SONNE).mul(0.5);
  const koerper = vec3(0.085, 0.075, 0.05).mul(U.sonneBoden.mul(max(U.sonne.y, 0)).add(vec3(...hm).mul(Math.PI))).mul(E_SONNE / Math.PI);
  m.colorNode = q.get('dbg') === 'spiegel' ? ref : mix(koerper, ref, F.mul(0.85).add(0.1)).add(glanz);
  return m;
})();

// ── Gestalt → Szene ──
function geo(g) {
  const b = new THREE.BufferGeometry();
  b.setAttribute('position', new THREE.BufferAttribute(g.pos, 3)); b.setAttribute('normal', new THREE.BufferAttribute(g.nor, 3));
  b.setAttribute('merk', new THREE.BufferAttribute(g.merk, 3)); b.setIndex(new THREE.BufferAttribute(g.idx, 1));
  b.computeBoundingSphere(); return b;
}
const L_ = WELT.schichten;
{ const m = new THREE.Mesh(geo(L_.gelaende), sandStoff); m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
{ const m = new THREE.Mesh(geo(L_.staemme), rindeStoff); m.castShadow = m.receiveShadow = true; scene.add(m); }
{ const m = new THREE.Mesh(geo(L_.staemmeFern), rindeStoff); m.castShadow = m.receiveShadow = true; scene.add(m); }
if (L_.sauropoden.dreiecke) { const m = new THREE.Mesh(geo(L_.sauropoden), hautStoff); m.castShadow = m.receiveShadow = true; scene.add(m); }
{
  const wg = new THREE.PlaneGeometry(9000, 9000, 1, 1); wg.rotateX(-Math.PI / 2);
  const w = new THREE.Mesh(wg, wasserStoff); w.position.set(0, d.pegel, -4500 + 3); w.receiveShadow = false; scene.add(w);
}
const STOFFE = { blatt: [blattStoff(0), blattStoff(1), blattStoff(2), blattStoff(3)], halm: halmStoff, nadel: nadelStoff, stein: steinStoff, holz: holzStoff };
for (const sc of L_.scharen) {
  const g = geo(sc.gestalt);
  g.setAttribute('iDaten', new THREE.InstancedBufferAttribute(sc.daten, 4));
  const art = sc.name.startsWith('palmfarn') ? 0 : sc.name.startsWith('farn') ? 1 : sc.name.startsWith('ast') ? 3 : 2;
  const mat = sc.stoff === 'blatt' ? STOFFE.blatt[art] : STOFFE[sc.stoff];
  const m = new THREE.InstancedMesh(g, mat, sc.anzahl);
  m.instanceMatrix.array.set(sc.matrizen); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  m.castShadow = sc.schatten; m.receiveShadow = true; scene.add(m);
}

// ── Bild: Szene → Objektiv (cos⁴-Randabfall) → AgX → Filmkorn ──
const pipeline = new THREE.RenderPipeline(renderer);
const szene = pass(scene, camera, { samples: +q.get('msaa') || 4 });
const roh = szene.getTextureNode('output');
const film = Fn(() => {
  const asp = W / Hh, off = screenUV.sub(0.5).mul(vec2(asp, 1)).mul(2 * Math.tan(d.kamera.fovV / 2));
  const r2 = dot(off, off), cos4 = float(1).div(r2.add(1).mul(r2.add(1)));
  const lin = roh.rgb.mul(cos4.mul(0.55).add(0.45));
  const tm = renderOutput(vec4(lin, 1)).rgb;
  const k = hash(screenCoordinate.xy.add(vec2(frameId.mod(64).mul(17.0), 3.1)).dot(vec2(1, 1913))).sub(0.5);
  return vec4(tm.add(k.mul(0.028).mul(smoothstep(0.0, 0.25, luminance(tm)).mul(smoothstep(1.0, 0.6, luminance(tm))))), 1);
});
pipeline.outputNode = film();
pipeline.outputColorTransform = false;

// ── Laufen: rechnet nur, solange der Tab sichtbar ist (rAF) ──
let ms = [], gpu = [], frames = 0, laufend = q.get('lauf') === '1';
const lehrenErgebnis = q.has('lehren') ? lehren(p) : null;
function info() {
  const r = renderer.info.render;
  const lw = lehrenErgebnis ? `\nlehren ${lehrenErgebnis.filter((x) => x.wahr).length} von ${lehrenErgebnis.length} wahr` : '';
  const cpu = ms.length ? (ms.reduce((a, b) => a + b, 0) / ms.length).toFixed(1) : '–', g = gpu.length ? (gpu.reduce((a, b) => a + b, 0) / gpu.length).toFixed(1) : '–';
  hud.textContent = `Erde · ${p.alter_Ma} Ma · Sonne ${d.sonne_hoehe_grad.toFixed(1)}° · Tag ${d.tag_h.toFixed(2)} h · CO₂ ${d.co2_ppm} ppm · ${d.T_global.toFixed(1)} °C\n` +
    `${W}×${Hh} · Dreiecke gebaut ${(WELT.dreiecke / 1e6).toFixed(2)} M · gezeichnet ${(r.triangles / 1e6).toFixed(2)} M · Aufrufe ${r.drawCalls ?? r.calls} · Bau ${tBau.toFixed(0)} ms · GPU ${g} ms · CPU ${cpu} ms` + lw;
  if (q.has('clean')) hud.style.display = 'none';
}
async function bild() {
  const a = performance.now();
  pipeline.render();
  ms.push(performance.now() - a); if (ms.length > 30) ms.shift();
  frames++;
  if (renderer.backend.trackTimestamp && frames % 4 === 0) { try { await renderer.resolveTimestampsAsync(THREE.TimestampQuery.RENDER); const t = renderer.info.render.timestamp; if (t) { gpu.push(t); if (gpu.length > 20) gpu.shift(); } } catch (e) {} }
}
async function schleife() { await bild(); info(); if (laufend || frames < 40) requestAnimationFrame(schleife); }
requestAnimationFrame(schleife);
window.ERDE = { WELT, lehren: () => lehren(p), d, renderer, scene, camera,
  async speichern(name = 'bild.jpg', ort = '') {
    pipeline.render();
    const blob = await new Promise((res) => renderer.domElement.toBlob(res, 'image/jpeg', 0.93));
    const r = await fetch('/speichern?name=' + name + (ort ? '&ort=' + ort : ''), { method: 'POST', body: blob });
    return r.text();
  } };
return window;
}
// PRÄGUNG DES EINBAUS 21ec9ac9f96fa3db — eine Hand an dieser Datei bricht sie, der nächste Einbau hält dann
