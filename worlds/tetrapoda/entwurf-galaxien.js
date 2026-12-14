// DIE BÜHNE DES ENTWURFS galaxien — GESCHRIEBEN von `werkbank entwurf einbau galaxien` aus artifacts/entwurf/galaxien/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: planet-core.js GALAXIEN (wirt.kern).
// DIE ART IST LEINWAND: die Seite zeichnet mit eigenem WebGL (kein three, keine Szene) — bauer({ kern, suche, p }) → { gruppe, fenster }:
// eine Tafel 2 m hoch mit dem Bild der Seite; Licht und Luft der Welt erreichen sie nicht, sie trägt ihr eigenes Licht im Bild
import * as __THREE from "three/webgpu";
export const KERN = {"entwurf":"galaxien","datei":"planet-core.js","ns":"GALAXIEN","namen":["bbRGB","hiiRGB","EXT","bN","pPS","bvT","TYPES","ORDER","GRUPPE","ELLIPTICAL","build"]};
export const WAHL = {"neben":[],"grund":null,"nebel":null,"auge":null,"umgebung":null};
export const ART = "leinwand";
export async function bauer(wirt) {
const __b = Math.min(1280, wirt.breite || 1280), __h = Math.round((__b * 9) / 16), __cv = {};
const __bild = globalThis.document.createElement('canvas'), __tx = new __THREE.CanvasTexture(__bild);
__tx.colorSpace = __THREE.SRGBColorSpace;
// nach jedem Bild der Seite reist ihre Leinwand in das Bild der Tafel (im selben Takt: auch ohne preserveDrawingBuffer steht sie noch)
const __nach = () => { const c = __cv["c"]; if (!c || !c.width || !c.height) return; if (__bild.width !== c.width || __bild.height !== c.height) { __bild.width = c.width; __bild.height = c.height; } __bild.getContext('2d').drawImage(c, 0, 0); __tx.needsUpdate = true; }; // prettier-ignore
// DER TAKT DER SEITE: 600 Bilder (wirt.bilder setzt sie), dann schläft er; __wecke(n) nimmt den letzten Ruf wieder auf
let __rest = wirt.bilder > 0 ? wirt.bilder : 600, __schlaf = null;
const __raf = (f) => (__rest-- > 0 ? globalThis.requestAnimationFrame((t) => { f(t); __nach(); }) : ((__schlaf = f), 0)); // prettier-ignore
const fenster = await seite(wirt, { cv: __cv, raf: __raf, b: __b, h: __h });
__nach();
fenster.__wecke = (n) => { __rest = n > 0 ? n : 600; const f = __schlaf; __schlaf = null; if (f) __raf(f); };
const __c = __cv["c"], __seite = __c && __c.height ? __c.width / __c.height : 16 / 9;
const __tafel = new __THREE.Mesh(new __THREE.PlaneGeometry(2 * __seite, 2), new __THREE.MeshBasicMaterial({ map: __tx, side: __THREE.DoubleSide, toneMapped: false })); // prettier-ignore
__tafel.position.y = 1;
__tafel.userData.werk = true;
const gruppe = new __THREE.Group();
gruppe.add(__tafel);
gruppe.userData.einheit = 1;
gruppe.userData.art = ART;
gruppe.userData.werk = { kind: 'entwurf', preset: KERN.entwurf, seed: (wirt.p && wirt.p.saat) || 0 };
gruppe.userData.sicht = { ort: [0, 1, 3.2], ziel: [0, 1, 0], fov: 40 };
return { gruppe, fenster };
}
async function seite(wirt, __T) {
const __k = wirt.p ? Object.assign({}, wirt.kern, ...['szene', 'standard'].filter((n) => typeof wirt.kern[n] === 'function').map((n) => ({ [n]: () => Object.assign(wirt.kern[n](), wirt.p) }))) : wirt.kern; // prettier-ignore
const __nw = (k) => (wirt.nurWerk && typeof k.build === 'function' ? Object.assign({}, k, { build: (p, n) => k.build(p, n, true) }) : k); // nur das Werk (C294): build(p, naehe, true) — VERTRAG.md
const { bbRGB, hiiRGB, EXT, bN, pPS, bvT, TYPES, ORDER, GRUPPE, ELLIPTICAL, build } = __nw(__k);
const __nichts = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : __nichts), apply: () => __nichts, construct: () => __nichts, set: () => true }); // prettier-ignore
const __el = () => new Proxy({ value: '', textContent: '', innerHTML: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, appendChild() {} }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
// das Dokument der Seite: ihre Leinwand ist echt (Maß des Wirts, nie das Fenster des Spiels), ihre Shader-Texte reisen mit, der Rest ist stumm
const __texte = {};
const __leinwand = (id) => __T.cv[id] || (__T.cv[id] = Object.assign(globalThis.document.createElement('canvas'), { width: __T.b, height: __T.h }));
const document = { body: __el(), hidden: false, title: '', getElementById: (id) => (["c"].includes(id) ? __leinwand(id) : id in __texte ? { textContent: __texte[id] } : __el()), createElement: (t) => (t === 'canvas' ? globalThis.document.createElement('canvas') : __el()), querySelector: __el, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} }; // prettier-ignore
const addEventListener = () => {}, location = { search: wirt.suche || '' }, innerWidth = __T.b, innerHeight = __T.h, devicePixelRatio = 1; // prettier-ignore
const requestAnimationFrame = __T.raf, cancelAnimationFrame = () => {}, fetch = () => Promise.resolve({ ok: false, text: async () => '', json: async () => ({}) }); // prettier-ignore
const window = (() => { const eigen = { document, location, addEventListener, innerWidth, innerHeight, devicePixelRatio, requestAnimationFrame, cancelAnimationFrame, fetch }; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore
const cv = document.getElementById('c');
const gl = cv.getContext('webgl2', {antialias:false, alpha:false, preserveDrawingBuffer:true, powerPreference:'high-performance'});
if (!gl) { document.body.textContent = 'WebGL2 fehlt.'; throw new Error('webgl2'); }
if (!gl.getExtension('EXT_color_buffer_float')) { document.body.textContent = 'EXT_color_buffer_float fehlt.'; throw new Error('cbf'); }
const P = new URLSearchParams(location.search);
const state = {
  type: (location.hash.slice(1) in TYPES) ? location.hash.slice(1) : GRUPPE.type,
  inc: +(P.get('inc') || GRUPPE.inc), pa: +(P.get('pa') || GRUPPE.pa),
  rot: 0, spin: false, frame: 0, maxFrames: +(P.get('n') || 160),
};

/* ---------------- GL-Helfer ---------------- */
function rng(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const VS = `#version 300 es
in vec2 a; out vec2 vUv; void main(){ vUv=a*.5+.5; gl_Position=vec4(a,0,1); }`;
function prog(fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) {
    const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { const e = gl.getShaderInfoLog(sh); console.error(e); document.body.textContent = e; throw new Error(e); }
    gl.attachShader(p, sh);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, nm); }
  return {p, u};
}
const vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
function tex(w, h, mips, data = null, fmt = gl.RGBA16F, type = gl.HALF_FLOAT) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  const L = mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1;
  gl.texStorage2D(gl.TEXTURE_2D, L, fmt, w, h);
  if (data) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, type, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function fbo(t) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; }

/* ---------------- gemeinsames GLSL: Hash und Rauschen ---------------- */
const NOISE = `
uint pcg(uint v){ uint s=v*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; return (w>>22u)^w; }
float u01(uint h){ return float(h>>8u)*(1./16777216.); }
uniform uint uSeed;
uint h3(ivec3 p){ return pcg(uint(p.x)+pcg(uint(p.y)+pcg(uint(p.z)+uSeed))); }
vec3 grd(ivec3 p){ uint h=h3(p); float a=float(h&65535u)*(6.2831853/65536.); float z=float(h>>16u)*(2./65536.)-1.;
  float r=sqrt(max(0.,1.-z*z)); return vec3(r*cos(a),r*sin(a),z); }
float gn(vec3 x){ ivec3 i=ivec3(floor(x)); vec3 f=x-floor(x); vec3 u=f*f*f*(f*(f*6.-15.)+10.);
  float a=dot(grd(i),f),                       b=dot(grd(i+ivec3(1,0,0)),f-vec3(1,0,0));
  float c=dot(grd(i+ivec3(0,1,0)),f-vec3(0,1,0)), d=dot(grd(i+ivec3(1,1,0)),f-vec3(1,1,0));
  float e=dot(grd(i+ivec3(0,0,1)),f-vec3(0,0,1)), g=dot(grd(i+ivec3(1,0,1)),f-vec3(1,0,1));
  float k=dot(grd(i+ivec3(0,1,1)),f-vec3(0,1,1)), l=dot(grd(i+ivec3(1,1,1)),f-vec3(1,1,1));
  return 1.7*mix(mix(mix(a,b,u.x),mix(c,d,u.x),u.y),mix(mix(e,g,u.x),mix(k,l,u.x),u.y),u.z); }
float fbm(vec3 x,int o){ float s=0.,a=.5,n=0.; for(int k=0;k<9;k++){ if(k>=o)break; s+=a*gn(x); n+=a; x=x*2.03+vec3(5.1,1.3,7.7); a*=.5; } return s/n; }
float rdg(vec3 x,int o){ float s=0.,a=.5,n=0.; for(int k=0;k<9;k++){ if(k>=o)break; float r=1.-abs(gn(x)); s+=a*r*r; n+=a; x=x*2.07+vec3(3.3,8.1,2.9); a*=.52; } return s/n; }
`;

/* =====================================================================================
   KARTE: die Scheibe einer Galaxie in ihrer Ebene (einmal je Typ gerechnet, dann gelesen)
   R = alte Sterne · G = junge Sterne · B = Staub · A = HII-Emission
   ===================================================================================== */
const MAP_FS = `#version 300 es
precision highp float; precision highp int;
in vec2 vUv; out vec4 o;
uniform float uHalf,uM,uPitch,uArm,uFlocc,uGas,uRd,uBar,uBarL,uR0;
${NOISE}
// Sternbildungs-Komplexe: Zellpunkte, Leuchtkraft nach dN/dL ∝ L^-2 (Kennicutt+ 1989) zwischen 0.02 und 1
float blobs(vec2 p,float cell,float rmin,float rmax,uint salt){
  vec2 q=p/cell; ivec2 i=ivec2(floor(q)); float s=0.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
    ivec2 c=i+ivec2(x,y); uint h=pcg(uint(c.x)*1597334677u ^ pcg(uint(c.y)*3812015801u ^ salt ^ uSeed));
    uint h2=pcg(h), h4=pcg(h2^0x9e3779b9u);
    vec2 off=vec2(u01(h),u01(h2)); float r=mix(rmin,rmax,u01(h4));
    float L=.02/(1.-.98*u01(pcg(h4)));
    vec2 d=(vec2(c)+off)*cell-p; s+=L*exp(-dot(d,d)/(r*r));
  }
  return s;
}
void main(){
  vec2 p=(vUv*2.-1.)*uHalf; float R=length(p)+1e-4;
  // nicht-kreisförmige Bewegungen (±15 km/s) verbiegen das Muster
  vec2 w=vec2(fbm(vec3(p*.11,1.7),4),fbm(vec3(p*.11,8.3),4));
  vec2 pw=p+w*(.5+1.5*uFlocc)*smoothstep(0.,uR0,R);
  float Rw=length(pw)+1e-4, ph=atan(pw.y,pw.x);
  float lnR=log(Rw/uR0);
  float s=ph-lnR/tan(uPitch);                       // Phase der log. Spirale: konstant entlang eines Arms
  vec3 ae=vec3(cos(s)*1.9,sin(s)*1.9,lnR*5.5);     // arm-gebundene Koordinate (Scherung der differenziellen Rotation)
  float psi=uM*s + uFlocc*2.6*fbm(ae+vec3(0,0,11.),4);
  float envA=smoothstep(.55*uR0,1.2*uR0,R)*exp(-pow(R/(3.9*uRd),4.));
  float amp=clamp(1.+2.2*fbm(vec3(lnR*2.6,cos(s)*1.6,sin(s)*1.6),4),.05,2.6);
  #define ARM(o,k) pow(.5+.5*cos(psi-(o)),k)
  float aO=ARM(-.15,2.), aY=ARM(-.38,6.), aH=ARM(-.28,12.), aD=ARM(.70,7.);
  // Balken: Ferrers n=2
  vec2 qb=p/vec2(uBarL,uBarL*.30); float m2=dot(qb,qb);
  float bar=uBar*pow(max(0.,1.-m2),2.);
  // ---- alte Scheibe
  // Scheibenrand: Abbruch bei ≈4 Rd (van der Kruit 1979; Pohlen & Trujillo 2006)
  float trunc=1./(1.+exp((R-3.7*uRd*(1.+.10*fbm(vec3(p*.15,6.),3)))/(.5*uRd)));
  float old=exp(-R/uRd)*trunc*(1.+uArm*.5*amp*envA*(aO-.35))*(1.+.10*fbm(vec3(p*.9,3.),3)) + 1.6*bar;
  // ---- junge Sterne
  float sweep=1.-.9*uBar*smoothstep(uBarL*1.05,uBarL*.55,R);
  float dY=exp(-R/(1.3*uRd))*smoothstep(.35*uR0,1.1*uR0,R)*sweep*(1./(1.+exp((R-4.0*uRd)/(.4*uRd))));
  float b1=blobs(pw,.42,.05,.17,11u), b2=blobs(pw,.17,.016,.06,29u), b3=blobs(pw,.055,.007,.014,83u);
  float clump=.22+1.3*b1+1.1*b2+.9*b3;
  float fl=max(0.,fbm(vec3(p*.5,5.),5)+.12); fl*=fl;
  float young=uGas*dY*clump*(uArm*envA*amp*aY*1.5 + uFlocc*1.7*fl + .05);
  float hii=uGas*dY*(uArm*envA*amp*aH + uFlocc*1.4*fl*fl)*(2.2*pow(blobs(pw,.36,.03,.10,47u),1.6)+1.2*pow(blobs(pw,.13,.01,.03,71u),1.4));
  // ---- Staub: Stoßfront stromauf (konkave Seite), Filamente entlang der Arme, Federn, Löcher
  float envD=smoothstep(.12*uR0,.75*uR0,R)*exp(-pow(R/(4.0*uRd),4.));
  float rid=rdg(ae*1.7+vec3(3,0,0),5);
  float riso=rdg(vec3(pw*.85,2.),5);
  float tur=fbm(vec3(pw*1.3,9.),5);
  float dust=exp(-R/(1.2*uRd))*(.09 + uArm*envD*(.5+.5*amp)*aD*3.4 + uFlocc*envD*1.3*max(0.,tur+.25));
  float fil=mix(.25+1.6*riso*riso, .2+1.2*rid*rid+.8*riso*riso, envD);
  // überschall-turbulentes ISM: log-normale Dichte, σ_s² = ln(1+b²M²), b=0.4, M≈5 → σ≈1.27 (Padoan+ 1997; Federrath+ 2008)
  float gz=fbm(vec3(pw*.75,13.),6)/.28;
  dust*=fil*smoothstep(-.55,.15,tur)*exp(1.27*gz-.81);
  // Balken-Staubspuren: gerade, zur führenden Kante versetzt (Athanassoula 1992)
  float sx=sign(p.x);
  float lane=exp(-pow((p.y+sx*(.17*uBarL-.06*abs(p.x)))/(.09*uBarL),2.))*smoothstep(uBarL*1.1,uBarL*.75,abs(p.x))*smoothstep(.04*uBarL,.25*uBarL,abs(p.x));
  dust+=uBar*lane*.9*(.4+.9*riso);
  // nukleare Staubspirale (Martini & Pogge 1999): fein, eng gewickelt
  float nuc=pow(.5+.5*cos(2.*(ph-log(R/.25)/tan(.30))+2.*fbm(vec3(p*3.,4.),3)),4.)*exp(-R/(.35*uR0+.2))*smoothstep(.0,.9,R)*.6;
  dust+=.9*nuc*(uGas>.1?1.:0.)*(.4+riso);
  o=vec4(old,young*11.,dust,hii*40.);
}`;

/* =====================================================================================
   SZENE: orthografischer Blick auf die Gruppe, ein jittered Sample je Bild, akkumuliert
   ===================================================================================== */
const SCENE_FS = `#version 300 es
precision highp float; precision highp int;
in vec2 vUv; out vec4 o;
struct Gal{ vec3 pos; mat3 M; float half_; float H; float zO,zY,zD; float diskA,bulgeA,Re,invn,bn,pps,q,barA; float sig; float rot; vec3 cO,cY,cB,cH; int N; };
uniform Gal uG[3];
uniform sampler2D uMap0,uMap1,uMap2,uPrev,uLut; uniform highp sampler3D uN3;
uniform vec2 uRes, uJit; uniform vec2 uCen; uniform float uPx, uW, uFrame, uBlend;
uniform vec3 uExt; uniform float uAlb;
uniform vec4 uStar[24];
uniform vec4 uEll; uniform vec4 uEll2; // (x,y,Re,n) (q,pa,L,bn)
${NOISE}
vec3 bb(float T){ float x=log(T/1500.)/log(40000./1500.); return texture(uLut,vec2(clamp(x,0.,1.),.5)).rgb; }
const mat3 RA=mat3(.36,.48,-.8, -.8,.6,0., .48,.64,.6);
const mat3 RB=mat3(.6,0.,.8, .64,.6,-.48, -.48,.8,.36);
float sech2(float x){ float e=exp(-2.*abs(x)); return 4.*e/((1.+e)*(1.+e)); }

vec3 march(sampler2D map, Gal g, vec3 ro, vec3 rd, float jit, out vec3 T){
  T=vec3(1);
  vec3 ob=g.M*(ro-g.pos), d=g.M*rd;
  float b=dot(ob,d), c=dot(ob,ob)-g.half_*g.half_, D=b*b-c; if(D<0.) return vec3(0);
  float sq=sqrt(D), t0=-b-sq, t1=-b+sq;
  if(abs(d.z)>1e-6){ float ta=(-g.H-ob.z)/d.z, tb=(g.H-ob.z)/d.z; t0=max(t0,min(ta,tb)); t1=min(t1,max(ta,tb)); }
  else if(abs(ob.z)>g.H) return vec3(0);
  if(t1<=t0) return vec3(0);
  float dt=(t1-t0)/float(g.N); float t=t0+dt*jit; vec3 L=vec3(0);
  float cr=cos(g.rot), sr=sin(g.rot);
  for(int i=0;i<256;i++){
    if(i>=g.N) break;
    vec3 p=ob+d*t;
    vec2 pm=vec2(cr*p.x-sr*p.y, sr*p.x+cr*p.y);
    vec4 m=texture(map, pm/(2.*g.half_)+.5);
    float sO=sech2(p.z/g.zO), sY=sech2(p.z/g.zY), sD=sech2(p.z/g.zD);
    float x=max(length(vec3(p.xy,p.z/g.q))/g.Re,.02);
    float bul=g.bulgeA*pow(x,-g.pps)*exp(-g.bn*pow(x,g.invn));
    // 3D-Wolken: log-normal, σ=1.1 (Mittel 1) — Staub und junge Haufen sind Klumpen im Raum, nicht Muster der Ebene
    vec3 pr=RA*p;                                       // gedrehtes Gitter: keine Achsen im Rauschen
    float n1=texture(uN3,pr*.45).r, n2=texture(uN3,RB*p*1.37+.37).r;
    float gz=.85*n1+.53*n2;
    float dM=exp(.85*gz-.36), yM=exp(.45*n1-.1);
    vec3 em=g.diskA*(g.cO*m.r*sO + (g.cY*m.g + g.cH*m.a)*sY*yM) + g.cB*bul;
    vec3 sc=g.sig*m.b*sD*dM*uExt;                       // Extinktion je Kanal (CCM)
    // Streulicht am Staub: Albedo × lokales Sternfeld (Scheibe + Bulge)
    // J ≈ ε·ℓ/4π mit ℓ ≈ Skalenhöhe: das mittlere Feld, nicht die Emissivität selbst
    vec3 J=(g.diskA*(g.cO*m.r+g.cY*m.g*.5)*g.zO + g.cB*bul*g.Re*.5)*.045;
    em+=uAlb*sc*J;
    vec3 a=exp(-sc*dt);
    vec3 seg=mix(vec3(dt),(1.-a)/max(sc,vec3(1e-6)),step(vec3(1e-5),sc));
    L+=T*em*seg; T*=a;
    if(max(T.r,max(T.g,T.b))<.002) break;
    t+=dt;
  }
  return L;
}

// ---- Moffat-PSF (β = 3), Fluss F, r in Pixeln
float moffat(float r,float fw){ float al=fw/1.0196; float u=r/al; float v=1.+u*u; return 2./(3.14159*al*al)/(v*v*v); }

// ---- die Elliptische: projizierter Sérsic, Farbgradient (Metallizität)
vec3 elliptical(vec2 s){
  vec2 d=s-uEll.xy; float ca=cos(uEll2.y), sa=sin(uEll2.y);
  vec2 e=vec2(ca*d.x+sa*d.y, (-sa*d.x+ca*d.y)/uEll2.x);
  float r=max(length(e),.004)/uEll.z;
  float I=uEll2.z*exp(-uEll2.w*(pow(r,1./uEll.w)-1.));
  float T=mix(4780.,5150.,smoothstep(.0,2.5,r));   // B−V 0.98 → 0.86 (Metallizitäts-Gradient)
  return bb(T)*I;
}
// ---- Kugelsternhaufen: log-normale Leuchtkraft, Dichte ∝ (1+(r/rc)²)^-1.2 um beide Wirte
vec3 globulars(vec2 s){
  vec3 acc=vec3(0); float cell=.42; vec2 q=s/cell; ivec2 ci=ivec2(floor(q));
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
    ivec2 c=ci+ivec2(x,y); uint h=pcg(uint(c.x)*2654435761u ^ pcg(uint(c.y)+777u));
    vec2 cp=(vec2(c)+.5)*cell;
    float r1=length(cp-uEll.xy)/2.6, r2=length(cp-uG[0].pos.xy)/4.5;
    float dens=.32*pow(1.+r1*r1,-1.25)+.07*pow(1.+r2*r2,-1.25);
    if(u01(h)>dens) continue;
    uint h2=pcg(h),h3=pcg(h2),h4=pcg(h3),h5=pcg(h4);
    vec2 pos=(vec2(c)+vec2(u01(h2),u01(h3)))*cell;
    float g=sqrt(-2.*log(max(u01(h4),1e-6)))*cos(6.2831853*u01(h5));
    float F=.0022*pow(10.,-.4*1.3*g);
    acc+=bb(u01(pcg(h5))<.55?5600.:5050.)*F*moffat(length(s-pos)/uPx,1.8);   // bimodal: metallarm B−V≈0.68 / metallreich ≈0.86
  }
  return acc;
}
// ---- das Feld: ferne Galaxien, Tolman-Dimmung (1+z)^-4, gleiche Spiral-Phase wie die Nahen
vec3 field(vec2 s){
  vec3 acc=vec3(0);
  for(int Ly=0;Ly<2;Ly++){
    float cell=Ly==0?3.4:1.25, prob=Ly==0?.38:.42, base=Ly==0?.075:.03;
    vec2 q=s/cell; ivec2 ci=ivec2(floor(q));
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
      ivec2 c=ci+ivec2(x,y); uint h=pcg(uint(c.x)*1664525u ^ pcg(uint(c.y)*22695477u+uint(Ly)*977u+12345u));
      if(u01(h)>prob) continue;
      uint h2=pcg(h),h3=pcg(h2),h4=pcg(h3),h5=pcg(h4),h6=pcg(h5),h7=pcg(h6);
      vec2 pos=(vec2(c)+vec2(u01(h2),u01(h3)))*cell;
      float sz=min(base*pow(u01(h4)+.03,-.55), cell*.22);
      bool disk=u01(h5)<.68;
      float ci_=u01(h6); float qq=disk?max(ci_,.22):mix(.6,1.,ci_);
      float pa=6.2831853*u01(h7);
      vec2 d=s-pos; float ca=cos(pa), sa=sin(pa);
      vec2 e=vec2(ca*d.x+sa*d.y,(-sa*d.x+ca*d.y)/qq);
      float r=length(e)/sz;
      if(r>9.) continue;
      float z=clamp(.035/sz,.05,3.); float tol=pow(1.+z,-4.);  // Tolman
      float I;
      vec3 col;
      if(disk){
        float ph=atan(e.y,e.x);
        float arm=1.+.55*smoothstep(.3,1.2,r)*smoothstep(.12,.3,sz)*cos(2.*(ph-log(r+.05)/tan(.32))+6.2831853*u01(pcg(h7)));
        I=exp(-r)*arm+ .6*exp(-7.67*pow(r/.35+.001,.25))*25.;
        col=mix(bb(mix(7000.,4300.,clamp(z*.6,0.,1.))), bb(3600.), .35*u01(pcg(h6)));
      } else {
        I=exp(-7.67*(pow(r/.8+.001,.25)-1.));
        col=bb(mix(4300.,3300.,clamp(z*.5,0.,1.)));
      }
      acc+=col*I*tol*.30;
    }
  }
  return acc;
}
// ---- Vordergrund: Sterne der Milchstraße (Zählung N(<m) ∝ 10^0.3m), Moffat + Halo + Beugungsspikes
vec3 stars(vec2 s){
  vec3 acc=vec3(0);
  float cell=.95; vec2 q=s/cell; ivec2 ci=ivec2(floor(q));
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
    ivec2 c=ci+ivec2(x,y); uint h=pcg(uint(c.x)*747796405u ^ pcg(uint(c.y)*2891336453u+999u));
    if(u01(h)>.22) continue;
    uint h2=pcg(h),h3=pcg(h2),h4=pcg(h3),h5=pcg(h4);
    vec2 pos=(vec2(c)+vec2(u01(h2),u01(h3)))*cell;
    float m=6.+log(max(u01(h4),1e-4))/(.3*2.302585)*1.; m=max(m,1.6);
    float F=pow(10.,-.4*m)*6.;
    float T=exp(mix(log(3300.),log(9500.),pow(u01(h5),1.6)));
    acc+=bb(T)*F*moffat(length(s-pos)/uPx,1.75);
  }
  for(int i=0;i<24;i++){
    vec4 st=uStar[i]; if(st.z<=0.) continue;
    vec2 d=(s-st.xy)/uPx; float r=length(d);
    vec3 col=bb(st.w);
    float core=moffat(r,2.2)+.25*moffat(r,6.);
    float halo=.004/(1.+pow(r/14.,2.))+.0006/(1.+pow(r/60.,2.));
    // Beugung an der Spinne des Fangspiegels: vier Strahlen, Breite ∝ λ
    vec3 sp=vec3(0);
    float ang=.21;
    for(int k=0;k<2;k++){
      float a=ang+float(k)*1.5707963; vec2 ev=vec2(cos(a),sin(a));
      float al=abs(dot(d,ev)), pe=abs(dot(d,vec2(-ev.y,ev.x)));
      vec3 lam=vec3(612.,549.,465.)/549.;
      // Fraunhofer an einer geraden Kante: I ∝ 1/al² außerhalb des Kerns, Breite und Länge ∝ λ
      vec3 wid=.55*lam; vec3 len=sqrt(st.z)*55.*lam;
      sp+= exp(-pe*pe/(2.*wid*wid))/(1.+al*al/9.)*exp(-al/len)*.12;
    }
    acc+=col*st.z*(core+halo+sp);
  }
  return acc;
}
// ---- galaktischer Zirrus im Vordergrund (Sandage 1976 "high-latitude reflection nebulae")
vec3 cirrus(vec2 s){
  float n=fbm(vec3(s*.045,1.3),6); float f=rdg(vec3(s*.07+n,2.),5);
  float a=pow(max(0.,n+.18),2.)*f;
  return vec3(1.,.80,.62)*a*.0045;
}
void main(){
  vec2 fc=gl_FragCoord.xy+uJit;
  vec2 s=uCen+(fc-.5*uRes)*uPx;
  uint ph=pcg(uint(gl_FragCoord.x)+pcg(uint(gl_FragCoord.y)+pcg(uint(uFrame))));
  float jit=u01(ph);
  vec3 ro=vec3(s,300.), rd=vec3(0,0,-1);
  vec3 Tm,Te,Tb;
  vec3 Lm=march(uMap0,uG[0],ro,rd,jit,Tm);
  vec3 Le=march(uMap1,uG[1],ro,rd,fract(jit+.37),Te);
  vec3 Lb=march(uMap2,uG[2],ro,rd,fract(jit+.71),Tb);
  vec3 bg=(field(s)+elliptical(s)+globulars(s))*Te*Tb + Le + Lb;
  vec3 col=stars(s) + cirrus(s) + Lm + Tm*bg;
  vec3 prev=texelFetch(uPrev,ivec2(gl_FragCoord.xy),0).rgb;
  o=vec4(mix(prev,col,uBlend),1);
}`;

/* =====================================================================================
   ENTWICKELN: Lupton-asinh (2004), Bloom aus der Mip-Kette, Korn, sRGB
   ===================================================================================== */
const FINAL_FS = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uAcc; uniform vec2 uRes; uniform float uExpo,uQ,uSat,uBloom,uLevels;
float hsh(vec2 p){ uvec2 q=uvec2(p); uint h=q.x*1597334677u^q.y*3812015801u; h=(h^(h>>16))*2246822519u; h^=h>>13; return float(h)*(1./4294967296.); }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec3 c=texture(uAcc,uv).rgb;
  vec3 b=vec3(0); float ws=0.;
  for(int l=2;l<=8;l++){ float lv=float(l); if(lv>uLevels) break;
    vec2 tx=exp2(lv)/uRes; vec3 s=vec3(0);
    s+=textureLod(uAcc,uv+vec2(-.5,-.5)*tx,lv).rgb; s+=textureLod(uAcc,uv+vec2(.5,-.5)*tx,lv).rgb;
    s+=textureLod(uAcc,uv+vec2(-.5,.5)*tx,lv).rgb;  s+=textureLod(uAcc,uv+vec2(.5,.5)*tx,lv).rgb;
    float w=pow(.70,lv-2.); b+=s*.25*w; ws+=w; }
  c+=uBloom*b/ws;
  c*=uExpo;
  // Himmelshintergrund + Ausleserauschen (statisch je Pixel wie ein echter Sensor)
  float n=(hsh(gl_FragCoord.xy)+hsh(gl_FragCoord.xy+71.3)+hsh(gl_FragCoord.xy+19.1)-1.5);
  c+=vec3(.0016,.0018,.0022)+n*vec3(.0011,.0010,.0013)*(1.+3.*sqrt(max(0.,dot(c,vec3(.33)))));
  c=max(c,vec3(0));
  float I=max((c.r+c.g+c.b)/3.,1e-7);
  float f=asinh(uQ*I)/(uQ);                 // Lupton et al. 2004: Farbe bleibt, Dynamik wird gestaucht
  vec3 v=c*(f/I)*1.9;
  // Schulter wie ein Film: weich in die Sättigung, Farbe weicht dort ins Weiß (kein Plateau, kein Ring)
  float mx=max(v.r,max(v.g,v.b));
  float k=.62, mn=mx<k?mx:k+(1.-k)*(1.-exp(-(mx-k)/(1.-k)));
  v*=mn/max(mx,1e-6);
  v=mix(v,vec3(mn),smoothstep(.75,1.,mn)*.7*smoothstep(k,3.,mx));
  float l=dot(v,vec3(.2126,.7152,.0722)); v=max(mix(vec3(l),v,uSat),0.);
  vec2 q=uv-.5; v*=1.-.28*dot(q,q)*1.6;      // Vignette des Objektivs
  v=mix(12.92*v,1.055*pow(v,vec3(1./2.4))-.055,step(.0031308,v));
  v+=(hsh(gl_FragCoord.xy+3.7)-.5)/255.;    // Dither gegen Banding
  o=vec4(v,1);
}`;

const mapP = prog(MAP_FS), sceneP = prog(SCENE_FS), finalP = prog(FINAL_FS);

/* ---------------- Blackbody-LUT ---------------- */
const lut = (() => { const N = 256, d = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const T = 1500 * Math.pow(40000 / 1500, i / (N - 1)); const c = bbRGB(T); d.set([c[0], c[1], c[2], 1], i * 4); }
  return tex(N, 1, false, d, gl.RGBA16F, gl.FLOAT); })();

/* ---------------- 3D-Turbulenz: periodisches Rauschen 64³ für Wolken in 3D (keine Pfannkuchen) ---------------- */
const noise3 = (() => {
  const N = 64, d = new Float32Array(N * N * N), r = rng(9001);
  const oct = [4, 8, 16, 32].map((L, o) => ({L, a: Math.pow(.6, o), v: Float32Array.from({length: L * L * L}, () => r() * 2 - 1)}));
  const sm = x => x * x * (3 - 2 * x);
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let s = 0;
    for (const {L, a, v} of oct) {
      const fx = x / N * L, fy = y / N * L, fz = z / N * L, ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
      const ux = sm(fx - ix), uy = sm(fy - iy), uz = sm(fz - iz);
      const g = (i, j, k) => v[((i % L) * L + (j % L)) * L + (k % L)];
      const l = (a0, b0, u) => a0 + (b0 - a0) * u;
      s += a * l(l(l(g(ix, iy, iz), g(ix + 1, iy, iz), ux), l(g(ix, iy + 1, iz), g(ix + 1, iy + 1, iz), ux), uy),
                 l(l(g(ix, iy, iz + 1), g(ix + 1, iy, iz + 1), ux), l(g(ix, iy + 1, iz + 1), g(ix + 1, iy + 1, iz + 1), ux), uy), uz);
    }
    d[(z * N + y) * N + x] = s;
  }
  let m = 0, q = 0; for (const v of d) { m += v; q += v * v; } m /= d.length; const sd = Math.sqrt(q / d.length - m * m);
  for (let i = 0; i < d.length; i++) d[i] = (d[i] - m) / sd;                       // Mittel 0, Streuung 1
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, t);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R16F, N, N, N, 0, gl.RED, gl.FLOAT, d);
  for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, p, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return t;
})();
/* ---------------- Karten ---------------- */
const maps = {};
function buildMap(g) {
  const t = g.t, N = g.map;
  const T = tex(N, N, false); const F = fbo(T);
  gl.viewport(0, 0, N, N); gl.useProgram(mapP.p); const u = mapP.u;
  gl.uniform1f(u.uHalf, g.half); gl.uniform1f(u.uM, t.m); gl.uniform1f(u.uPitch, t.pitch * Math.PI / 180);
  gl.uniform1f(u.uArm, t.arm); gl.uniform1f(u.uFlocc, t.flocc); gl.uniform1f(u.uGas, t.gas); gl.uniform1f(u.uRd, t.Rd);
  gl.uniform1f(u.uBar, t.bar); gl.uniform1f(u.uBarL, Math.max(t.barL, .1));
  gl.uniform1f(u.uR0, t.bar ? t.barL : .55 * t.Rd); gl.uniform1ui(u.uSeed, g.seed >>> 0);
  // in Streifen, damit kein Treiber-Wachhund anschlägt
  gl.enable(gl.SCISSOR_TEST);
  for (let y = 0; y < N; y += 256) { gl.scissor(0, y, N, 256); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  gl.disable(gl.SCISSOR_TEST);
  gl.deleteFramebuffer(F);
  return T;
}
function rotRows(incDeg, paDeg) { // Zeilen von Rw = Rz(pa)·Rx(inc)  (lokal → Welt); hochgeladen = M = Rwᵀ spaltenweise
  const i = incDeg * Math.PI / 180, a = paDeg * Math.PI / 180, ci = Math.cos(i), si = Math.sin(i), ca = Math.cos(a), sa = Math.sin(a);
  const Rz = [[ca, -sa, 0], [sa, ca, 0], [0, 0, 1]], Rx = [[1, 0, 0], [0, ci, -si], [0, si, ci]];
  const Rw = [0, 1, 2].map(r => [0, 1, 2].map(c => Rz[r][0] * Rx[0][c] + Rz[r][1] * Rx[1][c] + Rz[r][2] * Rx[2][c]));
  return new Float32Array([...Rw[0], ...Rw[1], ...Rw[2]]);
}
let GALS = [];
function setupGalaxies() {
  for (const k in maps) gl.deleteTexture(maps[k]);
  GALS = build(state, 1).galaxien;
  for (const g of GALS) maps[g.key] = buildMap(g);
}
function setGalUniforms() {
  const u = sceneP.u;
  GALS.forEach((g, i) => {
    const t = g.t, P = n => gl.getUniformLocation(sceneP.p, `uG[${i}].${n}`);
    gl.uniform3fv(P('pos'), g.pos); gl.uniformMatrix3fv(P('M'), false, rotRows(g.inc, g.pa));
    gl.uniform1f(P('half_'), g.half); gl.uniform1f(P('H'), g.H);
    gl.uniform1f(P('zO'), t.zO); gl.uniform1f(P('zY'), t.zY); gl.uniform1f(P('zD'), t.zD);
    gl.uniform1f(P('diskA'), g.diskA); gl.uniform1f(P('bulgeA'), g.bulgeA); gl.uniform1f(P('Re'), t.Re);
    gl.uniform1f(P('invn'), 1 / t.n); gl.uniform1f(P('bn'), bN(t.n)); gl.uniform1f(P('pps'), pPS(t.n)); gl.uniform1f(P('q'), t.q);
    gl.uniform1f(P('sig'), g.sig); gl.uniform1f(P('rot'), g.key === 'main' ? state.rot : state.rot * 1.7);
    gl.uniform3fv(P('cO'), bbRGB(bvT(t.BVo))); gl.uniform3fv(P('cY'), bbRGB(bvT(t.BVy))); gl.uniform3fv(P('cB'), bbRGB(bvT(t.BVb)));
    gl.uniform3fv(P('cH'), hiiRGB().map(v => v * .55)); gl.uniform1i(P('N'), g.N);
  });
}

/* ---------------- helle Vordergrundsterne (seeded) ---------------- */
const VIEW = {cx: 0, cy: 0, W: 48};
function brightStars() {
  const r = rng(424242), a = [];
  for (let i = 0; i < 24; i++) {
    const x = (r() - .5) * VIEW.W * 1.05, y = (r() - .5) * VIEW.W * .6;
    let m = 4.6 + Math.log10(Math.max(r(), 1e-3)) / .3; m = Math.max(m, .4);
    const F = Math.pow(10, -.4 * m) * 60;
    const T = Math.exp(Math.log(3400) + (Math.log(11000) - Math.log(3400)) * Math.pow(r(), 1.3));
    a.push(x, y, i < 13 ? F : 0, T);
  }
  return new Float32Array(a);
}
const STARS = brightStars();

/* ---------------- Akkumulation ---------------- */
let W = 0, H = 0, acc = [], accF = [], cur = 0;
function resize() {
  const fw = +P.get('w'), fh = +P.get('h');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = fw || Math.round(innerWidth * dpr), h = fh || Math.round(innerHeight * dpr);
  const s = Math.min(1, 2560 / w); w = Math.round(w * s); h = Math.round(h * s);
  if (w === W && h === H) return;
  W = w; H = h; cv.width = W; cv.height = H;
  acc.forEach(t => gl.deleteTexture(t)); accF.forEach(f => gl.deleteFramebuffer(f));
  acc = [tex(W, H, true), tex(W, H, true)]; accF = acc.map(fbo); state.frame = 0;
}
function halton(i, b) { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
function renderSample() {
  const prev = acc[cur], next = acc[1 - cur];
  gl.bindFramebuffer(gl.FRAMEBUFFER, accF[1 - cur]); gl.viewport(0, 0, W, H);
  gl.useProgram(sceneP.p); const u = sceneP.u;
  const bind = (unit, t, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };
  bind(0, maps.main, u.uMap0); bind(1, maps.edge, u.uMap1); bind(2, maps.bar, u.uMap2); bind(3, prev, u.uPrev); bind(4, lut, u.uLut);
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_3D, noise3); gl.uniform1i(u.uN3, 5);
  setGalUniforms();
  const n = state.frame;
  gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uJit, halton(n + 1, 2) - .5, halton(n + 1, 3) - .5);
  gl.uniform2f(u.uCen, VIEW.cx, VIEW.cy); gl.uniform1f(u.uPx, VIEW.W / W); gl.uniform1f(u.uFrame, n);
  gl.uniform1f(u.uBlend, state.spin ? Math.max(1 / (n + 1), .25) : 1 / (n + 1));
  gl.uniform3fv(u.uExt, EXT); gl.uniform1f(u.uAlb, .6);
  gl.uniform4fv(u.uStar, STARS); gl.uniform1ui(u.uSeed, 0);
  const E = ELLIPTICAL;
  gl.uniform4f(u.uEll, E.pos[0], E.pos[1], E.Re, E.n); gl.uniform4f(u.uEll2, E.q, E.pa * Math.PI / 180, E.L, bN(E.n));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindTexture(gl.TEXTURE_2D, next); gl.generateMipmap(gl.TEXTURE_2D);
  cur = 1 - cur; state.frame++;
}
function present() {
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
  gl.useProgram(finalP.p); const u = finalP.u;
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, acc[cur]); gl.uniform1i(u.uAcc, 0);
  gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uExpo, +(P.get('ex') || .3)); gl.uniform1f(u.uQ, 5);
  gl.uniform1f(u.uSat, 1.65); gl.uniform1f(u.uBloom, .10); gl.uniform1f(u.uLevels, Math.floor(Math.log2(Math.max(W, H))));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
const hud = document.getElementById('hud');
let tSample = 0;
function setHud() {
  const t = TYPES[state.type];
  hud.textContent = `Hubble-Typ ${state.type}  ·  i=${state.inc.toFixed(0)}°  ·  Pitch ${t.pitch}°  ·  B/T ${t.BT}  ·  τV,0 ${t.tau}\n` +
    `Sample ${Math.min(state.frame, state.maxFrames)}/${state.maxFrames}  ·  ${tSample.toFixed(1)} ms/Sample\n` +
    `1–7 Typ (${ORDER.join(' ')})  ·  ←/→ Neigung  ·  Leertaste Drehung der Dichtewelle`;
}
function loop(ts) {
  resize();
  if (state.spin) { state.rot -= .0025; state.frame = Math.min(state.frame, 3); }
  if (state.frame < state.maxFrames) {
    const t0 = performance.now(); renderSample(); present(); gl.finish && 0;
    tSample = tSample ? tSample * .9 + (performance.now() - t0) * .1 : performance.now() - t0;
    setHud();
  }
  requestAnimationFrame(loop);
}
function restart() { setupGalaxies(); state.frame = 0; setHud(); }
addEventListener('keydown', e => {
  const k = e.key;
  if (k >= '1' && k <= '7') { state.type = ORDER[+k - 1]; location.hash = state.type; restart(); }
  else if (k === 'ArrowLeft') { state.inc = Math.max(0, state.inc - 4); restart(); }
  else if (k === 'ArrowRight') { state.inc = Math.min(90, state.inc + 4); restart(); }
  else if (k === ' ') { state.spin = !state.spin; state.frame = 0; e.preventDefault(); }
});
resize(); setupGalaxies(); setHud(); requestAnimationFrame(loop);
window.__state = state; window.__done = () => state.frame >= state.maxFrames;
// Messung: ms je Sample auf der GPU (synchron über readPixels)
window.__bench = (k = 8) => {
  const px = new Uint8Array(4), sync = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  sync(); const t0 = performance.now();
  for (let i = 0; i < k; i++) renderSample();
  sync(); const ms = (performance.now() - t0) / k; state.frame = 0; return ms;
};
return window;
}
