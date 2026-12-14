// DIE BÜHNE DES ENTWURFS aufzug — GESCHRIEBEN von `werkbank entwurf einbau aufzug` aus artifacts/entwurf/aufzug/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: fachwerk-core.js AUFZUG (wirt.kern).
// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).
import * as __THREE from "three/webgpu";
export const KERN = {"entwurf":"aufzug","datei":"fachwerk-core.js","ns":"AUFZUG","namen":["VENTK","folgeSchritt","planFahrt","planEval","derive","evalLehren","CULTURES","P","PRESETS","PARAMS","AUSBAU","epocheStufe","stoffDerStufe","stoffDerSchicht","stoffStufeHaelt","teile","build"]};
// DIE WAHL DER SEITE (entwurfWahl): Nebenlichter, Grund, Nebel, Auge und Umgebung als Zahlen an die EINE Bühne der Hülle (B.wahl) — der
// Entwurf trägt keine eigene Szene; das Studio stellt das Werk des Bauers auf die Bühne der Welt
export const WAHL = {"neben":[{"wer":"fill","anteil":0.333,"richtung":[-0.718,0.472,-0.513],"farbe":"#4f8fa6"},{"wer":"rim","anteil":0.229,"richtung":[-0.336,0.291,0.896],"farbe":"#6fd0e8"}],"grund":null,"hinter":"#070b10","nebel":{"dichte":0.008,"beta":0.001,"farbe":"#070b10","abstand":13.3},"auge":{"kurve":"ACESFilmic","ev":0.057,"karte":2.39,"anzeige":0.518},"umgebung":{"staerke":3}};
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
const { VENTK, folgeSchritt, planFahrt, planEval, derive, evalLehren, CULTURES, P, PRESETS, PARAMS, AUSBAU, epocheStufe, stoffDerStufe, stoffDerSchicht, stoffStufeHaelt, teile, build } = __k;
// r128 → three/webgpu (Migration r152/r155): der Renderer ist der des Wirts, Encoding heißt Farbraum, Legacy-Licht trägt × π
const __pi = (C) => class extends C { constructor(...a) { super(...a); this.intensity *= Math.PI; } }; // prettier-ignore
const __T = Object.assign({}, __THREE, { WebGLRenderer: tausch.WebGPURenderer, sRGBEncoding: __THREE.SRGBColorSpace, LinearEncoding: __THREE.LinearSRGBColorSpace, DirectionalLight: __pi(__THREE.DirectionalLight), HemisphereLight: __pi(__THREE.HemisphereLight), AmbientLight: __pi(__THREE.AmbientLight) }, tausch); // prettier-ignore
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
// r128: animate() zeichnet EINMAL (die Schleife ist die des Wirts); Farben wie vor r139, ohne ColorManagement (Hex ist linear)
const requestAnimationFrame = () => 0, cancelAnimationFrame = () => {};
const __cm = __THREE.ColorManagement.enabled;
__THREE.ColorManagement.enabled = false;
try {
const scene=new THREE.Scene();scene.background=new THREE.Color(0x070b10);scene.fog=new THREE.FogExp2(0x070b10,0.008);
const cam=new THREE.PerspectiveCamera(34,innerWidth/innerHeight,0.1,400);cam.position.set(7.5,4.5,10.5);
const R=new THREE.WebGLRenderer({antialias:true});R.setSize(innerWidth,innerHeight);R.setPixelRatio(Math.min(devicePixelRatio,2));
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.04;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;document.body.appendChild(R.domElement);

// ── leichte Studio-Env (wie in der Fahrzeug-Basis) ──
(function(){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#8497a8');g.addColorStop(.45,'#3c4a58');g.addColorStop(1,'#080c12');
x.fillStyle=g;x.fillRect(0,0,1024,512);
x.fillStyle='rgba(255,255,255,.32)';x.fillRect(120,40,160,70);x.fillRect(620,30,150,64);
const t=new THREE.CanvasTexture(c);const p=new THREE.PMREMGenerator(R);scene.environment=p.fromEquirectangular(t).texture;t.dispose();})();

// ── Licht ──
scene.add(new THREE.HemisphereLight(0x7a8da0,0x0c1016,0.55));
const key=new THREE.DirectionalLight(0xffffff,2.4);key.position.set(7,12,6);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);key.shadow.bias=-0.0001;
Object.assign(key.shadow.camera,{left:-9,right:9,top:26,bottom:-4,far:80});scene.add(key);scene.add(key.target);
const fill=new THREE.DirectionalLight(0x4f8fa6,0.8);fill.position.set(-7,6,-5);scene.add(fill);
const rim=new THREE.DirectionalLight(0x6fd0e8,0.55);rim.position.set(-3,4,8);scene.add(rim);

// ── Materialien (geteilt, nie disposen) ──
const M={
  hard : new THREE.MeshBasicMaterial({color:0x6fd0e8}),
  joint: new THREE.MeshBasicMaterial({color:0xffb24a}),
  steel: new THREE.MeshStandardMaterial({color:0x55677a,roughness:0.45,metalness:0.85,envMapIntensity:1.2}),
  rail : new THREE.MeshStandardMaterial({color:0xb4c0cc,roughness:0.3,metalness:0.85,envMapIntensity:1.6}),
  alu  : new THREE.MeshStandardMaterial({color:0x9aa3ad,roughness:0.42,metalness:0.7,envMapIntensity:1.2}),
  edel : new THREE.MeshStandardMaterial({color:0xc8ccd2,roughness:0.32,metalness:0.92,envMapIntensity:1.8}),
  panel: new THREE.MeshPhysicalMaterial({color:0xc8ccd2,roughness:0.42,metalness:0.55,clearcoat:0.6,clearcoatRoughness:0.15,envMapIntensity:1.6}),
  holz : new THREE.MeshStandardMaterial({color:0x6b4a2f,roughness:0.62,metalness:0.05,envMapIntensity:0.6}),
  brass: new THREE.MeshStandardMaterial({color:0xb08d3e,roughness:0.28,metalness:0.95,envMapIntensity:2.0}),
  glass: new THREE.MeshPhysicalMaterial({color:0x0a0f18,metalness:0,roughness:0.02,transparent:true,opacity:0.35,clearcoat:1,envMapIntensity:3.0,side:THREE.DoubleSide}),
  glasS: new THREE.MeshPhysicalMaterial({color:0x24404c,metalness:0,roughness:0.05,transparent:true,opacity:0.16,clearcoat:1,envMapIntensity:2.0,side:THREE.DoubleSide,depthWrite:false}),
  schacht:new THREE.MeshStandardMaterial({color:0x2a3340,roughness:0.9,metalness:0.05,transparent:true,opacity:0.12,side:THREE.DoubleSide,depthWrite:false}),
  // Decke und Lobby-Rückwand sind Körper mit zwei Seiten — die Welt dreht das Werk auf das Azimut des Fotos und sieht sie auch von hinten
  beton: new THREE.MeshStandardMaterial({color:0x353c46,roughness:0.92,metalness:0.05,side:THREE.DoubleSide}),
  betonH:new THREE.MeshStandardMaterial({color:0x3f4854,roughness:0.9,metalness:0.05,side:THREE.DoubleSide}),
  kabBoden:new THREE.MeshStandardMaterial({color:0x2e3138,roughness:0.55,metalness:0.15}),
  decke: new THREE.MeshStandardMaterial({color:0xdfe3e8,roughness:0.7,metalness:0.05}),
  lichtK:new THREE.MeshStandardMaterial({color:0xeef4ff,emissive:0xcfe4ff,emissiveIntensity:1.3,roughness:0.3}),
  lichtG:new THREE.MeshBasicMaterial({color:0x4ec98a}),
  riemen:new THREE.MeshStandardMaterial({color:0x232629,roughness:0.5,metalness:0.15,envMapIntensity:0.7}),
  seilAra:new THREE.MeshStandardMaterial({color:0x1d2024,roughness:0.6,metalness:0.2,envMapIntensity:0.6}),
  kabel:new THREE.MeshStandardMaterial({color:0x2c3036,roughness:0.85,metalness:0.1}),
  notgelb:new THREE.MeshBasicMaterial({color:0xf2c14e}),
  fuge:new THREE.MeshStandardMaterial({color:0x14181d,roughness:0.9}),
  holzB:new THREE.MeshStandardMaterial({color:0x5c4128,roughness:0.62}),
  stein:new THREE.MeshPhysicalMaterial({color:0x2a2f36,roughness:0.18,metalness:0.05,clearcoat:0.5}),
  riffel:new THREE.MeshStandardMaterial({color:0x9aa2aa,roughness:0.55,metalness:0.75}),
  lichtW:new THREE.MeshStandardMaterial({color:0xffe6c0,emissive:0xffd9a0,emissiveIntensity:1.2,roughness:0.3}),
  ggw  : new THREE.MeshStandardMaterial({color:0x3a536a,roughness:0.35,metalness:0.9,envMapIntensity:1.4}),
  platte:new THREE.MeshStandardMaterial({color:0x4c5866,roughness:0.5,metalness:0.7,envMapIntensity:1.0}),
  motor: new THREE.MeshStandardMaterial({color:0x3a536a,roughness:0.35,metalness:0.9,envMapIntensity:1.4}),
  puffer:new THREE.MeshStandardMaterial({color:0xc7a11a,roughness:0.5,metalness:0.3}),
  trim : new THREE.MeshStandardMaterial({color:0x14161e,roughness:0.6,metalness:0.2}),
  mirror:new THREE.MeshPhysicalMaterial({color:0xdfe6ee,metalness:1,roughness:0.04,envMapIntensity:3.0}),
  seil : new THREE.MeshStandardMaterial({color:0x8a929c,roughness:0.35,metalness:0.8,envMapIntensity:1.2}),
  neg  : new THREE.MeshBasicMaterial({color:0xff5a7a,transparent:true,opacity:0.13,side:THREE.DoubleSide,depthWrite:false}),
  negB : new THREE.MeshBasicMaterial({color:0xff5a7a,transparent:true,opacity:0.045,side:THREE.DoubleSide,depthWrite:false}),
};
// DIE STOFFE DER STUFE — die Rollen der Tafel (stoffDerStufe) auf die Materialien der Seite: M_HEUTE ist der Stoff von heute, M_ALT die
// früheren Stoffe in den Tönen der Wirt-Tafel (fachwerk AUFZUG_STOFF, sRGB → linear für three r128: holz 8a6a4a · hanf b8a27a · eisen
// 4a4c50 · ziegel b4705a). Die Stufe tauscht die Materialien der Rollen; Kabine, Seile, Grund und Schicht der Hebe lesen dieselbe Tafel.
const M_HEUTE={...M};
const M_ALT={
  holz  : new THREE.MeshStandardMaterial({color:0x412511,roughness:0.85,metalness:0}),
  hanf  : new THREE.MeshStandardMaterial({color:0x7a5c32,roughness:0.9,metalness:0}),
  eisen : new THREE.MeshStandardMaterial({color:0x111214,roughness:0.6,metalness:0.6,envMapIntensity:0.8}),
  ziegel: new THREE.MeshStandardMaterial({color:0x74291a,roughness:0.9,metalness:0,side:THREE.DoubleSide}),
};
const M_ROLLE={rahmen:['steel'],schiene:['rail'],blech:['edel','panel'],alu:['alu'],gewicht:['ggw'],platte:['platte'],antrieb:['motor'],puffer:['puffer'],
  seil:['seil','seilAra','riemen'],boden:['kabBoden'],beton:['beton'],schachtwand:['schacht'],schachtglas:['glasS'],vorraum:['beton'],vorwand:['betonH']};
function MS(s){return M_ALT[s]||M_HEUTE[M_ROLLE[s][0]];}
function stoffeDerStufe(){const S=stoffDerStufe(P),b=stoffStufeHaelt(P);if(b)console.error(b);
  for(const r in M_ROLLE)for(const k of M_ROLLE[r])M[k]=S[r]===r?M_HEUTE[k]:M_ALT[S[r]];}
// die Schicht name von build(P) als Körper, jede Kiste im Stoff ihrer Stufe (stoffDerSchicht) — Grund, Schacht, Hebe, Gitter, Haus,
// Lobby, Stele und Zarge zeichnet die Seite nur so
function schichtZeichnen(name,ebene){const A=GEST[name],out=[];
  for(let k=0;k<A.length;k+=6){const m=reg(ebene||'haut',Bq(A,k,MS(stoffDerSchicht(name,k/6,P))));gRoot.add(m);out.push(m);}
  return out;}

// ── Geometrie-Helfer (wie in der Fahrzeug-Basis) ──
function box(w,h,d,m){const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);me.castShadow=true;me.receiveShadow=true;return me;}
function B(cx,cy,cz,hw,hh,hd,m,rotX){const me=box(hw*2,hh*2,hd*2,m);me.position.set(cx,cy,cz);if(rotX)me.rotation.x=rotX;return me;}
function cyl(rt,rb,h,m,seg){const me=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||24),m);me.castShadow=true;me.receiveShadow=true;return me;}
function C(cx,cy,cz,axis,r,len,m,seg){const me=cyl(r,r,len,m,seg||20);
  if(axis==='z')me.rotation.x=Math.PI/2;else if(axis==='x')me.rotation.z=Math.PI/2;me.position.set(cx,cy,cz);return me;}
function dot(p,m,r){const me=new THREE.Mesh(new THREE.SphereGeometry(r||0.024,14,10),m);me.position.set(p[0],p[1],p[2]);return me;}
function seg2(a,b,m){const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(...b)]);return new THREE.Line(g,m);}
function polyline(pts,m){const g=new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(...p)));return new THREE.Line(g,m);}
function torusX(r,t,m){const me=new THREE.Mesh(new THREE.TorusGeometry(r,t,10,40),m);me.rotation.y=Math.PI/2;return me;}
function cylBetween(a,b,r,m){const A=new THREE.Vector3(...a),Bv=new THREE.Vector3(...b);const d=new THREE.Vector3().subVectors(Bv,A);const len=d.length()||0.001;
  const me=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,10),m);me.position.copy(A).addScaledVector(d,0.5);
  me.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());me.castShadow=true;return me;}

// ── Text-Label als Sprite (für Maßlinien & Gelenke) ──
function label(text,hex,scale){scale=scale||0.42;
  const fs=46,pad=10;const cv=document.createElement('canvas');const cx=cv.getContext('2d');
  cx.font=`600 ${fs}px ui-monospace,Menlo,monospace`;const w=cx.measureText(text).width;
  cv.width=w+pad*2;cv.height=fs+pad*2;cx.font=`600 ${fs}px ui-monospace,Menlo,monospace`;
  cx.fillStyle='rgba(7,11,16,.78)';const rr=11;cx.beginPath();
  cx.moveTo(rr,0);cx.arcTo(cv.width,0,cv.width,cv.height,rr);cx.arcTo(cv.width,cv.height,0,cv.height,rr);
  cx.arcTo(0,cv.height,0,0,rr);cx.arcTo(0,0,cv.width,0,rr);cx.fill();
  cx.fillStyle=hex;cx.textBaseline='middle';cx.fillText(text,pad,cv.height/2+2);
  const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearFilter;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));
  sp.scale.set(cv.width/cv.height*scale,scale,1);sp.renderOrder=999;return sp;}


// ── Ebenen ──
const show={frame:false,joints:false,cal:true,pkg:false,seile:true,haut:true,neg:false,luft:false};
const LREG={frame:[],joints:[],cal:[],pkg:[],seile:[],haut:[],neg:[],luft:[]};
function reg(key,obj){LREG[key].push(obj);return obj;}
// DAS WERK DER SEITE (userData.werk, wie Maske und Bühne es lesen) ist gRoot, Grund und Gitter liegen daneben in gGrund — die Wände des
// Schachts (0,14 × 21 m) und die Lobby-Rückwand (0,08 × 4,8 m) sind Platten, die die Regel ohne Erklärung (dünn < 2 % der Größe) als Schild verwarf
const gRoot=new THREE.Group();gRoot.userData.werk=true;scene.add(gRoot);
const gGrund=new THREE.Group();scene.add(gGrund);
let gKab=null,gGgw=null,DER=derive(P),GEST=build(P);
let carDoors=null,landDoors=[],ROPES={list:[],kab:[],ggw:[]},SPIN=[],INDIC=null,wallMeshes=[],AMPELN=[],FANS=[],LOCKS=[],LUFTQ=null,KABEL=null,KOMPQ=[];
let schachtSolid=false;
stoffeDerStufe();

function clearGroup(g){for(let i=g.children.length-1;i>=0;i--){const c=g.children[i];g.remove(c);
  c.traverse(o=>{if(o.geometry)o.geometry.dispose();
    if(o.isInstancedMesh)o.dispose();                                                       // Instanzpuffer (Sternenhimmel) freigeben
    if(o.isSprite&&o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}
    if(o.material&&o.material.userData&&o.material.userData.keep)return;                    // Werkstoff-Kachel: geteilt, NIE disposen (PHYTOGENESIS-Lektion)
    if(o.material&&o.material.map&&o.material.map.isCanvasTexture&&!o.isSprite){o.material.map.dispose();o.material.dispose();}});}}

// ════════════════════════════════════════════════════════════════════
// 2 · DER RAHMEN — Skelett aus Schienen, Jochen, Portalen
// ════════════════════════════════════════════════════════════════════
// der Quader k einer Schicht von build(P) als Körper — die Seite zeichnet Grund, Schacht, Lobbys und Portale nur aus diesen Zahlen
function Bq(a,k,m){return B(a[k],a[k+1],a[k+2],a[k+3],a[k+4],a[k+5],m);}
function buildGrund(D){
  const hx=GEST.grube[3],hz=GEST.grube[5];
  const sh=new THREE.Shape();sh.moveTo(-30,-30);sh.lineTo(30,-30);sh.lineTo(30,30);sh.lineTo(-30,30);sh.lineTo(-30,-30);
  const hole=new THREE.Path();hole.moveTo(-hx,-hz);hole.lineTo(-hx,hz);hole.lineTo(hx,hz);hole.lineTo(hx,-hz);hole.lineTo(-hx,-hz);
  sh.holes.push(hole);
  const gm=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({color:0x0a0f15,roughness:0.55,metalness:0.4,envMapIntensity:1.2}));
  gm.rotation.x=-Math.PI/2;gm.receiveShadow=true;gGrund.add(gm);
  const grid=new THREE.GridHelper(60,60,0x1c3340,0x0f1820);grid.position.y=0.002;grid.material.opacity=0.35;grid.material.transparent=true;gGrund.add(grid);
  schichtZeichnen('grube');                                                     // Grubenboden
}
function buildSchacht(D){
  wallMeshes=schichtZeichnen('schacht');                                         // Wand links · rechts · hinten (geschlossen)
  for(const w of wallMeshes)w.castShadow=false;
  // Frontwand (Türwand) — segmentiert um die Portale; beim Durchlader dieselbe hinten
  for(const m of schichtZeichnen('front'))m.castShadow=false;
  // die Hebe-Technik der Epoche (Ladebalken, Haspel, Tretrad, Wasserkasten, Winde), das Gitter des Schachts, Kesselhaus und Maschinenhaus
  schichtZeichnen('hebe');schichtZeichnen('gitter');schichtZeichnen('haus');
}
function buildLobbys(D){const wt=0.14,sb=P.schachtB,st=P.schachtT,tE=D.tEff,ruf=GEST.stele.length>0;
  for(const m of schichtZeichnen('lobby'))m.receiveShadow=true;                  // Platte · Rückwand (erst mit Tür)
  schichtZeichnen('stele');                                                      // Ruftableau-Stele (erst mit Strom)
  for(let i=0;i<P.etagen;i++){const y=D.floors[i];
    const big=label(i===0?'EG':String(i),'#6fd0e8',1.0);big.position.set(-(sb/2)*0.55-0.4,y+1.60,st/2+wt+2.58);gRoot.add(reg('haut',big));
    if(ruf){gRoot.add(reg('haut',dot([tE/2+0.55,y+1.00,st/2+wt+0.33],M.lichtK,0.016)));
      gRoot.add(reg('haut',dot([tE/2+0.55,y+1.08,st/2+wt+0.33],M.lichtK,0.016)));}
    const sm=label(i===0?'EG':String(i),'#cdd8e2',0.30);sm.position.set(-(tE/2+0.36),y+2.30,st/2+wt+0.04);gRoot.add(reg('haut',sm));
  }
}
function buildLanding(D){const st=P.schachtT,tE=D.tEff,tH=D.tH;landDoors=[];AMPELN=[];
  schichtZeichnen('zarge');                                                      // Zargen · Sturz · Schwelle
  if(!epocheStufe(P).tuer)return;                                                // Schachttüren erst mit der Stufe, die sie trägt
  for(let i=0;i<P.etagen;i++){const y=D.floors[i];
    for(const sd of(D.durch?[1,-1]:[1])){const zp=sd*(st/2-0.045);
      const pw=tE/2+0.02;
      const L=reg('haut',B(-tE/4,y+tH/2,zp,pw/2,tH/2,0.017,M.edel));gRoot.add(L);
      const Rp=reg('haut',B( tE/4,y+tH/2,zp,pw/2,tH/2,0.017,M.edel));gRoot.add(Rp);
      landDoors.push({L:L,R:Rp,y:y});
      const lv=B(tE/2+0.085,y+tH-0.14,sd*(st/2-0.058),0.062,0.011,0.011,M.rail);                 // Riegelhebel (EN 5.3.9.1)
      gRoot.add(reg('haut',lv));LOCKS.push({y:y,lever:lv});
      gRoot.add(reg('haut',B(tE/2+0.145,y+tH-0.175,sd*(st/2-0.058),0.010,0.026,0.012,M.steel)));   // Schließblech
      const ax=-Math.min(tE/2+0.30,P.schachtB/2-0.06);                                           // Ampel rot/gruen — nie in der Wand
      const rd=dot([ax,y+2.02,sd*(st/2+0.05)],M.puffer,0.020);
      const gn=dot([ax,y+1.94,sd*(st/2+0.05)],M.lichtG,0.020);
      gRoot.add(reg('haut',rd));gRoot.add(reg('haut',gn));AMPELN.push({y,rd,gn});
    }
  }
}
function buildFrame(D){const sb=P.schachtB,st=P.schachtT,Ht=D.Ht,gb=P.grube,tE=D.tEff,tH=D.tH;
  const lineM=new THREE.LineBasicMaterial({color:0x4f8fa6,transparent:true,opacity:0.75});
  const ghM  =new THREE.LineBasicMaterial({color:0x7aa0c0,transparent:true,opacity:0.9});
  for(const sx of[-1,1])for(const sz of[-1,1])gRoot.add(reg('frame',seg2([sx*sb/2,-gb,sz*st/2],[sx*sb/2,Ht,sz*st/2],lineM)));
  const ring=y=>gRoot.add(reg('frame',polyline([[-sb/2,y,-st/2],[sb/2,y,-st/2],[sb/2,y,st/2],[-sb/2,y,st/2],[-sb/2,y,-st/2]],lineM)));
  ring(-gb);ring(Ht);for(let i=0;i<P.etagen;i++)ring(D.floors[i]);
  for(const sx of[-1,1])for(const rz of D.railZ){                                  // Führungsschienen als helle Linien
    gRoot.add(reg('frame',seg2([sx*D.xr,-gb+0.1,rz],[sx*D.xr,Ht-0.15,rz],ghM)));
    for(let y=0.4;y<Ht-0.5;y+=1.8)
      gRoot.add(reg('frame',seg2([sx*D.xr,y,rz],[sx*sb/2,y,rz],lineM)));}          // Schienenbügel Kabine
  if(!D.seit)for(const sx of[-1,1]){
    gRoot.add(reg('frame',seg2([sx*D.xg,-gb+0.1,D.zG],[sx*D.xg,Ht-0.15,D.zG],lineM)));
    for(let y=0.4;y<Ht-0.5;y+=1.8)gRoot.add(reg('frame',seg2([sx*D.xg,y+0.9,D.zG],[sx*D.xg,y+0.9,-st/2],lineM)));}
  else for(const zz of[-(D.gw/2+0.07),D.gw/2+0.07])
    gRoot.add(reg('frame',seg2([sb/2-0.10,-gb+0.1,D.zK+zz],[sb/2-0.10,Ht-0.15,D.zK+zz],lineM)));
  for(let i=0;i<P.etagen;i++){const y=D.floors[i];                                  // Tür-Portale
    for(const sd of(D.durch?[1,-1]:[1]))
      gRoot.add(reg('frame',polyline([[-(tE/2+0.10),y,sd*(st/2+0.01)],[-(tE/2+0.10),y+tH+0.10,sd*(st/2+0.01)],[(tE/2+0.10),y+tH+0.10,sd*(st/2+0.01)],[(tE/2+0.10),y,sd*(st/2+0.01)]],ghM)));}
  if(!D.seit){for(const dz of[-0.14,0.14])gRoot.add(reg('frame',seg2([-sb/2,D.yTreib-0.14,D.zG+dz],[sb/2,D.yTreib-0.14,D.zG+dz],lineM)));
    for(const dz of[-0.12,0.12])gRoot.add(reg('frame',seg2([-sb/2,D.yTreib-0.14,D.zK+dz],[sb/2,D.yTreib-0.14,D.zK+dz],lineM)));}
  else for(const e of[-1,1])gRoot.add(reg('frame',seg2([-sb/2,D.yTreib-0.14,D.zK+e*(D.trag.bw/2+0.12)],[sb/2,D.yTreib-0.14,D.zK+e*(D.trag.bw/2+0.12)],lineM)));
  const HP={TREIB:D.tPos,UML:D.uPos,GOV_O:[D.xGov,Ht-0.35,D.zK],GOV_U:[D.xGov,-gb+0.28,D.zK],
    PUF_L:[-D.kbEx*0.30,-gb,D.zK],PUF_R:[D.kbEx*0.30,-gb,D.zK],PUF_G:[0,-gb,D.zG]};
  let ski=0;for(const sx of[-1,1])for(const rz of D.railZ){ski++;HP['SK'+ski+'_O']=[sx*D.xr,Ht-0.15,rz];HP['SK'+ski+'_U']=[sx*D.xr,-gb+0.1,rz];}
  for(const k in HP)gRoot.add(reg('frame',dot(HP[k],M.hard)));
  // Fangrahmen-Skelett (fährt mit der Kabine)
  const kf=new THREE.Group();gKab.add(kf);const kb=D.kbEx,kh=P.kabH;
  kf.add(seg2([-kb/2,-0.24,0],[-kb/2,kh+0.18,0],ghM));kf.add(seg2([kb/2,-0.24,0],[kb/2,kh+0.18,0],ghM));
  kf.add(seg2([-kb/2,-0.24,0],[kb/2,-0.24,0],ghM));kf.add(seg2([-kb/2,kh+0.18,0],[kb/2,kh+0.18,0],ghM));
  reg('frame',kf);
  const gf=new THREE.Group();gGgw.add(gf);                                          // GGW-Skelett
  gf.add(polyline([[-D.gw/2,0,0],[-D.gw/2,D.ggwH,0],[D.gw/2,D.ggwH,0],[D.gw/2,0,0],[-D.gw/2,0,0]],lineM));
  reg('frame',gf);
}

// ════════════════════════════════════════════════════════════════════
// 3 · DIE GELENKE — Freiheitsgrade der Anlage
// ════════════════════════════════════════════════════════════════════
function buildJoints(D){const Ht=D.Ht,gb=P.grube;
  const dofM=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:0.5});
  const dofL=new THREE.LineBasicMaterial({color:0xffd27a,transparent:true,opacity:0.6});
  const r1=D.seit?new THREE.Mesh(new THREE.TorusGeometry(D.trag.rTreib+0.06,0.006,10,40),dofM):torusX(D.trag.rTreib+0.06,0.006,dofM);
  r1.position.set(D.tPos[0],D.tPos[1],D.tPos[2]);gRoot.add(reg('joints',r1));
  const l1=label('DOF: Rotation — Treibscheibe · Traktion µ·α','#ffd27a',0.34);l1.position.set(D.tPos[0],D.tPos[1]+0.55,D.tPos[2]);gRoot.add(reg('joints',l1));
  const r2=D.seit?new THREE.Mesh(new THREE.TorusGeometry(D.trag.rUml+0.05,0.005,10,40),dofM):torusX(D.trag.rUml+0.05,0.005,dofM);
  r2.position.set(D.uPos[0],D.uPos[1],D.uPos[2]);gRoot.add(reg('joints',r2));
  const xh=P.schachtB/2+0.30;                                                       // Hub-DOF: der EINE translatorische Freiheitsgrad
  gRoot.add(reg('joints',seg2([xh,0,D.zK],[xh,D.H,D.zK],dofL)));
  for(const yy of[0,D.H])for(const dy of[0.12])for(const dx of[-0.05,0.05])
    gRoot.add(reg('joints',seg2([xh,yy,D.zK],[xh+dx,yy+(yy===0?dy:-dy),D.zK],dofL)));
  const l2=label('DOF: Hub — 1 Freiheitsgrad (translatorisch)','#ffd27a',0.34);l2.position.set(xh,D.H*0.5,D.zK);gRoot.add(reg('joints',l2));
  gRoot.add(reg('joints',seg2([-D.tEff/2-0.25,D.tH*0.55,P.schachtT/2+0.10],[D.tEff/2+0.25,D.tH*0.55,P.schachtT/2+0.10],dofL)));
  const l3=label('DOF: Türlauf — horizontal · zentralöffnend','#ffd27a',0.32);l3.position.set(0,D.tH*0.55+0.28,P.schachtT/2+0.12);gRoot.add(reg('joints',l3));
  const r3=torusX(0.15,0.004,dofM);r3.position.set(D.xGov,Ht-0.35,D.zK);gRoot.add(reg('joints',r3));
  // fährt mit: Fang + Rollenführungen
  const kj=new THREE.Group();gKab.add(kj);
  for(const sx of[-1,1]){kj.add(dot([sx*D.kbEx/2,-0.26,0],M.joint,0.030));
    for(const yy of[-0.14,P.kabH+0.12])kj.add(dot([sx*(D.kbEx/2+0.02),yy,0],M.joint,0.020));}
  const l4=label('Fangvorrichtung — klemmt die Schiene (Begrenzer löst aus)','#ffd27a',0.30);l4.position.set(0,-0.55,0);kj.add(l4);
  const l5=label('Rollenführung '+(P.schienen===4?'8×':'4×')+' — spielfrei auf der Schiene','#ffd27a',0.28);l5.position.set(0,P.kabH+0.55,0);kj.add(l5);
  reg('joints',kj);
  const gj=new THREE.Group();gGgw.add(gj);
  const l6=label('Gegengewicht — gegenläufig · m = Kabine + q·Q','#ffd27a',0.30);l6.position.set(0,D.ggwH+0.30,0);gj.add(l6);
  reg('joints',gj);
}

// ════════════════════════════════════════════════════════════════════
// 4 · BAUKÖRPER — die Organe: Antrieb, GGW, Puffer, Schienen, Steuerung
// ════════════════════════════════════════════════════════════════════
function buildPkg(D){const sb=P.schachtB,st=P.schachtT,Ht=D.Ht,gb=P.grube;
  const mz=D.seit?D.zK:D.zG, mxT=D.seit?0.30:0;                                                     // Maschinenlage (seitlich: über der Kabine)
  const tb0=D.seit?-0.60:(D.zK+D.zG)/2, tbh=D.seit?(D.xgS/2+0.55):((D.zK-D.zG)/2+0.45);
  for(const so of[-0.34,0.34]){const cx=D.seit?tb0+tbh:so, cz=D.seit?mz+so:tb0;
    const hw=D.seit?tbh:0.05, hd=D.seit?0.05:tbh;
    gRoot.add(reg('pkg',B(cx- (D.seit?tbh:0),D.yTreib+0.17,cz,hw,0.05,hd,M.steel)));               // Maschinenträger (Doppel-T)
    gRoot.add(reg('pkg',B(cx- (D.seit?tbh:0),D.yTreib+0.235,cz,D.seit?hw:0.085,0.012,D.seit?0.085:hd,M.steel)));
    gRoot.add(reg('pkg',B(cx- (D.seit?tbh:0),D.yTreib+0.105,cz,D.seit?hw:0.085,0.012,D.seit?0.085:hd,M.steel)));}
  gRoot.add(reg('pkg',C(mxT-0.55,D.yTreib,mz,'x',0.20,0.34,M.motor,20)));                           // gearless Motor
  gRoot.add(reg('pkg',C(mxT-0.30,D.yTreib,mz,'x',0.155,0.03,M.rail,24)));                           // Bremsscheibe
  {const cy=D.floors[P.etagen-1];                                                                    // Steuerung: Zargenschrank AUSSEN neben der obersten Tuer
   const cs=B(D.tEff/2+0.28,cy+1.05,st/2+0.075,0.14,0.55,0.055,M.trim);cs.userData.ctrl=1;gRoot.add(reg('pkg',cs));
   gRoot.add(reg('pkg',B(D.tEff/2+0.28,cy+1.32,st/2+0.045,0.10,0.015,0.012,M.edel)));}
  const ls=label('STEUERUNG','#6d7d8c',0.24);ls.position.set(-(sb/2)+0.20,Ht-0.38,st/2-0.35);gRoot.add(reg('pkg',ls));
  const y0=-gb+0.05,y1=Ht-0.15,my=(y0+y1)/2,hy=(y1-y0)/2;
  for(const sx of[-1,1])for(const rz of D.railZ){
    gRoot.add(reg('pkg',B(sx*D.xr,my,rz,0.010,hy,D.schiene.b/2,M.rail)));                           // Kabinenschiene: Fuß = Profilwahl der Lehre
    gRoot.add(reg('pkg',B(sx*(D.xr-0.035),my,rz,0.028,hy,0.010,M.rail)));                          //   Steg zur Kabine
    for(let y=0.4;y<Ht-0.5;y+=2.0)
      gRoot.add(reg('pkg',B(sx*(D.xr+(sb/2-D.xr)/2),y,rz,(sb/2-D.xr)/2,0.018,0.028,M.steel)));      // Bügel
  }
  if(!D.seit){for(const sx of[-1,1]){
    gRoot.add(reg('pkg',B(sx*D.xg,my,D.zG,0.009,hy,0.055,M.steel)));                                // GGW-Schiene hinten
    gRoot.add(reg('pkg',B(sx*(D.xg-0.028),my,D.zG,0.022,hy,0.009,M.steel)));
    for(let y=0.4;y<Ht-0.5;y+=2.0)
      gRoot.add(reg('pkg',B(sx*D.xg,y+0.9,(D.zG-st/2)/2,0.018,0.018,(D.zG+st/2)/2,M.steel)));}}
  else{for(const zz of[-(D.gw/2+0.07),D.gw/2+0.07]){
    gRoot.add(reg('pkg',B(sb/2-0.10,my,D.zK+zz,0.009,hy,0.055,M.steel)));                           // GGW-Schiene seitlich
    for(let y=0.4;y<Ht-0.5;y+=2.0)
      gRoot.add(reg('pkg',B(sb/2-0.055,y+0.9,D.zK+zz,0.055,0.018,0.018,M.steel)));}}
  // ── MASCHINENTRAEGER & LAGERUNG — nichts schwebt: Rad im Bock, Bock auf dem Traeger, Traeger in der Wand ──
  {const T=D.trag,bw2=T.bw/2+0.12,yT=D.yTreib-0.19;
   const beam=(cz)=>{const b=B(0,yT,cz,P.schachtB/2+0.03,0.05,0.06,M.steel);b.userData.traeger=1;gRoot.add(reg('pkg',b));
     for(const e of[-1,1]){const k=B(e*(P.schachtB/2-0.01),yT,cz,0.10,0.075,0.10,M.beton);k.userData.konsole=1;gRoot.add(reg('pkg',k));}};
   const bock=(x,z,tag)=>{const b=B(x,D.yTreib-0.045,z,0.055,0.095,(D.seit?0.10:0.20),M.rail);b.userData.bock=tag;gRoot.add(reg('pkg',b));};
   const achse=(p,ax,len)=>{const a=cyl(0.035,0.035,len,M.alu,14);if(ax==='x')a.rotation.z=Math.PI/2;else a.rotation.x=Math.PI/2;
     a.position.set(p[0],p[1],p[2]);gRoot.add(reg('pkg',a));};
   if(!D.seit){for(const dz of[-0.14,0.14])beam(D.zG+dz);
     for(const dz of[-0.12,0.12])beam(D.zK+dz);
     for(const sx of[-1,1]){bock(sx*bw2,D.zG,'treib');bock(sx*bw2,D.zK,'uml');}
     achse(D.tPos,'x',T.bw+0.30);achse(D.uPos,'x',T.bw+0.30);}
   else{for(const e of[-1,1])beam(D.zK+e*bw2);
     for(const e of[-1,1]){bock(D.tPos[0],D.zK+e*bw2,'treib');bock(D.uPos[0],D.zK+e*bw2,'uml');}
     achse(D.tPos,'z',T.bw+0.30);achse(D.uPos,'z',T.bw+0.30);}
   const gvs=Math.sign(D.xGov)||1;                                                                   // Begrenzer: Wandkonsole + Achse
   const ka=B((gvs*P.schachtB/2+D.xGov)/2,D.Ht-0.35,D.zK,(P.schachtB/2-Math.abs(D.xGov))/2+0.04,0.035,0.05,M.steel);
   ka.userData.konsole=1;gRoot.add(reg('pkg',ka));achse([D.xGov,D.Ht-0.35,D.zK],'x',0.16);
   for(const dz of[-0.17,0.17])gRoot.add(reg('pkg',B(D.xGov,-gb+0.34,D.zK+dz,0.016,0.32,0.05,M.steel))); // Spannrahmen Grube
   gRoot.add(reg('pkg',B(D.xGov,-gb+0.66,D.zK,0.016,0.02,0.20,M.steel)));
   gRoot.add(reg('pkg',B(D.xGov,-gb+0.03,D.zK,0.09,0.012,0.24,M.steel)));
   if(D.komp.ja){const kp2=D.komp.pos,kax=D.komp.ax;                                                 // Komp-Spannrad: Rahmen zum Grubenboden
     for(const e of[-1,1]){const px=kax==='x'?kp2[0]+e*0.17:kp2[0], pz=kax==='x'?kp2[2]:kp2[2]+e*0.17;
       const pf=B(px,(kp2[1]-gb-0.02)/2+(-gb+0.02)/2,pz,0.016,(kp2[1]-(-gb+0.02))/2,0.05,M.steel);
       pf.userData.bock='komp';gRoot.add(reg('pkg',pf));}
     gRoot.add(reg('pkg',B(kp2[0],-gb+0.03,kp2[2],0.12,0.012,0.12,M.steel)));}}
  const bufH=D.bufH;                                                                                // Pufferhub aus derive: Energieform 0,0674·v²
  const pufPos=[[-D.kbEx*0.30,D.zK],[D.kbEx*0.30,D.zK]];
  if(D.seit){pufPos.push([D.xgS,D.zK-D.gw*0.28],[D.xgS,D.zK+D.gw*0.28]);}else{pufPos.push([-D.gw*0.28,D.zG],[D.gw*0.28,D.zG]);}
  for(const px of pufPos){
    gRoot.add(reg('pkg',C(px[0],-gb+0.05,px[1],'y',0.075,0.10,M.trim,16)));
    gRoot.add(reg('pkg',C(px[0],-gb+0.10+bufH/2,px[1],'y',0.05,bufH,M.puffer,16)));}
  gRoot.add(reg('pkg',C(D.xGov,-gb+0.28,D.zK,'x',0.09,0.05,M.rail,20)));                            // Begrenzer-Spannrolle
  gRoot.add(reg('pkg',B(D.xGov,-gb+0.50,D.zK,0.05,0.13,0.03,M.steel)));                             // Spanngewicht
  const holm=Math.max(0.12,Math.min(0.28,(sb/2-D.tEff/2-0.14)));                                     // Grubenleiter: flach im Schwellenstreifen
  const lX=-(D.tEff/2+0.10+holm/2);
  for(const sx of[-1,1])gRoot.add(reg('pkg',B(lX+sx*holm/2,-gb/2+0.2,st/2-0.082,0.014,gb/2+0.2,0.012,M.steel)));
  for(let y=-gb+0.15;y<0.35;y+=0.28)gRoot.add(reg('pkg',B(lX,y,st/2-0.082,holm/2,0.012,0.010,M.steel)));
  gRoot.add(reg('pkg',B(sb/2-0.035,-gb+0.45,st/2-0.20,0.020,0.05,0.035,M.puffer)));                   // STOP-Schalter Grube — wandflach, fahrwegfrei
  // ── fährt mit: Fangrahmen (Joche, Fang, Rollen, Türantrieb) ──
  const kp=new THREE.Group();gKab.add(kp);const kb=D.kbEx,kh=P.kabH,kt=P.kabT,tE=D.tEff;
  kp.add(B(0,-0.26,0,kb/2+0.10,0.05,0.09,M.steel));                                                  // Unterjoch
  kp.add(B(0,kh+0.20,0,kb/2+0.10,0.05,0.09,M.steel));                                                // Oberjoch
  const zShoes=D.railZ.map(z=>z-D.zK);                                                             // Schuh-Ebenen (2 oder 4 Schienen)
  for(const sx of[-1,1]){kp.add(B(sx*kb/2,(kh-0.06)/2,0,0.032,(kh+0.46)/2,0.05,M.steel));
    for(const zl of zShoes){
      kp.add(B(sx*(kb/2+0.02),-0.26,zl,0.05,0.09,0.07,M.trim));                                      // Fanggehäuse je Schiene
      for(const yy of[-0.14,kh+0.12])kp.add(B(sx*(kb/2+0.02),yy,zl,0.04,0.05,0.05,M.steel));}        // Rollenführung
    if(zShoes.length>1)for(const yy of[-0.26,kh+0.20])
      kp.add(B(sx*kb/2,yy,0,0.05,0.04,Math.abs(zShoes[0])+0.06,M.steel));                            // Längsjoch verbindet die Schuhreihen
    kp.add(B(sx*kb*0.30,-0.315,0,0.07,0.012,0.07,M.steel));}                                         // Pufferteller
  kp.add(B(0,kh+0.12,kt/2-0.10,tE/2*0.9,0.07,0.05,M.trim));                                          // Türantrieb
  kp.add(B(0,kh+0.10,kt/2-0.055,tE/2*0.85,0.008,0.006,M.rail));                                      //   Riemen
  for(let i=0;i<D.lueftN;i++){const fx=D.vent.xs[i];                                                    // Dachlüfter-Reihe — aus derive (eine Quelle)
    kp.add(C(fx,kh+0.10,-kt*0.15,'y',0.10,0.07,M.steel,16));
    kp.add(C(fx,kh+0.146,-kt*0.15,'y',0.086,0.006,M.trim,16));
    const bl=new THREE.Group();bl.position.set(fx,kh+0.152,-kt*0.15);
    for(const a of[0,Math.PI/3,2*Math.PI/3]){const b=B(0,0,0,0.076,0.004,0.015,M.edel);b.rotation.y=a;bl.add(b);}
    kp.add(bl);FANS.push(bl);}
  kp.add(B(0,kh+0.26,0,DER.trag.spread/2+0.07,0.03,0.06,M.steel));                               // Seilschloss-Platte
  const gvs=Math.sign(D.xGov)||1;                                                                      // Begrenzer-Mitnehmer folgt der Seite
  kp.add(B((gvs*kb/2+D.xGov)/2,-0.20,0.115,(Math.abs(D.xGov)-kb/2)/2+0.02,0.02,0.02,M.steel));
  reg('pkg',kp);
  // ── GGW-Körper ──
  const gp=new THREE.Group();gGgw.add(gp);                                                          // lokal HINTEN-Konvention —
  for(const s of[-1,1])gp.add(B(s*D.gw/2,D.ggwH/2,0,0.03,D.ggwH/2,D.ggwT/2,M.ggw));                  // die EINE Drehung macht rebuild()
  gp.add(B(0,0.05,0,D.gw/2,0.05,D.ggwT/2,M.ggw));gp.add(B(0,D.ggwH-0.05,0,D.gw/2,0.05,D.ggwT/2,M.ggw));
  for(let i=0;i<D.plateN;i++)gp.add(B(0,0.16+i*0.128,0,D.gw/2-0.06,0.058,D.ggwT/2-0.004,M.platte));
  gp.add(B(0,D.ggwH+0.03,0,DER.trag.spread/2+0.07,0.028,0.05,M.ggw));                            // Seilschloss GGW
  reg('pkg',gp);
}

// ════════════════════════════════════════════════════════════════════
// SEILE & ROLLEN — Treibscheibe, Umlenkung, Begrenzer (drehen live)
// ════════════════════════════════════════════════════════════════════
function buildSeile(D){SPIN=[];ROPES={list:[],kab:[],ggw:[]};
  // ═══ FLUCHTUNG ALS GESETZ ═══════════════════════════════════════════
  // Wurzel des alten Fehlers: Rollenachsen & Spreizrichtungen hartkodiert.
  // Jetzt: EINE Layoutwahl bestimmt alles —
  //   hinten  : Lauf Kabine↔GGW in z → Scheibe/Umlenk/Flaschen Achse x, Spreizung x
  //   seitlich: Lauf in x            → Scheibe/Seiten-Umlenk/Flaschen Achse z, Spreizung z
  // Positionen (D.tPos, D.uPos) und Radien (D.trag) kommen aus derive.
  // Bewusste Rest-Vereinfachung: Vertikalstraenge haengen auf der Rad-NENNLINIE
  // (kein ±r-Tangentenversatz in Laufrichtung) — Achsen und Radebenen sind exakt.
  const T=D.trag,rT=T.rTreib,rU=T.rUml,bw=T.bw;
  const kabZ=D.zK, ggwX=D.seit?D.xgS:0, ggwZ=D.seit?D.zK:D.zG;
  const spAx=D.seit?'z':'x', tAx=spAx, flAx=spAx;
  const tragMat=(T.art==='riemen')?M.riemen:(T.art==='aramid')?M.seilAra:M.seil;
  const mkStrang=()=>{let g;                                             // Vertikalstrang: Band flach, Breite ENTLANG der Radachse
    if(T.art==='riemen')g=(spAx==='x')?new THREE.BoxGeometry(T.b,1,T.d):new THREE.BoxGeometry(T.d,1,T.b);
    else g=new THREE.CylinderGeometry(T.d*0.5+0.003,T.d*0.5+0.003,1,8);
    const m=new THREE.Mesh(g,tragMat);m.castShadow=true;return m;};
  const lauf=(p,q,wAx,mark)=>{let m;                                     // horizontaler Lauf (Ober-Span, Bruecke, Kompensation)
    if(T.art==='riemen'){m=new THREE.Mesh((wAx==='x')?new THREE.BoxGeometry(T.b,1,T.d):new THREE.BoxGeometry(T.d,1,T.b),tragMat);
      const A=new THREE.Vector3(p[0],p[1],p[2]),Bv=new THREE.Vector3(q[0],q[1],q[2]);
      const dv=new THREE.Vector3().subVectors(Bv,A),L=dv.length()||0.001;
      m.position.addVectors(A,Bv).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dv.multiplyScalar(1/L));m.scale.y=L;m.castShadow=true;}
    else m=cylBetween(p,q,T.d*0.5+0.002,tragMat);
    if(mark)m.userData.lauf=[p[0],p[1],p[2],q[0],q[1],q[2]];
    return m;};
  // ── TREIBSCHEIBE — Radius, Achse, Rillenzahl aus derselben Quelle wie Lehre BIEGE ──
  const tg=new THREE.Group();tg.position.set(D.tPos[0],D.tPos[1],D.tPos[2]);
  const ts=cyl(rT,rT,bw,M.rail,28);if(tAx==='x')ts.rotation.z=Math.PI/2;else ts.rotation.x=Math.PI/2;tg.add(ts);
  for(const s of[-1,1]){const fl=cyl(rT+0.025,rT+0.025,0.014,M.steel,28);
    if(tAx==='x'){fl.rotation.z=Math.PI/2;fl.position.x=s*(bw/2+0.007);}
    else{fl.rotation.x=Math.PI/2;fl.position.z=s*(bw/2+0.007);}tg.add(fl);}
  if(T.art!=='riemen')for(let i=0;i<T.n;i++){const si=-T.spread/2+i*T.gap;          // Rillen je Strang — nur Seile
    const gr=(tAx==='x')?torusX(rT+0.004,0.004,M.trim):new THREE.Mesh(new THREE.TorusGeometry(rT+0.004,0.004,10,40),M.trim);
    if(tAx==='x')gr.position.x=si;else gr.position.z=si;tg.add(gr);}
  gRoot.add(reg('seile',tg));SPIN.push({g:tg,r:rT,s:-D.ratio,ax:tAx});
  // ── UMLENKUNG — Achse aus dem Lauf, Spann je Strang ──
  if(!D.seit){const ug=new THREE.Group();ug.position.set(D.uPos[0],D.uPos[1],D.uPos[2]);
    const us=cyl(rU,rU,bw,M.rail,24);us.rotation.z=Math.PI/2;ug.add(us);
    gRoot.add(reg('seile',ug));SPIN.push({g:ug,r:rU,s:D.ratio,ax:'x'});
    for(let i=0;i<T.n;i++){const si=-T.spread/2+i*T.gap;
      gRoot.add(reg('seile',lauf([si,D.yTreib+rT,D.zG],[si,D.yUml+rU,D.zK],'x',true)));}   // Ober-Span je Strang
  }else{const su=new THREE.Group();su.position.set(D.uPos[0],D.uPos[1],D.uPos[2]);
    const sc=cyl(rU,rU,bw,M.rail,24);sc.rotation.x=Math.PI/2;su.add(sc);
    gRoot.add(reg('seile',su));SPIN.push({g:su,r:rU,s:D.ratio,ax:'z'});
    for(let i=0;i<T.n;i++){const si=-T.spread/2+i*T.gap;
      gRoot.add(reg('seile',lauf([D.tPos[0],D.yTreib+rT,D.zK+si],[D.uPos[0],D.uPos[1]+rU,D.zK+si],'z',true)));}} // Bruecke je Strang
  // ── BEGRENZER — Achse x war und ist korrekt (Seilebene y-z) ──
  const gg=new THREE.Group();gg.position.set(D.xGov,D.Ht-0.35,D.zK);
  const gs=cyl(0.12,0.12,0.05,M.rail,22);gs.rotation.z=Math.PI/2;gg.add(gs);
  gRoot.add(reg('seile',gg));SPIN.push({g:gg,r:0.12,s:1,ax:'x'});
  // ── 2:1 FLASCHEN — Achse ∥ Scheibe, Strangversatz ⊥ Achse, Versatz = 2·Rollenradius ──
  let kpul=null,gpul=null;const rF=rU;
  if(D.ratio===2){
    kpul=new THREE.Group();
    if(D.seit)kpul.position.set(-rF,P.kabH+0.30,0);else kpul.position.set(0,P.kabH+0.30,-rF);
    const kc=cyl(rF,rF,T.spread+0.10,M.rail,22);if(flAx==='x')kc.rotation.z=Math.PI/2;else kc.rotation.x=Math.PI/2;kpul.add(kc);
    gKab.add(kpul);reg('seile',kpul);SPIN.push({g:kpul,r:rF,s:1,ax:flAx});
    for(const e of[-1,1]){const w=D.seit?B(-rF,P.kabH+0.30,e*(T.spread/2+0.06),0.07,0.10,0.012,M.steel)
                                       :B(e*(T.spread/2+0.06),P.kabH+0.30,-rF,0.012,0.10,0.07,M.steel);
      w.userData.wange=1;gKab.add(w);reg('seile',w);}
    {const a=cyl(0.030,0.030,T.spread+0.16,M.alu,12);if(flAx==='x')a.rotation.z=Math.PI/2;else a.rotation.x=Math.PI/2;
     a.position.copy(kpul.position);gKab.add(a);reg('seile',a);}
    gpul=new THREE.Group();
    if(D.seit)gpul.position.set(-rF,D.ggwH+0.12,0);else gpul.position.set(0,D.ggwH+0.12,+rF);
    const gc=cyl(rF,rF,T.spread+0.10,M.rail,20);if(flAx==='x')gc.rotation.z=Math.PI/2;else gc.rotation.x=Math.PI/2;gpul.add(gc);
    gGgw.add(gpul);reg('seile',gpul);SPIN.push({g:gpul,r:rF,s:1,ax:flAx});
    for(const e of[-1,1]){const w=B(e*(T.spread/2+0.06),D.ggwH+0.075,+rF,0.012,0.075,0.06,M.steel);
      w.userData.wange=1;gGgw.add(w);reg('seile',w);}
    {const a=cyl(0.026,0.026,T.spread+0.16,M.alu,12);if(flAx==='x')a.rotation.z=Math.PI/2;else a.rotation.x=Math.PI/2;
     a.position.copy(gpul.position);gGgw.add(a);reg('seile',a);}
    if(D.seit){gRoot.add(reg('seile',B(-2*rF,D.yHitch+0.05,kabZ,0.06,0.035,T.spread/2+0.09,M.steel)));          // Totpunkte
      gRoot.add(reg('seile',B(ggwX-2*rF,D.yHitch+0.05,kabZ,0.06,0.035,T.spread/2+0.09,M.steel)));}
    else{gRoot.add(reg('seile',B(0,D.yHitch+0.05,kabZ-2*rF,T.spread/2+0.09,0.035,0.06,M.steel)));
      gRoot.add(reg('seile',B(0,D.yHitch+0.05,ggwZ+2*rF,T.spread/2+0.09,0.035,0.06,M.steel)));}}
  // ── TRAGSTRAENGE — Nennlinien & Spreizung folgen der Radachse ──
  const topKabY=D.seit?D.yTreib:D.yUml, topGgwY=D.seit?(D.yTreib-0.02):D.yTreib;
  for(let i=0;i<T.n;i++){const si=-T.spread/2+i*T.gap;
    const kA=D.seit?{x:0,z:kabZ+si}:{x:si,z:kabZ};
    const gA=D.seit?{x:ggwX,z:kabZ+si}:{x:si,z:ggwZ};
    if(D.ratio===2){
      const off =D.seit?{x:-2*rF,z:0}:{x:0,z:-2*rF};
      const offG=D.seit?{x:-2*rF,z:0}:{x:0,z:+2*rF};
      const m1=mkStrang();m1.position.set(kA.x,0,kA.z);m1.userData={topY:topKabY,bot:'kabP'};
      const m2=mkStrang();m2.position.set(kA.x+off.x,0,kA.z+off.z);m2.userData={topY:D.yHitch,bot:'kabP'};
      const m3=mkStrang();m3.position.set(gA.x,0,gA.z);m3.userData={topY:topGgwY,bot:'ggwP'};
      const m4=mkStrang();m4.position.set(gA.x+offG.x,0,gA.z+offG.z);m4.userData={topY:D.yHitch,bot:'ggwP'};
      for(const m of[m1,m2]){gRoot.add(reg('seile',m));ROPES.list.push(m);ROPES.kab.push(m);}
      for(const m of[m3,m4]){gRoot.add(reg('seile',m));ROPES.list.push(m);ROPES.ggw.push(m);}
      if(i===0){kpul.userData.paar=[m1,m2];gpul.userData.paar=[m3,m4];}
    }else{
      const m=mkStrang();m.position.set(kA.x,0,kA.z);m.userData={topY:topKabY,bot:'kabTop'};
      gRoot.add(reg('seile',m));ROPES.list.push(m);ROPES.kab.push(m);
      const mg=mkStrang();mg.position.set(gA.x,0,gA.z);mg.userData={topY:topGgwY,bot:'ggwTop'};
      gRoot.add(reg('seile',mg));ROPES.list.push(mg);ROPES.ggw.push(mg);}}
  // ── KOMPENSATION (Foerderhoehe > 28 m): Kabinenboden ⇄ GGW-Boden ueber Grubenspannrad ──
  if(D.komp.ja){const ky=-P.grube+0.30;
    for(const s of[-0.10,0.10]){
      const pK=D.seit?{x:0,z:kabZ+s}:{x:s,z:kabZ}, pG=D.seit?{x:ggwX,z:kabZ+s}:{x:s,z:ggwZ};
      const c1=mkStrang();c1.position.set(pK.x,0,pK.z);c1.userData={inv:true,fixY:ky,topKey:'kabUnt'};
      const c2=mkStrang();c2.position.set(pG.x,0,pG.z);c2.userData={inv:true,fixY:ky,topKey:'ggwUnt'};
      for(const m of[c1,c2]){gRoot.add(reg('seile',m));ROPES.list.push(m);KOMPQ.push(m);}
      const pm=D.seit?{x:ggwX/2,z:kabZ+s}:{x:s,z:(kabZ+ggwZ)/2};                          // Knickpunkt = Spannrad
      gRoot.add(reg('seile',lauf([pK.x,ky,pK.z],[pm.x,ky,pm.z],D.seit?'z':'x',true)));
      gRoot.add(reg('seile',lauf([pm.x,ky,pm.z],[pG.x,ky,pG.z],D.seit?'z':'x',true)));}
    const sp=new THREE.Group();sp.position.set(D.komp.pos[0],D.komp.pos[1],D.komp.pos[2]);
    const sw=cyl(0.12,0.12,0.26,M.rail,20);if(D.komp.ax==='z')sw.rotation.x=Math.PI/2;else sw.rotation.z=Math.PI/2;sp.add(sw);
    gRoot.add(reg('seile',sp));SPIN.push({g:sp,r:0.12,s:1,ax:D.komp.ax});}
  // ── HAENGEKABEL — flaches Band, Parabel Wand → Kabinenboden (updateRopes formt es je Frame) ──
  {const teile=[];for(let i=0;i<16;i++){const g=new THREE.Mesh(new THREE.BoxGeometry(0.055,1,0.009),M.kabel);
     g.castShadow=true;gRoot.add(reg('seile',g));teile.push(g);}
   KABEL={fix:[-P.schachtB/2+0.06,D.H*0.55,kabZ+P.kabT*0.18],teile:teile,kx:-P.kabB/2+0.10,kz:kabZ+P.kabT*0.18,dy:-0.12};}
  for(const zo of[-0.115,0.115])gRoot.add(reg('seile',cylBetween([D.xGov,-P.grube+0.28,D.zK+zo],[D.xGov,D.Ht-0.35,D.zK+zo],0.004,M.seil))); // Begrenzerseil
}

// ════════════════════════════════════════════════════════════════════
// WERKSTOFF-FABRIK — prozedurale Oberflächen: einmal gebacken, für immer geteilt.
//   Kacheln tragen userData.keep → clearGroup lässt sie leben (PHYTOGENESIS-Lektion:
//   geteilte Ressourcen und Bau-Ressourcen strikt trennen).
// ════════════════════════════════════════════════════════════════════
const TEXC={},MATC={};
function rnd(seed){let s=seed>>>0;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296);}
function ctex(key,sz,draw){if(TEXC[key])return TEXC[key];
  const cv=document.createElement('canvas');cv.width=cv.height=sz;draw(cv.getContext('2d'),sz);
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());
  t.userData={keep:true};TEXC[key]=t;return t;}                        // r128: Texture hat KEIN userData — Objekt zuweisen (gemessen, kam erst r139)
function matc(key,make){if(!MATC[key]){const m=make();m.userData.keep=true;MATC[key]=m;}return MATC[key];}
function wandMat(){switch(P.wand){
  case 'geschliffen':return matc('w_ge',()=>new THREE.MeshStandardMaterial({color:0xffffff,metalness:0.92,roughness:0.34,envMapIntensity:1.7,
    map:ctex('t_ge',512,(x,s)=>{x.fillStyle='#d4d8dc';x.fillRect(0,0,s,s);const r=rnd(7);
      for(let i=0;i<900;i++){const g=170+(r()*70|0);x.strokeStyle='rgba('+g+','+(g+4)+','+(g+8)+','+(0.05+r()*0.10).toFixed(3)+')';
        x.lineWidth=0.5+r()*1.5;const px=r()*s;x.beginPath();x.moveTo(px,-4);x.lineTo(px+(r()-0.5)*3,s+4);x.stroke();}})}));
  case 'leinen':return matc('w_le',()=>new THREE.MeshStandardMaterial({color:0xffffff,metalness:0.85,roughness:0.44,envMapIntensity:1.5,
    map:ctex('t_le',256,(x,s)=>{x.fillStyle='#cfd3d8';x.fillRect(0,0,s,s);const c=8;
      for(let iy=0;iy<s/c;iy++)for(let ix=0;ix<s/c;ix++){const h=(ix+iy)%2===0;
        x.strokeStyle='rgba(112,120,128,0.34)';x.lineWidth=1;x.beginPath();
        for(let k=1;k<c;k+=2){if(h){x.moveTo(ix*c,iy*c+k);x.lineTo(ix*c+c,iy*c+k);}else{x.moveTo(ix*c+k,iy*c);x.lineTo(ix*c+k,iy*c+c);}}x.stroke();
        x.strokeStyle='rgba(236,240,244,0.30)';x.beginPath();
        for(let k=2;k<c;k+=2){if(h){x.moveTo(ix*c,iy*c+k);x.lineTo(ix*c+c,iy*c+k);}else{x.moveTo(ix*c+k,iy*c);x.lineTo(ix*c+k,iy*c+c);}}x.stroke();}})}));
  case 'laminat':return matc('w_la',()=>new THREE.MeshStandardMaterial({color:0xffffff,metalness:0.04,roughness:0.55,envMapIntensity:0.6,
    map:ctex('t_la',512,(x,s)=>{x.fillStyle='#6e4c30';x.fillRect(0,0,s,s);const r=rnd(23);
      for(let i=0;i<70;i++){const px=r()*s,w=1+r()*3,dk=r()<0.7;
        x.strokeStyle=dk?'rgba(58,36,20,'+(0.10+r()*0.22).toFixed(3)+')':'rgba(150,110,70,'+(0.08+r()*0.15).toFixed(3)+')';
        x.lineWidth=w;x.beginPath();x.moveTo(px,0);
        for(let y=0;y<=s;y+=32)x.lineTo(px+Math.sin((y/s)*6.3+i)*6*r(),y);x.stroke();}
      for(let i=0;i<5;i++){x.fillStyle='rgba(46,28,14,0.5)';
        x.beginPath();x.ellipse(r()*s,r()*s,2+r()*3,5+r()*9,0,0,6.3);x.fill();}})}));
  case 'glas':return M.glass;
  default:{const hex=P.panelHex;return matc('w_pu_'+hex.toString(16),()=>new THREE.MeshPhysicalMaterial({color:hex,metalness:0.32,roughness:0.38,clearcoat:0.55,clearcoatRoughness:0.18,envMapIntensity:1.5,
    map:ctex('t_pu',256,(x,s)=>{x.fillStyle='#f2f2f2';x.fillRect(0,0,s,s);const r=rnd(41);
      for(let i=0;i<2600;i++){x.fillStyle=(r()<0.5)?'rgba(255,255,255,0.20)':'rgba(40,44,48,0.10)';
        x.fillRect(r()*s,r()*s,1,1);}})}));}}}
function bodenMat(){switch(P.boden){
  case 'stein':return matc('b_st',()=>new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:0.05,roughness:0.15,clearcoat:0.6,clearcoatRoughness:0.10,envMapIntensity:1.5,
    map:ctex('t_st',512,(x,s)=>{x.fillStyle='#22262d';x.fillRect(0,0,s,s);const r=rnd(99);
      for(let i=0;i<15;i++){let px=r()*s,py=r()*s;x.strokeStyle='rgba(168,180,196,'+(0.05+r()*0.10).toFixed(3)+')';x.lineWidth=2+r()*5;
        x.beginPath();x.moveTo(px,py);for(let k=0;k<8;k++){px+=(r()-0.5)*150;py+=(r()-0.5)*150;x.lineTo(px,py);}x.stroke();}
      for(let i=0;i<7;i++){let px=r()*s,py=r()*s;x.strokeStyle='rgba(214,224,236,'+(0.16+r()*0.16).toFixed(3)+')';x.lineWidth=0.8+r()*1.2;
        x.beginPath();x.moveTo(px,py);for(let k=0;k<10;k++){px+=(r()-0.5)*110;py+=(r()-0.5)*110;x.lineTo(px,py);}x.stroke();}})}));
  case 'gummi':return matc('b_gu',()=>new THREE.MeshStandardMaterial({color:0xffffff,metalness:0.04,roughness:0.92,
    map:ctex('t_gu',256,(x,s)=>{x.fillStyle='#2b2e33';x.fillRect(0,0,s,s);const st=22;
      for(let iy=st/2;iy<s;iy+=st)for(let ix=st/2;ix<s;ix+=st){
        x.fillStyle='#383c42';x.beginPath();x.arc(ix,iy,6.5,0,6.3);x.fill();
        x.fillStyle='rgba(96,102,110,0.85)';x.beginPath();x.arc(ix-1.6,iy-1.6,3.4,0,6.3);x.fill();
        x.fillStyle='#33373d';x.beginPath();x.arc(ix-1.2,iy-1.2,2.4,0,6.3);x.fill();}})}));
  case 'feinstein':return matc('b_fs',()=>new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:0.10,roughness:0.48,clearcoat:0.25,envMapIntensity:1.0,
    map:ctex('t_fs',256,(x,s)=>{x.fillStyle='#34383f';x.fillRect(0,0,s,s);const r=rnd(5);
      for(let i=0;i<2200;i++){x.fillStyle=(r()<0.55)?'rgba(190,198,206,0.10)':'rgba(14,16,20,0.14)';
        x.fillRect(r()*s,r()*s,1+((r()<0.1)?1:0),1);}})}));
  case 'parkett':return M.holz;
  default:return M.riffel;}}

// ════════════════════════════════════════════════════════════════════
// 5 · KABINE = HAUT — abgeleitet aus Schacht & AUSBAU (Muskel-über-Gelenk)
// ════════════════════════════════════════════════════════════════════
function mkIndicator(){const cv=document.createElement('canvas');cv.width=256;cv.height=88;const cx=cv.getContext('2d');
  const tex=new THREE.CanvasTexture(cv);tex.minFilter=THREE.LinearFilter;
  const me=new THREE.Mesh(new THREE.PlaneGeometry(0.34,0.117),new THREE.MeshBasicMaterial({map:tex,transparent:true}));
  function set(t){cx.clearRect(0,0,256,88);cx.fillStyle='rgba(6,10,14,0.92)';cx.fillRect(0,0,256,88);
    cx.fillStyle='#6fd0e8';cx.font='600 52px ui-monospace,Menlo,monospace';cx.textAlign='center';cx.textBaseline='middle';
    cx.fillText(t,128,46);tex.needsUpdate=true;}
  set('EG');return{mesh:me,set:set};}
function buildKabine(D){
  const kb=P.kabB,kt=P.kabT,kh=P.kabH,tE=D.tEff,tH=D.tH,glas=(P.wand==='glas');
  const wandM=wandMat(),bodM=bodenMat();
  const griffM=(P.griff==='brass')?M.brass:(P.griff==='steel')?M.steel:M.edel;
  const kg=new THREE.Group();gKab.add(kg);
  // ── BODEN — fünf Beläge, Grundplatte trägt die Werkstoff-Kachel ──
  kg.add(B(0,-0.05,0,kb/2+0.035,0.05,kt/2+0.035,bodM));
  if(P.boden==='feinstein'){                                                                            // Feinsteinzeug: Fugenraster
    for(let z=-kt/2+0.45;z<kt/2-0.05;z+=0.45)kg.add(B(0,0.002,z,kb/2-0.02,0.002,0.003,M.fuge));
    for(let x=-kb/2+0.45;x<kb/2-0.05;x+=0.45)kg.add(B(x,0.002,0,0.003,0.002,kt/2-0.02,M.fuge));}
  else if(P.boden==='parkett'){const pn=Math.min(26,Math.floor(kb/0.12));                               // Parkett-Stäbe
    for(let i=0;i<pn;i++){const cx=-kb/2+0.06+i*0.12;
      kg.add(B(cx,0.0025,0,0.054,0.0025,kt/2-0.03,(i%2)?M.holzB:M.holz));}}
  else if(P.boden==='stein'){for(const zz of[-kt/6,kt/6])kg.add(B(0,0.002,zz,kb/2-0.02,0.002,0.003,M.fuge));}  // Naturstein: zwei Plattenfugen
  else if(P.boden==='riffel'){const rn=Math.min(18,Math.floor(kb/0.16));                                // Riffelblech-Rippen
    for(let i=0;i<rn;i++){const cx=-kb/2+0.10+i*0.16;kg.add(B(cx,0.003,0,0.010,0.003,kt/2-0.05,M.alu));}}
  if(glas)for(const sx of[-1,1]){                                                                       // Panorama: Bodenrand-Gitter — Zuluft aus D.vent
    kg.add(B(sx*(kb/2-0.24),0.003,-(kt/2-0.14),VENTK.glasGit[0]/2,0.003,VENTK.glasGit[1]/2,M.fuge));
    for(let k=-2;k<=2;k++)kg.add(B(sx*(kb/2-0.24)+k*0.055,0.006,-(kt/2-0.14),0.006,0.002,VENTK.glasGit[1]/2-0.008,M.edel));}
  kg.add(B(0,kh+0.045,0,kb/2,0.02,kt/2,M.alu));                                                         // Dachdeck (begehbar)
  // ── WÄNDE — fünf Paneel-Werkstoffe auf demselben Fugenraster ──
  if(glas){                                                                                             // Glas auf Brüstungsband
    kg.add(B(0,0.14,-(kt/2)+0.016,kb/2,0.14,0.016,M.edel));
    for(const sx of[-1,1])kg.add(B(sx*(kb/2-0.016),0.14,0,0.016,0.14,kt/2,M.edel));
    kg.add(B(0,(0.28+kh)/2,-(kt/2)+0.016,kb/2,(kh-0.28)/2,0.010,M.glass));
    for(const sx of[-1,1])kg.add(B(sx*(kb/2-0.016),(0.28+kh)/2,0,0.010,(kh-0.28)/2,kt/2,M.glass));
    for(const sx of[-1,1])for(const sz of[-1,1])kg.add(B(sx*(kb/2-0.02),kh/2,sz*(kt/2-0.02),0.02,kh/2,0.02,M.edel));
  }else{
    const lam=(P.wand==='laminat');
    const pnl=len=>{const n=Math.max(2,Math.round(len/0.55));return{n,w:len/n};};                       // Paneel-Teilung
    if(!D.durch){kg.add(B(0,kh/2,-(kt/2)+0.010,kb/2,kh/2,0.010,M.fuge));                                // Rückwand: Fugengrund
      const q=pnl(kb-0.06);
      for(let i=0;i<q.n;i++){const cx=-(kb-0.06)/2+q.w/2+i*q.w;
        if(lam){kg.add(B(cx,0.575,-(kt/2)+0.018,q.w/2-0.004,0.525,0.008,M.holzB));
          kg.add(B(cx,(1.14+kh)/2,-(kt/2)+0.018,q.w/2-0.004,(kh-1.14)/2-0.012,0.008,wandM));}
        else kg.add(B(cx,kh/2,-(kt/2)+0.018,q.w/2-0.004,kh/2-0.022,0.008,wandM));}
      if(lam)kg.add(B(0,1.13,-(kt/2)+0.025,kb/2-0.02,0.016,0.007,M.edel));}                             // Profilleiste
    for(const sx of[-1,1]){kg.add(B(sx*(kb/2-0.010),kh/2,0,0.010,kh/2,kt/2,M.fuge));                    // Seiten: Fugengrund
      const q=pnl(kt-0.10);
      for(let i=0;i<q.n;i++){const cz=-(kt-0.10)/2+q.w/2+i*q.w;
        if(lam){kg.add(B(sx*(kb/2-0.018),0.575,cz,0.008,0.525,q.w/2-0.004,M.holzB));
          kg.add(B(sx*(kb/2-0.018),(1.14+kh)/2,cz,0.008,(kh-1.14)/2-0.012,q.w/2-0.004,wandM));}
        else kg.add(B(sx*(kb/2-0.018),kh/2,cz,0.008,kh/2-0.022,q.w/2-0.004,wandM));}
      if(lam)kg.add(B(sx*(kb/2-0.025),1.13,0,0.007,0.016,kt/2-0.05,M.edel));
      if(P.nennlast>=1600&&P.griff!=='steel')for(const ry of[0.32,0.86])                                // Rammleisten: Form folgt Nennlast
        kg.add(B(sx*(kb/2-0.026),ry,0,0.012,0.032,kt/2-0.28,M.trim));
      for(let rr=0;rr<VENTK.sRows;rr++)                                                                 // Sockelschlitze seitlich — D.vent
        kg.add(B(sx*(kb/2-0.006),0.10+rr*0.045,0,0.006,VENTK.sH,D.vent.sHL,M.fuge));}
    if(!D.durch){kg.add(B(0,0.045,-(kt/2)+0.034,kb/2-0.03,0.03,0.004,M.edel));                          // Sockelleiste
      for(let rr=0;rr<VENTK.sRows;rr++)                                                                 // Sockelschlitze hinten — D.vent
        kg.add(B(0,0.10+rr*0.045,-(kt/2)+0.008,D.vent.rHL,VENTK.rH,0.006,M.fuge));}
    if(P.griff==='steel')for(const yy of[0.35,0.75]){                                                   // Rammschutz (Industrie-Griffkultur)
      if(!D.durch)kg.add(B(0,yy,-(kt/2)+0.036,kb/2-0.06,0.028,0.010,M.puffer));
      for(const sx of[-1,1])kg.add(B(sx*(kb/2-0.036),yy,-0.05,0.010,0.028,kt/2-0.30,M.puffer));}
  }
  const ws=kb/2-tE/2;                                                                                    // Front um die Kabinentür
  if(ws>0.02)for(const sx of[-1,1])kg.add(B(sx*(tE/2+ws/2),kh/2,kt/2-0.015,ws/2,kh/2,0.015,M.edel));
  if(kh-tH>0.03)kg.add(B(0,(tH+kh)/2,kt/2-0.015,tE/2,(kh-tH)/2,0.015,M.edel));
  // ── DECKE — sechs Bauarten; Leuchtenzahl kommt aus derive (D.lum), die Lehre LICHT misst DIESELBE Quelle ──
  const LU=D.lum;
  // ── DECKE ⊥ LÜFTUNG: Gitterzonen kommen aus D.vent.xs — Felder werden AUSGESPART, Leuchten WEICHEN AUS ──
  const VXS=D.vent.xs,VZC=D.vent.zRel;
  const inVent=(x,z)=>{if(Math.abs(z-VZC)>0.135)return false;for(const fx of VXS)if(Math.abs(x-fx)<0.165)return true;return false;};
  const feld=(y,hy,hx,hz,mat)=>{
    const hHX=0.115,hHZ=0.095,em=(cx,cz,ax,az)=>{if(ax>0.012&&az>0.012){const b=B(cx,y,cz,ax,hy,az,mat);b.userData.decke=1;kg.add(b);}};
    if(!VXS.length||VZC+hHZ<-hz||VZC-hHZ>hz){em(0,0,hx,hz);return;}
    const zF=Math.min(hz,VZC+hHZ),zR=Math.max(-hz,VZC-hHZ);
    em(0,(zF+hz)/2,hx,(hz-zF)/2);em(0,(zR-hz)/2,hx,(zR+hz)/2);
    const xs=[...VXS].sort((a,b)=>a-b);let x0=-hx;
    for(const fx of xs){const a=Math.max(x0,fx-hHX);em((x0+a)/2,(zF+zR)/2,(a-x0)/2,(zF-zR)/2);x0=Math.max(x0,fx+hHX);}
    em((x0+hx)/2,(zF+zR)/2,(hx-x0)/2,(zF-zR)/2);};
  const streifSplit=(lx,y,hxS,hzS,hyS,mat)=>{
    let hit=false;for(const fx of VXS)if(Math.abs(lx-fx)<hxS+0.115)hit=true;
    if(!hit||VZC+0.095<-hzS||VZC-0.095>hzS){const b=B(lx,y,0,hxS,hyS,hzS,mat);b.userData.decke=1;kg.add(b);return;}
    const zF=VZC+0.095,zR=VZC-0.095;
    if(hzS-zF>0.02){const b=B(lx,y,(zF+hzS)/2,hxS,hyS,(hzS-zF)/2,mat);b.userData.decke=1;kg.add(b);}
    if(zR+hzS>0.02){const b=B(lx,y,(zR-hzS)/2,hxS,hyS,(zR+hzS)/2,mat);b.userData.decke=1;kg.add(b);}};
  if(LU.typ==='spots'){feld(kh-0.028,0.022,kb/2-0.02,kt/2-0.02,M.decke);                                // Rasterdecke + Spotgitter n×m
    for(const zz of[-(kt/2-0.05),kt/2-0.05])kg.add(B(0,kh-0.052,zz,kb/2-0.03,0.006,0.016,M.edel));
    for(const xx of[-(kb/2-0.05),0,kb/2-0.05])streifSplit(xx,kh-0.052,0.016,kt/2-0.03,0.006,M.edel);
    for(let ix=0;ix<LU.nx;ix++)for(let iz=0;iz<LU.nz;iz++){
      const sx=(-0.5+(ix+0.5)/LU.nx)*(kb-0.5);let sz=(-0.5+(iz+0.5)/LU.nz)*(kt-0.5);
      if(inVent(sx,sz))sz=Math.min(kt/2-0.12,VZC+0.170);                                                // Spot weicht dem Gitter aus
      kg.add(C(sx,kh-0.050,sz,'y',0.068,0.010,M.edel,18));
      kg.add(C(sx,kh-0.058,sz,'y',0.046,0.010,M.lichtK,18));}}
  else if(LU.typ==='voute'){feld(kh-0.020,0.016,kb/2-0.02,kt/2-0.02,M.holzB);                           // Voutendecke, indirekt
    feld(kh-0.062,0.020,kb/2-0.15,kt/2-0.15,M.decke);
    for(const sz of[-1,1])kg.add(B(0,kh-0.036,sz*(kt/2-0.085),kb/2-0.16,0.010,0.045,M.lichtW));
    for(const sx of[-1,1])kg.add(B(sx*(kb/2-0.085),kh-0.036,0,0.045,0.010,kt/2-0.16,M.lichtW));}
  else if(LU.typ==='linie'){feld(kh-0.022,0.016,kb/2-0.02,kt/2-0.02,M.trim);                            // Lichtlinien (n aus kb)
    for(const sx of[-1,1])streifSplit(sx*(kb/2-0.14),kh-0.048,0.030,kt/2-0.06,0.018,M.edel);
    for(let i=0;i<LU.nL;i++){const lx=(-0.5+(i+0.5)/LU.nL)*(kb-0.7);
      streifSplit(lx,kh-0.058,0.05,kt/2-0.12,0.012,M.lichtK);}}
  else if(LU.typ==='raster'){feld(kh-0.024,0.018,kb/2-0.02,kt/2-0.02,M.decke);                          // Träger + Wannenleuchten (n aus kb)
    for(const zz of[-kt*0.30,0,kt*0.30])kg.add(B(0,kh-0.055,zz,kb/2-0.03,0.020,0.024,M.steel));
    for(let i=0;i<LU.nT;i++){const tx=(-0.5+(i+0.5)/LU.nT)*(kb-0.55);
      streifSplit(tx,kh-0.070,0.062,kt/2-0.18,0.016,M.trim);
      streifSplit(tx,kh-0.082,0.048,kt/2-0.20,0.006,M.lichtK);}}
  else if(LU.typ==='licht'){feld(kh-0.020,0.016,kb/2-0.02,kt/2-0.02,M.trim);                            // Vollflächen-Lichtdecke
    for(const sz of[-1,1])kg.add(B(0,kh-0.045,sz*(kt/2-0.10),kb/2-0.06,0.012,0.020,M.edel));
    for(const sx of[-1,1])streifSplit(sx*(kb/2-0.10),kh-0.045,0.020,kt/2-0.10,0.012,M.edel);
    feld(kh-0.050,0.008,(kb-0.24)/2,(kt-0.24)/2,matc('d_licht',()=>new THREE.MeshStandardMaterial({color:0xf4f8ff,emissive:0xdfeaff,emissiveIntensity:1.5,roughness:0.4})));}
  else{feld(kh-0.022,0.016,kb/2-0.02,kt/2-0.02,matc('d_him',()=>new THREE.MeshStandardMaterial({color:0x0e1420,roughness:0.85,metalness:0.1})));  // Sternenhimmel
    const sg=new THREE.SphereGeometry(0.0065,6,5);
    const sm=matc('d_stern',()=>new THREE.MeshStandardMaterial({color:0xf0f4ff,emissive:0xffffff,emissiveIntensity:1.7,roughness:0.4}));
    const im=new THREE.InstancedMesh(sg,sm,LU.stars);const m4=new THREE.Matrix4();const rs=rnd(1000+LU.stars);
    for(let i=0;i<LU.stars;i++){let px=(rs()-0.5)*(kb-0.34),pz=(rs()-0.5)*(kt-0.34),tr=0;
      while(inVent(px,pz)&&tr++<24){px=(rs()-0.5)*(kb-0.34);pz=(rs()-0.5)*(kt-0.34);}
      m4.setPosition(px,kh-0.040,pz);im.setMatrixAt(i,m4);}
    im.instanceMatrix.needsUpdate=true;kg.add(im);
    for(let i=0;i<LU.assist;i++){const u=(i+0.5)/LU.assist,side=(i%2)?1:-1;                             // Stütz-Downlights: die 100-lx-Lehre zwingt sie hinein
      const ax=side*(kb/2-0.16);let az=(-0.5+u)*(kt-0.5);
      if(inVent(ax,az))az=Math.min(kt/2-0.12,VZC+0.170);
      kg.add(C(ax,kh-0.046,az,'y',0.050,0.010,M.edel,16));
      kg.add(C(ax,kh-0.054,az,'y',0.034,0.010,M.lichtK,16));}}
  for(let i=0;i<D.lueftN;i++){const fx=D.vent.xs[i];                                                     // Deckenlüftungsgitter — dieselbe Quelle wie die Lüfter
    const g0=B(fx,kh-0.046,D.vent.zRel,0.085,0.005,0.055,M.fuge);g0.userData.gitter=1;kg.add(g0);
    for(const gz of[-0.032,0,0.032]){const g1=B(fx,kh-0.052,D.vent.zRel+gz,VENTK.gitL,0.004,VENTK.gitH,M.edel);g1.userData.gitter=1;kg.add(g1);}}
  const LK={spots:[0xdfeaff,0.85],voute:[0xffe0b8,0.80],linie:[0xdfeaff,0.80],raster:[0xeef2f6,0.90],licht:[0xeaf2ff,1.05],himmel:[0xfff0d8,0.60]}[LU.typ];
  const pl=new THREE.PointLight(LK[0],LK[1],Math.max(3.5,kt*2.6));pl.position.set(0,kh-0.28,0);kg.add(pl);  // echte Lichtquelle je Deckentyp
  // ── HANDLÄUFE — Höhe ist jetzt Parameter, die Lehre HANDLAUF misst ihn (EN 81-70: 900 ± 25) ──
  const hy=P.handlaufH;
  if(!D.durch)kg.add(C(0,hy,-(kt/2)+0.075,'x',0.017,kb-0.22,griffM,12));
  {const hlL=Math.max(0.2,kt-0.60),z0=-0.08-hlL/2,z1=-0.08+hlL/2;                                  // Handlauf: COP-Seite mit Luecke
   kg.add(C(-(kb/2-0.075),hy,-0.08,'z',0.017,hlL,griffM,12));
   const cw=D.copCols*0.0225+0.030,ga=D.copZ-cw-0.06,gb2=D.copZ+cw+0.06;
   if(ga-z0>0.10)kg.add(C(kb/2-0.075,hy,(z0+Math.min(ga,z1))/2,'z',0.017,Math.max(0.05,Math.min(ga,z1)-z0),griffM,12));
   if(z1-gb2>0.10)kg.add(C(kb/2-0.075,hy,(Math.max(gb2,z0)+z1)/2,'z',0.017,Math.max(0.05,z1-Math.max(gb2,z0)),griffM,12));}
  if(P.griff==='brass')kg.add(dot([-(kb/2-0.075),hy,-0.08+Math.max(0.2,kt-0.60)/2],M.brass,0.024));
  // ── SPIEGEL — kein · Band · Halb · Ganz; Rahmen folgt der Griffkultur; Lehre WENDEN kennt ihn ──
  if(P.spiegel!=='kein'&&!D.durch&&!glas){const rz=-(kt/2),fr=(P.griff==='brass');
    if(P.spiegel==='band'){kg.add(B(0,1.44,rz+0.031,Math.min(kb*0.38,0.85),0.27,0.005,M.mirror));
      for(const yy of[1.73,1.15])kg.add(B(0,yy,rz+0.029,Math.min(kb*0.40,0.88),0.011,0.008,fr?M.brass:M.edel));}
    else if(P.spiegel==='halb'){kg.add(B(0,1.46,rz+0.031,Math.min(kb*0.42,0.92),0.55,0.005,M.mirror));   // 0,91–2,01 m
      for(const yy of[2.02,0.90])kg.add(B(0,yy,rz+0.029,Math.min(kb*0.44,0.95),0.012,0.008,fr?M.brass:M.edel));
      for(const sx of[-1,1])kg.add(B(sx*Math.min(kb*0.44,0.95),1.46,rz+0.029,0.012,0.56,0.008,fr?M.brass:M.edel));}
    else{kg.add(B(0,1.17,rz+0.031,Math.min(kb*0.30,0.62),0.85,0.005,M.mirror));                          // ganz: 0,32–2,02 m — Rücksicht ab Radhöhe
      for(const yy of[2.03,0.31])kg.add(B(0,yy,rz+0.029,Math.min(kb*0.31,0.65),0.014,0.008,fr?M.brass:M.edel));
      for(const sx of[-1,1])kg.add(B(sx*Math.min(kb*0.31,0.65),1.17,rz+0.029,0.014,0.87,0.008,fr?M.brass:M.edel));}}
  // ── TABLEAU (COP) — Bedienfenster 0,90–1,20 m aus derive; ab 7 Etagen Spaltenumbruch statt Normbruch ──
  const copW=D.copCols*0.0225+0.030,pTop=D.copTop+0.10,pBot=0.80;
  kg.add(B(kb/2-0.055,(pTop+pBot)/2,D.copZ,0.012,(pTop-pBot)/2,copW,M.trim));
  kg.add(dot([kb/2-0.038,0.90,D.copZ],M.notgelb,0.016));                                                 // Notruf (EN 81-28)
  kg.add(dot([kb/2-0.12,kh-0.052,kt/2-0.22],M.notgelb,0.013));                                           // Notlicht (EN 5.4.10.4)
  for(let i=0;i<D.copN;i++){const col=Math.floor(i/D.copRows),row=i%D.copRows;
    const bz=D.copZ+(col-(D.copCols-1)/2)*0.045,by=0.95+row*0.050;
    kg.add(dot([kb/2-0.040,by,bz],M.lichtK,0.011));}
  INDIC=mkIndicator();INDIC.mesh.position.set(0,tH+0.14,kt/2-0.028);INDIC.mesh.rotation.y=Math.PI;kg.add(INDIC.mesh); // Etagenanzeige
  const pw=tE/2+0.02;                                                                                    // Kabinentür
  const L=B(-tE/4,tH/2,kt/2-0.045,pw/2,tH/2,0.015,M.edel);kg.add(L);
  const Rp=B(tE/4,tH/2,kt/2-0.045,pw/2,tH/2,0.015,M.edel);kg.add(Rp);
  carDoors={L:L,R:Rp};
  for(const dxk of[-0.030,-0.068])L.add(B(pw/2+dxk,0,0.014,0.006,0.155,0.009,M.rail));               // Türkuppler-Schwerter
  if(D.durch){const ws2=kb/2-tE/2;                                                                       // DURCHLADER: zweite Türfront hinten
    if(ws2>0.02)for(const sx of[-1,1])kg.add(B(sx*(tE/2+ws2/2),kh/2,-(kt/2-0.015),ws2/2,kh/2,0.015,M.edel));
    if(kh-tH>0.03)kg.add(B(0,(tH+kh)/2,-(kt/2-0.015),tE/2,(kh-tH)/2,0.015,M.edel));
    const L2=B(-tE/4,tH/2,-(kt/2-0.045),pw/2,tH/2,0.015,M.edel);kg.add(L2);
    const R2=B(tE/4,tH/2,-(kt/2-0.045),pw/2,tH/2,0.015,M.edel);kg.add(R2);
    carDoors.L2=L2;carDoors.R2=R2;
    for(const dxk of[-0.030,-0.068])L2.add(B(pw/2+dxk,0,-0.014,0.006,0.155,0.009,M.rail));           // Kuppler hinten
    kg.add(B(0,-0.012,-(kt/2+0.015),tE/2+0.12,0.012,0.06,M.alu));                                        // Schwelle hinten
    kg.add(B(0,-0.435,-(kt/2-0.06),tE/2+0.10,0.375,0.010,M.alu,-0.10));                                  // Schürze hinten — 0,75 m
    kg.add(B(0,kh+0.12,-(kt/2-0.10),tE/2*0.9,0.07,0.05,M.trim));                                         // Türantrieb hinten
    for(const sx of[-1,1])kg.add(B(sx*Math.min(0.62,kb*0.28),0.05,0,0.05,0.05,kt/2-0.40,M.alu));         // Radabweiser
  }
  kg.add(B(0,-0.012,kt/2+0.015,tE/2+0.12,0.012,0.06,M.alu));                                            // Kabinenschwelle
  kg.add(B(0,-0.435,kt/2-0.06,tE/2+0.10,0.375,0.010,M.alu,0.10));                                        // Schürze — EN 81-20 5.4.5: mind. 0,75 m
  reg('haut',kg);
  // ── Schutzraum auf dem Dach (fährt mit — die Leere, die schützt) ──
  const kn=new THREE.Group();gKab.add(kn);
  kn.add(B(0,kh+0.26+0.50,0,0.25,0.50,0.35,M.neg));
  const ln=label('SCHUTZRAUM DACH — 0,5 × 0,7 × 1,0 m','#ff8aa0',0.30);ln.position.set(0,kh+1.45,0);kn.add(ln);
  reg('neg',kn);
  // ── ATMUNG (Ebene 8) — der Luftpfad als sichtbares Organ: unten ein, oben aus, aus DENSELBEN D.vent-Zahlen ──
  const gl=new THREE.Group();gKab.add(gl);
  const pmat=matc('p_luft',()=>new THREE.PointsMaterial({size:0.022,color:0x9fdcef,transparent:true,opacity:0.55,depthWrite:false}));
  const NP=Math.min(150,Math.round(50+D.A*16));
  const pos=new Float32Array(NP*3),seeds=[];
  const IN=[];                                                                                           // Einlass-Kanten = reale Zuluftorte
  if(!glas){IN.push({t:'seite',s:-1},{t:'seite',s:1});if(!D.durch)IN.push({t:'rueck'});}
  else IN.push({t:'glasG',s:-1},{t:'glasG',s:1});
  IN.push({t:'tuer'});if(D.durch)IN.push({t:'tuer2'});
  const rr2=rnd(1234+NP);
  for(let i=0;i<NP;i++){const e=IN[Math.floor(rr2()*IN.length)];let x0,z0;
    if(e.t==='seite'){x0=e.s*(kb/2-0.05);z0=(rr2()-0.5)*2*D.vent.sHL*0.9;}
    else if(e.t==='rueck'){x0=(rr2()-0.5)*2*D.vent.rHL*0.9;z0=-(kt/2-0.05);}
    else if(e.t==='glasG'){x0=e.s*(kb/2-0.24)+(rr2()-0.5)*0.24;z0=-(kt/2-0.14);}
    else if(e.t==='tuer2'){x0=(rr2()-0.5)*tE*0.8;z0=-(kt/2-0.06);}
    else{x0=(rr2()-0.5)*tE*0.8;z0=kt/2-0.06;}
    const fi=Math.floor(rr2()*D.lueftN);
    const fx=(fi-(D.lueftN-1)/2)*Math.min(0.62,kb*0.9/Math.max(1,D.lueftN));
    seeds.push({t:rr2(),v:0.14+rr2()*0.10,
      p0:[x0,0.10,z0],p1:[x0*0.45,kh*0.55,z0*0.45],p2:[fx,kh-0.10,-kt*0.15],p3:[fx,kh+0.46,-kt*0.15]});}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pts=new THREE.Points(geo,pmat);pts.frustumCulled=false;gl.add(pts);
  LUFTQ={geo:geo,seeds:seeds,n:NP};
  const kmat=matc('p_kegel',()=>new THREE.MeshBasicMaterial({color:0x6fd0e8,transparent:true,opacity:0.35,depthWrite:false}));
  const kegel=(x,y,z)=>{const k=new THREE.Mesh(new THREE.ConeGeometry(0.028,0.075,10),kmat);k.position.set(x,y,z);gl.add(k);};
  if(!glas)for(const sx of[-1,1])kegel(sx*(kb/2-0.10),0.16,0);else for(const sx of[-1,1])kegel(sx*(kb/2-0.24),0.16,-(kt/2-0.14));
  for(let i=0;i<D.lueftN;i++){const fx=(i-(D.lueftN-1)/2)*Math.min(0.62,kb*0.9/Math.max(1,D.lueftN));kegel(fx,kh+0.30,-kt*0.15);}
  const lb=label('ATMUNG — je \u2265 1 % von A: unten '+(D.vent.unten*1e4|0)+' cm\u00b2 \u00b7 oben '+(D.vent.oben*1e4|0)+' cm\u00b2','#9fdcef',0.30);
  lb.position.set(0,kh+0.80,0);gl.add(lb);
  reg('luft',gl);
}
function buildNeg(D){const gb=P.grube;
  gRoot.add(reg('neg',B(-(P.schachtB/2)*0.30,-gb+0.50,D.zK-0.05,0.25,0.50,0.35,M.neg)));
  const l1=label('SCHUTZRAUM GRUBE — 0,5 × 0,7 × 1,0 m','#ff8aa0',0.30);l1.position.set(-(P.schachtB/2)*0.30,-gb+1.25,D.zK);gRoot.add(reg('neg',l1));
  gRoot.add(reg('neg',B(0,(-0.35+D.H+P.kabH+0.30)/2,D.zK,D.kbEx/2,(D.H+P.kabH+0.65)/2,P.kabT/2,M.negB)));  // Fahrweg-Leere
  const l2=label('SCHUTZRAUM — die Leere, die schützt (EN 81-20)','#ff8aa0',0.40);l2.position.set(0,D.Ht+0.35,0);gRoot.add(reg('neg',l2));
}

// ── Maßlinien (Lehren räumlich) — Farbe = Zustand der zugehörigen Lehre ──
function caliper(a,b,colHex,txt,perp){const m=new THREE.LineBasicMaterial({color:colHex});const g=new THREE.Group();
  g.add(seg2(a,b,m));
  const t=perp||[0,0.05,0];
  g.add(seg2([a[0]-t[0],a[1]-t[1],a[2]-t[2]],[a[0]+t[0],a[1]+t[1],a[2]+t[2]],m));
  g.add(seg2([b[0]-t[0],b[1]-t[1],b[2]-t[2]],[b[0]+t[0],b[1]+t[1],b[2]+t[2]],m));
  const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2+0.10,(a[2]+b[2])/2];
  const hex='#'+colHex.toString(16).padStart(6,'0');const lb=label(txt,hex,0.34);lb.position.set(mid[0],mid[1],mid[2]);g.add(lb);
  return g;}
const STc={pass:0x4ec98a,warn:0xe8b54a,fail:0xe0664a};
function buildCal(D,res){const by=id=>res.find(r=>r.L.id===id).st;
  const sb=P.schachtB,st=P.schachtT,gb=P.grube,wt=0.14;
  const cZ=STc[by('zeit')],cG=STc[by('grube')],cK=STc[by('kopf')],cE=STc[by('eff')],cP=STc[by('prop')],cT=STc[by('tuer')];
  const x=-(sb/2+0.75),z=st/2+0.25;
  gRoot.add(reg('cal',caliper([x,0,z],[x,D.H,z],cZ,'FÖRDERHÖHE '+(D.H*1000|0),[0.06,0,0])));
  gRoot.add(reg('cal',caliper([x,0,z],[x,-gb,z],cG,'GRUBE '+(gb*1000|0),[0.06,0,0])));
  gRoot.add(reg('cal',caliper([x,D.H,z],[x,D.Ht,z],cK,'KOPF '+(P.kopf*1000|0),[0.06,0,0])));
  gRoot.add(reg('cal',caliper([-sb/2,D.Ht+0.30,0],[sb/2,D.Ht+0.30,0],cE,'SCHACHT-B '+(sb*1000|0),[0,0.06,0])));
  gRoot.add(reg('cal',caliper([sb/2+0.35,D.Ht+0.30,-st/2],[sb/2+0.35,D.Ht+0.30,st/2],cE,'SCHACHT-T '+(st*1000|0),[0,0.06,0])));
  gRoot.add(reg('cal',caliper([-P.kabB/2,P.kabH+0.55,D.zK],[P.kabB/2,P.kabH+0.55,D.zK],cP,'KABINE-B '+(P.kabB*1000|0),[0,0.06,0])));
  gRoot.add(reg('cal',caliper([sb/2+0.45,1.15,D.zKF],[sb/2+0.45,1.15,D.zKF-P.kabT],cP,'KABINE-T '+(P.kabT*1000|0),[0,0.06,0])));
  gRoot.add(reg('cal',caliper([-P.tuerB/2,0.10,st/2+wt+0.45],[P.tuerB/2,0.10,st/2+wt+0.45],cT,'TÜR '+(P.tuerB*1000|0),[0,0.06,0])));
}

// ════════════════════════════════════════════════════════════════════
// AUFBAU / REBUILD — ändere den Schacht → alles folgt live
// ════════════════════════════════════════════════════════════════════
let lastSpan=-1;
function rebuild(){
  clearGroup(gRoot);clearGroup(gGrund);
  for(const k in LREG)LREG[k].length=0;
  carDoors=null;landDoors=[];INDIC=null;FANS=[];LOCKS=[];LUFTQ=null;KABEL=null;KOMPQ=[];
  DER=derive(P);GEST=build(P);stoffeDerStufe();
  lift.y=Math.max(0,Math.min(lift.y,DER.H));
  if(lift.state!=='fahre'){const nf=Math.round(lift.y/P.geschossH);lift.y=Math.min(DER.H,Math.max(0,nf*P.geschossH));lift.target=lift.y;}
  gKab=new THREE.Group();gRoot.add(gKab);
  gGgw=new THREE.Group();gRoot.add(gGgw);
  const res=evalLehren(P);
  buildGrund(DER);buildSchacht(DER);buildLobbys(DER);buildLanding(DER);
  buildPkg(DER);buildSeile(DER);buildKabine(DER);
  buildFrame(DER);buildJoints(DER);buildNeg(DER);buildCal(DER,res);
  gKab.position.set(0,lift.y,DER.zK);
  if(DER.seit){gGgw.rotation.y=Math.PI/2;gGgw.position.set(DER.xgS,DER.H-lift.y,DER.zK);}
  else{gGgw.rotation.y=0;gGgw.position.set(0,DER.H-lift.y,DER.zG);}
  setWallOpacity();
  applyVis();applyDoors();
  renderTafel(res);
  const span=DER.Ht+P.grube;
  if(Math.abs(span-lastSpan)>0.01){lastSpan=span;fitCam();}
  applySchnitt();
}
function applyVis(){for(const k in LREG)for(const o of LREG[k])o.visible=show[k];}
function setWallOpacity(){M_HEUTE.schacht.opacity=schachtSolid?0.45:0.12;M_HEUTE.glasS.opacity=schachtSolid?0.34:0.16;}

// ── Lehren-Tafel rendern ──
function pct(v,dom){return Math.max(0,Math.min(100,(v-dom[0])/(dom[1]-dom[0])*100));}
function renderTafel(res){
  const list=document.getElementById('lrlist');let html='';let ok=0;
  for(const r of res){const L=r.L,v=r.v,st=r.st;if(st==='pass')ok++;
    const p=pct(v,L.dom),lo=pct(L.band[0],L.dom),hi=pct(L.band[1],L.dom);
    html+=`<div class="lr ${st}">
      <div class="lr-h"><span class="lr-lab">${L.lab}</span><span class="lr-val">${v.toFixed(v>=10?1:3)}${L.unit}</span></div>
      <div class="lr-bar"><div class="lr-band" style="left:${lo}%;width:${hi-lo}%"></div><div class="lr-mark" style="left:${p}%"></div></div>
      <div class="lr-hint">${L.hint}</div></div>`;}
  list.innerHTML=html;
  document.getElementById('score').innerHTML=`<b>${ok}</b> / ${res.length} in Toleranz`;
  const D=derive(P);
  document.getElementById('dnote').innerHTML=
    `Abgeleitet: Antrieb ≈ <b>${D.kW.toFixed(1)} kW</b> (gearless, η 0,85) · Kabine ≈ ${D.mKab} kg · Gegengewicht ≈ ${D.mGgw} kg · <b>${D.trag.n}×</b> ${({stahl:'Stahlseil ø10',riemen:'PU-Riemen 30×3',aramid:'Aramidseil ø8'})[D.trag.art]} · ${D.ratio}:1 · ${D.nS} Schienen · Förderhöhe ${(D.H).toFixed(1)} m · Licht ≈ <b>${D.lux.toFixed(0)} lx</b> · Luft ↓${(D.vent.unten*1e4).toFixed(0)} / ↑${(D.vent.oben*1e4).toFixed(0)} cm² (Soll ${(D.vent.soll*1e4).toFixed(0)} cm²)`;
}

// ════════════════════════════════════════════════════════════════════
// FAHRMODELL — ruckbegrenztes 7-Phasen-Profil (die Physik des Komforts):
//   Ruck J begrenzt da/dt → a rampt → v S-Kurve. Bremsweg wird laufend
//   gemessen; Kabine hängt am Seil-Feder-Dämpfer (Dehnung, Nachwippen).
// ════════════════════════════════════════════════════════════════════
function Spring(){this.x=0;this.v=0;}
Spring.prototype.step=function(drive,k,c,dt){const a=drive-k*this.x-c*this.v;this.v+=a*dt;this.x+=this.v*dt;return this.x;};
const spSeil=new Spring();
const lift={y:0,v:0,a:0,target:0,state:'idle',tripV:1,plan:null,tPlan:0};
let doorState='zu',door01=0,dwellT=0;
const calls=new Set();let travelDir=0,fangArm=false;
let mode='werkstatt',camMode='innen';
const rideCam={az:0,el:-0.04};

function dispatch(i){
  if(P.zuladung>100){hudMsg('ÜBERLAST — Zuladung reduzieren');if(doorState!=='auf')doorState='oeffnet';return;}
  lift.target=DER.floors[i];
  const sN=Math.abs(lift.target-lift.y),bN=P.beschl*P.beschl/Math.max(0.05,P.ruck);
  lift.tripV=Math.min(P.geschw,Math.max(0.05,Math.abs(lift.v),(-bN+Math.sqrt(bN*bN+4*P.beschl*sN))/2));   // Kurzetage: erreichbare Spitze EXAKT (ruckbewusst) — vorher Fitkurve √(sA)·0,95
  travelDir=Math.sign(lift.target-lift.y)||travelDir;
  lift.plan=null;lift.state='fahre';}
function callFloor(i){
  if(i<0||i>=P.etagen)return;
  if(lift.state==='fall'||lift.state==='fang'||lift.state==='fangHalt'){hudMsg('FANGPROBE LÄUFT …');return;}
  if(P.zuladung>100){hudMsg('ÜBERLAST — Zuladung reduzieren');if((doorState==='zu'||doorState==='schliesst')&&lift.state==='idle')doorState='oeffnet';return;}   // Tür-Service NUR im Stand — GEMESSEN (Fuzz Ep18): Überlast im Flug öffnete die Tür bei voller Fahrt
  if(Math.abs(DER.floors[i]-lift.y)<0.01&&lift.state!=='fahre'){if(doorState!=='auf')doorState='oeffnet';markBtns();return;}
  calls.add(i);markBtns();
  if(doorState==='zu'&&lift.state==='idle')dispatchNext();
}
// SAMMELSTEUERUNG: Rufe in Fahrtrichtung abarbeiten, dann wenden (vereinfachter Kollektiv-Algorithmus)
function nextCall(){if(!calls.size)return null;
  const y=lift.y,ahead=[];
  for(const i of calls){const dy=DER.floors[i]-y;
    if((travelDir>0&&dy>0.01)||(travelDir<0&&dy<-0.01))ahead.push(i);}
  if(travelDir!==0&&ahead.length)
    return ahead.sort((a,b)=>travelDir*(DER.floors[a]-DER.floors[b]))[0];
  let best=null,bd=1e9;
  for(const i of calls){const d=Math.abs(DER.floors[i]-y);if(d<bd){bd=d;best=i;}}
  return best;}
function dispatchNext(){const i=nextCall();if(i===null)return;calls.delete(i);dispatch(i);markBtns();}
// FANGPROBE (Taste F): Antriebsausfall simulieren — Begrenzer wacht, Fang greift
function beginFang(){lift.state='fall';lift.v=0;lift.a=0;lift.plan=null;calls.clear();markBtns();
  hudMsg('FANGPROBE: SIMULIERTER ANTRIEBSAUSFALL — Kabine fällt …');}
function startFangprobe(){if(mode!=='fahrt')return;
  if(lift.state!=='idle'){hudMsg('FANGPROBE: erst anhalten');return;}
  if(lift.y<P.geschossH*0.9){hudMsg('FANGPROBE: von höherer Etage starten (erst 1–9, dann F)');return;}
  if(doorState==='zu')beginFang();
  else{fangArm=true;doorState='schliesst';hudMsg('FANGPROBE: Türen schließen …');}}
function arrive(){lift.y=lift.target;lift.v=0;lift.a=0;lift.plan=null;lift.state='idle';doorState='oeffnet';dwellT=0;
  calls.delete(Math.round(lift.target/P.geschossH));markBtns();}
function updateLift(dt){
  if(lift.state==='fall'){lift.a=-3.4;lift.v+=lift.a*dt;lift.y+=lift.v*dt;   // Antrieb „versagt“ — Kabine beschleunigt abwärts
    if(lift.y<=0){lift.y=0;lift.v=0;lift.a=0;lift.state='fangHalt';lift.halt=1.6;hudMsg('AUF PUFFER AUFGESETZT — DIE GRUBE FÄNGT');}
    else if(Math.abs(lift.v)>=1.15*P.geschw){lift.state='fang';hudMsg('BEGRENZER LÖST AUS bei '+(1.15*P.geschw).toFixed(2)+' m/s → FANG');}
    return;}
  if(lift.state==='fang'){lift.a=5.5;lift.v+=lift.a*dt;                       // Fangkeile: harte, aber begrenzte Verzögerung
    if(lift.v>=0){lift.v=0;lift.a=0;lift.state='fangHalt';lift.halt=1.6;hudMsg('FANGVORRICHTUNG HÄLT ✓ — Keile greifen in die Schiene');}
    else{lift.y+=lift.v*dt;if(lift.y<=0){lift.y=0;lift.v=0;lift.a=0;lift.state='fangHalt';lift.halt=1.6;hudMsg('AUF PUFFER AUFGESETZT — DIE GRUBE FÄNGT');}}
    return;}
  if(lift.state==='fangHalt'){lift.a=0;lift.halt-=dt;
    if(lift.halt<=0){const f=Math.max(0,Math.min(P.etagen-1,Math.round(lift.y/P.geschossH)));
      lift.target=DER.floors[f];lift.tripV=0.30;travelDir=Math.sign(lift.target-lift.y)||0;
      lift.state='fahre';hudMsg('RÜCKHOLUNG ZUR NÄCHSTEN ETAGE …');}
    return;}
  if(lift.state!=='fahre'){lift.a=0;
    if(mode==='fahrt'){const err=lift.target-(lift.y+spSeil.x);               // NACHREGULIERUNG: Antrieb hält Bündigkeit trotz Seildehnung
      if(Math.abs(err)>0.0008)lift.y+=Math.max(-0.006,Math.min(0.006,err*2))*dt;}
    return;}
  // FAHRPLAN statt v-Servo — GEMESSEN 2026-07-27: der Servo mit J-gedeckelter a-Slew
  //   orbitierte bei a²/J ≳ 2 dauerhaft um die Etage (68/273 Zellen der (a×j)-Karte;
  //   a-Umkehr A/J bis 3,17 s ≫ Anflugzeit, arrive-Fenster vom Orbit unerreichbar;
  //   zwei Fenster-Kandidaten falsifiziert — die Ruckgrenze war nie der Engpass).
  //   Wurzel: dispatch kennt die ruckbewusste Spitze exakt — dieselbe Formel wird zum
  //   Zeit-Fahrplan wie im echten Umrichter. B16-Theorie gilt per Konstruktion;
  //   Grenzzyklus unmoeglich. Die alte Zwei-Phasen-Servokette (vProf/bEff/nah/vCeil/
  //   vSoll/aT/Jl) ist vollstaendig ersetzt, nicht ueberdeckt.
  if(!lift.plan){lift.plan=planFahrt(lift.y,lift.target,lift.tripV,P.beschl,Math.max(0.05,P.ruck));lift.tPlan=0;}
  lift.tPlan+=dt;
  if(lift.tPlan>=lift.plan.T){arrive();return;}
  const st=planEval(lift.plan,lift.tPlan);
  lift.y=st.y;lift.v=st.v;lift.a=st.a;
}
function updateDoorsSM(dt){
  const spd=1/(0.7+DER.tEff*1.1);
  if(doorState==='oeffnet'){door01+=spd*dt;if(door01>=1){door01=1;doorState='auf';dwellT=0;}}
  else if(doorState==='schliesst'){door01-=spd*dt;if(door01<=0){door01=0;doorState='zu';
    if(mode==='fahrt'){if(fangArm){fangArm=false;beginFang();}else if(lift.state==='idle'&&calls.size)dispatchNext();}}}
  else if(doorState==='auf'&&mode==='fahrt'){dwellT+=dt;const lim=(calls.size>0)?1.1:3.4;if(dwellT>lim)doorState='schliesst';}
}
function doorToggle(){if(lift.state!=='idle')return;
  if(doorState==='zu'||doorState==='schliesst')doorState='oeffnet';else doorState='schliesst';}
function applyDoors(){if(!carDoors)return;const tE=DER.tEff,off=door01*(tE/2+0.045);
  carDoors.L.position.x=-tE/4-off;carDoors.R.position.x=tE/4+off;
  if(carDoors.L2){carDoors.L2.position.x=-tE/4-off;carDoors.R2.position.x=tE/4+off;}
  for(const d of landDoors){const sync=Math.abs(lift.y-d.y)<0.03?door01:0;const o2=sync*(tE/2+0.045);
    d.L.position.x=-tE/4-o2;d.R.position.x=tE/4+o2;}}
const _kd=new THREE.Vector3(),_kup=new THREE.Vector3(0,1,0);
function updateRopes(){
  const BOT={kabTop:gKab.position.y+P.kabH+0.22, kabP:gKab.position.y+P.kabH+0.30,
             ggwTop:gGgw.position.y+DER.ggwH+0.04, ggwP:gGgw.position.y+DER.ggwH+0.12};
  const TOPS={kabUnt:gKab.position.y-0.26, ggwUnt:gGgw.position.y+0.05};
  for(const m of ROPES.list){
    if(m.userData.inv){const len=Math.max(0.05,TOPS[m.userData.topKey]-m.userData.fixY);   // Kompensation waechst nach OBEN
      m.scale.y=len;m.position.y=m.userData.fixY+len/2;continue;}
    const len=Math.max(0.05,m.userData.topY-BOT[m.userData.bot]);
    m.scale.y=len;m.position.y=m.userData.topY-len/2;}
  if(KABEL){const f=KABEL.fix,ky=gKab.position.y+KABEL.dy;                                 // Haengekabel: Parabel Wand -> Kabinenboden
    const mx=(f[0]+KABEL.kx)/2,my=Math.min(f[1],ky)-0.65,mz=(f[2]+KABEL.kz)/2;
    let px0=f[0],py0=f[1],pz0=f[2];
    for(let i=1;i<=KABEL.teile.length;i++){const t=i/KABEL.teile.length,a=1-t;
      const px=a*a*f[0]+2*a*t*mx+t*t*KABEL.kx, py=a*a*f[1]+2*a*t*my+t*t*ky, pz=a*a*f[2]+2*a*t*mz+t*t*KABEL.kz;
      const g=KABEL.teile[i-1],dx=px-px0,dy=py-py0,dz=pz-pz0,L=Math.sqrt(dx*dx+dy*dy+dz*dz)||0.001;
      g.position.set((px+px0)/2,(py+py0)/2,(pz+pz0)/2);
      _kd.set(dx/L,dy/L,dz/L);g.quaternion.setFromUnitVectors(_kup,_kd);g.scale.y=L*1.06;
      px0=px;py0=py;pz0=pz;}}}

// ════════════════════════════════════════════════════════════════════
// UI
// ════════════════════════════════════════════════════════════════════
const pdiv=document.getElementById('presets');
for(const name in PRESETS){const b=document.createElement('button');b.className='btn';b.textContent=name;
  if(name==='Personenlift')b.classList.add('on');
  b.onclick=()=>{Object.assign(P,PRESETS[name]);applyKultur(P.kultur);[...pdiv.children].forEach(c=>c.classList.remove('on'));b.classList.add('on');
    syncSliders();syncKultur();syncAusbau();rebuild();};pdiv.appendChild(b);}
// Kultur = AUSBAU-Preset · darunter die fünf freien, einzeln messbaren Wahlen
function applyKultur(name){const K=CULTURES[name];if(!K)return;P.kultur=name;
  P.wand=K.wand;P.boden=K.boden;P.decke=K.decke;P.spiegel=K.spiegel;P.griff=K.griff;
  if(name==='Industrie')P.panelHex=0x8a9096;if(name==='Edelstahl')P.panelHex=0xc8ccd2;}
function kulturMatch(){for(const cn in CULTURES){const K=CULTURES[cn];
  if(K.wand===P.wand&&K.boden===P.boden&&K.decke===P.decke&&K.spiegel===P.spiegel&&K.griff===P.griff)return cn;}return null;}
const cdiv=document.createElement('div');cdiv.style.cssText='margin-top:8px';pdiv.parentNode.insertBefore(cdiv,pdiv.nextSibling);
{const cl=document.createElement('div');cl.textContent='KULTUR';cl.style.cssText='font-size:10px;letter-spacing:1px;opacity:.55;margin:4px 0 2px';cdiv.appendChild(cl);}
for(const cn in CULTURES){const b=document.createElement('button');b.className='btn';b.textContent=cn;
  if(cn===P.kultur)b.classList.add('on');
  b.onclick=()=>{applyKultur(cn);syncKultur();syncAusbau();rebuild();};cdiv.appendChild(b);}
function syncKultur(){const m=kulturMatch();[...cdiv.querySelectorAll('button')].forEach(c=>c.classList.toggle('on',c.textContent===m));}
// AUSBAU (die Wahlen stehen im Kern, PARAMETER liest sie) — Wand · Boden · Decke · Spiegel: unabhängig wählbar, jede Wahl fällt unter die Lehren
const adiv=document.createElement('div');
const _sdivRef=document.getElementById('sliders');_sdivRef.parentNode.insertBefore(adiv,_sdivRef);
const ausbauBtns={};
for(const grp of AUSBAU){const t=document.createElement('div');t.className='sec-t';t.textContent=grp[1];adiv.appendChild(t);
  const row=document.createElement('div');row.className='row';adiv.appendChild(row);ausbauBtns[grp[0]]=[];
  for(const opt of grp[2]){const b=document.createElement('button');b.className='btn';b.textContent=opt[1];
    b.style.fontSize='10px';b.style.minWidth='48px';b.dataset.v=opt[0];
    b.onclick=()=>{P[grp[0]]=opt[0];syncKultur();syncAusbau();rebuild();};
    row.appendChild(b);ausbauBtns[grp[0]].push(b);}}
function syncAusbau(){for(const k in ausbauBtns)for(const b of ausbauBtns[k])b.classList.toggle('on',P[k]===b.dataset.v);}
syncAusbau();
// SCHNITT — ins Innere sehen: globale Clip-Ebenen (r128: renderer.clippingPlanes wirkt auf alle Materialien)
let schnitt='aus';
const _schBtn={aus:document.getElementById('schAus'),laengs:document.getElementById('schLae'),quer:document.getElementById('schQue')};
function applySchnitt(){
  if(schnitt==='laengs')R.clippingPlanes=[new THREE.Plane(new THREE.Vector3(1,0,0),0.001)];            // −x fällt: Blick auf die Tableau-Wand
  else if(schnitt==='quer')R.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,0,-1),DER.zK+0.02)];  // Front fällt: Blick in die Kabine
  else R.clippingPlanes=[];
  for(const k in _schBtn)_schBtn[k].classList.toggle('on',k===schnitt);}
function setSchnitt(m){schnitt=m;applySchnitt();}
_schBtn.aus.onclick=()=>setSchnitt('aus');_schBtn.laengs.onclick=()=>setSchnitt('laengs');_schBtn.quer.onclick=()=>setSchnitt('quer');
// Ebenen-Toggles
const ldiv=document.getElementById('layers');
const LY=[['frame','Rahmen'],['joints','Gelenke'],['cal','Lehren'],['pkg','Baukörper'],['seile','Seile'],['haut','Kabine'],['neg','Schutzraum'],['luft','Luft']];
LY.forEach(kv=>{const key=kv[0],lab=kv[1];const b=document.createElement('button');b.className='btn'+(show[key]?' on':'');b.textContent=lab;
  b.onclick=()=>{show[key]=!show[key];b.classList.toggle('on');applyVis();};ldiv.appendChild(b);});
function syncLayerButtons(){LY.forEach((kv,i)=>ldiv.children[i].classList.toggle('on',!!show[kv[0]]));}
// Ansicht
const kinB=document.getElementById('kin');kinB.onclick=doorToggle;
const wallB=document.getElementById('wallb');
wallB.onclick=()=>{schachtSolid=!schachtSolid;wallB.classList.toggle('on',schachtSolid);setWallOpacity();};
const ergB=document.getElementById('ergebnis');let ergOn=false;
ergB.onclick=()=>{ergOn=!ergOn;ergB.classList.toggle('on',ergOn);
  if(ergOn)Object.assign(show,{frame:false,joints:false,cal:false,pkg:true,seile:true,haut:true,neg:false});
  else     Object.assign(show,{frame:false,joints:false,cal:true, pkg:false,seile:true,haut:true,neg:false});
  applyVis();syncLayerButtons();};
// Paneel-Farben
const PANEELE=[['Edelstahl',0xc8ccd2],['Alpinweiß',0xe8eaee],['Anthrazit',0x2b3036],['Bordeaux',0x5d1f26],['Nachtblau',0x1c3350],['Salbei',0x5a6e5a],['Sand',0xcbb894]];
const prow=document.getElementById('paintrow');
PANEELE.forEach((pt,pi)=>{const sw=document.createElement('button');sw.className='sw';sw.title=pt[0];
  sw.style.cssText='width:21px;height:21px;border-radius:50%;border:2px solid rgba(120,150,175,.32);background:#'+pt[1].toString(16).padStart(6,'0')+';cursor:pointer;padding:0;flex:none';
  sw.onclick=()=>{if(pi===0){P.wand='geschliffen';}else{P.wand='pulver';P.panelHex=pt[1];}          // Farbe = Pulver-Werkstoff, erster Chip = Edelstahl geschliffen
    document.querySelectorAll('#paintrow .sw').forEach(b2=>b2.style.boxShadow='');sw.style.boxShadow='0 0 0 2px var(--steel-bright)';
    syncKultur();syncAusbau();rebuild();};
  prow.appendChild(sw);});
// Slider
const sdiv=document.getElementById('sliders');const sliderEls={};let lastGrp='';
const fmt=pp=>pp.step>=1?P[pp.id].toFixed(0):P[pp.id].toFixed(2);
PARAMS.forEach(pp=>{
  if(pp.grp!==lastGrp){const t=document.createElement('div');t.className='sec-t';t.textContent=pp.grp;sdiv.appendChild(t);lastGrp=pp.grp;}
  const wrap=document.createElement('div');wrap.className='sl';
  wrap.innerHTML=`<div class="sl-h"><span>${pp.lab}</span><span class="v" id="v_${pp.id}">${fmt(pp)}</span></div>`;
  const inp=document.createElement('input');inp.type='range';inp.min=pp.min;inp.max=pp.max;inp.step=pp.step;inp.value=P[pp.id];
  inp.oninput=()=>{P[pp.id]=parseFloat(inp.value);document.getElementById('v_'+pp.id).textContent=fmt(pp);
    if(pp.dyn){renderTafel(evalLehren(P));updateHUDLoad();}                     // Dynamik-Regler: kein Neubau, wirkt live
    else{[...pdiv.children].forEach(c=>c.classList.remove('on'));rebuild();}};
  wrap.appendChild(inp);
  if(pp.law){const lw=document.createElement('div');lw.className='law';lw.textContent='→ '+pp.law;wrap.appendChild(lw);}
  sdiv.appendChild(wrap);sliderEls[pp.id]=inp;});
function syncSliders(){PARAMS.forEach(pp=>{sliderEls[pp.id].value=P[pp.id];document.getElementById('v_'+pp.id).textContent=fmt(pp);});}

// ── Kamera-Fit (Werkstatt): rahmt den ganzen Schacht ──
const oc=new THREE.OrbitControls(cam,R.domElement);oc.enableDamping=true;oc.target.set(0,1.4,0);oc.minDistance=2.4;oc.maxDistance=40;oc.update();
function fitCam(){const Ht=DER.Ht,bot=-P.grube,span=Ht-bot,mid=(Ht+bot)/2;
  const d=Math.max(6.5,span*0.72);
  cam.position.set(d*0.78,mid+span*0.16,d*0.95);
  oc.target.set(0,mid,0);oc.maxDistance=Math.max(22,d*2.6);oc.update();
  key.position.set(7,Math.max(11,Ht+4),6);
  key.shadow.camera.top=Math.max(8,Ht+2);key.shadow.camera.far=Math.max(60,span*3);key.shadow.camera.updateProjectionMatrix();}

// ════════════════════════════════════════════════════════════════════
// FAHRT — Werkstatt ⇄ Kabine (Innen-/Außenkamera, HUD, Rufe)
// ════════════════════════════════════════════════════════════════════
const OVL='#brand,#lehren,#ctl,#leg,#hint';const hud=document.getElementById('hud');
const hFlr=document.getElementById('flr'),hDir=document.getElementById('dir'),hSpd=document.getElementById('spd'),
      hTst=document.getElementById('tst'),hZul=document.getElementById('zul'),hMsg=document.getElementById('hmsg'),
      fbtns=document.getElementById('fbtns');
const _savP=new THREE.Vector3(),_savT=new THREE.Vector3();
let msgTimer=null;
function hudMsg(t){hMsg.textContent=t;if(msgTimer)clearTimeout(msgTimer);msgTimer=setTimeout(()=>{hMsg.textContent='';},2400);}
function updateHUDLoad(){const kg=Math.round(P.zuladung/100*P.nennlast);
  hZul.textContent='Zuladung '+kg+' kg ('+P.zuladung.toFixed(0)+' %) · ~'+Math.max(0,Math.round(kg/75))+' P.';}
function markBtns(){const cur=Math.round(lift.y/P.geschossH);
  [...fbtns.children].forEach((b,i)=>{b.classList.toggle('on',calls.has(i)||((lift.state==='fahre')&&Math.abs(DER.floors[i]-lift.target)<0.01));
    b.classList.toggle('cur',i===cur&&lift.state!=='fahre');});}
function enterRide(){mode='fahrt';
  document.querySelectorAll(OVL).forEach(el=>el.style.display='none');hud.style.display='flex';
  _savP.copy(cam.position);_savT.copy(oc.target);oc.enabled=false;
  const nf=Math.round(lift.y/P.geschossH);lift.y=Math.min(DER.H,Math.max(0,nf*P.geschossH));lift.target=lift.y;lift.state='idle';
  camMode='innen';rideCam.az=0;rideCam.el=-0.04;calls.clear();travelDir=0;fangArm=false;
  fbtns.innerHTML='';for(let i=0;i<P.etagen;i++){const b=document.createElement('button');b.className='fbtn';
    b.textContent=(i===0?'EG':i);b.onclick=()=>callFloor(i);fbtns.appendChild(b);}
  doorState='oeffnet';dwellT=0;updateHUDLoad();markBtns();}
function exitRide(){mode='werkstatt';
  if(camMode==='aussen'){oc.minDistance=_wkMin;oc.maxDistance=_wkMax;}camMode='innen';
  if(lift.state!=='idle'){const f=Math.max(0,Math.min(P.etagen-1,Math.round(lift.y/P.geschossH)));
    lift.y=DER.floors[f];lift.target=lift.y;lift.v=0;lift.a=0;lift.plan=null;lift.state='idle';}
  fangArm=false;calls.clear();
  document.querySelectorAll(OVL).forEach(el=>el.style.display='');hud.style.display='none';
  oc.enabled=true;cam.position.copy(_savP);oc.target.copy(_savT);oc.update();}
document.getElementById('start').onclick=enterRide;
// Blick umsehen (Innenkamera)
let looking=false,_lpx=0,_lpy=0;
R.domElement.style.touchAction='none';
R.domElement.addEventListener('pointerdown',e=>{if(mode!=='fahrt'||camMode!=='innen')return;looking=true;_lpx=e.clientX;_lpy=e.clientY;});
addEventListener('pointermove',e=>{if(!looking)return;const dx=e.clientX-_lpx,dy=e.clientY-_lpy;_lpx=e.clientX;_lpy=e.clientY;
  rideCam.az=Math.max(-2.6,Math.min(2.6,rideCam.az-dx*0.005));
  rideCam.el=Math.max(-1.1,Math.min(1.1,rideCam.el-dy*0.005));});
addEventListener('pointerdown',e=>{if(mode!=='fahrt'||camMode!=='innen'||looking)return;             // Fallback: Drag greift auch neben dem Canvas
  if(e.target&&e.target.closest&&e.target.closest('#hud'))return;
  looking=true;_lpx=e.clientX;_lpy=e.clientY;});
addEventListener('pointerup',()=>{looking=false;});
// ── FAHRT-KAMERA ──
//   innen = Ich-Blick (rideCam: Maus/Pfeile umsehen).
//   außen = KEIN zweites Kamerasystem mehr. Wurzelbefund: der alte Außenorbit
//     hatte den Pivot hart auf der Schachtachse (0,·,0), lookAt fest verdrahtet,
//     Azimut geklemmt (±2,6 Maus / ±2,9 Pfeile — schon die Klemmen divergierten)
//     und NULL translatorische Freiheitsgrade. Jetzt folgen die bewährten
//     Werkstatt-OrbitControls der Kabine STARR (folgeSchritt: Nutzer-Offset
//     bleibt exakt erhalten) — Orbit frei, Pan (RMT), Zoom (Rad).
const follow=new THREE.Vector3();let _wkMin=2.4,_wkMax=40;
function enterAussen(){camMode='aussen';
  follow.set(0,gKab.position.y+P.kabH*0.55,DER.zK);
  _wkMin=oc.minDistance;_wkMax=oc.maxDistance;
  oc.minDistance=1.6;oc.maxDistance=70;oc.enabled=true;
  const d=Math.max(6,(P.schachtB+P.schachtT)*0.9+3);
  cam.position.set(follow.x+Math.sin(0.55)*d*0.94,follow.y+d*0.18,follow.z+Math.cos(0.55)*d*0.94);
  oc.target.copy(follow);oc.update();}
function enterInnen(){camMode='innen';oc.enabled=false;
  oc.minDistance=_wkMin;oc.maxDistance=_wkMax;
  rideCam.az=0;rideCam.el=-0.04;}
function updateRideCam(dt){const cabY=gKab.position.y;
  if(camMode==='innen'){
    const ex=0.03,ey=cabY+1.60,ez=DER.zK-P.kabT*0.30;
    cam.position.set(ex,ey,ez);
    const ca=Math.cos(rideCam.el);
    cam.lookAt(ex+Math.sin(rideCam.az)*ca,ey+Math.sin(rideCam.el),ez+Math.cos(rideCam.az)*ca);
  }else{
    const r=folgeSchritt(cam.position,oc.target,follow,{x:0,y:cabY+P.kabH*0.55,z:DER.zK},dt);
    follow.set(r.fol.x,r.fol.y,r.fol.z);
    cam.position.set(r.cam.x,r.cam.y,r.cam.z);
    oc.target.set(r.tgt.x,r.tgt.y,r.tgt.z);
    oc.update();
  }}
function setZul(v){P.zuladung=Math.max(0,Math.min(120,v));
  sliderEls.zuladung.value=P.zuladung;document.getElementById('v_zuladung').textContent=P.zuladung.toFixed(0);
  renderTafel(evalLehren(P));updateHUDLoad();}

// ── Tastatur ──
addEventListener('keydown',e=>{
  if(mode==='fahrt'){
    if(e.code==='Escape'){exitRide();return;}
    if(e.code==='KeyV'){if(camMode==='innen')enterAussen();else enterInnen();return;}
    if(e.code==='KeyO'){if(lift.state==='idle')doorState='oeffnet';return;}
    if(e.code==='KeyC'){if(doorState==='auf'||doorState==='oeffnet')doorState='schliesst';return;}
    if(e.code==='KeyK'){doorToggle();return;}
    if(e.code==='KeyL'){if(doorState==='schliesst'){doorState='oeffnet';hudMsg('LICHTGITTER UNTERBROCHEN → Tür reversiert');}
      else if(doorState==='auf'){dwellT=0;hudMsg('LICHTGITTER BELEGT — Tür bleibt offen');}return;}
    if(e.code==='KeyF'){startFangprobe();return;}
    if(e.code==='KeyN'){hudMsg('NOTRUF (EN 81-28): Sprechverbindung zur Leitstelle aufgebaut ✓ — Notlicht aktiv');return;}
    if(camMode==='innen'){
      if(e.code==='ArrowLeft'){rideCam.az=Math.max(-2.9,rideCam.az-0.12);return;}
      if(e.code==='ArrowRight'){rideCam.az=Math.min(2.9,rideCam.az+0.12);return;}
      if(e.code==='ArrowUp'){rideCam.el=Math.min(1.1,rideCam.el+0.08);return;}
      if(e.code==='ArrowDown'){rideCam.el=Math.max(-1.1,rideCam.el-0.08);return;}}
    if(e.code==='Minus'||e.code==='NumpadSubtract'||e.key==='-'){setZul(P.zuladung-10);return;}
    if(e.code==='Equal'||e.code==='NumpadAdd'||e.key==='+'){setZul(P.zuladung+10);return;}
    const m=e.code.match(/^(?:Digit|Numpad)([0-9])$/);if(m){callFloor(+m[1]);return;}
    return;}
  if(e.code==='KeyK'){doorToggle();return;}
  const order=['frame','joints','cal','pkg','seile','haut','neg','luft'];
  const map={Digit1:'frame',Digit2:'joints',Digit3:'cal',Digit4:'pkg',Digit5:'seile',Digit6:'haut',Digit7:'neg',Digit8:'luft'};
  if(map[e.code]){show[map[e.code]]=!show[map[e.code]];applyVis();const i=order.indexOf(map[e.code]);ldiv.children[i].classList.toggle('on');}
  if(e.code==='KeyX'){setSchnitt(schnitt==='aus'?'laengs':(schnitt==='laengs'?'quer':'aus'));}
  if(e.code==='KeyP'){const cur=[...pdiv.children].findIndex(c=>c.classList.contains('on'));
    pdiv.children[(cur+1+pdiv.children.length)%pdiv.children.length].click();}
});

// ── Loop ──
const clock=new THREE.Clock();let simT=0;
let lastFlr=-99,lastDir='',lastDoor='';
function simSchritt(dt){simT+=dt;
  updateLift(dt);updateDoorsSM(dt);applyDoors();
  const loadKg=P.zuladung/100*P.nennlast;
  spSeil.step(-(lift.a*0.35+loadKg*0.0012),P.seilRate,P.daempfung,dt);                 // Seildehnung: Beschleunigung + Beladung
  gKab.position.y=lift.y+spSeil.x;
  gGgw.position.y=DER.H-lift.y;
  updateRopes();
  for(const s of SPIN)s.g.rotation[s.ax||'x']+=s.s*lift.v/s.r*dt;
  for(const f of FANS)f.rotation.y+=5*dt;                                    // Lüfter drehen immer
  if(show.luft&&LUFTQ){const a=LUFTQ.geo.attributes.position.array;          // ATMUNG: Partikel folgen dem Luftpfad (Sockel → Kabine → Gitter/Lüfter)
    for(let i=0;i<LUFTQ.n;i++){const s=LUFTQ.seeds[i];s.t+=s.v*dt;if(s.t>1)s.t-=1;
      const t=s.t;let u,p,q;
      if(t<0.40){u=t/0.40;p=s.p0;q=s.p1;}else if(t<0.75){u=(t-0.40)/0.35;p=s.p1;q=s.p2;}else{u=(t-0.75)/0.25;p=s.p2;q=s.p3;}
      a[i*3]=p[0]+(q[0]-p[0])*u+Math.sin(simT*2.2+i)*0.008;
      a[i*3+1]=p[1]+(q[1]-p[1])*u;
      a[i*3+2]=p[2]+(q[2]-p[2])*u+Math.cos(simT*1.9+i)*0.008;}
    LUFTQ.geo.attributes.position.needsUpdate=true;}
  for(const l of LOCKS){const eng=Math.abs(lift.y-l.y)<0.03&&door01>0.02;    // Riegel schwenkt nur bei bündiger, gekuppelter Kabine
    const tgt=eng?-0.85:0;l.lever.rotation.z+=(tgt-l.lever.rotation.z)*Math.min(1,dt*10);}
  for(const a of AMPELN){const here=Math.abs(lift.y-a.y)<0.03&&door01>0.5;                        // Werkstatt bleibt ruhig:
    const zeig=show.haut&&((mode==='fahrt')||ergOn);                                               // Anzeigen nur in Fahrt/Ergebnis
    a.gn.visible=zeig&&here;a.rd.visible=zeig&&!here;}
  const flr=Math.max(0,Math.min(P.etagen-1,Math.round(lift.y/P.geschossH)));
  const dch=lift.v>0.05?'▲':(lift.v<-0.05?'▼':'●');
  if(flr!==lastFlr||dch!==lastDir){lastFlr=flr;lastDir=dch;
    if(INDIC)INDIC.set((dch==='●'?'':dch+' ')+(flr===0?'EG':flr));
    hFlr.textContent=(flr===0?'EG':flr);hDir.textContent=dch;
    if(mode==='fahrt')markBtns();}
  if(doorState!==lastDoor){lastDoor=doorState;
    hTst.textContent='Türen '+(doorState==='auf'?'offen':doorState==='zu'?'zu':doorState==='oeffnet'?'öffnen…':'schließen…');
    kinB.classList.toggle('on',doorState==='auf'||doorState==='oeffnet');}
  if(mode==='fahrt'){hSpd.textContent=Math.abs(lift.v).toFixed(2);updateRideCam(dt);}
  else oc.update();}
// animate = nur noch Takt + Bild; die komplette Simulation lebt in simSchritt(dt)
//   → das BAU-GATE (baugate_aufzug.mjs) treibt simSchritt deterministisch, ohne GL.
function animate(){requestAnimationFrame(animate);const dt=Math.min(1/30,clock.getDelta());
  simSchritt(dt);R.render(scene,cam);}
Object.assign(P,PRESETS['Personenlift']);applyKultur(P.kultur);
rebuild();updateHUDLoad();animate();
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);});
} finally {
__THREE.ColorManagement.enabled = __cm;
}
return window;
}
