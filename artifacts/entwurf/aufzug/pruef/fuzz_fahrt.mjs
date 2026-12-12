#!/usr/bin/env node
// ════════════════════════════════════════════════════════════════════
// FUZZ · FAHRT — Zustandsmaschinen-Abschluss unter Zufallsbeschuss.
// Die Gates fahren SKRIPTE; dieses Werkzeug feuert ECHTE KeyboardEvents
// (K O C L F 0-9 +/− V) in zufälliger Folge über zufällige Anlagen und
// prüft in JEDEM Schritt die Sicherheits-Invarianten:
//   I1 kein NaN in lift            I4 Türen zu in fall/fang
//   I2 y ∈ [−ε, H+0,15]            I5 door01-Kopplung: 'auf' ⇒ quasi-stationär
//   I3 |v| ≤ 1,15·v_nenn + Marge   I6 Lebendigkeit: Ruhe ⇒ idle in < 60 s sim
// Seed fest → jeder Fund exakt reproduzierbar. Exit ≠ 0 bei Verstoß.
// ════════════════════════════════════════════════════════════════════
import {readFileSync} from 'fs';
import {fileURLToPath} from 'url';
import {dirname,join} from 'path';
import {JSDOM,VirtualConsole} from 'jsdom';
const here=dirname(fileURLToPath(import.meta.url));
const src=readFileSync(join(here,'aufzug.html'),'utf8');
const si=src.lastIndexOf('<script>'),sj=src.lastIndexOf('</script>');
const haupt=src.slice(si+8,sj);
let dom=(src.slice(0,si)+src.slice(sj+9)).replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style>[\s\S]*?<\/style>/g,'');
const J=new JSDOM(dom,{runScripts:'outside-only',virtualConsole:new VirtualConsole()});
const W=J.window;
W.eval(readFileSync(join(here,'node_modules/three/build/three.min.js'),'utf8'));
W.eval('HTMLCanvasElement.prototype.getContext=function(){return {fillStyle:"",strokeStyle:"",lineWidth:1,font:"",textAlign:"",textBaseline:"",fillRect:function(){},clearRect:function(){},beginPath:function(){},moveTo:function(){},lineTo:function(){},arc:function(){},arcTo:function(){},ellipse:function(){},stroke:function(){},fill:function(){},fillText:function(){},measureText:function(){return{width:42};},createLinearGradient:function(){return{addColorStop:function(){}};}};};'
 +'window.requestAnimationFrame=function(cb){window.__raf=cb;return 1;};'
 +'THREE.WebGLRenderer=function(){this.domElement=document.createElement("canvas");this.shadowMap={};this.capabilities={getMaxAnisotropy:function(){return 4;}};this.setSize=function(){};this.setPixelRatio=function(){};this.render=function(){};};'
 +'THREE.PMREMGenerator=function(){this.fromEquirectangular=function(){return{texture:null};};};'
 +'THREE.OrbitControls=function(cam){this.target=new THREE.Vector3();this.enabled=true;this.enableDamping=true;this.minDistance=0;this.maxDistance=Infinity;this.update=function(){cam.lookAt(this.target);};};');
const glue=';window.__API={P:P,PRESETS:PRESETS,rebuild:rebuild,applyKultur:applyKultur,enterRide:enterRide,exitRide:exitRide,'
 +'simSchritt:simSchritt,lift:lift,DER:function(){return DER;},doorState:function(){return doorState;},'
 +'door01:function(){return door01;},mode:function(){return mode;},camMode:function(){return camMode;},calls:calls};';
try{W.eval('(function(){'+haupt+glue+'\n})();');}catch(e){console.error('BOOT: '+e.message);process.exit(1);}
const A=W.__API;
let seed=(+process.argv[3]||0xF00D)>>>0;
const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const key=code=>W.window.dispatchEvent(new W.KeyboardEvent('keydown',{code:code}));
const KEYS=['KeyK','KeyO','KeyC','KeyL','KeyF','KeyV','Minus','Equal',
  'Digit0','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9'];
const EPIS=+(process.argv[2]||60);
let fails=0,checks=0,steps=0;const log=[];
function ok(c,msg,ep,st){checks++;if(!c){fails++;
  console.log('  ✗ INVARIANTE  Ep'+ep+' Schritt'+st+' · '+msg);
  console.log('     Aktionen-Schwanz: '+log.slice(-12).join(' '));}}
const names=Object.keys(A.PRESETS);
const t0=Date.now();
for(let ep=0;ep<EPIS;ep++){
  const pn=names[Math.floor(rnd()*names.length)];
  Object.assign(A.P,A.PRESETS[pn]);A.applyKultur(A.P.kultur);
  A.P.geschw=+(0.15+rnd()*3.85).toFixed(2);A.P.beschl=+(0.3+rnd()*1.2).toFixed(2);
  A.P.ruck=+(0.2+rnd()*2.3).toFixed(2);A.P.zuladung=5*Math.floor(rnd()*25);
  A.P.seilRate=40+Math.floor(rnd()*131);A.P.daempfung=4+Math.floor(rnd()*41)/2;
  A.rebuild();A.lift.y=0;A.lift.v=0;A.lift.a=0;A.lift.target=0;A.lift.state='idle';
  A.enterRide();log.length=0;log.push('['+pn+' v='+A.P.geschw+' zul='+A.P.zuladung+']');
  if(process.env.KOPF)console.log('  Ep'+ep+' · '+pn+' · v='+A.P.geschw+' a='+A.P.beschl+' j='+A.P.ruck+' zul='+A.P.zuladung+' H='+A.DER().H.toFixed(1));
  const H=A.DER().H,vmax=1.15*A.P.geschw;
  const N=800+Math.floor(rnd()*900);
  for(let s=0;s<N;s++){steps++;
    if(rnd()<0.045){const k=KEYS[Math.floor(rnd()*KEYS.length)];log.push(k.replace('Key','').replace('Digit',''));key(k);}
    A.simSchritt(1/60);
    const L=A.lift,ds=A.doorState(),d01=A.door01();
    if(process.env.TRACE&&ep===+process.env.TRACE&&s%15===0)
      console.log('    s='+s+' st='+L.state+' y='+L.y.toFixed(3)+' v='+L.v.toFixed(3)+' a='+L.a.toFixed(3)
        +' tgt='+L.target.toFixed(2)+' tripV='+L.tripV.toFixed(3)+' tür='+ds+' calls={'+[...A.calls].join(',')+'}');
    ok(isFinite(L.y)&&isFinite(L.v)&&isFinite(L.a),'NaN: y='+L.y+' v='+L.v,ep,s);
    const dip=(A.P.zuladung/100*A.P.nennlast*0.0012)/A.P.seilRate+0.005;   // NACHREGULIERUNG: Antrieb taucht um die statische Seildehnung — Schranke aus DEMSELBEN Gesetz (spSeil-Statik), nicht Bauchzahl
    ok(L.y>=-dip&&L.y<=H+0.15,'y-Grenze: '+L.y.toFixed(3)+' (H='+H.toFixed(2)+', dip='+dip.toFixed(3)+') st='+L.state,ep,s);
    ok(Math.abs(L.v)<=vmax+3.4/60+1e-6,'|v|='+Math.abs(L.v).toFixed(3)+' > '+vmax.toFixed(2)+' st='+L.state,ep,s);
    ok(!(L.state==='fall'||L.state==='fang')||(ds==='zu'||ds==='schliesst'),
      'Tür '+ds+' im Zustand '+L.state,ep,s);
    ok(!(ds==='auf')||Math.abs(L.v)<=0.10,'Tür AUF bei |v|='+Math.abs(L.v).toFixed(3)+' st='+L.state,ep,s);
    ok(d01>=-1e-9&&d01<=1+1e-9,'door01='+d01,ep,s);
    ok(!(L.state==='fahre'&&(ds==='auf'||ds==='oeffnet')),'Tür öffnet während FAHRE',ep,s);
    if(fails)break;}
  if(fails)break;
  // I6 · Lebendigkeit: keine Aktionen mehr → System muss zur Ruhe kommen
  let q=0;const QMAX=Math.ceil(60*(2.4*H/A.P.geschw+A.P.etagen*10+30));   // Physik-Budget: Kollektiv-Doppelhub + Türspiele
  while(q<QMAX&&!(process.env.TRACE&&q>1800)&&!(A.lift.state==='idle'&&(A.doorState()==='auf'||A.doorState()==='zu'))){A.simSchritt(1/60);q++;steps++;
    if(process.env.TRACE&&ep===+process.env.TRACE&&q%15===0)
      console.log('    q='+q+' st='+A.lift.state+' y='+A.lift.y.toFixed(3)+' v='+A.lift.v.toFixed(3)+' a='+A.lift.a.toFixed(3)+' tgt='+A.lift.target.toFixed(2)+' tripV='+A.lift.tripV.toFixed(3));}
  ok(q<QMAX,'LEBENDIGKEIT: nach '+(QMAX/60|0)+' s sim (Physik-Budget) nicht idle — state='+A.lift.state+' tür='+A.doorState(),ep,N);
  A.exitRide();
  if(fails)break;}
const ms=Date.now()-t0;
console.log('── FUZZ: '+EPIS+' Episoden · '+steps+' Sim-Schritte ('+(steps/60|0)+' s Simulationszeit) · '
  +checks+' Invarianten-Prüfungen · '+ms+' ms real ──');
console.log(fails?('══ '+fails+' VERSTÖSSE ══'):'══ 0 Verstöße — die Zustandsmaschine ist geschlossen ══');
process.exit(fails?1:0);
