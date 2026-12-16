// DIE BÜHNE DES ENTWURFS dichte — GESCHRIEBEN von `werkbank entwurf einbau dichte` aus artifacts/entwurf/dichte/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: phyto-wald.js DICHTE (wirt.kern).
// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).
import * as __THREE from 'three/webgpu';
import {
  Fn, float, vec2, vec3, vec4, uniform, attribute, positionWorld, normalWorld, cameraPosition, mix, smoothstep, clamp, exp, max, min, dot,
  normalize, mx_noise_float, mx_fractal_noise_float, uv, pass, screenUV, fog, positionView, sin, pow, abs, length, hash, step, fract, floor,
  dFdx, dFdy, cross, sign, transformNormalToView
} from 'three/tsl';
export const KERN = {"entwurf":"dichte","datei":"phyto-wald.js","ns":"DICHTE","namen":["standard","build"],"sha":"39ed4df8a871"};
// DIE WAHL DER SEITE (entwurfWahl): Nebenlichter, Grund, Nebel, Auge und Umgebung als Zahlen an die EINE Bühne der Hülle (B.wahl) — der
// Entwurf trägt keine eigene Szene; das Studio stellt das Werk des Bauers auf die Bühne der Welt
export const WAHL = {"neben":[],"grund":null,"nebel":null,"auge":{"kurve":"Neutral","ev":1.807},"umgebung":null};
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
const { standard, build } = __k;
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
const BREIT = 1280, HOCH = 960;
const p = standard();
const t0 = performance.now();
const W = build(p, { breite: BREIT, hoehe: HOCH });
const tBau = performance.now() - t0;
const D = W.d;

const renderer = new THREE.WebGPURenderer({ antialias: true });
await renderer.init();
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio * 2));
renderer.setSize(BREIT, HOCH);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 3.5;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(W.kam.fovY * 180 / Math.PI, BREIT / HOCH, 0.1, 600);
camera.position.set(...W.kam.pos);
camera.rotation.order = 'YXZ';
camera.rotation.set(W.kam.pitch, -W.kam.yaw, 0);

// ---- Uniformen aus derive(p): dasselbe Gesetz im Kern und im Licht ----
const uLai = uniform(D.lai), uK = uniform(D.art.kExt), uOben = uniform(D.kroneOben), uUnten = uniform(D.kroneUnten);
const uBeta = uniform(D.beta), uSonne = uniform(new THREE.Vector3(...D.sonne)), uFleck = uniform(D.sonnenFleck), uDirekt = uniform(1 - p.bewoelkung);
const uVerf = uniform((p.doy - D.art.verfaerbDoy));
const uHimmel = uniform(new THREE.Color(0.86, 0.93, 0.80));
// Licht unter dem Dach ist grün-gelb gefiltert: Blätter transmittieren 500–600 nm, schlucken Rot und Blau (Gates 1965)
const uDachLicht = uniform(new THREE.Color(0.74, 0.84, 0.56));

// Beer-Lambert im Bestand: Licht in Höhe y = exp(−k · LAI · Anteil der Blattfläche über y)
const lichtUnterDach = Fn(([y]) => {
  const ueber = clamp(uOben.sub(y).div(uOben.sub(uUnten)), 0, 1);
  return exp(uK.mul(uLai).mul(ueber).negate());
});
// Sonnenflecken: Lücken der Krone, entlang des Sonnenstrahls auf den Punkt projiziert; Anteil = P_gap (Nilson)
const sonnenFleck = Fn(([pw, tiefe]) => {
  const proj = pw.xz.sub(uSonne.xz.mul(pw.y.div(uSonne.y)));
  const n = mx_fractal_noise_float(vec3(proj.x.mul(0.35), proj.y.mul(0.35), 0.5), 3, 2.0, 0.55).mul(0.5).add(0.5);
  const schwelle = float(1).sub(uFleck.pow(tiefe).mul(2.2));
  return smoothstep(schwelle, schwelle.add(0.04), n);
});
// Koschmieder-Dunst: Anteil des Luftlichts = 1 − e^(−β·r)
const dunst = Fn(() => float(1).sub(exp(uBeta.mul(length(positionWorld.sub(cameraPosition))).negate())));
// Luftlicht im Bestand: gestreut wird das Licht, das unter dem Dach ankommt (nicht der offene Himmel)
scene.fogNode = fog(mix(uDachLicht, uHimmel, lichtUnterDach(positionWorld.y)).mul(lichtUnterDach(positionWorld.y).mul(0.6).add(0.4)).mul(0.6), dunst());

// Hintergrund: unendlicher Weg = volles Luftlicht in Augenhöhe, darüber der Himmel durch die Lücken
scene.backgroundNode = Fn(() => {
  const dir = normalize(positionWorld.sub(cameraPosition));
  const luft = mix(uDachLicht, uHimmel, lichtUnterDach(float(4.0))).mul(lichtUnterDach(float(4.0)).mul(0.6).add(0.4)).mul(0.6);
  return mix(luft, vec3(0.95, 0.98, 0.93), smoothstep(0.02, 0.45, dir.y));
})();

const hemi = new THREE.HemisphereLight(new THREE.Color(0.92, 1.0, 0.86), new THREE.Color(0.30, 0.20, 0.10), 6.5);
scene.add(hemi);

// ---- Rinde: Buche glatt-silbergrau, Grünalgen an der Wetterseite, Moos am Stammfuß ----
const holzA = attribute('holz', 'vec4');
const rinde = new THREE.MeshStandardNodeMaterial({ roughness: 0.82, metalness: 0 });
const rindeFarbe = Fn(() => {
  const pw = positionWorld, n = normalWorld, st = holzA.w;
  const fein = mx_fractal_noise_float(pw.mul(vec3(2.2, 0.7, 2.2)), 4, 2.1, 0.55);
  const grob = mx_noise_float(pw.mul(vec3(0.5, 0.15, 0.5)));
  const grau = mix(vec3(0.19, 0.20, 0.185), vec3(0.29, 0.30, 0.28), fein.mul(0.5).add(0.5));
  // Wetterseite West/Südwest: Regen läuft ab, Pleurococcus/Desmococcus wächst (Grünalgenbelag)
  const wetter = dot(n.xz, vec2(-0.85, 0.5)).mul(0.5).add(0.5);
  const yb = pw.y;
  const algen = smoothstep(0.2, 0.7, wetter.mul(0.55).add(grob.mul(0.35)).add(0.42).sub(yb.mul(0.010)));
  const algenF = mix(vec3(0.075, 0.115, 0.045), vec3(0.15, 0.20, 0.085), fein.mul(0.5).add(0.5));
  let c = mix(grau, algenF, algen.mul(0.9));
  // Stammabfluss: Buche leitet 10–20 % des Niederschlags am Stamm ab (Lehre der glatten Rinde; Levia & Frost 2003);
  // in den Ablaufrinnen sitzen dunkle Algen-Streifen, senkrecht gezogen
  const rinne = smoothstep(0.15, 0.55, mx_noise_float(vec3(pw.x.mul(7.0), pw.y.mul(0.25), pw.z.mul(7.0))));
  c = mix(c, vec3(0.05, 0.075, 0.035), rinne.mul(0.55));
  // Moos: am Stammfuß (Spritzwasser, Streufeuchte) und auf Oberseiten liegender Stämme
  const fussMoos = smoothstep(1.4, 0.1, yb).mul(smoothstep(-0.2, 0.5, fein.add(wetter.mul(0.7)).add(grob.mul(0.4))));
  const oberMoos = smoothstep(0.35, 0.85, n.y).mul(smoothstep(1.5, 2.2, st)).mul(smoothstep(-0.2, 0.3, fein));
  const moos = max(fussMoos, oberMoos);
  const moosF = mix(vec3(0.05, 0.085, 0.015), vec3(0.11, 0.16, 0.03), mx_noise_float(pw.mul(9.0)).mul(0.5).add(0.5));
  c = mix(c, moosF, clamp(moos, 0, 1));
  // Totholz: Rinde fällt in Platten, darunter bleiches, zersetztes Holz mit dunklen Pilz-Zonen
  // stehend tot (1): bleich, Rinde in Platten ab · liegend (2–3): dunkel vermodert, Moos überzieht die Oberseite
  const steht = step(0.5, st).mul(step(st, 1.5)), liegt = step(1.5, st);
  const borkeWeg = smoothstep(-0.1, 0.2, fein.add(grob.mul(0.5))).mul(steht);
  const holzF = mix(vec3(0.30, 0.28, 0.23), vec3(0.50, 0.47, 0.40), mx_noise_float(pw.mul(vec3(1.5, 6.0, 1.5))).mul(0.5).add(0.5));
  c = mix(c, holzF, borkeWeg.mul(0.85));
  const moder = mix(vec3(0.10, 0.075, 0.05), vec3(0.17, 0.14, 0.10), fein.mul(0.5).add(0.5));
  c = mix(c, mix(moder, moosF, smoothstep(-0.2, 0.5, n.y.add(fein.mul(0.6)))), liegt.mul(0.9));
  return c;
});
rinde.colorNode = rindeFarbe();
// Relief der Rinde: Buche glatt mit Querrunzeln (Elefantenhaut) und Lentizellen; Moos und Moder buckelig.
// Gestalt bleibt Geometrie; dies ist das Korn unter einem Pixel (Mikkelsen 2010: Oberflächengradient)
const relief = Fn(([pw]) => {
  const quer = mx_noise_float(pw.mul(vec3(3.0, 26.0, 3.0))).mul(0.35);
  const fleck = mx_fractal_noise_float(pw.mul(vec3(9.0, 5.0, 9.0)), 3, 2.0, 0.5).mul(0.5);
  const lenti = smoothstep(0.55, 0.8, mx_noise_float(pw.mul(vec3(40.0, 120.0, 40.0)))).mul(0.25);
  const st = holzA.w, moder = step(1.5, st).mul(mx_fractal_noise_float(pw.mul(6.0), 3, 2.0, 0.6)).mul(1.5);
  return quer.add(fleck).add(lenti).add(moder).mul(0.012);
});
rinde.normalNode = Fn(() => {
  const pw = positionWorld, n = normalWorld, h = relief(pw);
  const dpx = dFdx(pw), dpy = dFdy(pw), r1 = cross(dpy, n), r2 = cross(n, dpx), det = dot(dpx, r1);
  const grad = sign(det).mul(dFdx(h).mul(r1).add(dFdy(h).mul(r2)));
  return transformNormalToView(normalize(abs(det).mul(n).sub(grad)));
})();
rinde.roughnessNode = float(0.85);
rinde.aoNode = Fn(() => lichtUnterDach(positionWorld.y).mul(smoothstep(-0.3, 0.6, positionWorld.y).mul(0.5).add(0.5)))();
rinde.emissiveNode = Fn(() => {
  const L = uSonne, n = normalWorld;
  return rindeFarbe().mul(max(dot(n, L), 0)).mul(sonnenFleck(positionWorld, clamp(uOben.sub(positionWorld.y).div(uOben.sub(uUnten)), 0, 1))).mul(uDirekt).mul(5.0);
})();

const gHolz = new THREE.BufferGeometry();
gHolz.setAttribute('position', new THREE.BufferAttribute(W.holz.pos, 3));
gHolz.setAttribute('normal', new THREE.BufferAttribute(W.holz.nor, 3));
gHolz.setAttribute('uv', new THREE.BufferAttribute(W.holz.uv, 2));
gHolz.setAttribute('holz', new THREE.BufferAttribute(W.holz.holz, 4));
gHolz.setIndex(new THREE.BufferAttribute(W.holz.idx, 1));
const mHolz = new THREE.Mesh(gHolz, rinde); mHolz.frustumCulled = false; scene.add(mHolz);

// ---- Boden: Buchenstreu, rotbraun; Feuchte-Flecken, Moos-Polster ----
const boden = new THREE.MeshStandardNodeMaterial({ roughness: 0.92, metalness: 0 });
const bodenFarbe = Fn(() => {
  const pw = positionWorld;
  const a = mx_fractal_noise_float(vec3(pw.x.mul(0.9), pw.z.mul(0.9), 0.3), 4, 2.0, 0.55);
  const b = mx_noise_float(vec3(pw.x.mul(7.0), pw.z.mul(7.0), 1.7));
  const c0 = vec3(0.27, 0.13, 0.06), c1 = vec3(0.40, 0.21, 0.09), feucht = vec3(0.16, 0.08, 0.04);
  let c = mix(c0, c1, a.mul(0.5).add(0.5).add(b.mul(0.15)));
  c = mix(c, feucht, smoothstep(0.2, 0.55, mx_noise_float(vec3(pw.x.mul(0.18), pw.z.mul(0.18), 4.0))).mul(0.5));
  const moos = smoothstep(0.55, 0.75, mx_fractal_noise_float(vec3(pw.x.mul(0.45), pw.z.mul(0.45), 9.0), 3, 2.0, 0.5).mul(0.5).add(0.5));
  return mix(c, vec3(0.06, 0.10, 0.02), moos.mul(0.85));
});
boden.colorNode = bodenFarbe();
boden.aoNode = Fn(() => lichtUnterDach(positionWorld.y.add(0.5)))();
boden.emissiveNode = Fn(() => bodenFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(positionWorld, float(1))).mul(uDirekt).mul(5.0))();
const gBoden = new THREE.BufferGeometry();
gBoden.setAttribute('position', new THREE.BufferAttribute(W.boden.pos, 3));
gBoden.setAttribute('normal', new THREE.BufferAttribute(W.boden.nor, 3));
gBoden.setIndex(new THREE.BufferAttribute(W.boden.idx, 1));
const mBoden = new THREE.Mesh(gBoden, boden); mBoden.frustumCulled = false; scene.add(mBoden);

// ---- Laub: Seneszenz (Chlorophyll bricht ab, Carotinoide bleiben, Gerbstoffe bräunen), Durchlicht ----
const blattA = attribute('blatt', 'vec4');
const laubFarbe = Fn(() => {
  // s: 0 grün … 1 gelb … 2 braun
  const s = clamp(uVerf.sub(blattA.x).div(7.0).add(0.6), 0, 2.2);
  const gruen = mix(vec3(0.09, 0.20, 0.02), vec3(0.16, 0.29, 0.035), blattA.z);
  const gelb = vec3(0.42, 0.33, 0.03), braun = vec3(0.30, 0.11, 0.025);
  const c = mix(gruen, gelb, smoothstep(0.0, 1.0, s));
  return mix(c, braun, smoothstep(1.0, 2.0, s));
});
function laubMaterial() {
  const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, roughness: 0.6, metalness: 0 });
  m.colorNode = laubFarbe();
  // Tiefe in der Krone: inneres Laub im Schatten des äußeren (Beer-Lambert in der Einzelkrone, L_Krone ≈ 3)
  const licht = Fn(() => lichtUnterDach(positionWorld.y).mul(exp(float(1).sub(blattA.y).mul(-1.6))));
  m.aoNode = licht();
  // Durchlicht: Blatt transmittiert ~ 15 % im Grün-Gelb (Gates 1965); gegen den Himmel gesehen leuchtet es
  m.emissiveNode = Fn(() => {
    const v = normalize(positionWorld.sub(cameraPosition));
    const gegen = smoothstep(-0.05, 0.7, v.y);
    const durch = laubFarbe().mul(vec3(1.6, 1.9, 0.9));
    const sonne = max(dot(v, uSonne), 0).pow(3).mul(uDirekt).mul(sonnenFleck(positionWorld, clamp(uOben.sub(positionWorld.y).div(uOben.sub(uUnten)), 0, 1)));
    return durch.mul(gegen.mul(3.2).add(sonne.mul(6.0))).mul(licht());
  })();
  return m;
}
function instanzen(geo, set, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(geo.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(geo.nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(geo.uv, 2));
  g.setIndex(new THREE.BufferAttribute(geo.idx, 1));
  g.setAttribute('blatt', new THREE.InstancedBufferAttribute(set.info, 4));
  const m = new THREE.InstancedMesh(g, mat, Math.max(1, set.n));
  m.instanceMatrix = new THREE.InstancedBufferAttribute(set.m.length ? set.m : new Float32Array(16), 16);
  m.count = set.n; m.frustumCulled = false; scene.add(m); return m;
}
const laubM = laubMaterial();
if (W.laub.nah.n) instanzen(W.trieb.nah, W.laub.nah, laubM);
instanzen(W.trieb.fern, W.laub.fern, laubM);

// ---- Streu-Blätter (trocken, eingerollt) ----
const streuM = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, roughness: 0.75, metalness: 0 });
const streuFarbe = Fn(() => {
  const z = blattA.x, z2 = blattA.y;
  const c = mix(vec3(0.28, 0.13, 0.055), vec3(0.50, 0.26, 0.10), z);
  const alt = mix(c, vec3(0.13, 0.07, 0.035), smoothstep(0.75, 1.0, z2));          // Vorjahreslaub, dunkler
  const rand = smoothstep(0.35, 0.5, abs(uv().x.sub(0.5)));
  return mix(alt, alt.mul(0.7), rand);
});
streuM.colorNode = streuFarbe();
streuM.aoNode = Fn(() => lichtUnterDach(positionWorld.y.add(0.5)))();
streuM.emissiveNode = Fn(() => streuFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(positionWorld, float(1))).mul(uDirekt).mul(5.0))();
instanzen(W.streuBlatt, W.streu, streuM);

// ---- Bild: Vignette und Korn eines Kleinbild-Sensors ----
let pipeline = null;
try {
  pipeline = new THREE.RenderPipeline(renderer);
  const sp = pass(scene, camera);
  pipeline.outputNode = Fn(() => {
    const c = sp.getTextureNode().toVar();
    const d = screenUV.sub(0.5).mul(vec2(1.0, 0.75)), v = float(1).sub(dot(d, d).mul(0.9));
    const korn = fract(sin(dot(floor(screenUV.mul(vec2(2560.0, 1920.0))), vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5).mul(0.02);
    return vec4(c.rgb.mul(v).add(korn), 1);
  })();
} catch (e) { pipeline = null; console.warn('Pipeline', e); }

function zeichne() { if (pipeline) pipeline.render(); else renderer.render(scene, camera); }
const lehrenErg = null;
let ms = 0;
async function messe(n = 8) {
  const t = []; for (let i = 0; i < n; i++) { const a = performance.now(); zeichne(); await renderer.backend.device.queue.onSubmittedWorkDone(); t.push(performance.now() - a); }
  t.sort((x, y) => x - y); return t[Math.floor(n / 2)];
}
zeichne();
ms = await messe(6);
info.textContent = `Dichte · ${D.art.latein} · Altbestand · SDI ${D.sdiZiel.toFixed(0)} · N ${D.N.toFixed(0)}/ha · G ${D.G.toFixed(1)} m²/ha · LAI ${D.lai.toFixed(1)} · Licht am Boden ${(D.transmission * 100).toFixed(1)} %\n` +
  `${(W.dreiecke / 1e6).toFixed(2)} M Dreiecke · ${W.nBaum} Bäume im Schirm · Bau ${tBau.toFixed(0)} ms · Bild ${ms.toFixed(1)} ms`;
window.__stand = { dreiecke: W.dreiecke, holz: W.holz.dreiecke, laubNah: W.laub.nah.n, laubFern: W.laub.fern.n, streu: W.streu.n, boden: W.boden.dreiecke, baeume: W.nBaum, bau: tBau, ms, calls: renderer.info.render.drawCalls };
window.__schnapp = async (datei = 'bild.jpg', ohneInfo = true) => {
  if (ohneInfo) info.style.display = 'none';
  zeichne();
  const src = renderer.domElement, c = document.createElement('canvas'); c.width = BREIT; c.height = HOCH;
  const bmp = await createImageBitmap(src);
  c.getContext('2d').drawImage(bmp, 0, 0, BREIT, HOCH);
  const url = c.toDataURL('image/jpeg', 0.93);
  const r = await fetch('/speichern?datei=' + datei, { method: 'POST', body: url });
  info.style.display = '';
  return await r.text();
};
window.__dbg = { scene, renderer, camera, uBeta, uLai, uDirekt, hemi, zeichne, THREE };
window.__fertig = true;
return window;
}
