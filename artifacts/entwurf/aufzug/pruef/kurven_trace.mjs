#!/usr/bin/env node
// A/B-TRACER: Kurzhub-Fahrkurve (t,y,v) → CSV. Aufruf: node kurven_trace.mjs <datei> <out.csv> [sek]
import {readFileSync,writeFileSync} from 'fs';
import {JSDOM,VirtualConsole} from 'jsdom';
const F=process.argv[2],OUT=process.argv[3],SEK=+(process.argv[4]||60);
const src=readFileSync(F,'utf8');
const si=src.lastIndexOf('<script>'),sj=src.lastIndexOf('</script>');
const haupt=src.slice(si+8,sj);
let dom=(src.slice(0,si)+src.slice(sj+9)).replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style>[\s\S]*?<\/style>/g,'');
const J2=new JSDOM(dom,{runScripts:'outside-only',virtualConsole:new VirtualConsole()});
const W=J2.window;
W.eval(readFileSync('/home/claude/aufzug/node_modules/three/build/three.min.js','utf8'));
W.eval('HTMLCanvasElement.prototype.getContext=function(){return {fillStyle:"",strokeStyle:"",lineWidth:1,font:"",textAlign:"",textBaseline:"",fillRect:function(){},clearRect:function(){},beginPath:function(){},moveTo:function(){},lineTo:function(){},arc:function(){},arcTo:function(){},ellipse:function(){},stroke:function(){},fill:function(){},fillText:function(){},measureText:function(){return{width:42};},createLinearGradient:function(){return{addColorStop:function(){}};}};};window.requestAnimationFrame=function(cb){window.__raf=cb;return 1;};THREE.WebGLRenderer=function(){this.domElement=document.createElement("canvas");this.shadowMap={};this.capabilities={getMaxAnisotropy:function(){return 4;}};this.setSize=function(){};this.setPixelRatio=function(){};this.render=function(){};};THREE.PMREMGenerator=function(){this.fromEquirectangular=function(){return{texture:null};};};THREE.OrbitControls=function(cam){this.target=new THREE.Vector3();this.enabled=true;this.update=function(){cam.lookAt(this.target);};};');
const glue=';window.__API={P:P,PRESETS:PRESETS,rebuild:rebuild,applyKultur:applyKultur,enterRide:enterRide,callFloor:callFloor,simSchritt:simSchritt,lift:lift,doorState:function(){return doorState;}};';
W.eval('(function(){'+haupt+glue+'\n})();');
const A=W.__API;
Object.assign(A.P,A.PRESETS['Express']);A.applyKultur(A.P.kultur);
A.P.geschw=1.65;A.P.beschl=1.33;A.P.ruck=0.42;A.rebuild();
A.enterRide();for(let i=0;i<40;i++)A.simSchritt(1/60);
A.callFloor(1);
let rows=['t;y;v'],t=0,fahrBeg=-1;
while(A.lift.state!=='fahre'&&t<15){A.simSchritt(1/60);t+=1/60;}
fahrBeg=t;
for(let s=0;s<SEK*60;s++){rows.push(((t-fahrBeg).toFixed(4))+';'+A.lift.y.toFixed(5)+';'+A.lift.v.toFixed(5));
  A.simSchritt(1/60);t+=1/60;
  if(A.lift.state==='idle'&&Math.abs(A.lift.y-3.8)<0.01&&(t-fahrBeg)>1){rows.push(((t-fahrBeg).toFixed(4))+';'+A.lift.y.toFixed(5)+';'+A.lift.v.toFixed(5));break;}}
writeFileSync(OUT,rows.join('\n'));
console.log('   '+F.split('/').pop()+' → '+OUT+' · '+(rows.length-1)+' Punkte · Ende-Status '+A.lift.state+' y='+A.lift.y.toFixed(3));
