// DIE BÜHNE DES ENTWURFS motorrad — GESCHRIEBEN von `werkbank entwurf einbau motorrad` aus artifacts/entwurf/motorrad/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: vehicle-core.js MOTORRAD (wirt.kern).
// buehne({ renderer, kern, suche }) → das Fenster der Seite (ihre Oberfläche, z. B. fenster.MOTORRAD); die Seite zeichnet auf dem Renderer des Wirts.
import * as __THREE from "three/webgpu";
export const KERN = {"entwurf":"motorrad","datei":"vehicle-core.js","ns":"MOTORRAD","namen":["Spring","deriveM","deriveLanes","evalLehren","P","PRESETS","CULTURES","PARAMS","build"]};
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
for (const s of __szenen.slice(0, 1)) for (const o of ((w) => (w.length ? w : [...s.children]))(s.children.filter((o) => o.userData && o.userData.werk === true))) if (o.isMesh || o.isPoints || o.isLine || (o.isGroup && o.children.length)) gruppe.add(o); // prettier-ignore
gruppe.userData.werk = { kind: 'entwurf', preset: KERN.entwurf, seed: (wirt.p && wirt.p.saat) || 0 };
// DIE SICHT DER ADRESSE: die Kamera der Seite (Ort, Blick, Öffnung), wie der Entwurf sich selbst zeigt — das Ziel ist der Punkt
// ihrer Achse, der dem Mittelpunkt des Werks am nächsten liegt; das Studio rahmt das Werk dort (studioSeiteDesWerks)
const __k0 = __kameras[__kameras.length - 1];
if (__k0) { __k0.updateMatrixWorld(true); const b = new __THREE.Box3().setFromObject(gruppe), c = b.isEmpty() ? new __THREE.Vector3() : b.getCenter(new __THREE.Vector3()), d = __k0.getWorldDirection(new __THREE.Vector3()), z = __k0.position.clone().addScaledVector(d, Math.max(0.01, c.clone().sub(__k0.position).dot(d))); gruppe.userData.sicht = { ort: __k0.position.toArray(), ziel: z.toArray(), fov: __k0.fov }; } // prettier-ignore
return { gruppe, fenster };
}
// DIE BÜHNE: die Seite auf dem Renderer des Wirts — ALLE ihre Lichter, ihre Umgebung, ihr Boden, ihre Tonkurve und Linse — → ihr
// Fenster (z. B. fenster.MOTORRAD); fenster.werk ist ihre erste Szene: sie trägt das Werk (userData.werk, .sicht) und zeichnet sich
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
// die Leinwand des Wirts hört nie auf die Seite (ihr Orbit drehte sonst die Kamera der Bühne unter der Pose des Wirts); r128 schrieb outputEncoding
const __alias = (k) => (k === 'outputEncoding' ? 'outputColorSpace' : k);
const __leinwand = __r.domElement && new Proxy(__r.domElement, { get: (o, k) => (k === 'addEventListener' || k === 'removeEventListener' ? () => {} : ((v) => (typeof v === 'function' ? v.bind(o) : v))(Reflect.get(o, k))), set: () => true }); // prettier-ignore
const __rs = new Proxy(__r, { get: (o, k0, r, k = __alias(k0)) => (k === 'domElement' ? __leinwand : k in __still ? (k === 'init' ? async () => __rs : () => {}) : !__zeichnet && k in __eigen ? __fach[k] : !__zeichnet && k === 'shadowMap' ? __schatten : ((v) => (typeof v === 'function' ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k0, v, r, k = __alias(k0)) => (!__zeichnet && k in __eigen ? (__fach[k] = v) : k === 'shadowMap' || (o[k] = v), true) }); // prettier-ignore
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
  // die Schilder der Seite (Sprites: Maße, Namen) zeichnet das Foto nie (werkbank-werk-baum ENTWURF_RAHMEN) — die Bühne zeichnet, was das Foto zeichnet
  const davor = __zustand(), __sp = []; szene.traverseVisible((o) => o.isSprite && __sp.push(o)); for (const o of __sp) o.visible = false; __setze(__fach); __zeichnet = true; // prettier-ignore
  try { if (typeof oberflaeche.zeichnen === 'function') oberflaeche.zeichnen(); else if (kette) kette.render(); else __r.render(szene, kamera); } finally { __zeichnet = false; __fach = __zustand(); __setze(davor); for (const o of __sp) o.visible = true; } // prettier-ignore
  return true;
};
fenster.werk = szene;
return fenster;
}
async function seite(wirt, tausch) {
const __k = wirt.p ? Object.assign({}, wirt.kern, ...['szene', 'standard'].filter((n) => typeof wirt.kern[n] === 'function').map((n) => ({ [n]: () => Object.assign(wirt.kern[n](), wirt.p) }))) : wirt.kern; // prettier-ignore
const { Spring, deriveM, deriveLanes, evalLehren, P, PRESETS, CULTURES, PARAMS, build } = __k;
// r128 → three/webgpu (Migration r152/r155): der Renderer ist der des Wirts, Encoding heißt Farbraum, Legacy-Licht trägt × π
const __pi = (C) => class extends C { constructor(...a) { super(...a); this.intensity *= Math.PI; } }; // prettier-ignore
const THREE = Object.assign({}, __THREE, { WebGLRenderer: tausch.WebGPURenderer, sRGBEncoding: __THREE.SRGBColorSpace, LinearEncoding: __THREE.LinearSRGBColorSpace, DirectionalLight: __pi(__THREE.DirectionalLight), HemisphereLight: __pi(__THREE.HemisphereLight), AmbientLight: __pi(__THREE.AmbientLight) }, tausch); // prettier-ignore
// das Dokument der Seite: ihre Knöpfe und Regler sind stumm (jeder unbekannte Griff ein stummer Knoten), eine Leinwand ist echt —
// die Seite malt Umgebung und Rauch auf getContext('2d')
const __nichts = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : __nichts), apply: () => __nichts, construct: () => __nichts, set: () => true }); // prettier-ignore
const __el = () => new Proxy({ value: '', textContent: '', innerHTML: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, appendChild() {} }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
const document = { body: __el(), getElementById: __el, createElement: (t) => (t === 'canvas' && globalThis.document ? globalThis.document.createElement('canvas') : __el()), querySelector: __el, querySelectorAll: () => [], title: '' }; // prettier-ignore
const addEventListener = () => {}, location = { search: wirt.suche || '' }; // prettier-ignore
// das Fenster der Seite liest Getter und Methoden des echten Fensters AN IHM (Object.create(globalThis) rief sie am falschen Träger:
// „Illegal invocation“ bei devicePixelRatio, requestAnimationFrame — platz6 A107) und schreibt in sein eigenes Fach, nie ins Spiel
const window = (() => { const eigen = {}; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore
// r128: animate() zeichnet EINMAL (die Schleife ist die des Wirts); Farben wie vor r139, ohne ColorManagement (Hex ist linear)
const requestAnimationFrame = () => 0, cancelAnimationFrame = () => {};
const __cm = __THREE.ColorManagement.enabled;
__THREE.ColorManagement.enabled = false;
try {
const scene=new THREE.Scene();scene.background=new THREE.Color(0x070b10);scene.fog=new THREE.FogExp2(0x070b10,0.024);
const cam=new THREE.PerspectiveCamera(36,innerWidth/innerHeight,0.1,200);cam.position.set(3.2,1.6,3.9);
const R=new THREE.WebGLRenderer({antialias:true});R.setSize(innerWidth,innerHeight);R.setPixelRatio(Math.min(devicePixelRatio,2));
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.04;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;document.body.appendChild(R.domElement);

// ── leichte Studio-Env ──
(function(){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#8497a8');g.addColorStop(.45,'#3c4a58');g.addColorStop(1,'#080c12');
x.fillStyle=g;x.fillRect(0,0,1024,512);
x.fillStyle='rgba(255,255,255,.32)';x.fillRect(120,40,160,70);x.fillRect(620,30,150,64);
const t=new THREE.CanvasTexture(c);const p=new THREE.PMREMGenerator(R);scene.environment=p.fromEquirectangular(t).texture;t.dispose();})();

// ── Boden ──
const floor=new THREE.Mesh(new THREE.PlaneGeometry(60,60),
  new THREE.MeshStandardMaterial({color:0x0a0f15,roughness:0.55,metalness:0.4,envMapIntensity:1.2}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const grid=new THREE.GridHelper(60,60,0x1c3340,0x0f1820);grid.position.y=0.001;grid.material.opacity=0.5;grid.material.transparent=true;scene.add(grid);

// ── Licht ──
scene.add(new THREE.HemisphereLight(0x7a8da0,0x0c1016,0.55));
const key=new THREE.DirectionalLight(0xffffff,2.6);key.position.set(4,8,3.5);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);key.shadow.bias=-0.0001;Object.assign(key.shadow.camera,{left:-5,right:5,top:4,bottom:-3,far:24});
key.shadow.camera.updateProjectionMatrix();scene.add(key);
const fill=new THREE.DirectionalLight(0x4f8fa6,0.8);fill.position.set(-5,3.5,-4);scene.add(fill);
const rim=new THREE.DirectionalLight(0x6fd0e8,0.6);rim.position.set(-2,2.5,5);scene.add(rim);

// ── Materialien (geteilt, nie disposen) ──
const M={
  hard : new THREE.MeshBasicMaterial({color:0x6fd0e8}),
  joint: new THREE.MeshBasicMaterial({color:0xffb24a}),
  clay : new THREE.MeshStandardMaterial({color:0x8d9499,roughness:0.88,metalness:0.02,envMapIntensity:0.7}),
  paint: new THREE.MeshPhysicalMaterial({color:0x26384a,metalness:0.85,roughness:0.22,clearcoat:1.0,clearcoatRoughness:0.04,envMapIntensity:2.6}),
  glass: new THREE.MeshPhysicalMaterial({color:0x0a0f18,metalness:0,roughness:0.03,transparent:true,opacity:0.42,clearcoat:1,envMapIntensity:3.0,side:THREE.DoubleSide}),
  tire : new THREE.MeshStandardMaterial({color:0x131519,roughness:0.85,metalness:0}),
  rimM : new THREE.MeshStandardMaterial({color:0xb4c0cc,roughness:0.28,metalness:0.9,envMapIntensity:1.7}),
  rimD : new THREE.MeshStandardMaterial({color:0x788494,roughness:0.4,metalness:0.8,envMapIntensity:1.2}),
  alu  : new THREE.MeshStandardMaterial({color:0x9aa4ae,roughness:0.35,metalness:0.85,envMapIntensity:1.4}),
  cal  : new THREE.MeshStandardMaterial({color:0x962e22,roughness:0.5,metalness:0.3}),
  steel: new THREE.MeshStandardMaterial({color:0x55677a,roughness:0.45,metalness:0.85,envMapIntensity:1.2}),
  batt : new THREE.MeshStandardMaterial({color:0x1c2c44,roughness:0.5,metalness:0.6,envMapIntensity:0.8}),
  motor: new THREE.MeshStandardMaterial({color:0x3a536a,roughness:0.35,metalness:0.9,envMapIntensity:1.4}),
  seat : new THREE.MeshStandardMaterial({color:0x241f2e,roughness:0.75,metalness:0.05,envMapIntensity:0.5}),
  trim : new THREE.MeshStandardMaterial({color:0x14161e,roughness:0.6,metalness:0.2}),
  housing:new THREE.MeshStandardMaterial({color:0x07090d,roughness:0.42,metalness:0.4,envMapIntensity:1.3}),
  grille:new THREE.MeshStandardMaterial({color:0x0a0c11,roughness:0.55,metalness:0.45,envMapIntensity:1.1}),
  drl  : new THREE.MeshStandardMaterial({color:0xe6f0ff,emissive:0xbcd8ff,emissiveIntensity:0.9,roughness:0.3,metalness:0.1}),
  lensW: new THREE.MeshStandardMaterial({color:0xeef5ff,emissive:0xcfe6ff,emissiveIntensity:1.1,roughness:0.25,metalness:0.0}),
  lensR: new THREE.MeshStandardMaterial({color:0xd0271a,emissive:0xff2616,emissiveIntensity:0.85,roughness:0.32,metalness:0.0}),
  lensA: new THREE.MeshStandardMaterial({color:0xff9a1f,emissive:0xff7400,emissiveIntensity:0.8,roughness:0.32,metalness:0.0}),
};
let bodyMat=M.clay;

// ── Geometrie-Helfer ──
function ell(r,sc,m){const me=new THREE.Mesh(new THREE.SphereGeometry(r,36,26),m||bodyMat);if(sc)me.scale.set(sc[0],sc[1],sc[2]);me.castShadow=true;me.receiveShadow=true;return me;}
function box(w,h,d,m){const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);me.castShadow=true;me.receiveShadow=true;return me;}
function cyl(rt,rb,h,m,seg2){const me=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg2||24),m);me.castShadow=true;me.receiveShadow=true;return me;}
function B(cx,cy,cz,hw,hh,hd,m,rotZ){const me=box(hw*2,hh*2,hd*2,m);me.position.set(cx,cy,cz);if(rotZ)me.rotation.z=rotZ;return me;}
function C(cx,cy,cz,axis,r,len,m,seg2){const me=cyl(r,r,len,m,seg2||20);
  if(axis==='z')me.rotation.x=Math.PI/2;else if(axis==='x')me.rotation.z=Math.PI/2;me.position.set(cx,cy,cz);return me;}
function Bsub(cx,cy,cz,hw,hh,hd,m,sx,sy){const me=new THREE.Mesh(new THREE.BoxGeometry(hw*2,hh*2,hd*2,sx||1,sy||1,1),m);me.position.set(cx,cy,cz);me.castShadow=me.receiveShadow=true;return me;}
function bend(mesh,u,d,fn){const pos=mesh.geometry.attributes.position;const U=u.toUpperCase(),Dd=d.toUpperCase();
  let lo=Infinity,hi=-Infinity;for(let i=0;i<pos.count;i++){const uu=pos['get'+U](i);if(uu<lo)lo=uu;if(uu>hi)hi=uu;}
  const c=(lo+hi)/2,h=(hi-lo)/2||1;
  for(let i=0;i<pos.count;i++){const t=(pos['get'+U](i)-c)/h;pos['set'+Dd](i,pos['get'+Dd](i)+fn(t));}
  if(mesh.geometry.computeVertexNormals)mesh.geometry.computeVertexNormals();}
function sculpt(mesh,fn){ // freie Formgebung: (x,y,z)→[x,y,z] im LOKALEN Maß, mit normalisierten t-Werten
  const pos=mesh.geometry.attributes.position;
  let l=[1e9,1e9,1e9],h=[-1e9,-1e9,-1e9];
  for(let i=0;i<pos.count;i++){const p=[pos.getX(i),pos.getY(i),pos.getZ(i)];
    for(let k=0;k<3;k++){if(p[k]<l[k])l[k]=p[k];if(p[k]>h[k])h[k]=p[k];}}
  const c=[0,1,2].map(k=>(l[k]+h[k])/2),e=[0,1,2].map(k=>(h[k]-l[k])/2||1);
  for(let i=0;i<pos.count;i++){const p=[pos.getX(i),pos.getY(i),pos.getZ(i)];
    const t=[0,1,2].map(k=>(p[k]-c[k])/e[k]);              // t ∈ [-1,1] je Achse
    const q=fn(p[0],p[1],p[2],t[0],t[1],t[2]);
    pos.setXYZ(i,q[0],q[1],q[2]);}
  mesh.geometry.computeVertexNormals();}
function ellG(r,sc,m){ // Ellipsoid mit Skalierung IN der Geometrie → sculpt arbeitet in Weltmaßen
  const g=new THREE.SphereGeometry(r,36,26);g.scale(sc[0],sc[1],sc[2]);
  const me=new THREE.Mesh(g,m||bodyMat);me.castShadow=me.receiveShadow=true;return me;}
function dot(p,m,r){const me=new THREE.Mesh(new THREE.SphereGeometry(r||0.020,16,12),m);me.position.set(p[0],p[1],p[2]);return me;}
function seg(a,b,m){const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(...b)]);return new THREE.Line(g,m);}
function polyline(pts,m){const g=new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(...p)));return new THREE.Line(g,m);}
function ring(rad,m){return new THREE.Mesh(new THREE.TorusGeometry(rad,0.006,8,32),m);}
function limb(a,b,r,m){const A=new THREE.Vector3(a[0],a[1],a[2]),Bv=new THREE.Vector3(b[0],b[1],b[2]);
  const d=Bv.clone().sub(A),L=d.length()||0.001;
  const me=new THREE.Mesh(new THREE.CylinderGeometry(r,r*0.88,L,12),m);
  me.position.copy(A).addScaledVector(d,0.5);
  me.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  me.castShadow=true;me.receiveShadow=true;return me;}

// ── Text-Label als Sprite ──
function label(text,hex,scale){scale=scale||0.42;
  const fs=46,pad=10;const cv=document.createElement('canvas');const cx=cv.getContext('2d');
  cx.font='600 '+fs+'px ui-monospace,Menlo,monospace';const w=cx.measureText(text).width;
  cv.width=w+pad*2;cv.height=fs+pad*2;cx.font='600 '+fs+'px ui-monospace,Menlo,monospace';
  cx.fillStyle='rgba(7,11,16,.78)';const rr=11;cx.beginPath();
  cx.moveTo(rr,0);cx.arcTo(cv.width,0,cv.width,cv.height,rr);cx.arcTo(cv.width,cv.height,0,cv.height,rr);
  cx.arcTo(0,cv.height,0,0,rr);cx.arcTo(0,0,cv.width,0,rr);cx.fill();
  cx.fillStyle=hex;cx.textBaseline='middle';cx.fillText(text,pad,cv.height/2+2);
  const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearFilter;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));
  sp.scale.set(cv.width/cv.height*scale,scale,1);sp.renderOrder=999;return sp;}


// ── Mess-Marker: userData.tag für die Kollisions-Lehre (headless Gate) ──
const TAG=(n,o)=>{o.userData.tag=n;return o;};
// ── Dynamische Glieder (Federholme): von federung() jeden Frame gespannt ──
const DYN={shocks:[]};

// ════════════════════════════════════════════════════════════════════
// 2 · DER RAHMEN — Skelett aus benannten Hardpoints + Gliedern
// ════════════════════════════════════════════════════════════════════
function buildFrame(D,P2){
  const g=new THREE.Group();const B=build(P2,1);                              // EINE Quelle: das Geruest des Kerns
  const lm=new THREE.LineBasicMaterial({color:0x4f8fa6,transparent:true,opacity:0.8});
  const gm=new THREE.LineBasicMaterial({color:0x7aa0c0,transparent:true,opacity:0.9});
  for(let i=0;i<B.punkte.length;i+=3)g.add(dot([B.punkte[i],B.punkte[i+1],B.punkte[i+2]],M.hard));
  const linien=(F,m)=>{const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(F,3));return new THREE.LineSegments(ge,m);};
  g.add(linien(B.fuehrung,gm));g.add(linien(B.rahmen,lm));
  return g;}

// ════════════════════════════════════════════════════════════════════
// 3 · DIE GELENKE — Hardpoints mit Freiheitsgraden
// ════════════════════════════════════════════════════════════════════
function buildJoints(D,P2){
  const g=new THREE.Group();
  const dofM=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:0.5});
  const axD=new THREE.Vector3(-D.sE,D.cE,0);
  const r1=ring(0.12,dofM);r1.position.set((D.skB[0]+D.skT[0])/2,(D.skB[1]+D.skT[1])/2,0);
  r1.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),axD);g.add(r1);                 // Drehung UM die Lenkachse
  g.add(dot([D.skB[0],D.skB[1],0],M.joint,0.028));g.add(dot([D.skT[0],D.skT[1],0],M.joint,0.028));
  const r2=ring(0.10,dofM);r2.position.set(D.xPiv,D.yPiv,0);g.add(r2);                      // Schwingenlager
  g.add(dot([D.xPiv,D.yPiv,0],M.joint,0.030));
  for(const q of[[D.fAx,P2.radRv],[D.rAx,P2.radRh]]){const rw=ring(q[1]*0.5,dofM);rw.position.set(q[0],q[1],0);g.add(rw);g.add(dot([q[0],q[1],0],M.joint,0.026));}
  const l1=label('DOF: Lenkachse · Rake '+P2.lenkkopf.toFixed(1)+'° · Nachlauf '+(D.trail*1000|0)+' mm','#ffd27a',0.34);
  l1.position.set(D.skT[0]+0.05,D.skT[1]+0.42,0);g.add(l1);
  const l2=label('DOF: Schwinge · Federweg','#ffd27a',0.32);l2.position.set(D.xPiv,D.yPiv+0.55,0);g.add(l2);
  const l3=label('DOF: Gabel · Tauchen + Drehung','#ffd27a',0.30);l3.position.set(D.fAx+0.10,P2.radRv+0.62,0);g.add(l3);
  return g;}

// ════════════════════════════════════════════════════════════════════
// RÄDER + RADFÜHRUNG — Gabel steht AUF der Lenkachse (kein Fake):
//   frontGrp sitzt am Achsen-Fusspunkt, rotation.z = ε → lokal-y IST die
//   Lenkachse. steer.rotation.y dreht Gabel+Rad+Lenker physikalisch korrekt.
// ════════════════════════════════════════════════════════════════════
const frontBody=[];   // Haut-Teile, die mitlenken (Schutzblech, Handprotektoren)
function motoWheel(r,w,cWheel){
  const g=new THREE.Group();
  const h=w*0.60;                                                              // rundes Reifenprofil (Torus)
  const tire=TAG('tire',new THREE.Mesh(new THREE.TorusGeometry(r-h,h,18,44),M.tire));tire.castShadow=true;g.add(tire);
  const rimR=r-2*h+0.012;
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(rimR,rimR,w*0.7,32,1,true),M.rimM);barrel.rotation.x=Math.PI/2;g.add(barrel);
  for(const s of[-1,1]){const lip=new THREE.Mesh(new THREE.TorusGeometry(rimR,0.010,8,32),M.rimM);lip.position.z=s*w*0.32;g.add(lip);}
  const hubR=0.045;
  const hub=cyl(hubR,hubR,w*0.55,M.rimD,14);hub.rotation.x=Math.PI/2;g.add(hub);
  if(cWheel==='draht'){for(let i=0;i<18;i++){const a=i/18*Math.PI*2;for(const s of[-1,1]){
    g.add(limb([Math.cos(a)*hubR*0.8,Math.sin(a)*hubR*0.8,s*w*0.16],[Math.cos(a+0.42*s)*rimR,Math.sin(a+0.42*s)*rimR,s*w*0.28],0.0038,M.rimD));}}}
  else if(cWheel==='star'){for(let i=0;i<5;i++){const a=i/5*Math.PI*2;
    const sp=box(rimR-hubR,r*0.10,w*0.14,M.rimM);sp.position.set(Math.cos(a)*(rimR+hubR)/2,Math.sin(a)*(rimR+hubR)/2,0);sp.rotation.z=a;g.add(sp);}}
  else{for(let i=0;i<5;i++){const a=i/5*Math.PI*2;for(const off of[-0.17,0.17]){
    const sp=box(rimR-hubR,r*0.055,w*0.12,M.rimM);sp.position.set(Math.cos(a+off)*(rimR+hubR)/2,Math.sin(a+off)*(rimR+hubR)/2,0);sp.rotation.z=a+off;g.add(sp);}}}
  return g;}

function buildFront(D,P2,cult){
  const grp=new THREE.Group();grp.position.set(D.A0x,0,0);grp.rotation.z=D.eps;
  const st=new THREE.Group();grp.add(st);
  // ── Die Gabel federt IN SICH: st trägt zwei Hälften des Teleskop-Gelenks.
  //    stUp = GEFEDERTE Seite (Standrohre · Brücken · Steuerrohr · Lenker ·
  //           Cockpit · Spiegel · Lampe) — am Steuerkopf verschweisst,
  //           folgt der gefederten Masse.
  //    stLow = UNGEFEDERTE Seite (Tauchrohre · Rad · Achse · Sättel · Blech
  //           samt Schellen) — bleibt am Boden, gleitet lokal-y in stUp.
  //    Vorher war beides EIN starrer Block → der „Federweg" riss als 75-mm-
  //    Naht am Gabelkopf auf, die Rohre überlappten konstant.
  const stUp=new THREE.Group(),stLow=new THREE.Group();st.add(stUp);st.add(stLow);
  const o=P2.gabelOffset,zf=0.105,RXL=-(Math.PI/2+D.eps);
  const g2l=p=>[(p[0]-D.A0x)*D.cE+p[1]*D.sE,-(p[0]-D.A0x)*D.sE+p[1]*D.cE];
  const yMid=D.sA+(D.sB-D.sA)*0.55;
  for(const s of[-1,1]){
    stLow.add(TAG('taucher',C(o,(D.sA-0.03+yMid)/2,s*zf,'y',0.0235,yMid-D.sA+0.06,M.steel,16)));
    stUp.add(TAG('stander',C(o,((yMid-0.05)+(D.sT+0.03))/2,s*zf,'y',0.0165,(D.sT+0.03)-(yMid-0.05),M.rimM,14)));
  }
  // Gabelbrücken + Steuerrohr (auf der Achse) — gefederte Seite
  stUp.add(B(o*0.5,D.sB,0,o*0.5+0.035,0.015,zf+0.022,M.housing));
  stUp.add(B(o*0.5,D.sT,0,o*0.5+0.032,0.013,zf+0.022,M.housing));
  stUp.add(C(0,(D.sB+D.sT)/2,0,'y',0.026,(D.sT-D.sB)+0.02,M.steel,14));
  // Rad + Achse + Doppelscheibe — ungefedert
  const spin=new THREE.Group();spin.position.set(o,D.sA,0);stLow.add(spin);
  spin.add(motoWheel(P2.radRv,0.10,cult.cWheel));
  for(const s of[-1,1]){const d2=TAG('discF',new THREE.Mesh(new THREE.TorusGeometry(P2.radRv*0.52,0.0055,8,36),M.rimD));d2.position.z=s*0.064;spin.add(d2);}
  stLow.add(C(o,D.sA,0,'z',0.014,0.26,M.rimD,10));
  // ── Front-Sättel: radial am Tauchrohr VERSCHRAUBT, umgreifen die Scheibe.
  //    Vorher: Klötze 14 mm NEBEN der Scheibenebene, ohne Halter — „schwebend".
  for(const s of[-1,1]){
    const rD=P2.radRv*0.52,aC=-0.62;                            // Sattel hinten-unten am Tauchrohr
    const cx=o+Math.sin(aC)*rD*0.0-0.055,cy=D.sA-rD*0.72;
    for(const q of[-1,1])stLow.add(TAG('calF',B(cx,cy,s*0.064+q*0.0115,0.026,0.040,0.006,M.cal,0.35)));
    stLow.add(TAG('calF',B(cx-0.020,cy-0.026,s*0.064,0.020,0.007,0.0175,M.cal,0.35)));   // Brücke UNTER dem Scheibenrand
    stLow.add(limb([o,cy+0.052,s*zf],[cx+0.010,cy+0.026,s*0.078],0.0075,M.alu));         // Halter-Lug oben
    stLow.add(limb([o,cy-0.010,s*zf],[cx+0.006,cy-0.022,s*0.078],0.0075,M.alu));         // Halter-Lug unten
    stLow.add(dot([cx+0.010,cy+0.026,s*0.078],M.housing,0.008));
    stLow.add(dot([cx+0.006,cy-0.022,s*0.078],M.housing,0.008));}
  // Schutzblech — Haut-Teil, lenkt UND federt mit dem Rad (an den Tauchrohren)
  const advF=(P2.verk==='adv');
  const fr=P2.radRv+(advF?0.15:0.055),fhw=P2.radRv*(advF?0.5:0.62),fw=advF?0.11:0.135;
  const fend=Bsub(o,D.sA,0,fhw,0.015,fw/2,bodyMat,26,1);
  bend(fend,'x','y',tt=>Math.sqrt(Math.max(0,fr*fr-Math.pow(tt*fhw,2))));
  stLow.add(fend);frontBody.push(fend);
  // Streben: das Blech ist am Tauchrohr VERSCHRAUBT — nichts fliegt
  const yCl=yMid-0.055;
  for(const s of[-1,1]){
    stLow.add(C(o,yCl,s*zf,'y',0.0275,0.020,M.housing,14));                    // Klemmschelle am Tauchrohr
    for(const dxF of[-0.052,0.052]){
      const yF=D.sA+Math.sqrt(Math.max(0.001,fr*fr-dxF*dxF))-0.014;
      stLow.add(limb([o,yCl,s*zf],[o+dxF,yF,s*fw*0.42],0.006,M.steel));
      stLow.add(dot([o+dxF,yF-0.003,s*fw*0.42],M.housing,0.0075));}}           // Bolzen
  stLow.add(B(o-0.004,yMid-0.034,0,0.016,0.009,zf*0.95,M.alu));                // Faustschelle über dem Blech
  // Lenker: Stummel an den Standrohren ODER Rohrlenker mit Risern — gefedert
  const l=g2l([D.gx,D.gy]);
  const mnt=[o*0.65,D.sT+0.012];
  if(D.clip){
    for(const s of[-1,1]){
      stUp.add(C(o,D.sT+0.02,s*zf,'y',0.020,0.05,M.housing,12));
      stUp.add(limb([o,D.sT+0.03,s*zf],[l[0]-0.02,l[1],s*(D.barHalf-0.09)],0.0125,M.housing));}
  }else{
    for(const s of[-1,1])stUp.add(limb([mnt[0],mnt[1],s*0.045],[l[0],l[1]+0.005,s*0.055],0.013,M.steel));
    for(const s of[-1,1])stUp.add(limb([l[0],l[1]+0.005,s*0.05],[l[0]-0.025,l[1]+0.012,s*(D.barHalf-0.09)],0.0125,M.steel));
  }
  for(const s of[-1,1])stUp.add(limb([l[0]-0.025,l[1]+0.012,s*(D.barHalf-0.10)],[l[0]-0.045,l[1]+0.015,s*D.barHalf],0.0165,M.seat));
  // Cockpit
  const ck=box(0.035,0.05,0.10,M.housing);ck.position.set(l[0]+0.055,l[1]+0.02,0);ck.rotation.z=-D.eps*0.6;stUp.add(ck);
  // Spiegel (nicht bei Vollverkleidung)
  if(P2.verk!=='voll')for(const s of[-1,1]){
    stUp.add(limb([l[0]-0.01,l[1]+0.01,s*(D.barHalf-0.05)],[l[0]+0.02,l[1]+0.15,s*(D.barHalf+0.045)],0.008,M.housing));
    const mc=box(0.014,0.052,0.082,M.housing);mc.position.set(l[0]+0.02,l[1]+0.165,s*(D.barHalf+0.045));stUp.add(mc);}
  // Handprotektoren (Adventure)
  if(advF)for(const s of[-1,1]){const hp=box(0.02,0.06,0.05,bodyMat);hp.position.set(l[0]-0.055,l[1]+0.02,s*(D.barHalf-0.01));stUp.add(hp);frontBody.push(hp);}
  // Gelenkter Scheinwerfer — klemmt an den STANDROHREN (gefedert)
  const steered=(cult.cLight==='rund'||cult.cLight==='rund-gross')&&P2.verk!=='voll'&&P2.verk!=='adv';
  if(steered){
    const R0=cult.cLight==='rund-gross'?0.125:0.10;
    const lp=g2l([D.skB[0]+0.13,D.ySKb+0.035]);
    const bmat=(cult.cPipe==='chrom'||cult.cPipe==='fett')?M.rimM:M.housing;
    const bk=cyl(R0,R0*0.9,0.115,bmat,22);bk.rotation.z=RXL;bk.position.set(lp[0],lp[1],0);stUp.add(bk);
    const ln=cyl(R0*0.88,R0*0.88,0.014,M.lensW,22);ln.rotation.z=RXL;ln.position.set(lp[0]+0.062*D.cE,lp[1]-0.062*D.sE,0);stUp.add(ln);
    for(const s of[-1,1])stUp.add(limb([o,D.sB-0.02,s*zf],[lp[0]+0.01,lp[1],s*(R0+0.01)],0.007,M.steel));
  }
  return{grp,steer:st,stUp,stLow,spin};
}

function buildRear(D,P2,cult,LN){
  LN=LN||deriveLanes(P2,cult);
  const grp=new THREE.Group();
  const ax=[D.rAx,P2.radRh],piv=[D.xPiv,D.yPiv];
  const angS=Math.atan2(ax[1]-piv[1],ax[0]-piv[0]);
  const Ls=Math.hypot(ax[0]-piv[0],ax[1]-piv[1]);
  // ── SCHWINGE als eigenes Gelenk-Glied: Ursprung im Lager, dreht bei Federung.
  //   Alles was dem RAD folgt (Arm, Kette, Blech, Streben, Heck-Sattel) wohnt
  //   hier PIVOT-LOKAL. Das Rad selbst bleibt weltfest am Boden (spin in grp).
  const swing=new THREE.Group();swing.position.set(piv[0],piv[1],0);grp.add(swing);
  const AX=[ax[0]-piv[0],ax[1]-piv[1]];                        // Achse pivot-lokal
  const mid=[AX[0]/2,AX[1]/2];
  if(cult.einarm){
    swing.add(B(mid[0],mid[1],LN.zEin,Ls/2+0.04,0.048,0.030,M.alu,angS));      // Körper AUSSEN an der Kette
    swing.add(C(AX[0],AX[1],LN.zEin+0.045,'z',0.055,0.085,M.alu,18));          // Nabenträger
  }else for(const s of[-1,1])swing.add(TAG('swing',B(mid[0],mid[1],s*LN.zArm,Ls/2+0.03,0.032,0.019,M.alu,angS)));
  if(cult.einarm)swing.children.forEach(o=>{if(!o.userData.tag)o.userData.tag='swing';});
  swing.add(C(0,0,0,'z',0.024,0.16,M.steel,14));                               // Schwingenachse (schlank: Untertrum-Luft)
  const spin=new THREE.Group();spin.position.set(D.rAx,P2.radRh,0);grp.add(spin);
  spin.add(motoWheel(P2.radRh,0.155,cult.cWheel));
  const zDisc=cult.einarm?-0.072:LN.zArm-0.023;
  const d2=TAG('discR',new THREE.Mesh(new THREE.TorusGeometry(P2.radRh*0.40,0.0055,8,32),M.rimD));d2.position.z=zDisc;spin.add(d2);
  const spr=cyl(0.105,0.105,0.013,M.rimD,26);spr.rotation.x=Math.PI/2;spr.position.z=LN.zc;spin.add(spr);
  // ── Heck-Bremssattel: SITZT an der Schwinge (Drehmomentstütze), umgreift die Scheibe.
  //   Vorher: frei schwebender Klotz 3 mm neben der Scheibe.
  {const rD=P2.radRh*0.40,aC=Math.atan2(0.06,0.10);            // Sattel oben-hinten auf der Scheibe
   const cx=AX[0]+0.10,cy=AX[1]+0.055;
   for(const s of[-1,1])swing.add(TAG('calR',B(cx,cy,zDisc+s*0.0115,0.030,0.042,0.006,M.cal,aC)));
   swing.add(TAG('calR',B(cx,cy+0.040,zDisc,0.028,0.007,0.0175,M.cal,aC)));    // Brücke ÜBER dem Scheibenrand
   swing.add(limb([AX[0]+0.035,AX[1]+0.018,zDisc-0.010],[cx-0.012,cy-0.020,zDisc-0.010],0.0075,M.alu)); // Stütze
   swing.add(dot([cx-0.012,cy-0.020,zDisc-0.010],M.housing,0.009));}
  // Kette (links): Ritzel → Kettenrad, Ober- und Untertrum — Bahn aus LN.zc
  const fsL=[0.035,0.004];
  const rs2=cyl(0.045,0.045,0.014,M.rimD,16);rs2.rotation.x=Math.PI/2;rs2.position.set(fsL[0],fsL[1],LN.zc);swing.add(rs2);
  swing.add(TAG('chain',limb([fsL[0],fsL[1]+0.042,LN.zc],[AX[0],AX[1]+0.100,LN.zc],0.008,M.trim)));
  swing.add(TAG('chain',limb([fsL[0],fsL[1]-0.042,LN.zc],[AX[0],AX[1]-0.100,LN.zc],0.008,M.trim)));
  // ── Heck-Schutzblech an der SCHWINGE (Softail-Prinzip: Blech folgt dem Rad).
  //   Breite = Gesetz LN.rfw (deckt den Pneu) · Hugger sitzt vorn-lastig,
  //   damit das gefederte Heck (Kennzeichen!) im Federweg nie einschlägt.
  const deep=(P2.verk==='cruiser');
  const rr=P2.radRh+(deep?0.032:0.028),rhw=P2.radRh*(deep?0.92:0.48),rfw=LN.rfw+(deep?0.006:0);
  const fcx=deep?0:0.14*P2.radRh;                              // Hugger: Bogen nach VORN verschoben
  const rf=TAG('fenderR',Bsub(AX[0]+fcx,AX[1],0,rhw,0.012,rfw,bodyMat,26,1));
  bend(rf,'x','y',tt=>Math.sqrt(Math.max(0,rr*rr-Math.pow(tt*rhw+fcx,2))));
  swing.add(rf);frontBody.push(rf);                            // Haut-Ebene steuert Sichtbarkeit mit
  const aP=(u,zS)=>[AX[0]+fcx+rhw*u,AX[1]+Math.sqrt(Math.max(0,rr*rr-Math.pow(rhw*u+fcx,2)))-0.010,zS];
  if(deep){                                                    // Fender-Streben: Flachstahl-Bogen, beidseitig verschraubt
    // GESETZ Einarm: nur links (rechts existiert kein Arm) UND konstante Bahn
    // zSt aussen am Ketten-Band — Mantel exakt clr frei, legal per Konstruktion.
    const zStD=-(Math.abs(LN.zc)+0.008+0.0075+LN.clr);
    for(const s of(cult.einarm?[-1]:[-1,1])){const zS=cult.einarm?zStD:s*(rfw+0.012);
      const a1=aP(0.62,zS),a2=aP(-0.55,zS),a3=aP(-0.90,zS);
      swing.add(TAG('fstay',limb([AX[0]+0.03,AX[1]+0.012,cult.einarm?(LN.zEin+0.02):s*(LN.zArm-0.006)],a1,0.0075,M.rimM)));
      swing.add(TAG('fstay',limb(a1,a2,0.0075,M.rimM)));swing.add(TAG('fstay',limb(a2,a3,0.0075,M.rimM)));
      swing.add(dot(a1,M.housing,0.009));swing.add(dot(a2,M.housing,0.009));}
    // ── Cruiser trägt Licht + Kennzeichen AM BLECH (ungefedert, wie im Original-
    //   bau) — damit gibt es kategorisch keinen Feder-Einschlag Blech↔Kennzeichen.
    const tp=aP(-0.97,0);
    swing.add(TAG('tailF',B(tp[0]-0.012,tp[1]+0.006,0,0.012,0.020,0.050,M.lensR,0.5)));
    swing.add(TAG('plateF',limb([tp[0]+0.008,tp[1]-0.006,0],[tp[0]-0.028,tp[1]-0.062,0],0.007,M.housing)));
    swing.add(TAG('plateF',B(tp[0]-0.036,tp[1]-0.098,0,0.004,0.046,0.060,M.alu,0.22)));
    for(const s of[-1,1])swing.add(TAG('tailF',B(aP(-0.80,s*(rfw+0.020))[0],aP(-0.80,0)[1]-0.005,s*(rfw+0.020),0.008,0.010,0.014,M.lensA)));
  }else{                                                       // Hugger: Knick-Halter zur Schwinge (Einarm: nur links)
    // GESETZ Einarm: Band-Durchquerung nur über den ÜBER-KETTE-KNOTEN K —
    // Segment 1 (Fuss→K) bleibt mit Mantelfläche clr ausserhalb des Ketten-Bands,
    // Segment 2 (K→Boss) quert das Band ausschliesslich oberhalb des Obertrums.
    // (Krone-Knoten-Prinzip; Kette und Halter sind swing-Kinder → statisch beweisbar.)
    const chY=(x)=>{const t=Math.min(1,Math.max(0,(x-0.035)/(AX[0]-0.035)));return 0.046+t*(AX[1]+0.100-0.046);};
    const zK=-(Math.abs(LN.zc)+0.008+0.0062+LN.clr);
    for(const s of(cult.einarm?[-1]:[-1,1])){const zS=s*(rfw+0.008);
      for(const u of[0.55,-0.35]){
        const fp=aP(u,zS);const fx2=fp[0],fy2=fp[1]-0.002;
        const tS=(u>0?0.66:0.90);
        const bx2=AX[0]*tS,by2=AX[1]*tS+0.030;
        const zB=cult.einarm?(LN.zEin+0.02):s*(LN.zArm-0.004);
        if(cult.einarm){
          const yK=Math.max((by2+fy2)/2,chY(fx2)+0.008+0.0062+LN.clr+0.002);
          swing.add(TAG('fstay',limb([bx2,by2,zB],[fx2,yK,zK],0.0062,M.trim)));
          swing.add(TAG('fstay',limb([fx2,yK,zK],[fx2,fy2,zS],0.0062,M.trim)));
        }else{
          swing.add(TAG('fstay',limb([bx2,by2,zB],[fx2,(by2+fy2)/2,zS],0.0062,M.trim)));
          swing.add(TAG('fstay',limb([fx2,(by2+fy2)/2,zS],[fx2,fy2,zS],0.0062,M.trim)));
        }
        swing.add(dot([fx2,fy2,zS],M.housing,0.008));}}}
  return{grp,spin,swing,angS};
}

// ════════════════════════════════════════════════════════════════════
// 4a · BAUKÖRPER — die Organe: echter Rahmen (Kultur!), Motor, Auspuff,
//      Kühler, Federung, Rasten. Am Motorrad IST das Package die Ansicht.
// ════════════════════════════════════════════════════════════════════
const FCACHE={};
function frameMat(col){if(!FCACHE[col])FCACHE[col]=new THREE.MeshStandardMaterial({color:col,roughness:0.42,metalness:0.6,envMapIntensity:1.15});return FCACHE[col];}
function buildPackage(D,P2,cult,LN){
  LN=LN||deriveLanes(P2,cult);
  const g=new THREE.Group();
  const fm=frameMat(cult.frameCol||0x3d4a57);
  const tube=(a,b,r)=>g.add(TAG('ftube',limb(a,b,r||0.015,fm)));
  const bf=P2.bodenfrei;
  // Knoten
  const N1=[D.skT[0],D.skT[1]],N2=[D.skB[0],D.skB[1]];
  const N3=[(D.skB[0]+D.xPiv)/2+0.05,D.sitz-0.005],N4=[D.xPiv+0.02,D.yPiv+0.15],N5=[D.xPiv,D.yPiv+0.02];
  const dnF=[D.skB[0]-0.03,bf+0.06],uE1=[D.mx+0.16,bf+0.03],uE2=[D.xPiv-0.03,bf+0.035];
  const sN=[D.xSitzR-0.02,D.sitz-0.045],tN=[D.xTail+0.06,D.yTail-0.035];
  g.add(limb([N2[0],N2[1],0],[N1[0],N1[1],0],0.030,fm));                        // Steuerkopf-Hülse
  if(cult.cFrame==='trellis'){                                                  // Gitterrohr (sichtbare Marken-DNA)
    const zs=0.062;
    for(const s of[-1,1]){const z=s*zs;
      tube([N1[0],N1[1],z],[N3[0],N3[1],z],0.014);tube([N2[0],N2[1],z],[N3[0],N3[1],z],0.014);
      tube([N3[0],N3[1],z],[N4[0],N4[1],z],0.014);
      tube([N1[0],N1[1],z],[(N2[0]+N3[0])/2,(N2[1]+N3[1])/2,z],0.011);
      tube([N2[0],N2[1],z],[(N1[0]+N3[0])/2,(N1[1]+N3[1])/2,z],0.011);
      tube([N3[0],N3[1],z],[N5[0],N5[1],z],0.013);tube([N4[0],N4[1],z],[N5[0],N5[1],z],0.013);}
    tube([N3[0],N3[1],-zs],[N3[0],N3[1],zs],0.012);tube([N4[0],N4[1],-zs],[N4[0],N4[1],zs],0.012);
  }else if(cult.cFrame==='beam'){                                               // Alu-Brückenrahmen
    for(const s of[-1,1]){
      const a=[D.skB[0]-0.005,(D.skB[1]+D.skT[1])/2],b=[D.xPiv+0.02,D.yPiv+0.13];
      const aB=Math.atan2(b[1]-a[1],b[0]-a[0]);
      g.add(TAG('ftube',B((a[0]+b[0])/2,(a[1]+b[1])/2,s*0.086,Math.hypot(b[0]-a[0],b[1]-a[1])/2+0.035,0.056,0.015,M.alu,aB)));
      g.add(TAG('ftube',B(D.xPiv+0.01,D.yPiv+0.07,s*0.083,0.045,0.085,0.014,M.alu)));}
  }else{                                                                        // Stahl-Doppelschleife (Cradle)
    const zs=0.056;
    for(const s of[-1,1]){const z=s*zs;
      tube([N2[0],N2[1],z],[dnF[0],dnF[1],z],0.013);tube([dnF[0],dnF[1],z],[uE1[0],uE1[1],z],0.013);
      tube([uE1[0],uE1[1],z],[uE2[0],uE2[1],z],0.013);tube([uE2[0],uE2[1],z],[N5[0],N5[1],z],0.013);
      tube([N1[0],N1[1],z],[N3[0],N3[1],z],0.013);tube([N3[0],N3[1],z],[N4[0],N4[1],z],0.013);}
    tube([dnF[0],dnF[1],-zs],[dnF[0],dnF[1],zs],0.011);
  }
  // Heckrahmen: die SITZSCHIENE läuft hoch (sN→Heckspitze), die Diagonale
  // stützt von N4 zur Spitze — beide bleiben über dem Feder-SCHWEIF des
  // ungefederten Blechs (Budget: Heckfederweg 60 mm + Rohr + Luft).
  // Cruiser (deep): Schienen enden VOR dem Blech — das Blech IST das Heck.
  for(const s of[-1,1]){const z=s*LN.rail;
    if(P2.verk==='cruiser'){
      const xE=D.rAx+0.92*P2.radRh+0.055;                        // Schienen enden VOR der deep-Blech-Kante (Gesetz, kein Literal)
      tube([sN[0],sN[1],z],[xE,D.sitz,z],0.011);
      tube([N4[0],N4[1],z],[xE+0.020,D.sitz-0.055,z],0.010);
      tube([sN[0],sN[1],z],[N4[0],N4[1],z],0.010);
    }else{
      // Krone-Knoten: Feder-Budget über dem Hugger als GESETZ — Krone (2·radRh
      // + Bogen 28 + Schale 12) + Heckfederweg 60 + Rohr 11 + Luft 6. Liegt die
      // gerade Strebe ohnehin höher, degeneriert der Knick zur Geraden.
      const xK=D.rAx+0.62*P2.radRh+0.015, yG=2*P2.radRh+0.117;   // Knoten an der Blech-VORDERKANTE (fcx+rhw): dort trifft die Strebe von unten ein
      const tS=[D.xTail+0.05,D.yTail-0.012], tD=[D.xTail+0.10,D.yTail-0.016];
      const atK=(a,b)=>a[1]+(b[1]-a[1])*(xK-a[0])/(b[0]-a[0]);
      const yK1=Math.max(yG,atK(sN,tS)), yK2=Math.max(yG,atK(N4,tD));
      tube([sN[0],sN[1],z],[xK,yK1,z],0.011);tube([xK,yK1,z],[tS[0],tS[1],z],0.011);
      tube([N4[0],N4[1],z],[xK,yK2,z],0.010);tube([xK,yK2,z],[tD[0],tD[1],z],0.010);
      tube([sN[0],sN[1],z],[N4[0],N4[1],z],0.010);}}
  // ── MOTOR-ANATOMIE: Wellen zuerst — Kurbel → Getriebe → Ritzel (Kette).
  //    Das Gehäuse folgt den Wellen, nicht umgekehrt. Kein Klotz:
  //    Kurbel-Wölbung rund, Getriebeblock reicht BIS zum Ritzel (vorher
  //    endete das Gehäuse 19 mm davor — die Kette trieb Luft an).
  const my=bf+0.11;
  const crk=[D.mx+0.01,my];                                    // Kurbelwellen-Achse
  const spk=[D.xPiv+0.035,D.yPiv+0.004];                       // Ritzel = Getriebe-Ausgang (identisch mit Kette in buildRear)
  const gAng=Math.atan2(spk[1]-crk[1],spk[0]-crk[0]);
  const gLen=Math.hypot(spk[0]-crk[0],spk[1]-crk[1]);
  const gbm=[(crk[0]+spk[0])/2,(crk[1]+spk[1])/2];
  g.add(C(crk[0],crk[1],0,'z',0.094,0.235,M.motor,26));                        // Kurbel-Wölbung
  g.add(B(crk[0]+0.01,crk[1]+0.045,0,0.125,0.062,0.115,M.motor));              // Oberkasten
  g.add(B(gbm[0],gbm[1]+0.012,0,gLen/2+0.045,0.058,0.088,M.motor,gAng));       // Getriebeblock → Ritzel
  g.add(C(spk[0],spk[1],0,'z',0.036,2*(Math.abs(LN.zc)-0.007),M.alu,16));      // Ausgangswellen-Boss BIS zum Ritzel (LN.zc)
  g.add(B(spk[0]+0.01,spk[1]+0.040,LN.zc-0.014,0.052,0.030,0.004,M.trim));     // Ritzelabdeckung AUSSEN auf der Kettenbahn
  if(P2.motor!=='boxer'){                                                      // Kupplungsdeckel (re) + Limadeckel (li)
    const cc=[(crk[0]+gbm[0])/2-0.02,(crk[1]+gbm[1])/2+0.012];
    g.add(C(cc[0],cc[1],0.118,'z',0.085,0.030,M.alu,22));
    g.add(C(cc[0],cc[1],0.139,'z',0.056,0.014,M.alu,18));
    for(let i=0;i<6;i++){const a2=i/6*Math.PI*2;
      g.add(B(cc[0]+Math.cos(a2)*0.05,cc[1]+Math.sin(a2)*0.05,0.136,0.026,0.0045,0.006,M.alu,a2));}
    g.add(C(crk[0]+0.015,crk[1],-0.122,'z',0.068,0.026,M.alu,20));
    g.add(C(crk[0]+0.015,crk[1],-0.139,'z',0.028,0.010,M.alu,12));}
  g.add(B(crk[0]-0.01,bf+0.048,0,0.145,0.048,0.088,M.trim));                   // Ölwanne (tiefgezogen)
  for(const s of[-1,1])g.add(B(crk[0]-0.01,bf+0.028,s*0.060,0.128,0.026,0.028,M.trim));
  g.add(C(crk[0]+0.128,bf+0.105,0.030,'x',0.031,0.055,M.alu,14));              // Ölfilter
  g.add(C(gbm[0]+0.02,gbm[1]+0.078,0.052,'x',0.026,0.09,M.motor,12));          // Anlasser
  // Motoraufhängung: Gehäuse ist mit dem Rahmen VERSCHRAUBT (vorher schwebte es frei)
  const mtF=(cult.cFrame==='cradle')?uE1:[(N2[0]+N3[0])/2,(N2[1]+N3[1])/2-0.06];
  g.add(limb([crk[0]+0.055,crk[1]+0.085,0],[mtF[0],mtF[1],0],0.013,fm));
  g.add(C(mtF[0],mtF[1],0,'z',0.011,0.125,M.steel,10));
  g.add(limb([gbm[0]+0.01,gbm[1]+0.055,0],[D.xPiv-0.012,D.yPiv+0.055,0],0.013,fm));
  g.add(C(D.xPiv-0.012,D.yPiv+0.055,0,'z',0.011,0.125,M.steel,10));
  // ── Auspuff: Krümmer-Primaries starten an ECHTEN Auslasskanälen und
  //    sammeln sich am Kollektor hs — ab dort läuft die Kultur-Signatur unverändert.
  const hs=(P2.motor==='boxer')?[D.mx+0.17,my-0.02]:[D.mx+0.15,my+0.10];
  const prim=(pp,f)=>{
    if(f[0]>=0){                                               // vorwärts austretend → Bogen abwärts zum Sammler
      const e1=[pp[0]+f[0]*0.055,pp[1]+f[1]*0.055,pp[2]];
      const e2=[hs[0]+0.035,(e1[1]+hs[1])/2,pp[2]*0.5];
      g.add(limb(pp,e1,0.0145,M.steel));g.add(limb(e1,e2,0.0145,M.steel));
      g.add(limb(e2,[hs[0],hs[1],pp[2]*0.2],0.0145,M.steel));
    }else{                                                     // rückwärts (V2 hinten) → wickelt rechts herum nach vorn
      const e1=[pp[0]-0.055,pp[1]-0.045,pp[2]];
      const e2=[pp[0]-0.02,pp[1]-0.14,0.10+pp[2]*0.35];
      const e3=[hs[0]-0.02,hs[1]+0.02,0.092];
      g.add(limb(pp,e1,0.0145,M.steel));g.add(limb(e1,e2,0.0145,M.steel));
      g.add(limb(e2,e3,0.0145,M.steel));g.add(limb(e3,[hs[0],hs[1],0.03],0.0145,M.steel));
    }};
  function zylBank(bx,by,rz,hw,hh,hd,nP,side){                 // Block · Rippen (nur luftgekühlt) · Kopf · Ventildeckel · Kanäle
    const dir=[-Math.sin(rz),Math.cos(rz)],fx=Math.cos(rz)*side,fy=Math.sin(rz)*side;
    g.add(B(bx+dir[0]*hh,by+dir[1]*hh,0,hw,hh,hd,M.motor,rz));
    if(!P2.kuehl)for(let i=0;i<5;i++){const off=hh*0.25+i*hh*0.30;
      g.add(B(bx+dir[0]*off,by+dir[1]*off,0,hw+0.010,0.0035,hd+0.010,M.alu,rz));}
    const hx=bx+dir[0]*(2*hh+0.020),hy=by+dir[1]*(2*hh+0.020);
    g.add(B(hx,hy,0,hw*0.97,0.027,hd*0.96,M.alu,rz));
    const vx=bx+dir[0]*(2*hh+0.062),vy=by+dir[1]*(2*hh+0.062);
    g.add(B(vx,vy,0,hw*0.80,0.021,hd*0.78,M.trim,rz));
    for(const sc of[-1,1])g.add(C(vx,vy,sc*hd*0.66,'z',0.0155,0.018,M.alu,10));
    for(let i=0;i<nP;i++){const z=nP===1?0:(-1+2*i/(nP-1))*hd*0.58;
      const px=hx+fx*hw*0.97,py=hy+fy*hw*0.97;
      g.add(C(px+fx*0.006,py+fy*0.006,z,'x',0.0165,0.024,M.steel,10));         // Kanal-Flansch
      prim([px+fx*0.02,py+fy*0.02,z],[fx,fy]);}
    return{hx,hy};}
  if(P2.motor==='v2'){
    zylBank(crk[0]+0.070,crk[1]+0.052,-0.70,0.058,0.098,0.080,2,1);            // vorderer Zylinder lehnt NACH VORN
    zylBank(crk[0]-0.052,crk[1]+0.056, 0.38,0.058,0.098,0.080,2,-1);           // hinterer: Auslass nach hinten
  }else if(P2.motor==='boxer'){
    for(const s of[-1,1]){
      g.add(C(crk[0]+0.02,my+0.05,s*0.195,'z',0.058,0.16,M.motor,16));
      for(let i=0;i<5;i++)g.add(C(crk[0]+0.02,my+0.05,s*(0.135+i*0.030),'z',0.069,0.006,M.alu,16)); // Rippen = Boxer-Signatur
      g.add(C(crk[0]+0.02,my+0.05,s*0.292,'z',0.070,0.042,M.alu,16));          // Ventildeckel
      g.add(limb([crk[0]+0.075,my+0.03,s*0.245],[crk[0]+0.19,my-0.05,s*0.13],0.0145,M.steel));
      g.add(limb([crk[0]+0.19,my-0.05,s*0.13],[hs[0],hs[1],s*0.05],0.0145,M.steel));}
  }else if(P2.motor==='twin'){
    const hb=zylBank(crk[0]+0.028,crk[1]+0.058,-0.20,0.072,0.088,0.098,2,1);
    for(const sc of[-1,1])g.add(limb([hb.hx-0.058,hb.hy+0.02,sc*0.042],[(D.xTankF+D.xTankR)/2-0.05,D.sitz-0.015,sc*0.036],0.015,M.trim));
  }else{
    const hb=zylBank(crk[0]+0.030,crk[1]+0.058,-0.26,0.098,0.090,0.138,4,1);   // Reihe lehnt nach vorn (vorher rückwärts)
    for(const sc of[-1,1])g.add(limb([hb.hx-0.068,hb.hy+0.015,sc*0.048],[(D.xTankF+D.xTankR)/2-0.05,D.sitz-0.015,sc*0.040],0.016,M.trim));} // Drosselklappen → Airbox
  // Kühler + Schläuche (Vorlauf Kopf→Kühler · Rücklauf→Wasserpumpe)
  if(P2.kuehl){g.add(B(D.skB[0]-0.02,bf+0.30,0,0.016,0.095,0.135,M.grille,-0.14));
    for(const s of[-1,1])g.add(B(D.skB[0]-0.01,bf+0.30,s*0.145,0.014,0.09,0.012,M.housing,-0.14));
    g.add(limb([crk[0]+0.10,crk[1]+0.155,0.055],[D.skB[0]-0.035,bf+0.365,0.045],0.011,M.trim));
    g.add(limb([D.skB[0]-0.022,bf+0.225,-0.05],[crk[0]+0.085,crk[1]-0.01,-0.078],0.011,M.trim));
    g.add(C(crk[0]+0.085,crk[1]-0.01,-0.108,'z',0.030,0.02,M.alu,12));}
  // ── Auspuff: jede Route liest ihre Quer-Bahn aus LN — nie mehr durch
  //    Kette (LN.zc), Schwingen-Wange (LN.zArm), Pneu (LN.tHalf), Rahmenrohr
  //    (LN.zPipe/zClimb) oder Federholm (LN.zShock → Topf-Bahnen zMufT/zMufA).
  const pr=0.024;
  const twin=(P2.verk==='cruiser'||P2.verk==='cafe')&&!cult.einarm;  // Stereo-Holme? — GESETZ: Einarm fährt IMMER Zentralfederbein (links ist die z-Achse restlos belegt: Reifen→Kette→nichts; real: MV/Ducati-Einarm = Monoshock). Topf-Bahn zMuf folgt via zMufA automatisch.
  const zMuf=twin?LN.zMufT:LN.zMufA;
  const pipe=(a,b,r,m)=>g.add(TAG('pipe',limb(a,b,r,m||M.steel)));
  const route=(P2.verk==='cruiser'&&cult.cPipe==='unterheck')?'tief':cult.cPipe;
  if(route==='unterheck'){
    pipe([hs[0],hs[1],0.05],[D.mx+0.20,bf+0.05,0.075],pr);
    pipe([D.mx+0.20,bf+0.05,0.075],[D.xPiv+0.02,bf+0.06,LN.zClimb],pr);
    pipe([D.xPiv+0.02,bf+0.06,LN.zClimb],[D.xPiv-0.02,D.sitz-0.16,LN.zClimb],pr);   // Steigrohr AUSSEN am Rahmenprofil
    pipe([D.xPiv-0.02,D.sitz-0.16,LN.zClimb],[D.xSitzR-0.09,D.sitz-0.10,0.060],pr);   // Quer-Sprung 70 mm HINTER der Brace
    pipe([D.xSitzR-0.09,D.sitz-0.10,0.060],[D.xSitzR+0.02,D.sitz-0.055,0.045],pr);     // einwärts ZWISCHEN die Sitzschienen
    for(const s of[-1,1]){pipe([D.xSitzR+0.02,D.sitz-0.055,s*0.040],[D.xTail+0.10,D.sitz+0.030,s*0.040],0.030);
      g.add(TAG('pipe',C(D.xTail+0.09,D.sitz+0.030,s*0.040,'x',0.033,0.03,M.housing,14)));}
  }else if(route==='hoch'){
    const zH=twin?-LN.zMufT:-0.150;                                             // Topf AUSSEN am Stereo-Holm (R nineT-Prinzip)
    const zS=twin?zH-0.056:-0.196;                                              // Hitzeschild aussen auf dem Topf
    pipe([hs[0],hs[1],-0.02],[D.mx+0.16,my+0.02,zH+0.020],pr);
    pipe([D.mx+0.16,my+0.02,zH+0.015],[D.xPiv-0.02,D.sitz-0.06,zH],pr);
    pipe([D.xPiv-0.02,D.sitz-0.06,zH],[D.xTail+0.16,D.sitz+0.02,zH],0.036);
    g.add(TAG('pipe',B((D.xPiv+D.xTail)/2,D.sitz-0.02,zS,0.16,0.012,0.018,M.rimM)));       // Hitzeschild
  }else if(route==='fett'){
    pipe([hs[0],hs[1],0.05],[D.mx+0.22,bf+0.060,LN.zPipe],0.026,M.rimM);
    pipe([D.mx+0.22,bf+0.060,LN.zPipe],[D.mx+0.30,bf+0.060,zMuf],0.026,M.rimM);            // Ausleger auf die Topf-Bahn
    for(const dy of[0,0.048]){                                                             // Doppel-Barrel UNTER der Rasten-Linie
      pipe([D.mx+0.30,bf+0.060+dy,zMuf],[D.xTail+0.10,bf+0.085+dy,zMuf],0.040,M.rimM);
      g.add(TAG('pipe',C(D.xTail+0.09,bf+0.085+dy,zMuf,'x',0.043,0.03,M.housing,16)));}
  }else{                                                                        // tief / chrom
    const mm=(route==='chrom')?M.rimM:M.steel;
    pipe([hs[0],hs[1],0.05],[D.mx+0.21,bf+0.055,LN.zPipe],pr,mm);
    pipe([D.mx+0.21,bf+0.055,LN.zPipe],[D.xPiv+0.06,bf+0.06,LN.zPipe],pr,mm);
    pipe([D.xPiv+0.06,bf+0.06,LN.zPipe],[D.xPiv+0.14,bf+0.075,zMuf],pr,mm);                // Ausleger auf die Topf-Bahn
    pipe([D.xPiv+0.14,bf+0.075,zMuf],[D.xTail+0.18,D.sitz-0.24,zMuf],0.041,mm);
    g.add(TAG('pipe',C(D.xTail+0.17,D.sitz-0.245,zMuf,'x',0.044,0.028,M.housing,16)));
  }
  // ── Federung hinten: Stereo-Holme ODER Zentralfederbein — als DYNAMISCHE
  //    Zweipunkt-Glieder: oben gefederte Masse, unten SCHWINGE (pivot-lokal).
  //    federung() spannt sie jeden Frame neu — der Holm arbeitet, statt zu reissen.
  DYN.shocks.length=0;
  const mkShock=(up,lowL,rB,mB)=>{
    const shaft=cyl(0.010,0.010,1,M.rimM,10);shaft.userData.tag='shock';g.add(shaft);
    const body=cyl(rB,rB,1,mB||M.cal,12);body.userData.tag='shock';g.add(body);
    DYN.shocks.push({shaft,body,up,lowL});};
  if(twin){for(const s of[-1,1])
    mkShock([D.xSitzR-0.03,D.sitz-0.02,s*LN.zShock],[D.rAx-D.xPiv+0.06,P2.radRh-D.yPiv+0.030,s*LN.zShock],0.020);}
  else mkShock([D.hipX+0.04,D.sitz-0.06,0],[0.05,0.02,0],0.026);
  // Batterie/Airbox
  g.add(B(D.hipX+0.09,D.sitz-0.115,0,0.09,0.055,0.085,M.batt));
  g.add(B((D.xTankF+D.xTankR)/2,D.sitz+0.01,0,0.13,0.045,0.095,M.trim));
  // Rasten + Ausleger + Hebel
  for(const s of[-1,1]){
    g.add(C(P2.rastenX,P2.rastenH,s*0.185,'z',0.0125,0.085,M.housing,10));
    g.add(limb([D.xPiv+0.01,D.yPiv+0.05,s*0.055],[P2.rastenX,P2.rastenH,s*0.15],0.009,M.steel));
    g.add(limb([P2.rastenX,P2.rastenH,s*0.16],[P2.rastenX+0.09,P2.rastenH+0.005,s*0.16],0.006,M.rimD));}
  // Seitenständer (eingeklappt)
  g.add(limb([D.xPiv-0.02,D.yPiv-0.03,-0.06],[D.xPiv-0.30,D.yPiv-0.055,-0.085],0.009,M.steel));
  return g;}

// ════════════════════════════════════════════════════════════════════
// 4b · KAROSSERIE = HAUT — Tank (das Signaturvolumen), Sitzbank, Bürzel,
//      Verkleidung je Gattung, Schutzbleche, Lichtsignatur der Kultur.
// ════════════════════════════════════════════════════════════════════
function buildSkin(D,P2,cult){
  const g=new THREE.Group();const verk=P2.verk;
  // Tank: Hauptvolumen + Schulter am Steuerkopf, Deckel
  const tl2=(D.xTankF-D.xTankR)/2,tc=(D.xTankF+D.xTankR)/2;
  // Hauptvolumen mit KNIEMULDEN (hinteres Drittel, unterhalb der Mitte) und
  // Unterkanten-Einzug — der Querschnitt lebt, die Seitensilhouette bleibt.
  const tk=ellG(1,[tl2+0.045,(D.tankTop-D.sitz)*0.60,0.150],bodyMat);
  const tkX=tc+0.01, tkY=(D.tankTop+D.sitz)/2+0.02;
  // Die Mulde ist KEINE Dekoration: sie folgt der Oberschenkellinie hip→knee
  // aus derselben Ergonomie-Rechnung, die auch den Fahrer und die Hüftwinkel-Lehre speist.
  const hx=D.hip[0],hy=D.hip[1],kx=D.knee[0],ky=D.knee[1];
  const sdx=kx-hx,sdy=ky-hy,sL2=(sdx*sdx+sdy*sdy)||1;
  sculpt(tk,(x,y,z,tx,ty,tz)=>{
    const wx=x+tkX,wy=y+tkY;                                                  // Weltlage des Vertex
    let s=((wx-hx)*sdx+(wy-hy)*sdy)/sL2; s=Math.max(0,Math.min(1,s));         // Fußpunkt auf dem Schenkel
    const d=Math.hypot(wx-(hx+sdx*s),wy-(hy+sdy*s));
    const knie=Math.exp(-Math.pow(d/0.115,2))*0.42;                           // Einzug ~ Nähe zum Schenkel
    const bauch=Math.max(0,-ty-0.55)*0.26;                                    // Unterkante zieht ein
    return [x, y, z*(1-Math.min(0.55,knie+bauch))];});
  tk.position.set(tkX,tkY,0);g.add(tk);
  // Schulter: nach vorn-oben voller, zur Naht hin verjüngt (kein zweites "Ei")
  const sh2=ellG(1,[tl2*0.58,(D.tankTop-D.sitz)*0.52,0.168],bodyMat);
  sculpt(sh2,(x,y,z,tx,ty,tz)=>[x, y, z*(1-Math.max(0,-tx)*0.22)]);
  sh2.position.set(tc+tl2*0.42,(D.tankTop+D.sitz)/2+0.045,0);g.add(sh2);
  const cap=cyl(0.030,0.030,0.012,M.alu,16);cap.position.set(tc+tl2*0.25,D.tankTop-0.004,0);g.add(cap);
  if(verk==='cruiser')g.add(B(tc,D.tankTop-0.03,0,tl2*0.7,0.006,0.020,M.rimM));       // Chrom-Konsole
  // Sitzbank
  const seatEnd=(verk==='cafe')?D.xSitzR-0.04:(verk==='cruiser'?D.xSitzR+0.16:D.xSitzR+0.10);
  g.add(B((D.xTankR+seatEnd)/2,D.sitz-0.022,0,(seatEnd-D.xTankR)/2+0.05,0.030,0.120,M.seat));
  // Heck / Bürzel (Keil steigt mit heckKick)
  const hl=(D.xSitzR-D.xTail)/2,hc=(D.xSitzR+D.xTail)/2;
  const hAng=Math.atan2(D.yTail-D.sitz,D.xTail-D.xSitzR);
  if(verk!=='cruiser'){
  const brz=Bsub(hc,(D.sitz+D.yTail)/2+0.012,0,hl+0.02,0.042,0.100,bodyMat,8,3);brz.rotation.z=hAng;
  sculpt(brz,(x,y,z,tx,ty,tz)=>[                                             // hAng≈170°: Heck=+tx, Welt-unten=+ty
    x, y-Math.max(0,tx)*Math.max(0,ty)*0.034,                                // Welt-Unterkante steigt zum Heck
    z*(1-Math.max(0,tx)*0.34)*(1-Math.max(0,-ty)*0.10)]);                    // Taillierung + Deck schmaler
  g.add(brz);
  if(verk==='cafe'){const hp2=ell(1,[0.135,0.075,0.100],bodyMat);hp2.position.set(D.xSitzR+0.01,D.sitz+0.045,0);g.add(hp2);}
  }                                                                            // Ende: kein Bürzel beim Cruiser
  // Rücklicht + Kennzeichenhalter + Blinker — NICHT beim Cruiser: dort trägt
  //   das SCHWINGEN-Blech den Cluster (buildRear), sonst schlüge das gefederte
  //   Kennzeichen im Federweg aufs ungefederte Blech.
  if(P2.verk!=='cruiser'){
  g.add(TAG('tail',B(D.xTail-0.005,D.yTail+0.012,0,0.010,0.020,0.055,M.lensR)));
  g.add(TAG('plate',limb([D.xTail+0.03,D.yTail-0.02,0],[D.xTail-0.02,D.yTail-0.095,0],0.007,M.housing)));
  g.add(TAG('plate',B(D.xTail-0.03,D.yTail-0.128,0,0.004,0.046,0.060,M.alu)));
  for(const s of[-1,1]){
    g.add(limb([D.xTail+0.01,D.yTail-0.03,s*0.02],[D.xTail-0.015,D.yTail-0.045,s*0.105],0.005,M.housing));
    g.add(TAG('tail',B(D.xTail-0.02,D.yTail-0.045,s*0.115,0.008,0.010,0.014,M.lensA)));}}
  // Heck-Schutzblech: wohnt jetzt in buildRear — es sitzt an der SCHWINGE,
  //   nicht an der gefederten Masse (sonst reisst es beim Nicken vom Rad weg).
  // ── Verkleidung je Gattung ──
  if(verk==='voll'){
    const kz=ell(1,[0.165,0.125,0.140],bodyMat);kz.position.set(D.skB[0]+0.10,D.ySKb+0.055,0);g.add(kz);
    g.add(B(D.skB[0]+0.115,D.ySKt+0.085,0,0.006,0.095,0.120,M.glass,-0.60));           // Scheibe
    // Seitenpanel: EIN Formteil je Seite statt zweier flacher Platten.
    //   Bombierung nach aussen, Oberkante fällt zum Heck, untere Hinterkante
    //   läuft keilförmig aus (Supersport-Cut), vorn schmiegt es an die Kanzel.
    const pxc=(D.skB[0]+D.xPiv)/2+0.02, pyc=(D.ySKb+P2.bodenfrei)/2-0.005;
    const phw=(D.skB[0]-D.xPiv)/2+0.10, phh=(D.ySKb-P2.bodenfrei)/2-0.02;
    const woelb=(tx,ty)=>0.052*(1-tx*tx)*Math.pow(Math.max(0,1-ty*ty),0.6);   // eine Quelle für Fläche UND Kiemen
    for(const s of[-1,1]){
      const pan=Bsub(pxc,pyc,s*0.150,phw,phh,0.008,bodyMat,12,7);pan.rotation.z=0.20;
      sculpt(pan,(x,y,z,tx,ty,tz)=>{
        const w=woelb(tx,ty);                                                  // Bombierung
        const drop=Math.max(0,ty)*Math.max(0,0.25-tx)*0.17;                    // Oberkante fällt ab Kanzel zur Sitzlinie
        const cut=Math.max(0,-ty)*Math.max(0,-tx-0.15)*0.14;                   // Heck-Unterkante läuft aus
        const nose=Math.max(0,tx-0.55)*2.2*Math.max(0,ty+0.2)*0.030;          // Pfeilung an die Kanzel
        return [x, y-drop+cut, z+s*(w-nose)];});
      g.add(pan);
      // Kiemen: drei Auslass-Lamellen — z liegt AUF der berechneten Wölbfläche
      for(let k=0;k<3;k++){
        const kx=pxc-phw*0.10-k*0.052, ky=pyc-0.012-k*0.020;
        const kw=woelb((kx-pxc)/phw,(ky-pyc)/phh);
        g.add(B(kx,ky,s*(0.150+0.004+kw-0.001),0.013,0.034,0.006,M.housing,-0.52));}
    }
    // Bug: Kielform — nach vorn verjüngt, V-Boden, Nase angehoben
    const bug=Bsub(D.mx+0.02,P2.bodenfrei+0.045,0,0.24,0.048,0.125,bodyMat,10,4);
    sculpt(bug,(x,y,z,tx,ty,tz)=>[
      x,
      y+Math.max(0,-ty)*Math.abs(tz)*0.026+Math.max(0,tx-0.35)*Math.max(0,-ty)*0.052,
      z*(1-Math.max(0,tx)*0.34)]);
    g.add(bug);
    g.add(B(D.skB[0]+0.19,D.ySKb-0.005,0,0.055,0.030,0.050,M.housing));                // Ram-Air (in die Nase eingerückt)
  }else if(verk==='naked'){
    const mk=ell(1,[0.050,0.068,0.078],bodyMat);mk.position.set(D.skB[0]+0.075,D.ySKb+0.10,0);g.add(mk);
    g.add(B(D.skB[0]+0.09,D.ySKt+0.055,0,0.005,0.045,0.075,M.glass,-0.55));            // Flyscreen
    for(const s of[-1,1]){
      const fl=Bsub(D.xTankF-0.02,D.sitz+0.10,s*0.155,0.10,0.075,0.007,bodyMat,8,5);fl.rotation.z=-0.15;
      sculpt(fl,(x,y,z,tx,ty,tz)=>[x,y,z+s*0.020*(1-tx*tx)*(1-ty*ty)]);       // bombierte Kühler-Flanke
      g.add(fl);}
    const sp=Bsub(D.mx+0.03,P2.bodenfrei+0.035,0,0.17,0.035,0.11,bodyMat,8,3); // Bugspoiler: Kiel + Verjüngung
    sculpt(sp,(x,y,z,tx,ty,tz)=>[x,y+Math.max(0,-ty)*Math.abs(tz)*0.020,z*(1-Math.max(0,tx)*0.30)]);
    g.add(sp);
  }else if(verk==='adv'){
    const bk2=Bsub(D.skB[0]+0.11,D.ySKb-0.082,0,0.135,0.028,0.070,bodyMat,8,3);bk2.rotation.z=-0.36;
    sculpt(bk2,(x,y,z,tx,ty,tz)=>[x,y+Math.max(0,tx-0.3)*Math.max(0,-ty)*0.030,z*(1-Math.max(0,tx)*0.52)]);
    g.add(bk2);                                                                        // Schnabel: verjüngt, Spitze hebt
    g.add(B(D.skB[0]+0.065,D.ySKb+0.085,0,0.06,0.062,0.078,bodyMat));                  // Maske
    g.add(B(D.skB[0]+0.03,D.ySKt+0.16,0,0.006,0.125,0.105,M.glass,-0.42));             // hohe Scheibe
    for(const s of[-1,1])g.add(B(D.xTankF+0.02,D.sitz+0.14,s*0.165,0.115,0.095,0.009,bodyMat,-0.10));
    g.add(B(D.mx,P2.bodenfrei-0.035,0,0.22,0.014,0.115,M.alu));                        // Motorschutzplatte
  }
  // ── feste Lichtsignatur (eckige Kulturen — oder Rund IN der Kanzel) ──
  const steered=(cult.cLight==='rund'||cult.cLight==='rund-gross')&&verk!=='voll'&&verk!=='adv';
  if(!steered){
    const fx=(verk==='voll')?D.skB[0]+0.255:(verk==='adv'?D.skB[0]+0.10:D.skB[0]+0.115);
    const fy=(verk==='adv')?D.ySKb+0.10:D.ySKb+0.065;
    if(cult.cLight==='vertikal'){for(const s of[-1,1])g.add(B(fx,fy,s*0.052,0.008,0.048,0.011,M.drl));
      g.add(B(fx,fy-0.02,0,0.008,0.016,0.030,M.lensW));}
    else if(cult.cLight==='split'){for(const s of[-1,1]){g.add(B(fx,fy+0.022,s*0.062,0.008,0.010,0.040,M.drl));g.add(B(fx,fy-0.012,s*0.062,0.008,0.016,0.036,M.lensW));}}
    else if(cult.cLight==='doppel'){for(const s of[-1,1])g.add(B(fx,fy,s*0.068,0.008,0.024,0.042,M.lensW));
      g.add(B(fx,fy+0.035,0,0.007,0.006,0.11,M.drl));}
    else{const bk=cyl(0.095,0.088,0.10,M.housing,20);bk.rotation.z=-Math.PI/2;bk.position.set(fx-0.03,fy,0);g.add(bk);
      const ln=cyl(0.085,0.085,0.012,M.lensW,20);ln.rotation.z=-Math.PI/2;ln.position.set(fx+0.026,fy,0);g.add(ln);}
  }
  return g;}

// ════════════════════════════════════════════════════════════════════
// 5 · DER FAHRER — Ergonomie-Geist. Beine per 2-Kreis-IK, Torso zielt
//     über den Griff, das amber Dreieck Sitz–Lenker–Rasten wird beschriftet.
//     DIESELBE Rechnung speist die Hüftwinkel-Lehre (kein zweiter Richter).
// ════════════════════════════════════════════════════════════════════
let GH=null;
function buildFahrer(D,P2){
  if(!GH)GH=new THREE.MeshStandardMaterial({color:0x8fb6d0,roughness:0.6,metalness:0.05,transparent:true,opacity:0.34,depthWrite:false});
  const g=new THREE.Group();
  const hip=D.hip,knee=D.knee,foot=D.foot,sh=D.shoulder;
  const zK=0.145,zF=0.185,zS=0.165;
  const pel=ell(1,[0.105,0.085,0.130],GH);pel.position.set(hip[0]-0.03,hip[1]+0.01,0);g.add(pel);
  g.add(limb([hip[0],hip[1],0],[sh[0],sh[1],0],0.088,GH));
  const dx=sh[0]-hip[0],dy=sh[1]-hip[1],dl=Math.hypot(dx,dy)||1;
  const hx=sh[0]+dx/dl*0.085+0.03,hy=sh[1]+dy/dl*0.085+0.075;
  const hm=ell(1,[0.115,0.115,0.105],GH);hm.position.set(hx,hy,0);g.add(hm);
  g.add(B(hx+0.088,hy+0.012,0,0.010,0.040,0.068,M.glass));
  for(const s of[-1,1]){
    g.add(limb([hip[0],hip[1],s*0.075],[knee[0],knee[1],s*zK],0.052,GH));
    g.add(limb([knee[0],knee[1],s*zK],[foot[0],foot[1]+0.02,s*zF],0.040,GH));
    g.add(dot([knee[0],knee[1],s*zK],GH,0.052));
    g.add(B(foot[0]+0.05,foot[1]+0.018,s*zF,0.075,0.020,0.038,GH));
    const gr=[D.gx-0.02,D.gy+0.01,s*(D.barHalf-0.07)];
    const el2=[(sh[0]+gr[0])/2+0.03,(sh[1]+gr[1])/2-0.075,s*(zS+0.055)];
    g.add(limb([sh[0],sh[1],s*zS],el2,0.040,GH));g.add(limb(el2,gr,0.034,GH));
    g.add(dot(el2,GH,0.042));g.add(dot([sh[0],sh[1],s*zS],GH,0.050));}
  const am=new THREE.LineBasicMaterial({color:0xffb24a,transparent:true,opacity:0.95});
  const zT=0.27,pA=[hip[0],hip[1],zT],pB=[D.gx,D.gy,zT],pC=[foot[0],foot[1],zT];
  g.add(seg(pA,pB,am));g.add(seg(pB,pC,am));g.add(seg(pC,pA,am));
  for(const p of[pA,pB,pC])g.add(dot(p,M.joint,0.018));
  const l1=label('HÜFTE '+D.hipAng.toFixed(0)+'°','#ffd27a',0.32);l1.position.set(hip[0]-0.18,hip[1]+0.16,zT);g.add(l1);
  const l2=label('KNIE '+D.kneeAng.toFixed(0)+'°','#ffd27a',0.32);l2.position.set(knee[0]+0.06,knee[1]-0.15,zT);g.add(l2);
  const l3=label('DREIECK SITZ · LENKER · RASTEN','#8fb6d0',0.34);l3.position.set((hip[0]+D.gx)/2,Math.max(hy,D.gy)+0.30,0);g.add(l3);
  return g;}

// ── Maßlinien (Lehren räumlich) — Farbe = Zustand der zugehörigen Lehre ──
function caliper(a,b,colHex,txt,perp){const m=new THREE.LineBasicMaterial({color:colHex});const g=new THREE.Group();
  g.add(seg(a,b,m));
  const t=perp||[0,0.05,0];
  g.add(seg([a[0]-t[0],a[1]-t[1],a[2]-t[2]],[a[0]+t[0],a[1]+t[1],a[2]+t[2]],m));
  g.add(seg([b[0]-t[0],b[1]-t[1],b[2]-t[2]],[b[0]+t[0],b[1]+t[1],b[2]+t[2]],m));
  const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2+0.10,(a[2]+b[2])/2];
  const hex='#'+colHex.toString(16).padStart(6,'0');const lb=label(txt,hex,0.32);lb.position.set(mid[0],mid[1],mid[2]);g.add(lb);
  return g;}
const STc={pass:0x4ec98a,warn:0xe8b54a,fail:0xe0664a};
function buildCalipers(D,P2,res){
  const g=new THREE.Group();const by=id=>res.find(r=>r.L.id===id).st;
  const z0=0.34;
  g.add(caliper([D.fAx,0.02,z0],[D.rAx,0.02,z0],STc[by('rl')],'RADSTAND '+(P2.radstand*1000|0),[0,0.06,0]));
  g.add(caliper([D.fAx,0.015,-z0],[D.A0x,0.015,-z0],STc[by('nach')],'NACHLAUF '+(D.trail*1000|0),[0,0.05,0]));
  g.add(caliper([D.hipX,0.02,z0],[D.hipX,D.sitz,z0],STc[by('sh')],'SITZ '+(D.sitz*1000|0),[0.05,0,0]));
  g.add(caliper([D.mx,0.005,-z0],[D.mx,P2.bodenfrei,-z0],STc[by('bf')],'FREI '+(P2.bodenfrei*1000|0),[0.05,0,0]));
  g.add(caliper([D.fAx,0.01,z0-0.13],[D.fAx,P2.radRv*2,z0-0.13],0x6fd0e8,'RAD-Ø '+(P2.radRv*2000|0),[0.05,0,0]));
  const cR=STc[by('rake')];const lm=new THREE.LineBasicMaterial({color:cR});
  g.add(seg([D.A0x,0,-z0*0.5],[D.skT[0]-0.06*D.sE,D.skT[1]+0.06*D.cE,-z0*0.5],lm));
  g.add(seg([D.A0x,0,-z0*0.5],[D.A0x,D.skT[1],-z0*0.5],lm));
  const lb=label('LENKKOPF '+P2.lenkkopf.toFixed(1)+'°','#'+cR.toString(16).padStart(6,'0'),0.34);
  lb.position.set(D.A0x+0.16,D.skT[1]+0.18,-z0*0.5);g.add(lb);
  return g;}

// ════════════════════════════════════════════════════════════════════
// ZUSTAND + AUFBAU
// ════════════════════════════════════════════════════════════════════
let CULT=CULTURES['Klinge'];
const show={frame:false,joints:false,cal:true,pkg:true,rad:true,body:true,fahrer:false};
let gFrame,gJoints,gCal,gPkg,gBody,gFahrer,gFront,gRear,FRONT=null,REAR=null,curD=null;
const vehicle=new THREE.Group();vehicle.rotation.order='YXZ';scene.add(vehicle);
// das Werk und seine Schauseite fuer die Werkbank (entwurf bild: Maske und buehne.json) — das Motorrad faehrt nach +x (fAx = radstand/2)
vehicle.userData.werk=true;vehicle.userData.schau=Math.PI/2;
const gSprung=new THREE.Group();vehicle.add(gSprung);            // gefederte Masse: nickt/hebt · Schräglage legt das GANZE vehicle

function clear(g){if(!g)return;if(g.parent)g.parent.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();
  if(o.isSprite&&o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}});}
function rebuild(){
  clear(gFrame);clear(gJoints);clear(gCal);clear(gPkg);clear(gBody);clear(gFahrer);clear(gFront);clear(gRear);
  frontBody.length=0;
  curD=deriveM(P);const D=curD,res=evalLehren(P,D);
  const LN=deriveLanes(P,CULT);                    // EINE Bahnen-Quelle pro Bau
  gPkg=buildPackage(D,P,CULT,LN);gPkg.visible=show.pkg;gSprung.add(gPkg);
  gBody=buildSkin(D,P,CULT);gBody.visible=show.body;gSprung.add(gBody);
  gFrame=buildFrame(D,P);gFrame.visible=show.frame;gSprung.add(gFrame);
  gJoints=buildJoints(D,P);gJoints.visible=show.joints;gSprung.add(gJoints);
  gCal=buildCalipers(D,P,res);gCal.visible=show.cal;gSprung.add(gCal);
  gFahrer=buildFahrer(D,P);gFahrer.visible=show.fahrer;gSprung.add(gFahrer);
  const F=buildFront(D,P,CULT);gFront=F.grp;FRONT=F;vehicle.add(gFront);
  const R2=buildRear(D,P,CULT,LN);gRear=R2.grp;REAR=R2;vehicle.add(gRear);
  applyVis();
  federung(0,0);                                   // Ruhelage über den EINEN Feder-Pfad
  renderTafel(res);
}
// ═══ FEDERUNG ALS KINEMATIK ══════════════════════════════════════════════
//  Zustand: vF/vR = vertikale Rahmen-Hübe über den Achsen (m, geklemmt ±75 mm).
//  Gefederte Masse: Drehung θ um Mittenhöhe + Hub h — exakt so, dass die
//    Rahmenpunkte über den Achsen genau vF/vR fahren.
//  Gabel: die Gabel-Achse ist am STEUERKOPF verschweisst (Naht = 0 statt der
//    gemessenen 75 mm); der Hub wandert als Gleitweg u in die Gabel — stLow
//    (Tauchrohre + Rad) gleitet in stUp (Standrohre + Brücken). Die Achse
//    bleibt auf Radhöhe, das Rad am Boden; x-Atmung = echte Telegabel-Physik.
//  Schwinge: Lager fährt mit der Masse, der Arm ZIELT auf die weltfeste Achse
//    (Spitzenfehler ≤ ~2 mm, verschwindet in der 45-mm-Nabe).
//  Federholme: Zweipunkt-Glieder gefederte Masse ↔ Schwinge, hier gespannt.
const TRAVF=0.075,TRAVR=0.060,UPV=new THREE.Vector3(0,1,0);
function federung(vF,vR){
  if(!curD||!FRONT||!REAR)return;
  const D=curD,L=P.radstand;
  vF=Math.max(-TRAVF,Math.min(TRAVF,vF));vR=Math.max(-TRAVR,Math.min(TRAVR,vR));
  const s=Math.max(-0.2,Math.min(0.2,(vF-vR)/L)),th=Math.asin(s),c=Math.cos(th);
  const yC=(P.radRv+P.radRh)/2,h=vF-s*D.fAx;
  gSprung.rotation.z=th;
  gSprung.position.set(s*yC,yC*(1-c)+h,0);
  const S=p=>[c*p[0]-s*(p[1]-yC), s*p[0]+c*(p[1]-yC)+yC+h];  // Sprung-Abbildung ≡ gSprung-Matrix
  // — Gabel —
  const E=D.eps+th,cE=Math.cos(E),sE=Math.sin(E);
  const tB=S(D.skB);
  gFront.rotation.z=E;
  gFront.position.set(tB[0]+sE*D.sB,tB[1]-cE*D.sB,0);            // lokal (0,sB) ↦ Steuerkopf
  const del=FRONT.steer.rotation.y;
  const u=(P.radRv-gFront.position.y-P.gabelOffset*Math.cos(del)*sE)/cE-D.sA;
  FRONT.stLow.position.y=u;                                      // Gleitweg IN der Gabel
  // — Schwinge: Achse = Kreis um das gefederte Lager ∩ Radhöhe (Boden-Gesetz).
  //   Das Rad folgt der Achse in x — die reale Radstands-Atmung der Schwinge. —
  const Pv=S([D.xPiv,D.yPiv]);
  REAR.swing.position.set(Pv[0],Pv[1],0);
  const dyA=P.radRh-Pv[1];
  const LsA=Math.hypot(D.rAx-D.xPiv,P.radRh-D.yPiv);
  const xA=Pv[0]-Math.sqrt(Math.max(1e-6,LsA*LsA-dyA*dyA));
  const phi=Math.atan2(dyA,xA-Pv[0])-REAR.angS;
  REAR.swing.rotation.z=phi;
  REAR.spin.position.x=xA;
  // — Federholme spannen (Endpunkte in gefederte Koordinaten zurückrechnen) —
  const cp=Math.cos(phi),sp=Math.sin(phi);
  for(const sh of DYN.shocks){
    const lx=Pv[0]+cp*sh.lowL[0]-sp*sh.lowL[1],ly=Pv[1]+sp*sh.lowL[0]+cp*sh.lowL[1];
    const dx=lx-gSprung.position.x,dy=ly-gSprung.position.y;
    const a=new THREE.Vector3(sh.up[0],sh.up[1],sh.up[2]);
    const b=new THREE.Vector3(c*dx+s*dy,-s*dx+c*dy,sh.lowL[2]);
    const dir=b.clone().sub(a),len=Math.max(1e-4,dir.length());dir.normalize();
    sh.shaft.position.copy(a).addScaledVector(dir,len*0.5);
    sh.shaft.quaternion.setFromUnitVectors(UPV,dir);sh.shaft.scale.set(1,len,1);
    sh.body.position.copy(a).addScaledVector(dir,len*0.72);      // Dämpferkörper am unteren Ende
    sh.body.quaternion.copy(sh.shaft.quaternion);sh.body.scale.set(1,len*0.52,1);
  }
}
function applyVis(){if(gFrame)gFrame.visible=show.frame;if(gJoints)gJoints.visible=show.joints;
  if(gCal)gCal.visible=show.cal;if(gPkg)gPkg.visible=show.pkg;if(gBody)gBody.visible=show.body;
  if(gFahrer)gFahrer.visible=show.fahrer;
  if(gFront)gFront.visible=show.rad;if(gRear)gRear.visible=show.rad;
  for(const m of frontBody)m.visible=show.body;}

// ── Lehren-Tafel rendern ──
function pct(v,dom){return Math.max(0,Math.min(100,(v-dom[0])/(dom[1]-dom[0])*100));}
function renderTafel(res){
  const list=document.getElementById('lrlist');let html='';let ok=0;
  for(const{L,v,st}of res){if(st==='pass')ok++;
    const p=pct(v,L.dom),lo=pct(L.band[0],L.dom),hi=pct(L.band[1],L.dom);
    const vs=(L.unit==='°')?v.toFixed(1):v.toFixed(3);
    html+=`<div class="lr ${st}">
      <div class="lr-h"><span class="lr-lab">${L.lab}</span><span class="lr-val">${vs}${L.unit}</span></div>
      <div class="lr-bar"><div class="lr-band" style="left:${lo}%;width:${hi-lo}%"></div><div class="lr-mark" style="left:${p}%"></div></div>
      <div class="lr-hint">${L.hint}</div></div>`;}
  list.innerHTML=html;
  document.getElementById('score').innerHTML=`<b>${ok}</b> / ${res.length} in Toleranz`;
}

// ════════════════════════════════════════════════════════════════════
// UI
// ════════════════════════════════════════════════════════════════════
const pdiv=document.getElementById('presets');
for(const name in PRESETS){const b=document.createElement('button');b.className='btn';b.textContent=name;
  if(name==='Supersport')b.classList.add('on');
  b.onclick=()=>{Object.assign(P,PRESETS[name]);[...pdiv.children].forEach(c=>c.classList.remove('on'));b.classList.add('on');
    syncSliders();rebuild();};pdiv.appendChild(b);}
const cdiv=document.createElement('div');cdiv.style.cssText='margin-top:8px';pdiv.parentNode.insertBefore(cdiv,pdiv.nextSibling);
{const cl=document.createElement('div');cl.textContent='KULTUR';cl.style.cssText='font-size:10px;letter-spacing:1px;opacity:.55;margin:4px 0 2px';cdiv.appendChild(cl);}
for(const cn in CULTURES){const b=document.createElement('button');b.className='btn';b.textContent=cn;
  if(cn==='Klinge')b.classList.add('on');
  b.onclick=()=>{CULT=CULTURES[cn];[...cdiv.querySelectorAll('button')].forEach(c=>c.classList.remove('on'));b.classList.add('on');rebuild();};cdiv.appendChild(b);}
const ldiv=document.getElementById('layers');
const LY=[['frame','Rahmen'],['joints','Gelenke'],['cal','Lehren'],['pkg','Baukörper'],['rad','Räder'],['body','Haut'],['fahrer','Fahrer']];
LY.forEach(q=>{const key=q[0],lab=q[1];const b=document.createElement('button');b.className='btn'+(show[key]?' on':'');b.textContent=lab;
  b.onclick=()=>{show[key]=!show[key];b.classList.toggle('on');applyVis();};ldiv.appendChild(b);});
function syncLayerButtons(){LY.forEach((q,i)=>ldiv.children[i].classList.toggle('on',!!show[q[0]]));}
let kin=false;const kinB=document.getElementById('kin');
kinB.onclick=()=>{kin=!kin;kinB.classList.toggle('on');};
const clayB=document.getElementById('clay');
clayB.onclick=()=>{bodyMat=(bodyMat===M.clay)?M.paint:M.clay;clayB.classList.toggle('on');rebuild();};
const PAINTS=[['Clay',0x8d9499,1],['Signalrot',0xc4181b,0],['Racing-Grün',0x1d4a30,0],['Silber',0xb6babf,0],['Tiefschwarz',0x111319,0],['Azurblau',0x1c5190,0],['Solargelb',0xe2b21e,0],['Kupfer-Orange',0xc8641a,0],['Perlweiss',0xe8eaee,0]];
const prow=document.getElementById('paintrow');
PAINTS.forEach(pt=>{const sw=document.createElement('button');sw.className='sw';sw.title=pt[0];
  sw.style.cssText='width:21px;height:21px;border-radius:50%;border:2px solid rgba(120,150,175,.32);background:#'+pt[1].toString(16).padStart(6,'0')+';cursor:pointer;padding:0;flex:none';
  sw.onclick=()=>{if(pt[2]){bodyMat=M.clay;}else{M.paint.color.setHex(pt[1]);bodyMat=M.paint;}
    document.querySelectorAll('#paintrow .sw').forEach(b=>b.style.boxShadow='');sw.style.boxShadow='0 0 0 2px var(--steel-bright)';clayB.classList.toggle('on',!pt[2]);rebuild();};
  prow.appendChild(sw);});
const ergB=document.getElementById('ergebnis');let ergOn=false;
ergB.onclick=()=>{ergOn=!ergOn;ergB.classList.toggle('on',ergOn);
  if(ergOn)Object.assign(show,{frame:false,joints:false,cal:false,pkg:true,rad:true,body:true,fahrer:false});
  else     Object.assign(show,{frame:false,joints:false,cal:true, pkg:true,rad:true,body:true,fahrer:false});
  applyVis();syncLayerButtons();};
const sdiv=document.getElementById('sliders');const sliderEls={};let lastGrp='';
const fmt=pp=>pp.step>=1?P[pp.id].toFixed(0):(pp.step>=0.5?P[pp.id].toFixed(1):(pp.step>=0.01?P[pp.id].toFixed(2):P[pp.id].toFixed(3)));
PARAMS.forEach(pp=>{
  if(pp.grp!==lastGrp){const t=document.createElement('div');t.className='sec-t';t.textContent=pp.grp;sdiv.appendChild(t);lastGrp=pp.grp;}
  const wrap=document.createElement('div');wrap.className='sl';
  wrap.innerHTML=`<div class="sl-h"><span>${pp.lab}</span><span class="v" id="v_${pp.id}">${fmt(pp)}</span></div>`;
  const inp=document.createElement('input');inp.type='range';inp.min=pp.min;inp.max=pp.max;inp.step=pp.step;inp.value=P[pp.id];
  inp.oninput=()=>{P[pp.id]=parseFloat(inp.value);document.getElementById('v_'+pp.id).textContent=fmt(pp);
    if(!pp.dyn){[...pdiv.children].forEach(c=>c.classList.remove('on'));rebuild();}};
  wrap.appendChild(inp);
  if(pp.law){const lw=document.createElement('div');lw.className='law';lw.textContent='→ '+pp.law;wrap.appendChild(lw);}
  sdiv.appendChild(wrap);sliderEls[pp.id]=inp;});
function syncSliders(){PARAMS.forEach(pp=>{sliderEls[pp.id].value=P[pp.id];document.getElementById('v_'+pp.id).textContent=fmt(pp);});}

// ════════════════════════════════════════════════════════════════════
// ORBIT (Werkstatt) — eigene Mini-Implementierung, kein externes CDN
// ════════════════════════════════════════════════════════════════════
function MiniOrbit(cam2,dom){const o=this;o.target=new THREE.Vector3(-0.05,0.72,0);o.enabled=true;
  o.az=0.95;o.el=0.34;o.dist=4.2;let dr=false,lx=0,ly=0;
  dom.addEventListener('pointerdown',e=>{if(!o.enabled)return;dr=true;lx=e.clientX;ly=e.clientY;});
  addEventListener('pointermove',e=>{if(!dr||!o.enabled)return;
    o.az+=(e.clientX-lx)*0.0055;o.el=Math.min(1.35,Math.max(0.04,o.el+(e.clientY-ly)*0.0055));lx=e.clientX;ly=e.clientY;});
  addEventListener('pointerup',()=>dr=false);
  dom.addEventListener('wheel',e=>{if(!o.enabled)return;e.preventDefault();
    o.dist=Math.min(11,Math.max(2.0,o.dist*(1+Math.sign(e.deltaY)*0.09)));},{passive:false});
  o.update=function(){if(!o.enabled)return;const ce=Math.cos(o.el);
    cam2.position.set(o.target.x+Math.cos(o.az)*ce*o.dist,o.target.y+Math.sin(o.el)*o.dist,o.target.z+Math.sin(o.az)*ce*o.dist);
    cam2.lookAt(o.target);};}

// ════════════════════════════════════════════════════════════════════
// FAHRMODUS — Strecke (Pylonen-Slalom), Spuren, Rauch
// ════════════════════════════════════════════════════════════════════
const ground=new THREE.Group();ground.visible=false;scene.add(ground);
{const gp=new THREE.Mesh(new THREE.PlaneGeometry(800,800),
  new THREE.MeshStandardMaterial({color:0x0b1016,roughness:0.62,metalness:0.3,envMapIntensity:0.9}));
 gp.rotation.x=-Math.PI/2;gp.position.y=-0.002;gp.receiveShadow=true;ground.add(gp);
 const gg=new THREE.GridHelper(800,200,0x18303c,0x0d151d);gg.position.y=0.0005;
 gg.material.opacity=0.42;gg.material.transparent=true;ground.add(gg);}
scene.add(key.target);
const track={cones:[],wheel:[{px:0,pz:0,had:false},{px:0,pz:0,had:false}]};
function makeCone(x,z,sc){const c=new THREE.Group();sc=sc||1;
  const body=cyl(0.05*sc,0.16*sc,0.52*sc,new THREE.MeshStandardMaterial({color:0xd8641e,roughness:0.6}),12);
  body.position.y=0.26*sc;c.add(body);
  const band=cyl(0.10*sc,0.125*sc,0.09*sc,new THREE.MeshStandardMaterial({color:0xe8e3da,roughness:0.5}),12);
  band.position.y=0.30*sc;c.add(band);
  const base=box(0.34*sc,0.02*sc,0.34*sc,new THREE.MeshStandardMaterial({color:0xc4571a,roughness:0.7}));
  base.position.y=0.01*sc;c.add(base);
  c.position.set(x,0,z);c.userData={home:[x,z],v:[0,0],ang:0,axis:new THREE.Vector3(1,0,0),down:false,sc:sc};
  ground.add(c);track.cones.push(c);return c;}
const CONE_POS=[];
for(let i=0;i<7;i++)CONE_POS.push([14+i*5.5,(i%2?2.4:-2.4),1]);
CONE_POS.push([56,-3.4,1],[56,3.4,1],[70,-3.4,1],[70,3.4,1]);
CONE_POS.push([88,0,1.9],[104,6,1.9]);
CONE_POS.push([118,-5,1],[119.5,-3.6,1],[120.4,-5.8,1],[121.8,-4.2,1]);
CONE_POS.push([140,-2.6,1],[140,2.6,1]);
CONE_POS.forEach(p=>makeCone(p[0],p[1],p[2]));
{const bh=box(0.35,3.2,0.35,new THREE.MeshStandardMaterial({color:0x233242,roughness:0.5,metalness:0.6}));
 bh.position.set(140,1.6,-4.4);ground.add(bh);
 const bh2=bh.clone();bh2.position.z=4.4;ground.add(bh2);
 const bnr=box(0.12,0.7,9.2,new THREE.MeshStandardMaterial({color:0x6fd0e8,roughness:0.4,metalness:0.3,emissive:0x1d4652,emissiveIntensity:0.6}));
 bnr.position.set(140,3.0,0);ground.add(bnr);}
// ── Reifenspuren ──
const SKMAX=2600;
const skGeo=new THREE.BufferGeometry();
const skPos=new Float32Array(SKMAX*6),skAlp=new Float32Array(SKMAX*2);
skGeo.setAttribute('position',new THREE.BufferAttribute(skPos,3));
skGeo.setAttribute('alpha',new THREE.BufferAttribute(skAlp,1));
const skMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'attribute float alpha;varying float vA;void main(){vA=alpha;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'varying float vA;void main(){gl_FragColor=vec4(0.02,0.02,0.03,vA);}'});
const skid=new THREE.LineSegments(skGeo,skMat);skid.frustumCulled=false;ground.add(skid);
let skHead=0,skCount=0;
function emitSkid(x1,z1,x2,z2,w,alpha){
  const dx=x2-x1,dz=z2-z1,L2=Math.hypot(dx,dz);if(L2<0.02)return;
  const nx=-dz/L2*w,nz=dx/L2*w;
  for(const s of[-1,1]){const i=skHead%SKMAX;skHead++;
    skPos[i*6]=x1+nx*s;skPos[i*6+1]=0.006;skPos[i*6+2]=z1+nz*s;
    skPos[i*6+3]=x2+nx*s;skPos[i*6+4]=0.006;skPos[i*6+5]=z2+nz*s;
    skAlp[i*2]=alpha;skAlp[i*2+1]=alpha;}
  skCount=Math.min(SKMAX,skCount+2);
  skGeo.attributes.position.needsUpdate=true;skGeo.attributes.alpha.needsUpdate=true;
  skGeo.setDrawRange(0,skCount*2);}
// ── Rauch ──
const smokeTex=(function(){const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');
  const g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(190,200,210,.55)');g.addColorStop(1,'rgba(190,200,210,0)');
  x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const puffs=[];
function puff(x,y,z,inten){
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,transparent:true,opacity:0.5*inten,depthWrite:false}));
  m.position.set(x,y,z);const s=0.35+Math.random()*0.3;m.scale.set(s,s,1);
  m.userData={vy:0.55+Math.random()*0.4,vx:(Math.random()-0.5)*0.5,vz:(Math.random()-0.5)*0.5,life:0.85};
  ground.add(m);puffs.push(m);}
function updateSmoke(dt){for(let i=puffs.length-1;i>=0;i--){const p=puffs[i],u=p.userData;
  u.life-=dt;if(u.life<=0){ground.remove(p);p.material.dispose();puffs.splice(i,1);continue;}
  p.position.y+=u.vy*dt;p.position.x+=u.vx*dt;p.position.z+=u.vz*dt;
  p.scale.multiplyScalar(1+1.4*dt);p.material.opacity=0.5*u.life;}}
function resetTrack(){
  skHead=0;skCount=0;skGeo.setDrawRange(0,0);
  for(const w of track.wheel){w.had=false;}
  for(const c of track.cones){c.position.set(c.userData.home[0],0,c.userData.home[1]);
    c.rotation.set(0,0,0);c.userData.v=[0,0];c.userData.ang=0;c.userData.down=false;}
  for(let i=puffs.length-1;i>=0;i--){ground.remove(puffs[i]);puffs[i].material.dispose();}puffs.length=0;}

// ════════════════════════════════════════════════════════════════════
// FAHRPHYSIK — Einspur-Arcade mit ehrlicher Pointe:
//   Gier ist kinematisch (v·tanδ/L), aber GEKLAMMERT durch die
//   Schräglage, die der Grip erlaubt: φmax = atan μ → ω ≤ tanφmax·g/v.
//   Überschuss wird Rutschen (Spuren + Rauch). Schräglage = −atan(v·ω/g).
//   LÄNGSDYNAMIK mit ehrlichen Grenzen (b = Schwerpunkt→Hinterachse, h = SP-Höhe):
//     Traktion   a ≤ μ·g·f/(L−μ·h)     — dynamische Radlast, nach a aufgelöst.
//                Überschuss = Wheelspin: Burnout-Rauch statt Vortrieb.
//     Wheelie    a > g·b/h hebt die Front. EIGENER Freiheitsgrad um den
//                HINTERRAD-Kontakt (nicht die Federung!):
//                I·θ" = m·a·(h·cosθ + b·sinθ) − m·g·(b·cosθ − h·sinθ)
//                → echter Balancepunkt, echtes Kippen. Lastspitze beim
//                Gasstoß (Reifen-Einfederung) macht den Kupplungs-Wheelie
//                möglich; Leertaste = Hinterradbremse = Anti-Wheelie-Moment.
//     Stoppie    gespiegelt um den VORDERRAD-Kontakt beim Ankern.
//     Überschlag θ > 72° → Crash-Sequenz, danach Neuaufsetzen.
// ════════════════════════════════════════════════════════════════════
const car={x:0,z:0,yaw:0,v:0,yawRate:0,steer:0,wheelAng:0,wheelAngV:0,speed:0,aLong:0,slide:0,
  pitch:0,pitchV:0,pitchS:0,pitchSV:0,tload:0,bload:0,thrPrev:0,brkPrev:0,burn:0,crash:0,crashT:0,crashS:1,wFront:0};
const input={steer:0,throttle:0,brake:0,hand:false};
const FAHR={maxSteer:0.44,brakeDecel:11,rollDecel:0.9,handDecel:6.5,G:9.8};
function bikePhys(P2){const m=0.85+P2.radstand*P2.tankH*0.55,F0=19,dragC=0.085,A=P2.tankH*0.5+0.30;
  return{aEngine:F0/m,dragK:dragC*A/m,vmax:Math.sqrt(F0/(dragC*A))};}
const spPitch=new Spring(),spHeave=new Spring(),spLean=new Spring();
function updateVehicle(dt,t){
  const ph=bikePhys(P),L=P.radstand,cgH=P.sitzhoehe*0.62+P.bodenfrei*0.4,G=FAHR.G;
  // Schwerpunkt aus dem SKELETT: Motorlage dominiert, Fahrer zieht mit
  const xr=curD.rAx,xf=curD.fAx,xc=0.70*curD.mx+0.30*curD.hipX;
  const wb=xc-xr,wf=xf-xc;
  // ── CRASH-Sequenz (Überschlag): ausrollen, ablegen, neu aufsetzen ──
  if(car.crash){
    car.crashT+=dt;car.v*=Math.exp(-2.8*dt);
    car.pitch=Math.min(1.5,car.pitch+dt*1.4);
    spLean.x+=(car.crashS*1.32-spLean.x)*Math.min(1,dt*4.5);
    if(Math.random()<dt*20)puff(car.x+xr*Math.cos(car.yaw),0.12,car.z-xr*Math.sin(car.yaw),0.8);
    if(car.crashT>1.7){car.crash=0;car.pitch=0;car.pitchV=0;car.v=0;
      for(const s of[spPitch,spHeave,spLean]){s.x=0;s.v=0;}}
  }
  const sf=1/(1+car.speed*0.085);
  const sT2=input.steer*FAHR.maxSteer*sf*(car.crash?0:1);
  car.steer+=(sT2-car.steer)*(input.steer!==0?0.16:0.26);
  // ── Lastspitzen: Gasstoß/Bremsstoß federt den Reifen ein → kurz mehr Kraftschluss.
  //    DAS ist der Mechanismus hinter Kupplungs-Wheelie und Stoppie-Tipper.
  if(input.throttle>0&&!car.thrPrev)car.tload=1;
  if(input.brake>0&&!car.brkPrev&&car.speed>6)car.bload=1;
  car.thrPrev=input.throttle;car.brkPrev=input.brake;
  car.tload*=Math.exp(-dt/0.45);car.bload*=Math.exp(-dt/0.40);
  // ── Längsdynamik: Wunsch → Traktionsgrenze (ehrlich, aus der Radlast) ──
  let aReq=0;
  if(!car.crash&&input.throttle>0){
    const gear=1+0.62*Math.exp(-car.speed/6.0);               // 1.-Gang-Überhöhung
    const pw=1/(1+car.speed/26);                              // Leistungsgrenze: F ~ P/v, fällt mit Tempo
    aReq=ph.aEngine*gear*pw*input.throttle*(1+0.30*car.tload);}
  const muE=P.grip*(1+0.50*car.tload);
  const aTrac=(car.pitch>0.02)?muE*G*0.985                    // Front oben: alles Gewicht hinten → μeff·g
             :muE*G*wf/Math.max(0.30,L-muE*cgH);
  car.burn=0;let a=aReq;
  if(aReq>aTrac+0.15){a=aTrac*0.94;car.burn=Math.min(1,(aReq-aTrac)/4);}       // Wheelspin: Rauch statt Vortrieb
  let brk=0;
  if(!car.crash&&input.brake>0)brk=(car.v>0.3?FAHR.brakeDecel*(1+0.26*car.bload):ph.aEngine*0.35);
  a-=brk;
  a-=ph.dragK*car.v*Math.abs(car.v);
  if(Math.abs(car.v)>0.02)a-=FAHR.rollDecel*Math.sign(car.v);
  if(input.hand&&car.pitch<=0.02&&!car.crash)a-=FAHR.handDecel*Math.sign(car.v);
  car.aLong=a;car.v+=a*dt;
  if(car.v>ph.vmax)car.v=ph.vmax;if(car.v<-2.2)car.v=-2.2;
  // ── WHEELIE: Freiheitsgrad um den HINTERRAD-Kontakt ──
  if(!car.crash){
    const kI=(wb*wb+cgH*cgH)*1.18;
    const liftA=G*wb/Math.max(0.15,cgH);
    if(car.pitch<=0&&a>liftA&&car.v>0.5){car.pitch=0.0001;car.pitchV=0.10;}
    if(car.pitch>0){
      const c=Math.cos(car.pitch),s=Math.sin(car.pitch);
      let acc=(a*(cgH*c+wb*s)-G*(wb*c-cgH*s))/kI-car.pitchV*0.85;  // −c·θ': Reifenwalken + Fahrerkörper dämpfen
      if(input.hand)acc-=G*1.9*cgH/kI;                        // Leertaste = Hinterradbremse drückt die Front runter
      car.pitchV+=acc*dt;car.pitch+=car.pitchV*dt;
      if(car.pitch<=0){                                        // Aufsetzen: Impuls in Gabel + Heben
        spPitch.v+=car.pitchV*1.15;spHeave.v+=car.pitchV*0.45;
        puff(car.x+xf*Math.cos(car.yaw),0.10,car.z-xf*Math.sin(car.yaw),0.5);
        car.pitch=0;car.pitchV=0;}
      else if(car.pitch>1.25){car.crash=1;car.crashT=0;car.crashS=(car.steer>=0?1:-1);}
    }
    // ── STOPPIE: gespiegelt um den VORDERRAD-Kontakt ──
    if(car.pitch===0){
      const liftB=G*wf/Math.max(0.15,cgH);
      const decel=brk+ph.dragK*car.v*Math.abs(car.v);
      if(car.pitchS<=0&&decel>liftB&&car.v>3){car.pitchS=0.0001;car.pitchSV=0.08;}
      if(car.pitchS>0){
        const kS=(wf*wf+cgH*cgH)*1.18;
        const c=Math.cos(car.pitchS),s=Math.sin(car.pitchS);
        let acc=(decel*(cgH*c+wf*s)-G*(wf*c-cgH*s))/kS;
        if(input.brake===0)acc-=G*0.8*cgH/kS;
        car.pitchSV+=acc*dt;car.pitchS=Math.min(0.55,car.pitchS+car.pitchSV*dt);
        if(car.pitchS<=0||car.v<1.2){spPitch.v-=Math.max(0,car.pitchSV)*0.9;car.pitchS=0;car.pitchSV=0;}
      }
    }else{car.pitchS=0;car.pitchSV=0;}
  }
  // ── Gieren: mit gehobener Front lenkt das Vorderrad NICHTS ──
  let yT=car.v*Math.tan(car.steer)/L;
  yT*=Math.max(0,1-car.pitch*2.6);
  const phiMax=Math.atan(P.grip)*1.04,yMax=Math.tan(phiMax)*G/Math.max(Math.abs(car.v),2.4);
  car.slide=0;
  if(Math.abs(yT)>yMax){car.slide=Math.min(1,(Math.abs(yT)-yMax)/yMax*0.7);yT=Math.sign(yT)*yMax;
    car.v*=(1-car.slide*0.35*dt);}
  if(input.hand&&car.speed>2.2&&car.pitch<=0.02){yT*=1.35;car.slide=Math.max(car.slide,0.85);}
  car.yawRate+=(yT-car.yawRate)*Math.min(1,dt*7.5);
  car.yaw+=car.yawRate*dt;
  const cy=Math.cos(car.yaw),sy=Math.sin(car.yaw);
  car.x+=car.v*cy*dt;car.z+=-car.v*sy*dt;
  car.speed=Math.abs(car.v);
  // Schräglage (Kurvengleichgewicht), gefedert → Flick-Charakter aus der Dämpfung
  let leanT=-Math.atan2(car.v*car.yawRate,G);
  leanT=Math.max(-1.05,Math.min(1.05,leanT));
  if(!car.crash)spLean.step(leanT*90,90,P.damping*1.1,dt);
  // Federung (kleiner Hub der gefederten Masse) — der Wheelie läuft NICHT hierüber
  const mP=Math.max(-10,Math.min(10,car.aLong))*(cgH/L)*2.3;
  spPitch.step(mP,P.springRate,P.damping,dt);
  spHeave.step(-Math.abs(car.aLong)*0.05-car.speed*0.02,P.springRate*1.3,P.damping*1.2,dt);
  const idle=(car.speed<0.05)?(Math.sin(t*46)*0.0022+Math.sin(t*29)*0.0012):0;
  const hv=spHeave.x+idle,sp2=Math.sin(spPitch.x);                // Feder-Zustand → Hübe an den Achsen
  federung(sp2*curD.fAx+hv,sp2*curD.rAx+hv);                     // Gabel taucht · Schwinge arbeitet
  // ── Fahrzeuglage: Pitch dreht das GANZE Motorrad um die jeweilige RADACHSE.
  //    (Nicht um den Kontaktpunkt: das Rad ist rund — es rollt unter der Drehung
  //    weiter, der Kontakt wandert mit, die Achse bleibt auf Radhöhe fixiert.)
  //    Kompensation Δ=p0−Rz·p0 wird im Gier/Lean-Rahmen angewandt → bei θ=0
  //    exakt identisch zum bisherigen Verhalten, kein Seiteneffekt auf die Schräglage.
  const th=car.pitch>0?car.pitch:-car.pitchS;
  const px=th>=0?xr:xf,pyv=th>=0?P.radRh:P.radRv;
  vehicle.rotation.y=car.yaw;vehicle.rotation.x=spLean.x;vehicle.rotation.z=th;
  const cth=Math.cos(th),sth=Math.sin(th),cph=Math.cos(spLean.x),sph=Math.sin(spLean.x);
  const dxp=px*(1-cth)+pyv*sth,dyp=pyv*(1-cth)-px*sth;
  vehicle.position.x=car.x+dxp*cy+dyp*sph*sy;
  vehicle.position.y=dyp*cph;
  vehicle.position.z=car.z-dxp*sy+dyp*sph*cy;
  // Räder: Front dreht in der Luft aus · Heck spinnt beim Burnout
  const wR=car.v/Math.max(0.1,P.radRh)+(car.burn>0?car.burn*30:0);
  car.wheelAng+=wR*dt;
  const wTgt=car.v/Math.max(0.1,P.radRv);
  if(car.pitch>0.01)car.wFront*=Math.exp(-0.22*dt);else car.wFront=wTgt;
  car.wheelAngV+=car.wFront*dt;
  if(REAR)REAR.spin.rotation.z=-car.wheelAng;
  if(FRONT){FRONT.spin.rotation.z=-car.wheelAngV;FRONT.steer.rotation.y=car.steer;}
  key.position.set(car.x+5,9,car.z+4);key.target.position.set(car.x,0,car.z);key.target.updateMatrixWorld();
}
function updateTrack(dt){
  const cy=Math.cos(car.yaw),sy=Math.sin(car.yaw);
  track.wheel.forEach((w,wi)=>{
    const lx=(wi===0)?curD.fAx:curD.rAx;
    const wx=car.x+lx*cy,wz=car.z-lx*sy;
    let inten=0;const rear=(wi===1);
    if(rear)inten=(car.pitchS>0.03)?0:Math.max(car.slide*0.9,car.burn*0.95,(input.hand&&car.speed>2)?0.9:0);
    else inten=(car.pitch>0.02)?0:((input.brake>0&&car.speed>3.5)?Math.min(1,(car.speed-3.5)/11):car.slide*0.4);
    if(rear&&car.burn>0.3&&car.speed<0.8&&Math.random()<0.55)puff(wx,0.06,wz,car.burn);
    if(inten>0.16&&car.speed>0.8){
      if(w.had)emitSkid(w.px,w.pz,wx,wz,0.05+inten*0.02,0.09-inten*0.045);
      w.px=wx;w.pz=wz;w.had=true;
      if(rear&&inten>0.62&&Math.random()<(input.hand?0.7:0.35))puff(wx,0.06,wz,inten);
    }else w.had=false;});
  for(const c of track.cones){const u=c.userData;
    const dx=c.position.x-car.x,dz=c.position.z-car.z,d=Math.hypot(dx,dz);
    const hitR=0.55+0.5*u.sc;
    if(d<hitR&&car.speed>0.6&&!u.down){
      const push=Math.min(9,2+car.speed*0.9)/u.sc;
      u.v=[dx/d*push+(Math.random()-.5),dz/d*push+(Math.random()-.5)];
      u.axis.set(-dz/d,0,dx/d).normalize();u.down=true;}
    if(u.down){c.position.x+=u.v[0]*dt;c.position.z+=u.v[1]*dt;
      u.v[0]*=(1-2.4*dt);u.v[1]*=(1-2.4*dt);
      if(u.ang<Math.PI/2){u.ang=Math.min(Math.PI/2,u.ang+dt*5.5);
        c.setRotationFromAxisAngle(u.axis,u.ang);}
      c.position.y=Math.sin(Math.min(u.ang,Math.PI/2))*0.05*u.sc;}}
}
// ── Verfolgerkamera ──
const camOrb={az:Math.PI,el:0.34,dist:6.8,follow:true};
function lerpAngle(a,b,t){let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return a+d*t;}
function updateChaseCam(dt,userOrbit){
  const behind=Math.atan2(Math.sin(car.yaw),-Math.cos(car.yaw));
  if(camOrb.follow&&!userOrbit)camOrb.az=lerpAngle(camOrb.az,Math.PI-car.yaw,Math.min(1,dt*3.2));
  const ce=Math.cos(camOrb.el);
  cam.position.set(car.x+Math.cos(camOrb.az)*ce*camOrb.dist,0.9+Math.sin(camOrb.el)*camOrb.dist,car.z+Math.sin(camOrb.az)*ce*camOrb.dist);
  cam.lookAt(car.x,0.85,car.z);}
// ════════════════════════════════════════════════════════════════════
// MODUS-WECHSEL Werkstatt ⇄ Fahren
// ════════════════════════════════════════════════════════════════════
let mode='werkstatt';
const OVL='#brand,#lehren,#ctl,#leg,#hint';
const hud=document.getElementById('hud');
function enterDrive(){
  mode='fahren';
  document.querySelectorAll(OVL).forEach(e=>e.style.display='none');
  hud.style.display='flex';
  ground.visible=true;grid.visible=false;
  oc._savP=cam.position.clone();oc._savT=oc.target.clone();oc.enabled=false;
  Object.assign(car,{x:0,z:0,yaw:0,v:0,yawRate:0,steer:0,wheelAng:0,wheelAngV:0,speed:0,aLong:0,slide:0,
    pitch:0,pitchV:0,pitchS:0,pitchSV:0,tload:0,bload:0,thrPrev:0,brkPrev:0,burn:0,crash:0,crashT:0,crashS:1,wFront:0});
  for(const s of[spPitch,spHeave,spLean]){s.x=0;s.v=0;}
  vehicle.position.set(0,0,0);vehicle.rotation.set(0,0,0);
  if(FRONT)FRONT.steer.rotation.y=0;
  federung(0,0);
  resetTrack();
  camOrb.az=Math.PI-car.yaw;camOrb.el=0.34;camOrb.dist=6.8;
  updateChaseCam(1,false);}
function exitDrive(){
  mode='werkstatt';
  document.querySelectorAll(OVL).forEach(e=>e.style.display='');
  hud.style.display='none';
  ground.visible=false;grid.visible=true;
  vehicle.position.set(0,0,0);vehicle.rotation.set(0,0,0);
  if(FRONT)FRONT.steer.rotation.y=0;
  federung(0,0);
  if(FRONT)FRONT.steer.rotation.y=0;
  key.position.set(4,8,3.5);key.target.position.set(0,0,0);key.target.updateMatrixWorld();
  oc.enabled=true;if(oc._savP){cam.position.copy(oc._savP);oc.target.copy(oc._savT);}
  oc.update();}
document.getElementById('start').onclick=enterDrive;
// ── Tastatur ──
const keys={};
addEventListener('keydown',e=>{
  if(e.code==='Escape'&&mode==='fahren'){exitDrive();return;}
  if(e.code==='KeyK'&&mode==='werkstatt'){kinB.click();return;}
  if(e.code==='KeyP'&&mode==='werkstatt'){
    const names=Object.keys(PRESETS);const cur=[...pdiv.children].findIndex(c=>c.classList.contains('on'));
    const nx=(cur+1)%names.length;pdiv.children[nx].click();return;}
  if(mode==='werkstatt'&&/^Digit[1-7]$/.test(e.code)){
    const ord=['frame','joints','cal','pkg','rad','body','fahrer'];
    const k=ord[parseInt(e.code.slice(5))-1];show[k]=!show[k];applyVis();syncLayerButtons();return;}
  keys[e.code]=true;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.code]=false;});
function readKeys(){
  input.steer=(keys['KeyA']||keys['ArrowLeft']?1:0)-(keys['KeyD']||keys['ArrowRight']?1:0);
  input.throttle=(keys['KeyW']||keys['ArrowUp'])?1:0;
  input.brake=(keys['KeyS']||keys['ArrowDown'])?1:0;
  input.hand=!!keys['Space'];}
// Verfolgerkamera: Maus zieht Blick, Rad zoomt
let dragCam=false,lcx=0,lcy=0;
R.domElement.addEventListener('pointerdown',e=>{if(mode!=='fahren')return;dragCam=true;camOrb.follow=false;lcx=e.clientX;lcy=e.clientY;});
addEventListener('pointermove',e=>{if(!dragCam||mode!=='fahren')return;
  camOrb.az+=(e.clientX-lcx)*0.006;camOrb.el=Math.min(1.2,Math.max(0.06,camOrb.el+(e.clientY-lcy)*0.005));lcx=e.clientX;lcy=e.clientY;});
addEventListener('pointerup',()=>{dragCam=false;camOrb.follow=true;});
R.domElement.addEventListener('wheel',e=>{if(mode!=='fahren')return;e.preventDefault();
  camOrb.dist=Math.min(15,Math.max(3.2,camOrb.dist*(1+Math.sign(e.deltaY)*0.09)));},{passive:false});
// ════════════════════════════════════════════════════════════════════
// LOOP
// ════════════════════════════════════════════════════════════════════
const oc=new MiniOrbit(cam,R.domElement);
const clock=new THREE.Clock();let simT=0,steerDemo=0;
function animate(){requestAnimationFrame(animate);
  const dt=Math.min(1/30,clock.getDelta());simT+=dt;const t=simT;
  if(mode==='fahren'){
    readKeys();updateVehicle(dt,t);updateTrack(dt);updateSmoke(dt);updateChaseCam(dt,dragCam);
    document.getElementById('spd').textContent=Math.round(car.speed*12);
    document.getElementById('lean').textContent=Math.round(Math.abs(spLean.x)*180/Math.PI)+'°';
    document.getElementById('wst').textContent=car.crash?'ÜBERSCHLAG!':(car.pitch>0.035?'WHEELIE '+Math.round(car.pitch*180/Math.PI)+'°':(car.pitchS>0.03?'STOPPIE':(car.burn>0.25?'BURNOUT':'')));
  }else{
    oc.update();
    const tgt=kin?Math.sin(t*0.85)*0.42:0;steerDemo+=(tgt-steerDemo)*0.07;
    if(FRONT)FRONT.steer.rotation.y=steerDemo;
    const idF=Math.sin(t*44)*0.0016+Math.sin(t*27)*0.0009;      // Standgas-Atmen
    federung(idF,idF*0.8+Math.sin(t*31)*0.0006);                //  … durch die Kinematik
  }
  R.render(scene,cam);}
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);});
rebuild();
animate();
} finally {
__THREE.ColorManagement.enabled = __cm;
}
return window;
}
