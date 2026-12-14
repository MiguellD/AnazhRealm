// DIE BÜHNE DES ENTWURFS groesse — GESCHRIEBEN von `werkbank entwurf einbau groesse` aus artifacts/entwurf/groesse/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: koerper-core.js GROESSE (wirt.kern).
// DIE ART IST LEINWAND: die Seite zeichnet mit eigenem WebGL (kein three, keine Szene) — bauer({ kern, suche, p }) → { gruppe, fenster }:
// eine Tafel 2 m hoch mit dem Bild der Seite; Licht und Luft der Welt erreichen sie nicht, sie trägt ihr eigenes Licht im Bild
import * as __THREE from "three/webgpu";
export const KERN = {"entwurf":"groesse","datei":"koerper-core.js","ns":"GROESSE","namen":["P","mulberry","gauss","lin","V3","lookAt","persp","ortho","mul","vn3","buildPerson","build"]};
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
const { P, mulberry, gauss, lin, V3, lookAt, persp, ortho, mul, vn3, buildPerson, build } = __nw(__k);
const __z = wirt.kern; // der Zustand des Kerns (G): gelesen am Kern selbst, nie ein Abbild
const __nichts = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : __nichts), apply: () => __nichts, construct: () => __nichts, set: () => true }); // prettier-ignore
const __el = () => new Proxy({ value: '', textContent: '', innerHTML: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, appendChild() {} }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
// das Dokument der Seite: ihre Leinwand ist echt (Maß des Wirts, nie das Fenster des Spiels), ihre Shader-Texte reisen mit, der Rest ist stumm
const __texte = {};
const __leinwand = (id) => __T.cv[id] || (__T.cv[id] = Object.assign(globalThis.document.createElement('canvas'), { width: __T.b, height: __T.h }));
const document = { body: __el(), hidden: false, title: '', getElementById: (id) => (["c"].includes(id) ? __leinwand(id) : id in __texte ? { textContent: __texte[id] } : __el()), createElement: (t) => (t === 'canvas' ? globalThis.document.createElement('canvas') : __el()), querySelector: __el, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} }; // prettier-ignore
const addEventListener = () => {}, location = { search: wirt.suche || '' }, innerWidth = __T.b, innerHeight = __T.h, devicePixelRatio = 1; // prettier-ignore
const requestAnimationFrame = __T.raf, cancelAnimationFrame = () => {}, fetch = () => Promise.resolve({ ok: false, text: async () => '', json: async () => ({}) }); // prettier-ignore
const window = (() => { const eigen = { document, location, addEventListener, innerWidth, innerHeight, devicePixelRatio, requestAnimationFrame, cancelAnimationFrame, fetch }; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore
const Q=new URLSearchParams(location.search);
Object.assign(P,{pop:Q.get('pop')||'jp', n:+(Q.get('n')||1000), seed:+(Q.get('seed')||7), g:+(Q.get('g')||0), w:+(Q.get('w')||0), h:+(Q.get('h')||0),
  save:Q.get('save'), frames:+(Q.get('frames')||12), t0:+(Q.get('t')||0), still:Q.has('still'), exp:+(Q.get('exp')||1)});
const BAU=build(P,1);
const rng=BAU.rng, N=BAU.N, people=BAU.menschen;
// ---------------------------------------------------------------- GL
const cv=document.getElementById('c');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
const hud=document.getElementById('hud');
function fail(m){hud.style.display='block';hud.textContent=m;document.title='FEHLER';fetch('/log',{method:'POST',body:m}).catch(()=>{});throw new Error(m);}
if(!gl) fail('kein WebGL2');
const CBF=gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
const TQ=gl.getExtension('EXT_disjoint_timer_query_webgl2');

const COMMON=`#version 300 es
precision highp float; precision highp int;
uniform mat4 uVP; uniform mat4 uLVP; uniform vec3 uCam; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uSkyA; uniform vec3 uGndA;
uniform vec3 uFog; uniform float uFogK; uniform float uTime; uniform float uShTex;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
`;
const FCOMMON=`
uniform highp sampler2DShadow uShadow;
float shadowAt(vec3 P,vec3 N){
 vec4 l=uLVP*vec4(P+N*0.03,1.);vec3 p=l.xyz/l.w*.5+.5;
 if(p.x<0.||p.y<0.||p.x>1.||p.y>1.||p.z>1.)return 1.;
 float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uShadow,vec3(p.xy+vec2(i,j)*uShTex*1.2,p.z-0.00012));
 return s/9.;}
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 zen=vec3(.10,.24,.62),hor=vec3(.62,.66,.70);
 vec3 c=mix(hor,zen,pow(h,.5));float s=max(dot(d,uSun),0.);
 c+=vec3(1.,.62,.32)*pow(s,5.)*.55;c=mix(c,vec3(.22,.21,.2),smoothstep(0.,-.12,d.y));return c*1.5;}
vec3 shade(vec3 alb,vec3 N,vec3 P,float rough,float f0,float ao,float sh){
 vec3 V=normalize(uCam-P),L=uSun;float ndl=max(dot(N,L),0.);vec3 H=normalize(L+V);
 float ndh=max(dot(N,H),0.),ndv=max(dot(N,V),1e-3);float a=rough*rough,a2=a*a;float d=ndh*ndh*(a2-1.)+1.;float D=a2/(3.14159*d*d);
 float k=(rough+1.)*(rough+1.)/8.;float Gs=ndl/(ndl*(1.-k)+k)*ndv/(ndv*(1.-k)+k);float F=f0+(1.-f0)*pow(1.-max(dot(H,V),0.),5.);
 vec3 spec=uSunCol*(D*Gs*F/(4.*ndl*ndv+1e-3))*ndl*sh;
 vec3 amb=mix(uGndA,uSkyA,N.y*.5+.5)*ao;
 float Fa=(f0+(1.-f0)*pow(1.-ndv,5.))*(1.-rough*.8);
 return alb*(uSunCol*ndl*sh+amb)+spec+sky(reflect(-V,N))*Fa*ao*.5;}
vec3 fogit(vec3 c,vec3 P){vec3 d=P-uCam;float L=length(d);float f=1.-exp(-L*uFogK);float s=pow(max(dot(d/L,uSun),0.),6.);
 return mix(c,uFog+uSunCol*.05*s,f);}
float aaStep(float d){float w=fwidth(d)*.75;return clamp(.5-d/max(w,1e-5),0.,1.);}
float bars(float x,float per,float duty){float f=fract(x/per);return aaStep((abs(f-.5)-duty*.5)*per);}
float boxM(vec2 p,vec2 a,vec2 b){vec2 c=(a+b)*.5,h=(b-a)*.5;vec2 d=abs(p-c)-h;return aaStep(max(d.x,d.y));}
`;
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const log=gl.getShaderInfoLog(s);const lines=src.split('\n');
    const m=/ERROR: 0:(\d+)/.exec(log);fail(log+'\n'+(m?lines.slice(+m[1]-3,+m[1]+2).join('\n'):''));}return s;}
function prog(vs,fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,COMMON+vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,COMMON+FCOMMON+fs));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))fail(gl.getProgramInfoLog(p));p.u={};
  const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const inf=gl.getActiveUniform(p,i);p.u[inf.name]=gl.getUniformLocation(p,inf.name);}return p;}

// Instanz-Daten (statisch): iBody iGait iEx iTop iBot iSkin ; dynamisch: iPos
const ST=new Float32Array(N*24), DY=new Float32Array(N*4);
people.forEach((p,i)=>{const o=i*24;
  ST.set([p.H,p.fem,p.hf,p.girth, 0,p.skirt,p.sleeve,p.bag, p.hipF,p.hairLen,p.hairBr,p.stoop, p.top[0],p.top[1],p.top[2],p.shoe, p.bot[0],p.bot[1],p.bot[2],p.phone, p.skin[0],p.skin[1],p.skin[2],p.bagShade],o);
  ST[o+4]=p.mode===1?0:Math.min(1.25,Math.max(.55,p.v/1.3));});
const grid=new Map();
function stepCrowd(dt,t){
  for(let i=0;i<N;i++){const p=people[i];
    if(p.mode===0){const dx=p.bx-p.ax,dz=p.bz-p.az,L=Math.hypot(dx,dz);p.s+=p.v*dt/L;if(p.s>1.04){p.s-=1.08;p.lat=(rng()*2-1)*p.hw;}
      const ux=dx/L,uz=dz/L;const bow=p.curv*Math.sin(Math.PI*Math.min(1,Math.max(0,p.s)));const lat=p.lat+bow;
      p.x=p.ax+dx*p.s-uz*lat;p.z=p.az+dz*p.s+ux*lat;p.yaw=Math.atan2(ux,uz)+p.wob*0.5;
      p.phase+=6.2832*p.strideHz*dt;}
    else if(p.mode===2){p.x+=p.dir*p.v*dt;if(p.x>p.x1)p.x=p.x0;if(p.x<p.x0)p.x=p.x1;p.yaw=p.dir>0?1.5708:-1.5708;p.phase+=6.2832*p.strideHz*dt;}
  }
  // Abstand halten (persoenlicher Raum ~0,6 m): Seitversatz weicht aus
  grid.clear();for(let i=0;i<N;i++){const p=people[i];const k=Math.floor(p.x/1.2)+','+Math.floor(p.z/1.2);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(i);}
  for(let i=0;i<N;i++){const p=people[i];const gx=Math.floor(p.x/1.2),gz=Math.floor(p.z/1.2);let fx=0,fz=0;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const c=grid.get((gx+a)+','+(gz+b));if(!c)continue;
      for(const j of c){if(j===i)continue;const q=people[j];const dx=p.x-q.x,dz=p.z-q.z,d2=dx*dx+dz*dz;const md=0.26*(p.H+q.H)*1.25;
        if(d2<md*md&&d2>1e-6){const d=Math.sqrt(d2),f=(md-d)/d;fx+=dx*f;fz+=dz*f;}}}
    if(p.mode===0){const dx=p.bx-p.ax,dz=p.bz-p.az,L=Math.hypot(dx,dz);const nx=-dz/L,nz=dx/L;p.lat+=-(fx*nx+fz*nz)*0.35;p.lat=Math.max(-p.hw*1.2,Math.min(p.hw*1.2,p.lat));p.s+=(fx*dx+fz*dz)/(L*L)*0.15;}
    else {p.x+=fx*0.25;p.z+=fz*0.25;}
  }
  for(let i=0;i<N;i++){const p=people[i];DY[i*4]=p.x;DY[i*4+1]=p.z;DY[i*4+2]=p.yaw;DY[i*4+3]=p.phase;}
}

// ============================================================ STATIC WORLD GEOMETRY
// Gebaeude: pos3 nrm3 uv2 sty2
const BLD=[];
function bBox(x0,x1,z0,z1,y0,y1,st,seed){
  const f=(p,n,uv)=>{for(const k of [0,1,2,0,2,3])BLD.push(...p[k],...n,...uv[k],st,seed);};
  f([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]);
  f([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],[[-x1,y0],[-x0,y0],[-x0,y1],[-x1,y1]]);
  f([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],[[-z1,y0],[-z0,y0],[-z0,y1],[-z1,y1]]);
  f([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],[[z0,y0],[z1,y0],[z1,y1],[z0,y1]]);
  f([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],[[x0,z1],[x1,z1],[x1,z0],[x0,z0]]);}
// Requisiten: pos3 nrm3 col3 mat ao
const PR=[];
function pTri(a,b,c,na,nb,nc,col,m,aoa,aob,aoc){PR.push(...a,...na,...col,m,aoa,...b,...nb,...col,m,aob,...c,...nc,...col,m,aoc);}
function pBox(cx,cy,cz,sx,sy,sz,col,m,ao){ao=ao||1;const x0=cx-sx/2,x1=cx+sx/2,y0=cy-sy/2,y1=cy+sy/2,z0=cz-sz/2,z1=cz+sz/2;
  const q=(a,b,c,d,n)=>{pTri(a,b,c,n,n,n,col,m,ao,ao,ao);pTri(a,c,d,n,n,n,col,m,ao,ao,ao);};
  q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]);q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]);
  q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]);q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]);
  q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]);q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]);}
function pCyl(a,b,r0,r1,col,m,seg){seg=seg||8;const ax=V3.norm(V3.sub(b,a));let t=Math.abs(ax[1])<.9?[0,1,0]:[1,0,0];const u=V3.norm(V3.cross(ax,t)),w=V3.cross(ax,u);
  for(let s=0;s<seg;s++){const a0=s/seg*6.2832,a1=(s+1)/seg*6.2832;const n0=V3.add(V3.sc(u,Math.cos(a0)),V3.sc(w,Math.sin(a0))),n1=V3.add(V3.sc(u,Math.cos(a1)),V3.sc(w,Math.sin(a1)));
    const p0=V3.add(a,V3.sc(n0,r0)),p1=V3.add(a,V3.sc(n1,r0)),q0=V3.add(b,V3.sc(n0,r1)),q1=V3.add(b,V3.sc(n1,r1));
    pTri(p0,p1,q1,n0,n1,n1,col,m,1,1,1);pTri(p0,q1,q0,n0,n1,n0,col,m,1,1,1);}}
let ICO=null;
function icosphere(){if(ICO)return ICO;const t=(1+Math.sqrt(5))/2;let v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(V3.norm);
  let f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  for(let s=0;s<3;s++){const cache={},nf=[];const mid=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(cache[k]!==undefined)return cache[k];v.push(V3.norm(V3.sc(V3.add(v[a],v[b]),.5)));return cache[k]=v.length-1;};
    for(const [a,b,c] of f){const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);nf.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca]);}f=nf;}
  return ICO={v,f};}
function blob(c,R,col,tc,TR,seed){const {v,f}=icosphere();
  const P=v.map(d=>{const n=vn3(d[0]*2.2+seed,d[1]*2.2,d[2]*2.2)*0.55+vn3(d[0]*5+seed,d[1]*5,d[2]*5)*0.25;const rr=R*(0.72+n*0.6);return [c[0]+d[0]*rr,c[1]+d[1]*rr*0.82,c[2]+d[2]*rr];});
  const ao=P.map(p=>{const d=V3.sub(p,tc);const l=Math.hypot(d[0],(d[1])*1.2,d[2])/TR;return Math.max(0.25,Math.min(1,0.25+0.85*l))*(0.75+0.25*Math.min(1,(p[1]-tc[1]+TR)/(2*TR)));});
  for(const [a,b,cc] of f){pTri(P[a],P[b],P[cc],v[a],v[b],v[cc],col,1,ao[a],ao[b],ao[cc]);}}
function tree(x,z,R,th,seed){const r=mulberry(seed);pCyl([x,0,z],[x+0.2,th+R*0.5,z-0.1],R*0.075,R*0.04,lin('#3a3129'),0,9);
  for(let k=0;k<4;k++){const a=r()*6.28;pCyl([x,th*0.8,z],[x+Math.cos(a)*R*.55,th+R*0.55,z+Math.sin(a)*R*.55],R*0.035,R*0.015,lin('#3a3129'),0,6);}
  const tc=[x,th+R*0.9,z];const nb=14+Math.floor(R*2.5);
  for(let k=0;k<nb;k++){let g;do{g=[gauss(r)*.5,gauss(r)*.42,gauss(r)*.5];}while(Math.hypot(...g)>1.05);const c=[tc[0]+g[0]*R,tc[1]+g[1]*R*0.95,tc[2]+g[2]*R];
    const shade=0.75+0.5*r();const col=lin(['#2d3d1a','#34461d','#3b4a22','#2a3818'][k%4]).map(v=>v*shade);blob(c,R*(0.26+0.16*r()),col,tc,R,seed*7+k);}}
function car(x,z,alongX,col,taxi){const L=4.6,W=1.72;
  const B=(u,y,v,su,sy,sv,c,m)=>pBox(x+(alongX?u:v),y,z+(alongX?v:u),alongX?su:sv,sy,alongX?sv:su,c,m);
  B(0,.55,0,L,.42,W,col,4);B(0,.86,0,L-.12,.2,W-.06,col,4);B(-.15,.97,0,L-.5,.05,W-.1,col,4);
  B(-.25,1.22,0,2.3,.46,W-.22,[.02,.022,.026],2);B(-.25,1.47,0,2.0,.05,W-.3,col,4);
  B(L/2-.02,.6,0,.06,.16,W-.1,[.025,.025,.025],0);B(-L/2+.02,.6,0,.06,.16,W-.1,[.025,.025,.025],0);
  B(L/2-.03,.82,W/2-.22,.04,.08,.28,[.9,.9,.85],3);B(L/2-.03,.82,-W/2+.22,.04,.08,.28,[.9,.9,.85],3);
  for(const a of [-1,1])for(const b of [-1,1]){const cx=a*1.38,cv=b*(W/2-.06);const p0=alongX?[x+cx,.32,z+cv-.1]:[x+cv-.1,.32,z+cx],p1=alongX?[x+cx,.32,z+cv+.1]:[x+cv+.1,.32,z+cx];pCyl(p0,p1,.32,.32,[.012,.012,.012],0,12);}
  if(taxi)B(-.25,1.58,0,.25,.16,.42,[.95,.8,.35],3);}
function signal(x,z,ax,az){const gy=[.35,.35,.36];pCyl([x,0,z],[x,5.4,z],.09,.08,gy,5,8);pCyl([x,5.2,z],[x+ax*3.2,5.25,z+az*3.2],.06,.05,gy,5,6);
  pBox(x+ax*3,5.0,z+az*3,az?1.25:.32,.38,ax?1.25:.32,[.04,.04,.045],5);pBox(x+ax*3+(az?0:0),5.0,z+az*3+(ax?0:0),az?.25:.34,.26,ax?.25:.34,[.1,.9,.35],3);
  pBox(x-ax*.25,2.75,z-az*.25,.34,.75,.34,[.035,.035,.04],5);pBox(x-ax*.25,2.95,z-az*.25,.36,.25,.36,[.12,.6,.4],3);}

let NEARB=0;
function buildWorld(){
  // Gebaeude-Kulisse
  bBox(-50,-15,-72,-34,0,27,0,1);bBox(-45,-20,-68,-40,27,33,0,2);           // weisses Raster-Haus (Kaufhaus)
  bBox(13,62,-68,-32,0,30,1,3);bBox(16,40,-60,-40,30,34,2,4);                 // Glas-Bahnhof
  bBox(-84,-52,-62,-28,0,31,2,5);bBox(-80,-58,-27.9,-27.5,14,28,3,6);         // Stein-Haus + Leuchtwand
  bBox(-52,-50.5,-34,-33.6,12,24,3,16);
  bBox(-90,-26,18,70,0,24,2,7);bBox(-60,-30,20,50,24,31,0,8);                 // SW-Block
  bBox(25,80,16,70,0,22,0,9);bBox(66,110,-30,-14,0,36,1,10);                  // SE / O
  NEARB=BLD.length/10;                                                         // nur diese werfen Schatten in die Schattenkarte
  const rb=mulberry(99);
  for(let k=0;k<46;k++){const a=rb()*6.2832,d=95+rb()*160;const x=Math.cos(a)*d,z=Math.sin(a)*d-30;
    if(Math.abs(x+1)<16&&z<-60)continue; if(Math.abs(z+4)<14&&Math.abs(x)>60)continue; if(z>40)continue;
    const w=14+rb()*26,dd=14+rb()*26,h=18+Math.pow(rb(),2)*95;bBox(x-w/2,x+w/2,z-dd/2,z+dd/2,0,h,Math.floor(rb()*3),20+k);}
  bBox(-12,-2,-160,-140,0,70,1,80);bBox(-2,12,-170,-150,0,110,1,81);
  // Baeume, Signale, Laternen, Fahrzeuge, Dachtechnik
  tree(-22,-25,5.6,3.2,11);tree(-31,-21,4.2,2.8,12);tree(-41,-28,5,3,13);tree(21,-24.5,5.8,3.3,14);tree(31,-26,4.4,2.9,15);
  tree(-19,12.5,3.6,2.6,16);tree(19,11.8,3.0,2.4,17);tree(46,-22,5,3,18);
  signal(-12.6,-16.6,0,1);signal(10.6,-16.6,-1,0);signal(-12.6,8.6,1,0);signal(10.6,8.6,0,-1);
  for(const [x,z] of [[14.5,14.5],[-16,-23],[16,-23]]){const c=[.045,.055,.05];pCyl([x,0,z],[x,.5,z],.2,.16,c,5,12);pCyl([x,.5,z],[x,5.9,z],.1,.075,c,5,12);
    pCyl([x,5.75,z],[x,6.05,z],.17,.17,[1.,.92,.78],3,12);pCyl([x,6.05,z],[x,6.55,z],.38,.12,c,5,14);pCyl([x,6.55,z],[x,6.85,z],.12,.02,c,5,8);}
  for(const [x,z] of [[-12.9,-21.5],[10.9,13.6],[-13,12.8]]){pCyl([x,0,z],[x,2.6,z],.04,.04,[.4,.4,.42],5,6);pCyl([x,2.4,z+0.02],[x,2.4,z+0.06],.33,.33,[.1,.25,.6],4,14);}
  car(23,-1.6,true,lin('#e8e8e4'),0);car(29.5,-1.6,true,lin('#101214'),1);car(36,-1.6,true,lin('#9ca0a4'),0);car(24,-7,true,lin('#1c3b2d'),1);
  car(-25,-6.5,true,lin('#d5d8da'),0);car(-31.5,-6.5,true,lin('#111111'),1);car(2,-28,false,lin('#efefea'),0);car(-5,22,false,lin('#2b2d30'),0);
  pBox(3.2,1.9,-44,2.5,3.1,11,lin('#e7e5df'),4);pBox(3.2,2.2,-44,2.56,0.9,10.2,[.02,.02,.025],2);pBox(3.2,2.0,-38.47,2.3,1.6,.1,[.02,.02,.025],2);           // Bus
  pBox(28,4.6,-29,30,0.35,6,lin('#4a4d50'),5);for(let k=0;k<6;k++)pCyl([16+k*5,0,-26.3],[16+k*5,4.5,-26.3],.15,.15,[.3,.3,.32],5,8); // Vordach
  const rr=mulberry(5);for(let k=0;k<14;k++)pBox(-46+rr()*24,27.6+rr()*.6,-66+rr()*22,1.5+rr()*3,1.2+rr()*1.5,1.5+rr()*3,[.34,.34,.33],0);
  for(let k=0;k<10;k++)pBox(18+rr()*38,30.6+rr()*.6,-64+rr()*26,1.5+rr()*3,1.2+rr()*1.5,1.5+rr()*3,[.34,.34,.33],0);
  // Gelaender + Poller am Kreuzungsrand
  for(let x=-24;x<-13;x+=1.6)pCyl([x,0,-16.35],[x,0.8,-16.35],.05,.05,[.5,.5,.52],5,6);
  for(let x=10.8;x<24;x+=1.6)pCyl([x,0,8.35],[x,0.8,8.35],.05,.05,[.5,.5,.52],5,6);
}
buildWorld();

// ============================================================ SHADERS
const VS_PERSON=`
layout(location=0) in vec4 aLocal; layout(location=1) in vec3 aNormal; layout(location=2) in float aPart;
layout(location=3) in vec4 iPos; layout(location=4) in vec4 iBody; layout(location=5) in vec4 iGait; layout(location=6) in vec4 iEx;
layout(location=7) in vec4 iTop; layout(location=8) in vec4 iBot; layout(location=9) in vec4 iSkin;
uniform mat4 uM;
out vec3 vW; out vec3 vN; out vec3 vCol; out float vRough; out float vAO; out vec3 vHead; flat out float vPart; flat out float vHairB;
vec3 rA(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x,v.y*c+v.z*s,-v.y*s+v.z*c);}
vec3 rB(vec3 v,float b){float c=cos(b),s=sin(b);return vec3(v.x*c-v.y*s,v.x*s+v.y*c,v.z);}
vec3 ld(float a,float b){return rB(rA(vec3(0,-1,0),a),b);}
void main(){
 float H=iBody.x,fem=iBody.y,hf=iBody.z,gi=iBody.w;
 float amp=iGait.x,skirt=iGait.y,sleeve=iGait.z,bag=iGait.w;
 float hipF=iEx.x,hairLen=iEx.y,hairBr=iEx.z,stoop=iEx.w;
 float ph=iPos.w;int part=int(aPart+.5);
 float headH=hf*H;float child=clamp((hf-.135)/.05,0.,1.);
 // --- Drillis-Contini: jedes Segment ist ein Bruchteil von H
 float hipY0=hipF*H,ankH=.039*H,legL=hipY0-ankH,thL=legL*.52,shL=legL*.48;
 float neckL=.052*H*(1.-.45*child);
 float shY0=H-headH-neckL;
 float shW=(.259-.03*fem)*H*mix(1.,.86,child)*mix(1.,gi,.5);
 float hipW=(.191+.014*fem)*H*gi;
 // --- Gang: Huefte, Knie (Schwungphase), Becken folgt dem Standbein (daraus der Auf-Ab-Gang)
 float sL=sin(ph),sR=-sL;
 float hL=amp*(.30*sL+.05),hR=amp*(.30*sR+.05);
 float kL=.05+amp*.95*pow(max(cos(ph+.35),0.),2.),kR=.05+amp*.95*pow(max(-cos(ph+.35),0.),2.);
 float aL=hL-kL,aR=hR-kR;
 float yL=thL*cos(hL)+shL*cos(aL),yR=thL*cos(hR)+shL*cos(aR);
 float hipY=max(yL,yR)+ankH;
 float lean=.05*amp+stoop;
 vec3 hipC=vec3(0,hipY,0);
 #define UP(v) (hipC+rA((v),-lean))
 vec3 Sc=UP(vec3(0,shY0-hipY0,0));
 vec3 O=vec3(0);float a=0.,b=0.;vec3 dm=vec3(0);float ell=0.;vec3 col;float rough=.85;
 vec3 skin=iSkin.rgb,top=iTop.rgb,bot=iBot.rgb,shoe=vec3(iTop.w);
 vec3 hair=mix(vec3(.010,.009,.008),vec3(.085,.048,.024),min(hairBr,1.));hair=mix(hair,vec3(.20,.195,.19),step(1.5,hairBr));
 float ly=aLocal.y;float phone=iBot.w;
 float headA=-(.6*lean+phone*.5);
 vec3 Hc=UP(vec3(0,shY0-hipY0+neckL+headH*.47,.012*H));
 vHairB=mix(-.08,-.95,hairLen);
 if(part==0){O=UP(vec3(0,.035*H,0));a=-lean;dm=vec3(hipW*.5,.075*H,.07*H*gi);ell=1.;col=bot;}
 else if(part==1){O=Sc+rA(vec3(0,.012*H,0),-lean);a=-lean;dm=vec3(shW*.44,shY0-hipY0-.03*H,.064*H*gi*(1.+.08*fem));col=top;}
 else if(part==2){O=UP(vec3(0,shY0-hipY0+neckL+.012*H,.004*H));a=-lean;dm=vec3(.026*H,neckL+.03*H,.029*H);col=skin;}
 else if(part==3){O=Hc;a=headA;dm=vec3(.36*headH,.5*headH,.43*headH);ell=1.;col=skin;rough=.5;}
 else if(part==4){vec3 off=vec3(0,.06*headH-hairLen*.22*headH,-.06*headH);O=Hc+rA(off,headA);a=headA;dm=vec3(.395*headH,(.53+hairLen*.25)*headH,.475*headH);ell=1.;col=hair;rough=.42;}
 else if(part>=5&&part<=10){float s=part<8?-1.:1.;float hh=part<8?hL:hR,aa=part<8?aL:aR;vec3 hip=vec3(s*.052*H,hipY,0);
   vec3 knee=hip+thL*ld(hh,s*.02);vec3 ank=knee+shL*ld(aa,s*.01);
   if(part==5||part==8){O=hip;a=hh;b=s*.02;dm=vec3(.055*H*gi,thL,.057*H*gi);col=bot;}
   else if(part==6||part==9){O=knee;a=aa;b=s*.01;dm=vec3(.037*H*gi,shL,.04*H*gi);col=skirt>.5?skin*.8:bot;}
   else {O=ank+vec3(0,-.015*H,-.03*H);a=1.5708+.9*min(aa+.1,0.);dm=vec3(.03*H,.105*H,.024*H);col=shoe;rough=.45;}}
 else if(part>=11&&part<=14){float s=part<13?-1.:1.;float sw=(part<13?sR:sL)*.30*amp;float ph2=part>=13?phone:0.;
   vec3 Sj=UP(vec3(s*(shW*.5-.026*H),shY0-hipY0-.026*H,0.));
   float ua=sw+ph2*.3,ub=s*(.08+.04*gi);float fa=ua+.2+.15*amp+ph2*1.2;
   if(part==11||part==13){O=Sj;a=ua;b=ub;dm=vec3(.031*H*gi,.186*H,.033*H*gi);col=(sleeve>.5||ly>-.42)?top:skin;}
   else {O=Sj+.186*H*ld(ua,ub);a=fa;b=ub*.5;dm=vec3(.025*H*gi,.205*H,.026*H*gi);col=ly<-.72?skin:(sleeve>.5?top:skin);}}
 else if(part==15){O=UP(vec3(0,.06*H,0));a=-lean;float on=step(.5,skirt);dm=vec3(hipW*.56,.235*H,.078*H*gi*1.15)*on;col=bot;rough=.8;}
 else {if(bag>1.5){O=Sc+rA(vec3(0,-.03*H,-(.064*H*gi+.045*H)),-lean);a=-lean;dm=vec3(.12*H,.24*H,.05*H);}
       else if(bag>.5){O=vec3(hipW*.5+.03*H,hipY+.09*H,.01*H);dm=vec3(.028*H,.15*H,.1*H);}
       col=vec3(iSkin.w);rough=.5;}
 vec3 q=vec3(aLocal.x*dm.x,aLocal.y*dm.y+aLocal.w*dm.x,aLocal.z*dm.z);
 vHead=part==4?(vec3(0,.06*headH-hairLen*.22*headH,-.06*headH)+q)/headH:vec3(0);
 vec3 ns=vec3(dm.x,ell>.5?dm.y:dm.x,dm.z);vec3 n=normalize(aNormal/max(ns,vec3(1e-4)));
 vec3 p=O+rB(rA(q,a),b);n=rB(rA(n,a),b);
 float c=cos(iPos.z),sn=sin(iPos.z);
 vec3 w=vec3(p.x*c+p.z*sn,p.y,-p.x*sn+p.z*c)+vec3(iPos.x,0,iPos.y);
 vN=vec3(n.x*c+n.z*sn,n.y,-n.x*sn+n.z*c);vW=w;vCol=col;vRough=rough;vPart=float(part);
 vAO=mix(.42,1.,smoothstep(0.,1.1,p.y))*(part==1||part==0?.95:1.);
 gl_Position=uVP*vec4(w,1);}`;
const FS_PERSON=`
in vec3 vW;in vec3 vN;in vec3 vCol;in float vRough;in float vAO;in vec3 vHead;flat in float vPart;flat in float vHairB;out vec4 o;
uniform float uDepthOnly;
void main(){
 if(vPart>3.5&&vPart<4.5){if((vHead.z>.08&&vHead.y<.30)||vHead.y<vHairB)discard;}
 if(uDepthOnly>.5){o=vec4(1);return;}
 vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);if(dot(N,V)<0.)N=-N;
 float nz=vn3(vW*38.);vec3 alb=vCol*(.88+.24*nz);
 float sh=shadowAt(vW,N);
 vec3 c=shade(alb,N,vW,vRough,.04,vAO,sh);
 c+=alb*uSkyA*.35*pow(1.-max(dot(N,V),0.),3.)*vAO;
 if(vPart>2.5&&vPart<3.5)c+=vCol*uSunCol*.12*pow(max(dot(-N,uSun)+.4,0.),2.)*sh; // Haut: Streulicht
 o=vec4(fogit(c,vW),1);}`;
const VS_GROUND=`layout(location=0) in vec2 aP;out vec3 vW;void main(){vW=vec3(aP.x,0,aP.y);gl_Position=uVP*vec4(vW,1);}`;
const FS_GROUND=`in vec3 vW;out vec4 o;uniform float uDbg;
void main(){
 vec2 p=vW.xz;
 bool onR1=p.y>-16.&&p.y<8.;bool onR2=p.x>-12.&&p.x<10.&&p.y<40.;bool road=onR1||onR2;
 // --- Asphalt: Gestein in Bitumen
 float big=fbm(p*.07),mid=fbm(p*.6+3.),fine=vn(p*55.);
 vec3 asph=vec3(.078,.078,.083)*(.78+.45*big)*(.86+.28*mid);
 asph+=vec3(.06)*smoothstep(.82,.98,fine);
 float rep=step(.73,vn(floor(p/vec2(3.,2.2))*.37+7.));asph*=mix(1.,.8,rep*step(.6,vn(p*.15)));
 float track=exp(-pow(fract((p.x+1.)/5.5)-.5,2.)*60.);asph*=1.-.07*track*float(onR2&&!onR1);
 float crack=smoothstep(.02,0.,abs(fbm(p*.9+11.)-.5))*.4;asph*=1.-crack*step(.55,vn(p*.3));
 // --- Markierung (Zebra: Balken parallel zur Fahrbahn, 45 cm / 45 cm)
 float pm=0.;
 pm+=bars(p.x,.9,.5)*boxM(p,vec2(-12.,-21.),vec2(10.,-16.3));
 pm+=bars(p.x,.9,.5)*boxM(p,vec2(-12.,8.3),vec2(10.,13.));
 pm+=bars(p.y,.9,.5)*boxM(p,vec2(-17.,-16.),vec2(-12.3,8.));
 pm+=bars(p.y,.9,.5)*boxM(p,vec2(10.3,-16.),vec2(15.,8.));
 for(int k=0;k<2;k++){vec2 c=vec2(-1.,-4.);vec2 d=normalize(k==0?vec2(22.,24.):vec2(-22.,24.));vec2 n=vec2(-d.y,d.x);
   float al=dot(p-c,d),ac=dot(p-c,n);pm+=bars(al,.9,.5)*aaStep(abs(ac)-2.4)*aaStep(abs(al)-13.);}
 pm+=boxM(p,vec2(-12.,-22.9),vec2(-1.,-22.45))+boxM(p,vec2(-1.,14.4),vec2(10.,14.85))+boxM(p,vec2(-18.9,-16.),vec2(-18.45,-4.))+boxM(p,vec2(16.4,-4.),vec2(16.85,8.));
 float ln=0.;
 if(onR2&&!onR1&&(p.y<-23.||p.y>15.)){ln+=boxM(vec2(p.x,0),vec2(-1.08,-1.),vec2(-.92,1.));ln+=bars(p.y,10.,.5)*(boxM(vec2(p.x,0),vec2(-6.6,-1.),vec2(-6.4,1.))+boxM(vec2(p.x,0),vec2(4.4,-1.),vec2(4.6,1.)));}
 if(onR1&&!onR2&&(p.x<-19.||p.x>17.)){ln+=boxM(vec2(0,p.y),vec2(-1.,-4.08),vec2(1.,-3.92));ln+=bars(p.x,10.,.5)*(boxM(vec2(0,p.y),vec2(-1.,-10.1),vec2(1.,-9.9))+boxM(vec2(0,p.y),vec2(-1.,1.9),vec2(1.,2.1)));}
 // Abnutzung: Fuesse und Reifen schleifen die Farbe ab
 float wear=smoothstep(.28,.62,fbm(p*2.3+5.)+.25*vn(p*14.));
 pm=clamp(pm,0.,1.)*mix(.35,1.,wear);ln=clamp(ln,0.,1.)*mix(.5,1.,wear);
 vec3 paint=vec3(.66,.66,.64)*(.85+.15*vn(p*9.));
 vec3 alb=mix(asph,paint,pm);alb=mix(alb,vec3(.6,.42,.06),ln*step(abs(p.x+1.),.2)*float(onR2&&!onR1));alb=mix(alb,paint,ln*(1.-step(abs(p.x+1.),.2)*float(onR2&&!onR1)));
 float rough=mix(.86,.55,max(pm,ln));float hgt=fine*.0035+mid*.01;
 // --- Gehweg: Klinker im Laeuferverband, Bordstein, gelbe Leitplatten
 if(!road){
   vec2 b=p/vec2(.2,.1);b.x+=.5*mod(floor(b.y),2.);vec2 id=floor(b),f=fract(b);
   float r=h21(id);vec3 bc=mix(lin3(.36,.27,.24),lin3(.52,.47,.43),r);bc=mix(bc,lin3(.30,.18,.15),step(.82,h21(id+3.)));
   float j=aaStep(.05-min(min(f.x,1.-f.x)*.2,min(f.y,1.-f.y)*.1)*1.);
   bc*=(.8+.35*vn(p*1.3))*(1.-.5*j);bc*=.85+.15*fine;
   alb=bc;rough=.8;hgt=j*-.004;
   float dc=min(min(abs(p.y+16.),abs(p.y-8.)),min(abs(p.x+12.),abs(p.x-10.)));
   float curb=aaStep(dc-.2);alb=mix(alb,vec3(.33,.33,.32)*(.8+.4*vn(p*4.)),curb);
   float tac=0.;
   tac+=boxM(p,vec2(-13.,-21.),vec2(-12.6,-16.3))+boxM(p,vec2(10.6,-21.),vec2(11.,-16.3))+boxM(p,vec2(-13.,8.3),vec2(-12.6,13.))+boxM(p,vec2(10.6,8.3),vec2(11.,13.));
   tac+=boxM(p,vec2(-17.,-16.8),vec2(-12.3,-16.4))+boxM(p,vec2(-17.,8.4),vec2(-12.3,8.8))+boxM(p,vec2(10.3,-16.8),vec2(15.,-16.4))+boxM(p,vec2(10.3,8.4),vec2(15.,8.8));
   tac=clamp(tac,0.,1.);vec2 dd=fract(p/.075)-.5;float dot_=smoothstep(.3,.22,length(dd));
   alb=mix(alb,vec3(.62,.42,.03)*(.85+.15*dot_),tac);hgt+=tac*dot_*.004;
 }
 // Gullydeckel
 for(int k=0;k<3;k++){vec2 c=k==0?vec2(-6.,4.):k==1?vec2(5.,-12.):vec2(-15.,-9.);float d=length(p-c);
   float m=aaStep(d-.32);float g=step(.5,fract(dot(p-c,vec2(.7,.7))*12.));alb=mix(alb,vec3(.05,.045,.04)*(1.+.5*g),m);rough=mix(rough,.5,m);}
 // Normale aus der Mikrohoehe
 vec3 Pw=vW+vec3(0,hgt,0);vec3 N=normalize(cross(dFdy(Pw),dFdx(Pw)));if(N.y<0.)N=-N;N=normalize(mix(vec3(0,1,0),N,.6));
 float sh=shadowAt(vW,vec3(0,1,0));
 vec3 c=shade(alb,N,vW,rough,.04,1.,sh);
 o=vec4(fogit(c,vW),1);
 if(uDbg>.5){vec4 l=uLVP*vec4(vW,1.);vec3 q=l.xyz/l.w*.5+.5;o=vec4(sh*4.,fract(q.z*20.),q.x,1);}}`.replace(/lin3\(([\d.]+),([\d.]+),([\d.]+)\)/g,(m,a,b,c)=>'vec3('+[a,b,c].map(x=>{x=+x;return (x<=0.04045?x/12.92:Math.pow((x+0.055)/1.055,2.4)).toFixed(4);}).join(',')+')');
const VS_BLD=`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aUV;layout(location=3) in vec2 aSt;
out vec3 vW;out vec3 vN;out vec2 vUV;flat out vec2 vSt;void main(){vW=aP;vN=aN;vUV=aUV;vSt=aSt;gl_Position=uVP*vec4(aP,1);}`;
const FS_BLD=`in vec3 vW;in vec3 vN;in vec2 vUV;flat in vec2 vSt;out vec4 o;uniform float uDepthOnly;
vec3 glassC(vec3 N,vec3 V,vec3 inter,float tint){vec3 r=reflect(-V,N);vec3 env=sky(r);float az=atan(r.x,r.z);
 float sky_=smoothstep(.02,.16,r.y-.12*vn(vec2(az*9.,1.))-.06*step(.6,vn(vec2(az*30.,2.))));
 env=mix(vec3(.13,.135,.14)*(.6+.8*vn(vec2(az*40.,r.y*30.))),env,sky_);
 float F=.04+.96*pow(1.-max(dot(N,V),0.),5.);F=mix(F,.3+.7*F,tint);return mix(inter,env,F);}
void main(){
 if(uDepthOnly>.5){o=vec4(1);return;}
 vec3 N=normalize(vN),V=normalize(uCam-vW);int st=int(vSt.x+.5);float sd=vSt.y;vec2 uv=vUV;
 vec3 alb=vec3(.5);float rough=.85,f0=.04,isG=0.;vec3 add=vec3(0),gc=vec3(0);
 float sh=shadowAt(vW,N);
 if(N.y>.5){alb=vec3(.27,.26,.25)*(.75+.4*vn(uv*.7+sd));}
 else if(st==3){vec2 b=uv*vec2(.07,.1)+sd;float n1=vn(b*1.3),n2=vn(b*2.7+4.),n3=vn(b*6.+9.);
   vec3 e=mix(vec3(.95,.45,.12),vec3(.08,.35,.95),smoothstep(.3,.7,n1));e=mix(e,vec3(.95,.92,.88),smoothstep(.55,.8,n2));e=mix(e,vec3(.9,.1,.35),smoothstep(.7,.85,n3));
   float px=step(.25,fract(uv.x*40.))*step(.25,fract(uv.y*40.));add=e*(2.+.4*px);alb=vec3(.01);}
 else if(uv.y<4.4){
   if(uv.y>3.5){alb=vec3(.05);float id=floor(uv.x/6.4);float hs=h21(vec2(id,sd));
     vec3 sc=hs<.3?vec3(.95,.2,.12):hs<.65?vec3(.95,.85,.6):vec3(.15,.45,.95);float fx=fract(uv.x/6.4);
     float inS=step(.12,fx)*step(fx,.78)*step(3.62,uv.y)*step(uv.y,4.28);add=sc*1.4*inS*step(.3,hs);}
   else if(bars(uv.x,3.2,.06)>.5||uv.y<.3){alb=vec3(.09);rough=.4;}
   else{isG=1.;float hs=h21(vec2(floor(uv.x/3.2),sd+1.));vec3 inter=vec3(1.,.78,.55)*(.08+.3*hs)*(.4+.6*vn(uv*vec2(3.,2.)+sd))+vec3(.02);
     gc=glassC(N,V,inter,.35);}}
 else if(st==0){vec2 cell=vec2(1.2,1.2);vec2 g=uv/cell,f=fract(g),id=floor(g);vec2 e=min(f,1.-f)*cell;float inW=step(.11,e.x)*step(.11,e.y);
   float fl=floor(uv.y/3.6);float slab=step(fract(uv.y/3.6),.09)+step(mod(id.x+floor(sd*3.),7.),.5);
   if(inW<.5||slab>.5){alb=vec3(.68,.68,.66)*(.9+.12*vn(uv*3.)+.06*vn(uv*.3+sd));alb*=1.-.18*fbm(vec2(uv.x*2.5,uv.y*.15))*smoothstep(.6,0.,f.y);rough=.7;
     alb*=mix(.82,1.,smoothstep(.0,.06,min(e.x,e.y)));}
   else{isG=1.;float r=h21(id+sd),r2=h21(id.yx+sd*3.);
     vec3 inter=vec3(.06,.065,.07)*(.85+.3*r2);
     if(r<.05)inter=vec3(1.,.85,.65)*.45;else if(r<.3)inter=mix(inter,vec3(.5,.5,.48)*.5,step(1.-fract(r*7.)*.6,f.y));
     gc=glassC(N,V,inter,.45);
     gc*=mix(.55,1.,smoothstep(0.,.07,min(e.x,e.y)-.11));}}
 else if(st==1){float fl=4.;float fy=fract(uv.y/fl)*fl;float mu=bars(uv.x,1.5,.06);
   if(fy<.85){alb=vec3(.07,.08,.09);rough=.3;f0=.08;}
   else if(mu>.5){alb=vec3(.2,.21,.22);rough=.35;f0=.5;}
   else{isG=1.;float r=h21(vec2(floor(uv.x/1.5),floor(uv.y/fl))+sd);vec3 inter=vec3(.02,.025,.03)+vec3(.9,.95,1.)*.4*step(.5,r)*smoothstep(fl-.45,fl-.2,fy);
     gc=glassC(N,V,inter,.55)*vec3(.82,.93,1.);}}
 else{vec2 cell=vec2(3.,3.6);vec2 f=fract(uv/cell),id=floor(uv/cell);float inW=step(.3,f.x)*step(f.x,.7)*step(.25,f.y)*step(f.y,.75);
   if(inW<.5){alb=vec3(.15,.14,.13)*(.8+.4*vn(uv*1.5+sd));rough=.55;}
   else{isG=1.;float r=h21(id+sd);gc=glassC(N,V,r<.15?vec3(1.,.8,.55)*.5:vec3(.06,.065,.07)*(.6+.8*h21(id*1.7+sd)),.4);gc*=mix(.6,1.,smoothstep(.3,.34,f.x)*smoothstep(.75,.7,f.y));}}
 vec3 c;
 if(isG>.5){c=gc;vec3 Hh=normalize(uSun+V);c+=uSunCol*pow(max(dot(N,Hh),0.),500.)*5.*sh;c*=mix(.85,1.,sh);}
 else c=shade(alb,N,vW,rough,f0,1.,sh);
 c+=add;c*=mix(.55,1.,smoothstep(0.,2.,vW.y));
 o=vec4(fogit(c,vW),1);}`;
const VS_PROP=`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec2 aM;
out vec3 vW;out vec3 vN;out vec3 vC;out vec2 vM;void main(){vW=aP;vN=aN;vC=aC;vM=aM;gl_Position=uVP*vec4(aP,1);}`;
const FS_PROP=`in vec3 vW;in vec3 vN;in vec3 vC;in vec2 vM;out vec4 o;uniform float uDepthOnly;
void main(){
 int m=int(vM.x+.5);
 if(m==1){float hole=vn3(vW*4.3)+.5*vn3(vW*11.);if(hole<.42)discard;}
 if(uDepthOnly>.5){o=vec4(1);return;}
 vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);float ao=vM.y;vec3 alb=vC;float rough=.6,f0=.04;vec3 add=vec3(0);
 if(m==1){vec3 q=vW*6.5;vec3 pn=vec3(vn3(q),vn3(q+17.1),vn3(q+33.7))-.5;N=normalize(N+pn*1.8);float lv=vn3(vW*13.);alb*=.6+.8*lv;rough=.9;f0=.02;}
 if(m==2){float F=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec3 c=mix(vec3(.012),sky(reflect(-V,N)),max(F,.12));o=vec4(fogit(c,vW),1);return;}
 if(m==3){add=vC*2.5;alb=vec3(.02);}
 if(m==4){rough=.28;f0=.05;}
 if(m==5){rough=.4;f0=.5;alb*=.5;}
 float sh=shadowAt(vW,N);
 vec3 c=shade(alb,N,vW,rough,f0,ao,sh);
 if(m==1)c+=alb*uSunCol*.45*pow(max(dot(V,-uSun)*.5+.5,0.),3.)*sh*ao;
 c+=add;o=vec4(fogit(c,vW),1);}`;
const VS_BLOB=`layout(location=0) in vec2 aC;layout(location=3) in vec4 iPos;layout(location=4) in vec4 iBody;out vec2 vC;
void main(){vC=aC;float r=.36*iBody.x;vec3 w=vec3(iPos.x+aC.x*r,.012,iPos.y+aC.y*r);gl_Position=uVP*vec4(w,1);}`;
const FS_BLOB=`in vec2 vC;out vec4 o;void main(){float d=dot(vC,vC);if(d>1.)discard;float a=exp(-d*3.2)*.62*(1.-d);o=vec4(vec3(1.-a),1);}`;
const VS_FS=`out vec2 vUV;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUV=p;gl_Position=vec4(p*2.-1.,1.,1.);}`;
const FS_SKY=`in vec2 vUV;out vec4 o;uniform mat4 uInvVP;void main(){vec4 a=uInvVP*vec4(vUV*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uCam);
 vec3 c=sky(d);float cl=fbm(d.xz/max(d.y,.05)*1.2+vec2(uTime*.002,0.));c=mix(c,vec3(1.,.93,.85)*1.6,smoothstep(.55,.85,cl)*.35*smoothstep(0.,.2,d.y));o=vec4(c,1);}`;
const FS_BRIGHT=`in vec2 vUV;out vec4 o;uniform sampler2D uT;void main(){vec3 c=texture(uT,vUV).rgb;float l=max(max(c.r,c.g),c.b);o=vec4(c*max(l-1.4,0.)/max(l,1e-3),1);}`;
const FS_BLUR=`in vec2 vUV;out vec4 o;uniform sampler2D uT;uniform vec2 uDir;void main(){vec3 s=vec3(0);float w[5]=float[](.227,.1945,.1216,.054,.0162);
 s+=texture(uT,vUV).rgb*w[0];for(int i=1;i<5;i++){s+=texture(uT,vUV+uDir*float(i)).rgb*w[i];s+=texture(uT,vUV-uDir*float(i)).rgb*w[i];}o=vec4(s,1);}`;
const FS_COMP=`in vec2 vUV;out vec4 o;uniform sampler2D uT;uniform sampler2D uB;uniform float uExp;uniform vec2 uRes;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d=vUV-.5;float r2=dot(d,d);
 vec3 c=vec3(texture(uT,vUV-d*.0016).r,texture(uT,vUV).g,texture(uT,vUV+d*.0016).b);
 c+=texture(uB,vUV).rgb*.35;
 c*=uExp*(1.-.42*r2*r2*4.);
 c=aces(c*.82);
 float lu=dot(c,vec3(.2126,.7152,.0722));
 c=mix(c,vec3(lu),-.06);c*=mix(vec3(.97,1.,1.04),vec3(1.03,1.,.96),smoothstep(.05,.6,lu));
 c=pow(c,vec3(1./2.2));
 c=mix(c,c*c*(3.-2.*c),.12);
 float gr=h21(vUV*uRes+fract(uTime)*91.)-.5;c+=gr*.022;
 o=vec4(c,1);}`;

const pPerson=prog(VS_PERSON,FS_PERSON),pGround=prog(VS_GROUND,FS_GROUND),pBld=prog(VS_BLD,FS_BLD),pProp=prog(VS_PROP,FS_PROP),
  pBlob=prog(VS_BLOB,FS_BLOB),pSky=prog(VS_FS,FS_SKY),pBright=prog(VS_FS,FS_BRIGHT),pBlur=prog(VS_FS,FS_BLUR),pComp=prog(VS_FS,FS_COMP);

// ============================================================ BUFFERS
function vbuf(data,usage){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,usage||gl.STATIC_DRAW);return b;}
function attr(loc,buf,size,stride,off,div){gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride*4,off*4);if(div)gl.vertexAttribDivisor(loc,div);}
const PM=buildPerson();
const bStat=vbuf(ST),bDyn=vbuf(DY,gl.DYNAMIC_DRAW);
const vaoPerson=gl.createVertexArray();gl.bindVertexArray(vaoPerson);
const bPM=vbuf(PM.A);attr(0,bPM,4,8,0);attr(1,bPM,3,8,4);attr(2,bPM,1,8,7);
attr(3,bDyn,4,4,0,1);for(let k=0;k<6;k++)attr(4+k,bStat,4,24,k*4,1);
const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,PM.I,gl.STATIC_DRAW);
const vaoBlob=gl.createVertexArray();gl.bindVertexArray(vaoBlob);attr(0,vbuf(new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1])),2,2,0);attr(3,bDyn,4,4,0,1);attr(4,bStat,4,24,0,1);
const vaoGround=gl.createVertexArray();gl.bindVertexArray(vaoGround);const GR=400;attr(0,vbuf(new Float32Array([-GR,-GR,GR,-GR,GR,GR,-GR,-GR,GR,GR,-GR,GR])),2,2,0);
const vaoBld=gl.createVertexArray();gl.bindVertexArray(vaoBld);const bB=vbuf(new Float32Array(BLD));attr(0,bB,3,10,0);attr(1,bB,3,10,3);attr(2,bB,2,10,6);attr(3,bB,2,10,8);
const nBld=BLD.length/10;
const vaoProp=gl.createVertexArray();gl.bindVertexArray(vaoProp);const bP=vbuf(new Float32Array(PR));attr(0,bP,3,11,0);attr(1,bP,3,11,3);attr(2,bP,3,11,6);attr(3,bP,2,11,9);
const nProp=PR.length/11;
const vaoFS=gl.createVertexArray();gl.bindVertexArray(null);

// ============================================================ TARGETS
const SHS=4096;const shTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shTex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SHS,SHS);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
const shFB=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shTex,0);gl.drawBuffers([gl.NONE]);
const HDRF=CBF?gl.RGBA16F:gl.RGBA8;let RT=null;
function tex(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,HDRF,w,h);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t,f,w,h};}
function targets(w,h){const samples=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
  const ms=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,ms);
  const c=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,HDRF,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);
  const d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)fail('MSAA-FB unvollstaendig');
  RT={w,h,ms,res:tex(w,h),b1:tex(w>>2,h>>2),b2:tex(w>>2,h>>2),samples};}

// ============================================================ CAMERA / LIGHT
let camYaw=+(Q.get('yaw')||0),camPitch=+(Q.get('pitch')||0),camDist=+(Q.get('zoom')||1);
const CAM0=[9,9.4,26.5],TGT=[-2.5,0.8,-8.5];
const SUN=V3.norm([-0.80,0.52,-0.30]);
const shC=[-1,0,-5];const LV=lookAt(V3.add(shC,V3.sc(SUN,140)),shC,[0,1,0]);const LP=ortho(-50,50,-50,50,20,280);const LVP=mul(LP,LV);
function camPos(){const d=V3.sub(CAM0,TGT);const r=Math.hypot(d[0],d[2]);let a=Math.atan2(d[0],d[2])+camYaw;const el=Math.atan2(d[1],r)+camPitch;const L=Math.hypot(...d)*camDist;
  return [TGT[0]+Math.sin(a)*Math.cos(el)*L,TGT[1]+Math.sin(el)*L,TGT[2]+Math.cos(a)*Math.cos(el)*L];}
let drag=null;cv.addEventListener('mousedown',e=>drag=[e.clientX,e.clientY]);addEventListener('mouseup',()=>drag=null);
addEventListener('mousemove',e=>{if(!drag)return;camYaw-=(e.clientX-drag[0])*.003;camPitch=Math.max(-.35,Math.min(.6,camPitch+(e.clientY-drag[1])*.003));drag=[e.clientX,e.clientY];});
cv.addEventListener('wheel',e=>{camDist=Math.max(.25,Math.min(2.5,camDist*Math.exp(e.deltaY*.001)));e.preventDefault();},{passive:false});
let paused=P.still;addEventListener('keydown',e=>{if(e.key==='h')hud.style.display=hud.style.display==='none'?'block':'none';if(e.key===' ')paused=!paused;});
hud.style.display='none';

function setCommon(p,VP,cam,t){gl.useProgram(p);const u=p.u;
  if(u.uVP)gl.uniformMatrix4fv(u.uVP,false,VP);if(u.uLVP)gl.uniformMatrix4fv(u.uLVP,false,LVP);if(u.uCam)gl.uniform3fv(u.uCam,cam);
  if(u.uSun)gl.uniform3fv(u.uSun,SUN);if(u.uSunCol)gl.uniform3f(u.uSunCol,4.4,3.35,2.25);if(u.uSkyA)gl.uniform3f(u.uSkyA,.25,.32,.47);
  if(u.uGndA)gl.uniform3f(u.uGndA,.36,.31,.26);if(u.uFog)gl.uniform3f(u.uFog,.55,.6,.66);if(u.uFogK)gl.uniform1f(u.uFogK,.0026);
  if(u.uTime)gl.uniform1f(u.uTime,t);if(u.uShTex)gl.uniform1f(u.uShTex,1/SHS);
  if(u.uShadow){gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,inShadow?null:shTex);gl.uniform1i(u.uShadow,5);}
  if(u.uDepthOnly)gl.uniform1f(u.uDepthOnly,0);if(u.uDbg)gl.uniform1f(u.uDbg,Q.has('dbg')?1:0);}
function inv4(m){const a=m,o=new Float32Array(16);
  const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],
  b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];
  const d=1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
  o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;
  o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;
  o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;
  o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d;o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;return o;}

// ============================================================ FRAME
let inShadow=false,simT=P.t0,last=performance.now(),frame=0,msAvg=0,gpuMs=0,query=null,draws=0,trisFrame=0,saved=false;
stepCrowd(0,simT);for(let k=0;k<20;k++)stepCrowd(0,simT);
function resize(){const w=P.w||Math.round(innerWidth*Math.min(devicePixelRatio,2)),h=P.h||Math.round(innerHeight*Math.min(devicePixelRatio,2));
  if(cv.width!==w||cv.height!==h||!RT){cv.width=w;cv.height=h;targets(w,h);}}
function drawScene(VP,cam,t,depthOnly){
  const progs=[[pBld,vaoBld,()=>gl.drawArrays(gl.TRIANGLES,0,depthOnly?NEARB:nBld),(depthOnly?NEARB:nBld)/3],[pProp,vaoProp,()=>gl.drawArrays(gl.TRIANGLES,0,nProp),nProp/3],
    [pPerson,vaoPerson,()=>gl.drawElementsInstanced(gl.TRIANGLES,PM.I.length,gl.UNSIGNED_SHORT,0,N),PM.tris*N]];
  for(const [p,vao,dr,tr] of progs){setCommon(p,VP,cam,t);gl.uniform1f(p.u.uDepthOnly,depthOnly?1:0);gl.bindVertexArray(vao);dr();draws++;trisFrame+=tr;}}
function render(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;msAvg=msAvg*.95+dt*1000*.05;
  if(!paused){simT+=dt;stepCrowd(dt,simT);}
  gl.bindBuffer(gl.ARRAY_BUFFER,bDyn);gl.bufferSubData(gl.ARRAY_BUFFER,0,DY);
  resize();draws=0;trisFrame=0;
  if(TQ&&!query){query=gl.createQuery();gl.beginQuery(TQ.TIME_ELAPSED_EXT,query);var began=true;}
  // Schatten
  gl.bindFramebuffer(gl.FRAMEBUFFER,shFB);gl.viewport(0,0,SHS,SHS);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);inShadow=true;drawScene(LVP,[0,0,0],simT,true);inShadow=false;gl.disable(gl.POLYGON_OFFSET_FILL);trisFrame=0;
  // Hauptbild
  const cam=camPos();const VPm=mul(persp(46*Math.PI/180,RT.w/RT.h,.5,900),lookAt(cam,TGT,[0,1,0]));
  gl.bindFramebuffer(gl.FRAMEBUFFER,RT.ms);gl.viewport(0,0,RT.w,RT.h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.depthFunc(gl.LESS);
  setCommon(pGround,VPm,cam,simT);gl.bindVertexArray(vaoGround);gl.drawArrays(gl.TRIANGLES,0,6);draws++;trisFrame+=2;
  drawScene(VPm,cam,simT,false);
  setCommon(pBlob,VPm,cam,simT);gl.bindVertexArray(vaoBlob);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.DST_COLOR,gl.ZERO);
  gl.drawArraysInstanced(gl.TRIANGLES,0,6,N);draws++;trisFrame+=2*N;gl.disable(gl.BLEND);
  gl.depthFunc(gl.LEQUAL);setCommon(pSky,VPm,cam,simT);gl.uniformMatrix4fv(pSky.u.uInvVP,false,inv4(VPm));gl.bindVertexArray(vaoFS);gl.drawArrays(gl.TRIANGLES,0,3);draws++;
  gl.depthMask(true);gl.depthFunc(gl.LESS);gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,RT.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,RT.res.f);gl.blitFramebuffer(0,0,RT.w,RT.h,0,0,RT.w,RT.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  // Bloom
  const fs=(p,tgt,src,setup)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,tgt?tgt.f:null);gl.viewport(0,0,tgt?tgt.w:RT.w,tgt?tgt.h:RT.h);gl.useProgram(p);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform1i(p.u.uT,0);if(setup)setup();gl.bindVertexArray(vaoFS);gl.drawArrays(gl.TRIANGLES,0,3);draws++;};
  fs(pBright,RT.b1,RT.res);fs(pBlur,RT.b2,RT.b1,()=>gl.uniform2f(pBlur.u.uDir,1.5/RT.b1.w,0));fs(pBlur,RT.b1,RT.b2,()=>gl.uniform2f(pBlur.u.uDir,0,1.5/RT.b1.h));
  fs(pComp,null,RT.res,()=>{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,RT.b1.t);gl.uniform1i(pComp.u.uB,1);gl.uniform1f(pComp.u.uExp,P.exp);
    gl.uniform2f(pComp.u.uRes,RT.w,RT.h);gl.uniform1f(pComp.u.uTime,simT);});
  if(began){gl.endQuery(TQ.TIME_ELAPSED_EXT);}
  if(query&&!began&&gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(TQ.GPU_DISJOINT_EXT))gpuMs=gpuMs*.8+gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6*.2;gl.deleteQuery(query);query=null;}
  frame++;
  if(frame%10===0){const txt=`Groesse — ${N} Menschen, Pop ${P.pop}, g=${__z.G}\n${RT.w}x${RT.h} MSAA${RT.samples}\nDreiecke/Bild ${(trisFrame/1e6).toFixed(2)} M (+Schatten ${( (PM.tris*N+nBld/3+nProp/3)/1e6).toFixed(2)} M)\nZeichen-Aufrufe ${draws}\nFrame ${msAvg.toFixed(1)} ms  GPU ${gpuMs.toFixed(1)} ms\n${navigator.userAgent.match(/Chrome\/[\d.]+/)}`;
    hud.textContent=txt;window.__stats={tris:trisFrame,shadowTris:PM.tris*N+nBld/3+nProp/3,draws:draws,ms:msAvg,gpu:gpuMs,w:RT.w,h:RT.h,personTris:PM.tris};}
  if(P.save&&!saved&&frame>=P.frames){saved=true;const st=window.__stats||{};const r=gl.getExtension('WEBGL_debug_renderer_info');
    const info=JSON.stringify({...st,renderer:r?gl.getParameter(r.UNMASKED_RENDERER_WEBGL):''});
    cv.toBlob(b=>{fetch('/save?n='+encodeURIComponent(P.save),{method:'POST',body:b}).then(()=>fetch('/log',{method:'POST',body:P.save+' '+info})).then(()=>{document.title='SAVED';});},'image/jpeg',.93);}
  requestAnimationFrame(render);}
requestAnimationFrame(render);
return window;
}
