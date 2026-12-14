// DIE BÜHNE DES ENTWURFS eis — GESCHRIEBEN von `werkbank entwurf einbau eis` aus artifacts/entwurf/eis/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: planet-core.js EIS (wirt.kern).
// DIE ART IST LEINWAND: die Seite zeichnet mit eigenem WebGL (kein three, keine Szene) — bauer({ kern, suche, p }) → { gruppe, fenster }:
// eine Tafel 2 m hoch mit dem Bild der Seite; Licht und Luft der Welt erreichen sie nicht, sie trägt ihr eigenes Licht im Bild
import * as __THREE from "three/webgpu";
export const KERN = {"entwurf":"eis","datei":"planet-core.js","ns":"EIS","namen":["P","smooth","formName","derive","build","D2R"]};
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
const { P, smooth, formName, derive, build, D2R } = __nw(__k);
const __nichts = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : __nichts), apply: () => __nichts, construct: () => __nichts, set: () => true }); // prettier-ignore
const __el = () => new Proxy({ value: '', textContent: '', innerHTML: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, appendChild() {} }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
// das Dokument der Seite: ihre Leinwand ist echt (Maß des Wirts, nie das Fenster des Spiels), ihre Shader-Texte reisen mit, der Rest ist stumm
const __texte = {};
const __leinwand = (id) => __T.cv[id] || (__T.cv[id] = Object.assign(globalThis.document.createElement('canvas'), { width: __T.b, height: __T.h }));
const document = { body: __el(), hidden: false, title: '', getElementById: (id) => (["c"].includes(id) ? __leinwand(id) : id in __texte ? { textContent: __texte[id] } : __el()), createElement: (t) => (t === 'canvas' ? globalThis.document.createElement('canvas') : __el()), querySelector: __el, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} }; // prettier-ignore
const addEventListener = () => {}, location = { search: wirt.suche || '' }, innerWidth = __T.b, innerHeight = __T.h, devicePixelRatio = 1; // prettier-ignore
const requestAnimationFrame = __T.raf, cancelAnimationFrame = () => {}, fetch = () => Promise.resolve({ ok: false, text: async () => '', json: async () => ({}) }); // prettier-ignore
const window = (() => { const eigen = { document, location, addEventListener, innerWidth, innerHeight, devicePixelRatio, requestAnimationFrame, cancelAnimationFrame, fetch }; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore
const Q = new URLSearchParams(location.search);
const qn = (k, d) => (Q.has(k) ? parseFloat(Q.get(k)) : d);
for (const k of Object.keys(P)) P[k] = qn(k, P[k]);
const BAU = build(P, 1);                                // EINE Quelle: das Treibholz des Kerns
const STILL = Q.get('still') === '1';
const SAVE = Q.get('save');
const NFRAMES = qn('n', 96);
let showHud = Q.get('ui') !== '0';
let running = !STILL;

const cv = document.getElementById('c');
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
const log = (m) => { console.log(m); try { fetch('/log', { method: 'POST', body: String(m) }).catch(() => {}); } catch (e) {} };
window.onerror = (m, s, l) => log('ERR ' + m + ' @' + l);
if (!gl) { document.body.innerHTML = '<p style="padding:2em">WebGL2 fehlt.</p>'; throw new Error('no webgl2'); }
if (!gl.getExtension('EXT_color_buffer_float')) log('kein EXT_color_buffer_float');
gl.getExtension('OES_texture_float_linear');
const TQ = gl.getExtension('EXT_disjoint_timer_query_webgl2');

// ------------------------------------------------------------ Shader
const VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;

const COMMON = `#version 300 es
precision highp float; precision highp int;
#define PI 3.14159265359
uvec2 pcg2d(uvec2 v){ v=v*1664525u+1013904223u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; return v; }
uvec3 pcg3d(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec2 h22(vec2 p){ uvec2 u=pcg2d(uvec2(ivec2(floor(p))+ivec2(1<<20))); return vec2(u)*(1./4294967296.); }
float h21(vec2 p){ return h22(p).x; }
float h31(vec3 p){ return float(pcg3d(uvec3(ivec3(floor(p))+ivec3(1<<20))).x)*(1./4294967296.); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h21(i),h21(i+vec2(1,0)),u.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x), u.y); }
float vn3(vec3 p){ vec3 i=floor(p), f=fract(p); vec3 u=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),u.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),u.x),u.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),u.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),u.x),u.y),u.z); }
const mat2 ROT=mat2(1.6,1.2,-1.2,1.6);
float fbm(vec2 p,int o){ float s=0.,a=.5; for(int i=0;i<8;i++){ if(i>=o)break; s+=a*vn(p); p=ROT*p+vec2(3.1,1.7); a*=.5; } return s; }
float HG(float mu,float g){ float g2=g*g; return (1.-g2)/(4.*PI*pow(max(1.+g2-2.*g*mu,1e-4),1.5)); }
`;

// ---- Himmel: Einfachstreuung Rayleigh + Mie + Ozon-Absorption, als Tafel (Azimut zur Sonne x Höhe)
const FS_SKY = COMMON + `
uniform vec3 uSunL; uniform float uSunI; uniform vec2 uSize;
out vec4 o;
const float RE=6360e3, RA=6460e3;
const vec3 BR=vec3(5.802e-6,13.558e-6,33.1e-6);
const float BMs=3.996e-6, BMe=4.44e-6;
const vec3 BO=vec3(0.650e-6,1.881e-6,0.085e-6);
vec2 sph(vec3 ro, vec3 rd, float r){ float b=dot(ro,rd), c=dot(ro,ro)-r*r, h=b*b-c; if(h<0.) return vec2(-1); h=sqrt(h); return vec2(-b-h,-b+h); }
vec3 dens(float a){ return vec3(exp(-a/8000.), exp(-a/1200.), max(0.,1.-abs(a-25000.)/15000.)); }
vec3 ext(vec3 od){ return BR*od.x + BMe*od.y + BO*od.z; }
vec3 toSun(vec3 p, vec3 sd){
  if(sph(p,sd,RE).x>0.) return vec3(0);
  float L=sph(p,sd,RA).y; float ds=L/12.; vec3 od=vec3(0);
  for(int i=0;i<12;i++){ vec3 q=p+sd*(ds*(float(i)+.5)); od+=dens(length(q)-RE); }
  return exp(-ext(od*ds));
}
void main(){
  vec2 uv=gl_FragCoord.xy/uSize;
  float phi=uv.x*PI; float v=uv.y; float e=sign(v-.5)*pow(abs(2.*v-1.),2.)*PI*.5;
  e=max(e,0.0015);
  vec3 rd=vec3(cos(e)*cos(phi), sin(e), cos(e)*sin(phi));
  vec3 ro=vec3(0,RE+10.,0);
  float tmax=sph(ro,rd,RA).y;
  const int N=56; vec3 od=vec3(0), Lr=vec3(0), Lm=vec3(0); float tp=0.;
  for(int i=0;i<N;i++){
    float s=(float(i)+1.)/float(N); float t=tmax*s*s; float dt=t-tp; float tm=0.5*(t+tp); tp=t;
    vec3 p=ro+rd*tm; vec3 d=dens(length(p)-RE)*dt;
    vec3 Tv=exp(-ext(od+0.5*d)); od+=d;
    vec3 Ts=toSun(p,uSunL);
    Lr+=Tv*Ts*d.x; Lm+=Tv*Ts*d.y;
  }
  float mu=dot(rd,uSunL);
  float pR=3./(16.*PI)*(1.+mu*mu);
  float g=0.76; float pM=3./(8.*PI)*((1.-g*g)*(1.+mu*mu))/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
  o=vec4(uSunI*(Lr*BR*pR + Lm*BMs*pM),1);
}`;

// ---- Strand als Funktion des Orts: Profil (Vorstrand, Sturmwall, Uferkante), Dünen, Gras, Eisfuß, Straße, Spuren
const TERR = `
const vec4 TB=vec4(-56.,-2.,112.,64.);           // gebackenes Feld: x0, z0, Breite, Tiefe (m)
float zS(float x){ return 40.+0.13*x+5.*(vn(vec2(x*0.012,3.7))-0.5)+1.2*(vn(vec2(x*0.05,1.1))-0.5); }
float roadD(vec2 p){ float zz=max(p.y-6.,0.); float xr=3.6+0.07*zz*zz; return abs(p.x-xr)/sqrt(1.+0.0196*zz*zz); }
float tracks(vec2 p){
  vec2 qa=p-vec2(-15.,21.); float aa=atan(qa.y,qa.x);
  float a=abs(length(qa)-12.5-0.5*sin(aa*3.1)-0.25*sin(aa*7.3));
  vec2 qb=p-vec2(9.,44.); float ab=atan(qb.y,qb.x);
  float b=abs(length(qb)-27.-0.8*sin(ab*4.7));
  float r=exp(-pow((a-0.6)/0.2,2.))+0.7*exp(-pow((b-0.6)/0.2,2.));
  return min(r,1.)*smoothstep(31.,24.,p.y);
}
float hBase(float d){
  float h= d<0. ? 0.05*d : 0.11*min(d,12.)+0.07*max(d-12.,0.);
  h+=0.45*exp(-pow((d-13.)/2.5,2.));            // Sturmwall
  h+=2.6*smoothstep(26.,44.,d);                  // Uferkante
  return h;
}
`;
const FS_TER = COMMON + `
uniform float uFoot, uSnowLand; uniform vec2 uSize;
out vec4 o;
` + TERR + `
float grassM(vec2 p, float d){ return smoothstep(13.,19.,d)*smoothstep(0.40,0.62,fbm(p*0.22,3)); }
float footM(vec2 p, float d){ return uFoot*exp(-pow((d-0.7)/1.6,2.))*smoothstep(0.2,0.5,vn(p*vec2(0.3,0.8))); }
float terr(vec2 p){
  float d=zS(p.x)-p.y;
  float h=hBase(d);
  h+=0.10*sin(p.x*0.349)*exp(-pow((d-3.)/2.,2.));                 // Strandhörner
  h+=smoothstep(9.,17.,d)*0.6*(fbm(p*0.11,5)-0.45);                // Dünenwellen
  h+=grassM(p,d)*0.22*(0.4+0.6*vn(p*2.7));                         // Grashorste
  float fm=footM(p,d);
  h+=fm*(0.10+0.38*pow(vn(p*1.6),3.)+0.06*vn(p*6.));               // Eisfuß, gestrandete Schollen
  float rw=smoothstep(2.7,3.6,roadD(p));
  h=mix(hBase(d)+0.12,h,rw);
  h-=0.045*tracks(p)*rw;
  return h;
}
void main(){
  vec2 uv=gl_FragCoord.xy/uSize; vec2 p=TB.xy+uv*TB.zw;
  float h=terr(p);
  float e=0.7;
  float hx0=terr(p-vec2(e,0)), hx1=terr(p+vec2(e,0)), hz0=terr(p-vec2(0,e)), hz1=terr(p+vec2(0,e));
  float lap=(hx0+hx1+hz0+hz1-4.*h)/(e*e);
  float slope=length(vec2(hx1-hx0,hz1-hz0))/(2.*e);
  float d=zS(p.x)-p.y;
  float gm=grassM(p,d), fm=footM(p,d);
  // Wind verteilt den Schnee: Mulden füllen sich, Kuppen und Steilstellen blasen blank,
  // Grashalme fangen ihn; die Brandungszone bleibt nass und blank.
  float scour=fbm(p*vec2(0.7,0.13),4)*0.7+fbm(p*vec2(2.4,0.35)+3.,3)*0.3;   // Windfahnen längs des Ostwinds
  float loc=uSnowLand*(1.+1.6*clamp(lap,-0.4,0.4))*(0.25+1.5*scour)*(1.+0.8*gm);
  loc*=smoothstep(3.,8.,d)*(1.-smoothstep(0.2,0.5,slope));
  float cover=smoothstep(0.06,0.17,loc+0.04*(vn(p*1.7)-0.5));
  cover*=1.-0.4*tracks(p)*(0.5+0.5*vn(p*2.));
  float rw=smoothstep(2.7,3.6,roadD(p));
  cover=mix(smoothstep(0.005,0.04,uSnowLand)*0.92,cover,rw);
  o=vec4(h,gm,fm,cover);
}`;

// ---- die Szene
const FS_MAIN = COMMON + `
uniform vec2 uRes; uniform float uTime; uniform vec2 uJit; uniform float uFrame; uniform float uPix;
uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uAmbUp; uniform vec3 uAmbHor; uniform vec3 uAmbGround;
uniform sampler2D uSky; uniform sampler2D uPrev; uniform float uBlend;
uniform float uH, uC, uFloe, uFuse, uSnowIce, uSnowLand, uDT, uSwell, uFoot;
uniform vec2 uWind; uniform float uCamH, uPitch, uTanV;
uniform vec4 uLogA[16]; uniform vec4 uLogB[16];
out vec4 o;

// ================= Himmel
vec3 sky(vec3 d){
  float e=asin(clamp(d.y,0.,1.));
  vec2 sh=normalize(uSunDir.xz+1e-6); float l=length(d.xz);
  float c= l>1e-5 ? dot(d.xz/l,sh) : 1.;
  float phi=acos(clamp(c,-1.,1.));
  float v=0.5+0.5*sqrt(e/(PI*.5));
  return texture(uSky, vec2(phi/PI, v)).rgb;
}
vec3 amb(vec3 n){
  return n.y>0. ? mix(uAmbHor,uAmbUp,n.y) : mix(uAmbHor,uAmbGround,-n.y);
}
vec4 clouds(vec3 rd, bool full){
  if(rd.y<0.004) return vec4(0);
  float t=(1700.-uCamH)/rd.y;
  vec2 wd=normalize(uWind+1e-4);
  vec2 p=rd.xz*t + wd*uTime*6.;
  mat2 M=mat2(wd.y,wd.x,-wd.x,wd.y);
  vec2 q=(M*p)*vec2(0.00042,0.00016);           // Wolkenstraßen liegen längs des Windes
  float d=fbm(q+vec2(2.,7.), full?6:4)+0.09*sin(q.x*5.3+fbm(q*0.5,2)*4.);
  float cov=smoothstep(0.54,0.80,d);
  if(cov<=0.) return vec4(0);
  vec2 qs=(M*(p+normalize(uSunDir.xz+1e-5)*350.))*vec2(0.00042,0.00016);
  float ds=fbm(qs+vec2(2.,7.),4)+0.09*sin(qs.x*5.3);
  float light=exp(-5.*max(ds-0.50,0.));
  float mu=dot(rd,uSunDir);
  float ph=mix(HG(mu,0.6),HG(mu,-0.2),0.3)*4.*PI;
  vec3 col=(uSunCol*light*ph*0.6 + PI*mix(uAmbUp,uAmbHor,0.4)*0.75)/PI;
  col*=mix(1.,0.6,smoothstep(0.66,0.95,d));
  float fade=exp(-t/50000.);
  col=mix(sky(normalize(vec3(rd.x,0.012,rd.z))),col,fade);
  return vec4(col, cov*smoothstep(0.004,0.05,rd.y));
}
vec3 skyFull(vec3 rd, bool full){
  vec3 c=sky(rd);
  float mu=dot(rd,uSunDir);
  c+=uSunCol*smoothstep(0.99997,0.999985,mu)*1.5e4;    // Sonnenscheibe
  vec4 cl=clouds(rd,full);
  return mix(c,cl.rgb,cl.a);
}

// ================= Strand (gebacken als Gedächtnis der Funktion terr, Schlüssel = alle Eingaben)
uniform sampler2D uTer;
` + TERR + `
vec4 terS(vec2 p){
  vec2 uv=(p-TB.xy)/TB.zw;
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) return vec4(hBase(zS(p.x)-p.y),0,0,0);
  return textureLod(uTer,uv,0.);
}
float terr(vec2 p){ return terS(p).x; }
float logD(vec3 p, float hT, out int li){
  float d=1e5; li=-1;
  for(int i=0;i<16;i++){
    vec4 A=uLogA[i]; vec4 B=uLogB[i];
    vec2 q=p.xz-A.xy;
    if(dot(q,q)>(A.w+1.2)*(A.w+1.2)) continue;
    float al=clamp(dot(q,B.xy),-A.w,A.w);
    vec2 dx=q-B.xy*al;
    float r=A.z*(1.-0.2*smoothstep(-1.,1.,(al/A.w)*(B.z>0.5?1.:-1.)));
    float dl=length(vec2(length(dx),p.y-(hT+r*0.25)))-r;   // halb im Sand versunken
    if(dl<d){ d=dl; li=i; }
  }
  return d;
}
float map(vec3 p, out float hT, out int li){
  hT=terr(p.xz);
  float d=(p.y-hT)*0.55;
  float dl=logD(p,hT,li);
  if(dl<d) d=dl; else li=-1;
  return d;
}
float mapS(vec3 p){ float h; int l; return map(p,h,l); }
vec3 landN(vec3 p, float t, int li){
  float e=li>=0 ? max(0.004,t*uPix*0.8) : max(0.09,t*uPix*0.8);   // Gelände: über mehrere Texel der Tafel
  vec2 k=vec2(1,-1);
  return normalize(k.xyy*mapS(p+k.xyy*e)+k.yyx*mapS(p+k.yyx*e)+k.yxy*mapS(p+k.yxy*e)+k.xxx*mapS(p+k.xxx*e));
}
float softShadow(vec3 p, vec3 L){
  float res=1., t=0.03;
  for(int i=0;i<48;i++){
    vec3 q=p+L*t; if(q.y>6.) break;
    float h=mapS(q);
    res=min(res,10.*h/t);
    t+=clamp(h,0.025,2.0);
    if(res<0.004||t>100.) break;
  }
  return clamp(res,0.,1.);
}

// ================= Meereis
float concField(vec2 p, float fpx){
  float off=p.y-zS(p.x);
  vec2 wd=normalize(uWind+1e-4); vec2 wp=vec2(-wd.y,wd.x);
  float across=dot(p,wp);
  float wr=0.5+0.5*sin(across*2.*PI/17.+fbm(p*0.012,3)*7.);   // Langmuir-Walzen ordnen das Eis in Streifen längs des Windes
  wr=mix(wr*wr,0.38,smoothstep(2.,6.,fpx));        // jenseits der Auflösung: ihr Mittel
  float big=fbm(p*0.0035+vec2(5.,1.),4);
  float shore=exp(-max(off,0.)/260.);
  float c=uC*(0.55+0.6*shore)*(0.45+1.1*big);
  c*=mix(1.,0.25+1.4*wr,0.55*(1.-uFuse));
  c=mix(c,uC,uFuse);
  return clamp(c,0.,1.);
}
struct Vo { float e; vec2 m; vec2 cell; };
vec2 jit(vec2 c){ return 0.12+0.76*h22(c); }
Vo voro(vec2 x){
  vec2 n=floor(x), f=fract(x); vec2 mg=vec2(0), mr=vec2(0); float md=8.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j); vec2 r=g+jit(n+g)-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } }
  md=8.;
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(i,j); vec2 r=g+jit(n+g)-f; vec2 dd=r-mr; if(dot(dd,dd)>1e-5) md=min(md,dot(0.5*(mr+r),normalize(dd))); }
  Vo v; v.e=md; v.m=mr; v.cell=n+mg; return v;
}
struct Fl { float D; float h; float rim; vec2 m; float R; float id; };
Fl floe(vec2 p, float c){
  Fl F; float s=uFloe;
  vec2 q=p/s;
  q+=0.55*(vec2(vn(q*0.19),vn(q*0.19+vec2(5.2,1.3)))-0.5);
  Vo v=voro(q);
  vec2 hc=h22(v.cell+vec2(911.,37.)), hd=h22(v.cell+vec2(13.,577.));
  float r=length(v.m), ang=atan(v.m.y,v.m.x);
  float sz=0.55+0.9*hd.x*hd.x;                   // Größenverteilung: viele kleine, wenige große
  float R=mix(0.38,0.80,hc.x)*sz; R=mix(R,1.3,uFuse);
  float lob=0.10*(vn(vec2(ang*1.3+hd.x*40.,hd.y*30.))-0.5)+0.03*(vn(vec2(ang*4.+hd.y*70.,hd.x*11.))-0.5);
  float gap=mix(0.022+0.03*hd.y,0.003,uFuse);
  float D=min(R*(1.+lob)-r, v.e-gap)*s;
  if(hc.y>c/mix(0.62,1.,uFuse)) D=-1.;          // Belegung folgt der Konzentration
  F.D=D; F.m=v.m; F.R=R; F.id=fract(hc.x*17.3+hd.y*5.1);
  float fb=0.105*uH;                             // Archimedes: Freibord = (1 - rho_i/rho_w) h
  float rimW=max(0.075*s,0.08)*(0.7+0.6*vn(vec2(ang*2.+hd.x*30.,hd.y*5.)));
  float lump=vn(vec2(ang*9.+hd.y*20.,hd.x*9.))*0.6+vn(vec2(ang*23.,hd.y*40.))*0.4;   // Stoßwülste aus gepresstem Frazil
  float rimH=mix(0.06,0.012,uFuse)*(0.25+1.3*lump*lump);
  float rim=exp(-pow((D/rimW-0.42)/0.34,2.))*step(0.,D);
  float edge=smoothstep(0.,0.015,D);
  F.rim=rim*edge;
  F.h=edge*(fb+rimH*rim+0.006*vn(p*7.)+0.003*vn(p*23.));
  return F;
}
void waves(vec2 p, float fp, float damp, out vec3 nF, out vec3 nS, out float mss){
  vec2 gS=vec2(0), gW=vec2(0); mss=0.;
  for(int i=0;i<4;i++){                          // Dünung aus Südwest, lange Wellen gehen durchs Eis
    float fi=float(i);
    float lam=36.*pow(0.74,fi);
    float a=-1.42+0.22*sin(fi*2.3);
    vec2 dir=vec2(cos(a),sin(a));
    float k=2.*PI/lam, w=sqrt(9.81*k);
    float S=uSwell*0.035*pow(0.85,fi)*mix(1.,0.6,uFuse);
    float aa=smoothstep(1.5*fp,5.*fp,lam);
    mss+=0.5*S*S*(1.-aa); S*=aa;
    gS+=S*dir*cos(dot(dir,p)*k-w*uTime+fi*1.7);
  }
  vec2 wd=normalize(uWind+1e-4); float U=length(uWind);
  float S0=sqrt(2.*(0.003+0.00512*U)/10.);      // Cox-Munk 1954: mss = 0.003 + 0.00512 U
  for(int i=0;i<10;i++){                         // Windsee, im Eis gedämpft (kurz stirbt zuerst)
    float fi=float(i);
    float lam=5.0*pow(0.68,fi);
    float a=atan(wd.y,wd.x)+0.9*sin(fi*3.7+1.);
    vec2 dir=vec2(cos(a),sin(a));
    float k=2.*PI/lam, w=sqrt(9.81*k+7.2e-5*k*k*k);
    float Si=S0*pow(damp,1.+fi*0.7)*(0.6+0.4*vn(p*0.03+fi*7.));
    float aa=smoothstep(1.5*fp,5.*fp,lam);
    gW+=Si*aa*dir*cos(dot(dir,p)*k-w*uTime+fi*4.1);
    mss+=0.5*Si*Si*(1.-aa);
  }
  nS=normalize(vec3(-gS.x,1.,-gS.y));
  nF=normalize(vec3(-(gS.x+gW.x),1.,-(gS.y+gW.y)));
}
vec3 waterRad(vec3 n, vec3 V, float alpha, float sh, float grease){
  vec3 L=uSunDir;
  vec3 R=reflect(-V,n); R.y=abs(R.y)+0.002; R=normalize(R);
  float nv=max(dot(n,V),1e-3);
  float F=0.02+0.98*pow(1.-nv,5.);               // Fresnel, n = 1.33
  vec3 refl=skyFull(R,false);
  vec3 H=normalize(L+V); float nh=max(dot(n,H),0.), nl=max(dot(n,L),0.);
  float a2=alpha*alpha; float dd=nh*nh*(a2-1.)+1.; float Dg=a2/(PI*dd*dd);
  float k=alpha*0.5; float G=(nl/(nl*(1.-k)+k))*(nv/(nv*(1.-k)+k));
  float Fh=0.02+0.98*pow(1.-max(dot(H,V),0.),5.);
  vec3 spec=uSunCol*Dg*G*Fh/(4.*nv)*sh;
  vec3 E=uSunCol*max(L.y,0.)*sh+PI*uAmbUp;
  vec3 body=(1.-F)*vec3(0.0020,0.0029,0.0034)*E;  // trübes Wasser des Yukon-Delta-Einstroms
  vec3 open=F*refl+spec+body;
  vec3 galb=vec3(0.12,0.125,0.13);               // Frazil-Brei streut diffus, matt
  vec3 gcol=galb*(uSunCol*max(L.y,0.)*sh/PI+uAmbUp)+F*0.55*refl+spec*0.15;
  return mix(open,gcol,grease);
}
vec3 iceRad(vec3 n, vec3 V, float rim, float D, float sh, vec2 p, float id){
  // jede Scholle hat ihre eigene Geschichte: Dicke, Nässe, Schnee
  float hh=uH*(0.6+0.8*id);
  float aI=0.52-0.44*exp(-hh/0.10);              // Albedo nach Dicke (Grenfell & Perovich)
  float wetI=smoothstep(0.55,0.95,fract(id*7.31));       // überspülte, nasse Scheiben: dunkler, glatter
  vec3 alb=vec3(0.82,0.89,0.93)*aI*1.1*(0.85+0.3*vn(p*3.1+id*40.))*mix(1.,0.62,wetI);
  alb=mix(alb,vec3(0.80,0.84,0.86)*0.86,rim);    // Frazil-Rand: weiß, porös
  float sI=clamp(uSnowIce/0.04,0.,1.)*(0.35+0.65*uFuse)*(1.-wetI);
  float sn=sI*smoothstep(0.35,0.75,vn(p*1.7+id*13.)+0.3*sI*fract(id*3.7));
  alb=mix(alb,vec3(0.90,0.93,0.96),sn*(1.-0.5*rim));
  alb*=mix(0.62,1.,smoothstep(0.,0.06,D));       // nasser Rand
  float nl=max(dot(n,uSunDir),0.);
  vec3 col=alb*(uSunCol*nl*sh/PI+amb(n));
  col+=rim*vec3(0.45,0.75,1.0)*uSunCol*0.025*sh*(1.-nl);  // Licht wandert durch das junge Eis
  vec3 R=reflect(-V,n); R.y=abs(R.y)+0.002;
  float F=0.018+0.98*pow(1.-max(dot(n,V),0.),5.);
  col+=F*(1.-sn)*mix(0.5,0.9,wetI)*sky(normalize(R));
  return col;
}
vec3 shadeSea(vec3 P, vec3 rd, float t){
  vec2 p=P.xz; vec3 V=-rd; vec3 L=uSunDir;
  float fp=t*uPix/max(sqrt(-rd.y),0.03);
  float c=concField(p,t*uPix);
  float damp=exp(-4.5*c);                        // Dämpfung der Windsee im Eis
  float fpL=t*uPix/max(-rd.y,0.002);             // Fußabdruck längs der Blickrichtung
  vec3 nF,nS; float mss; waves(p,fpL,damp,nF,nS,mss);
  float g=clamp(c*1.7*(0.5+0.9*vn(p*0.09)),0.,1.)*smoothstep(0.,0.05,uC)*(1.-uFuse);
  float alpha=sqrt(mss+0.0025*damp+0.0008);
  vec3 nw=normalize(mix(nF,nS,g*0.9));
  float det=1.-smoothstep(0.16*uFloe,0.65*uFloe,fp);
  float iceOn=smoothstep(0.,0.004,c);
  vec2 sH=normalize(L.xz+1e-5); float tanA=L.y/max(length(L.xz),1e-4);
  // Fernfeld: Mittel über viele Schollen
  vec3 far=vec3(0);
  if(det<0.99||iceOn<=0.){
    far=waterRad(nw,V,alpha+0.04,1.,g);
    if(iceOn>0.) far=mix(far, iceRad(nS,V,0.25,0.2,0.85,p,0.45), c*mix(0.85,1.,uFuse));
    if(det<=0.01||iceOn<=0.) return far;
  }
  Fl F=floe(p,c);
  float e=max(0.012,fp*0.6);
  Fl Fx=floe(p+vec2(e,0),c), Fz=floe(p+vec2(0,e),c);
  vec3 ni=normalize(vec3(-(Fx.h-F.h)/e,1.,-(Fz.h-F.h)/e)+vec3(nS.x,0.,nS.z));
  float sh=1.;
  if(F.D>0.){                                    // Schatten des eigenen Randes
    float b=dot(F.m,sH); float disc=b*b-dot(F.m,F.m)+F.R*F.R;
    float l=max((b+sqrt(max(disc,0.)))*uFloe-0.4*max(0.075*uFloe,0.08),0.);
    float top=0.105*uH+mix(0.055,0.012,uFuse)*0.9;
    sh=smoothstep(-0.006,0.006,l*tanA-(top-F.h));
  } else {                                       // Schatten der Nachbarscholle auf dem Wasser
    Fl A=floe(p+sH*0.35,c), B=floe(p+sH*0.9,c);
    sh=min(smoothstep(-0.006,0.006,0.35*tanA-A.h),smoothstep(-0.006,0.006,0.9*tanA-B.h));
    sh=mix(1.,sh,0.85);
  }
  if(L.y<=0.) sh=0.;
  float cov=smoothstep(-0.004,0.004,F.D);
  float gg=max(g,smoothstep(-0.3,0.,F.D)*0.85*(1.-uFuse));   // Frazil drängt sich an die Schollen
  vec3 near=mix(waterRad(nw,V,alpha,sh,gg), iceRad(ni,V,F.rim,F.D,sh,p,F.id), cov);
  return mix(far,near,det);
}
vec4 smoke(vec3 ro, vec3 rd, float tEnd, float seed){
  float k=clamp((uDT-3.)/12.,0.,1.)*(1.-0.85*uFuse);  // Seerauch: Wasser viel wärmer als Luft
  if(rd.y>=0.||k<=0.) return vec4(0,0,0,1);
  float top=16.; float t0=max(0.,(uCamH-top)/(-rd.y)); float t1=min(tEnd,3000.);
  if(t1<=t0) return vec4(0,0,0,1);
  const int N=14; float dt=(t1-t0)/float(N); float t=t0+dt*seed;
  vec3 Ls=vec3(0); float T=1.;
  float mu=dot(rd,uSunDir); float ph=mix(HG(mu,0.75),HG(mu,0.),0.5);
  vec2 wd=normalize(uWind+1e-4); float U=length(uWind);
  vec3 Lin=uSunCol*ph*step(0.,uSunDir.y)+0.5*(uAmbUp+uAmbHor);
  for(int i=0;i<N;i++){
    vec3 p=ro+rd*t;
    float off=p.z-zS(p.x);
    vec3 q=p; q.xz-=wd*uTime*U*0.7; q.y-=uTime*0.6;
    float n=vn3(q*vec3(0.05,0.13,0.05))*0.62+vn3(q*vec3(0.17,0.4,0.17))*0.38;
    float de=k*0.012*exp(-p.y/3.)*smoothstep(0.42,0.8,n)*smoothstep(0.,60.,off)*(1.-0.6*uC);
    float s=de*dt;
    Ls+=T*(1.-exp(-s))*Lin; T*=exp(-s); t+=dt;
  }
  return vec4(Ls,T);
}
vec3 shadeLand(vec3 P, vec3 rd, float t, int li){
  vec2 p=P.xz; vec3 V=-rd; vec3 L=uSunDir;
  vec3 n=landN(P,t,li);
  if(li<0){                                      // Kleinrelief: Windrippel im Schnee, Körnung im Sand
    float r1=vn(vec2(p.x*2.2+vn(p*0.7)*2.,p.y*9.));
    float r2=vn(p*vec2(23.,31.));
    n=normalize(n+vec3(0.10*(r1-0.5)+0.05*(r2-0.5),0.,0.16*(r1-0.5)));
  }
  float d=zS(p.x)-p.y;
  float sh=L.y>0. ? softShadow(P+n*0.02,L) : 0.;
  float ao=clamp(0.35+0.65*mapS(P+n*0.25)/0.25*0.55/0.55,0.,1.);
  ao*=clamp(0.5+0.5*mapS(P+n*0.06)/0.06/0.55,0.,1.);
  vec3 alb; float snow; float wet=0.; float sparkle=0.;
  if(li>=0){
    vec4 B=uLogB[li];
    vec2 ax=B.xy, pe=vec2(-B.y,B.x);
    float grain=vn(vec2(dot(p,ax)*0.7, (dot(p,pe)+P.y)*45.));
    alb=vec3(0.27,0.265,0.255)*(0.6+0.6*grain);   // gebleichtes, silbergraues Treibholz
    alb*=mix(1.,0.55,smoothstep(0.62,0.9,vn(vec2(dot(p,ax)*0.9+B.z*50.,(dot(p,pe)+P.y)*22.))));   // Längsrisse
    snow=smoothstep(0.01,0.06,uSnowLand)*smoothstep(0.6,0.9,n.y)*smoothstep(0.25,0.6,vn(vec2(dot(p,ax)*0.8+B.z*9.,0.5)));   // Schneekappe auf dem Stamm
  } else {
    vec4 T=terS(p);
    float sv=0.8+0.3*vn(p*3.)+0.15*vn(p*37.);
    vec3 sand=vec3(0.105,0.098,0.090)*sv;        // dunkler Sand aus Basalt und Schiefer
    sand=mix(sand,vec3(0.20,0.19,0.17),0.5*smoothstep(0.6,0.9,vn(p*13.)));  // Kiesel
    wet=smoothstep(2.6,0.4,d);
    sand*=mix(1.,0.5,wet);
    float gm=T.y;
    vec3 grass=vec3(0.44,0.35,0.18)*(0.55+0.6*vn(vec2(p.x*9.,p.y*31.)))*(0.7+0.3*vn(p*1.3));
    float rw=smoothstep(2.7,3.6,roadD(p));
    vec3 road=vec3(0.17,0.165,0.155)*(0.8+0.4*vn(p*5.));
    alb=mix(road,sand,rw);
    float blade=vn(vec2(p.x*41.,p.y*23.))*0.6+vn(vec2(p.x*97.,p.y*61.))*0.4;   // Halmbüschel
    float gv=gm*smoothstep(0.3,0.7,blade*0.8+0.4*vn(p*3.));
    alb=mix(alb,grass,gv*rw);
    snow=T.w*smoothstep(0.2,0.6,T.w+0.3*(vn(p*6.)-0.5)+0.25*(vn(p*29.)-0.5));
    snow*=1.-0.85*gv*smoothstep(0.35,0.65,blade);   // Halme stechen durch den Schnee
    float fm=T.z;
    vec3 iceA=vec3(0.60,0.69,0.74)*(0.75+0.35*vn(p*4.));
    alb=mix(alb,iceA,smoothstep(0.05,0.3,fm));
    snow*=1.-smoothstep(0.05,0.3,fm)*0.6;
    wet*=1.-snow;
  }
  vec3 sAlb=vec3(0.90,0.93,0.97);
  alb=mix(alb,sAlb,snow);
  float nl=max(dot(n,L),0.);
  vec3 col=alb*(uSunCol*nl*sh/PI+amb(n)*ao);
  // Schnee funkelt: einzelne Kristallfacetten spiegeln die Sonne
  if(snow>0.1 && t<40.){
    vec2 cell=floor(p*90.);
    vec2 hh=h22(cell+floor(P.y*90.)*vec2(7.,3.));
    if(hh.x>0.985){
      vec3 fn=normalize(n+0.5*vec3(hh.y-0.5,0.,fract(hh.y*7.)-0.5));
      float s=pow(max(dot(reflect(-L,fn),V),0.),300.);
      col+=uSunCol*s*sh*snow*8.*(1.-smoothstep(10.,40.,t));
    }
  }
  if(wet>0.){                                    // nasser Sand spiegelt den Himmel
    vec3 R=reflect(-V,n); R.y=abs(R.y)+0.01;
    float F=0.02+0.98*pow(1.-max(dot(n,V),0.),5.);
    col+=wet*F*sky(normalize(R))*0.8;
  }
  return col;
}
void main(){
  vec2 fc=gl_FragCoord.xy+uJit;
  vec2 uv=(2.*fc-uRes)/uRes.y;
  float cp=cos(uPitch), sp=sin(uPitch);
  vec3 f=vec3(0,-sp,cp), u=vec3(0,cp,sp), r=vec3(1,0,0);
  vec3 rd=normalize(f+(uv.x*r+uv.y*u)*uTanV);
  vec3 ro=vec3(0,uCamH,0);
  float seed=fract(h21(gl_FragCoord.xy)+uFrame*0.61803);
  vec3 col;
  // Meer als Kugel (R = 6371 km): die Kimm liegt 10.7 km vor dem Auge, um sqrt(2h/R) gesenkt
  float bS=(uCamH+6371000.)*rd.y, cS=uCamH*(uCamH+2.*6371000.), discS=bS*bS-cS;
  if(rd.y>=0.||discS<0.) col=skyFull(rd,true);
  else {
    float tW=cS/(-bS+sqrt(discS));
    float t=max(0.,(uCamH-6.)/(-rd.y));
    bool hit=false; float hT; int li=-1;
    for(int i=0;i<220;i++){
      vec3 p=ro+rd*t;
      float d=map(p,hT,li);
      if(d<0.0012*t){ hit=true; break; }
      t+=max(d,0.0004*t);
      if(t>tW) break;
    }
    float tHit;
    if(hit && t<tW){ col=shadeLand(ro+rd*t,rd,t,li); tHit=t; }
    else { col=shadeSea(ro+rd*tW,rd,tW); tHit=tW; }
    vec4 sm=smoke(ro,rd,tHit,seed); col=col*sm.a+sm.rgb;
    float T=exp(-tHit/26000.);                    // Luftperspektive
    col=col*T+sky(normalize(vec3(rd.x,0.01,rd.z)))*(1.-T);
  }
  vec3 prev=texture(uPrev,gl_FragCoord.xy/uRes).rgb;
  o=vec4(mix(prev,col,uBlend),1);
}`;

// ---- Bild: Belichtung, natürliche Vignettierung (cos^4), ACES, sRGB, Korn
const FS_OUT = COMMON + `
uniform sampler2D uAcc; uniform vec2 uRes; uniform float uExpo; uniform float uFrame; uniform float uTanV;
out vec4 o;
const mat3 AI=mat3(0.59719,0.07600,0.02840, 0.35458,0.90834,0.13383, 0.04823,0.01566,0.83777);
const mat3 AO=mat3(1.60475,-0.10208,-0.00327, -0.53108,1.10813,-0.07276, -0.07367,-0.00605,1.07602);
vec3 rrt(vec3 v){ vec3 a=v*(v+0.0245786)-0.000090537; vec3 b=v*(0.983729*v+0.4329510)+0.238081; return a/b; }
vec3 srgb(vec3 c){ return mix(12.92*c, 1.055*pow(c,vec3(1./2.4))-0.055, step(0.0031308,c)); }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec3 c=texture(uAcc,uv).rgb*uExpo;
  vec2 q=(2.*gl_FragCoord.xy-uRes)/uRes.y*uTanV;
  float ct=inversesqrt(1.+dot(q,q));
  c*=mix(1.,ct*ct*ct*ct,0.7);
  c=clamp(AO*rrt(AI*c),0.,1.);
  c=srgb(c);
  c+=(h21(gl_FragCoord.xy+vec2(uFrame*13.,uFrame*7.))-0.5)*(1.6/255.);
  o=vec4(c,1);
}`;

// ------------------------------------------------------------ GL-Gerüst
function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const e = gl.getShaderInfoLog(s); log('SHADER ' + e); throw new Error(e); } return s; }
function prog(fs) {
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { log('LINK ' + gl.getProgramInfoLog(p)); throw new Error('link'); }
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}
function tex(w, h) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  return { t, f, w, h };
}
const pSky = prog(FS_SKY), pMain = prog(FS_MAIN), pOut = prog(FS_OUT), pTer = prog(FS_TER);
const vao = gl.createVertexArray();
const SKYW = 256, SKYH = 128, TERW = 2048, TERH = 1170;
const skyT = tex(SKYW, SKYH), terT = tex(TERW, TERH);
let terKey = '';
let W = 0, H = 0, acc = [];
function resize() {
  const qw = qn('w', 0), qh = qn('h', 0);
  if (qw && qh) { W = qw; H = qh; } else { const dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = Math.round(innerWidth * dpr); H = Math.round(innerHeight * dpr); }
  cv.width = W; cv.height = H;
  const s = Math.min(innerWidth / W, innerHeight / H) * (qw ? 1 : 1);
  cv.style.width = Math.round(W * (qw ? s : 1 / Math.min(window.devicePixelRatio || 1, 1.5))) + 'px';
  cv.style.height = Math.round(H * (qw ? s : 1 / Math.min(window.devicePixelRatio || 1, 1.5))) + 'px';
  acc = [tex(W, H), tex(W, H)];
  frame = 0;
}
let frame = 0;
window.addEventListener('resize', () => { if (!Q.has('w')) resize(); });

// ------------------------------------------------------------ abgeleiteter Zustand
const CAM = { h: 9.0, pitch: 13.2 * D2R, vfov: 38 * D2R };
let S = {};
function ableiten() {
  const { sd, ice, I, sunCol } = derive(P);            // EINE Quelle: der Zustand des Kerns
  // Himmel-Tafel
  gl.bindFramebuffer(gl.FRAMEBUFFER, skyT.f); gl.viewport(0, 0, SKYW, SKYH);
  gl.useProgram(pSky.p);
  const el = Math.asin(Math.max(-1, Math.min(1, sd[1])));
  gl.uniform3f(pSky.u.uSunL, Math.cos(el), Math.sin(el), 0);
  gl.uniform1f(pSky.u.uSunI, I); gl.uniform2f(pSky.u.uSize, SKYW, SKYH);
  gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const buf = new Float32Array(SKYW * SKYH * 4);
  gl.readPixels(0, 0, SKYW, SKYH, gl.RGBA, gl.FLOAT, buf);
  // Bestrahlungsstärke des Himmels (horizontal) und Horizont-Strahldichte
  let E = [0, 0, 0], Hr = [0, 0, 0], hn = 0;
  for (let j = 0; j < SKYH; j++) {
    const v = (j + 0.5) / SKYH; if (v <= 0.5) continue;
    const e = Math.pow(2 * v - 1, 2) * Math.PI / 2;
    const v0 = j / SKYH, v1 = (j + 1) / SKYH;
    const e0 = Math.pow(Math.max(0, 2 * v0 - 1), 2) * Math.PI / 2, e1 = Math.pow(2 * v1 - 1, 2) * Math.PI / 2;
    const de = e1 - e0;
    for (let i = 0; i < SKYW; i++) {
      const k = (j * SKYW + i) * 4, dphi = Math.PI / SKYW;
      const w = Math.sin(e) * Math.cos(e) * de * dphi * 2;
      for (let c = 0; c < 3; c++) E[c] += buf[k + c] * w;
      if (e < 0.18) { for (let c = 0; c < 3; c++) Hr[c] += buf[k + c]; hn++; }
    }
  }
  Hr = Hr.map((x) => x / Math.max(hn, 1));
  const ambUp = E.map((x) => x / Math.PI);
  const sunH = sunCol.map((x) => x * Math.max(sd[1], 0));
  const gAlb = 0.1 + 0.45 * smooth(0, 0.1, ice.land) + 0.15 * ice.c;
  // Strand backen: nur wenn sich Schnee oder Eisfuß ändern
  const foot = smooth(0.0, 0.3, ice.c) * smooth(-1, -4, ice.T);
  const key = ice.land.toFixed(3) + '/' + foot.toFixed(3);
  if (key !== terKey) {
    terKey = key;
    gl.bindFramebuffer(gl.FRAMEBUFFER, terT.f); gl.viewport(0, 0, TERW, TERH);
    gl.useProgram(pTer.p);
    gl.uniform1f(pTer.u.uFoot, foot); gl.uniform1f(pTer.u.uSnowLand, ice.land); gl.uniform2f(pTer.u.uSize, TERW, TERH);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const ambGround = [0, 1, 2].map((c) => gAlb * (E[c] + sunH[c]) / Math.PI);
  const Etot = (0.2126 * (E[0] + sunH[0]) + 0.7152 * (E[1] + sunH[1]) + 0.0722 * (E[2] + sunH[2]));
  const expo = 1.05 / (0.9 * Math.max(Etot, 1e-4) / Math.PI) * Math.pow(2, P.ev) * 0.5;
  const U = P.wind;
  S = { sd, ice, sunCol, ambUp, ambHor: Hr, ambGround, expo, wind: [U * 0.24, U * 0.97], alt: el / D2R, Etot };
  frame = 0;
}

// ------------------------------------------------------------ Zeichnen
let t0 = performance.now(), simT = 37.0, lastNow = t0, gpuMs = 0, cpuMs = 0, pendQ = [];
function halton(i, b) { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
function draw(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000); lastNow = now;
  cpuMs = cpuMs * 0.9 + dt * 1000 * 0.1;
  if (running) simT += dt;
  const src = acc[frame % 2], dst = acc[(frame + 1) % 2];
  let q = null;
  if (TQ && pendQ.length < 4) { q = gl.createQuery(); gl.beginQuery(TQ.TIME_ELAPSED_EXT, q); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, W, H);
  gl.useProgram(pMain.p); const u = pMain.u;
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, skyT.t); gl.uniform1i(u.uSky, 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform1i(u.uPrev, 1);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, terT.t); gl.uniform1i(u.uTer, 2);
  gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uTime, simT); gl.uniform1f(u.uFrame, frame);
  const k = frame % 64 + 1; gl.uniform2f(u.uJit, halton(k, 2) - 0.5, halton(k, 3) - 0.5);
  const tanV = Math.tan(CAM.vfov / 2);
  gl.uniform1f(u.uPix, 2 * tanV / H);
  gl.uniform3fv(u.uSunDir, S.sd); gl.uniform3fv(u.uSunCol, S.sunCol);
  gl.uniform3fv(u.uAmbUp, S.ambUp); gl.uniform3fv(u.uAmbHor, S.ambHor); gl.uniform3fv(u.uAmbGround, S.ambGround);
  const blend = running ? (frame === 0 ? 1 : 0.5) : 1 / (frame + 1);
  gl.uniform1f(u.uBlend, blend);
  const I = S.ice;
  gl.uniform1f(u.uH, I.h); gl.uniform1f(u.uC, I.c); gl.uniform1f(u.uFloe, I.floe); gl.uniform1f(u.uFuse, I.fuse);
  gl.uniform1f(u.uSnowIce, I.hs); gl.uniform1f(u.uSnowLand, I.land); gl.uniform1f(u.uDT, I.Tf - I.T);
  gl.uniform1f(u.uSwell, P.swell); gl.uniform1f(u.uFoot, smooth(0.0, 0.3, I.c) * smooth(-1, -4, I.T));
  gl.uniform2fv(u.uWind, S.wind); gl.uniform1f(u.uCamH, CAM.h); gl.uniform1f(u.uPitch, CAM.pitch); gl.uniform1f(u.uTanV, tanV);
  gl.uniform4fv(u.uLogA, BAU.staemme); gl.uniform4fv(u.uLogB, BAU.achsen);
  gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (q) { gl.endQuery(TQ.TIME_ELAPSED_EXT); pendQ.push(q); }
  // Ausgabe
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
  gl.useProgram(pOut.p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, dst.t); gl.uniform1i(pOut.u.uAcc, 0);
  gl.uniform2f(pOut.u.uRes, W, H); gl.uniform1f(pOut.u.uExpo, S.expo); gl.uniform1f(pOut.u.uFrame, frame); gl.uniform1f(pOut.u.uTanV, tanV);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (TQ && pendQ.length) {
    const q0 = pendQ[0];
    if (gl.getQueryParameter(q0, gl.QUERY_RESULT_AVAILABLE) && !gl.getParameter(TQ.GPU_DISJOINT_EXT)) {
      const ms = gl.getQueryParameter(q0, gl.QUERY_RESULT) / 1e6; gpuMs = gpuMs ? gpuMs * 0.85 + ms * 0.15 : ms;
      gl.deleteQuery(q0); pendQ.shift();
    }
  }
  frame++;
  hud();
  if (!running && frame >= NFRAMES) {
    if (SAVE && !saved) { saved = true; cv.toBlob((b) => fetch('/bild?n=' + SAVE, { method: 'POST', body: b }).then(() => log('gespeichert ' + SAVE + ' gpu ' + gpuMs.toFixed(2) + ' ms')), 'image/jpeg', 0.93); }
    return;   // Standbild steht: nichts mehr rechnen
  }
  requestAnimationFrame(draw);
}
let saved = false;
const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
function dateStr(doy) { const d = new Date(Date.UTC(2023, 0, doy)); return d.getUTCDate() + '. ' + MON[d.getUTCMonth()]; }
function hud() {
  const el = document.getElementById('hud');
  if (!showHud) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  const I = S.ice, hh = Math.floor(P.hour), mm = Math.round((P.hour - hh) * 60);
  el.innerHTML = `<b>Eis · ${formName(I)}</b> — Norton Sound bei Unalakleet, ${dateStr(P.doy)} ${hh}:${String(mm).padStart(2, '0')} AKST<br>` +
    `Luft ${I.T.toFixed(1)} °C · Gefrierpunkt ${I.Tf.toFixed(2)} °C · Eis ${(I.h * 100).toFixed(1)} cm · Schnee auf Eis ${(I.hs * 100).toFixed(1)} cm · Bedeckung ${(I.c * 100).toFixed(0)} % · Scholle ${I.floe.toFixed(2)} m · Sonne ${S.alt.toFixed(1)}°<br>` +
    `<span style="opacity:.65">1 Dreieck · 2 Zeichen-Aufrufe · GPU ${gpuMs ? gpuMs.toFixed(2) + ' ms' : 'n/a'} · Bild ${cpuMs.toFixed(1)} ms · ${W}×${H} · Bild ${frame}</span>`;
}

// ------------------------------------------------------------ Regler
const ids = ['doy', 'hour', 'wind', 'swell', 'sal', 'dT', 'ev'];
for (const id of ids) {
  const e = document.getElementById(id); e.value = P[id];
  e.addEventListener('input', () => { P[id] = parseFloat(e.value); ableiten(); if (!running) requestAnimationFrame(draw); });
}
addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') { showHud = !showHud; hud(); }
  if (e.key === 'p' || e.key === 'P') { const p = document.getElementById('pan'); p.style.display = p.style.display === 'block' ? 'none' : 'block'; }
  if (e.key === ' ') { running = !running; frame = 0; requestAnimationFrame(draw); }
});

resize(); ableiten();
log('start ' + W + 'x' + H + ' ' + JSON.stringify({ alt: S.alt.toFixed(2), h: S.ice.h.toFixed(3), c: S.ice.c.toFixed(2), floe: S.ice.floe.toFixed(2), T: S.ice.T.toFixed(1), land: S.ice.land.toFixed(2), Etot: S.Etot.toFixed(3), expo: S.expo.toFixed(2) }));
requestAnimationFrame(draw);
return window;
}
