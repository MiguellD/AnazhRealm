// DIE BÜHNE DES ENTWURFS sukzession — GESCHRIEBEN von `werkbank entwurf einbau sukzession` aus artifacts/entwurf/sukzession/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: phyto-wald.js SUKZESSION (wirt.kern).
// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).
import * as __THREE from 'three/webgpu';
import {
  Fn, uniform, attribute, vec2, vec3, vec4, float, mix, smoothstep, clamp, pow, exp, dot, normalize, length, max, min, sin, asin, abs,
  positionLocal, positionWorld, cameraPosition, normalWorldGeometry, normalViewGeometry, cameraViewMatrix,
  mx_noise_float, mx_noise_vec3, mx_fractal_noise_float, mx_worley_noise_float, output, time
} from 'three/tsl';
export const KERN = {"entwurf":"sukzession","datei":"phyto-wald.js","ns":"SUKZESSION","namen":["RAD","PARAMETER","KOMPOSITION","szene","build","lehren"],"sha":"5edb27ee71bc"};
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
const { RAD, PARAMETER, KOMPOSITION, szene, build, lehren } = __k;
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
// ======================================================================================================
// Bühne: three.js r184 WebGPURenderer, Stoff und Licht als TSL-Knoten (je Gesetz eine benannte Funktion)
// ======================================================================================================
const Q = new URLSearchParams(location.search);
const p = szene();
for (const q of PARAMETER) if (Q.has(q.name)) p[q.name] = parseFloat(Q.get(q.name));
const SHOT = Q.has('shot');
const info = document.getElementById('info');
if (SHOT) info.style.display = 'none';

const t0 = performance.now();
const B = build(p);
const tBau = performance.now() - t0;
const d = B.d, S = B.schichten;

const renderer = new THREE.WebGPURenderer({ antialias: true, reversedDepthBuffer: true });
const W = SHOT ? KOMPOSITION.breitePx : innerWidth, H = SHOT ? KOMPOSITION.hoehePx : innerHeight;
renderer.setPixelRatio(SHOT ? 1 : Math.min(devicePixelRatio, 1.5));
renderer.setSize(W, H);
if (SHOT) { renderer.domElement.style.width = '100vw'; renderer.domElement.style.height = 'auto'; }
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = parseFloat(Q.get('belichtung') || '1.0');
renderer.shadowMap.enabled = Q.get('schatten') !== '0';
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
await renderer.init();

const scene = new THREE.Scene();
const kamera = new THREE.PerspectiveCamera(B.n.vfov, W / H, 0.05, 60000);
kamera.rotation.order = 'YXZ';
kamera.position.set(0, B.auge, 0);
kamera.rotation.x = KOMPOSITION.neigung * RAD;

// ---------- Uniformen aus dem Kern ----------
const U = {
  sonne: uniform(new THREE.Vector3(...d.sonne.dir)),
  sonnenLicht: uniform(new THREE.Vector3(...d.sonnenLicht)),
  betaR: uniform(new THREE.Vector3(...d.betaR)),
  betaM: uniform(d.betaM),
  gewinn: uniform(d.himmelGewinn),
  vergilbung: uniform(d.vergilbung),
  wind: uniform(p.wind),
};
const lin = (r, g, b) => vec3(Math.pow(r, 2.2), Math.pow(g, 2.2), Math.pow(b, 2.2));

// Gesetz: Einfachstreuung (Hoffman & Preetham) — Himmel und Luftperspektive aus EINER Formel.
const streuungTSL = Fn(([dir, sR, sM]) => {
  const ct = dot(dir, U.sonne);
  const pR = ct.mul(ct).add(1).mul(0.0596831);
  const g = 0.76;
  const pM = float((1 - g * g) * 0.0795775).div(pow(float(1 + g * g).sub(ct.mul(2 * g)), 1.5));
  const tau = U.betaR.mul(sR).add(U.betaM.mul(sM));
  const bS = U.betaR.mul(pR).add(U.betaM.mul(pM));
  return U.sonnenLicht.mul(U.gewinn).mul(bS.div(U.betaR.add(U.betaM))).mul(exp(tau.negate()).oneMinus());
});
// Gesetz: Luftmasse (Kasten & Young 1989)
const luftmasseTSL = Fn(([y]) => {
  const e = asin(max(y, 0.0)).mul(57.29578);
  return float(1).div(sin(e.mul(0.0174533)).add(pow(e.add(6.07995), -1.6364).mul(0.50572)));
});
// Gesetz: Cirrus — Eisfasern auf ≈ 9 km, von der Windscherung gestreckt; projiziert auf die Schichthöhe (uv = xz / y)
const wolkenTSL = Fn(([dir]) => {
  const y = max(dir.y, 0.015);
  const uv = dir.xz.div(y);
  const warp = mx_noise_float(vec3(uv.mul(0.6), 11.0)).mul(0.8);
  const ci = mx_fractal_noise_float(vec3(uv.x.mul(0.7).add(uv.y.mul(0.5)).add(warp), uv.y.mul(3.4).sub(uv.x.mul(0.5)), 1.3), 6, 2.1, 0.58);
  const feld = smoothstep(-0.1, 0.45, mx_noise_float(vec3(uv.mul(0.14), 4.0)).add(dir.x.mul(1.1)).sub(0.05));
  return smoothstep(-0.1, 0.55, ci).mul(feld).mul(smoothstep(0.02, 0.3, dir.y)).mul(0.85);
});
const himmelTSL = Fn(() => {
  const dir = normalize(positionWorld.sub(cameraPosition));
  const m = luftmasseTSL(dir.y);
  const L = streuungTSL(dir, m.mul(8434), m.mul(1200)).toVar();
  const ciFarbe = U.sonnenLicht.mul(0.3).add(L.mul(0.4));
  return mix(L, ciFarbe, wolkenTSL(dir));
});
const himmel = new THREE.Mesh(new THREE.SphereGeometry(50000, 96, 48), new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false, fog: false }));
himmel.material.colorNode = himmelTSL();
himmel.frustumCulled = false; himmel.renderOrder = -1;
scene.add(himmel);

// Gesetz: Luftperspektive — Extinktion e^−(βR+βM)s und Einstreuung entlang des Blickstrahls
const luftperspektive = Fn(() => {
  const v = positionWorld.sub(cameraPosition), s = length(v), dir = v.div(s);
  const T = exp(U.betaR.add(U.betaM).mul(s).negate());
  return vec4(output.rgb.mul(T).add(streuungTSL(dir, s, s)), output.a);
});
scene.fogNode = luftperspektive();

// ---------- Licht ----------
const sonne = new THREE.DirectionalLight(new THREE.Color(...d.sonnenFarbe), d.sonnenStaerke);
const ziel = new THREE.Vector3(0, B.auge - 1.6, -30);
sonne.position.copy(ziel).add(new THREE.Vector3(...d.sonne.dir).multiplyScalar(200));
sonne.target.position.copy(ziel);
sonne.castShadow = true;
sonne.shadow.mapSize.set(4096, 4096);
Object.assign(sonne.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 50, far: 400 });
sonne.shadow.bias = -0.0004; sonne.shadow.normalBias = 0.02;
scene.add(sonne, sonne.target);
const hs = d.himmelStrahl, hsMax = Math.max(...hs);
scene.add(new THREE.HemisphereLight(new THREE.Color(hs[0] / hsMax, hs[1] / hsMax, hs[2] / hsMax), new THREE.Color(0.06, 0.05, 0.04), hsMax));

// ---------- Stoffe ----------
// Gesetz: Boden-Stoff — acht Anteile aus dem Kern, Korn aus drei Maßstäben (dm, cm, mm)
// Dieselbe Mischung nah und fern; nah trägt das Korn bis in den Millimeter, fern nur, was ein Pixel dort noch zeigt.
const bodenFarbe = (nah) => Fn(() => {
  const A = attribute('stoffA', 'vec4'), Bb = attribute('stoffB', 'vec4'), P = positionWorld.xz;
  const n1 = mx_noise_float(P.mul(0.7)), n2 = mx_noise_float(P.mul(6.0).add(17.0));
  const n3 = nah ? mx_noise_float(P.mul(37.0).add(41.0)) : float(0.0);
  const n4 = nah ? mx_noise_float(P.mul(vec2(95.0, 140.0)).add(83.0)) : float(0.0);
  const nf = nah ? float(0.0) : mx_fractal_noise_float(vec3(P.mul(0.012), 3.0), 4, 2.0, 0.5);
  const kohle = mix(lin(0.10, 0.095, 0.09), lin(0.17, 0.165, 0.16), smoothstep(-0.2, 0.6, n2.add(n1.mul(0.5)))).mul(n3.mul(0.35).add(1.0));
  const asche = lin(0.80, 0.79, 0.76).mul(n3.mul(0.06).add(0.96));
  const schlamm = lin(0.13, 0.12, 0.10).mul(n2.mul(0.1).add(1.0));
  const streuGrund = mix(lin(0.29, 0.25, 0.20), lin(0.16, 0.14, 0.12), n2.mul(0.5).add(0.5));
  const streuKohle = smoothstep(0.05, 0.55, n3.add(n2.mul(0.5)).add(n4.mul(0.35)));
  const streuAsche = smoothstep(0.55, 0.85, n4.add(n3.mul(0.4))).mul(0.6);
  const streu = mix(mix(streuGrund, lin(0.09, 0.085, 0.08), streuKohle.mul(0.8)), lin(0.46, 0.45, 0.43), streuAsche).mul(n4.mul(0.15).add(1.0));
  const grasTon = mix(lin(0.70, 0.60, 0.43), lin(0.55, 0.46, 0.32), n2.mul(0.5).add(0.5)).mul(n1.mul(0.12).add(nf.mul(0.2)).add(1.0));
  const gras = mix(lin(0.42, 0.46, 0.24), grasTon, U.vergilbung);
  const wald = lin(0.14, 0.19, 0.12).mul(n2.mul(0.35).add(n1.mul(0.2)).add(1.0));
  const waldB = lin(0.23, 0.2, 0.18).mul(n2.mul(0.3).add(1.0));
  const fels = mix(lin(0.33, 0.33, 0.33), lin(0.20, 0.2, 0.2), smoothstep(-0.4, 0.4, n1.add(nf))).mul(n2.mul(0.15).add(1.0));
  const c = kohle.mul(A.x).add(asche.mul(A.y)).add(schlamm.mul(A.z)).add(streu.mul(A.w)).add(wald.mul(Bb.x)).add(waldB.mul(Bb.y)).add(fels.mul(Bb.z)).add(gras.mul(Bb.w));
  const sum = A.x.add(A.y).add(A.z).add(A.w).add(Bb.x).add(Bb.y).add(Bb.z).add(Bb.w).max(0.001);
  return c.div(sum);
})();
const bodenRauh = Fn(() => { const A = attribute('stoffA', 'vec4'); return mix(float(0.93), float(0.62), A.x).sub(attribute('stoffA', 'vec4').y.mul(0.1)); });
// Gesetz: Korn der Oberfläche — Mikrorelief als Normalenstörung, abgeblendet, wo ein Pixel es nicht mehr trägt
const bodenNormale = Fn(() => {
  const P = positionWorld, s = length(P.sub(cameraPosition));
  const st = mx_noise_vec3(P.mul(23.0)).mul(0.4).mul(smoothstep(50.0, 6.0, s));
  const n = normalize(normalWorldGeometry.add(st.sub(normalWorldGeometry.mul(dot(st, normalWorldGeometry)))));
  return normalize(cameraViewMatrix.mul(vec4(n, 0.0)).xyz);
});
function bodenStoff(nah) {
  const m = new THREE.MeshStandardNodeMaterial();
  m.colorNode = bodenFarbe(nah); m.roughnessNode = bodenRauh(); if (nah) m.normalNode = bodenNormale(); m.metalness = 0;
  return m;
}
// Gesetz: Halm-Stoff — Vergilbung von der Spitze, verkohlte Basis bis zur Brandhöhe, Licht durch das Blatt
const halmFarbe = Fn(() => {
  const h = attribute('halm', 'vec4'), s = h.x, r = h.y, seng = h.z;
  const stroh = mix(lin(0.50, 0.39, 0.21), lin(0.93, 0.78, 0.47), pow(s, 0.7)).mul(r.mul(0.35).add(0.8));
  const gruen = mix(lin(0.20, 0.30, 0.10), lin(0.42, 0.52, 0.22), s).mul(r.mul(0.3).add(0.85));
  const neu = seng.lessThan(-0.5);
  const lebend = mix(gruen, stroh, neu.select(float(0.0), U.vergilbung));
  const kohle = mix(lin(0.055, 0.05, 0.045), lin(0.22, 0.15, 0.08), smoothstep(seng.sub(0.12), seng, s)).mul(r.mul(0.5).add(0.75));
  const verkohlt = float(1.0).sub(smoothstep(seng.sub(0.03), seng.add(0.03), s));
  // Stoppel-Spitzen: graue Asche, wo das Blatt bis zur Mineralasche verbrannte
  const aschSpitze = smoothstep(0.55, 1.0, s).mul(smoothstep(1.5, 1.9, seng)).mul(smoothstep(0.35, 0.8, r));
  return mix(mix(lebend, kohle, verkohlt), lin(0.42, 0.41, 0.39), aschSpitze.mul(0.8));
});
const halmVerkohlt = Fn(() => { const h = attribute('halm', 'vec4'); return float(1.0).sub(smoothstep(h.z.sub(0.03), h.z.add(0.03), h.x)); });
// Gesetz: Wind — Böenfeld wandert mit dem Wind, Auslenkung ∝ s²·L (Biegelinie), Flattern im Sekundentakt
const windVersatz = Fn(() => {
  const h = attribute('halm', 'vec4'), P = positionLocal;
  const phase = P.x.mul(0.31).add(P.z.mul(0.12)).sub(time.mul(U.wind).mul(0.45));
  const boe = sin(phase).mul(0.5).add(0.55).add(mx_noise_float(vec3(P.x.mul(0.07).sub(time.mul(0.6)), P.z.mul(0.07), time.mul(0.13))).mul(0.5));
  const a = h.w.mul(U.wind).mul(0.028).mul(boe).add(sin(time.mul(7.0).add(h.y.mul(40.0))).mul(h.w).mul(0.006));
  return P.add(vec3(a, a.mul(a).mul(-1.2), a.mul(0.35)));
});
function halmStoff() {
  const m = new THREE.MeshSSSNodeMaterial({ side: THREE.DoubleSide });
  m.colorNode = halmFarbe();
  m.roughnessNode = mix(float(0.86), float(0.3), halmVerkohlt());
  m.normalNode = normalize(normalViewGeometry);
  m.positionNode = windVersatz();
  m.thicknessColorNode = halmFarbe().mul(float(1.0).sub(halmVerkohlt())).mul(0.9);
  m.thicknessDistortionNode = float(0.25); m.thicknessAmbientNode = float(0.02); m.thicknessAttenuationNode = float(0.9);
  m.thicknessPowerNode = float(3.0); m.thicknessScaleNode = float(3.5);
  return m;
}
// Gesetz: Schlamm-Stoff — heller Schluff, die aufgeschüsselten Ränder trocknen heller, Bruchkanten dunkler
const schlammFarbe = Fn(() => {
  const k = attribute('art', 'float'), P = positionWorld;
  const n = mx_noise_float(vec3(P.xz.mul(30.0), 5.0)), n2 = mx_noise_float(vec3(P.xz.mul(4.0), 6.0));
  const oben = mix(lin(0.36, 0.33, 0.29), lin(0.43, 0.40, 0.36), smoothstep(0.6, 1.0, k)).mul(n.mul(0.08).add(n2.mul(0.1)).add(1.0));
  return mix(oben, lin(0.16, 0.14, 0.12), smoothstep(1.1, 1.5, k));
});
// Gesetz: Stein — Andesit/Dazit, Flechten oben, Ruß unten bis zur Flammenhöhe, frische Abplatzungen (Hitze-Spalling)
const steinFarbe = Fn(() => {
  const a = attribute('art', 'vec4'), hb = a.x, sev = a.y, P = positionWorld;
  const n1 = mx_noise_float(P.mul(3.0)), n2 = mx_noise_float(P.mul(14.0)), n3 = mx_noise_float(P.mul(60.0));
  const grund = mix(lin(0.58, 0.54, 0.50), lin(0.44, 0.41, 0.38), smoothstep(-0.4, 0.4, n1)).mul(n2.mul(0.12).add(n3.mul(0.08)).add(1.0));
  const flechte = smoothstep(0.25, 0.55, mx_noise_float(P.mul(7.0).add(3.0)).add(n3.mul(0.15))).mul(smoothstep(0.02, 0.15, hb));
  const mitF = mix(grund, mix(lin(0.66, 0.64, 0.52), lin(0.40, 0.37, 0.32), smoothstep(0.2, 0.9, sev)), flechte.mul(0.6));
  const russ = smoothstep(0.07, 0.0, hb.add(n2.mul(0.04))).mul(smoothstep(0.3, 0.7, sev));
  const spall = smoothstep(0.82, 0.95, mx_worley_noise_float(P.mul(9.0)).oneMinus()).mul(smoothstep(0.6, 0.9, sev)).mul(smoothstep(0.03, 0.12, hb));
  return mix(mix(mitF, lin(0.05, 0.045, 0.04), russ.mul(0.9)), lin(0.62, 0.58, 0.52), spall.mul(0.8));
});
const strauchFarbe = Fn(() => {
  const a = attribute('art', 'vec4'), k = a.x, r = a.y;
  const holz = mix(lin(0.06, 0.055, 0.05), lin(0.35, 0.33, 0.30), smoothstep(0.15, 0.3, k));
  const blatt = mix(lin(0.50, 0.53, 0.42), lin(0.48, 0.24, 0.10), smoothstep(0.75, 0.95, k)).mul(r.mul(0.4).add(0.8));
  return mix(holz, blatt, smoothstep(0.5, 0.65, k));
});
const baumFarbe = Fn(() => {
  const teil = attribute('art', 'float'), f = attribute('farbe', 'vec3'), P = positionWorld;
  const n = mx_noise_float(P.mul(0.9)).mul(0.25).add(1.0);
  return mix(lin(0.25, 0.20, 0.16), f.mul(n), teil);
});

// ---------- Geometrie aus dem Kern ----------
function geo(L, attName, attK, extra) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(L.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(L.nor, 3));
  if (attName) g.setAttribute(attName, new THREE.BufferAttribute(L.att, attK));
  if (extra) for (const [k, v] of Object.entries(extra)) g.setAttribute(k, v);
  g.setIndex(new THREE.BufferAttribute(L.idx, 1));
  g.computeBoundingSphere();
  return g;
}
const objekte = [];
function setze(g, m, schatten = true, empf = true) { const o = new THREE.Mesh(g, m); o.castShadow = schatten; o.receiveShadow = empf; o.frustumCulled = false; scene.add(o); objekte.push(o); return o; }
for (const L of [S.nah, S.fern]) {
  const g = geo(L, null, 0, { stoffA: new THREE.BufferAttribute(L.stA, 4, true), stoffB: new THREE.BufferAttribute(L.stB, 4, true) });
  setze(g, bodenStoff(L === S.nah), false, L === S.nah);
}
setze(geo(S.gras, 'halm', 4), halmStoff(), true, true);
// DAS WERK (VERTRAG.md: GESETZT, das Motiv): die Asche-Platten des Brandflecks sind das Motiv — flach (0,47 m auf 4,2 m), darum
// erklärt: die Regel der Maske (Jenks 1967) legte sie als Boden zur Bühne; Boden, Gras, Steine, Sträucher und Wald bleiben Bühne
{ const m = new THREE.MeshStandardNodeMaterial(); m.colorNode = schlammFarbe(); m.roughness = 0.95; setze(geo(S.risse, 'art', 1), m).userData.werk = true; }
{ const m = new THREE.MeshStandardNodeMaterial(); m.colorNode = steinFarbe(); m.roughness = 0.88; setze(geo(S.steine, 'art', 4), m); }
{ const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide }); m.colorNode = strauchFarbe(); m.roughness = 0.8; setze(geo(S.straeucher, 'art', 4), m); }
for (const [form, inst] of [[S.baum, S.wald.baeume], [S.snag, S.wald.snags]]) {
  if (!inst.n) continue;
  const g = geo(form, 'art', 1, { farbe: new THREE.InstancedBufferAttribute(inst.farben, 3) });
  const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide }); m.colorNode = baumFarbe(); m.roughness = 0.9;
  const im = new THREE.InstancedMesh(g, m, inst.n);
  im.instanceMatrix = new THREE.InstancedBufferAttribute(inst.matrizen, 16);
  im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;
  scene.add(im); objekte.push(im);
}

// ---------- Lauf ----------
const lehr = lehren(p);
let frames = 0, tLast = performance.now(), msMittel = 0;
const zeile = () => `Sukzession · Swan Lake Flats · Jahr ${p.jahre} nach dem Brand · Sonne ${d.sonne.hoehe.toFixed(1)}° / Az ${d.sonne.azimut.toFixed(0)}°
Dreiecke ${(B.dreiecke / 1e6).toFixed(2)} M · Aufrufe ${renderer.info.render.drawCalls} · ${msMittel.toFixed(1)} ms/Bild · Bau ${tBau.toFixed(0)} ms
Horste ${S.gras.zahl.horste} (lebend ${S.gras.zahl.lebend}) · Halme ${S.gras.zahl.halme} · Stoppeln ${S.gras.zahl.stoppeln} · Platten ${S.risse.platten} · Bäume ${S.wald.baeume.n} · Snags ${S.wald.snags.n}
lehren: ${lehr.wahr} von ${lehr.von} wahr`;
renderer.setAnimationLoop(() => {
  renderer.render(scene, kamera);
  const t = performance.now(), dt = t - tLast; tLast = t; frames++;
  if (frames > 3) msMittel = msMittel ? msMittel * 0.95 + dt * 0.05 : dt;
  if (!SHOT && frames % 20 === 0) info.textContent = zeile();
});
addEventListener('resize', () => { if (SHOT) return; renderer.setSize(innerWidth, innerHeight); kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix(); });
window.__suk = { B, lehr, zeile, renderer, scene, kamera };
if (SHOT) {
  renderer.setAnimationLoop(null);
  for (let i = 0; i < 4; i++) { await renderer.renderAsync(scene, kamera); await new Promise((r) => setTimeout(r, 50)); }
  document.title = 'GERECHNET';
  await renderer.renderAsync(scene, kamera);
  const blob = await new Promise((r) => renderer.domElement.toBlob(r, 'image/jpeg', 0.93));
  const res = await fetch('/save?name=' + (Q.get('name') || 'bild.jpg'), { method: 'POST', body: blob });
  document.title = 'GESPEICHERT ' + (await res.text());
}
return window;
}
