#!/usr/bin/env node
// ════════════════════════════════════════════════════════════════════
// BAU-GATE · AUFZUG — führt den ECHTEN Baupfad aus, nicht nur den Kern.
//   Echte three r128 in einer jsdom-Realm · gestubbt wird NUR GL/Netz
//   (WebGLRenderer, PMREM, OrbitControls, 2D-Kontext) — keine Logik.
//   Lektion dieses Gates: „Syntax sauber" ≠ „baut". Texture.userData
//   existierte in r128 nicht — Parse-Gate blind, DIESES Gate hätte es
//   gefangen. Exit ≠ 0 bei jedem Bruch.
//     B1 Boot & Tafel        B5 Außen-Folgekamera an ECHTER Kabine
//     B2 600er Ausbau-Matrix B6 Fangprobe (Begrenzer → Fang → Rückholung)
//     B3 Alle Presets        B7 Werkstatt-Restauration
//     B4 Fahrt EG→3          B8 Werkstoff-Kacheln überleben Rebuilds
// ════════════════════════════════════════════════════════════════════
import {readFileSync} from 'fs';
import {fileURLToPath} from 'url';
import {dirname,join} from 'path';
import {JSDOM,VirtualConsole} from 'jsdom';

const here=dirname(fileURLToPath(import.meta.url));
const src=readFileSync(join(here,'aufzug.html'),'utf8');
const si=src.lastIndexOf('<script>'),sj=src.lastIndexOf('</script>');
const haupt=src.slice(si+8,sj);
let dom=(src.slice(0,si)+src.slice(sj+9))
  .replace(/<script[\s\S]*?<\/script>/g,'')
  .replace(/<style>[\s\S]*?<\/style>/g,'');

const J=new JSDOM(dom,{runScripts:'outside-only',virtualConsole:new VirtualConsole()});
const W=J.window;
W.eval(readFileSync(join(here,'node_modules/three/build/three.min.js'),'utf8'));
W.eval(
'HTMLCanvasElement.prototype.getContext=function(){return {'+
'  fillStyle:"",strokeStyle:"",lineWidth:1,font:"",textAlign:"",textBaseline:"",'+
'  fillRect:function(){},clearRect:function(){},beginPath:function(){},moveTo:function(){},lineTo:function(){},'+
'  arc:function(){},arcTo:function(){},ellipse:function(){},stroke:function(){},fill:function(){},'+
'  fillText:function(){},measureText:function(){return{width:42};},'+
'  createLinearGradient:function(){return{addColorStop:function(){}};}'+
'};};'+
'window.requestAnimationFrame=function(cb){window.__raf=cb;return 1;};'+
'THREE.WebGLRenderer=function(){this.domElement=document.createElement("canvas");'+
'  this.shadowMap={};this.capabilities={getMaxAnisotropy:function(){return 4;}};'+
'  this.setSize=function(){};this.setPixelRatio=function(){};this.render=function(){};};'+
'THREE.PMREMGenerator=function(){this.fromEquirectangular=function(){return{texture:null};};};'+
'THREE.OrbitControls=function(cam){this.target=new THREE.Vector3();this.enabled=true;'+
'  this.enableDamping=true;this.minDistance=0;this.maxDistance=Infinity;'+
'  this.update=function(){cam.lookAt(this.target);};};'
);

let fails=0,checks=0;
function ok(c,m){checks++;if(!c){fails++;console.log('  ✗ FAIL  '+m);}else console.log('  ✓ '+m);}

// EIN eval, Funktions-Wrapper: let/const überleben indirekte evals NICHT
// (jede eval hat ihre eigene deklarative Umgebung) — also alles in einem
// Closure booten und die API-Brücke von INNEN auf window legen.
const glue=';window.__API={P:P,PRESETS:PRESETS,rebuild:rebuild,applyKultur:applyKultur,'+
'enterRide:enterRide,exitRide:exitRide,enterAussen:enterAussen,enterInnen:enterInnen,'+
'callFloor:callFloor,startFangprobe:startFangprobe,simSchritt:simSchritt,'+
'LREG:LREG,lift:lift,cam:cam,oc:oc,gKab:function(){return gKab;},MATC:MATC,TEXC:TEXC,'+
'FANS:function(){return FANS;},DER:function(){return DER;},LUFTQ:function(){return LUFTQ;},'+
'carDoors:function(){return carDoors;},doorState:function(){return doorState;},door01:function(){return door01;},'+
'camMode:function(){return camMode;},mode:function(){return mode;},'+
'scene:scene,R:R,setSchnitt:setSchnitt,evalLehren:evalLehren,derive:derive,'+
'SPIN:function(){return SPIN;},ROPES:function(){return ROPES;},KABEL:function(){return KABEL;},KOMPQ:function(){return KOMPQ;},'+
'gGgw:function(){return gGgw;},landDoors:function(){return landDoors;},'+
'hMsg:document.getElementById("hmsg"),hud:document.getElementById("hud")};';
const tBoot=Date.now();
try{W.eval('(function(){'+haupt+glue+'\n})();');}
catch(e){console.log('  ✗ FAIL  BOOT wirft: '+(e&&e.message||e));process.exit(1);}
const bootMs=Date.now()-tBoot;
const A=W.__API;

console.log('── B1 · BOOT — die Anlage baut wirklich (echte r128, GL gestubbt) — '+bootMs+' ms ──');
let boot=0;for(const k in A.LREG)boot+=A.LREG[k].length;
ok(A.LREG.haut.length>10&&A.LREG.pkg.length>10,'Register: haut '+A.LREG.haut.length+' · pkg '+A.LREG.pkg.length+' · gesamt '+boot);
ok(A.LREG.luft.length===1,'ATMUNG als Ebene registriert');
ok(W.document.querySelectorAll('#lrlist .lr').length===22,'Tafel: 22 Lehren im DOM (SITZT ist die 22. \u2014 Tiefensitz-Befund 2026-07-27)');
ok(A.carDoors()!==null&&A.LUFTQ()!==null,'carDoors & LUFTQ vorhanden');
ok(A.FANS().length===A.DER().lueftN,'FANS('+A.FANS().length+') === derive.lueftN — Geometrie liest das Gesetz');

console.log('\n── B2 · AUSBAU-MATRIX — 5 Wände × 5 Böden × 6 Decken × 4 Spiegel = 600 echte Bauten ──');
{const W5=['geschliffen','leinen','pulver','laminat','glas'],B5=['feinstein','parkett','stein','riffel','gummi'],
 D6=['spots','voute','linie','raster','licht','himmel'],S4=['kein','band','halb','ganz'];
 let n=0,err=null;const t0=Date.now();
 aussen:for(const w of W5)for(const b of B5)for(const d of D6)for(const s of S4){
   try{A.P.wand=w;A.P.boden=b;A.P.decke=d;A.P.spiegel=s;A.rebuild();n++;
     if(!A.LUFTQ()||!A.carDoors())throw new Error('Organ fehlt');
   }catch(e){err=w+'/'+b+'/'+d+'/'+s+' → '+e.message;break aussen;}}
 ok(err===null&&n===600,n+' / 600 Bauten ohne Wurf ('+(Date.now()-t0)+' ms, '+((Date.now()-t0)/6|0)/100+' ms/Bau)'+(err?' — '+err:''));}

console.log('\n── B3 · ALLE PRESETS — Kultur expandiert, Lüfterzahl trifft das Gesetz ──');
for(const name in A.PRESETS){Object.assign(A.P,A.PRESETS[name]);A.applyKultur(A.P.kultur);A.rebuild();
  ok(A.FANS().length===A.DER().lueftN&&A.LREG.haut.length>10,
    name.padEnd(12)+'gebaut · Lüfter '+A.FANS().length+' · haut '+A.LREG.haut.length);}

console.log('\n── B4 · FAHRT — EG → 3, ruckbegrenzt, Tür öffnet, Seilfeder hält bündig ──');
Object.assign(A.P,A.PRESETS['Personenlift']);A.applyKultur(A.P.kultur);A.rebuild();
A.enterRide();
ok(A.mode()==='fahrt'&&A.hud.style.display==='flex','enterRide: Modus fahrt, HUD sichtbar');
A.callFloor(3);
let s1=0;while(s1<3000&&!(A.lift.state==='idle'&&Math.abs(A.lift.y-A.DER().floors[3])<0.01&&A.doorState()==='auf')){A.simSchritt(1/60);s1++;}
ok(s1<3000,'angekommen + Tür auf nach '+s1+' Schritten ('+(s1/60).toFixed(1)+' s Simulationszeit)');
ok(Math.abs(A.gKab().position.y-A.lift.y)<0.05,'Kabinengruppe an der Seilfeder: |Δ| = '+Math.abs(A.gKab().position.y-A.lift.y).toFixed(4)+' m');

console.log('\n── B5 · AUSSENKAMERA — OrbitControls folgen der ECHTEN Kabine, Nutzer-Offset heilig ──');
A.enterAussen();
ok(A.camMode()==='aussen'&&A.oc.enabled===true,'enterAussen: OrbitControls aktiv, Modus außen');
A.cam.position.x+=2.4;A.cam.position.y+=1.1;A.oc.target.x+=0.4;      // Nutzer verstellt frei
const off={x:A.cam.position.x-A.oc.target.x,y:A.cam.position.y-A.oc.target.y,z:A.cam.position.z-A.oc.target.z};
A.callFloor(0);
let s2=0;while(s2<4000&&!(A.lift.state==='idle'&&A.lift.y<0.01)){A.simSchritt(1/60);s2++;}
ok(s2<4000,'Rückfahrt 3 → EG unter Außenkamera: '+s2+' Schritte');
const drift=Math.max(Math.abs(A.cam.position.x-A.oc.target.x-off.x),
  Math.abs(A.cam.position.y-A.oc.target.y-off.y),Math.abs(A.cam.position.z-A.oc.target.z-off.z));
ok(drift<1e-6,'Nutzer-Offset nach 8,7 m Fahrt erhalten: Drift '+drift.toExponential(2));
ok(Math.abs(A.oc.target.y-(A.gKab().position.y+A.P.kabH*0.55))<0.05,
  'Target konvergiert auf die Kabine: |Δ| = '+Math.abs(A.oc.target.y-(A.gKab().position.y+A.P.kabH*0.55)).toFixed(3)+' m');

console.log('\n── B6 · FANGPROBE — Antriebsausfall: Begrenzer löst, Fang greift, Rückholung bündig ──');
A.callFloor(4);
let s3=0;while(s3<4000&&!(A.lift.state==='idle'&&Math.abs(A.lift.y-A.DER().floors[4])<0.01&&A.doorState()==='auf')){A.simSchritt(1/60);s3++;}
A.startFangprobe();
let sawFang=false,s4=0;
while(s4<9000&&!(sawFang&&A.lift.state==='idle'&&s4>200)){A.simSchritt(1/60);s4++;
  if(A.hMsg.textContent.indexOf('FANG')>=0)sawFang=true;}
ok(sawFang&&A.lift.state==='idle','Fang gemeldet, zurückgeholt, wieder idle ('+s4+' Schritte)');
const rest=Math.abs(A.lift.y-Math.round(A.lift.y/A.P.geschossH)*A.P.geschossH);
ok(rest<0.01,'bündig nach Rückholung: Restfehler '+(rest*1000).toFixed(1)+' mm');

console.log('\n── B7 · WERKSTATT-RESTAURATION — ESC gibt alles sauber zurück ──');
A.exitRide();
ok(A.mode()==='werkstatt'&&A.camMode()==='innen'&&A.oc.enabled===true&&A.hud.style.display==='none',
  'mode werkstatt · camMode innen · OrbitControls an · HUD aus');

console.log('\n── B8 · WERKSTOFF-KACHELN — geteilt, gecacht, überleben jeden Abriss ──');
{const ref=A.MATC['w_ge'];A.P.wand='geschliffen';A.rebuild();A.rebuild();
 ok(A.MATC['w_ge']===ref,'Material identisch über Rebuilds — Cache-Treffer, kein Dispose');
 ok(Object.keys(A.MATC).length>=10&&A.TEXC['t_ge'].image!=null,
   Object.keys(A.MATC).length+' Kachel-Materialien · Texturen tragen ihr Canvas-Bild');}

console.log('\n── B9 · FLUCHTUNG — Radachse ⊥ Seillauf, gemessen an der ECHTEN Szene, 4 Layouts ──');
const T3=W.THREE;
function messeFlucht(){
  A.scene.updateMatrixWorld(true);
  const tmp=new T3.Vector3(),ca=new T3.Vector3(),di=new T3.Vector3();
  const laufs=A.LREG.seile.filter(o=>o.userData&&o.userData.lauf);
  let n=0,bad=0,paare=0;
  for(const w of A.SPIN()){
    const ax=(w.ax==='x')?new T3.Vector3(1,0,0):new T3.Vector3(0,0,1);
    const c=w.g.getWorldPosition(new T3.Vector3());
    for(const l of laufs){const L=l.userData.lauf;
      di.set(L[3]-L[0],L[4]-L[1],L[5]-L[2]);const len=di.length()||1;di.multiplyScalar(1/len);
      const dA=Math.hypot(c.x-L[0],c.y-L[1],c.z-L[2]),dB=Math.hypot(c.x-L[3],c.y-L[4],c.z-L[5]);
      if(Math.min(dA,dB)<w.r+0.15){n++;if(Math.abs(ax.dot(di))>0.04)bad++;}}      // Lauf ENDET am Rad -> es bedient ihn
    if(w.g.userData&&w.g.userData.paar){const[m1,m2]=w.g.userData.paar;paare++;
      di.set(m2.position.x-m1.position.x,0,m2.position.z-m1.position.z);
      const dl=di.length();di.multiplyScalar(1/(dl||1));
      if(Math.abs(dl-2*w.r)>0.03)bad++;
      if(Math.abs(ax.dot(di))>0.04)bad++;}}
  const kab=A.ROPES().kab.filter(m=>!m.userData.inv&&Math.abs(m.userData.topY-A.DER().yHitch)>0.01);
  let sp=1;
  if(kab.length>1){const f=kab[0].position,l2=kab[kab.length-1].position;
    di.set(l2.x-f.x,0,l2.z-f.z);const dl=di.length();
    if(dl>0.01){di.multiplyScalar(1/dl);
      const ax0=(A.SPIN()[0].ax==='x')?new T3.Vector3(1,0,0):new T3.Vector3(0,0,1);
      sp=Math.abs(ax0.dot(di));}}
  return {n:n,bad:bad,paare:paare,sp:sp};
}
for(const[ra,gl]of[[1,'hinten'],[1,'seitlich'],[2,'hinten'],[2,'seitlich']]){
  Object.assign(A.P,A.PRESETS['Personenlift']);A.applyKultur(A.P.kultur);
  A.P.aufhaengung=ra;A.P.ggwLage=gl;A.rebuild();A.simSchritt(1/60);
  const f=messeFlucht();
  ok(f.bad===0&&f.n>=2*A.DER().trag.n&&f.sp>0.96&&(ra===1||f.paare===2),   // Erwartung aus dem Gesetz: jeder Span endet an 2 Raedern
    (ra+':1 '+gl).padEnd(14)+f.n+' Rad↔Lauf-Paare, '+f.bad+' Achsfehler · Spreizung∥Achse '+f.sp.toFixed(3)+(ra===2?' · 2 Flaschen ⊥':''));}

console.log('\n── B10 · SCHNITT — Clip-Ebenen folgen dem Gesetz, überleben den Rebuild ──');
Object.assign(A.P,A.PRESETS['Personenlift']);A.applyKultur(A.P.kultur);A.rebuild();
A.setSchnitt('laengs');
ok(A.R.clippingPlanes.length===1&&A.R.clippingPlanes[0].normal.x===1,'Längs: 1 Ebene, Normale +x — Blick auf die Tableau-Wand');
A.setSchnitt('quer');
ok(A.R.clippingPlanes.length===1&&A.R.clippingPlanes[0].normal.z===-1&&Math.abs(A.R.clippingPlanes[0].constant-(A.DER().zK+0.02))<1e-9,
  'Quer: Normale −z, Konstante = zK+0,02 = '+A.R.clippingPlanes[0].constant.toFixed(3));
const zAlt=A.R.clippingPlanes[0].constant;A.P.schachtT+=0.40;A.rebuild();
ok(Math.abs(A.R.clippingPlanes[0].constant-(A.DER().zK+0.02))<1e-9&&Math.abs(A.R.clippingPlanes[0].constant-zAlt)>0.05,
  'Rebuild verschiebt zK → Ebene folgt: '+zAlt.toFixed(3)+' → '+A.R.clippingPlanes[0].constant.toFixed(3));
A.setSchnitt('aus');ok(A.R.clippingPlanes.length===0,'Aus: 0 Ebenen');
A.P.schachtT-=0.40;A.rebuild();

console.log('\n── B11 · KOMPENSATION & HÄNGEKABEL — Express (41,8 m) trägt den Ausgleich ──');
Object.assign(A.P,A.PRESETS['Express']);A.applyKultur(A.P.kultur);A.rebuild();A.simSchritt(1/60);
ok(A.DER().komp.ja===true&&A.KOMPQ().length===4,'derive verlangt Ausgleich · 4 Kompensationsstränge gebaut');
ok(A.KABEL()&&A.KABEL().teile.length===16,'Hängekabel: 16 Glieder als Parabel');
const fE=messeFlucht();
ok(fE.bad===0&&fE.n>=8,'FLUCHT inkl. Grubenspannrad: '+fE.n+' Paare, '+fE.bad+' Achsfehler');
A.enterRide();A.callFloor(6);
const y0=A.KABEL().teile.reduce((s,g)=>s+g.position.y,0);
const k0=A.KOMPQ().reduce((s,m)=>s+m.scale.y,0);
let s9=0;while(s9<2500&&!(A.lift.state==='idle'&&Math.abs(A.lift.y-A.DER().floors[6])<0.01)){A.simSchritt(1/60);s9++;}
const y1=A.KABEL().teile.reduce((s,g)=>s+g.position.y,0);
const k1=A.KOMPQ().reduce((s,m)=>s+m.scale.y,0);
ok(s9<2500&&Math.abs(y1-y0)>0.3,'Fahrt EG→6: Kabel-Glieder wandern mit (ΣΔy = '+(y1-y0).toFixed(2)+' m)');
ok(Math.abs(k1-k0)<0.06,'Kompensations-Invariante: Σ Länge kab+ggw konstant (Δ = '+((k1-k0)*1000).toFixed(1)+' mm)');
A.exitRide();A.lift.y=0;A.lift.target=0;A.lift.v=0;A.rebuild();          // erden: Folgetests messen am EG

console.log('\n── B2b · TRAGMITTEL — drei Medien bauen, Lehre BIEGE grün, Geometrie folgt der Art ──');
for(const art of['stahl','riemen','aramid']){
  Object.assign(A.P,A.PRESETS['Personenlift']);A.applyKultur(A.P.kultur);A.P.tragmittel=art;A.rebuild();
  const g0=A.ROPES().kab[0].geometry.type;
  const be=A.evalLehren(A.P).find(r=>r.L.id==='biege');
  const D2=A.DER();
  ok(be.st==='pass'&&((art==='riemen')?g0==='BoxGeometry':g0==='CylinderGeometry'),
    art.padEnd(8)+D2.trag.n+'× · rTreib '+(D2.trag.rTreib*1000|0)+' mm · D/d '+be.v.toFixed(2)+' → '+be.st+' · '+g0);
  const fM=messeFlucht();
  ok(fM.bad===0,art.padEnd(8)+'FLUCHT: '+fM.n+' Paare, '+fM.bad+' Achsfehler');}
A.P.tragmittel='stahl';A.rebuild();

console.log('\n── B12 · DECKE ⊥ LÜFTUNG — kein Leuchtenkörper schneidet ein Gitter, 3 Presets × 6 Decken ──');
{const bA=new T3.Box3(),bB=new T3.Box3();let kolls=0,bauten=0,kand=0,sterneDrin=0;
 for(const pn of['Personenlift','Bettenlift','Autoaufzug'])for(const dk of['spots','voute','linie','raster','licht','himmel']){
   Object.assign(A.P,A.PRESETS[pn]);A.applyKultur(A.P.kultur);A.P.decke=dk;A.rebuild();bauten++;
   A.scene.updateMatrixWorld(true);
   const git=[],dec=[],stars=[];
   for(const root of A.LREG.haut)root.traverse(o=>{
     if(o.userData&&o.userData.gitter)git.push(o);
     else if(o.isInstancedMesh)stars.push(o);
     else if(o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'){
       const ky=A.gKab().position.y;                                     // Fenster folgt der Kabine — egal wo sie parkt
       const py=o.getWorldPosition(new T3.Vector3()).y;
       if(py>ky+A.P.kabH-0.10&&py<ky+A.P.kabH-0.003)dec.push(o);}});
   for(const gi of git){bA.setFromObject(gi);
     for(const d of dec){bB.setFromObject(d);if(bA.intersectsBox(bB)){kolls++;}}}
   kand+=dec.length;
   const D3=A.DER();
   for(const im of stars){const el=im.instanceMatrix.array;
     for(let i=0;i<im.count;i++){const px=el[i*16+12],pz=el[i*16+14];
       if(Math.abs(pz-D3.vent.zRel)<0.095)for(const fx of D3.vent.xs)if(Math.abs(px-fx)<0.115)sterneDrin++;}}}
 ok(kolls===0&&kand>60,'AABB-Schnitte Leuchte↔Gitter: '+kolls+' über '+bauten+' Bauten ('+kand+' Deckenkörper geprüft)');
 ok(sterneDrin===0,'Sternenhimmel-Instanzen in Gitterzonen: '+sterneDrin);}

console.log('\n── B13 · LAGERKETTE — Rad → Bock → Träger → Wandkonsole, an der Szene gemessen ──');
function messeLager(erwWangen){
  A.scene.updateMatrixWorld(true);
  const D3=A.DER(),bw2=D3.trag.bw/2+0.12;
  const pkgM=[],konsM=[],traeM=[],wangM=[];
  for(const root of A.LREG.pkg)root.traverse(o=>{if(!o.isMesh)return;
    if(o.userData.bock)pkgM.push(o);if(o.userData.konsole)konsM.push(o);if(o.userData.traeger)traeM.push(o);});
  for(const root of A.LREG.seile)root.traverse(o=>{if(o.isMesh&&o.userData.wange)wangM.push(o);});
  let fehl=[];
  const pruefe=(pos,ax,tag)=>{const av=(ax==='x')?[1,0,0]:[0,0,1];
    for(const e of[-1,1]){const ex=pos[0]+av[0]*e*bw2,ez=pos[2]+av[2]*e*bw2;
      const bk=pkgM.find(b=>b.userData.bock===tag&&Math.hypot(b.position.x-ex,b.position.z-ez)<0.13);
      if(!bk){fehl.push(tag+' Bock@'+e);continue;}
      const bBot=bk.position.y-bk.geometry.parameters.height/2;
      const tr=traeM.find(t=>Math.abs((t.position.y+t.geometry.parameters.height/2)-bBot)<0.04
        &&Math.abs(bk.position.x-t.position.x)<t.geometry.parameters.width/2
        &&Math.abs(bk.position.z-t.position.z)<bk.geometry.parameters.depth/2+0.01);   // Bock UEBERSPANNT das Traegerpaar
      if(!tr)fehl.push(tag+' Träger@'+e);}};
  pruefe(D3.tPos,D3.seit?'z':'x','treib');pruefe(D3.uPos,D3.seit?'z':'x','uml');
  if(!konsM.find(k=>Math.abs(k.position.y-(D3.Ht-0.35))<0.05&&Math.abs(k.position.z-D3.zK)<0.06))fehl.push('Begrenzer-Konsole');
  if(konsM.filter(k=>Math.abs(k.position.y-(D3.yTreib-0.19))<0.03).length<4)fehl.push('Wand-Auflager');
  if(erwWangen&&wangM.length<erwWangen)fehl.push('Wangen '+wangM.length+'/'+erwWangen);
  if(D3.komp.ja&&pkgM.filter(b=>b.userData.bock==='komp').length<2)fehl.push('Komp-Rahmen');
  return fehl;}
for(const[ra,gl]of[[1,'hinten'],[1,'seitlich'],[2,'hinten'],[2,'seitlich']]){
  Object.assign(A.P,A.PRESETS['Personenlift']);A.applyKultur(A.P.kultur);
  A.P.aufhaengung=ra;A.P.ggwLage=gl;A.rebuild();
  const f=messeLager(ra===2?4:0);
  ok(f.length===0,(ra+':1 '+gl).padEnd(14)+'Lagerkette geschlossen'+(f.length?' — FEHLT: '+f.join(', '):''));}
Object.assign(A.P,A.PRESETS['Express']);A.applyKultur(A.P.kultur);A.rebuild();
{const f=messeLager(0);ok(f.length===0,'Express (Komp-Rahmen inklusive): geschlossen'+(f.length?' — '+f.join(', '):''));}
Object.assign(A.P,A.PRESETS['Personenlift']);A.applyKultur(A.P.kultur);A.rebuild();

console.log('\n── B14 · FAHRWEG — kein statisches Organ im Kabinen-/GGW-Prisma, GGW im Schacht, Rollen über der Hülle ──');
function inKette(o,ziel){let p=o;while(p){if(p===ziel)return true;p=p.parent;}return false;}
{let verstoesse=[],rollenBad=0,ggwBad=0;
 for(const pn in A.PRESETS){
   Object.assign(A.P,A.PRESETS[pn]);A.applyKultur(A.P.kultur);A.rebuild();A.scene.updateMatrixWorld(true);
   const D3=A.DER(),gb=A.P.grube;
   const bufH=D3.bufH;                                                     // dieselbe Quelle wie das Bild
   const topEx=(D3.ratio===2)?0.38+D3.trag.rUml:0.27;
   // Messgrenze: KORPUS-Prisma (Kabinenkasten + Tueren). Fangrahmen/Schuhe/Schienenkopf verzahnen
   // konstruktiv ausserhalb davon — die Pruefung richtet ueber FREMDE Organe im Nutz-Fahrweg.
   const kPr=new T3.Box3(new T3.Vector3(-(A.P.kabB/2+0.012),-gb+0.16+bufH,D3.zK-A.P.kabT/2+0.03),
                         new T3.Vector3(  A.P.kabB/2+0.012,D3.H+A.P.kabH+topEx,D3.zK+A.P.kabT/2-0.03));   // Blatt/Schwellen-Zone richtet die SPALT-Lehre
   const gPr=D3.seit?new T3.Box3(new T3.Vector3(D3.xgS-0.17,-gb+0.16+bufH,D3.zK-D3.gw/2+0.01),
                                 new T3.Vector3(D3.xgS+0.17,D3.H+D3.ggwH+((D3.ratio===2)?0.24:0.06),D3.zK+D3.gw/2-0.01))
                    :new T3.Box3(new T3.Vector3(-(D3.gw/2-0.01),-gb+0.16+bufH,D3.zG-0.10),
                                 new T3.Vector3(  D3.gw/2-0.01,D3.H+D3.ggwH+((D3.ratio===2)?0.24:0.06),D3.zG+0.10));
   const bb=new T3.Box3();
   for(const lay of['pkg','haut'])for(const root of A.LREG[lay])root.traverse(o=>{
     if(!o.isMesh)return;
     if(inKette(o,A.gKab())||inKette(o,A.gGgw()))return;
     bb.setFromObject(o);
     if(bb.intersectsBox(kPr)||bb.intersectsBox(gPr))verstoesse.push(pn+'/'+lay+'@y'+bb.min.y.toFixed(2));});
   bb.setFromObject(A.gGgw());
   if(bb.min.x<-A.P.schachtB/2-0.001||bb.max.x>A.P.schachtB/2+0.001||bb.min.z<-A.P.schachtT/2-0.001||bb.max.z>A.P.schachtT/2+0.001)ggwBad++,verstoesse.push('GGW:'+pn+' x'+bb.min.x.toFixed(2)+'..'+bb.max.x.toFixed(2)+' z'+bb.min.z.toFixed(2)+'..'+bb.max.z.toFixed(2));
   for(const w of A.SPIN().slice(0,2)){const c=w.g.getWorldPosition(new T3.Vector3());
     if(Math.abs(c.x)<D3.kbEx/2+0.085&&Math.abs(c.z-D3.zK)<A.P.kabT/2+0.03)
       if(c.y-w.r<D3.H+A.P.kabH+topEx+0.02)rollenBad++;}}
 ok(verstoesse.length===0,'statische pkg/haut ∩ Fahrweg-Prismen über 6 Presets: '+verstoesse.length+(verstoesse.length?' — '+verstoesse.slice(0,3).join(', '):''));
 ok(ggwBad===0,'GGW-Hülle ⊂ Schachtwand (auch seitlich gedreht): '+ggwBad+' Verstöße');
 ok(rollenBad===0,'Scheibe/Umlenk über der Kabinenprojektion: Unterkante > Hüllfenster ('+rollenBad+' Verstöße)');}

console.log('\n── B15 · INNENRAUM & ANZEIGEN — COP frei vom Handlauf, Schwellen beidseitig, Werkstatt still ──');
{let copBad=0;const bb=new T3.Box3(),hb=new T3.Box3();
 for(const pn in A.PRESETS){
   Object.assign(A.P,A.PRESETS[pn]);A.applyKultur(A.P.kultur);A.rebuild();A.scene.updateMatrixWorld(true);
   const D3=A.DER(),kb=A.P.kabB;
   const cops=[],griffe=[];
   for(const root of A.LREG.haut)root.traverse(o=>{if(!o.isMesh)return;
     const p=o.getWorldPosition(new T3.Vector3());
     if(o.geometry.type==='CylinderGeometry'&&Math.abs(p.y-A.P.handlaufH)<0.03&&p.x>kb/2-0.12)griffe.push(o);
     if(o.geometry.type==='BoxGeometry'&&Math.abs(p.x-(kb/2-0.055))<0.02&&p.y>0.7&&p.y<1.5)cops.push(o);});
   for(const c of cops){bb.setFromObject(c);for(const h of griffe){hb.setFromObject(h);if(bb.intersectsBox(hb))copBad++;}}}
 ok(copBad===0,'COP-Panel ∩ Handlauf über 6 Presets: '+copBad+' Schnitte (Lücke greift)');}
{Object.assign(A.P,A.PRESETS['Autoaufzug']);A.applyKultur(A.P.kultur);A.rebuild();A.simSchritt(1/60);
 const D3=A.DER();const vorn=[],hinten=[];
 for(const d of A.landDoors())(d.L.position.z>0?vorn:hinten).push(d);
 const fV=(A.P.schachtT/2-0.045-0.017)-(D3.zK+A.P.kabT/2-0.045+0.015);
 const fH=(D3.zK-A.P.kabT/2+0.045-0.015)-(-A.P.schachtT/2+0.045+0.017);
 ok(vorn.length===A.P.etagen&&hinten.length===A.P.etagen&&Math.abs(fV-fH)<0.002&&fV>0.02&&fV<0.10,
   'Durchlader-Szene: Türblatt-Luftspalt vorn '+(fV*1000).toFixed(0)+' mm = hinten '+(fH*1000).toFixed(0)+' mm — symmetrisch');}
{Object.assign(A.P,A.PRESETS['Personenlift']);A.applyKultur(A.P.kultur);A.rebuild();A.simSchritt(1/60);
 const sichtbar=()=>{let c=0;for(const root of A.LREG.haut)root.traverse(o=>{if(o.isMesh&&o.visible&&o.geometry.type==='SphereGeometry'&&Math.abs(o.position.x+Math.min(A.DER().tEff/2+0.30,A.P.schachtB/2-0.06))<0.01)c++;});return c;};
 const w0=sichtbar();
 A.enterRide();A.simSchritt(1/60);const f1=sichtbar();A.exitRide();A.simSchritt(1/60);const w1=sichtbar();
 ok(w0===0&&f1>0&&w1===0,'Ampeln: Werkstatt 0 sichtbar · Fahrt '+f1+' sichtbar · zurück 0 — Ruhe hergestellt');}

console.log('\n── B16 · FAHRKURVE — simSchritt gegen die ruckbegrenzte Theorie, reine Bewegzeit ──');
function fahrzeit(preset,zielEtage){
  Object.assign(A.P,A.PRESETS[preset]);A.applyKultur(A.P.kultur);A.rebuild();A.simSchritt(1/60);
  A.enterRide();A.callFloor(zielEtage);
  let n=0,steps=0,bewegt=false,letzte=0;                                   // Messfenster: |v| > 50 mm/s — beide Raender liegen
  while(steps<6000){const y0=A.lift.y;A.simSchritt(1/60);steps++;          //   in der J-Rampe und werden der Theorie exakt abgezogen
    if(Math.abs(A.lift.y-y0)>50/60000){if(!bewegt){bewegt=true;n=0;}n++;letzte=n;}
    else if(bewegt&&Math.abs(A.lift.y-A.DER().floors[zielEtage])<0.02)break;}
  A.exitRide();A.lift.y=0;A.lift.target=0;A.lift.v=0;A.rebuild();
  return letzte/60;}
function randkorr(p){return 2*Math.sqrt(0.1/p.ruck);}                       // v=J·t²/2 → t(50 mm/s) je Flanke
{const t1=fahrzeit('Personenlift',1);const p1=A.PRESETS['Personenlift'];
 const th1=p1.geschossH/p1.geschw+p1.geschw/p1.beschl+p1.beschl/p1.ruck-randkorr(p1);
 // Ein Massstab fuer alle drei Faelle: 0,25 s — die geblendete Endbahn ersetzt die letzte A/J-Ausrampe (systematisch ~ −0,2 s, gemessen)
 ok(Math.abs(t1-th1)<0.25,'Personenlift 1 Etage: sim '+t1.toFixed(2)+' s vs Theorie '+th1.toFixed(2)+' s (|Δ|='+(Math.abs(t1-th1)*1000).toFixed(0)+' ms)');
 const t2=fahrzeit('Express',3);const p2=A.PRESETS['Express'];
 const th2=3*p2.geschossH/p2.geschw+p2.geschw/p2.beschl+p2.beschl/p2.ruck-randkorr(p2);
 ok(Math.abs(t2-th2)<0.25,'Express 3 Etagen: sim '+t2.toFixed(2)+' s vs Theorie '+th2.toFixed(2)+' s (|Δ|='+(Math.abs(t2-th2)*1000).toFixed(0)+' ms)');
 const t3=fahrzeit('Express',1);const b3=p2.beschl*p2.beschl/p2.ruck;                       // DREIECK: vmax wird nie erreicht —
 const vp=(-b3+Math.sqrt(b3*b3+4*p2.beschl*p2.geschossH))/2;                               //   Spitze und Zeit geschlossen
 const th3=2*(vp/p2.beschl+p2.beschl/p2.ruck)-randkorr(p2);
 ok(Math.abs(t3-th3)<0.25,'Express 1 Etage (Dreieck, vp='+vp.toFixed(2)+' m/s): sim '+t3.toFixed(2)+' s vs Theorie '+th3.toFixed(2)+' s (|Δ|='+(Math.abs(t3-th3)*1000).toFixed(0)+' ms)');}


console.log('\n── B17 · TÜR-VERRIEGELUNG — Überlast im Flug darf die Tür nicht öffnen (Fuzz-Befund Ep18) ──');
{Object.assign(A.P,A.PRESETS['Personenlift']);A.applyKultur(A.P.kultur);A.rebuild();
 A.enterRide();for(let i=0;i<40;i++)A.simSchritt(1/60);
 A.callFloor(3);let w17=0;while(A.lift.state!=='fahre'&&w17<900){A.simSchritt(1/60);w17++;}
 const fahre=A.lift.state==='fahre';A.P.zuladung=120;A.callFloor(1);
 let offen=false;for(let i=0;i<30;i++){A.simSchritt(1/60);if(A.door01()>0.02)offen=true;}
 ok(fahre&&!offen,'Überlast-Ruf bei voller Fahrt: Tür bleibt verriegelt (door01='+A.door01().toFixed(2)+')');
 A.P.zuladung=35;A.exitRide();A.lift.y=0;A.lift.target=0;A.lift.v=0;A.lift.state='idle';A.rebuild();}
console.log('\n══ BAU-GATE: '+(checks-fails)+' / '+checks+' bestanden ══');
process.exit(fails?1:0);
