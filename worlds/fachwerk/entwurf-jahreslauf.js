// DIE BÜHNE DES ENTWURFS jahreslauf — GESCHRIEBEN von `werkbank entwurf einbau jahreslauf` aus artifacts/entwurf/jahreslauf/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: phyto-jahr.js JAHRESLAUF (wirt.kern).
// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).
import * as __THREE from 'three/webgpu';
import { Fn, attribute, uniform, vec3, float, mix, smoothstep, exp, max, min, pow, dot, normalize, length, positionWorld, cameraPosition,
  mx_fractal_noise_float, positionWorldDirection, output, select, abs, positionLocal, vec4, sin, clamp } from 'three/tsl';
export const KERN = {"entwurf":"jahreslauf","datei":"phyto-jahr.js","ns":"JAHRESLAUF","namen":["PARAMETER","BLUMEN","BAUMARTEN","glatt","werte","BETA_R","phaenologie","bluete","blattFarbeBeere","derive","duerrling","neuTrieb","build","wiese","halmGeometrie","blumenGeometrie","bodenTag","lehren"]};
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
const __r = new Proxy(__stumm, { get: (t, k) => (k === 'domElement' ? __schirm : __stumm[k]) });
if (wirt.naehe > 0) { const s = new URLSearchParams(wirt.suche || ''); s.set('naehe', String(wirt.naehe)); wirt = { ...wirt, suche: '?' + s }; } // prettier-ignore
const fenster = await seite(wirt, { WebGPURenderer: function () { return __r; }, RenderPipeline: function () { return __stumm; }, PostProcessing: function () { return __stumm; }, PMREMGenerator: function () { return __stumm; }, Scene, PerspectiveCamera }); // prettier-ignore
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
if (__s0 && !__erkl.length) { const __azE = 1; const wb=new __THREE.Box3(),wv=new __THREE.Vector3(),bx=new __THREE.Box3(),bodenAb=function bodenAb(stufen) { let luecke = 3; let ab = stufen.length; for (let i = 0; i < stufen.length; i++) { const q = stufen[i][1] > 0 ? stufen[i][0] / stufen[i][1] : Infinity; if (q > luecke) (luecke = q), (ab = i); } return ab; };const __azWerkAus=function(o,werk){if(o.isGridHelper||o.isSprite||o.isLine||o.isPoints)return true;if(!o.isMesh)return false;if(werk){let p=o;while(p&&p!==werk)p=p.parent;if(!p)return true}wb.setFromObject(o);wb.getSize(wv);const g=Math.max(wv.x,wv.y,wv.z);return g>40/__azE||(Math.min(wv.x,wv.y,wv.z)<0.02*g&&g>2/__azE)||!!(o.material&&o.material.side===__THREE.BackSide)};const __azBoden=function(sc,werk){const kand=[],rest=new __THREE.Box3(),B=new Set();sc.traverseVisible(o=>{if(!o.isMesh||__azWerkAus(o,werk))return;bx.setFromObject(o);bx.getSize(wv);const h=Math.max(wv.x,wv.z);if(wv.y<0.1*h)kand.push([o,h,bx.clone()]);else rest.union(bx)});if(rest.isEmpty())return B;kand.sort((a,b)=>a[1]-b[1]);const st=kand.map(k=>{rest.getSize(wv);const r=Math.max(wv.x,wv.z);rest.union(k[2]);return[k[1],r]});for(let i=bodenAb(st);i<kand.length;i++)B.add(kand[i][0]);return B}; __s0.updateMatrixWorld(true); const __B = __azBoden(__s0, null), __W = new __THREE.Group(), __raus = []; __W.userData.werk = true; for (const c of [...__s0.children]) { let n = 0; c.traverse((o) => { if (o.isMesh) (__B.has(o) || __azWerkAus(o, null) ? __raus.push(o) : n++); else if (o.isGridHelper || o.isSprite) __raus.push(o); }); if (n) __W.add(c); } for (const o of __raus) o.removeFromParent(); if (__W.children.length) gruppe.add(__W); } // prettier-ignore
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
const { PARAMETER, BLUMEN, BAUMARTEN, glatt, werte, BETA_R, phaenologie, bluete, blattFarbeBeere, derive, duerrling, neuTrieb, build, wiese, halmGeometrie, blumenGeometrie, bodenTag, lehren } = __k;
const THREE = Object.assign({}, __THREE, tausch);
// das Dokument der Seite: ihre Knöpfe und Regler sind stumm (jeder unbekannte Griff ein stummer Knoten), eine Leinwand ist echt —
// die Seite malt Umgebung und Rauch auf getContext('2d')
const __nichts = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : __nichts), apply: () => __nichts, construct: () => __nichts, set: () => true }); // prettier-ignore
const __el = () => new Proxy({ value: '', textContent: '', innerHTML: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, appendChild() {} }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
const document = new Proxy({ body: __el(), hidden: false, getElementById: __el, createElement: (t) => (t === 'canvas' && globalThis.document ? globalThis.document.createElement('canvas') : __el()), querySelector: __el, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, title: '' }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
const addEventListener = () => {}, location = { search: wirt.suche || '' }; // prettier-ignore
// das Fenster der Seite liest Getter und Methoden des echten Fensters AN IHM (Object.create(globalThis) rief sie am falschen Träger:
// „Illegal invocation“ bei devicePixelRatio, requestAnimationFrame — platz6 A107) und schreibt in sein eigenes Fach, nie ins Spiel
const window = (() => { const eigen = {}; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore
// ======================= BÜHNE: three.js r184 WebGPURenderer, Stoff und Licht als TSL-Knoten =======================



const url = new URLSearchParams(location.search), ueber = {};
for (const q of PARAMETER) if (url.has(q.name)) ueber[q.name] = +url.get(q.name);
const p = werte(ueber), naehe = url.has('naehe') ? +url.get('naehe') : 1;
const still = url.has('still'); if (still) document.body.classList.add('still');
const t0 = performance.now();
const B = build(p, naehe), S = B.schichten; let D = B.d;
const tBau = performance.now() - t0;

const renderer = new THREE.WebGPURenderer({ antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = url.has('belichtung') ? +url.get('belichtung') : 0.92;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
await renderer.init();

const scene = new THREE.Scene();
const hKam = D.hoehe(0, 0, 0.05) + 1.65;
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.08, 140000);
let gier = url.has('gier') ? +url.get('gier') : 0, nick = url.has('nick') ? +url.get('nick') : -7;
function blick() { camera.position.set(0, hKam, 0); camera.rotation.set(nick * Math.PI / 180, -gier * Math.PI / 180, 0, 'YXZ'); }
blick();

// ---- Licht-Uniforms (aus dem Kern: Sonnenstand, Transmission) ----
const uSonne = uniform(new THREE.Vector3(0, 1, 0)), uSonnenFarbe = uniform(new THREE.Color(1, 1, 1));
const uBetaR = uniform(new THREE.Vector3(...BETA_R)), uBetaM = uniform(1e-5), uHM = uniform(p.aerosolHoehe), uHell = uniform(1);
const sonne = new THREE.DirectionalLight(0xffffff, 3.2);
sonne.castShadow = true; sonne.shadow.mapSize.set(4096, 4096);
Object.assign(sonne.shadow.camera, { left: -230, right: 230, top: 230, bottom: -230, near: 10, far: 4000 });
sonne.shadow.bias = -0.0002; sonne.shadow.normalBias = 0.03;
scene.add(sonne, sonne.target);
const himmelLicht = new THREE.HemisphereLight(0x9fb8e0, 0x3a3a26, 0.85);
scene.add(himmelLicht);

// ---- Gesetz Licht: Henyey-Greenstein-Phase (Mie-Vorwärtsstreuung im Dunst) ----
const phaseHG = Fn(([c, g]) => { const g2 = g.mul(g); return g2.oneMinus().div(pow(g2.add(1).sub(g.mul(c).mul(2)), 1.5).mul(12.566)); });
// ---- Gesetz Himmel: Rayleigh-Blau zum Zenit, Dunst-Weiß am Horizont (Weglänge ~ 1/sin h), Sonnen-Halo, Zirren ----
const himmelFarbe = Fn(([dir]) => {
  const y = max(dir.y, 0.0);
  const weg = float(1).div(y.add(0.035)).min(30.0);               // relative Luftmasse in Blickrichtung
  const rayleigh = vec3(0.07, 0.2, 0.62).mul(uHell);
  const dunst = vec3(0.64, 0.71, 0.8).mul(uHell);
  const t = float(1).sub(exp(weg.mul(-0.06)));                      // je länger der Weg, desto weißer
  let col = mix(rayleigh, dunst, t);
  const c = dot(dir, uSonne);
  col = col.add(vec3(uSonnenFarbe).mul(phaseHG(c, float(0.78)).mul(0.11).add(phaseHG(c, float(0.25)).mul(0.05))).mul(t.mul(0.7).add(0.3)));
  return col;
});
const zirren = Fn(([dir]) => {
  const y = max(dir.y, 0.0);
  const w = dir.xz.div(y.add(0.09));
  const q = vec3(w.x.mul(0.8).add(w.y.mul(0.6)), w.y.mul(0.8).sub(w.x.mul(0.6)), 0.3);
  const n = mx_fractal_noise_float(vec3(q.x.mul(0.3), q.y.mul(1.1), 0.3), 5, 2.1, 0.55);
  const fasern = mx_fractal_noise_float(vec3(q.x.mul(1.2), q.y.mul(7.0), 1.7), 3, 2.0, 0.5);
  const dichte = smoothstep(0.18, 0.6, n.add(fasern.mul(0.3))).mul(smoothstep(0.0, 0.25, y)).mul(0.4);
  return dichte;
});
scene.backgroundNode = Fn(() => {
  const dir = normalize(positionWorldDirection);
  const c = dot(dir, uSonne);
  let col = himmelFarbe(dir);
  const z = zirren(dir);
  col = mix(col, vec3(uSonnenFarbe).mul(uHell).mul(0.95).add(phaseHG(c, float(0.6)).mul(0.6)), z);
  col = col.add(vec3(uSonnenFarbe).mul(smoothstep(0.99997, 0.999995, c)).mul(60));
  return col;
})();
// ---- Gesetz Luftperspektive: Transmission T = exp(−∫β), Rayleigh (8 km) + Aerosol (H_M), Einstreuung = Himmel in Blickrichtung ----
const luftPerspektive = Fn(([farbe]) => {
  const v = positionWorld.sub(cameraPosition), dist = length(v), dir = v.div(dist);
  const y0 = cameraPosition.y, y1 = positionWorld.y, dy = y1.sub(y0);
  const dichte = (H) => { const a = exp(y0.negate().div(H)), b = exp(y1.negate().div(H)); return select(abs(dy).greaterThan(2.0), a.sub(b).mul(H).div(dy), a); };
  const tau = vec3(uBetaR).mul(dichte(float(8000))).add(uBetaM.mul(dichte(uHM)).mul(1.11)).mul(dist);
  const T = exp(tau.negate());
  const ein = himmelFarbe(normalize(vec3(dir.x, max(dir.y, 0.0).mul(0.5).add(0.005), dir.z)));
  return farbe.mul(T).add(ein.mul(T.oneMinus()));
});
const mitLuft = (m) => { m.outputNode = vec4(luftPerspektive(output.rgb), output.a); return m; };
// ---- Gesetz Durchleuchtung: Licht durch Blatt/Nadel (dünne Schicht, Vorwärtsstreuung zur Sonne hin) ----
const durchlicht = Fn(([albedo, staerke]) => {
  const V = normalize(positionWorld.sub(cameraPosition));
  return vec3(uSonnenFarbe).mul(albedo).mul(staerke).mul(pow(max(dot(V, uSonne), 1e-4), 4.0).mul(3.0).add(0.15));
});

// ---- Stoff: Boden (Wiese, Waldboden, Fels, Schnee, ferne Krone) aus den Ort-Gesetzen des Kerns ----
const bodenStoff = Fn(() => {
  const wald = attribute('aWald', 'float'), fels = attribute('aFels', 'float'), schnee = attribute('aSchnee', 'float');
  const gruen = attribute('aGruen', 'float'), welk = attribute('aWelk', 'float');
  const pw = positionWorld, dist = length(pw.sub(cameraPosition));
  const n1 = mx_fractal_noise_float(pw.xz.mul(0.011), 4, 2.0, 0.5);
  const n2 = mx_fractal_noise_float(pw.xz.mul(0.35), 3, 2.0, 0.5);
  const n3 = mx_fractal_noise_float(pw.xz.mul(4.0), 2, 2.0, 0.5);
  const wiesenGruen = mix(vec3(0.055, 0.1, 0.026), vec3(0.085, 0.12, 0.03), n2.mul(0.5).add(0.5));
  const stroh = vec3(0.2, 0.165, 0.09);
  const kahl = vec3(0.11, 0.085, 0.055);                                   // frisch ausgeapert: gelegtes Gras, Erde
  let wiese = mix(kahl, wiesenGruen, gruen.max(0.0));
  wiese = mix(wiese, stroh, welk.mul(0.85));
  wiese = wiese.mul(n3.mul(0.18).add(0.92)).mul(n2.mul(0.12).add(1.0));
  const waldBoden = vec3(0.04, 0.036, 0.024).mul(n2.mul(0.25).add(1));
  const krone = vec3(0.016, 0.03, 0.022).mul(n3.mul(0.35).add(n2.mul(0.25)).add(0.95));  // ferne Kronen als Fläche
  const fern = smoothstep(2800.0, 3800.0, dist);
  const unterWald = mix(waldBoden, krone, fern);
  const gestein = vec3(0.105, 0.1, 0.095).mul(n1.mul(0.35).add(1.0)).mul(sin(pw.y.mul(0.09).add(n1.mul(4.0))).mul(0.06).add(0.97)).mul(n3.mul(0.12).add(1));
  let c = mix(wiese, unterWald, wald);
  c = mix(c, gestein, fels);
  const schneeKante = smoothstep(0.35, 0.65, schnee.add(n2.mul(0.18)).add(n3.mul(0.05)));
  c = mix(c, vec3(0.86, 0.89, 0.93), schneeKante);
  return c;
});

// ---- Geometrien aus den Schichten ----
function geo(g, extra = {}) {
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.BufferAttribute(g.pos, 3));
  if (g.nor) G.setAttribute('normal', new THREE.BufferAttribute(g.nor, 3));
  for (const [k, [arr, n]] of Object.entries(extra)) G.setAttribute(k, new THREE.BufferAttribute(arr, n));
  G.setIndex(new THREE.BufferAttribute(g.idx, 1));
  return G;
}
// Gelände
const Gl = S.gelaende;
const gelGeo = geo(Gl, { aWald: [Gl.wald, 1], aFels: [Gl.fels, 1], aSchnee: [new Float32Array(Gl.wald.length), 1], aGruen: [new Float32Array(Gl.wald.length), 1], aWelk: [new Float32Array(Gl.wald.length), 1] });
const gelMat = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.95, metalness: 0 }));
gelMat.colorNode = bodenStoff();
gelMat.roughnessNode = mix(float(0.95), float(0.55), attribute('aSchnee', 'float'));
const gelaende = new THREE.Mesh(gelGeo, gelMat); gelaende.receiveShadow = true; gelaende.castShadow = true; gelaende.frustumCulled = false;
scene.add(gelaende);

// Bäume: je Art und Nähe EIN Zeichen-Aufruf
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V3 = new THREE.Vector3(), SK = new THREE.Vector3();
const baumMeshes = [];
function nadelStoff(farbe) {
  const m = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.82, metalness: 0 }));
  const ao = attribute('aAo', 'float'), trV = attribute('aTriebV', 'float'), ton = attribute('aTon', 'vec3'), trI = attribute('aTrieb', 'float');
  const rinde = vec3(0.09, 0.075, 0.06);
  const nadel = vec3(...farbe).mul(ton);
  const trieb = mix(nadel, vec3(0.075, 0.13, 0.04), trI.mul(max(trV, 0.0)).mul(0.4));
  const alb = select(trV.lessThan(-0.5), rinde, trieb);
  m.colorNode = alb.mul(mix(float(0.3), float(1.0), ao));
  m.emissiveNode = durchlicht(alb, ao.mul(0.55));
  return m;
}
function baumMesh(gest, liste, mat, schatten) {
  const G = geo(gest, { aAo: [gest.ao, 1], aTriebV: [gest.trieb, 1] });
  const n = liste.length, ton = new Float32Array(n * 3), trieb = new Float32Array(n);
  const mesh = new THREE.InstancedMesh(G, mat, Math.max(n, 1)); mesh.count = n;
  for (let i = 0; i < n; i++) {
    const e = liste[i]; E.set(e[6], e[5], e[6] * 0.7); Q.setFromEuler(E); SK.set(e[3] * e[4], e[3], e[3] * e[4]);
    M4.compose(V3.set(e[0], e[1], e[2]), Q, SK); mesh.setMatrixAt(i, M4);
    ton[i * 3] = e[7]; ton[i * 3 + 1] = e[8]; ton[i * 3 + 2] = e[9];
  }
  G.setAttribute('aTon', new THREE.InstancedBufferAttribute(ton, 3));
  G.setAttribute('aTrieb', new THREE.InstancedBufferAttribute(trieb, 1));
  mesh.castShadow = schatten; mesh.receiveShadow = true; mesh.frustumCulled = false;
  mesh.userData.liste = liste; scene.add(mesh); baumMeshes.push(mesh); return mesh;
}
for (const art of ['tanne', 'hemlock']) {
  const mat = nadelStoff(BAUMARTEN[art].farbe);
  for (let lod = 0; lod < 3; lod++) baumMesh(S.baumGestalt[art][lod], S.baeume[art][lod], mat, lod < 2);
}
const snagMat = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.7, color: new THREE.Color(0.32, 0.3, 0.27) }));
snagMat.colorNode = vec3(0.3, 0.285, 0.26).mul(mx_fractal_noise_float(positionLocal.mul(vec3(30, 2, 30)), 2, 2, 0.5).mul(0.25).add(1));
baumMesh(duerrling(p.saat + 5), S.baeume.snag, snagMat, true);

// Sträucher (Heidelbeere): Farbe und Laubfall je Strauch aus der Phänologie
const stG = S.strauchGestalt, nSt = Math.max(S.straeucher.length, 1);
const strGeo = geo(stG, { aAo: [stG.ao, 1], aZuf: [stG.zuf, 1] });
const strFarbe = new THREE.InstancedBufferAttribute(new Float32Array(nSt * 3), 3), strFall = new THREE.InstancedBufferAttribute(new Float32Array(nSt), 1);
strGeo.setAttribute('aBlatt', strFarbe); strGeo.setAttribute('aFall', strFall);
const strMat = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.7, side: THREE.DoubleSide }));
{
  const ao = attribute('aAo', 'float'), alb = attribute('aBlatt', 'vec3');
  strMat.colorNode = alb.mul(mix(float(0.45), float(1), ao));
  strMat.positionNode = select(attribute('aZuf', 'float').lessThan(attribute('aFall', 'float')), vec3(0, -0.02, 0), positionLocal);
  strMat.emissiveNode = durchlicht(alb, ao.mul(1.1));
}
const strMesh = new THREE.InstancedMesh(strGeo, strMat, nSt); strMesh.count = S.straeucher.length;
S.straeucher.forEach((e, i) => { E.set(0, e[4], 0); Q.setFromEuler(E); SK.set(e[3] * 1.1, e[3], e[3] * 1.1); M4.compose(V3.set(e[0], e[1], e[2]), Q, SK); strMesh.setMatrixAt(i, M4); });
strMesh.castShadow = true; strMesh.receiveShadow = true; strMesh.frustumCulled = false; scene.add(strMesh);

// Blöcke (Andesit mit Flechten)
const blockMat = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.9 }));
{
  const pw = positionWorld;
  const flechte = smoothstep(0.15, 0.45, mx_fractal_noise_float(pw.mul(2.2), 3, 2, 0.5)).mul(smoothstep(-0.2, 0.6, positionLocal.y));
  const korn = mx_fractal_noise_float(pw.mul(14.0), 2, 2, 0.5);
  blockMat.colorNode = mix(vec3(0.13, 0.125, 0.12), vec3(0.32, 0.31, 0.2), flechte.mul(0.6)).mul(korn.mul(0.15).add(1));
}
for (let v = 0; v < 4; v++) {
  const L = S.bloecke.filter((b) => b[5] === v); if (!L.length) continue;
  const G = geo(S.blockGestalt[v]); G.computeVertexNormals();
  const mesh = new THREE.InstancedMesh(G, blockMat, L.length);
  L.forEach((e, i) => { E.set(0.2 * Math.sin(e[4] * 3), e[4], 0.15 * Math.cos(e[4] * 5)); Q.setFromEuler(E); SK.set(e[3], e[3], e[3]); M4.compose(V3.set(e[0], e[1] - e[3] * 0.25, e[2]), Q, SK); mesh.setMatrixAt(i, M4); });
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
}
// Halme und Blumen: Geometrie je Tag aus dem Kern
const halmMat = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.75, side: THREE.DoubleSide }));
halmMat.colorNode = attribute('color', 'vec3');
halmMat.emissiveNode = durchlicht(attribute('color', 'vec3'), float(0.8));
const blumMat = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.6, side: THREE.DoubleSide }));
blumMat.colorNode = attribute('color', 'vec3');
blumMat.emissiveNode = durchlicht(attribute('color', 'vec3'), float(0.6));
let halmMesh = null, blumMesh = null;
function setzeMesh(alt, g, mat) {
  if (alt) { scene.remove(alt); alt.geometry.dispose(); }
  const G = geo(g, { color: [g.farbe, 3] }), m = new THREE.Mesh(G, mat);
  m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m;
}

// ---- der Tag: alles, was vom Jahreslauf abhängt, rechnet der Kern neu ----
const DATUM = (t) => new Date(Date.UTC(2026, 0, t)).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', timeZone: 'UTC' });
function setzeTag(tag, stunde) {
  p.tag = tag; p.stunde = stunde; D = derive(p);
  // Sonne
  const sd = D.sonnenRichtung, sf = D.sonnenFarbe;
  uSonne.value.set(sd[0], sd[1], sd[2]);
  const hoch = Math.max(sd[1], 0);
  uHell.value = 0.35 + 0.65 * Math.min(1, hoch * 3.2);
  uSonnenFarbe.value.setRGB(sf[0], sf[1], sf[2]);
  uBetaM.value = D.betaMie * Math.exp(p.hoeheKamera / p.aerosolHoehe);
  sonne.color.setRGB(sf[0], sf[1], sf[2]); sonne.intensity = 3.4 * Math.min(1, hoch * 6);
  himmelLicht.intensity = 0.55 + 0.45 * uHell.value;
  sonne.target.position.set(0, hKam - 40, -170);
  sonne.position.set(sd[0] * 1500, hKam - 40 + sd[1] * 1500, -170 + sd[2] * 1500);
  // Boden-Haut
  const bt = bodenTag(p, D, Gl, tag);
  gelGeo.attributes.aSchnee.array.set(bt.schnee); gelGeo.attributes.aGruen.array.set(bt.gruen); gelGeo.attributes.aWelk.array.set(bt.welk);
  for (const k of ['aSchnee', 'aGruen', 'aWelk']) gelGeo.attributes[k].needsUpdate = true;
  // Maitrieb je Baum
  for (const m of baumMeshes) { const L = m.userData.liste, a = m.geometry.attributes.aTrieb; for (let i = 0; i < L.length; i++) a.array[i] = neuTrieb(tag, L[i][10]); a.needsUpdate = true; }
  // Sträucher
  S.straeucher.forEach((e, i) => {
    const ph = phaenologie(p, tag, { z: e[7], aus: e[5], ein: e[8], g21: D.g21An(e[7]) }, D);
    const c = blattFarbeBeere(ph, e[6]); strFarbe.array.set(c, i * 3);
    strFall.array[i] = Math.max(ph.fall, 1 - glatt(6, 26, ph.seit), ph.schnee);
  });
  strFarbe.needsUpdate = true; strFall.needsUpdate = true;
  halmMesh = setzeMesh(halmMesh, halmGeometrie(p, D, S.wiese.halme, tag), halmMat);
  blumMesh = setzeMesh(blumMesh, blumenGeometrie(p, D, S.wiese.orte, tag), blumMat);
  // Beschriftung
  const st = phaenologie(p, tag, { z: hKam, aus: D.schneeAn(hKam)[0], ein: D.schneeAn(hKam)[1] }, D);
  const offen = BLUMEN.map((a) => [a, bluete(a, st.seit).offen]).sort((a, b) => b[1] - a[1])[0];
  document.getElementById('datum').textContent = DATUM(tag) + ', ' + Math.floor(stunde) + ':' + String(Math.round((stunde % 1) * 60)).padStart(2, '0');
  document.getElementById('phase').textContent = st.schnee > 0.5 ? 'Schneedecke (' + Math.round(D.schneeAn(hKam)[2]) + ' mm SWE Spitze)' : offen[1] > 0.3 ? 'Blüte: ' + offen[0].art.split(' (')[1].replace(')', '') + ' · ' + Math.round(st.seit) + ' Tage nach Ausaperung' : st.rot > 0.3 ? 'Herbstfärbung der Heidelbeere' : 'Tag ' + Math.round(st.seit) + ' nach Ausaperung';
  zeichne();
}
const tagEl = document.getElementById('tag'), stdEl = document.getElementById('stunde');
tagEl.value = p.tag; stdEl.value = p.stunde;
let wartet = 0; const neu = () => { clearTimeout(wartet); wartet = setTimeout(() => setzeTag(+tagEl.value, +stdEl.value), 60); };
tagEl.oninput = neu; stdEl.oninput = neu;

// ---- Zeichnen auf Abruf (die Seite rechnet nur, wenn sich etwas ändert und sie sichtbar ist) ----
let ms = 0;
function zeichne() {
  if (document.hidden) return;
  const a = performance.now(); renderer.render(scene, camera); ms = performance.now() - a;
  const inf = renderer.info.render;
  document.getElementById('kosten').textContent = `${(inf.triangles / 1e6).toFixed(2)} Mio. Dreiecke · ${inf.drawCalls ?? inf.calls} Zeichen-Aufrufe · Bau ${(tBau / 1000).toFixed(1)} s · lehren ${lehren(p).filter((l) => l.wahr).length}/${lehren(p).length}`;
}
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); zeichne(); });
let zieh = null;
renderer.domElement.addEventListener('pointerdown', (e) => (zieh = [e.clientX, e.clientY, gier, nick]));
addEventListener('pointerup', () => (zieh = null));
addEventListener('pointermove', (e) => { if (!zieh) return; gier = zieh[2] - (e.clientX - zieh[0]) * 0.08; nick = Math.max(-40, Math.min(30, zieh[3] - (e.clientY - zieh[1]) * 0.08)); blick(); zeichne(); });
document.addEventListener('visibilitychange', zeichne);
// Messen: n Bilder hintereinander, GPU-Warteschlange abgewartet
async function messen(n = 40) {
  const dev = renderer.backend.device; const a = performance.now();
  for (let i = 0; i < n; i++) { renderer.render(scene, camera); if (dev) await dev.queue.onSubmittedWorkDone(); else await new Promise(requestAnimationFrame); }
  return (performance.now() - a) / n;
}
// Standbild 1920×1080 speichern
async function speichere() {
  const alt = [renderer.getPixelRatio(), innerWidth, innerHeight];
  renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false); camera.aspect = 16 / 9; camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  const daten = renderer.domElement.toDataURL('image/jpeg', 0.93);
  renderer.setPixelRatio(alt[0]); renderer.setSize(alt[1], alt[2]); camera.aspect = alt[1] / alt[2]; camera.updateProjectionMatrix(); zeichne();
  const r = await fetch('/speichere?datei=' + (url.get('datei') || 'bild.jpg'), { method: 'POST', body: daten });
  return r.text();
}
addEventListener('keydown', async (e) => { if (e.key === 'b') console.log(await speichere()); if (e.key === 'm') console.log('ms/Bild', await messen()); });
window.__szene = { renderer, scene, camera, messen, speichere, setzeTag, p, lehren, S };
setzeTag(p.tag, p.stunde);
return window;
}
