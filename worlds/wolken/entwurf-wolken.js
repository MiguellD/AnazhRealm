// DIE BÜHNE DES ENTWURFS wolken — GESCHRIEBEN von `werkbank entwurf einbau wolken` aus artifacts/entwurf/wolken/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: wolken-core.js WOLKEN (wirt.kern).
// DIE ART IST LEINWAND: die Seite zeichnet mit eigenem WebGL (kein three, keine Szene) — bauer({ kern, suche, p }) → { gruppe, fenster }:
// eine Tafel 2 m hoch mit dem Bild der Seite; Licht und Luft der Welt erreichen sie nicht, sie trägt ihr eigenes Licht im Bild
import * as __THREE from "three/webgpu";
export const KERN = {"entwurf":"wolken","datei":"wolken-core.js","ns":"WOLKEN","namen":["FORMS","P","BR","betaM","build","BO"]};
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
const { FORMS, P, BR, betaM, build, BO } = __k;
const __nichts = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : __nichts), apply: () => __nichts, construct: () => __nichts, set: () => true }); // prettier-ignore
const __el = () => new Proxy({ value: '', textContent: '', innerHTML: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, appendChild() {} }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
// das Dokument der Seite: ihre Leinwand ist echt (Maß des Wirts, nie das Fenster des Spiels), ihre Shader-Texte reisen mit, der Rest ist stumm
const __texte = {};
const __leinwand = (id) => __T.cv[id] || (__T.cv[id] = Object.assign(globalThis.document.createElement('canvas'), { width: __T.b, height: __T.h }));
const document = { body: __el(), hidden: false, title: '', getElementById: (id) => (["c"].includes(id) ? __leinwand(id) : id in __texte ? { textContent: __texte[id] } : __el()), createElement: (t) => (t === 'canvas' ? globalThis.document.createElement('canvas') : __el()), querySelector: __el, querySelectorAll: () => [] }; // prettier-ignore
const addEventListener = () => {}, location = { search: wirt.suche || '' }, innerWidth = __T.b, innerHeight = __T.h, devicePixelRatio = 1; // prettier-ignore
const requestAnimationFrame = __T.raf, cancelAnimationFrame = () => {}, fetch = () => Promise.resolve({ ok: false, text: async () => '', json: async () => ({}) }); // prettier-ignore
const window = (() => { const eigen = { document, location, addEventListener, innerWidth, innerHeight, devicePixelRatio, requestAnimationFrame, cancelAnimationFrame, fetch }; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore
const qs = new URLSearchParams(location.search);
if (qs.get('form') && FORMS[qs.get('form')]) { P.form = qs.get('form'); Object.assign(P, {base:0}, FORMS[P.form]); }
for (const k of Object.keys(P)) if (qs.has(k) && k !== 'form') P[k] = parseFloat(qs.get(k));
const STILL = qs.get('still') === '1';

// ---------- WebGL ---------------------------------------------------------------------------
const cv = document.getElementById('c');
const gl = cv.getContext('webgl2', {antialias: false, preserveDrawingBuffer: true, alpha: false});
if (!gl) document.body.innerHTML = '<p style="color:#fff">WebGL2 fehlt.</p>';
gl.getExtension('EXT_color_buffer_float');
gl.getExtension('OES_texture_float_linear');
const tq = gl.getExtension('EXT_disjoint_timer_query_webgl2');

const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.0-1.0,0.0,1.0);}`;

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D;
const float PI=3.14159265, RE=6371000.0;
float zOf(vec3 p){return p.y+dot(p.xz,p.xz)*(0.5/RE);}            // Höhe über der gekrümmten Erde
vec2 level(vec3 o,vec3 d,float H){                                   // Strahl ∩ Höhenfläche H
  float a=dot(d.xz,d.xz)*(0.5/RE), b=d.y+dot(o.xz,d.xz)/RE, c=zOf(o)-H;
  float D=b*b-4.0*a*c; if(D<0.0) return vec2(-1.0);
  float s=sqrt(D), q=-0.5*(b+(b>=0.0?s:-s));
  float t0=q/a, t1=c/q; if(abs(a)<1e-14){t0=t1=-c/b;}
  return vec2(min(t0,t1),max(t0,t1));
}
uniform vec3 uBR, uBO; uniform float uBM;
vec3 airExt(float h){return uBR*exp(-h/8000.0)+vec3(uBM/0.9)*exp(-h/1200.0)+uBO*max(0.0,1.0-abs(h-25000.0)/15000.0);}
vec3 odAir(vec3 o,vec3 d,float tmax,int N){                         // optische Dicke Luft, quadratisch verteilte Stützstellen
  vec3 od=vec3(0); float prev=0.0;
  for(int i=1;i<=N;i++){float u=float(i)/float(N); float t=tmax*u*u, dt=t-prev, tm=0.5*(t+prev); prev=t;
    od+=airExt(max(zOf(o+d*tm),0.0))*dt;}
  return od;
}
`;

const NOISE = `
uniform int uP; uniform float uLayer, uSize;
out vec4 oC;
ivec3 wrap(ivec3 c,int P){c+=P*ivec3(lessThan(c,ivec3(0)));c-=P*ivec3(greaterThanEqual(c,ivec3(P)));return c;}
uvec3 pcg3(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h33(ivec3 c,int P,uint s){ivec3 w=wrap(c,P);return vec3(pcg3(uvec3(w)+uvec3(s*977u,s*1931u,s*3359u)))*(1.0/4294967295.0);}
float worley(vec3 x,int P,uint s){vec3 q=x*float(P);ivec3 i=ivec3(floor(q));vec3 f=fract(q);float m=9.0;
  for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int l=-1;l<=1;l++){ivec3 o=ivec3(l,j,k);vec3 d=vec3(o)+h33(i+o,P,s)-f;m=min(m,dot(d,d));}
  return clamp(1.0-sqrt(m),0.0,1.0);}
float gn(vec3 x,int P,uint s){vec3 q=x*float(P);ivec3 i=ivec3(floor(q));vec3 f=fract(q);vec3 u=f*f*f*(f*(f*6.0-15.0)+10.0);
  #define G(o) dot(normalize(h33(i+o,P,s)*2.0-1.0+1e-5),f-vec3(o))
  float a=G(ivec3(0,0,0)),b=G(ivec3(1,0,0)),c=G(ivec3(0,1,0)),d=G(ivec3(1,1,0)),e=G(ivec3(0,0,1)),ff=G(ivec3(1,0,1)),g=G(ivec3(0,1,1)),h=G(ivec3(1,1,1));
  return mix(mix(mix(a,b,u.x),mix(c,d,u.x),u.y),mix(mix(e,ff,u.x),mix(g,h,u.x),u.y),u.z);}
float pfbm(vec3 x,int P,uint s,int O){float v=0.0,a=1.0,n=0.0;for(int o=0;o<O;o++){v+=a*gn(x,P<<o,s+uint(o)*31u);n+=a;a*=0.5;}return clamp(v/n*1.45+0.5,0.0,1.0);}
float wfbm(vec3 x,int P,uint s){return worley(x,P,s)*0.625+worley(x,P*2,s+7u)*0.25+worley(x,P*4,s+13u)*0.125;}
`;

const FS_SHAPE = COMMON + NOISE + `
void main(){vec3 x=vec3(gl_FragCoord.xy/uSize,(uLayer+0.5)/uSize);
  float p=pfbm(x,4,1u,5); float w=wfbm(x,4,2u);
  float pw=w+p*(1.0-w);                     // Perlin-Worley: wogende Kuppeln mit zellularem Rand
  pw=clamp((pw-0.35)/0.65,0.0,1.0);
  oC=vec4(pw,wfbm(x,8,3u),wfbm(x,16,4u),wfbm(x,32,5u));}`;
const FS_DETAIL = COMMON + NOISE + `
void main(){vec3 x=vec3(gl_FragCoord.xy/uSize,(uLayer+0.5)/uSize);
  oC=vec4(wfbm(x,4,11u),wfbm(x,8,12u),wfbm(x,16,13u),1.0);}`;
const FS_WEATHER = COMMON + NOISE + `
void main(){vec3 x=vec3(gl_FragCoord.xy/uSize,0.37);
  float cells=worley(x,8,21u);                         // Thermikzellen (Abstand ≈ 2–3 × Grenzschichthöhe)
  float clus=pfbm(x,2,22u,4);                          // Gruppierung der Felder
  float r=clamp(cells*0.72+clus*0.85-0.42,0.0,1.0);
  float g=clamp(pfbm(x,8,23u,3)*0.75+cells*0.45-0.2,0.0,1.0);   // Turmhöhe je Zelle
  float b=pfbm(x,5,24u,5);                             // Wald
  float a=worley(x,48,25u)*pfbm(x,6,26u,3);            // Dörfer
  oC=vec4(r,g,b,a);}`;

const FS_SKY = COMMON + `
uniform vec2 uSize; uniform vec3 uSun; uniform float uH, uGM, uMS;
out vec4 oC;
float cs(float c,float g){float g2=g*g;return 3.0/(8.0*PI)*(1.0-g2)*(1.0+c*c)/((2.0+g2)*pow(1.0+g2-2.0*g*c,1.5));}
void main(){
  vec2 uv=gl_FragCoord.xy/uSize; float az=(uv.x-0.5)*2.0*PI; float s=uv.y*2.0-1.0; float el=sign(s)*s*s*PI*0.5;
  vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el)); vec3 ro=vec3(0.0,uH,0.0);
  vec2 g=level(ro,d,0.0); float tmax=g.x>0.0?g.x:level(ro,d,100000.0).y;
  float c=dot(d,uSun), pR=3.0/(16.0*PI)*(1.0+c*c), pM=cs(c,uGM);
  vec3 L=vec3(0), od=vec3(0); float prev=0.0; const int N=48;
  for(int i=1;i<=N;i++){float u=float(i)/float(N); float t=tmax*u*u, dt=t-prev, tm=0.5*(t+prev); prev=t;
    vec3 p=ro+d*tm; float h=max(zOf(p),0.0);
    vec3 e=airExt(h); vec3 odm=od+e*dt*0.5; od+=e*dt;
    vec2 gs=level(p,uSun,0.0); if(gs.x>0.0) continue;           // Erdschatten
    vec3 odl=odAir(p,uSun,level(p,uSun,100000.0).y,12);
    L+=exp(-(odm+odl))*(uBR*exp(-h/8000.0)*pR+vec3(uBM)*exp(-h/1200.0)*pM)*dt;}
  oC=vec4(L*uMS,1.0);}`;

const FS_MAIN = COMMON + `
uniform sampler3D uShape, uDetail; uniform sampler2D uWeather, uSky, uPrev;
uniform vec2 uRes, uJit; uniform float uTime, uBlend; uniform int uFrame;
uniform vec3 uCam; uniform mat3 uRot; uniform float uTanH;
uniform vec3 uSun, uSunC, uSunG;
uniform float uZb, uDepth, uCov, uCell, uK, uShear, uShapeTile, uG;
uniform vec2 uWind, uShearDir; uniform vec4 uPh;
uniform vec4 uTow;  // Kühltürme: x,z von Turm B; Turm C = +Versatz
out vec4 oC;

float remap(float x,float a,float b,float c,float d){return c+(x-a)*(d-c)/(b-a);}
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float h12(vec2 p){ivec2 i=ivec2(p);return float(pcg(uint(i.x)*1973u+pcg(uint(i.y)*9277u)))*(1.0/4294967295.0);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715))));}

// ---- Gesetz 1: Gestalt. Basis im Hebungskondensationsniveau (flach), Kuppel durch Auftrieb, Ränder durch Einmischung
float cloud(vec3 p,bool full,out float z){
  z=zOf(p)-uZb;
  if(z<0.0||z>uDepth) return 0.0;
  vec3 q=p; q.xz-=uWind*uTime+uShearDir*(z*uShear);                // Advektion + Windscherung
  vec4 w=textureLod(uWeather,q.xz/(uCell*8.0),0.0);
  float top=uDepth*mix(0.28,1.0,w.g);                                // jede Zelle steigt verschieden hoch
  float hn=z/top; if(hn>=1.0) return 0.0;
  float cov=smoothstep(0.98-uCov-0.10,0.98-uCov+0.22,w.r);
  if(cov<=0.0) return 0.0;
  // Auftrieb: nur die kräftigsten Thermikblasen erreichen die oberen Höhen -> die Schwelle steigt mit hn
  float prof=smoothstep(0.0,28.0,z)*(1.0-0.88*smoothstep(0.08,1.0,hn));
  vec4 s=textureLod(uShape,q/uShapeTile,0.0);
  float lf=s.g*0.625+s.b*0.25+s.a*0.125;
  float shape=remap(s.r,lf-1.0,1.0,0.0,1.0);
  float thr=1.0-0.58*cov*prof;
  float b=remap(shape,thr,1.0,0.0,1.0)*smoothstep(0.25,0.6,cov);
  if(b<=0.0) return 0.0;
  if(full){
    vec3 dq=q/(640.0)+vec3(uTime*0.0004,-uTime*0.0016,0.0);          // Turbulenz steigt im Aufwind
    vec3 dn=textureLod(uDetail,dq,0.0).rgb;
    float df=dn.r*0.625+dn.g*0.25+dn.b*0.125;
    df=mix(df,textureLod(uDetail,q/150.0+vec3(0.0,-uTime*0.006,0.0),0.0).g,0.3);   // feinste Wirbel (≈10–40 m)
    float dm=mix(df,1.0-df,clamp(hn*7.0,0.0,1.0));                  // fasrig an der Basis, blumenkohlig oben
    b=remap(b,dm*0.55,1.0,0.0,1.0);
  }
  return clamp(b*3.0,0.0,1.0);                                     // Inneres gesättigt: Füllgrad 1, Rand weich
}
// ---- Gesetz 2: Extinktion aus Tröpfchen. σ = K·z^(2/3)  (adiabatischer LWC bei fester Tröpfchenzahl N)
float sigmaOf(float z){return uK*pow(max(z,2.0),0.6666667);}

// ---- Gesetz 3: Mie-Phase (HG + Draine aus dem Tröpfchendurchmesser)
float hg(float c,float g){float g2=g*g;return (1.0-g2)/(4.0*PI*pow(max(1.0+g2-2.0*g*c,1e-6),1.5));}
float draine(float c,float g,float a){float g2=g*g;return (1.0-g2)*(1.0+a*c*c)/(4.0*PI*(1.0+a*(1.0+2.0*g2)/3.0)*pow(max(1.0+g2-2.0*g*c,1e-6),1.5));}
float phaseMie(float c){return mix(hg(c,uPh.x),draine(c,uPh.y,uPh.z),uPh.w);}

float lightOD(vec3 p,float jit){
  float od=0.0,t=0.0,L=25.0;
  for(int i=0;i<7;i++){float z; float tm=t+L*(0.25+0.5*jit); float d=cloud(p+uSun*tm,i<2,z); od+=d*sigmaOf(z)*L; t+=L; L*=2.0;}
  return od;
}
float cloudShadow(vec3 p,float jit){
  vec2 r0=level(p,uSun,uZb), r1=level(p,uSun,uZb+uDepth);
  float t0=r0.y,t1=r1.y,dt=(t1-t0)/7.0,od=0.0;
  for(int i=0;i<7;i++){float z; float d=cloud(p+uSun*(t0+dt*(float(i)+jit)),false,z); od+=d*sigmaOf(z)*dt;}
  return exp(-od);
}

vec2 skyUV(vec3 d){float az=atan(d.x,-d.z);float el=asin(clamp(d.y,-1.0,1.0));return vec2(az/(2.0*PI)+0.5,0.5+0.5*sign(el)*sqrt(abs(el)/(PI*0.5)));}
vec3 sky(vec3 d){return texture(uSky,skyUV(d)).rgb;}

// ---- Boden: Flur der Donau-Ebene (Streifenäcker, Wald, Dörfer)
vec3 groundAlb(vec2 x,float foot){
  vec2 bid=floor(x/820.0+vec2(1000.0));
  float ang=h12(bid)*3.14159; mat2 R=mat2(cos(ang),sin(ang),-sin(ang),cos(ang));
  vec2 u=R*x+8.0*(textureLod(uDetail,vec3(x/700.0,0.13),0.0).rg-0.5);   // Feldgrenzen folgen dem Gelände, nie dem Lineal
  float w=mix(16.0,58.0,h12(bid+vec2(3.0,1.0))), Lf=mix(140.0,460.0,h12(bid+vec2(7.0,2.0)));
  float sx=floor(u.x/w); float sy=floor(u.y/Lf+h12(vec2(sx+5000.0,bid.x)));
  float hs=h12(vec2(sx+20000.0,sy+20000.0)+bid*37.0);
  vec3 c = hs<0.22?vec3(0.060,0.105,0.030) :     // Mais, jung
           hs<0.42?vec3(0.205,0.172,0.082) :     // Weizen, reifend
           hs<0.55?vec3(0.255,0.215,0.135) :     // Gerste, Stoppel
           hs<0.78?vec3(0.072,0.118,0.042) :     // Wiese
           hs<0.90?vec3(0.125,0.098,0.066) :     // offener Boden
                   vec3(0.100,0.112,0.048);      // Raps, abgeblüht
  c*=0.85+0.3*h12(vec2(sy,sx)+bid);
  // Bodenfeuchte und Bestandsdichte variieren im Feld (Fahrgassen, Senken)
  float tx=textureLod(uDetail,vec3(u/vec2(260.0,520.0),0.41),0.0).r;
  float rows=0.5+0.5*sin(u.x*0.33);
  float fine=textureLod(uDetail,vec3(u/vec2(38.0,90.0),0.77),0.0).g;
  c*=mix(0.8+0.4*fine,1.0,smoothstep(0.2,1.5,foot));
  c*=mix(0.62+0.66*tx,1.0,smoothstep(0.8,6.0,foot))*mix(0.94+0.12*rows,1.0,smoothstep(0.3,1.5,foot));
  float ed=(0.5-abs(fract(u.x/w)-0.5))*w;
  float tram=1.0-smoothstep(0.3,0.9,abs(fract(u.x/18.0+0.5)-0.5)*18.0);
  c*=1.0-0.22*tram*step(hs,0.55)*step(0.22,hs)*(1.0-smoothstep(0.3,1.2,foot));
  c=mix(vec3(dot(c,vec3(0.3,0.55,0.15))),c,0.72);
  float moist=textureLod(uShape,vec3(x/2400.0,0.21),0.0).r;
  float fw=clamp(foot/w,0.0,1.0);
  c=mix(c,vec3(0.11,0.10,0.08),mix((1.0-smoothstep(0.4,1.4,ed))*0.6,1.2/w,smoothstep(0.05,0.3,fw)));   // Feldwege
  vec3 mean=vec3(0.112,0.112,0.058);
  c=mix(c,mean,smoothstep(0.12,0.7,fw));
  c*=0.72+0.5*moist;
  vec4 wm=textureLod(uWeather,x/6500.0+vec2(0.31,0.77),0.0);
  vec2 fb=abs(fract(x/820.0)-0.5);
  float hedge=mix(1.0-smoothstep(3.0,7.0,(0.5-max(fb.x,fb.y))*820.0),0.012,smoothstep(2.0,12.0,foot));
  c=mix(c,vec3(0.028,0.045,0.020),hedge*step(0.45,h12(bid+vec2(9.0))));
  float fo=smoothstep(0.62,0.66,wm.b);
  float crown=textureLod(uDetail,vec3(x/90.0,0.3),0.0).r;
  c=mix(c,vec3(0.026,0.042,0.019)*mix(1.0,0.55+0.9*crown,1.0-smoothstep(4.0,25.0,foot)),fo);
  float vil=smoothstep(0.52,0.6,wm.a)*(1.0-fo);
  c=mix(c,mix(vec3(0.20,0.085,0.06),vec3(0.16,0.15,0.14),h12(floor(x/14.0)))*mix(1.0,0.8,step(0.5,h12(floor(x/9.0)+3.0))),vil*0.85);
  return c;
}
float canopyH(vec2 x){
  vec4 wm=textureLod(uWeather,x/6500.0+vec2(0.31,0.77),0.0);
  float fo=smoothstep(0.637,0.643,wm.b+0.07*(textureLod(uDetail,vec3(x/300.0,0.55),0.0).g-0.5)), vil=smoothstep(0.52,0.6,wm.a)*(1.0-fo);
  float crown=textureLod(uDetail,vec3(x/28.0,0.3),0.0).r;
  return fo*(11.0+18.0*crown*crown);
}
// ---- Ort: die zwei Naturzug-Kühltürme von Gundremmingen (Hyperboloid, 160 m)
float towR(float y){float k=(y-125.0)/93.7;return 33.0*sqrt(1.0+k*k);}
bool tower(vec3 ro,vec3 rd,vec2 c,out float th,out vec3 n,out vec3 pl){
  float yb=-dot(c,c)*(0.5/RE);
  vec3 o=ro-vec3(c.x,yb,c.y);
  float a=dot(rd.xz,rd.xz),b=dot(o.xz,rd.xz),cc=dot(o.xz,o.xz)-57.0*57.0,D=b*b-a*cc;
  if(D<0.0) return false;
  float s=sqrt(D),t=(-b-s)/a,t1=(-b+s)/a; if(t1<0.0) return false; t=max(t,0.0);
  for(int i=0;i<48;i++){vec3 p=o+rd*t; float d=length(p.xz)-towR(p.y);
    if(d<0.02*t*0.001+0.05){ if(p.y<0.0||p.y>160.0) return false;
      float k=(p.y-125.0)/93.7; float dr=33.0*k/(93.7*sqrt(1.0+k*k));
      n=normalize(vec3(p.x,-dr*length(p.xz),p.z)); th=t; pl=p; return true;}
    t+=d*0.9; if(t>t1) return false;}
  return false;
}

void main(){
  vec2 fc=gl_FragCoord.xy+uJit;
  vec2 ndc=(fc/uRes)*2.0-1.0; ndc.x*=uRes.x/uRes.y;
  vec3 rd=normalize(uRot*vec3(ndc*uTanH,-1.0)), ro=uCam;
  float bn=ign(gl_FragCoord.xy+5.588238*float(uFrame&255));
  float bn2=fract(bn+0.6180339*float((uFrame>>8)+1));
  float pixAng=2.0*uTanH/uRes.y;
  vec3 skyC=sky(rd);

  // Himmelslicht (Mittel der Halbkugel, kosinusgewichtet) und Bodenlicht
  vec3 skyAmb=sky(vec3(0,1,0))*0.25; float wsk=0.25;
  for(int i=0;i<8;i++){float a=float(i)*PI*0.25; vec3 d1=vec3(sin(a)*0.866,0.5,-cos(a)*0.866), d2=vec3(sin(a+0.39)*0.985,0.17,-cos(a+0.39)*0.985);
    skyAmb+=sky(d1)*0.5*0.06+sky(d2)*0.17*0.06; wsk+=0.5*0.06+0.17*0.06;}
  skyAmb/=wsk;
  vec3 groundE=uSunG*uSun.y*(1.0-0.55*uCov)+PI*skyAmb;
  vec3 groundRad=vec3(0.10,0.105,0.085)*groundE/PI;

  vec2 gr=level(ro,rd,0.0); float tG=gr.x>0.0?gr.x:-1.0;
  float tEnd=tG>0.0?tG:level(ro,rd,100000.0).y;
  vec3 odEnd=odAir(ro,rd,tEnd,14);
  vec3 insNorm=skyC/max(1.0-exp(-odEnd),vec3(1e-5));

  vec3 col; float th; vec3 tn,tp;
  bool hitT=false; float tT=1e9; vec3 tnS,tpS;
  for(int k=0;k<2;k++){vec2 c=uTow.xy+float(k)*uTow.zw; if(tower(ro,rd,c,th,tn,tp)&&th<tT){tT=th;tnS=tn;tpS=tp;hitT=true;}}
  if(hitT&&(tG<0.0||tT<tG)){
    vec3 wp=ro+rd*tT;
    float sh=cloudShadow(wp,bn);
    float streak=textureLod(uDetail,vec3(atan(tpS.x,tpS.z)*4.0,tpS.y/220.0,0.7),0.0).g;
    vec3 alb=vec3(0.34,0.335,0.32)*(0.8+0.35*streak)*mix(0.72,1.0,smoothstep(150.0,140.0,tpS.y));
    vec3 E=uSunG*max(dot(tnS,uSun),0.0)*sh+PI*skyAmb*(0.5+0.5*tnS.y)+PI*groundRad*(0.5-0.5*tnS.y);
    vec3 Lt=alb*E/PI;
    vec3 od=odAir(ro,rd,tT,10);
    col=Lt*exp(-od)+insNorm*(1.0-exp(-od));
  } else if(tG>0.0){
    // Waldränder und Dörfer als Höhenfeld: der Horizont bekommt seine Silhouette
    float tc=level(ro,rd,30.0).x, hitC=-1.0; float hC=0.0;
    if(tc>0.0&&tc<tG){
      float dt=(tG-tc)/64.0, tt=tc+dt*bn;
      for(int i=0;i<64;i++){vec3 p=ro+rd*tt; float hz=zOf(p); float hc=canopyH(p.xz+vec2(437.0,-263.0));
        if(hz<hc){float tb=tt-dt*0.5; vec3 pb=ro+rd*tb; if(zOf(pb)<canopyH(pb.xz+vec2(437.0,-263.0))) tt=tb; hitC=tt; hC=hc; break;}
        tt+=dt;}
    }
    if(hitC>0.0) tG=hitC;
    vec3 wp=ro+rd*tG;
    float foot=tG*pixAng/max(abs(rd.y),1e-3);
    vec3 alb=groundAlb(wp.xz+vec2(437.0,-263.0),foot);
    float sh=cloudShadow(wp,bn);
    vec3 E=uSunG*uSun.y*sh+PI*skyAmb;
    if(hitC>0.0){                                                 // Kronendach: Seitenlicht, Eigenschatten der Kronen
      vec2 xx=wp.xz+vec2(437.0,-263.0);
      float crown=textureLod(uDetail,vec3(xx/35.0,zOf(wp)/35.0),0.0).r;
      vec3 n=normalize(vec3(-rd.x,0.9,-rd.z));
      bool village=false;
      alb=village?mix(vec3(0.17,0.10,0.08),vec3(0.19,0.18,0.17),h12(floor(xx/16.0)+7.0)):vec3(0.058,0.082,0.036)*(0.55+0.9*crown);
      E=uSunG*max(dot(n,uSun),0.0)*sh*(village?1.0:0.6+0.6*crown)+PI*skyAmb*1.1+PI*groundRad*0.3;
    }
    vec3 Lg=alb*E/PI;
    vec3 odG=hitC>0.0?odAir(ro,rd,tG,12):odEnd;
    col=Lg*exp(-odG)+insNorm*(1.0-exp(-odG));                   // Luftlicht zwischen Auge und Boden
  } else {
    col=skyC;
    float cs=dot(rd,uSun); float sr=0.00465;
    if(cs>cos(sr)){float mu=sqrt(max(0.0,1.0-pow(acos(cs)/sr,2.0)));
      col+=uSunG*(1.0-0.6*(1.0-mu))/(PI*sr*sr)*exp(-(odEnd-odAir(ro,rd,tEnd,14)))*1.0;}
  }

  // ---- Wolkenschicht
  if(tG<0.0 && rd.y>-0.02){
    float tIn=level(ro,rd,uZb).y, tOut=min(level(ro,rd,uZb+uDepth).y,95000.0);
    if(tIn>0.0&&tIn<95000.0&&tOut>tIn&&!(hitT&&tT<tIn)){
      float cth=dot(rd,uSun), ph=phaseMie(cth);
      float seg=tOut-tIn, ds0=max(22.0,seg/170.0);
      float t=tIn+ds0*bn;
      vec3 L=vec3(0); float T=1.0, ws=0.0, wd=0.0;
      for(int i=0;i<220;i++){
        if(t>tOut||T<0.004) break;
        float ds=max(ds0,t*0.0028);
        vec3 p=ro+rd*t; float z;
        if(cloud(p,false,z)<=0.0){t+=ds*1.8;continue;}
        float d=cloud(p,true,z);
        if(d>0.0){
          float sig=sigmaOf(z)*d;
          float odl=lightOD(p,bn2);
          float oda=0.0; {float zz; for(int k=0;k<3;k++){float h=40.0*pow(3.0,float(k)); oda+=cloud(p+vec3(0.0,h*(0.6+0.8*bn2),0.0),false,zz)*sigmaOf(zz)*h*0.9;}}
          float ambV=1.0/(1.0+0.75*(1.0-uG)*oda);
          float hn=clamp(z/uDepth,0.0,1.0);
          // Gesetz 4: Licht im Tröpfchennebel. Einfachstreuung (Mie-Keule) + Diffusion (Eddington-Zweistrom, konservativ: T=1/(1+¾(1-g)τ))
          float diff=(0.95/PI)/(1.0+0.75*(1.0-uG)*odl);
          float build=1.0-exp(-sig*160.0);
          vec3 S=uSunC*(ph*exp(-odl)+diff*build)
                +skyAmb*ambV
                +groundRad*(1.0-hn)*0.85;
          float tr=exp(-sig*ds);
          L+=T*S*(1.0-tr);
          float w=T*(1.0-tr); ws+=w; wd+=w*t;
          T*=tr;
        }
        t+=ds;
      }
      if(ws>0.0){
        float dAP=wd/ws;
        vec3 od=odAir(ro,rd,dAP,10);
        vec3 Ta=exp(-od);
        col=col*T+L*Ta+insNorm*(1.0-Ta)*(1.0-T);
      }
    }
  }
  vec3 prev=texelFetch(uPrev,ivec2(gl_FragCoord.xy),0).rgb;
  oC=vec4(mix(prev,col,uBlend),1.0);
}`;

const FS_TONE = `#version 300 es
precision highp float;
uniform sampler2D uAcc; uniform vec2 uRes; uniform float uExp, uSeed; uniform vec3 uWB;
out vec4 oC;
const mat3 AI=mat3(0.59719,0.07600,0.02840,0.35458,0.90834,0.13383,0.04823,0.01566,0.83777);
const mat3 AO=mat3(1.60475,-0.10208,-0.00327,-0.53108,1.10813,-0.07276,-0.07367,-0.00605,1.07602);
vec3 rrt(vec3 v){vec3 a=v*(v+0.0245786)-0.000090537;vec3 b=v*(0.983729*v+0.4329510)+0.238081;return a/b;}
float hash(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec3 c=texture(uAcc,uv).rgb*uExp*uWB;
  float v=length((uv-0.5)*vec2(uRes.x/uRes.y,1.0)); c*=1.0-0.22*smoothstep(0.35,1.05,v);
  c=clamp(AO*rrt(AI*c),0.0,1.0);
  c=mix(12.92*c,1.055*pow(c,vec3(1.0/2.4))-0.055,step(0.0031308,c));
  float n=hash(gl_FragCoord.xy+uSeed)+hash(gl_FragCoord.xy*1.37+uSeed*1.7)-1.0;
  c+=n*(1.4/255.0)+n*0.012*c*(1.0-c);
  oC=vec4(c,1.0);}`;

function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const e = gl.getShaderInfoLog(s); console.error(e); document.getElementById('hud').textContent = e; throw e; } return s; }
function prog(fs) { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p);
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
  return {p, u}; }
const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
let drawCalls = 0;
const draw = () => { gl.drawArrays(gl.TRIANGLES, 0, 3); drawCalls++; };

function tex3D(size, fs) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, t);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, size, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const pr = prog(fs), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.useProgram(pr.p);
  gl.uniform1f(pr.u.uSize, size); gl.viewport(0, 0, size, size);
  for (let l = 0; l < size; l++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, l); gl.uniform1f(pr.u.uLayer, l); draw(); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); return t;
}
function tex2D(w, h, ifmt, fmt, type, filter, wrapS, wrapT) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapT); return t;
}
function fbo(t) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return f; }

const t0g = performance.now();
const texShape = tex3D(128, FS_SHAPE), texDetail = tex3D(64, FS_DETAIL);
const texWeather = tex2D(1024, 1024, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR, gl.REPEAT, gl.REPEAT);
{ const pr = prog(FS_WEATHER), f = fbo(texWeather); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.useProgram(pr.p); gl.uniform1f(pr.u.uSize, 1024); gl.uniform1f(pr.u.uLayer, 0); gl.viewport(0, 0, 1024, 1024); draw(); }
const SKYW = 512, SKYH = 256;
const texSky = tex2D(SKYW, SKYH, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR, gl.REPEAT, gl.CLAMP_TO_EDGE), fbSky = fbo(texSky);
const pSky = prog(FS_SKY), pMain = prog(FS_MAIN), pTone = prog(FS_TONE);
gl.finish(); const genMs = performance.now() - t0g;

let W = 0, H = 0, acc = [], fbs = [], frame = 0, derived = {};
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), s = parseFloat(qs.get('scale') || '1');
  let w = Math.round(innerWidth * dpr * s), h = Math.round(innerHeight * dpr * s);
  const cap = parseFloat(qs.get('cap') || '2560'); if (w > cap) { h = Math.round(h * cap / w); w = cap; }
  if (w === W && h === H) return; W = cv.width = w; H = cv.height = h;
  acc = [0, 1].map(() => tex2D(W, H, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.NEAREST, gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE)); fbs = acc.map(fbo); frame = 0;
}
function setGlobals(pr) {
  gl.uniform3fv(pr.u.uBR, BR); gl.uniform3fv(pr.u.uBO, BO); gl.uniform1f(pr.u.uBM, betaM());
}
function update() {
  const BAU = build(P, 1), hi = BAU.himmel;
  derived = BAU.abgeleitet;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbSky); gl.viewport(0, 0, SKYW, SKYH); gl.useProgram(pSky.p); setGlobals(pSky);
  gl.uniform2f(pSky.u.uSize, SKYW, SKYH); gl.uniform3fv(pSky.u.uSun, hi.uSun); gl.uniform1f(pSky.u.uH, hi.uH); gl.uniform1f(pSky.u.uGM, hi.uGM); gl.uniform1f(pSky.u.uMS, hi.uMS); draw();
  frame = 0;
}
resize(); update();
addEventListener('resize', () => { resize(); });

let timeQ = null, gpuMs = 0, cpuDt = 0, lastT = performance.now(), simT = parseFloat(qs.get('t') || '1900'), paused = qs.get('pause') === '1';
function render() {
  drawCalls = 0;
  const now = performance.now(); cpuDt = cpuDt * 0.9 + (now - lastT) * 0.1; if (!paused) simT += Math.min(now - lastT, 100) / 1000; lastT = now;
  if (tq && timeQ && gl.getQueryParameter(timeQ, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(tq.GPU_DISJOINT_EXT)) gpuMs = gpuMs * 0.8 + gl.getQueryParameter(timeQ, gl.QUERY_RESULT) / 1e6 * 0.2; gl.deleteQuery(timeQ); timeQ = null; }
  let q = null; if (tq && !timeQ) { q = gl.createQuery(); gl.beginQuery(tq.TIME_ELAPSED_EXT, q); }
  const a = frame & 1, u = pMain.u, D = derived;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbs[a]); gl.viewport(0, 0, W, H); gl.useProgram(pMain.p); setGlobals(pMain);
  const bind = (unit, target, t, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t); gl.uniform1i(loc, unit); };
  bind(0, gl.TEXTURE_3D, texShape, u.uShape); bind(1, gl.TEXTURE_3D, texDetail, u.uDetail); bind(2, gl.TEXTURE_2D, texWeather, u.uWeather);
  bind(3, gl.TEXTURE_2D, texSky, u.uSky); bind(4, gl.TEXTURE_2D, acc[1 - a], u.uPrev);
  const pt = P.pitch * Math.PI / 180;
  { const y = P.yaw * Math.PI / 180, cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(pt), sp = Math.sin(pt);
    gl.uniformMatrix3fv(u.uRot, false, [cy, 0, sy, -sy * sp, cp, cy * sp, -sy * cp, -sp, cy * cp]); }
  gl.uniform3f(u.uCam, 0, P.camH, 0); gl.uniform1f(u.uTanH, Math.tan(P.fov * Math.PI / 360));
  gl.uniform2f(u.uRes, W, H);
  const R2 = i => { let x = 0, f = 1, n = i; const b = i % 2 ? 2 : 3; while (n > 0) { f /= b; x += f * (n % b); n = Math.floor(n / b); } return x; };
  gl.uniform2f(u.uJit, R2(frame % 64 + 1) - 0.5, R2(frame % 64 + 2) - 0.5);
  gl.uniform1f(u.uTime, simT); gl.uniform1i(u.uFrame, frame); gl.uniform1f(u.uBlend, Math.max(1 / (frame + 1), paused ? 0 : 0.07));
  gl.uniform3fv(u.uSun, D.sd); gl.uniform3fv(u.uSunC, D.sunC); gl.uniform3fv(u.uSunG, D.sunG);
  gl.uniform1f(u.uZb, D.zb); gl.uniform1f(u.uDepth, P.depth); gl.uniform1f(u.uCov, P.cov); gl.uniform1f(u.uCell, P.cell);
  gl.uniform1f(u.uK, D.K); gl.uniform1f(u.uShear, P.shear); gl.uniform1f(u.uShapeTile, Math.max(900, P.cell * 0.5)); gl.uniform1f(u.uG, D.ph.g);
  gl.uniform2f(u.uWind, P.windU, P.windV); const sn = Math.hypot(P.windU, P.windV) || 1; gl.uniform2f(u.uShearDir, P.windU / sn, P.windV / sn);
  gl.uniform4f(u.uPh, D.ph.gHG, D.ph.gD, D.ph.a, D.ph.wD);
  gl.uniform4f(u.uTow, -3050, -9600, 190, -60);
  draw();
  if (q) { gl.endQuery(tq.TIME_ELAPSED_EXT); timeQ = q; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(pTone.p);
  bind(0, gl.TEXTURE_2D, acc[a], pTone.u.uAcc); gl.uniform2f(pTone.u.uRes, W, H); gl.uniform1f(pTone.u.uExp, P.exposure); gl.uniform1f(pTone.u.uSeed, frame % 97); { const g = D.sunG, l = 0.2126 * g[0] + 0.7152 * g[1] + 0.0722 * g[2]; gl.uniform3f(pTone.u.uWB, ...g.map(v => Math.pow(v / l, -0.6))); }
  draw();
  frame++;
  if (!STILL && frame % 10 === 0) hud();
  requestAnimationFrame(render);
}
function hud() {
  const D = derived;
  document.getElementById('hud').textContent =
`${P.form}  ·  Basis ${D.zb.toFixed(0)} m (LCL ${P.T}/${P.Td} °C)  ·  Mächtigkeit ${P.depth} m  ·  Bedeckung ${(P.cov * 8).toFixed(0)}/8
N ${P.N} cm⁻³  ·  d ${D.dD.toFixed(1)} µm  ·  g ${D.ph.g.toFixed(3)}  ·  σ(oben) ${D.sigTop.toFixed(3)} m⁻¹  ·  Sicht ${D.vis.toFixed(0)} km  ·  Sonne ${P.sunEl}°
${W}×${H}  ·  GPU ${gpuMs ? gpuMs.toFixed(1) + ' ms' : '—'}  ·  Bild ${cpuDt.toFixed(1)} ms  ·  ${drawCalls} Aufrufe · ${drawCalls} Dreiecke  ·  Rauschen ${genMs.toFixed(0)} ms  ·  [P] Parameter`;
}
// Parameter-Tafel
const pan = document.getElementById('pan');
function buildPanel() {
  const rows = [['T', 'Temperatur °C', 5, 35, 0.5], ['Td', 'Taupunkt °C', -5, 25, 0.5], ['depth', 'Mächtigkeit m', 200, 6000, 10], ['cov', 'Bedeckung', 0.05, 0.95, 0.01],
    ['cell', 'Zellabstand m', 600, 8000, 50], ['N', 'Tröpfchen cm⁻³', 30, 1000, 5], ['fad', 'adiab. Anteil', 0.1, 1, 0.01], ['shear', 'Scherung', 0, 1, 0.01],
    ['sunEl', 'Sonnenhöhe °', 1, 75, 0.5], ['sunAz', 'Sonnen-Azimut °', -180, 180, 1], ['haze', 'Dunst ×', 1, 40, 0.5], ['exposure', 'Belichtung', 1, 20, 0.1]];
  pan.innerHTML = '<b>Wolken — die Parameter</b><label>Form <select id="f">' + Object.keys(FORMS).map(k => `<option${k === P.form ? ' selected' : ''}>${k}</option>`).join('') + '</select></label>' +
    rows.map(([k, n, a, b, s]) => `<label>${n}<input type="range" min="${a}" max="${b}" step="${s}" value="${P[k]}" data-k="${k}"></label>`).join('');
  pan.querySelector('#f').onchange = e => { P.form = e.target.value; P.base = 0; Object.assign(P, FORMS[P.form]); buildPanel(); update(); };
  pan.querySelectorAll('input').forEach(i => i.oninput = () => { P[i.dataset.k] = parseFloat(i.value); update(); });
}
buildPanel();
addEventListener('keydown', e => { if (e.key === 'p' || e.key === 'P') pan.style.display = pan.style.display === 'block' ? 'none' : 'block';
  if (e.key === 'h') document.getElementById('hud').style.display = document.getElementById('hud').style.display === 'none' ? '' : 'none';
  if (e.key === ' ') paused = !paused; });
window.snap = (qual = 0.93) => cv.toDataURL('image/jpeg', qual);
window.save = name => new Promise(r => cv.toBlob(b => fetch('/save?name=' + name, {method: 'POST', body: b}).then(x => x.text()).then(r), 'image/jpeg', 0.93));
window.state = () => ({frame, gpuMs, cpuDt, W, H, drawCalls, genMs, derived});
requestAnimationFrame(render);
return window;
}
