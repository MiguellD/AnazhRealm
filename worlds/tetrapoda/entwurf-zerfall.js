// DIE BÜHNE DES ENTWURFS zerfall — GESCHRIEBEN von `werkbank entwurf einbau zerfall` aus artifacts/entwurf/zerfall/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: tetrapoda-core.js ZERFALL (wirt.kern).
// buehne({ renderer, kern, suche }) → das Fenster der Seite (ihre Oberfläche, z. B. fenster.ZERFALL); die Seite zeichnet auf dem Renderer des Wirts.
import * as __THREE from 'three/webgpu';
import { Fn, attribute, uniform, float, vec2, vec3, vec4, mix, smoothstep, clamp, saturate, abs, max, pow, exp, dot, normalize, length, fract,
  positionWorld, normalWorld, cameraPosition, uv, instancedBufferAttribute, mx_noise_float, mx_fractal_noise_float, mx_worley_noise_float,
  pass, screenUV, screenSize, perspectiveDepthToViewZ, hash, oneMinus, sin } from 'three/tsl';
export const KERN = {"entwurf":"zerfall","datei":"tetrapoda-core.js","ns":"ZERFALL","namen":["PARAMETER","szene","derive","build","lehren"]};
// DER BAUER (die Art der Welt): die Seite auf einem stummen Renderer — was sie in ihre Szene legt (Gitter, Instanzen, Gruppen
// mit IHREN Stoffen), ohne Licht, Kamera und Linse; wirt.p setzt Parameter über die Vorgabe des Kerns (szene/standard)
export async function bauer(wirt) {
const __stumm = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => 0 : __stumm), apply: () => __stumm, construct: () => __stumm, set: () => true }); // prettier-ignore
const __szenen = [], Scene = class extends __THREE.Scene { constructor() { super(); __szenen.push(this); } };
const __kameras = [], PerspectiveCamera = class extends __THREE.PerspectiveCamera { constructor(...a) { super(...a); __kameras.push(this); } }; // prettier-ignore
// DIE NÄHE (Kosten je Nähe aus dem Kern): wirt.naehe (Pixel, die das Werk am Schirm des Wirts füllt) geht als Adresse `naehe` an die
// Seite; ohne sie misst die Seite an IHRER Kamera auf dem Schirm des Wirts — der stumme Renderer trägt dessen Maß, nie 0 (zerfall:
// naeheJetzt() las domElement.height = 0 → build(p, 0), die gröbste Stufe, 48 532 Dreiecke, der Streifen des Kleids zerfiel im Gitter)
const __schirm = { width: wirt.breite || globalThis.innerWidth || 1920, height: wirt.hoehe || globalThis.innerHeight || 1080, style: {}, toBlob: () => {} }; // prettier-ignore
const __r = new Proxy(__stumm, { get: (t, k) => (k === 'domElement' ? __schirm : __stumm[k]) });
if (wirt.naehe > 0) { const s = new URLSearchParams(wirt.suche || ''); s.set('naehe', String(wirt.naehe)); wirt = { ...wirt, suche: '?' + s }; } // prettier-ignore
const fenster = await seite(wirt, { WebGPURenderer: function () { return __r; }, RenderPipeline: function () { return __stumm; }, PostProcessing: function () { return __stumm; }, Scene, PerspectiveCamera }); // prettier-ignore
const gruppe = new __THREE.Group();
// das Werk ist die ERSTE Szene der Seite (die, die sie zeichnet) — spätere sind Werkzeug (zerfall: die Spiegel-Umwelt, eine Kugel r 10 m
// für PMREMGenerator.fromScene; sie im Werk blähte die Kiste auf 36 m, das Studio rahmte eine Kugel statt des Leichnams)
for (const s of __szenen.slice(0, 1)) for (const o of [...s.children]) if (o.isMesh || o.isPoints || o.isLine || (o.isGroup && o.children.length)) gruppe.add(o); // prettier-ignore
gruppe.userData.werk = { kind: 'entwurf', preset: KERN.entwurf, seed: (wirt.p && wirt.p.saat) || 0 };
// DIE SICHT DER ADRESSE: die Kamera der Seite (Ort, Blick, Öffnung), wie der Entwurf sich selbst zeigt — das Ziel ist der Punkt
// ihrer Achse, der dem Mittelpunkt des Werks am nächsten liegt; das Studio rahmt das Werk dort (studioSeiteDesWerks)
const __k0 = __kameras[__kameras.length - 1];
if (__k0) { __k0.updateMatrixWorld(true); const b = new __THREE.Box3().setFromObject(gruppe), c = b.isEmpty() ? new __THREE.Vector3() : b.getCenter(new __THREE.Vector3()), d = __k0.getWorldDirection(new __THREE.Vector3()), z = __k0.position.clone().addScaledVector(d, Math.max(0.01, c.clone().sub(__k0.position).dot(d))); gruppe.userData.sicht = { ort: __k0.position.toArray(), ziel: z.toArray(), fov: __k0.fov }; } // prettier-ignore
return { gruppe, fenster };
}
// DIE BÜHNE: die Seite auf dem Renderer des Wirts — ALLE ihre Lichter, ihre Umgebung, ihr Boden, ihre Tonkurve und Linse — → ihr
// Fenster (z. B. fenster.ZERFALL); fenster.werk ist ihre erste Szene: sie trägt das Werk (userData.werk, .sicht) und zeichnet sich
// selbst in jeder Pose des Wirts (userData.zeichne(K): die Kamera der Seite an Ort, Blick und Öffnung von K durch die Kette der Seite)
// — der Wirt legt kein Licht, keinen Grund und keine Tonkurve daneben (Shingo 1985: Umrüsten ohne Nachstellen, < 10 min)
export async function buehne(wirt) {
const __r = wirt.renderer;
const __szenen = [], Scene = class extends __THREE.Scene { constructor() { super(); __szenen.push(this); } };
const __kameras = [], PerspectiveCamera = class extends __THREE.PerspectiveCamera { constructor(...a) { super(...a); __kameras.push(this); } }; // prettier-ignore
const __ketten = [], RenderPipeline = __THREE.RenderPipeline && class extends __THREE.RenderPipeline { constructor(...a) { super(...a); __ketten.push(this); } }; // prettier-ignore
// der Zustand des Renderers gehört dem, der zeichnet: die Seite schreibt Tonkurve, Farbraum und Schatten in IHR Fach (__fach), nie in den
// Renderer des Wirts — kein Foto des Wirts vor dem Warten, das danach alt zurückfiele (A111: die Welt trug nach der Bühne die Tonkurve
// vom Laden statt ihrer Kurve, „Belichtung 0.677 statt 0.677“); Größe, Dichte, Init und Schleife bleiben beim Wirt; nur in zeichne() liegt
// ihr Fach auf dem Renderer, und was die Kette der Seite dort setzt, nimmt das Fach danach mit (Shingo 1985: Umrüsten ohne Nachstellen)
const __zustand = () => ({ toneMapping: __r.toneMapping, toneMappingExposure: __r.toneMappingExposure, outputColorSpace: __r.outputColorSpace, schatten: __r.shadowMap.enabled, schattenArt: __r.shadowMap.type }); // prettier-ignore
const __setze = (z) => { __r.toneMapping = z.toneMapping; __r.toneMappingExposure = z.toneMappingExposure; __r.outputColorSpace = z.outputColorSpace; __r.shadowMap.enabled = z.schatten; __r.shadowMap.type = z.schattenArt; }; // prettier-ignore
let __fach = __zustand(), __zeichnet = false;
const __schatten = { get enabled() { return __fach.schatten; }, set enabled(v) { __fach.schatten = v; }, get type() { return __fach.schattenArt; }, set type(v) { __fach.schattenArt = v; } }; // prettier-ignore
const __still = { init: 1, setSize: 1, setPixelRatio: 1, setAnimationLoop: 1 }, __eigen = { toneMapping: 1, toneMappingExposure: 1, outputColorSpace: 1 }; // prettier-ignore
const __rs = new Proxy(__r, { get: (o, k) => (k in __still ? (k === 'init' ? async () => __rs : () => {}) : !__zeichnet && k in __eigen ? __fach[k] : !__zeichnet && k === 'shadowMap' ? __schatten : ((v) => (typeof v === 'function' ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => (!__zeichnet && k in __eigen ? (__fach[k] = v) : k === 'shadowMap' || (o[k] = v), true) }); // prettier-ignore
const fenster = await seite(wirt, { WebGPURenderer: function () { return __rs; }, Scene, PerspectiveCamera, ...(RenderPipeline ? { RenderPipeline } : {}) }); // prettier-ignore
const szene = __szenen[0], kamera = __kameras[__kameras.length - 1], kette = __ketten[0], oberflaeche = fenster[KERN.ns] || {}; // prettier-ignore
if (!szene || !kamera) throw new Error(`buehne ${KERN.entwurf}: die Seite legte ${__szenen.length} Szenen und ${__kameras.length} Kameras — keine Bühne zu tragen`); // prettier-ignore
szene.userData.werk = { kind: 'entwurf', preset: KERN.entwurf, seed: (wirt.p && wirt.p.saat) || 0 };
kamera.updateMatrixWorld(true);
{ const b = new __THREE.Box3().setFromObject(szene), c = b.isEmpty() ? new __THREE.Vector3() : b.getCenter(new __THREE.Vector3()), d = kamera.getWorldDirection(new __THREE.Vector3()), z = kamera.position.clone().addScaledVector(d, Math.max(0.01, c.clone().sub(kamera.position).dot(d))); szene.userData.sicht = { ort: kamera.position.toArray(), ziel: z.toArray(), fov: kamera.fov }; } // prettier-ignore
// DER GRUND IST NICHT DAS DING (Hartley & Zisserman 2004: verglichen wird nur dasselbe Objekt): was flach liegt (Höhe < 10 % seiner Breite)
// und ≥ 80 % der Breite der Bühne deckt — Boden, Krümel, Streu —, trägt userData.grund; das Studio misst Umriss und Farbe ohne ihn
// — nennt die Seite ihr Werk (userData.werk === true, wie die Maske es liest), ist Grund alles außerhalb davon
{ let w = null; szene.traverse((o) => { if (!w && o !== szene && o.userData && o.userData.werk === true) w = o; }); const v = new __THREE.Vector3(), s0 = new __THREE.Box3().setFromObject(szene).getSize(new __THREE.Vector3()), breit = Math.max(s0.x, s0.z); szene.traverse((o) => { if (!(o.isMesh || o.isPoints)) return; if (w) { let p = o; while (p && p !== w) p = p.parent; if (!p) o.userData.grund = true; return; } const s = new __THREE.Box3().setFromObject(o).getSize(v), b = Math.max(s.x, s.z); if (s.y < 0.1 * b && b >= 0.8 * breit) o.userData.grund = true; }); } // prettier-ignore
szene.userData.zeichne = (K) => {
  if (K) { kamera.position.copy(K.getWorldPosition(new __THREE.Vector3())); kamera.quaternion.copy(K.getWorldQuaternion(new __THREE.Quaternion())); kamera.fov = K.fov || kamera.fov; kamera.aspect = K.aspect || kamera.aspect; kamera.updateProjectionMatrix(); kamera.updateMatrixWorld(true); } // prettier-ignore
  const davor = __zustand(); __setze(__fach); __zeichnet = true;
  try { if (typeof oberflaeche.zeichnen === 'function') oberflaeche.zeichnen(); else if (kette) kette.render(); else __r.render(szene, kamera); } finally { __zeichnet = false; __fach = __zustand(); __setze(davor); } // prettier-ignore
  return true;
};
fenster.werk = szene;
return fenster;
}
async function seite(wirt, tausch) {
const __k = wirt.p ? Object.assign({}, wirt.kern, ...['szene', 'standard'].filter((n) => typeof wirt.kern[n] === 'function').map((n) => ({ [n]: () => Object.assign(wirt.kern[n](), wirt.p) }))) : wirt.kern; // prettier-ignore
const { PARAMETER, szene, derive, build, lehren } = __k;
const THREE = Object.assign({}, __THREE, tausch);
const __el = () => ({ value: '', textContent: '', style: {}, classList: { add() {}, remove() {} }, addEventListener() {}, appendChild() {} });
const document = { body: __el(), getElementById: __el, createElement: __el, querySelector: __el, title: '' };
const addEventListener = () => {}, location = { search: wirt.suche || '' }; // prettier-ignore
// das Fenster der Seite liest Getter und Methoden des echten Fensters AN IHM (Object.create(globalThis) rief sie am falschen Träger:
// „Illegal invocation“ bei devicePixelRatio, requestAnimationFrame — platz6 A107) und schreibt in sein eigenes Fach, nie ins Spiel
const window = (() => { const eigen = {}; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore
/* ======================================================================================
   BÜHNE — three.js r184 WebGPURenderer, Stoff und Licht als TSL-Knoten (je Gesetz EINE Funktion)
   ====================================================================================== */



const such = new URLSearchParams(location.search);
if (such.has('rein')) document.body.classList.add('rein');
const P = szene();
for (const e of PARAMETER) if (such.has(e.name)) P[e.name] = parseFloat(such.get(e.name));

const renderer = new THREE.WebGPURenderer({ antialias: true, trackTimestamp: true });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = parseFloat(such.get('belichtung') || '1.0');
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
await renderer.init();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
const camera = new THREE.PerspectiveCamera(27, innerWidth / innerHeight, 0.05, 20);
const KAM = { pos: new THREE.Vector3(0.05, 0.66, 0.31), ziel: new THREE.Vector3(0.01, 0.02, 0.01) };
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
  fokus: uniform(0.7), cocSkala: uniform(1), near: uniform(camera.near), far: uniform(camera.far),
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

// ---- Stoffe ----
// Gesetz: Melanin — Eumelanin (dunkel) ↔ Phäomelanin (hell-gelblich) entlang des Fell-Tons
function fellFarbe(t) { // reine Knoten-Funktion: ein Fn ohne Layout, von zwei Stoffen mit verschiedenen Eingängen gerufen, lieferte Schwarz
  const dunkel = vec3(0.024, 0.018, 0.014), mittel = vec3(0.15, 0.115, 0.082), hell = vec3(0.56, 0.49, 0.39);
  return mix(mix(dunkel, mittel, smoothstep(0.0, 0.45, t)), hell, smoothstep(0.42, 0.95, t));
}
// Gesetz: Verwesungsfarbe — Sulfhämoglobin färbt den Bauch grün, Marmorierung entlang der Venen, dann Nachdunkeln
function verwesung(farbe, luv) {
  const du = luv.x.sub(0.4).div(0.2); // kein pow() mit negativer Basis: in WGSL NaN
  const bauch = smoothstep(0.45, 0.85, luv.y).mul(exp(du.mul(du).negate()));
  const gruenTon = vec3(0.13, 0.15, 0.07);
  const venen = smoothstep(0.42, 0.5, abs(mx_noise_float(vec3(luv.mul(vec2(40.0, 26.0)), 1.3)))).oneMinus();
  let c = mix(farbe, gruenTon, U.gruen.mul(bauch).mul(0.7));
  c = mix(c, vec3(0.05, 0.06, 0.04), U.marmor.mul(venen).mul(0.5));
  return mix(c, c.mul(vec3(0.42, 0.36, 0.3)), U.dunkel);
}
// Gesetz: Licht durch dünnen Knorpel (Ohr) — Rückstreuung, gerötet durch Hämoglobin
function durchscheinen(n) {
  const hinter = saturate(dot(n, U.sonneRichtung).negate().add(0.25));
  return vec3(0.85, 0.32, 0.18).mul(hinter).mul(U.sonneStaerke).mul(0.03);
}
function leibStoff() {
  const ton = attribute('ton', 'float'), stoff = attribute('stoff', 'float'), luv = attribute('luv', 'vec2'), ao = attribute('ao', 'float');
  const m = new THREE.MeshPhysicalNodeMaterial();
  const haut = verwesung(fellFarbe(ton).mul(0.7), luv);
  const s = stoff;
  m.colorNode = s.lessThan(0.5).select(haut, s.lessThan(1.5).select(vec3(0.075, 0.062, 0.055), s.lessThan(2.5).select(vec3(0.1, 0.07, 0.066),
    s.lessThan(3.5).select(vec3(0.3, 0.25, 0.23), s.lessThan(4.5).select(vec3(0.018, 0.014, 0.012), s.lessThan(5.5).select(vec3(0.07, 0.05, 0.045), haut))))));
  m.roughnessNode = s.lessThan(0.5).select(float(0.62), s.lessThan(1.5).select(float(0.4), s.lessThan(2.5).select(float(0.3), s.lessThan(3.5).select(float(0.5), s.lessThan(4.5).select(float(0.12), s.lessThan(5.5).select(float(0.3), float(0.6)))))));
  m.aoNode = ao;
  // Maske statt select: ein Fn-Ergebnis im select-Zweig färbte die ganze Haut schwarz
  const knorpel = smoothstep(2.5, 2.6, s).mul(oneMinus(smoothstep(3.4, 3.5, s))).add(smoothstep(5.5, 5.6, s));
  m.emissiveNode = durchscheinen(normalWorld).mul(knorpel);
  return m;
}
// Gesetz: Haarglanz — anisotrope Spiegelung längs des Schafts (Kajiya-Kay über GGX-Anisotropie), Wurzel verdeckt, Spitzen ausgebleicht
function haarStoff(tonArr) {
  const ton = instancedBufferAttribute(new THREE.InstancedBufferAttribute(tonArr, 1));
  const m = new THREE.MeshPhysicalNodeMaterial({ side: THREE.DoubleSide });
  const v = uv().y;
  m.colorNode = verwesung(fellFarbe(ton).mul(mix(float(0.85), float(1.25), smoothstep(0.45, 1.0, v))), vec2(0.4, 0.3));
  m.roughness = 0.48; m.anisotropy = 0.8; m.metalness = 0.0;
  m.aoNode = mix(float(0.22), float(1.0), pow(v, 0.55));
  return m;
}
// Gesetz: Humus — Albedo aus Huminstoffen, Mineralkörner, Feuchte; die Zersetzungsinsel dunkelt und glänzt
function bodenFarbe(abst, feinTon) {
  const p = positionWorld;
  const n1 = mx_noise_float(p.mul(31.0)), n2 = mx_noise_float(p.mul(230.0)), n3 = mx_noise_float(p.mul(1300.0));
  const humus = vec3(0.052, 0.042, 0.035);
  const trocken = smoothstep(0.1, 0.6, mx_fractal_noise_float(p.mul(14.0), 3, 2.0, 0.5)).mul(0.35);
  let c = humus.mul(float(0.8).add(n1.mul(0.2)).add(n2.mul(0.14)).add(n3.mul(0.1)).add(feinTon.mul(0.25)));
  c = mix(c, c.mul(vec3(1.7, 1.6, 1.5)), trocken);
  const korn = smoothstep(0.83, 0.9, mx_noise_float(p.mul(1700.0)).mul(0.5).add(0.5));
  c = mix(c, vec3(0.42, 0.38, 0.33), korn.mul(0.5));
  const insel = U.insel.mul(oneMinus(smoothstep(0.0, U.inselR, abst)));
  return mix(c, vec3(0.016, 0.012, 0.009), insel.mul(0.85));
}
function bodenStoff() {
  const m = new THREE.MeshStandardNodeMaterial();
  const abst = attribute('abst', 'float');
  m.colorNode = bodenFarbe(abst, float(0));
  const insel = U.insel.mul(oneMinus(smoothstep(0.0, U.inselR, abst)));
  m.roughnessNode = mix(float(0.88).sub(mx_noise_float(positionWorld.mul(300.0)).mul(0.08)), float(0.32), insel);
  m.aoNode = attribute('ao', 'float');
  return m;
}
function kruemelStoff(tonArr, aoArr) {
  const ton = instancedBufferAttribute(new THREE.InstancedBufferAttribute(tonArr, 1));
  const ao = instancedBufferAttribute(new THREE.InstancedBufferAttribute(aoArr, 1));
  const m = new THREE.MeshStandardNodeMaterial();
  const mineral = smoothstep(0.985, 0.995, ton);
  m.colorNode = mix(bodenFarbe(float(1), ton.sub(0.5)).mul(1.08), vec3(0.24, 0.21, 0.18), mineral);
  m.roughnessNode = mix(float(0.9), float(0.45), mineral);
  m.aoNode = ao.mul(mix(float(0.55), float(1.0), saturate(normalWorld.y.add(0.4))));
  return m;
}
function streuStoff() {
  const m = new THREE.MeshStandardNodeMaterial();
  const s = attribute('stoff', 'float'), t = attribute('ton', 'float'), fasern = mx_noise_float(positionWorld.mul(vec3(400, 60, 400)));
  m.colorNode = s.lessThan(0.5).select(vec3(0.075, 0.055, 0.04).mul(float(0.8).add(fasern.mul(0.3))),
    s.lessThan(1.5).select(vec3(0.52, 0.44, 0.29).mul(float(0.85).add(fasern.mul(0.2))),
      s.lessThan(2.5).select(vec3(0.17, 0.12, 0.08), vec3(0.13, 0.075, 0.04).mul(t.add(0.6)))));
  m.roughness = 0.8;
  return m;
}
// Gesetz: Chorion — Eihülle cremeweiß, leere Hüllen nach dem Schlupf glasig-weiß und kollabiert
function eiStoff(leerArr) {
  const leer = instancedBufferAttribute(new THREE.InstancedBufferAttribute(leerArr, 1));
  const m = new THREE.MeshPhysicalNodeMaterial();
  m.colorNode = mix(vec3(0.5, 0.44, 0.31), vec3(0.7, 0.68, 0.62), leer);
  m.roughness = 0.38;
  return m;
}
function madenStoff() {
  const m = new THREE.MeshPhysicalNodeMaterial();
  m.colorNode = vec3(0.86, 0.8, 0.67).mul(float(0.92).add(smoothstep(0.85, 1.0, uv().x).mul(-0.6)));
  m.roughness = 0.3; m.clearcoat = 0.6; m.clearcoatRoughness = 0.2;
  return m;
}
// Gesetz: Strukturfarbe — Dünnschicht-Interferenz der Kutikula (Calliphoridae: metallisch grün/blau)
function fliegenStoff() {
  const s = attribute('stoff', 'float');
  const m = new THREE.MeshPhysicalNodeMaterial();
  m.colorNode = s.lessThan(0.5).select(vec3(0.05, 0.22, 0.16), s.lessThan(1.5).select(vec3(0.33, 0.06, 0.035), vec3(0.012, 0.011, 0.01)));
  m.metalnessNode = s.lessThan(0.5).select(float(0.85), float(0.05));
  m.roughnessNode = s.lessThan(0.5).select(float(0.26), s.lessThan(1.5).select(float(0.3), float(0.55)));
  m.iridescence = 1.0; m.iridescenceIOR = 1.55; m.iridescenceThicknessRange = [260, 520];
  return m;
}
// Gesetz: Flügelmembran — dünne Chitinhaut, Interferenzmuster (Shevtsova et al. 2011), Adern
function fluegelStoff() {
  const m = new THREE.MeshPhysicalNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const t = uv().x, v = uv().y;
  const ader = max(max(smoothstep(0.035, 0.0, abs(v.sub(0.18).sub(t.mul(0.1)))), smoothstep(0.03, 0.0, abs(v.sub(0.45).sub(t.mul(0.05))))),
    max(smoothstep(0.03, 0.0, abs(v.sub(0.72).add(t.mul(0.1)))), smoothstep(0.03, 0.0, abs(t.sub(0.55).sub(v.mul(0.12))))));
  m.colorNode = mix(vec3(0.6, 0.6, 0.6), vec3(0.06, 0.05, 0.04), ader);
  m.opacityNode = mix(float(0.16), float(0.85), ader);
  m.roughness = 0.12; m.iridescence = 1.0; m.iridescenceIOR = 1.56; m.iridescenceThicknessRange = [150, 900];
  return m;
}

// ---- Aufbau aus dem Kern ----
let welt = null;
function geo(a, extra = {}) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(a.position, 3));
  if (a.normal) g.setAttribute('normal', new THREE.BufferAttribute(a.normal, 3));
  if (a.uv) g.setAttribute('uv', new THREE.BufferAttribute(a.uv, 2));
  if (a.tangent) g.setAttribute('tangent', new THREE.BufferAttribute(a.tangent, 4));
  for (const [k, [arr, n]] of Object.entries(extra)) g.setAttribute(k, new THREE.BufferAttribute(arr, n));
  g.setIndex(new THREE.BufferAttribute(a.index, 1));
  return g;
}
function instanzen(vorlage, mat, matrizen, n, schatten = true) {
  const im = new THREE.InstancedMesh(vorlage, mat, Math.max(1, n));
  im.instanceMatrix = new THREE.InstancedBufferAttribute(n ? matrizen : new Float32Array(16), 16);
  im.count = n; im.frustumCulled = false; im.castShadow = schatten; im.receiveShadow = true;
  if (!n) im.visible = false;
  return im;
}
function naeheJetzt(L) { // Pixel, die der Leib füllt
  const dist = camera.position.distanceTo(KAM.ziel);
  return L / (2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) * renderer.domElement.height;
}
function aufbauen() {
  const t0 = performance.now();
  if (welt) { welt.gruppe.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); scene.remove(welt.gruppe); }
  const dVor = derive(P);
  const naehe = parseFloat(such.get('naehe') || '0') || naeheJetzt(dVor.L);
  const B = build(P, naehe), S = B.schichten, V = B.vorlagen, d = B.d;
  const g = new THREE.Group();
  const boden = new THREE.Mesh(geo(S.boden, { ao: [S.boden.ao, 1], abst: [S.boden.abst, 1] }), bodenStoff());
  boden.receiveShadow = true; boden.castShadow = true; g.add(boden);
  const kr = geo(V.kruemel); g.add(instanzen(kr, kruemelStoff(S.kruemel.ton, S.kruemel.ao), S.kruemel.matrizen, S.kruemel.n));
  const st = new THREE.Mesh(geo(S.streu, { ton: [S.streu.ton, 1], stoff: [S.streu.stoff, 1] }), streuStoff()); st.castShadow = st.receiveShadow = true; g.add(st);
  const luv = S.leib.uv;
  const leib = new THREE.Mesh(geo({ ...S.leib, uv: null }, { ton: [S.leib.ton, 1], stoff: [S.leib.stoff, 1], ao: [S.leib.ao, 1], luv: [luv, 2] }), leibStoff());
  // DAS WERK (userData.werk): der Kadaver mit Fell, Eiern, Maden und Fliegen ist das Motiv des Fotos; Boden, Krümel und Streu sind Bühne
  const tier = new THREE.Group(); tier.userData.werk = true; g.add(tier);
  leib.castShadow = leib.receiveShadow = true; tier.add(leib);
  tier.add(instanzen(geo(V.haar), haarStoff(S.haare.ton), S.haare.matrizen, S.haare.n, false)); // Fell-Eigenschatten trägt die Wurzel-Verdeckung, nicht die Schattenkarte
  tier.add(instanzen(geo(V.ei), eiStoff(S.eier.leer), S.eier.matrizen, S.eier.n));
  tier.add(instanzen(geo(V.made), madenStoff(), S.maden.matrizen, S.maden.n));
  const fl = geo(V.fliege, { stoff: [V.fliege.stoff, 1] });
  tier.add(instanzen(fl, fliegenStoff(), S.fliegen.matrizen, S.fliegen.n));
  tier.add(instanzen(geo(V.fluegel), fluegelStoff(), S.fliegen.matrizen, S.fliegen.n, false));
  scene.add(g);
  U.gruen.value = d.gruen; U.marmor.value = d.marmor; U.dunkel.value = d.dunkel; U.insel.value = d.insel;
  U.inselR.value = 0.02 + 0.12 * d.insel * Math.sqrt(P.masse / 2.4);
  U.halbschatten.value = d.halbschatten;
  welt = { gruppe: g, B, ms: performance.now() - t0, naehe };
  tafel();
  return welt;
}

// ---- Bild: Linse und Korn ----
const pipeline = new THREE.RenderPipeline(renderer);
const szenePass = pass(scene, camera);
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
pipeline.outputNode = vec4(filmKorn(duenneLinse()), 1.0);

function linse() {
  const w = renderer.domElement.width, hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.aspect);
  const f = 18 / Math.tan(hfov / 2) / 1000, N = 5.6, A = f / N; // m
  const zf = camera.position.distanceTo(new THREE.Vector3(0.08, 0.05, 0.0));
  U.fokus.value = zf; U.cocSkala.value = (A * f / (zf - f)) / 0.036 * w;
}

// ---- Tafel, Messung, Speichern ----
const el = (id) => document.getElementById(id);
for (const k of ['stunden', 'temperatur']) {
  el('r-' + k).value = P[k];
  el('r-' + k).addEventListener('input', () => { el('v-' + k).textContent = el('r-' + k).value; });
  el('r-' + k).addEventListener('change', () => { P[k] = parseFloat(el('r-' + k).value); aufbauen(); zeichnen(); });
}
function tafel() {
  const d = welt.B.d, S = welt.B.schichten;
  el('v-stunden').textContent = P.stunden; el('v-temperatur').textContent = P.temperatur;
  el('stufe').textContent = `${d.stufeName} · ${d.ADD.toFixed(0)} Grad-Tage · TBS ${d.TBS.toFixed(1)}`;
  el('zahl').textContent = `Gelege ${d.gelege.length} · Eier ${S.eier.gesamt} (geschlüpft ${S.eier.geschlüpft}) · Maden ${S.maden.n} · Fliegen ${S.fliegen.n} · Haare ${S.haare.n}`;
}
function zeichnen() { linse(); pipeline.render(); }
function groesse(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); zeichnen(); });

aufbauen();
zeichnen();
async function messen(n = 20) {
  const info = renderer.info;
  zeichnen();
  const dreiecke = info.render.triangles, aufrufe = info.render.drawCalls ?? info.render.calls;
  const t0 = performance.now();
  for (let i = 0; i < n; i++) { zeichnen(); await renderer.resolveTimestampsAsync?.(THREE.TimestampQuery?.RENDER ?? 'render'); }
  await new Promise((r) => requestAnimationFrame(r));
  const cpu = (performance.now() - t0) / n;
  return { dreiecke, aufrufe, msJeBild: cpu, gpuMs: info.render.timestamp, aufbauMs: welt.ms, naehe: welt.naehe, adapter: renderer.backend?.adapter?.info?.description ?? '' };
}
async function speichern(name = 'bild.jpg', w = 1920, h = 1080) {
  const altW = innerWidth, altH = innerHeight;
  groesse(w, h);
  if (such.get('naehe') == null) aufbauen();
  await renderer.compileAsync(scene, camera);
  for (let i = 0; i < 4; i++) { zeichnen(); await new Promise((r) => setTimeout(r, 60)); }
  const blob = await new Promise((r) => { zeichnen(); renderer.domElement.toBlob(r, 'image/jpeg', 0.94); });
  await fetch('/speichern?name=' + encodeURIComponent(name), { method: 'POST', body: blob });
  groesse(altW, altH); zeichnen();
  return blob.size;
}
window.ZERFALL = { P, welt: () => welt, messen, speichern, lehren: () => lehren(P), aufbauen, zeichnen, kamera: camera, KAM, U, renderer };
document.title = 'Zerfall · bereit';
return window;
}
