// DIE BÜHNE DES ENTWURFS lebenslauf — GESCHRIEBEN von `werkbank entwurf einbau lebenslauf` aus artifacts/entwurf/lebenslauf/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: phyto-wald.js ENTWURF_LEBENSLAUF (wirt.kern).
// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).
import * as __THREE from 'three/webgpu';
import { Fn, attribute, uniform, float, vec2, vec3, vec4, mix as tmix, smoothstep, clamp, exp, pow, faceDirection, instancedBufferAttribute, texture, uv, screenCoordinate, hash, positionWorld, length, max, mx_noise_float, dot, fract, sin } from 'three/tsl';
export const KERN = {"entwurf":"lebenslauf","datei":"phyto-wald.js","ns":"ENTWURF_LEBENSLAUF","namen":["PARAMETER","werte","AUGE","build","lehren"],"sha":"aadf8dd42abf"};
// DIE WAHL DER SEITE (entwurfWahl): Nebenlichter, Grund, Nebel, Auge und Umgebung als Zahlen an die EINE Bühne der Hülle (B.wahl) — der
// Entwurf trägt keine eigene Szene; das Studio stellt das Werk des Bauers auf die Bühne der Welt
export const WAHL = {"neben":[{"wer":"fuell","anteil":0.86,"richtung":[0.156,0.312,0.937],"farbe":"#ffffff"}],"grund":null,"nebel":null,"auge":{"kurve":"ACESFilmic","ev":0},"umgebung":null};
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
if (__s0 && !__erkl.length) { const __azE = 0.01; const wb=new __THREE.Box3(),wv=new __THREE.Vector3(),bx=new __THREE.Box3(),bodenAb=function bodenAb(stufen) { let luecke = 3; let ab = stufen.length; for (let i = 0; i < stufen.length; i++) { const q = stufen[i][1] > 0 ? stufen[i][0] / stufen[i][1] : Infinity; if (q > luecke) (luecke = q), (ab = i); } return ab; };const __azWerkAus=function(o,werk){if(o.isGridHelper||o.isSprite||o.isLine||o.isPoints)return true;if(!o.isMesh)return false;if(werk){let p=o;while(p&&p!==werk)p=p.parent;return!p}wb.setFromObject(o);wb.getSize(wv);const g=Math.max(wv.x,wv.y,wv.z);return g>40/__azE||(Math.min(wv.x,wv.y,wv.z)<0.02*g&&g>2/__azE)||!!(o.material&&o.material.side===__THREE.BackSide)};const __azBoden=function(sc,werk){const kand=[],rest=new __THREE.Box3(),B=new Set();sc.traverseVisible(o=>{if(!o.isMesh||__azWerkAus(o,werk))return;bx.setFromObject(o);bx.getSize(wv);const h=Math.max(wv.x,wv.z);if(wv.y<0.1*h)kand.push([o,h,bx.clone()]);else rest.union(bx)});if(rest.isEmpty())return B;kand.sort((a,b)=>a[1]-b[1]);const st=kand.map(k=>{rest.getSize(wv);const r=Math.max(wv.x,wv.z);rest.union(k[2]);return[k[1],r]});for(let i=bodenAb(st);i<kand.length;i++)B.add(kand[i][0]);return B}; __s0.updateMatrixWorld(true); const __B = __azBoden(__s0, null), __W = new __THREE.Group(), __raus = []; __W.userData.werk = true; for (const c of [...__s0.children]) { let n = 0; c.traverse((o) => { if (o.isMesh) (__B.has(o) || __azWerkAus(o, null) ? __raus.push(o) : n++); else if (o.isGridHelper || o.isSprite) __raus.push(o); }); if (n) __W.add(c); } for (const o of __raus) o.removeFromParent(); if (__W.children.length) gruppe.add(__W); } // prettier-ignore
// DAS LICHT IST DER BÜHNE (platz2 A138, aufzug: die Kabinen-Leuchte, ein PointLight im erklärten Werk, ließ die Bühne der Welt verweigern):
// ein Licht im Werk tritt aus — sein Glühen trägt der Stoff (emissive), Sonne und Nebenlichter trägt die EINE Bühne (WAHL)
{ const __l = []; gruppe.traverse((o) => { if (o.isLight) __l.push(o); }); for (const o of __l) o.removeFromParent(); } // prettier-ignore
// DIE EINHEIT DER SEITE (einheitDerSeite, „Einheit: 1 = 1 cm“): Meter je Einheit — die Welt spricht Meter (BIPM 2019) und stellt das Werk damit
gruppe.userData.einheit = 0.01;
gruppe.userData.werk = { kind: 'entwurf', preset: KERN.entwurf, seed: (wirt.p && wirt.p.saat) || 0 };
// DIE SICHT DER ADRESSE: die Kamera der Seite (Ort, Blick, Öffnung), wie der Entwurf sich selbst zeigt — das Ziel ist der Punkt
// ihrer Achse, der dem Mittelpunkt des Werks am nächsten liegt; das Studio rahmt das Werk dort (studioSeiteDesWerks)
const __k0 = __kameras[__kameras.length - 1];
if (__k0) { __k0.updateMatrixWorld(true); const b = new __THREE.Box3().setFromObject(gruppe), c = b.isEmpty() ? new __THREE.Vector3() : b.getCenter(new __THREE.Vector3()), d = __k0.getWorldDirection(new __THREE.Vector3()), z = __k0.position.clone().addScaledVector(d, Math.max(0.01, c.clone().sub(__k0.position).dot(d))); gruppe.userData.sicht = { ort: __k0.position.toArray(), ziel: z.toArray(), fov: __k0.fov }; } // prettier-ignore
return { gruppe, fenster };
}
async function seite(wirt, tausch) {
const __k = wirt.p ? Object.assign({}, wirt.kern, ...['szene', 'standard'].filter((n) => typeof wirt.kern[n] === 'function').map((n) => ({ [n]: () => Object.assign(wirt.kern[n](), wirt.p) }))) : wirt.kern; // prettier-ignore
const { PARAMETER, werte, AUGE, build, lehren } = __k;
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
const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1920), H = +(Q.get('h') || 1200), NMAX = +(Q.get('n') || 288), REIN = Q.has('rein');
const hud = document.getElementById('hud'); if (REIN) hud.style.display = 'none';
const t0 = performance.now();
const p = werte(PARAMETER);
const B = build(p, 91);
const tBau = performance.now() - t0;

const renderer = new THREE.WebGPURenderer({ antialias: false, preserveDrawingBuffer: true });
await renderer.init();
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0.004, 0.006, 0.004);
const geo = (n) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(n.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n.nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(n.uv, 2)); g.setAttribute('daten', new THREE.BufferAttribute(n.dat, 4)); g.setIndex(new THREE.BufferAttribute(n.idx, 1)); return g; };
const D4 = attribute('daten', 'vec4');
const sss = (m, farbe, skala, potenz = 3, verzerr = 0.2, amb = 0.0) => { m.thicknessColorNode = farbe; m.thicknessScaleNode = float(skala); m.thicknessPowerNode = float(potenz); m.thicknessDistortionNode = float(verzerr); m.thicknessAmbientNode = float(amb); m.thicknessAttenuationNode = float(1); return m; };

// --- STOFF-GESETZE (je Gesetz eine benannte Funktion) ---
// Chlorophyll-Alterung: junges Blatt hellgruen-gelb, reifes tiefgruen; Nerven heller; Unterseite matter
const blattFarbe = Fn(() => {
  const reife = D4.x, ader = D4.y, braun = D4.w;
  const c = tmix(vec3(0.115, 0.29, 0.03), vec3(0.028, 0.08, 0.012), reife).toVar();
  const vene = float(1).sub(smoothstep(0.0, 0.18, ader));
  c.assign(tmix(c, c.mul(vec3(1.7, 1.5, 1.4)), vene.mul(0.6)));
  const unten = faceDirection.mul(-0.5).add(0.5);
  c.assign(tmix(c, c.mul(vec3(1.25, 1.35, 1.2)).add(vec3(0.02, 0.03, 0.02)), unten));
  c.mulAssign(mx_noise_float(positionWorld.mul(2.6)).mul(0.14).add(1));
  const tot = vec3(0.24, 0.085, 0.025).mul(mx_noise_float(positionWorld.mul(1.3)).mul(0.35).add(0.85));
  return tmix(c, tot.mul(tmix(float(1), float(0.6), vene)), braun);
});
// Durchlicht: Mesophyll laesst Gruen durch, Nerven schatten
const blattDurchlicht = Fn(() => {
  const reife = D4.x, ader = D4.y, braun = D4.w, vene = float(1).sub(smoothstep(0.0, 0.14, ader));
  return tmix(vec3(0.5, 0.75, 0.08), vec3(0.12, 0.26, 0.02), reife).mul(float(1).sub(vene.mul(0.55))).mul(float(1).sub(braun.mul(0.85)));
});
const keimblattFarbe = Fn(() => { // oben dunkel glaenzend gruen, unten wachsig weiss; welkt gelb
  const oben = D4.x, welke = D4.y, s = D4.z, ader = D4.w;
  const top = tmix(vec3(0.02, 0.075, 0.012), vec3(0.04, 0.12, 0.02), s.mul(0.5)).mul(float(1).add(float(1).sub(smoothstep(0, 0.2, ader)).mul(0.5)));
  const bot = tmix(vec3(0.16, 0.26, 0.07), vec3(0.62, 0.7, 0.52), uv().x); // geschlossen blassgruen, entfaltet wachsweiss
  const c = tmix(bot, top, oben.mul(faceDirection.mul(0.5).add(0.5)).add(float(1).sub(oben).mul(faceDirection.mul(-0.5).add(0.5))));
  return tmix(c, vec3(0.42, 0.34, 0.04), welke);
});
const stengelFarbe = Fn(() => { // Anthocyan am Grund, Chlorophyll oben, Borke mit dem Alter
  const s = D4.x, holz = D4.y, teil = D4.w;
  const gruen = tmix(vec3(0.2, 0.045, 0.03), vec3(0.09, 0.2, 0.035), smoothstep(0.0, 0.55, s));
  const borke = vec3(0.075, 0.05, 0.035).mul(mx_noise_float(positionWorld.mul(vec3(30, 4, 30))).mul(0.3).add(1));
  const knospe = vec3(0.19, 0.08, 0.035);
  const c = tmix(gruen, borke, holz);
  return tmix(c, knospe, smoothstep(1.5, 2.0, teil).mul(float(1).sub(smoothstep(2.5, 3.0, teil))));
});
// Beer-Lambert im Moosrasen: Licht faellt exponentiell zum Grund
const mooslicht = Fn(([h]) => exp(float(-p.licht_k * p.moos_lai).mul(float(1).sub(h))));
const moosFarbe = Fn(([vr]) => {
  const h = D4.x;
  const c = tmix(vec3(0.03, 0.018, 0.008), tmix(vec3(0.035, 0.1, 0.012), vec3(0.075, 0.15, 0.012), vr), smoothstep(0.15, 0.6, h));
  const spitze = tmix(vec3(0.13, 0.28, 0.03), vec3(0.42, 0.52, 0.04), smoothstep(0.2, 0.9, vr));
  const cc = tmix(c, spitze, smoothstep(0.55, 1.0, h)).mul(tmix(float(0.65), float(1.2), vr));
  return cc.mul(mooslicht(h).mul(0.95).add(0.05));
});
const sporFarbe = Fn(() => { const kaps = D4.x, s = D4.y, deckel = D4.z;
  const seta = tmix(vec3(0.11, 0.03, 0.013), vec3(0.2, 0.075, 0.025), s);
  return tmix(seta, tmix(vec3(0.07, 0.022, 0.014), vec3(0.03, 0.012, 0.008), deckel), kaps); });

const M = {};
M.blatt = sss(new THREE.MeshSSSNodeMaterial({ side: THREE.DoubleSide }), blattDurchlicht(), 1.25, 3, 0.25);
M.blatt.colorNode = blattFarbe(); M.blatt.roughnessNode = tmix(float(0.42), float(0.6), D4.x).add(D4.w.mul(0.3));
M.streu = M.blatt;
M.keimblatt = sss(new THREE.MeshSSSNodeMaterial({ side: THREE.DoubleSide }), vec3(0.22, 0.4, 0.05), 2.0, 2, 0.3, 0.04);
M.keimblatt.colorNode = keimblattFarbe(); M.keimblatt.roughnessNode = tmix(float(0.6), float(0.26), D4.x);
M.stengel = sss(new THREE.MeshSSSNodeMaterial(), vec3(0.25, 0.25, 0.05).mul(float(1).sub(D4.y)), 1.0, 3, 0.3);
M.stengel.colorNode = stengelFarbe(); M.stengel.roughnessNode = float(0.5);
M.haar = sss(new THREE.MeshSSSNodeMaterial(), vec3(0.5, 0.55, 0.45), 1.4, 3, 0.1, 0.0);
M.haar.colorNode = vec3(0.32, 0.36, 0.28); M.haar.roughnessNode = float(0.35);
M.faden = sss(new THREE.MeshSSSNodeMaterial(), vec3(0.6, 0.6, 0.6), 1.2, 6, 0.05);
M.faden.colorNode = vec3(0.5, 0.52, 0.5); M.faden.roughnessNode = float(0.2);
M.frucht = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
M.frucht.colorNode = Fn(() => { const teil = D4.x, kante = D4.z;
  const nuss = vec3(0.16, 0.07, 0.03).mul(float(1).add(kante.mul(0.5))).mul(mx_noise_float(positionWorld.mul(vec3(4, 18, 4))).mul(0.15).add(1));
  const becher = tmix(vec3(0.3, 0.2, 0.12), vec3(0.09, 0.07, 0.05), faceDirection.mul(0.5).add(0.5));
  return tmix(tmix(nuss, becher, smoothstep(0.5, 1, teil)), vec3(0.14, 0.11, 0.07), smoothstep(1.5, 2, teil)); })();
M.frucht.roughnessNode = tmix(float(0.32), float(0.85), smoothstep(0.5, 1, D4.x));
M.streuMat = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
M.boden = new THREE.MeshStandardNodeMaterial(); M.boden.colorNode = vec3(0.035, 0.024, 0.014).mul(D4.x.mul(0.4).add(1)); M.boden.roughnessNode = float(0.95);
M.ferne = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
M.ferne.colorNode = D4.xyz.mul(float(1).sub(smoothstep(0.0, 0.5, D4.w))); M.ferne.emissiveNode = D4.xyz.mul(smoothstep(0.5, 1, D4.w));
M.ferne.roughnessNode = tmix(float(0.9), float(0.08), smoothstep(0.5, 1.0, D4.w.negate()));

const add = (name, mat, schatten = true) => { const m = new THREE.Mesh(geo(B.netze[name]), mat); m.castShadow = schatten; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
add('boden', M.boden); add('stengel', M.stengel); add('keimblatt', M.keimblatt); add('blatt', M.blatt); add('haar', M.haar);
add('frucht', M.frucht); add('faden', M.faden, false);
{ // Streu: Altlaub (art 0 = braunes Blatt via daten.w=1), Zweige, Halme
  const sm = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
  const istLaub = smoothstep(0.5, 0.9, D4.w); // laubblatt schreibt braun=1 in w; Halme schreiben w=0
  sm.colorNode = tmix(tmix(vec3(0.085, 0.06, 0.04), vec3(0.42, 0.37, 0.27), smoothstep(1.5, 2, D4.x)), blattFarbe(), istLaub);
  sm.roughnessNode = float(0.75);
  const m = new THREE.Mesh(geo(B.netze.streu), sm); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
}
const fern = add('ferne', M.ferne, false); fern.receiveShadow = false;
const instanz = (name, mat) => {
  const I = B.instanzen[name], m = new THREE.InstancedMesh(geo(I.netz), mat, I.anzahl);
  m.instanceMatrix = new THREE.InstancedBufferAttribute(I.matrizen, 16); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return I;
};
{ const I = B.instanzen.moos, vr = instancedBufferAttribute(new THREE.InstancedBufferAttribute(I.var, 1));
  const m = sss(new THREE.MeshSSSNodeMaterial({ side: THREE.DoubleSide }), vec3(0.3, 0.5, 0.05).mul(mooslicht(D4.x)), 1.6, 2.5, 0.3);
  m.colorNode = moosFarbe(vr); m.roughnessNode = float(0.55); instanz('moos', m); }
{ const I = B.instanzen.farnmoos, vr = instancedBufferAttribute(new THREE.InstancedBufferAttribute(I.var, 1));
  const m = sss(new THREE.MeshSSSNodeMaterial({ side: THREE.DoubleSide }), vec3(0.3, 0.5, 0.05), 1.4, 2.5, 0.3);
  m.colorNode = tmix(vec3(0.07, 0.15, 0.02), vec3(0.2, 0.33, 0.035), D4.x.mul(0.6).add(vr.mul(0.4))); m.roughnessNode = float(0.6); instanz('farnmoos', m); }
{ const m = sss(new THREE.MeshSSSNodeMaterial(), vec3(0.35, 0.06, 0.02), 0.8, 3, 0.2);
  m.colorNode = sporFarbe(); m.roughnessNode = tmix(float(0.55), float(0.3), D4.x); instanz('sporophyt', m); }

// --- LICHT: Lichtluecke hinten links oben (Gegenlicht), Waldhimmel, Bodenreflex ---
const sonne = new THREE.DirectionalLight(new THREE.Color(1.0, 0.93, 0.8), 2.6);
const sonnenRichtung = new THREE.Vector3(-0.55, 0.62, -0.56).normalize();
sonne.castShadow = true; sonne.shadow.mapSize.set(4096, 4096);
Object.assign(sonne.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 200 });
sonne.shadow.bias = -0.0004; sonne.shadow.normalBias = 0.02;
sonne.target.position.set(0, 2, 4); scene.add(sonne, sonne.target);
const himmel = new THREE.HemisphereLight(new THREE.Color(0.45, 0.58, 0.45), new THREE.Color(0.1, 0.13, 0.04), 2.0); scene.add(himmel);
const fuell = new THREE.DirectionalLight(new THREE.Color(0.7, 0.8, 0.7), 0.35); fuell.position.set(10, 20, 60); scene.add(fuell);

// --- KAMERA: 100-mm-Makro, Blende 5,6, Fokus auf dem Keimling rechts; Linsen-Akkumulation ---
const brennweite = 17, blende = Number(Q.get('blende') || 8), fokus = AUGE.fokus;
const cam = new THREE.PerspectiveCamera((2 * Math.atan(12 / (brennweite * 10)) * 180) / Math.PI, W / H, 1, 5000);
const camOrt = new THREE.Vector3(AUGE.x, AUGE.y, AUGE.z), camZiel = new THREE.Vector3(0.6, 6.6, 0.8);
cam.position.copy(camOrt); cam.lookAt(camZiel); cam.updateMatrixWorld();
const rechts = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), hoch = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
const blendR = brennweite / blende / 2, pxProCm = H / (2 * fokus * Math.tan((cam.fov * Math.PI) / 360));

const rtBild = new THREE.RenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const acc = [0, 1].map(() => new THREE.RenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }));
const tBild = texture(rtBild.texture), tAlt = texture(acc[0].texture), tZeig = texture(acc[1].texture), gewicht = uniform(1);
const accMat = new THREE.MeshBasicNodeMaterial(); accMat.fragmentNode = vec4(tmix(tAlt.rgb, tBild.rgb, gewicht), 1);
const accQuad = new THREE.QuadMesh(accMat);
// Ausgabe: Belichtung, Objektiv-Vignette, Filmkorn
const belichtung = uniform(Number(Q.get('ev') || 1.0));
const zeigMat = new THREE.MeshBasicNodeMaterial();
zeigMat.fragmentNode = Fn(() => {
  const c = tZeig.rgb.mul(belichtung).toVar();
  const r = length(uv().sub(0.5).mul(vec2(1.25, 1.0)));
  c.mulAssign(tmix(float(1), float(0.5), smoothstep(0.25, 0.85, r)));
  const korn = hash(screenCoordinate.xy.mul(vec2(1.0, 1.37))).sub(0.5);
  c.mulAssign(float(1).add(korn.mul(0.07)));
  return vec4(c, 1);
})();
const zeigQuad = new THREE.QuadMesh(zeigMat);

function halton(i, b) { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
let n = 0, tStart = 0, info = { dreiecke: 0, aufrufe: 0 };
const msListe = [];
// Takt: nur solange sichtbar (rAF). ?treiben rechnet die endliche Probenreihe auch im verdeckten Fenster fertig - je Bild erst nach dem GPU-Ende - und steht danach still.
const geraet = renderer.backend.device;
async function weiter() { if (!Q.has('treiben')) return requestAnimationFrame(bild); if (geraet) await geraet.queue.onSubmittedWorkDone(); setTimeout(bild, 0); }
function bild() {
  if (n >= NMAX) return fertigBild();
  const t1 = performance.now();
  // Punkt auf der Blende (konzentrische Scheibe) und Subpixel-Versatz
  const a = 2 * halton(n + 1, 2) - 1, b = 2 * halton(n + 1, 3) - 1;
  let rr, ph; if (a * a > b * b) { rr = a; ph = (Math.PI / 4) * (b / a); } else { rr = b; ph = b === 0 ? 0 : Math.PI / 2 - (Math.PI / 4) * (a / b); }
  const dx = rr * Math.cos(ph) * blendR, dy = rr * Math.sin(ph) * blendR, jx = halton(n + 1, 5) - 0.5, jy = halton(n + 1, 7) - 0.5;
  cam.position.copy(camOrt).addScaledVector(rechts, dx).addScaledVector(hoch, dy);
  cam.setViewOffset(W, H, -dx * pxProCm + jx, dy * pxProCm + jy, W, H);
  // Lichtluecke als Flaeche: Richtung um 2,5 Grad gestreut -> weiche Halbschatten
  const sa = halton(n + 1, 11) * 6.283, sr = Math.sqrt(halton(n + 1, 13)) * 0.045;
  const sd = sonnenRichtung.clone().add(new THREE.Vector3(Math.cos(sa) * sr, 0, Math.sin(sa) * sr)).normalize();
  sonne.position.copy(sonne.target.position).addScaledVector(sd, 90);
  renderer.setRenderTarget(rtBild); renderer.render(scene, cam);
  if (n === 0) info = { dreiecke: renderer.info.render.triangles, aufrufe: renderer.info.render.drawCalls };
  gewicht.value = 1 / (n + 1);
  tAlt.value = acc[n % 2].texture;
  renderer.setRenderTarget(acc[(n + 1) % 2]); accQuad.render(renderer);
  tZeig.value = acc[(n + 1) % 2].texture;
  renderer.setRenderTarget(null); zeigQuad.render(renderer);
  n++;
  if (n > 3) msListe.push(performance.now() - tLetzt);
  tLetzt = performance.now();
  const ms = msListe.length ? msListe.reduce((x, y) => x + y, 0) / msListe.length : 0;
  hud.textContent = `Lebenslauf  ${n}/${NMAX} Linsenproben\n${(B.dreiecke / 1e6).toFixed(2)} M Dreiecke im Kern · ${(info.dreiecke / 1e6).toFixed(2)} M gezeichnet · ${info.aufrufe} Zeichen-Aufrufe\n${ms.toFixed(1)} ms je Bild · Kern gebaut in ${tBau.toFixed(0)} ms`;
  weiter();
}
let tLetzt = performance.now();
async function fertigBild() {
  const ms = msListe.reduce((x, y) => x + y, 0) / Math.max(1, msListe.length);
  const lehre = lehren(p);
  const bericht = { dreieckeKern: B.dreiecke, gezeichnet: info.dreiecke, aufrufe: info.aufrufe, msJeBild: +ms.toFixed(2), proben: NMAX, bauMs: +tBau.toFixed(0), lehren: lehre.filter((x) => x.wahr).length + '/' + lehre.length, falsch: lehre.filter((x) => !x.wahr).map((x) => x.name + ' ' + x.ist), gpu: renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL2', moos: B.instanzen.moos.anzahl, sporophyten: B.instanzen.sporophyt.anzahl, farnmoos: B.instanzen.farnmoos.anzahl };
  window.__bericht = bericht;
  if (Q.has('speichern')) {
    renderer.setRenderTarget(null); zeigQuad.render(renderer);
    const url = renderer.domElement.toDataURL('image/jpeg', 0.94);
    await fetch('/save?name=' + (Q.get('speichern') || 'bild.jpg'), { method: 'POST', body: url });
    await fetch('/log', { method: 'POST', body: JSON.stringify(bericht) });
  }
  hud.textContent += '\nfertig gerechnet · lehren ' + bericht.lehren;
}
weiter();
return window;
}
// PRÄGUNG DES EINBAUS 7a1d899625970a57 — eine Hand an dieser Datei bricht sie, der nächste Einbau hält dann
