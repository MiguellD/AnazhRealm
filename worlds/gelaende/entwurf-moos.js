// DIE BÜHNE DES ENTWURFS moos — GESCHRIEBEN von `werkbank entwurf einbau moos` aus artifacts/entwurf/moos/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: gelaende-core.js MOOS_ENTWURF (wirt.kern).
// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).
import * as __THREE from "three/webgpu";
export const KERN = {"entwurf":"moos","datei":"gelaende-core.js","ns":"MOOS_ENTWURF","namen":["mulberry32","R","rand","smooth","lerp","fbm2","LOGP","sub","H","nrmAt","polyCol","polyT","hypT"],"sha":"2f422e5d151e"};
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
const { mulberry32, R, rand, smooth, lerp, fbm2, LOGP, sub, H, nrmAt, polyCol, polyT, hypT } = __k;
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
const addEventListener = () => {}, location = { search: wirt.suche || '', hash: '', pathname: '/', href: '', origin: '', host: '', hostname: '', protocol: 'https:', reload() {}, assign() {}, replace() {} }; // prettier-ignore
// das Fenster der Seite liest Getter und Methoden des echten Fensters AN IHM (Object.create(globalThis) rief sie am falschen Träger:
// „Illegal invocation“ bei devicePixelRatio, requestAnimationFrame — platz6 A107) und schreibt in sein eigenes Fach, nie ins Spiel
const window = (() => { const eigen = {}; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore
// r128: animate() zeichnet EINMAL (die Schleife ist die des Wirts); Farben wie vor r139, ohne ColorManagement (Hex ist linear)
const requestAnimationFrame = () => 0, cancelAnimationFrame = () => {};
const __cm = __THREE.ColorManagement.enabled;
__THREE.ColorManagement.enabled = false;
try {
const T0 = performance.now();
const V3 = THREE.Vector3;
const logDir=new V3(LOGP.bx-LOGP.ax,0,LOGP.bz-LOGP.az).normalize();
const nrmV=(x,z)=>{const n=nrmAt(x,z);return new V3(n.x,n.y,n.z);}; // die Bühne rechnet mit Vektoren, der Kern mit Zahlen

/* =====================================================================
   3 · Renderer, Szene, Licht
   ===================================================================== */
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
const DPR=Math.min(window.devicePixelRatio||1,1.5);
renderer.setPixelRatio(DPR);
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.info.autoReset=false;
document.body.appendChild(renderer.domElement);

const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(34,innerWidth/innerHeight,0.4,5000);

// Sonne: tief, hinter der Szene (Gegenlicht)
const SUN_DIR=new V3(-0.28,0.40,-1).normalize();
const SUN_COL=new THREE.Color(1.0,0.84,0.64);
const SUN_TARGET=new V3(0,5,-20);
const sun=new THREE.SpotLight(SUN_COL,15,0,0.034,0,0);
sun.position.copy(SUN_TARGET).addScaledVector(SUN_DIR,2400);
sun.target.position.copy(SUN_TARGET);
sun.distance=0; sun.decay=0;
sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);
sun.shadow.camera.near=2200; sun.shadow.camera.far=2650;
sun.shadow.bias=-0.00002; sun.shadow.normalBias=0.012;
sun.shadow.radius=2;
scene.add(sun,sun.target);
sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
sun.shadow.updateMatrices(sun);
// Hinweis: decay=0 und distance=0 -> Strahldichte unabhängig vom Abstand, wie Sonnenlicht

/* ---------- Lichtfleck-Maske: Kronenlücken bilden die Sonnenscheibe ab
   (Lochkamera): weiche Scheiben; auf dem Boden werden sie elliptisch,
   weil die Maske im Strahlraum liegt.  ---------- */
function worldToSunUV(p){const v=new V3().copy(p).applyMatrix4(sun.shadow.matrix);return [v.x,v.y];}
function makeGobo(){
  const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  g.fillStyle='#000';g.fillRect(0,0,S,S);
  g.globalCompositeOperation='lighter';
  const fleck=(u,v,r,a,squash=1,rot=0)=>{const x=u*S,y=(1-v)*S;g.save();g.translate(x,y);g.rotate(rot);g.scale(1,squash);
    const gr=g.createRadialGradient(0,0,r*0.55,0,0,r);gr.addColorStop(0,`rgba(255,255,255,${a})`);gr.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.restore();};
  // Bild-Komposition: Flecken dort, wo das Auge hinsehen soll
  const pts=[[new V3(1,8,-3),70,0.95],[new V3(-7,7,-9),46,0.8],[new V3(10,6,-1),30,0.7],[new V3(-12,14,-48),80,0.9],[new V3(14,15,-52),60,0.8],[new V3(-22,1,4),40,0.6],[new V3(24,2,-18),55,0.7],[new V3(-3,13,-45),35,.7]];
  for(const [p,r,a] of pts){const [u,v]=worldToSunUV(p);fleck(u,v,r,a);}
  const r=mulberry32(77);
  for(let i=0;i<120;i++){const u=r(),v=r();const rr=6+Math.pow(r(),2)*40;fleck(u,v,rr,0.25+r()*0.6,0.8+r()*0.4,r()*3);}
  // Blätter und Zweige der Krone überdecken teils die Flecken
  g.globalCompositeOperation='source-over';
  for(let i=0;i<260;i++){const x=r()*S,y=r()*S,l=4+r()*14;g.save();g.translate(x,y);g.rotate(r()*6.3);g.fillStyle=`rgba(0,0,0,${0.35+r()*0.5})`;g.beginPath();g.ellipse(0,0,l,l*0.45,0,0,7);g.fill();g.restore();}
  g.strokeStyle='rgba(0,0,0,0.7)';for(let i=0;i<14;i++){g.lineWidth=1+r()*4;g.beginPath();let x=r()*S,y=r()*S;g.moveTo(x,y);for(let k=0;k<6;k++){x+=(r()-.5)*160;y+=(r()-.5)*160;g.lineTo(x,y);}g.stroke();}
  // Randzone schließt die Krone (der Kegelrand bleibt unsichtbar)
  const id=g.getImageData(0,0,S,S),d=id.data;
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const dx=(x/S-.5)*2,dy=(y/S-.5)*2,rr=Math.sqrt(dx*dx+dy*dy);const f=1-smooth(0.72,0.98,rr);const i=(y*S+x)*4;d[i]*=f;d[i+1]*=f;d[i+2]*=f;}
  g.putImageData(id,0,0);
  const c2=document.createElement('canvas');c2.width=c2.height=S;const g2=c2.getContext('2d');g2.filter='blur(2.5px)';g2.drawImage(c,0,0);
  const t=new THREE.CanvasTexture(c2);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const gobo=makeGobo();
sun.map=gobo;

/* ---------- Himmel unter dem Kronendach (Umgebung + Hintergrund) ---------- */
const GLSL_NOISE=`
float hash13(vec3 p3){p3=fract(p3*.1031);p3+=dot(p3,p3.zyx+31.32);return fract((p3.x+p3.y)*p3.z);}
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);vec3 u=f*f*(3.-2.*f);
 return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),u.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),u.x),u.y),
            mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),u.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),u.x),u.y),u.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vnoise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
float fbm3o(vec3 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*vnoise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s/.875;}
`;
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uSun:{value:SUN_DIR}},
vertexShader:`varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:GLSL_NOISE+`
uniform vec3 uSun;varying vec3 vDir;
void main(){
 vec3 d=normalize(vDir);float el=d.y;float az=atan(d.z,d.x);
 float sd=max(dot(d,uSun),0.);
 float toward=max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.);
 vec3 haze=vec3(.33,.35,.16)*(.55+1.6*pow(toward,3.)+2.5*pow(sd,12.));
 vec3 sky=vec3(1.4,1.6,1.8)*2.2;
 vec3 canopy=vec3(.012,.02,.007);
 float leafy=fbm(d*13.+2.);
 float gap=smoothstep(.57,.63,leafy+.05*(el-.5));
 // Kronenblätter im Gegenlicht leuchten gelbgrün
 vec3 lit=vec3(.25,.42,.05)*(.4+1.6*pow(toward,2.))*smoothstep(.4,.56,leafy);
 vec3 up=mix(canopy+lit,sky*(1.+6.*pow(sd,10.)),gap);
 float ca=smoothstep(.04,.40,el);
 // Unterwuchs (Farn, Jungbäume) im Gegenlicht: grüne Flecken, dazwischen Lichtpunkte
 vec3 q=vec3(az*16.,el*30.,1.);
 float us=fbm(q),us2=fbm(q*2.3+5.);
 float usMask=1.-smoothstep(.05,.3,el);
 vec3 shadeLeaf=vec3(.012,.022,.006);
 vec3 litLeaf=vec3(.28,.46,.06)*(.3+1.6*pow(toward,2.))*(.6+.8*us2);
 vec3 under=mix(shadeLeaf,litLeaf,smoothstep(.45,.62,us2));
 float gapU=smoothstep(.6,.68,us);
 under=mix(under,haze*1.3,gapU);
 vec3 col=mix(haze,under,usMask);
 col=mix(col,up,ca);
 // Stämme: nahe dunkel, ferne im Dunst (Luftperspektive)
 float wob=(vnoise(vec3(az*6.,el*3.,5.))-.5)*.12*el;
 float t1=smoothstep(.76,.79,vnoise(vec3((az+wob)*11.,1.,1.))+.04*el);
 float t2=smoothstep(.75,.775,vnoise(vec3((az+wob*.6)*33.,3.,7.)));
 float t3=smoothstep(.72,.74,vnoise(vec3(az*80.,9.,2.)));
 float trunkV=smoothstep(-.02,.06,el)*(1.-ca*.4);
 col=mix(col,haze*.72,t3*trunkV*.7);
 col=mix(col,haze*.42,t2*trunkV*.85);
 col=mix(col,vec3(.012,.014,.01)+haze*.1+lit*.2,t1*trunkV);
 // Lichtpunkte: Sonne durch kleine Lücken (werden im Bokeh zu Scheiben)
 float sp=vnoise(d*150.);float sp2=vnoise(d*61.+4.);
 col+=vec3(1.,.9,.65)*smoothstep(.9,.97,sp)*smoothstep(.5,.7,sp2)*(3.+14.*pow(toward,3.))*smoothstep(-.03,.25,el)*(1.-gap*.5);
 if(el<0.) col=mix(col,vec3(.02,.017,.01),smoothstep(0.,-.1,el));
 col+=vec3(1.,.82,.58)*pow(sd,60.)*6.;
 gl_FragColor=vec4(col,1.);
}`});
const skyScene=new THREE.Scene();
skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(100,64,32),skyMat));
const cubeRT=new THREE.WebGLCubeRenderTarget(512,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
const cubeCam=new THREE.CubeCamera(1,1000,cubeRT);
cubeCam.update(renderer,skyScene);
const pmrem=new THREE.PMREMGenerator(renderer);
const envTex=pmrem.fromCubemap(cubeRT.texture).texture;
scene.environment=envTex;
scene.background=cubeRT.texture;
scene.backgroundBlurriness=0.12;
const FOG_COL=new THREE.Color(.20,.25,.13);
scene.fog=new THREE.FogExp2(FOG_COL,0.0007);

/* =====================================================================
   4 · Shader-Einspritzung: Licht im Blattgewebe
   Einschichtiges Blatt: Chlorophyll absorbiert Rot/Blau, transmittiert
   Gelbgrün. Rückseitige Durchleuchtung (diffus) + Vorwärtsstreuung
   (Blick gegen die Sonne). Tiefe im Polster: Beer-Lambert-Abschwächung
   des Himmelslichts mit dem Abstand von der Triebspitze.
   ===================================================================== */
const TRANS=`
void transmitLight(const in IncidentLight dl,const in vec3 n,const in vec3 v,inout ReflectedLight rl){
 float back=max(dot(-n,dl.direction),0.);
 float fwd=pow(max(dot(-v,dl.direction),0.),7.);
 rl.directDiffuse+=dl.color*gTrans*RECIPROCAL_PI*(back*1.1+fwd*2.6*(.3+back));
}
#undef RE_Direct
#define RE_Direct(a,b,c,d,e,f,g) RE_Direct_Physical(a,b,c,d,e,f,g); transmitLight(a,c,d,g)
`;
let progKey=0;
function inject(mat,o){
  const key='m'+(progKey++);
  mat.customProgramCacheKey=()=>key;
  mat.onBeforeCompile=(sh)=>{
    Object.assign(sh.uniforms,o.uniforms||{});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWPos;\n'+(o.vertHead||''))
      .replace('#include <project_vertex>',`#include <project_vertex>
      { vec4 wp=vec4(transformed,1.0);
        #ifdef USE_INSTANCING
          wp=instanceMatrix*wp;
        #endif
        wp=modelMatrix*wp; vWPos=wp.xyz; }
      ${o.vertMain||''}`);
    let f=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWPos;\nvec3 gTrans=vec3(0.);float gOcc=1.;float gRough=.7;float gBump=0.;\n'+GLSL_NOISE+(o.fragHead||''))
      .replace('#include <color_fragment>','#include <color_fragment>\n'+(o.color||''))
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=gRough;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(o.normal||''))
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=gOcc;reflectedLight.indirectSpecular*=gOcc;reflectedLight.directDiffuse*=mix(1.,gOcc,.45);reflectedLight.directSpecular*=gOcc;');
    if(o.trans) f=f.replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\n'+TRANS);
    sh.fragmentShader=f;
  };
  return mat;
}
// Höhen-Relief über Bildschirm-Ableitungen (Mikrorelief ohne Textur)
const BUMP=`
{ vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition);
  float hx=dFdx(gBump),hy=dFdy(gBump);
  vec3 r1=cross(dpy,normal),r2=cross(normal,dpx);float det=dot(dpx,r1)*faceDirection;
  vec3 gr=sign(det)*(hx*r1+hy*r2);normal=normalize(abs(det)*normal-gr); }`;

/* =====================================================================
   5 · Gelände
   ===================================================================== */
function buildTerrain(){
  const NX=460,NZ=560;
  const B1=4.6,A1=900,s1=Math.sinh(B1);
  const B2=4.8,A2=1800,s2=Math.sinh(B2);
  const vmin=Math.asinh(-40*s2/A2)/B2;
  const nv=(NX+1)*(NZ+1);
  const pos=new Float32Array(nv*3),mat=new Float32Array(nv*4);
  let k=0;
  for(let j=0;j<=NZ;j++){const v=vmin+(1-vmin)*j/NZ;const z=-5-A2*Math.sinh(B2*v)/s2;
    for(let i=0;i<=NX;i++){const u=-1+2*i/NX;const x=A1*Math.sinh(B1*u)/s1;
      const s=sub(x,z);let moss=0,wet=.5;
      if(Math.abs(x)<60&&z>-90&&z<30){const n=nrmAt(x,z);const pT=polyT(x,z,s,n);const hT=hypT(x,z,s,n,pT);moss=Math.min(1,Math.max(pT/0.5,hT/0.2));}
      wet=Math.min(1,0.35+0.55*moss+0.25*fbm2(x*.08,z*.08,2)+0.2*(1-s.rw));
      pos[k*3]=x;pos[k*3+1]=s.h;pos[k*3+2]=z;mat[k*4]=s.rw;mat[k*4+1]=s.lw;mat[k*4+2]=moss;mat[k*4+3]=wet;k++;}}
  const idx=new Uint32Array(NX*NZ*6);let q=0;
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;idx[q++]=a;idx[q++]=c;idx[q++]=b;idx[q++]=b;idx[q++]=c;idx[q++]=d;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aMat',new THREE.BufferAttribute(mat,4));g.setIndex(new THREE.BufferAttribute(idx,1));g.computeVertexNormals();
  const m=inject(new THREE.MeshStandardMaterial({roughness:.8,metalness:0,envMapIntensity:1}),{
    uniforms:{uLogDir:{value:logDir}},
    vertHead:'attribute vec4 aMat;varying vec4 vMat;',vertMain:'vMat=aMat;',
    fragHead:'varying vec4 vMat;uniform vec3 uLogDir;',
    color:`
    vec3 P=vWPos;
    float n1=fbm3o(P*.12),n2=fbm3o(P*.8),n3=vnoise(P*7.);
    vec3 soil=mix(vec3(.022,.014,.009),vec3(.06,.038,.022),n2);
    soil=mix(soil,vec3(.12,.085,.05),smoothstep(.8,.97,n3)*.6);
    float far=smoothstep(55.,170.,length(P.xz-vec2(0.,-15.)));
    vec3 litter=mix(vec3(.085,.045,.02),vec3(.15,.085,.035),fbm3o(P*.3))*(.55+.7*vnoise(P*1.4));
    float mf=smoothstep(.52,.62,fbm3o(P*.018+7.));
    litter=mix(litter,vec3(.035,.07,.016)*(.7+.6*vnoise(P*.5)),mf);
    soil=mix(soil,litter,max(far,.45*smoothstep(.45,.7,n1)));
    vec3 rock=vec3(.11,.105,.092)*(.72+.56*fbm3o(P*1.6));
    rock*=1.-.5*step(.84,vnoise(P*9.));
    rock=mix(rock,vec3(.24,.22,.19),step(.88,vnoise(P*12.+3.))*.6);
    float lich=smoothstep(.5,.58,fbm3o(P*.5+3.))*(1.-vMat.z);
    rock=mix(rock,mix(vec3(.30,.31,.25),vec3(.22,.25,.11),vnoise(P*.9)),lich*.8);
    rock=mix(rock,vec3(.32,.30,.24),smoothstep(.7,.74,vnoise(P*2.2+9.))*lich*.6);
    float al=dot(P,uLogDir);vec3 pp=P-uLogDir*al;
    float fiss=fbm3o(vec3(al*.07,pp.y*1.6,pp.z*1.6+pp.x*1.6));
    vec3 bark=mix(vec3(.022,.014,.008),vec3(.085,.056,.032),smoothstep(.35,.65,fiss));
    vec3 alb=mix(soil,rock,vMat.x);alb=mix(alb,bark,vMat.y);
    alb=mix(alb,vec3(.018,.02,.008),smoothstep(0.,.35,vMat.z));
    alb*=mix(1.,.6,vMat.w);
    diffuseColor.rgb=alb;
    gRough=mix(.88,.55,vMat.w*(1.-lich));
    gBump=vMat.x*(fbm3o(P*2.)*.22+vnoise(P*15.)*.035)+vMat.y*fiss*.45+(1.-vMat.x-vMat.y)*n2*.12;`,
    normal:BUMP});
  const mesh=new THREE.Mesh(g,m);mesh.receiveShadow=true;mesh.castShadow=true;return mesh;
}
scene.add(buildTerrain());

/* =====================================================================
   6 · Moos-Geometrie: Trieb = Stämmchen + spiralig gestellte Blättchen
   Blattstellung nach dem Goldenen Winkel (137,5°). Wachstum nur an der
   Spitze: junge Blätter klein, aufrecht (Knospe), reife abstehend und
   zurückgebogen (feucht), unterhalb der Lichtzone sterben sie ab, werden
   braun und legen sich an (trocken, angedrückt).
   ===================================================================== */
class GeoBuf{constructor(){this.p=[];this.a=[];this.i=[];}
  v(p,a0,a1,a2){this.p.push(p.x,p.y,p.z);this.a.push(a0,a1,a2);return this.p.length/3-1;}
  t(a,b,c){this.i.push(a,b,c);}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('aLeaf',new THREE.Float32BufferAttribute(this.a,3));g.setIndex(this.i);g.computeVertexNormals();g.computeBoundingSphere();return g;}}

function tube(G,pts,radiusFn,sides,attrFn){
  const n=pts.length,T=[];
  for(let i=0;i<n;i++)T.push(new V3().subVectors(pts[Math.min(i+1,n-1)],pts[Math.max(i-1,0)]).normalize());
  let nr=Math.abs(T[0].y)<0.9?new V3(0,1,0):new V3(1,0,0);nr=nr.sub(T[0].clone().multiplyScalar(nr.dot(T[0]))).normalize();
  const base=G.p.length/3;
  for(let i=0;i<n;i++){
    nr.sub(T[i].clone().multiplyScalar(nr.dot(T[i]))).normalize();
    const b=new V3().crossVectors(T[i],nr);const t=i/(n-1);const at=attrFn(t);
    for(let k=0;k<sides;k++){const a=k/sides*Math.PI*2;const r=radiusFn(t,a);
      G.v(pts[i].clone().addScaledVector(nr,Math.cos(a)*r).addScaledVector(b,Math.sin(a)*r),at[0],at[1],at[2]);}}
  for(let i=0;i<n-1;i++)for(let k=0;k<sides;k++){const a=base+i*sides+k,b=base+i*sides+(k+1)%sides,c=a+sides,d=b+sides;G.t(a,c,b);G.t(b,c,d);}
}
const LS={2:[0,.5,1],3:[0,.3,.68,1],4:[0,.14,.42,.72,1]};
function leaf(G,base,up,phi,theta,rec,len,W,d,K,cup,prof,bendVec,falc){
  let r=new V3(Math.cos(phi),0,Math.sin(phi));r.addScaledVector(up,-r.dot(up));
  if(r.lengthSq()<1e-6) r.set(1,0,0); r.normalize();
  const w=new V3().crossVectors(up,r).normalize();
  const ls=LS[K];let pos=base.clone(),prevL=0;const rows=[];
  for(let k=0;k<ls.length;k++){const l=ls[k];
    const a=theta+rec*l*l;
    const n=up.clone().multiplyScalar(Math.sin(a)).addScaledVector(r,-Math.cos(a));
    if(k>0){const lm=(l+prevL)/2,am=theta+rec*lm*lm;const dm=up.clone().multiplyScalar(Math.cos(am)).addScaledVector(r,Math.sin(am));if(bendVec)dm.addScaledVector(bendVec,falc*lm).normalize();pos.addScaledVector(dm,(l-prevL)*len);}
    prevL=l;const hw=W*prof(l),c=hw*cup;
    const L_=pos.clone().addScaledVector(w,-hw).addScaledVector(n,c),M_=pos.clone().addScaledVector(n,-hw*.12),R_=pos.clone().addScaledVector(w,hw).addScaledVector(n,c);
    rows.push([G.v(L_,d,l,-1),G.v(M_,d,l,0),G.v(R_,d,l,1)]);}
  for(let k=0;k<rows.length-1;k++){const[a0,a1,a2]=rows[k],[b0,b1,b2]=rows[k+1];G.t(a0,a1,b0);G.t(a1,b1,b0);G.t(a1,a2,b1);G.t(a2,b2,b1);}
}
const profPoly=l=>l<0.14?1.0:0.62*Math.pow(1-(l-0.14)/0.86,0.7);    // Scheide, dann schmale Spreite
const profHyp=l=>Math.pow(Math.sin(Math.PI*Math.min(1,l*0.9+0.1)),0.8)*(1-l*0.5); // eiförmig-lanzettlich, sichelförmig

const POLY_L=3.6;
function buildPoly(seed,o){
  const rg=mulberry32(seed),G=new GeoBuf(),L=POLY_L;
  const baz=rg()*6.283,bend=o.bend;
  const stemPt=t=>new V3(Math.cos(baz)*bend*t*t,t*L,Math.sin(baz)*bend*t*t);
  const stemTan=t=>new V3(Math.cos(baz)*2*bend*t,L,Math.sin(baz)*2*bend*t).normalize();
  const sp=[];for(let i=0;i<=10;i++)sp.push(stemPt(i/10));
  tube(G,sp,t=>0.022*(1-0.35*t),5,t=>[(1-t)*L,0,2]);
  const N=o.leafN;
  for(let i=0;i<N;i++){
    const fi=i/(N-1),d=o.dMax*Math.pow(fi,1.3)+0.015,t=1-d/L;
    const phi=i*2.39996+(rg()-.5)*0.3;
    const youth=smooth(0,0.5,d);
    let theta,len,rec,W=o.leafW*(0.9+0.2*rg());
    if(d<o.green){theta=lerp(0.1,o.spread,smooth(0.02,0.6,d))+(rg()-.5)*0.18;len=o.leafLen*(0.3+0.7*youth)*(0.88+0.24*rg());rec=o.recurve*youth*(0.7+0.6*rg());}
    else{theta=lerp(o.spread*0.85,0.3,smooth(o.green,o.green+0.7,d))+(rg()-.5)*0.25;len=o.leafLen*(0.55+0.4*rg());rec=-0.25+0.5*rg();W*=0.8;}
    leaf(G,stemPt(t),stemTan(t),phi,theta,rec,len,W,d,4,o.cup,profPoly,null,0);
  }
  return G.build();
}
const HYP_L=1.5;
function buildHyp(seed,o){
  // gefiedertes, kriechendes Sprösschen: lokal y = Wuchsrichtung, z = Substratnormale
  const rg=mulberry32(seed),G=new GeoBuf(),L=HYP_L;
  const main=t=>new V3(0.15*Math.sin(t*2.5+o.ph)*t,t*L,0.22*Math.sin(Math.PI*t)*o.arch+0.1*t-0.15*t*t*t);
  const pts=[];for(let i=0;i<=8;i++)pts.push(main(i/8));
  const down=new V3(0,0,-1);
  tube(G,pts,t=>0.012,3,t=>[(1-t)*L*0.6,0,2]);
  const axisLeaves=(P,Tn,n,size,dBase,span)=>{for(let i=0;i<n;i++){const fi=i/(n-1);const tt=fi;const p=P(1-tt);const up=Tn(1-tt);const d=dBase+tt*span;
      leaf(G,p,up,i*2.39996+rg()*.3,0.55+0.25*smooth(0,.3,tt),0.5,size*(0.45+0.55*smooth(0,.35,tt)),0.034*size/0.15,d,2,0.35,profHyp,down,0.9);}};
  const mainTan=t=>{const a=main(Math.max(0,t-.02)),b=main(Math.min(1,t+.02));return b.sub(a).normalize();};
  axisLeaves(main,mainTan,o.nMain,0.15,0,L*0.6);
  const nb=o.nBr;
  for(let b=0;b<nb;b++){
    const t0=0.12+0.72*b/(nb-1),side=b%2?1:-1;const P0=main(t0);const Tm=mainTan(t0);
    const bl=(0.55*(1-t0)+0.15)*(0.85+0.3*rg());
    const bd=new V3(side,0,0.15).normalize().multiplyScalar(Math.sin(0.95)).addScaledVector(Tm,Math.cos(0.95)).normalize();
    const BP=t=>P0.clone().addScaledVector(bd,t*bl).addScaledVector(Tm,0.12*t*t*bl).add(new V3(0,0,-0.05*t*t));
    const BT=t=>{const a=BP(Math.max(0,t-.03)),c=BP(Math.min(1,t+.03));return c.sub(a).normalize();};
    const bp=[];for(let i=0;i<=4;i++)bp.push(BP(i/4));tube(G,bp,()=>0.008,3,t=>[(1-t0)*L*0.6,0,2]);
    axisLeaves(BP,BT,o.nLeafBr,0.11,0,(1-t0)*L*0.6+bl*0.3);
  }
  return G.build();
}
/* Sporophyt (Polytrichum): Seta (rotbraun, durchscheinend), Kapsel
   vierkantig mit Apophyse, junge Kapseln unter goldener Haar-Kalyptra.
   Kapseln neigen sich mit der Reife (Sporenausbreitung im Wind). */
function buildSporo(seed,o){
  const rg=mulberry32(seed),G=new GeoBuf();
  const L=o.L,incl=o.incl,az=rg()*6.283;const dx=Math.cos(az),dz=Math.sin(az);
  const pts=[];let p=new V3(0,0,0),dir=new V3(0.05*dx,1,0.05*dz).normalize();const n=16;
  for(let i=0;i<=n;i++){pts.push(p.clone());const t=i/n;const bendHere=t>0.82?incl/((1-0.82)*n):0.02*Math.sin(t*6.0);
    const side=new V3(dx,0,dz);dir.addScaledVector(side,Math.sin(bendHere)).normalize();p=p.clone().addScaledVector(dir,L/n);}
  tube(G,pts,t=>0.013*(1-0.25*t),5,t=>[0,t,3]);
  const top=pts[n],ax=dir.clone();
  const cl=0.42,cpts=[];for(let i=0;i<=10;i++)cpts.push(top.clone().addScaledVector(ax,i/10*cl));
  const sq=(a)=>{const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));return 1/Math.pow(Math.pow(c,4)+Math.pow(s,4),0.25);};
  const prof=t=>t<0.12?lerp(0.016,0.07,smooth(0,0.12,t)):t<0.78?0.074+0.006*Math.sin(t*3):lerp(0.074,0.01,smooth(0.78,1,t));
  tube(G,cpts,(t,a)=>prof(t)*(t>0.15&&t<0.78?sq(a)*0.88:1),12,t=>[0,t,4]);
  if(o.calyptra){const kp=[];for(let i=0;i<=10;i++)kp.push(top.clone().addScaledVector(ax,-0.12+i/10*(cl+0.22)));
    tube(G,kp,(t,a)=>lerp(0.1,0.02,Math.pow(t,1.6))*(1+0.12*Math.sin(a*7+t*20)),10,t=>[0,t,5]);}
  return G.build();
}

/* ---------- Moos-Material ---------- */
function mossMaterial(P){
  return inject(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,shadowSide:THREE.DoubleSide,roughness:.5,metalness:0,envMapIntensity:1.0}),{
    trans:true,
    uniforms:{uYoung:{value:P.young},uMature:{value:P.mature},uOld:{value:P.old},uDead:{value:P.dead},uTip:{value:P.tip},uTransG:{value:P.transG},uTransB:{value:P.transB},uGreen:{value:P.green},uOccK:{value:P.occK}},
    vertHead:'attribute vec3 aLeaf;attribute vec2 aInst;varying vec3 vLeaf;varying vec2 vInst;',
    vertMain:'vLeaf=aLeaf;vInst=aInst;',
    fragHead:'varying vec3 vLeaf;varying vec2 vInst;uniform vec3 uYoung,uMature,uOld,uDead,uTip,uTransG,uTransB;uniform float uGreen,uOccK;',
    color:`
    float d=vLeaf.x,l=vLeaf.y,u=vLeaf.z,au=abs(u);
    vec3 alb,tr;float occ=1.;
    float wet=vInst.x;
    if(u<1.5){
      alb=mix(uYoung,uMature,smoothstep(.04,.55,d));
      alb=mix(alb,uOld,smoothstep(uGreen*.75,uGreen*1.1,d));
      alb=mix(alb,uDead,smoothstep(uGreen*1.1,uGreen*1.6,d));
      alb*=mix(1.3,.8,smoothstep(0.,.55,au));            // Rippe heller, Rand dunkler
      alb*=.88+.12*sin(au*34.+l*3.);                    // Lamellen
      alb=mix(alb,uTip,smoothstep(.8,1.,l)*.7);          // Spitze rotbraun
      float live=1.-smoothstep(uGreen*.85,uGreen*1.3,d);
      tr=mix(uTransB,uTransG*(1.+.5*(1.-smoothstep(0.,.5,d))),live)*mix(1.,.65,smoothstep(0.,.6,au));
      occ=clamp(exp(-d*uOccK),.035,1.);
      gRough=mix(.62,.3,wet);
    } else if(u<2.5){
      alb=vec3(.05,.022,.01);tr=vec3(.09,.025,.006);occ=clamp(exp(-d*uOccK),.03,1.);gRough=.55;
    } else if(u<3.5){
      alb=mix(vec3(.08,.02,.007),vec3(.26,.12,.025),smoothstep(.0,1.,l));tr=mix(vec3(.22,.035,.005),vec3(.42,.2,.03),l);gRough=.4;
      occ=mix(.25,1.,smoothstep(0.,.35,l));
    } else if(u<4.5){
      alb=mix(vec3(.11,.09,.03),vec3(.20,.10,.03),smoothstep(.6,1.,l));alb=mix(alb,vec3(.30,.07,.02),smoothstep(.85,.95,l));tr=alb*1.6;gRough=.35;
    } else {
      float hair=vnoise(vec3(l*60.,vWPos.x*40.,vWPos.z*40.));
      alb=vec3(.42,.30,.11)*(.7+.5*hair);tr=vec3(.9,.6,.18);gRough=.85;
    }
    alb*=vec3(1.+vInst.y*.12,1.,1.-vInst.y*.22);
    alb*=mix(1.,.8,wet);
    diffuseColor.rgb=alb;gTrans=tr*mix(.7,1.,wet);gOcc=occ;`});
}
const C=(r,g,b)=>new THREE.Color(r,g,b);
const polyMat=mossMaterial({young:C(.15,.26,.035),mature:C(.03,.085,.016),old:C(.065,.055,.018),dead:C(.045,.028,.014),tip:C(.12,.05,.02),transG:C(.28,.46,.05),transB:C(.22,.1,.025),green:1.45,occK:1.35});
const hypMat=mossMaterial({young:C(.34,.36,.06),mature:C(.13,.17,.03),old:C(.12,.08,.028),dead:C(.06,.04,.018),tip:C(.3,.3,.07),transG:C(.55,.6,.09),transB:C(.25,.14,.04),green:1.0,occK:0.9});

/* =====================================================================
   7 · Besiedeln: Triebe platzieren
   ===================================================================== */
const polyVariants=[];
for(let v=0;v<7;v++)polyVariants.push(buildPoly(100+v,{leafN:31+((v*3)%7),dMax:1.95,green:1.45,spread:1.08+0.07*(v%4),recurve:0.35+0.08*(v%5),leafLen:0.5+0.035*(v%5),leafW:0.052,cup:0.5,bend:0.08+0.05*(v%3)}));
const hypVariants=[];
for(let v=0;v<5;v++)hypVariants.push(buildHyp(300+v,{nMain:12,nBr:6,nLeafBr:5,arch:0.8+0.2*v,ph:v}));
const sporoVariants=[
  buildSporo(501,{L:4.2,incl:0.25,calyptra:true}),buildSporo(502,{L:5.0,incl:1.05,calyptra:false}),
  buildSporo(503,{L:4.6,incl:1.35,calyptra:false}),buildSporo(504,{L:3.6,incl:0.4,calyptra:true}),buildSporo(505,{L:5.4,incl:0.9,calyptra:false})];

const polyInst=polyVariants.map(()=>[]),hypInst=hypVariants.map(()=>[]),sporoInst=sporoVariants.map(()=>[]);
const drops=[];
const UPV=new V3(0,1,0),tmpQ=new THREE.Quaternion(),spinQ=new THREE.Quaternion(),M4=new THREE.Matrix4();
const shootTips=[];
{ // Polytrichum: gejittertes Raster, Zelle 0,3 cm
  const cell=0.3;
  for(let x=-36;x<34;x+=cell)for(let z=-30;z<16;z+=cell){
    const px=x+rand(0,cell),pz=z+rand(0,cell);
    const s=sub(px,pz);if(s.lw>0.3)continue;
    const n=nrmAt(px,pz);const T=polyT(px,pz,s,n);if(T<0.22)continue;
    const e=0.35;const E=(a,b)=>{const ss=sub(a,b);return ss.h+polyT(a,b,ss,nrmAt(a,b));};
    const nE=new V3(E(px-e,pz)-E(px+e,pz),2*e,E(px,pz-e)-E(px,pz+e)).normalize();
    const dir=nE.clone().add(new V3(0,0.35,0)).add(new V3(rand(-.1,.1),0,rand(-.1,.1))).normalize();
    let dom=polyCol[0],bt=-1;for(const c of polyCol){const r2=(px-c.x)**2+(pz-c.z)**2;if(r2<c.R*c.R){const tt=c.Hc*Math.sqrt(1-r2/(c.R*c.R));if(tt>bt){bt=tt;dom=c;}}}
    const sc=dom.vig*rand(0.9,1.08);
    const tip=new V3(px,s.h,pz).addScaledVector(dir,(T+rand(-0.18,0.12))/Math.max(dir.y,0.45));
    const base=tip.clone().addScaledVector(dir,-POLY_L*sc);
    tmpQ.setFromUnitVectors(UPV,dir);spinQ.setFromAxisAngle(UPV,rand(0,6.283));tmpQ.multiply(spinQ);
    M4.compose(base,tmpQ,new V3(sc,sc,sc));
    const v=Math.floor(R()*polyVariants.length);
    polyInst[v].push([M4.clone(),Math.min(1,dom.wet*rand(0.85,1.1)),dom.hue+rand(-0.3,0.3)]);
    shootTips.push({tip,dir,T});
    // fertile Kolonie?
    let fert=false;for(const c of polyCol)if(c.fert&&Math.hypot(px-c.x,pz-c.z)<c.R*0.85)fert=true;
    if(fert&&R()<0.05){
      const sv=Math.floor(R()*sporoVariants.length);
      const sdir=new V3(0,1,0).addScaledVector(dir,0.45).add(new V3(rand(-.12,.12),0,rand(-.12,.12))).normalize();
      tmpQ.setFromUnitVectors(UPV,sdir);spinQ.setFromAxisAngle(UPV,rand(0,6.283));tmpQ.multiply(spinQ);
      const ssc=rand(0.85,1.15);
      M4.compose(tip.clone().addScaledVector(dir,-0.25),tmpQ,new V3(ssc,ssc,ssc));
      sporoInst[sv].push([M4.clone(),1,rand(-1,1)]);
    }
    // Wasser nach dem Regen: Tropfen in der Knospe (Kapillarwasser der Rosette)
    if(R()<0.05){const r=Math.exp(rand(Math.log(0.035),Math.log(0.11)));drops.push([tip.clone().addScaledVector(dir,r*0.55),r]);}
  }
}
{ // Hypnum: kriechende Sprosse, Zelle 0,6 cm
  const cell=0.85;
  for(let x=-60;x<60;x+=cell)for(let z=-75;z<16;z+=cell){
    const px=x+rand(0,cell),pz=z+rand(0,cell);
    const s=sub(px,pz);if(s.lw<0.4&&(Math.abs(px)>40||pz<-32))continue;
    const n=nrmV(px,pz);const pT=polyT(px,pz,s,n);const t=hypT(px,pz,s,n,pT);if(t<0.12)continue;
    if(R()>smooth(0.12,0.3,t)+0.2)continue;
    let tg=new V3(rand(-1,1),0,rand(-1,1));tg.addScaledVector(n,-tg.dot(n));if(tg.lengthSq()<1e-4)tg.set(1,0,0);tg.normalize();
    const yv=tg.clone().multiplyScalar(0.85).addScaledVector(n,0.5).normalize();
    const zv=n.clone().addScaledVector(yv,-n.dot(yv)).normalize();const xv=new V3().crossVectors(yv,zv);
    const sc=rand(0.8,1.2);
    M4.makeBasis(xv,yv,zv);M4.scale(new V3(sc,sc,sc));M4.setPosition(new V3(px,s.h-0.08,pz).addScaledVector(n,-0.05));
    const v=Math.floor(R()*hypVariants.length);
    hypInst[v].push([M4.clone(),rand(0.5,1),rand(-1,1)]);
    if(R()<0.025)drops.push([new V3(px,s.h,pz).addScaledVector(n,0.32),Math.exp(rand(Math.log(0.03),Math.log(0.09)))]);
  }
}
function instanced(geos,insts,mat,cast=true){
  const out=[];
  geos.forEach((g0,i)=>{const L=insts[i];if(!L.length)return;const g=g0.clone();
    const ia=new Float32Array(L.length*2);L.forEach((e,k)=>{ia[k*2]=e[1];ia[k*2+1]=e[2];});
    g.setAttribute('aInst',new THREE.InstancedBufferAttribute(ia,2));
    const m=new THREE.InstancedMesh(g,mat,L.length);L.forEach((e,k)=>m.setMatrixAt(k,e[0]));
    m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);out.push(m);});
  return out;
}
instanced(polyVariants,polyInst,polyMat);
instanced(hypVariants,hypInst,hypMat);
instanced(sporoVariants,sporoInst,polyMat);

/* =====================================================================
   8 · Streu: Laub (Buche, Eiche, Ahorn, Birke), Nadeln, Zweige
   Laub liegt, wo kein Moos wächst; gewölbt, eingerollt, zersetzt.
   ===================================================================== */
function leafCanvas(type,seed,old){
  const rg=mulberry32(seed),S=512,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  const cx=S/2,top=14,bot=S-40,len=bot-top;const path=new Path2D();
  if(type==='maple'){
    const cy=S*0.62;const M=400;
    for(let i=0;i<=M;i++){const th=-Math.PI/2+i/M*Math.PI*2;const rel=th+Math.PI/2;
      let lobe=Math.pow(Math.max(0,Math.cos(2.5*rel)),0.55);
      let r=S*0.43*(0.42+0.58*lobe)*(1-0.55*Math.pow(Math.max(0,Math.cos(rel-Math.PI)),6));
      r*=1+0.05*Math.sin(rel*40)*lobe;
      const x=cx+r*Math.cos(th),y=cy+r*Math.sin(th);i?path.lineTo(x,y):path.moveTo(x,y);}
    path.closePath();
  } else {
    const M=220,R_=[],L_=[];
    for(let i=0;i<=M;i++){const t=i/M;let w;
      if(type==='beech'){w=0.33*Math.pow(Math.sin(Math.PI*Math.pow(t,0.78)),0.9);w*=1+0.05*Math.sin(t*Math.PI*17);}
      else if(type==='oak'){w=0.30*Math.pow(Math.sin(Math.PI*Math.pow(t,0.95)),0.7);w*=0.5+0.5*Math.pow(Math.abs(Math.sin(t*Math.PI*4.6+0.5)),0.6);}
      else {w=0.36*Math.pow(Math.sin(Math.PI*Math.pow(t,0.62)),1.15);w*=1+0.06*((t*30)%1);}
      R_.push([cx+w*len*(1+0.03*Math.sin(t*9)),top+t*len]);L_.push([cx-w*len*(1+0.03*Math.cos(t*7)),top+t*len]);}
    path.moveTo(R_[0][0],R_[0][1]);for(const p of R_)path.lineTo(p[0],p[1]);for(let i=L_.length-1;i>=0;i--)path.lineTo(L_[i][0],L_[i][1]);path.closePath();
  }
  const pal={beech:[[168,92,40],[128,62,26]],oak:[[120,82,44],[88,58,30]],maple:[[182,108,40],[140,62,26]],birch:[[190,145,62],[140,100,40]]}[type];
  let [c1,c2]=pal;if(old){c1=c1.map(v=>v*0.5);c2=c2.map(v=>v*0.45);}
  g.save();g.clip(path);
  const gr=g.createLinearGradient(0,top,0,bot);gr.addColorStop(0,`rgb(${c2})`);gr.addColorStop(0.5,`rgb(${c1})`);gr.addColorStop(1,`rgb(${c2})`);g.fillStyle=gr;g.fillRect(0,0,S,S);
  for(let i=0;i<260;i++){const x=rg()*S,y=rg()*S,r=4+rg()*40;const k=rg();const col=k<0.5?c2.map(v=>v*0.7):c1.map(v=>Math.min(255,v*1.15));
    const gg=g.createRadialGradient(x,y,0,x,y,r);gg.addColorStop(0,`rgba(${col},${0.15+rg()*0.25})`);gg.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gg;g.fillRect(x-r,y-r,2*r,2*r);}
  // Adern
  const vein=old?'rgba(150,110,70,0.18)':'rgba(220,170,105,0.22)';
  g.strokeStyle=vein;g.lineCap='round';
  if(type==='maple'){const cy=S*0.62;for(let k=0;k<5;k++){const th=-Math.PI/2+(k-2)*1.2566;g.lineWidth=3;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(th)*S*0.4,cy+Math.sin(th)*S*0.4);g.stroke();
      for(let j=1;j<5;j++){const rr=j*S*0.08;const bx=cx+Math.cos(th)*rr,by=cy+Math.sin(th)*rr;g.lineWidth=1.2;for(const sg of[-1,1]){g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(th+sg*0.8)*S*0.07,by+Math.sin(th+sg*0.8)*S*0.07);g.stroke();}}}}
  else{g.lineWidth=4;g.beginPath();g.moveTo(cx,bot);g.lineTo(cx,top+8);g.stroke();
    const nv=type==='beech'?9:type==='oak'?6:8;
    for(let k=1;k<=nv;k++){const t=k/(nv+1);const y=top+t*len;for(const sg of[-1,1]){g.lineWidth=type==='beech'?2:1.5;g.beginPath();g.moveTo(cx,y);g.quadraticCurveTo(cx+sg*len*0.12,y-len*0.04,cx+sg*len*0.33,y-len*0.13);g.stroke();}}}
  // Zersetzung: Flecken, Löcher
  for(let i=0;i<(old?14:6);i++){const x=cx+(rg()-.5)*S*0.5,y=top+rg()*len,r=5+rg()*22;const gg=g.createRadialGradient(x,y,0,x,y,r);gg.addColorStop(0,'rgba(30,18,10,0.75)');gg.addColorStop(0.7,'rgba(40,24,12,0.4)');gg.addColorStop(1,'rgba(40,24,12,0)');g.fillStyle=gg;g.fillRect(x-r,y-r,2*r,2*r);}
  g.lineWidth=10;g.strokeStyle='rgba(35,18,8,0.55)';g.stroke(path);
  g.globalCompositeOperation='destination-out';
  for(let i=0;i<(old?7:2);i++){const x=cx+(rg()-.5)*S*0.45,y=top+rg()*len;g.beginPath();g.ellipse(x,y,3+rg()*14,3+rg()*9,rg()*3,0,7);g.fill();}
  g.restore();
  g.strokeStyle=`rgb(${c2.map(v=>v*0.8)})`;g.lineWidth=5;g.beginPath();g.moveTo(cx,bot-4);g.lineTo(cx+3,S-4);if(type!=='maple')g.stroke();
  const id=g.getImageData(0,0,S,S),d=id.data;
  for(let i=0;i<d.length;i+=4){if(d[i+3]===0)continue;const f=0.88+0.24*rg();d[i]=Math.min(255,d[i]*f);d[i+1]=Math.min(255,d[i+1]*f);d[i+2]=Math.min(255,d[i+2]*f);}
  g.putImageData(id,0,0);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
function leafGeo(seed,curl,arch,crumple,fold){
  const g=new THREE.PlaneGeometry(1,1,8,8);const p=g.attributes.position;const rg=mulberry32(seed);const off=rg()*100;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);
    const h=curl*x*x*3.2+arch*(0.25-y*y)*-1.2+fold*Math.abs(x)+crumple*fbm2(x*3+off,y*3,3)+curl*0.6*Math.pow(Math.abs(y),3);
    p.setXYZ(i,x,h,-y);}
  g.computeVertexNormals();return g;
}
const leafTypes=['beech','beech','oak','maple','birch','beech'];
const litterMeshes=[];
{
  const sets=[];
  leafTypes.forEach((tp,ti)=>{for(const old of[false,true]){
    const tex=leafCanvas(tp,900+ti*7+(old?3:0),old);
    const m=inject(new THREE.MeshStandardMaterial({map:tex,alphaTest:0.5,side:THREE.DoubleSide,roughness:.7,metalness:0,envMapIntensity:.9}),{
      trans:true,color:`gTrans=diffuseColor.rgb*vec3(1.5,.95,.45)*1.1;gRough=.62;`});
    m.alphaToCoverage=true;
    const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:0.5});
    sets.push({tp,old,m,dm,geos:[leafGeo(ti*31+(old?5:0),rand(.03,.09),rand(.02,.08),rand(.02,.05),rand(.02,.06)),leafGeo(ti*37+(old?9:1),rand(.08,.16),rand(.05,.12),rand(.03,.07),rand(.04,.1))],items:[[],[]]});}});
  const sizes={beech:[5.5,8],oak:[7,10.5],maple:[7,11],birch:[3.5,5.5]};
  let placed=0;
  for(let i=0;i<9000&&placed<1500;i++){
    const rr=Math.pow(R(),0.6)*200,an=rand(0,6.283);const x=Math.cos(an)*rr*1.2,z=-25+Math.sin(an)*rr;
    if(z>22)continue;
    const s=sub(x,z);if(s.rw>0.25||s.lw>0.15)continue;
    const n=nrmV(x,z);let moss=0;if(Math.abs(x)<60&&z>-90){const pT=polyT(x,z,s,n);moss=Math.max(pT/0.4,hypT(x,z,s,n,pT)/0.15);}
    if(moss>0.3&&R()>0.04)continue;
    const set=sets[Math.floor(R()*sets.length)];const [a,b]=sizes[set.tp];const L=rand(a,b);
    const q=new THREE.Quaternion().setFromUnitVectors(UPV,n.clone().add(new V3(rand(-.25,.25),0,rand(-.25,.25))).normalize());
    q.multiply(new THREE.Quaternion().setFromAxisAngle(UPV,rand(0,6.283)));
    const y=s.h+0.05+placed*0.00002+(moss>0.3?1.5:0)+rand(0,0.25);
    M4.compose(new V3(x,y,z),q,new V3(L,L*rand(.8,1.1),L));
    set.items[R()<0.5?0:1].push(M4.clone());placed++;
  }
  for(const st of sets)st.geos.forEach((g,gi)=>{const L=st.items[gi];if(!L.length)return;const m=new THREE.InstancedMesh(g,st.m,L.length);L.forEach((e,k)=>m.setMatrixAt(k,e));m.customDepthMaterial=st.dm;m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);litterMeshes.push(m);});
}
{ // Fichtennadeln
  const g=new THREE.BoxGeometry(0.07,0.05,1);
  const m=inject(new THREE.MeshStandardMaterial({roughness:.6}),{color:`diffuseColor.rgb=mix(vec3(.09,.04,.015),vec3(.2,.1,.04),vnoise(vWPos*3.));`});
  const N=3200,im=new THREE.InstancedMesh(g,m,N);let k=0;
  for(let i=0;i<20000&&k<N;i++){const rr=Math.pow(R(),0.7)*120,an=rand(0,6.283);const x=Math.cos(an)*rr,z=-20+Math.sin(an)*rr;if(z>20)continue;const s=sub(x,z);if(s.rw>0.3||s.lw>0.3)continue;
    const n=nrmAt(x,z);const pT=polyT(x,z,s,n);if(pT>0.3&&R()>0.05)continue;
    const L=rand(1.2,2.2);const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(-.15,.15),rand(0,6.28),rand(-.15,.15)));
    M4.compose(new V3(x,s.h+0.06+(pT>0.3?pT:0)+rand(0,.2),z),q,new V3(1,1,L));im.setMatrixAt(k++,M4);}
  im.count=k;im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;scene.add(im);
}
{ // Zweige mit Krustenflechten
  const G=new GeoBuf();
  for(let i=0;i<34;i++){
    const rr=rand(8,110),an=rand(0,6.283);let x=Math.cos(an)*rr,z=-22+Math.sin(an)*rr*0.8;if(z>18)continue;
    const rad=Math.exp(rand(Math.log(0.12),Math.log(0.55)));const len=rand(6,40);let hd=rand(0,6.283);const pts=[];
    const segs=Math.ceil(len/1.2);
    for(let k=0;k<=segs;k++){const s=sub(x,z);const pT=Math.abs(x)<60&&z>-90?polyT(x,z,s,nrmAt(x,z)):0;pts.push(new V3(x,s.h+rad*0.8+(s.rw>0.3?0.3:0)+pT*0.85,z));hd+=rand(-.18,.18);x+=Math.cos(hd)*len/segs;z+=Math.sin(hd)*len/segs;}
    if(pts.some(p=>sub(p.x,p.z).rw>0.2))continue;
    tube(G,pts,(t)=>rad*(1-0.45*t)*(1+0.12*Math.sin(t*37)),7,()=>[0,0,0]);
  }
  const g=G.build();
  const m=inject(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.8}),{color:`
    float n=fbm3o(vWPos*vec3(3.,3.,3.));float li=smoothstep(.6,.66,fbm3o(vWPos*1.7+4.));
    vec3 bark=mix(vec3(.035,.025,.017),vec3(.11,.085,.06),n);
    diffuseColor.rgb=mix(bark,vec3(.26,.28,.2)*(.8+.4*vnoise(vWPos*20.)),li*.85);gBump=n*.15+li*.05;gRough=.85;`,normal:BUMP});
  const mesh=new THREE.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
}
{ // ferne Stämme (im Bokeh nur noch Formen)
  const m=inject(new THREE.MeshStandardMaterial({roughness:.9,envMapIntensity:.8}),{color:`
    float n=fbm3o(vec3(vWPos.x*.05,vWPos.y*.004,vWPos.z*.05));float st=vnoise(vec3(atan(vWPos.z,vWPos.x)*0.,vWPos.y*.01,0.));
    diffuseColor.rgb=mix(vec3(.025,.024,.02),vec3(.07,.07,.06),n)*(1.+.5*smoothstep(.6,.8,vnoise(vWPos*vec3(.3,.02,.3))));
    gRough=.9;`});
  const rg=mulberry32(4242);
  for(let i=0;i<9;i++){const z=-700-Math.pow(rg(),0.8)*2200;const x=(rg()-.5)*(300+(-z)*1.0);const r=10+rg()*16;
    const g=new THREE.CylinderGeometry(r*0.85,r*1.15,4000,28,1);const mesh=new THREE.Mesh(g,m);mesh.position.set(x,H(x,z)+1990,z);scene.add(mesh);}
}

/* =====================================================================
   9 · Wasser: Tropfen (Brechung n = 1,333) und Schwebeteilchen
   Gegenlicht -> die Sonne wird durch den Tropfen gebrochen und erscheint
   als Funke; Sonnenlicht nur, wo Kronenlücke und kein Schatten.
   ===================================================================== */
const SUNVIS=`
#include <packing>
uniform sampler2D uShadow;uniform sampler2D uGobo;uniform mat4 uShadowMat;uniform float uHasShadow;
float sunVis(vec3 w){vec4 p=uShadowMat*vec4(w,1.);vec3 c=p.xyz/p.w;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)return 0.;
 float g=texture2D(uGobo,c.xy).r;float s=1.;
 if(uHasShadow>.5){float sd=unpackRGBAToDepth(texture2D(uShadow,c.xy));s=step(c.z-.00004,sd);}return g*s;}`;
const sunUniforms={uShadow:{value:null},uGobo:{value:gobo},uShadowMat:{value:sun.shadow.matrix},uHasShadow:{value:0},uSunDir:{value:SUN_DIR},uSunCol:{value:new V3(SUN_COL.r,SUN_COL.g,SUN_COL.b).multiplyScalar(15)},uEnv:{value:cubeRT.texture},uCam:{value:new V3()}};
const dropMat=new THREE.ShaderMaterial({uniforms:sunUniforms,
vertexShader:`varying vec3 vN;varying vec3 vW;void main(){mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(m)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:SUNVIS+`
uniform vec3 uSunDir,uSunCol,uCam;uniform samplerCube uEnv;varying vec3 vN;varying vec3 vW;
void main(){
 vec3 N=normalize(vN),V=normalize(uCam-vW);
 float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);
 vec3 rd=refract(-V,N,1./1.333);
 vec3 p2=N+rd*(-2.*dot(N,rd));vec3 n2=normalize(p2);
 vec3 ex=refract(rd,-n2,1.333);if(dot(ex,ex)<.01)ex=reflect(rd,-n2);
 vec3 refr=textureCube(uEnv,ex).rgb*vec3(.55,.62,.42);
 vec3 R=reflect(-V,N);vec3 refl=textureCube(uEnv,R).rgb;
 float vis=sunVis(vW);
 float spec=pow(max(dot(R,uSunDir),0.),2500.)*900.+pow(max(dot(R,uSunDir),0.),120.)*3.;
 float glint=pow(max(dot(ex,uSunDir),0.),600.)*500.+pow(max(dot(ex,uSunDir),0.),30.)*1.5;
 vec3 col=mix(refr,refl,F)+uSunCol*vis*(spec*F*4.+glint*(1.-F))*.06;
 col+=vec3(.01,.02,.004);
 gl_FragColor=vec4(col,1.);
}`});
{
  const g=new THREE.IcosahedronGeometry(1,3);
  const im=new THREE.InstancedMesh(g,dropMat,drops.length);
  drops.forEach(([p,r],k)=>{M4.compose(p,new THREE.Quaternion(),new V3(r,r*0.86,r));im.setMatrixAt(k,M4);});
  im.frustumCulled=false;scene.add(im);
}
const MOTES=260;const motePos=[];
const moteMat=new THREE.ShaderMaterial({uniforms:sunUniforms,
vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:SUNVIS+`uniform vec3 uSunDir,uSunCol,uCam;varying vec3 vW;
void main(){float vis=sunVis(vW);if(vis<.08)discard;vec3 V=normalize(uCam-vW);float c=dot(-V,uSunDir);float g=.75;float ph=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);
 gl_FragColor=vec4(uSunCol*vis*ph*.035,1.);}`});
const moteMesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),moteMat,MOTES);
for(let i=0;i<MOTES;i++)motePos.push({p:new V3(rand(-30,30),rand(1,26),rand(-70,14)),r:Math.exp(rand(Math.log(0.006),Math.log(0.02))),ph:rand(0,6.28),sp:rand(.2,.6)});
moteMesh.frustumCulled=false;scene.add(moteMesh);

/* =====================================================================
   10 · Kamera und Bild-Pipeline: HDR -> Tiefenschärfe (Streukreis aus
   Linsengleichung, Gather nach goldenem Winkel) -> Lichtstrahlen ->
   Bloom -> Tonwert (ACES) -> Vignette, Farbsaum, Korn
   ===================================================================== */
const CAM_BASE=new V3(4,12.2,14),CAM_LOOK=new V3(0,8.6,-6),FOCUS_A=new V3(0.5,7.6,-0.5),FOCUS_B=new V3(-3.5,11,-7);
let W=0,Hh=0;
const rtScene=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(1,1,THREE.UnsignedIntType)});
const rtHalf=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType});
const rtComp=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType});
const quadVS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const DEPTH_FN=`uniform float uNear,uFar,uFocus,uScale,uMax;
float linZ(float d){float z=d*2.-1.;return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear));}
float coc(float z){return min(abs(1./uFocus-1./z)*uScale,uMax);}`;
// Vorpass: halbe Auflösung, rgb + lineare Tiefe in einer Textur
const rtPre=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
const TILE=16;
const rtTile=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
const dofUniforms={tColor:{value:rtScene.texture},tDepth:{value:rtScene.depthTexture},tPre:{value:rtPre.texture},tTile:{value:rtTile.texture},uTexel:{value:new THREE.Vector2()},uPreTexel:{value:new THREE.Vector2()},uTileTexel:{value:new THREE.Vector2()},uNear:{value:camera.near},uFar:{value:camera.far},uFocus:{value:15},uScale:{value:300},uMax:{value:30}};
const preQuad=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:dofUniforms,vertexShader:quadVS,fragmentShader:DEPTH_FN+`
uniform sampler2D tColor,tDepth;varying vec2 vUv;
void main(){gl_FragColor=vec4(texture2D(tColor,vUv).rgb,linZ(texture2D(tDepth,vUv).r));}`}));
const tileQuad=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:dofUniforms,vertexShader:quadVS,fragmentShader:DEPTH_FN+`
uniform sampler2D tPre;uniform vec2 uPreTexel,uTileTexel;varying vec2 vUv;
void main(){vec2 o=vUv-uTileTexel*.5+uPreTexel*.5;float m=0.;
 for(int y=0;y<${TILE};y++)for(int x=0;x<${TILE};x++){m=max(m,coc(texture2D(tPre,o+vec2(x,y)*uPreTexel).a));}
 gl_FragColor=vec4(m);}`}));
const dofQuad=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:dofUniforms,vertexShader:quadVS,fragmentShader:DEPTH_FN+`
uniform sampler2D tPre,tTile;uniform vec2 uTexel,uTileTexel;varying vec2 vUv;
void main(){
 vec4 c0=texture2D(tPre,vUv);float cz=c0.a;float cs=coc(cz);
 float lim=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)lim=max(lim,texture2D(tTile,vUv+vec2(x,y)*uTileTexel).r);
 lim=min(uMax,lim+1.5);
 vec3 col=c0.rgb;float tot=1.,fg=0.;
 float rad=1.6;float ang=fract(sin(dot(vUv,vec2(12.9898,78.233)))*43758.5453)*6.2832;
 for(int i=0;i<420;i++){
  if(rad>=lim)break;
  vec2 tc=vUv+vec2(cos(ang),sin(ang))*uTexel*rad;
  vec4 s4=texture2D(tPre,tc);vec3 sc=s4.rgb;float sz=s4.a;float ss=coc(sz);
  if(sz>cz)ss=clamp(ss,0.,cs*2.);
  float m=smoothstep(rad-1.2,rad+1.2,ss);
  col+=mix(col/tot,sc,m);tot+=1.;
  if(sz<cz)fg=max(fg,m*min(ss,rad));
  ang+=2.39996323;rad+=2.6/rad;
 }
 gl_FragColor=vec4(col/tot,fg);
}`}));
const compUniforms={tColor:{value:rtScene.texture},tDepth:{value:rtScene.depthTexture},tDof:{value:rtHalf.texture},uNear:dofUniforms.uNear,uFar:dofUniforms.uFar,uFocus:dofUniforms.uFocus,uScale:dofUniforms.uScale,uMax:dofUniforms.uMax,uSunUV:{value:new THREE.Vector2()},uRays:{value:0.6},uTime:{value:0}};
const compQuad=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:compUniforms,vertexShader:quadVS,fragmentShader:DEPTH_FN+`
uniform sampler2D tColor,tDepth,tDof;uniform vec2 uSunUV;uniform float uRays,uTime;varying vec2 vUv;
void main(){
 vec3 sharp=texture2D(tColor,vUv).rgb;vec4 b=texture2D(tDof,vUv);
 float c=coc(linZ(texture2D(tDepth,vUv).r));
 float bl=smoothstep(.7,2.6,max(c,b.a));
 vec3 col=mix(sharp,b.rgb,bl);
 // Lichtstrahlen: Himmel hinter den Stämmen, radial zur Sonne gesammelt (Streuung im feuchten Luftraum)
 vec2 dl=(uSunUV-vUv)/40.;vec2 uv=vUv+dl*fract(sin(dot(vUv*1000.+uTime,vec2(12.9898,78.233)))*43758.5453);
 float acc=0.,w=1.;
 for(int i=0;i<40;i++){uv+=dl;if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)break;float d=texture2D(tDepth,uv).r;float z=linZ(d);
  float sky=smoothstep(600.,2500.,z);vec3 s=texture2D(tColor,uv).rgb;acc+=sky*max(dot(s,vec3(.3,.5,.2))-.35,0.)*w;w*=.965;}
 col+=vec3(1.,.85,.6)*acc/40.*uRays*.9;
 gl_FragColor=vec4(col,1.);
}`}));
const finalUniforms={tHDR:{value:rtComp.texture},uExposure:{value:1.0},uTime:{value:0},uRes:{value:new THREE.Vector2()},uSunUV:compUniforms.uSunUV};
const finalQuad=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:finalUniforms,vertexShader:quadVS,fragmentShader:`
uniform sampler2D tHDR;uniform float uExposure,uTime;uniform vec2 uRes,uSunUV;varying vec2 vUv;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 vec2 cc=vUv-.5;float r2=dot(cc,cc);vec2 off=cc*r2*.008;
 vec3 col=vec3(texture2D(tHDR,vUv-off).r,texture2D(tHDR,vUv).g,texture2D(tHDR,vUv+off).b);
 col*=uExposure;
 float sl=length((vUv-uSunUV)*vec2(uRes.x/uRes.y,1.));
 col+=vec3(.05,.05,.03)*exp(-sl*2.2);           // Streulicht in der Optik
 col*=mix(1.,.42,smoothstep(.05,.62,r2*1.9));    // Vignette
 col=aces(col);
 float lum=dot(col,vec3(.2126,.7152,.0722));
 col=mix(vec3(lum),col,1.06);
 col+=vec3(-.012,.004,.010)*(1.-smoothstep(0.,.35,lum));   // kühle Tiefen
 col*=vec3(1.02,1.,.96);
 col=srgb(clamp(col,0.,1.));
 float g=h(vUv*uRes+fract(uTime*7.31)*91.)+h(vUv*uRes*1.37+fract(uTime*3.7)*53.)-1.;
 col+=g*.022*(1.-col*.6);
 gl_FragColor=vec4(col,1.);
}`}));
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),0.55,0.75,2.2);

let rScale=1;
function resize(){
  const pr=DPR*rScale;renderer.setPixelRatio(pr);
  W=Math.floor(innerWidth*pr);Hh=Math.floor(innerHeight*pr);
  renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  rtScene.setSize(W,Hh);rtHalf.setSize(W>>1,Hh>>1);rtComp.setSize(W,Hh);bloom.setSize(W,Hh);
  rtPre.setSize(W>>1,Hh>>1);const tw=Math.ceil((W>>1)/TILE),th=Math.ceil((Hh>>1)/TILE);rtTile.setSize(tw,th);
  dofUniforms.uTexel.value.set(1/W,1/Hh);dofUniforms.uPreTexel.value.set(1/(W>>1),1/(Hh>>1));dofUniforms.uTileTexel.value.set(1/tw,1/th);
  const k=Hh/1080;dofUniforms.uScale.value=520*k;dofUniforms.uMax.value=Math.max(12,42*k);
  finalUniforms.uRes.value.set(W,Hh);
}
addEventListener('resize',resize);resize();

/* ---------- Steuerung: langsame Kamerafahrt, Fokuszug ---------- */
let drag=null,yaw=0,pitch=0,yawT=0,pitchT=0,paused=false,tAcc=0,focusBias=0;
addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,yawT,pitchT];});
addEventListener('pointerup',()=>drag=null);
addEventListener('pointermove',e=>{if(!drag)return;yawT=drag[2]-(e.clientX-drag[0])*0.004;pitchT=Math.max(-.4,Math.min(.4,drag[3]+(e.clientY-drag[1])*0.003));});
addEventListener('wheel',e=>{focusBias=Math.max(-0.5,Math.min(1.5,focusBias+e.deltaY*0.001));});
const hud=document.getElementById('hud');let hudOn=false;
addEventListener('keydown',e=>{if(e.key==='h')hud.style.display=(hudOn=!hudOn)?'block':'none';if(e.key===' ')paused=!paused;});
window.__moos={renderer,scene,camera,stats:{},H,sub,polyT,nrmAt,CAM_BASE,CAM_LOOK,FOCUS_A,FOCUS_B,setT:v=>{tAcc=v;},pause:v=>{paused=v;},dof:dofUniforms,fin:finalUniforms,comp:compUniforms,
  probe:()=>{const gl=renderer.getContext(),px=new Uint8Array(4);const sync=()=>{renderer.setRenderTarget(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);};
    sync();let a=performance.now();for(let i=0;i<5;i++){renderer.setRenderTarget(rtScene);renderer.render(scene,camera);}sync();const tScene=(performance.now()-a)/5;
    a=performance.now();for(let i=0;i<5;i++){renderer.setRenderTarget(rtPre);preQuad.render(renderer);renderer.setRenderTarget(rtTile);tileQuad.render(renderer);renderer.setRenderTarget(rtHalf);dofQuad.render(renderer);}sync();const tDof=(performance.now()-a)/5;
    a=performance.now();for(let i=0;i<5;i++){renderer.setRenderTarget(rtComp);compQuad.render(renderer);bloom.render(renderer,null,rtComp,0,false);renderer.setRenderTarget(null);finalQuad.render(renderer);}sync();const tPost=(performance.now()-a)/5;
    return {tScene,tDof,tPost,res:W+'x'+Hh};}};

let last=performance.now(),ft=16,frames=0;
const sunWorld=new V3();
function frame(now){
  const rawMs=now-last;const dt=Math.min(0.05,rawMs/1000);last=now;if(rawMs<150)ft=ft*0.95+rawMs*0.05;frames++;
  // adaptive Auflösung: Ziel 33 ms je Bild (nur bei sichtbarer Seite gemessen)
  if(frames%90===0&&!document.hidden){if(ft>36&&rScale>0.6){rScale=Math.max(0.6,rScale-0.1);resize();}else if(ft<21&&rScale<1){rScale=Math.min(1,rScale+0.1);resize();}}
  if(!paused)tAcc+=dt;
  const t=tAcc;
  yaw+=(yawT-yaw)*0.06;pitch+=(pitchT-pitch)*0.06;
  // Kamerafahrt: langsames seitliches Gleiten, Atmen der Hand
  const k=t*0.045;
  const off=new V3(Math.sin(k)*2.0,Math.sin(k*0.73)*0.35+Math.sin(t*0.9)*0.015,Math.cos(k*0.81)*1.1);
  const rel=new V3().subVectors(CAM_BASE,CAM_LOOK).add(off);
  rel.applyAxisAngle(UPV,yaw);
  const side=new V3().crossVectors(rel,UPV).normalize();rel.applyAxisAngle(side,pitch);
  camera.position.copy(CAM_LOOK).add(rel);
  camera.lookAt(CAM_LOOK.x+Math.sin(t*0.37)*0.02,CAM_LOOK.y+Math.sin(t*0.53)*0.015,CAM_LOOK.z);
  camera.updateMatrixWorld();
  // Fokuszug: Polster vorn  <->  Sporophyten dahinter (Zyklus 26 s)
  const ph=(t%26)/26;const pull=smooth(0.42,0.58,ph)*(1-smooth(0.9,1.0,ph));
  const fp=new V3().lerpVectors(FOCUS_A,FOCUS_B,Math.max(0,Math.min(1,pull+focusBias)));
  dofUniforms.uFocus.value=camera.position.distanceTo(fp);
  // Schwebeteilchen
  motePos.forEach((m,i)=>{const p=m.p;M4.compose(new V3(p.x+Math.sin(t*m.sp+m.ph)*0.6,p.y+Math.sin(t*m.sp*0.7+m.ph*2)*0.4+((t*0.05*m.sp)%3),p.z+Math.cos(t*m.sp*0.5+m.ph)*0.6),tmpQ.identity(),new V3(m.r,m.r,m.r));moteMesh.setMatrixAt(i,M4);});
  moteMesh.instanceMatrix.needsUpdate=true;
  sunUniforms.uCam.value.copy(camera.position);
  sunWorld.copy(camera.position).addScaledVector(SUN_DIR,1e4).project(camera);
  compUniforms.uSunUV.value.set(sunWorld.x*0.5+0.5,sunWorld.y*0.5+0.5);
  compUniforms.uTime.value=t;finalUniforms.uTime.value=now/1000;

  renderer.info.reset();
  if(frames===1)renderer.shadowMap.needsUpdate=true;
  renderer.setRenderTarget(rtScene);renderer.render(scene,camera);
  const sceneTris=renderer.info.render.triangles,sceneCalls=renderer.info.render.calls;
  if(sun.shadow.map&&!sunUniforms.uShadow.value){sunUniforms.uShadow.value=sun.shadow.map.texture;sunUniforms.uHasShadow.value=1;}
  renderer.setRenderTarget(rtPre);preQuad.render(renderer);
  renderer.setRenderTarget(rtTile);tileQuad.render(renderer);
  renderer.setRenderTarget(rtHalf);dofQuad.render(renderer);
  renderer.setRenderTarget(rtComp);compQuad.render(renderer);
  bloom.render(renderer,null,rtComp,dt,false);
  renderer.setRenderTarget(null);finalQuad.render(renderer);
  const st=window.__moos.stats;st.sceneTris=sceneTris;st.sceneCalls=sceneCalls;st.calls=renderer.info.render.calls;st.ms=ft;st.res=W+'x'+Hh;st.rScale=rScale;st.shoots={poly:polyInst.reduce((a,b)=>a+b.length,0),hyp:hypInst.reduce((a,b)=>a+b.length,0),sporo:sporoInst.reduce((a,b)=>a+b.length,0),drops:drops.length};
  if(hudOn&&frames%10===0)hud.textContent=`${st.res}  ${ft.toFixed(1)} ms\nSzene: ${(sceneTris/1e6).toFixed(2)} M Dreiecke · ${sceneCalls} Aufrufe\nTriebe: Polytrichum ${st.shoots.poly} · Hypnum ${st.shoots.hyp} · Sporophyten ${st.shoots.sporo} · Tropfen ${st.shoots.drops}`;
  requestAnimationFrame(frame);
}
window.__moos.buildMs=performance.now()-T0;
requestAnimationFrame(frame);
const ld=document.getElementById('load');setTimeout(()=>{ld.style.opacity=0;},400);setTimeout(()=>ld.remove(),2600);
} finally {
__THREE.ColorManagement.enabled = __cm;
}
return window;
}
