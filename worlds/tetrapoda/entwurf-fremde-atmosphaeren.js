// DIE BÜHNE DES ENTWURFS fremde-atmosphaeren — GESCHRIEBEN von `werkbank entwurf einbau fremde-atmosphaeren` aus artifacts/entwurf/fremde-atmosphaeren/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: planet-core.js FREMDE_ATMOSPHAEREN (wirt.kern).
// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).
import * as __THREE from 'three/webgpu';
import {
  Fn, uniform, vec3, float, exp, max, min, pow, mix, dot, normalize, length, sqrt, clamp, smoothstep, asin, cross, select,
  positionWorld, cameraPosition, normalWorld, attribute, screenCoordinate, hash, mx_noise_vec3, mx_fractal_noise_float,
  mx_noise_float, instanceIndex, abs, positionWorldDirection, uv, cos, sin, atan, texture, vec2, If,
} from 'three/tsl';
export const KERN = {"entwurf":"fremde-atmosphaeren","datei":"planet-core.js","ns":"FREMDE_ATMOSPHAEREN","namen":["PARAMETER","WERTE","build","lehren"],"sha":"6de76937c286"};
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
const { PARAMETER, WERTE, build, lehren } = __k;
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
const info = document.getElementById('info');
const Q = new URLSearchParams(location.search);
const tab = PARAMETER.map((z) => [...z]);
for (const z of tab) if (Q.has(z[0])) z[4] = parseFloat(Q.get(z[0]));
const FORMEN = { // eine andere Form ist ein anderer Wert
  'mars-mittag': { sonneHoehe: 55, sonneAzimut: 25 },
  'mars-sturm': { tauStaub: 3.5 },
  'mars-klar': { tauStaub: 0.25 },
  'erde-abend': { druck: 101325, molmasse: 0.02897, rayleighKoeff: 1, temperatur: 288, schwere: 9.81, planetRadius: 6.371e6, sonnenAbstand: 1, tauStaub: 0.08, staubSkala: 1.5e3, rEff: 0.3, omegaRot: 0.95, omegaGruen: 0.95, omegaBlau: 0.94, gKoerper: 0.6 },
};
if (Q.has('form') && FORMEN[Q.get('form')]) for (const [k, v] of Object.entries(FORMEN[Q.get('form')])) tab.find((z) => z[0] === k)[4] = v;
const p = WERTE(tab);

const BREITE = Q.has('b') ? +Q.get('b') : Math.min(innerWidth, 2560);
const SEITE = 2.39;
const HFOV = 62;
const t0 = performance.now();
const B = build(p, { px: (HFOV / BREITE) * (Math.PI / 180), blickAzimut: 0 });
const tBau = performance.now() - t0;
const d = B.d;

const renderer = new THREE.WebGPURenderer({ antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(1);
renderer.toneMapping = Q.get('tm') === 'agx' ? THREE.AgXToneMapping : THREE.NeutralToneMapping;
renderer.toneMappingExposure = Q.has('bel') ? +Q.get('bel') : 0.045;
document.body.appendChild(renderer.domElement);
await renderer.init();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, SEITE, 0.02, 3e5);
camera.position.set(d.kamera[0], B.kameraY, d.kamera[1]);
let gier = Q.has('gier') ? +Q.get('gier') : 4, nick = Q.has('nick') ? +Q.get('nick') : -3.5, hfov = Q.has('fov') ? +Q.get('fov') : HFOV;

// ---- Uniforms aus derive ----
const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const uSonne = uniform(v3(d.sonne));
const uF = uniform(d.F);
const uTau = uniform(v3(d.tauStaub));
const uTauR = uniform(v3(d.tauR));
const uX = uniform(v3(d.x));
const uOmK = uniform(v3(d.omegaK));
const uOm = uniform(v3(d.omega));
const uGK = uniform(p.gKoerper);
const uRH = uniform(d.RHs);
const uHs = uniform(p.staubSkala);
const uSonneRad = uniform(d.sonneRadius);
const uBlick = uniform(new THREE.Vector3(0, 0, -1));
const uSonneFrei = uniform(B.sonneFrei);
const uPx = uniform((HFOV / BREITE) * (Math.PI / 180));
const PI4 = 4 * Math.PI;
const abfall = (a, b, x) => float(1).sub(smoothstep(a, b, x)); // 1 unter a, 0 über b (WGSL-smoothstep verlangt a < b)

// ================= LICHT: je Gesetz EINE Funktion =================
// Luftmasse in der Kugelschale (exponentielle Schicht, Skalenhöhe H): m(µ) = √((R/H·µ)² + 2R/H + 1) − R/H·µ
const luftmasse = Fn(([mu]) => {
  const a = uRH.mul(max(mu, -0.02));
  return sqrt(a.mul(a).add(uRH.mul(2)).add(1)).sub(a);
});
// Winkel zwischen zwei Einheitsvektoren, genau auch bei 0,1°: θ = 2·asin(|a−b|/2)
const winkel = Fn(([a, b]) => asin(clamp(length(a.sub(b)).mul(0.5), 0, 1)).mul(2));
// Staubphase · ω (4π-normiert): ½·Beugung (verlustfrei, Breite ∝ 1/x) + ½·ω_Körper·HG(g_Körper)
//   Beugung je Größe: P = ½x²(1 + (xθ)²/4)^(-3/2) — Airy-Kern mit θ^-3-Flanke, Integral 1; 3 Größen log-normal
const beugung = Fn(([th]) => {
  const beug = vec3(0).toVar();
  for (let i = 0; i < 3; i++) {
    const x = uX.mul(d.groessen[i]);
    const u = x.mul(th);
    beug.addAssign(x.mul(x).mul(0.5).mul(pow(u.mul(u).mul(0.25).add(1), -1.5)).mul(d.groessenGewicht[i]));
  }
  return beug;
});
const koerperPhase = Fn(([c]) => {
  const g = uGK;
  return uOmK.mul(float(1).sub(g.mul(g)).div(pow(float(1).add(g.mul(g)).sub(g.mul(2).mul(c)), 1.5)));
});
const staubPhase = Fn(([th, c]) => beugung(th).mul(0.5).add(koerperPhase(c).mul(0.5)));
// Kleinwinkel-Mehrfachbeugung (der blaue Hof): Beugung kostet keine Energie, sie lenkt nur um.
//   Entlang des Sonnenpfads (Beugungstiefe τd = ½τ·m0) wird der Strahl n-mal gebeugt, Poisson(n; τd);
//   nach n Ereignissen ist die Winkelverteilung Gauß mit σn² = n·2/x² (Airy-Kern, Breite ∝ λ/r).
//   L(θ) = F·e^(−τ_rest)·Σ Pois(n)·e^(−θ²/2σn²)/(2πσn²). Blau (großes x) bleibt eng und hell, Rot zerfließt.
const kleinwinkelHalo = Fn(([v]) => {
  const th = winkel(v, uSonne), m0 = luftmasse(uSonne.y);
  const tauD = uTau.mul(0.5).mul(m0), rest = uTau.mul(0.5).add(uTauR).mul(m0);
  // Der Beugungskern ½x²(1+(xθ)²/4)^(-3/2) ist der 2D-Poisson-(Cauchy-)Kern a/(2π(θ²+a²)^(3/2)), a = 2/x —
  //   eine STABILE Verteilung: n Faltungen ergeben denselben Kern mit a_n = n·a (linear, nicht √n).
  //   Größenmischung: ā = Σ w_i·2/(x·f_i) (Querschnitts-Gewichte der log-normalen Verteilung).
  let af = 0; for (let i = 0; i < 3; i++) af += (d.groessenGewicht[i] * 2) / d.groessen[i];
  const a1 = vec3(af).div(uX);
  const L = vec3(0).toVar();
  let pn = exp(tauD.negate());
  for (let n = 1; n <= 14; n++) {
    pn = pn.mul(tauD).div(n);
    const an = a1.mul(n);
    L.addAssign(pn.mul(an).div(pow(th.mul(th).add(an.mul(an)), 1.5)).div(2 * Math.PI));
  }
  return L.mul(exp(rest.negate())).mul(uF);
});
// Rayleigh: P = ¾(1 + cos²θ)
const rayleighPhase = Fn(([c]) => c.mul(c).add(1).mul(0.75));
// Einfachstreuung, Beobachter am Boden, Schicht homogen gemischt:
//   L = F/4π · ωP · m/(m−m0) · (e^(−τm0) − e^(−τm))
const einfachStreuung = Fn(([v]) => {
  const m = luftmasse(v.y), m0 = luftmasse(uSonne.y);
  const c = dot(v, uSonne);
  const tau = uTau.add(uTauR);
  // die Beugungshälfte trägt der kleinwinkelHalo; hier nur der Körperanteil + Rayleigh
  const quelle = koerperPhase(c).mul(0.5).mul(uTau).add(uTauR.mul(rayleighPhase(c))).div(tau);
  const dm = m.sub(m0), dmS = select(abs(dm).lessThan(1e-3), float(1e-3), dm);
  const fak = exp(tau.mul(m0).negate()).sub(exp(tau.mul(m).negate())).mul(m).div(dmS);
  return quelle.mul(fak).mul(uF.div(PI4));
});
// Mehrfachstreuung: Quelle J = (aus dem Strahl entfernte, gestreute Leistung) · Nachstreu-Verstärkung / 4π,
//   mit Vorwärts-Gedächtnis (1 + ḡ·cos Δaz); Pfad bis zur Tiefe τm: L = J·(1 − e^(−τm))
const mehrfachQuelle = Fn(([v]) => {
  const m0 = luftmasse(uSonne.y), tau = uTau.add(uTauR);
  const omq = uTau.mul(uOm).add(uTauR).div(tau);
  const E0 = uF.div(m0).mul(float(1).sub(exp(tau.mul(m0).negate()))); // Strahl-Verlust je Horizontalfläche
  const a = omq.mul(float(1).sub(exp(tau.mul(-1.66)))); // Nachstreu-Anteil (Diffusfaktor 1,66)
  const verst = omq.mul(a).div(float(1).sub(a.mul(0.85)));
  const sh = normalize(vec3(uSonne.x, 0, uSonne.z)), vh = normalize(vec3(v.x, 0.0001, v.z));
  const gedaechtnis = dot(sh, vh).mul(0.45).add(1);
  return E0.mul(verst).mul(gedaechtnis).div(PI4).mul(1.9);
});
const mehrfachStreuung = Fn(([v]) => {
  const tau = uTau.add(uTauR), m = luftmasse(v.y);
  return mehrfachQuelle(v).mul(float(1).sub(exp(tau.mul(m).negate())));
});
// Durchlässigkeit zur Sonne: T0 = e^(−τ·m0), grau im Sichtbaren (Staub) · λ^-4 (Rayleigh)
const sonnenDurchlass = Fn(() => exp(uTau.add(uTauR).mul(luftmasse(uSonne.y)).negate()));
// Sonnenscheibe: L = F/(π θs²) · Randverdunklung 1 − u(1 − √(1−ρ²)), u = 0,6 (Pierce & Slaughter 1977)
const sonnenScheibe = Fn(([v]) => {
  const th = winkel(v, uSonne), rho = th.div(uSonneRad);
  const rand = float(1).sub(float(1).sub(sqrt(max(float(1).sub(rho.mul(rho)), 0))).mul(0.6));
  const kante = abfall(float(1).sub(uPx.div(uSonneRad)), float(1).add(uPx.div(uSonneRad)), rho);
  return sonnenDurchlass().mul(uF.div(uSonneRad.mul(uSonneRad).mul(Math.PI * 0.8))).mul(rand).mul(kante);
});
// Himmel ohne Scheibe
const himmel = Fn(([v]) => einfachStreuung(v).add(mehrfachStreuung(v)).add(kleinwinkelHalo(v)));
// Luftperspektive: Strecke s am Boden, τs = τ·s/H; L = L0·e^(−τs) + (J_einfach + J_mehrfach)·(1 − e^(−τs))
const luftQuelle = Fn(([v]) => {
  const tau = uTau.add(uTauR), c = dot(v, uSonne), th = winkel(v, uSonne);
  const jE = staubPhase(th, c).mul(uTau).add(uTauR.mul(rayleighPhase(c))).div(tau).mul(sonnenDurchlass()).mul(uF.div(PI4));
  return jE.add(mehrfachQuelle(v));
});
// J(v) hängt nur von der Richtung ab → sein Gedächtnis ist eine Richtungs-Tafel (gebacken unten, Schlüssel = Uniforms)
const quelleRT = new THREE.RenderTarget(512, 256, { type: THREE.HalfFloatType, depthBuffer: false });
quelleRT.texture.wrapS = THREE.RepeatWrapping; quelleRT.texture.minFilter = quelleRT.texture.magFilter = THREE.LinearFilter;
const richtungUV = Fn(([N]) => vec2(atan(N.z, N.x).div(2 * Math.PI).add(0.5), float(0.5).sub(asin(clamp(N.y, -1, 1)).div(Math.PI))));
const luftperspektive = Fn(([L0, v, s]) => {
  const T = exp(uTau.add(uTauR).mul(s).div(uHs).negate());
  return L0.mul(T).add(texture(quelleRT.texture, richtungUV(v)).rgb.mul(float(1).sub(T)));
});
// Objektiv-Streulicht: PSF = a/(2πθ0²)·(1 + θ²/θ0²)^(-3/2), zwei Kerne (Kern 0,6°, Schleier 9°)
const objektivStreulicht = Fn(([v]) => {
  const th = winkel(v, uSonne), E = sonnenDurchlass().mul(uF).mul(uSonneFrei);
  const k = (a, t0) => float(a / (2 * Math.PI * t0 * t0)).mul(pow(th.mul(th).div(t0 * t0).add(1), -1.5));
  return E.mul(k(0.006, 0.0105).add(k(0.02, 0.16)));
});
// Himmelsbeleuchtung einer Fläche mit Normale N: 8 kosinus-verteilte Richtungen; unter dem Horizont: Boden
const RICHT = (() => { const a = []; for (let i = 0; i < 8; i++) { const u = (i + 0.5) / 8, ph = i * 2.39996; const s = Math.sqrt(1 - u); a.push([s * Math.cos(ph), Math.sqrt(u), s * Math.sin(ph)]); } return a; })();
const himmelIrradianz = Fn(([N, albedoBoden]) => {
  const T = normalize(cross(vec3(0.0001, 0, 1), N)), Bt = cross(N, T);
  const boden = himmel(vec3(0, 1, 0)).mul(albedoBoden).mul(1.2);
  const E = vec3(0).toVar();
  for (const [lx, ly, lz] of RICHT) {
    const r = T.mul(lx).add(N.mul(ly)).add(Bt.mul(lz));
    const L = mix(boden, himmel(normalize(vec3(r.x, max(r.y, 0.004), r.z))), smoothstep(-0.02, 0.02, r.y));
    E.addAssign(L);
  }
  return E.mul(Math.PI / 8);
});
// Gedächtnis der Funktion himmelIrradianz: E(N) über alle Normalen, 128×64, gebacken je Parametersatz
//   (Schlüssel = die Uniforms; wegwerfbar, nie falsch). Abbildung N ↔ uv: u = atan2(z,x)/2π + ½, v = asin(y)/π + ½
const irrRT = new THREE.RenderTarget(128, 64, { type: THREE.HalfFloatType, depthBuffer: false });
irrRT.texture.wrapS = THREE.RepeatWrapping; irrRT.texture.minFilter = irrRT.texture.magFilter = THREE.LinearFilter;
const tafelBacken = (rt, fn) => {
  const m = new THREE.MeshBasicNodeMaterial();
  m.colorNode = Fn(() => {
    const t = uv(), ph = t.x.sub(0.5).mul(2 * Math.PI), el = t.y.sub(0.5).mul(Math.PI);
    return fn(vec3(cos(el).mul(cos(ph)), sin(el), cos(el).mul(sin(ph))));
  })();
  const sz = new THREE.Scene(); sz.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
  const oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return () => { renderer.setRenderTarget(rt); renderer.render(sz, oc); renderer.setRenderTarget(null); };
};
const irradianzBacken = () => {
  const a = tafelBacken(irrRT, (N) => himmelIrradianz(N, ALB_SAND)), b = tafelBacken(quelleRT, (v) => luftQuelle(v));
  return () => { a(); b(); };
};
const himmelLicht = Fn(([N]) => texture(irrRT.texture, richtungUV(N)).rgb); // Zielbild-Zeilen laufen von oben
// Regolith: Lommel-Seeliger + Lambert (Hapke-Grenzfall dunkler Böden), für das direkte Sonnenlicht
const regolithBRDF = Fn(([N, l, v, alb]) => {
  const mu0 = max(dot(N, l), 0), mu = max(dot(N, v.negate()), 0.05);
  return alb.div(Math.PI).mul(mu0.mul(0.5).add(mu0.mul(0.5).div(mu0.add(mu)).mul(2)));
});
// Natürliche Vignettierung cos⁴ (teilkompensiert) und Filmkorn
const kamera = Fn(([L, v]) => {
  const cphi = max(dot(v, uBlick), 0.2);
  const vig = mix(float(1), cphi.mul(cphi).mul(cphi).mul(cphi), 0.55);
  const korn = hash(screenCoordinate.x.add(screenCoordinate.y.mul(4099.0))).sub(0.5).mul(0.07).add(1);
  return L.mul(vig).mul(korn);
});
// Feinrelief (Korn der Oberfläche): Normalen-Störung, ausgeblendet, wo die Welle unter 2 px fällt
const kornNormale = Fn(([N, P, dist, amp]) => {
  const fuss = dist.mul(uPx), n = vec3(0).toVar();
  If(fuss.lessThan(0.22), () => {
    n.assign(mx_noise_vec3(P.mul(9.0)).mul(abfall(0.06, 0.22, fuss)));
    If(fuss.lessThan(0.05), () => { n.addAssign(mx_noise_vec3(P.mul(41.0)).mul(abfall(0.012, 0.05, fuss)).mul(0.6)); });
  });
  return normalize(N.add(n.mul(amp)));
});

// ---- Stoff: Grund ----
// Albedo (linear, R G B) nach Pancam-Spektren: heller Staub 0,35 / 0,16 / 0,06 · dunkler Sand · Basalt (Bell 2004)
const ALB_STAUB = vec3(0.35, 0.16, 0.062), ALB_SAND = vec3(0.17, 0.085, 0.05), ALB_BASALT = vec3(0.115, 0.092, 0.078);
const gelaendeFarbe = Fn(() => {
  const P = positionWorld, V = P.sub(cameraPosition), s = length(V), v = V.div(s);
  const staubA = attribute('staub', 'float'), sichtA = attribute('sicht', 'float');
  const fuss = s.mul(uPx);
  const fleck = float(0).toVar(), kies = float(0).toVar();
  If(fuss.lessThan(1.2), () => {
    fleck.assign(mx_fractal_noise_float(P.xz.mul(0.7), 3, 2.0, 0.5).mul(abfall(0.3, 1.2, fuss)));
    // Kies und Grus: Körner 1–4 cm, Gipfel eines Rauschfelds (Anteil ≈ k der Golombek-Verteilung unterhalb des kleinsten Steins)
    If(fuss.lessThan(0.06), () => { kies.assign(smoothstep(0.3, 0.55, mx_noise_float(P.mul(34.0))).add(smoothstep(0.4, 0.6, mx_noise_float(P.mul(90.0)).mul(abfall(0.006, 0.02, fuss)))).mul(abfall(0.02, 0.06, fuss))); });
  });
  const st = clamp(staubA.add(fleck.mul(0.6)), 0, 1);
  const alb = mix(mix(ALB_SAND, ALB_STAUB, st), ALB_BASALT.mul(0.8), kies.mul(0.85));
  const N = kornNormale(normalize(normalWorld), P, s, float(0.4));
  const E = himmelLicht(N).mul(sichtA);
  const direkt = regolithBRDF(N, uSonne, v, alb).mul(sonnenDurchlass()).mul(uF);
  const L0 = alb.div(Math.PI).mul(E).add(direkt);
  const L = luftperspektive(L0, v, s).add(objektivStreulicht(v));
  return kamera(L, v);
});
// ---- Stoff: Stein (Basalt, Staubhaut oben, Fuß im Schatten) ----
const steinFarbe = Fn(() => {
  const P = positionWorld, V = P.sub(cameraPosition), s = length(V), v = V.div(s);
  const aoA = attribute('ao', 'float');
  const N0 = normalize(normalWorld);
  const N = kornNormale(N0, P, s, float(0.35));
  const h = hash(instanceIndex);
  const bas = mix(ALB_BASALT, vec3(0.16, 0.115, 0.085), h);
  const staubHaut = smoothstep(0.25, 0.85, N0.y).mul(mx_noise_float(P.mul(13.0)).mul(0.3).add(0.65));
  const alb = mix(bas, ALB_STAUB.mul(0.9), staubHaut);
  const E = himmelLicht(N).mul(aoA);
  const direkt = regolithBRDF(N, uSonne, v, alb).mul(sonnenDurchlass()).mul(uF);
  const L0 = alb.div(Math.PI).mul(E).add(direkt);
  return kamera(luftperspektive(L0, v, s).add(objektivStreulicht(v)), v);
});
const himmelFarbe = Fn(() => {
  const v = normalize(positionWorldDirection);
  const L = himmel(v).add(sonnenScheibe(v)).add(objektivStreulicht(v));
  return kamera(L, v);
});

// ---- Szene ----
scene.backgroundNode = himmelFarbe();
const himmelMesh = null;

const g = B.grund;
const gg = new THREE.BufferGeometry();
gg.setAttribute('position', new THREE.BufferAttribute(g.pos, 3));
gg.setAttribute('normal', new THREE.BufferAttribute(g.nrm, 3));
gg.setAttribute('staub', new THREE.BufferAttribute(g.staub, 1));
gg.setAttribute('sicht', new THREE.BufferAttribute(g.sicht, 1));
gg.setIndex(new THREE.BufferAttribute(g.idx, 1));
const grundMat = new THREE.MeshBasicNodeMaterial();
grundMat.colorNode = gelaendeFarbe();
const grundMesh = new THREE.Mesh(gg, grundMat);
grundMesh.frustumCulled = false;
scene.add(grundMesh);

const steinMat = new THREE.MeshBasicNodeMaterial();
steinMat.colorNode = steinFarbe();
let dreiecke = g.idx.length / 3, aufrufe = 2, instanzen = 0;
for (const gr of B.gruppen) {
  const f = B.formen[gr.form][gr.lod];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(f.pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(f.nrm, 3));
  geo.setAttribute('ao', new THREE.BufferAttribute(f.ao, 1));
  geo.setIndex(new THREE.BufferAttribute(f.idx, 1));
  const n = gr.matrizen.length / 16;
  const im = new THREE.InstancedMesh(geo, steinMat, n);
  im.instanceMatrix.array.set(gr.matrizen); im.instanceMatrix.needsUpdate = true;
  im.frustumCulled = false;
  scene.add(im);
  dreiecke += (f.idx.length / 3) * n; aufrufe++; instanzen += n;
}

function groesse() {
  const w = BREITE, h = Math.round(w / SEITE);
  renderer.setSize(w, h, false);
  const sk = Math.min(innerWidth / w, innerHeight / h);
  renderer.domElement.style.width = w * sk + 'px'; renderer.domElement.style.height = h * sk + 'px';
  renderer.domElement.style.left = (innerWidth - w * sk) / 2 + 'px';
}
function kameraSetzen() {
  camera.fov = (2 * Math.atan(Math.tan((hfov * Math.PI) / 360) / SEITE) * 180) / Math.PI;
  camera.aspect = SEITE; camera.updateProjectionMatrix();
  const gy = (gier * Math.PI) / 180, ny = (nick * Math.PI) / 180;
  const f = new THREE.Vector3(Math.sin(gy) * Math.cos(ny), Math.sin(ny), -Math.cos(gy) * Math.cos(ny));
  camera.lookAt(camera.position.clone().add(f)); uBlick.value.copy(f);
}
groesse(); kameraSetzen();
const backen = irradianzBacken(); backen();
let bitte = true;
const zeichnen = async () => { kameraSetzen(); await renderer.renderAsync(scene, camera); };
addEventListener('resize', () => { groesse(); bitte = true; });
let zieh = null;
renderer.domElement.addEventListener('pointerdown', (e) => { zieh = [e.clientX, e.clientY, gier, nick]; });
addEventListener('pointerup', () => { zieh = null; });
addEventListener('pointermove', (e) => { if (!zieh) return; const k = hfov / renderer.domElement.clientWidth; gier = zieh[2] - (e.clientX - zieh[0]) * k; nick = Math.max(-60, Math.min(60, zieh[3] + (e.clientY - zieh[1]) * k)); bitte = true; });
addEventListener('wheel', (e) => { hfov = Math.max(4, Math.min(100, hfov * (1 + e.deltaY * 0.001))); bitte = true; });
addEventListener('keydown', (e) => { if (e.key === 'h') info.style.display = info.style.display === 'none' ? '' : 'none'; });

const mitteilen = (t) => fetch('/log', { method: 'POST', body: t }).catch(() => {});
let msBild = 0;
async function messen(n) {
  const dev = renderer.backend.device;
  await zeichnen(); await dev.queue.onSubmittedWorkDone();
  const a = performance.now();
  for (let i = 0; i < n; i++) { await zeichnen(); await dev.queue.onSubmittedWorkDone(); }
  return (performance.now() - a) / n;
}
async function schleife() {
  if (bitte && document.visibilityState === 'visible') { bitte = false; await zeichnen(); }
  requestAnimationFrame(schleife);
}
await zeichnen();
msBild = await messen(Q.has('mess') ? 30 : 4);
const lehrenErg = Q.has('lehren') ? lehren(p) : null;
const text = `Fremde Atmosphären · Mars, Gusev, Sonnenuntergang · τ ${p.tauStaub} · Sonne ${p.sonneHoehe}°\n` +
  `${(dreiecke / 1e6).toFixed(2)} Mio Dreiecke · ${aufrufe} Zeichen-Aufrufe · ${instanzen} Steine · ${B.krater.length} Krater · ${msBild.toFixed(1)} ms/Bild · Bau ${(tBau / 1000).toFixed(1)} s · ${BREITE}×${Math.round(BREITE / SEITE)}  [h]`;
info.textContent = text;
mitteilen(text + (lehrenErg ? '\n' + JSON.stringify(lehrenErg) : '') + '\nGPU ' + (renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL2'));
window.__fertig = true;
if (Q.has('speichern')) {
  await zeichnen();
  const url = renderer.domElement.toDataURL('image/jpeg', 0.94);
  await fetch('/speichern?datei=bild.jpg', { method: 'POST', body: url });
  mitteilen('gespeichert ' + url.length);
}
schleife();
return window;
}
