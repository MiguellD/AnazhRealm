// REPRO: Überlast-Zweig öffnet Tür während FAHRE (am Original)
import {readFileSync} from 'fs';
import {JSDOM,VirtualConsole} from 'jsdom';
const F=process.argv[2];
const src=readFileSync(F,'utf8');
const si=src.lastIndexOf('<script>'),sj=src.lastIndexOf('</script>');
const haupt=src.slice(si+8,sj);
let dom=(src.slice(0,si)+src.slice(sj+9)).replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style>[\s\S]*?<\/style>/g,'');
const J2=new JSDOM(dom,{runScripts:'outside-only',virtualConsole:new VirtualConsole()});
const W=J2.window;
W.eval(readFileSync('/home/claude/aufzug/node_modules/three/build/three.min.js','utf8'));
W.eval('HTMLCanvasElement.prototype.getContext=function(){return {fillStyle:"",strokeStyle:"",lineWidth:1,font:"",textAlign:"",textBaseline:"",fillRect:function(){},clearRect:function(){},beginPath:function(){},moveTo:function(){},lineTo:function(){},arc:function(){},arcTo:function(){},ellipse:function(){},stroke:function(){},fill:function(){},fillText:function(){},measureText:function(){return{width:42};},createLinearGradient:function(){return{addColorStop:function(){}};}};};window.requestAnimationFrame=function(cb){window.__raf=cb;return 1;};THREE.WebGLRenderer=function(){this.domElement=document.createElement("canvas");this.shadowMap={};this.capabilities={getMaxAnisotropy:function(){return 4;}};this.setSize=function(){};this.setPixelRatio=function(){};this.render=function(){};};THREE.PMREMGenerator=function(){this.fromEquirectangular=function(){return{texture:null};};};THREE.OrbitControls=function(cam){this.target=new THREE.Vector3();this.enabled=true;this.update=function(){cam.lookAt(this.target);};};');
const glue=';window.__API={P:P,PRESETS:PRESETS,rebuild:rebuild,applyKultur:applyKultur,enterRide:enterRide,callFloor:callFloor,simSchritt:simSchritt,lift:lift,doorState:function(){return doorState;},door01:function(){return door01;}};';
W.eval('(function(){'+haupt+glue+'\n})();');
const A=W.__API;
Object.assign(A.P,A.PRESETS['Personenlift']);A.applyKultur(A.P.kultur);A.rebuild();
A.enterRide();for(let i=0;i<40;i++)A.simSchritt(1/60);
A.callFloor(3);let w=0;while(A.lift.state!=='fahre'&&w<900){A.simSchritt(1/60);w++;}   // ehrlich: BIS zur Fahrt steppen
const s1=A.lift.state,d1=A.doorState();
A.P.zuladung=120;A.callFloor(1);                               // Überlast im Flug + Ruf
let offen=false;for(let i=0;i<30;i++){A.simSchritt(1/60);if(A.door01()>0.02)offen=true;}
console.log('   Datei: '+F.split('/').slice(-2).join('/'));
console.log('   vor Ruf: state='+s1+' tür='+d1+'  → nach Überlast-Ruf: door01='+A.door01().toFixed(2)+' state='+A.lift.state);
console.log(offen?'   ✗ TÜR ÖFFNET WÄHREND FAHRE (Loch bestätigt)':'   ✓ Tür bleibt zu');
