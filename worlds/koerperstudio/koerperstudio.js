const params=Object.assign({},window.__koerperCore.START_PARAMS);   // START-GESTALT — lebt seit W-A6 im Kern ../../koerper-core.js (EINE Quelle, sha256-Beleg im Wellen-Bericht); die UI mutiert den Klon
const parts={};const base={};var emoMode='idle';
function PD(kp,kd){this.target=0;this.current=0;this.vel=0;this.kp=kp;this.kd=kd;}
PD.prototype.update=function(dt){var f=(this.target-this.current)*this.kp-this.vel*this.kd;this.vel+=f*dt;this.current+=this.vel*dt;return this.current;};
var physBase={headY:{kp:28,kd:4.5},headX:{kp:28,kd:4.5},headZ:{kp:12,kd:2.5},spineY:{kp:30,kd:4.5},spineX:{kp:28,kd:4.5},spineZ:{kp:15,kd:3},chestY:{kp:45,kd:6},breath:{kp:38,kd:5},armLY:{kp:42,kd:6},armRY:{kp:42,kd:6},armLZ:{kp:48,kd:7},armRZ:{kp:48,kd:7},armLX:{kp:36,kd:5},armRX:{kp:36,kd:5},elbowL:{kp:65,kd:9},elbowR:{kp:65,kd:9},hipLY:{kp:40,kd:5.5},hipRY:{kp:40,kd:5.5},hipLX:{kp:45,kd:6},hipRX:{kp:45,kd:6},hipLZ:{kp:28,kd:4},hipRZ:{kp:28,kd:4},kneeL:{kp:70,kd:9},kneeR:{kp:70,kd:9},ankleL:{kp:55,kd:7},ankleR:{kp:55,kd:7},bicepR:{kp:55,kd:8},bicepL:{kp:55,kd:8},quadR:{kp:48,kd:6},quadL:{kp:48,kd:6},bodyX:{kp:32,kd:5},bodyZ:{kp:22,kd:4}};
const phys={};for(var pk in physBase)phys[pk]=new PD(physBase[pk].kp,physBase[pk].kd);
var bodyPhys={y:0,vy:0};var fistState={l:0,r:0};var palmState={l:0,r:0};var groundSmooth=0;
// DIE PROPORTIONEN DES STUDIO-RIGS (die Beine des PD-Rigs, der Stand): labProportionen ist Kern-Pflicht — ein fehlendes Feld
// bricht laut (die Loomis-Literale des kalten Kerns fielen mit w4-koerper-park)
let _LP=window.__koerperCore.labProportionen();
['H','thighLen','calfLen','footBelowAnkle','trochanterY','standYWalkMul','standYRunMul'].forEach(function(k){if(!isFinite(_LP[k]))throw new Error('Kern-Pflicht: koerper labProportionen.'+k);});
let _H=_LP.H,L1=_LP.thighLen,L2=_LP.calfLen,footBelowAnkle=_LP.footBelowAnkle,standYBase=-(_LP.trochanterY-footBelowAnkle),standYWalk=standYBase*_LP.standYWalkMul,standYRun=standYBase*_LP.standYRunMul;
function solveIK(ty,tz,l1,l2){var d=Math.sqrt(ty*ty+tz*tz);d=Math.max(Math.abs(l1-l2)+0.001,Math.min(d,l1+l2-0.001));var c=(d*d-l1*l1-l2*l2)/(2*l1*l2);c=Math.max(-1,Math.min(1,c));var kr=Math.acos(c);var hb=-Math.atan2(tz,-ty);var g=Math.atan2(l2*Math.sin(kr),l1+l2*Math.cos(kr));return{hip:hb-g,knee:kr};}
function ankleYFromAngles(hx,kr){return -(L1+L2*Math.cos(kr))*Math.cos(hx)+L2*Math.sin(kr)*Math.sin(hx);}
// DAS EINE GANG-GESETZ (K07): Takt, Fussweg, Tastgrad und Hub aus tetrapoda gangSchritt/gangFuss mit der Zweibeiner-Zeile
// koerper-core fx.bewegung.gang -- dieselbe Formel, nach der Spieler, Peer, Bewohner und die Tiere gehen. Die Buehne traegt
// die Schwere der Welt im Mass des Gusses (G_BUEHNE, Einheiten/s^2: die Erd-Schwere LEIB.sprung.refG durch den Massstab der
// Gelenk-Einheit): die Froude-Zahl misst v gegen sie und die gebaute Beinlaenge wie in der Welt; vMax faellt (die Buehne kennt
// keine Lage-Spruenge). Fail-closed: ohne Kern kein Gang (kein Lab-Literal). Die Arcade-Schwere 44 fiel mit w4-koerper-park.
var G_BUEHNE=window.__koerperCore.LEIB.sprung.refG/window.__koerperCore.leibMassstab();
var _TC=window.__tetrapodaCore,_GZ0=window.__koerperCore.bewegung&&window.__koerperCore.bewegung.gang;
// jedes Feld der Zeile ist Pflicht (fehlt eines, faehrt kein stiller Tier-Gang); das Becken traegt tetrapoda gangBecken
if(!_TC||typeof _TC.gangSchritt!=='function'||typeof _TC.gangFuss!=='function'||typeof _TC.gangBecken!=='function'||typeof _TC.gangReich!=='function'||typeof _TC.gangPhaseHaelt!=='function'||!_GZ0||!['schrittBasis','schrittFroude','tastgrad','tastgradLauf','laufFroude','maxWinkel','hub','hubLauf','hubForm','beckenHub','rollWinkel','fersenAb','ballen','knoechel','ferse','fersenWinkel','fersenFlach'].every(function(k){return isFinite(_GZ0[k]);}))throw new Error('Kern-Pflicht: tetrapoda gangSchritt/gangFuss/gangBecken/gangReich/gangPhaseHaelt + koerper fx.bewegung.gang');
var _GZ=Object.assign({},_GZ0,{g:G_BUEHNE,vMax:Infinity});
function gangGesetz(v,Lg){var gs=_TC.gangSchritt(v,Lg,_GZ);return{cad:gs.omega/(2*Math.PI),omega:gs.omega,S:gs.S,tast:gs.tast,hubE:gs.hub*Lg};}
// der Fuss zur Studio-Phase ph (0..1, der Stand zuerst): die Phase des Gesetzes beginnt mit dem Schwung; cs = die Skala
// des Leibs (Welt-Einheiten je Gelenk-Einheit), Rk = die Reichweite der Kette (gangReich) im Gelenk-Mass. Der Fuss rollt
// im spaeten Stand ueber den Ballen (tetrapoda gangRolle wie in der Welt): heb hebt den Knoechel, roll kippt die Sohle --
// vorher drehte ein zweites Modell (anklePhase) den Knoechel nach eigener Kurve, ohne dass das Becken davon wusste.
function gangFussStudio(ph,gs,sY,cs,Rk){var f=_TC.gangFuss(2*Math.PI*((ph+1-gs.tast)%1),gs.S,gs.tast,_GZ,Rk*cs,_TC.gangReich(L1+L2)*cs);return{y:sY+f.hub*gs.hubE/cs+f.heb/cs,z:f.dz/cs,heb:f.heb/cs,roll:f.roll};}
// der Ruhe-Stand des Studios aus MOTION.idle (Kern-Pflicht: das Literal des kalten Kerns fiel mit w4-koerper-park)
if(!window.__koerperCore.MOTION||!window.__koerperCore.MOTION.idle)throw new Error('Kern-Pflicht: koerper MOTION.idle');
// DAS TEMPO DES GANGS im Studio (Einheiten/s): das Gesetz der Welt — Gehen und Sprint der Seele (leibWerte der Dials) durch den
// Massstab; die Arcade-Tempi (NINJA_FEEL 6 / 10,5 / 18) fielen mit w4-koerper-park
// der Gang des Labors (huelle12 8.12., das Fach der Hülle `gangFach`, derselbe Regler wie Tier und Garage): ein Tempo in m/s über 0
// trägt Schritt und Lauf, 0 das Tempo des Leibs (koerper leibWerte speed · sprintSpeed)
var GANG={tempo:0};
function _tempoStudio(lauf){if(GANG.tempo>0)return GANG.tempo/window.__koerperCore.leibMassstab();var W=window.__koerperCore.leibWerte(params);return (lauf?W.sprintSpeed:W.speed)/window.__koerperCore.leibMassstab();}
var emo={cur:Object.assign({},window.__koerperCore.MOTION.idle),tgt:null,name:'idle',behTimer:0,behType:null,behStart:0,
presets:window.__koerperCore.MOTION,   // BEWEGUNGS-PROFILE — das motion-Feld lebt im Kern (W-A6, EINE Quelle; emo.set kopiert je Wahl)
set:function(name){this.tgt=Object.assign({},this.presets[name]);this.name=name;this.behTimer=0;this.behType=null;var sY=standYBase;if(name==='run')sY=standYRun;if(name==='fear')sY=standYBase*0.96;if(name==='sad')sY=standYBase*0.99;if(name!=='run'&&name!=='fight'&&name!=='pwalk'&&name!=='slide'){var zL=0,zR=0;var ikL=solveIK(sY,zL,L1,L2),ikR=solveIK(sY,zR,L1,L2);this.tgt.hipLX=ikL.hip;this.tgt.hipRX=ikR.hip;this.tgt.kneeL=ikL.knee;this.tgt.kneeR=ikR.knee;}},
update:function(dt,t){if(!this.tgt)return;var c=this.cur,g=this.tgt,l=1-Math.exp(-3.1*dt);var keys=['headY','headX','headZ','spineY','spineX','spineZ','bodyX','bodyZ','armL','armR','armLX','armRX','elbowL','elbowR','hipLX','hipRX','hipLZ','hipRZ','kneeL','kneeR','breath','sway','freq','kpMul','irisSpeed','blinkRate'];for(var i=0;i<keys.length;i++)c[keys[i]]+=(g[keys[i]]-c[keys[i]])*l;this.behTimer+=dt;if(this.name==='idle'){var ib=['walk','walk','walk','lookaround','shift','breathe','glance','headtilt'];if(this.behTimer>2.5+Math.random()*3){this.behTimer=0;this.behType=ib[Math.floor(Math.random()*ib.length)];this.behStart=t;}}else if(this.name==='joy'){var jb=['dance','dance','jump','wave','spin','bounce','clap'];if(this.behTimer>2+Math.random()*2.5){this.behTimer=0;this.behType=jb[Math.floor(Math.random()*jb.length)];this.behStart=t;}}else if(this.name==='sad'){var sb=['wipetear','sigh','lookdown','droop','wilt'];if(this.behTimer>4+Math.random()*3){this.behTimer=0;this.behType=sb[Math.floor(Math.random()*sb.length)];this.behStart=t;}}else if(this.name==='angry'){var ab=['shout','clench','lunge','stomp','pound','glare'];if(this.behTimer>1.5+Math.random()*2){this.behTimer=0;this.behType=ab[Math.floor(Math.random()*ab.length)];this.behStart=t;}}else if(this.name==='fear'){var fb=['shrink','tremble','cower','flinch','cringe'];if(this.behTimer>1.2+Math.random()*1.5){this.behTimer=0;this.behType=fb[Math.floor(Math.random()*fb.length)];this.behStart=t;}}else if(this.name==='run'){this.behType='running';}else if(this.name==='pwalk'){this.behType='pwalking';}else if(this.name==='slide'){this.behType='sliding';}else if(this.name==='fight'){var fb2=['jab','cross','hook','guard','dodge','kick','combo'];if(this.behTimer>0.5+Math.random()*1.0){this.behTimer=0;this.behType=fb2[Math.floor(Math.random()*fb2.length)];this.behStart=t;}}else if(this.name==='showcase'){this.behType='showcase';}},
getBeh:function(t){var m={headY:0,headX:0,headZ:0,spineY:0,spineX:0,spineZ:0,bodyX:0,bodyZ:0,armL:0,armR:0,armLX:0,armRX:0,elbowL:0,elbowR:0,hipLX:0,hipRX:0,hipLZ:0,hipRZ:0,kneeL:0,kneeR:0,ankleL:0,ankleR:0,breathBoost:1,jumpY:0,tensionBoost:0,mouthBoost:0,browBoost:0};var pt;function guardBase(m){var ikL=solveIK(standYBase,0.2,L1,L2),ikR=solveIK(standYBase,-0.2,L1,L2);m.armRZ=0.1;m.armLZ=0.1;m.armRX=-0.45;m.armLX=-0.45;m.elbowR=1.35;m.elbowL=1.35;m.hipLX=ikL.hip;m.hipRX=ikR.hip;m.hipLZ=-0.12;m.hipRZ=0.12;m.kneeR=ikR.knee;m.kneeL=ikL.knee;m.ankleR=0.05;m.ankleL=0.05;}
if(this.behType==='walk'){var gs=gangGesetz(_tempoStudio(false),L1+L2),ph=(t*gs.cad)%1.0,pL=ph,pR=(ph+0.5)%1.0;var fL=gangFussStudio(pL,gs,standYWalk,1,_TC.gangReich(L1+L2)),fR=gangFussStudio(pR,gs,standYWalk,1,_TC.gangReich(L1+L2));var ikL=solveIK(fL.y,fL.z,L1,L2),ikR=solveIK(fR.y,fR.z,L1,L2);m.hipLX=ikL.hip;m.kneeL=ikL.knee;m.ankleL=fL.roll;m.hipRX=ikR.hip;m.kneeR=ikR.knee;m.ankleR=fR.roll;m.armLX=Math.cos(ph*2*Math.PI)*0.3;m.armRX=-Math.cos(ph*2*Math.PI)*0.3;m.elbowL=0.15+Math.abs(Math.cos(ph*2*Math.PI))*0.1;m.elbowR=0.15+Math.abs(Math.cos(ph*2*Math.PI+Math.PI))*0.1;m.spineY=Math.cos(ph*2*Math.PI)*0.05;m.bodyZ=Math.cos(ph*2*Math.PI+Math.PI/2)*0.02;m.jumpY=Math.abs(Math.sin(ph*2*Math.PI))*0.02;m.breathBoost=1.3;m.headY=Math.sin(ph*Math.PI)*0.04;m.tensionBoost=0.15;return m;}
if(this.behType==='running'){var gs=gangGesetz(_tempoStudio(true),L1+L2),ph=(t*gs.cad)%1.0,pL=ph,pR=(ph+0.5)%1.0;var fL=gangFussStudio(pL,gs,standYRun,1,_TC.gangReich(L1+L2)),fR=gangFussStudio(pR,gs,standYRun,1,_TC.gangReich(L1+L2));var ikL=solveIK(fL.y,fL.z,L1,L2),ikR=solveIK(fR.y,fR.z,L1,L2);m.hipLX=ikL.hip;m.kneeL=ikL.knee;m.ankleL=fL.roll;m.hipRX=ikR.hip;m.kneeR=ikR.knee;m.ankleR=fR.roll;var aS=Math.cos(ph*2*Math.PI);m.armLX=aS*1.25;m.armRX=-aS*1.25;m.armR=0.12;m.armL=0.12;m.elbowL=1.4+Math.max(0,aS)*0.55;m.elbowR=1.4+Math.max(0,-aS)*0.55;m.spineY=aS*0.26;m.headY=-aS*0.14;m.spineX=0.30;m.spineZ=aS*0.05;m.bodyX=0.18;m.bodyZ=-aS*0.06;m.jumpY=Math.pow(Math.abs(Math.sin(ph*2*Math.PI)),0.65)*0.30;m.breathBoost=2.0;m.headX=-0.08;m.tensionBoost=0.55;return m;}
if(this.behType==='pwalking'){var gs=gangGesetz(_tempoStudio(false),L1+L2),ph=(t*gs.cad)%1.0,pL=ph,pR=(ph+0.5)%1.0;var fL=gangFussStudio(pL,gs,standYBase,1,_TC.gangReich(L1+L2)),fR=gangFussStudio(pR,gs,standYBase,1,_TC.gangReich(L1+L2));var ikL=solveIK(fL.y,fL.z,L1,L2),ikR=solveIK(fR.y,fR.z,L1,L2);m.hipLX=ikL.hip;m.kneeL=ikL.knee;m.ankleL=fL.roll;m.hipRX=ikR.hip;m.kneeR=ikR.knee;m.ankleR=fR.roll;var aS=Math.cos(ph*2*Math.PI);m.armLX=aS*0.42;m.armRX=-aS*0.42;m.armR=0.04;m.armL=0.04;m.elbowL=0.32+Math.max(0,aS)*0.15;m.elbowR=0.32+Math.max(0,-aS)*0.15;m.spineY=aS*0.09;m.headY=-aS*0.05;m.spineZ=aS*0.035;m.spineX=0.05;m.bodyX=0.04;m.bodyZ=-aS*0.035;m.jumpY=Math.pow(Math.abs(Math.sin(ph*2*Math.PI)),0.8)*0.055;m.breathBoost=1.3;m.headX=-0.03;m.tensionBoost=0.12;return m;}
if(this.behType==='sliding'){m.hipRX=-0.55;m.kneeR=0.35;m.ankleR=0.18;m.hipLX=0.15;m.kneeL=1.75;m.ankleL=0.1;m.spineX=0.34;m.bodyX=0.20;m.spineY=0.12;m.spineZ=0.06;m.armRX=0.55;m.armLX=-0.30;m.armR=0.22;m.armL=0.16;m.elbowR=0.85;m.elbowL=0.55;m.headX=-0.30;m.headY=-0.06;m.breathBoost=1.5;m.tensionBoost=0.6;return m;}
if(this.behType==='dance'){pt=t-this.behStart;if(pt>5){this.behType=null;return m;}var dT=pt*2.8;m.hipLZ=Math.sin(dT)*0.1;m.hipRZ=-Math.sin(dT)*0.1;m.bodyZ=Math.sin(dT)*0.08;m.spineY=Math.sin(dT*0.5)*0.1;m.spineZ=Math.sin(dT)*0.04;m.armL=0.3+Math.sin(dT)*0.2;m.armR=0.3-Math.sin(dT)*0.2;m.armLX=-0.2+Math.sin(dT*0.7)*0.15;m.armRX=-0.2+Math.sin(dT*0.7+Math.PI)*0.15;m.elbowL=0.4+Math.sin(dT*1.3)*0.2;m.elbowR=0.4+Math.sin(dT*1.3+Math.PI)*0.2;m.kneeL=0.1+Math.abs(Math.sin(dT))*0.1;m.kneeR=0.1+Math.abs(Math.sin(dT+Math.PI))*0.1;m.jumpY=Math.abs(Math.sin(dT*2))*0.03;m.mouthBoost=0.1;m.headY=Math.sin(dT*0.7)*0.1;m.headZ=Math.sin(dT)*0.04;return m;}
if(this.behType==='wipetear'){pt=(t-this.behStart)/4;if(pt>=1){this.behType=null;return m;}if(pt<0.2){var i=pt/0.2;m.armR=0.35*i;m.armRX=-0.45*i;m.elbowR=1.0*i;m.headX=0.15+0.02*i;m.headY=0.02*i;}else if(pt<0.45){var i=(pt-0.2)/0.25;m.armR=0.35;m.armRX=-0.45;m.elbowR=1.0;m.headY=0.02+0.08*i;m.headX=0.17+0.03*i;}else if(pt<0.7){var i=(pt-0.45)/0.25;m.armR=0.35*(1-i);m.armRX=-0.45*(1-i);m.elbowR=1.0*(1-i);m.headY=0.1-0.1*i;m.headX=0.2-0.05*i;}return m;}
if(this.behType==='shout'){pt=t-this.behStart;if(pt>1.8){this.behType=null;return m;}if(pt<0.2){var i=pt/0.2;m.armR=2.0*i;m.armRX=-0.3*i;m.elbowR=0.1*i;m.armL=0.8*i;m.armLX=-0.2*i;m.elbowL=0.3*i;m.headX=-0.05-0.12*i;m.bodyX=-0.04-0.06*i;m.mouthBoost=0.18*i;m.tensionBoost=0.5*i;m.spineX=-0.05*i;}else if(pt<1.2){m.armR=2.0+Math.sin(pt*8)*0.05;m.armRX=-0.3;m.elbowR=0.1;m.armL=0.8;m.armLX=-0.2;m.elbowL=0.3+Math.sin(pt*6)*0.1;m.headX=-0.17;m.bodyX=-0.1;m.mouthBoost=0.18+Math.sin(pt*5)*0.04;m.tensionBoost=0.5;m.browBoost=-0.15;m.spineX=-0.05;}else{var ft=(pt-1.2)/0.6;m.armR=2.0*(1-ft);m.armRX=-0.3*(1-ft);m.elbowR=0.1*(1-ft);m.armL=0.8*(1-ft);m.armLX=-0.2*(1-ft);m.elbowL=0.3*(1-ft);m.headX=-0.17+0.12*ft;m.bodyX=-0.1+0.06*ft;m.mouthBoost=0.18*(1-ft);m.tensionBoost=0.5*(1-ft);m.spineX=-0.05*(1-ft);}return m;}
if(this.behType==='shrink'){pt=(t-this.behStart)/4;if(pt>=1){this.behType=null;return m;}var i=Math.sin(pt*Math.PI);m.spineY=Math.sin(t*2.5)*0.25*i;m.headY=Math.sin(t*2.5)*0.15*i;m.headX=0.08*i+Math.sin(t*4)*0.02;m.spineX=0.06*i;m.bodyZ=Math.sin(t*1.8)*0.03*i;m.bodyX=0.04*i;var sY=standYBase*(1-0.05*i);var ik=solveIK(sY,0,L1,L2);m.kneeL=ik.knee;m.kneeR=ik.knee;m.hipLX=ik.hip;m.hipRX=ik.hip;m.elbowL=0.3+i*0.4;m.elbowR=0.3+i*0.4;m.armLX=0.08*i;m.armRX=0.08*i;m.armL=0.05*i;m.armR=0.05*i;m.tensionBoost=0.2*i;return m;}
if(this.behType==='guard'){pt=(t-this.behStart)/2.0;if(pt>=1){this.behType=null;return m;}guardBase(m);var i=Math.sin(t*3.5);m.kneeR+=i*0.06;m.kneeL-=i*0.06;m.bodyZ=i*0.04;m.spineY=Math.sin(t*2)*0.06;m.headY=Math.sin(t*1.8)*0.04;m.headX=-0.06+Math.sin(t*4)*0.01;return m;}
if(this.behType==='jab'){guardBase(m);pt=t-this.behStart;if(pt>0.32){this.behType=null;return m;}if(pt<0.06){var i=pt/0.06;m.armLX=-0.45-0.55*i;m.elbowL=1.35-1.25*i;m.spineY=0.08*i;m.bodyX=0.03*i;}else if(pt<0.15){m.armLX=-1.0;m.elbowL=0.1;m.spineY=0.08;m.bodyX=0.03;}else{var ft=(pt-0.15)/0.17;m.armLX=-1.0+0.55*ft;m.elbowL=0.1+1.25*ft;m.spineY=0.08*(1-ft);m.bodyX=0.03*(1-ft);}return m;}
if(this.behType==='cross'){guardBase(m);pt=t-this.behStart;if(pt>0.45){this.behType=null;return m;}if(pt<0.09){var i=pt/0.09;m.armRX=-0.45-0.55*i;m.elbowR=1.35-1.25*i;m.spineY=-0.12*i;m.bodyX=0.05*i;}else if(pt<0.2){m.armRX=-1.0;m.elbowR=0.1;m.spineY=-0.12;m.bodyX=0.05;}else{var ft=(pt-0.2)/0.25;m.armRX=-1.0+0.55*ft;m.elbowR=0.1+1.25*ft;m.spineY=-0.12*(1-ft);m.bodyX=0.05*(1-ft);}return m;}
if(this.behType==='hook'){guardBase(m);pt=t-this.behStart;if(pt>0.55){this.behType=null;return m;}if(pt<0.18){var i=pt/0.18;m.armRZ=0.1-0.25*i;m.armRX=-0.45-0.2*i;m.elbowR=1.35-0.15*i;m.spineY=0.1*i;m.bodyZ=0.06*i;}else if(pt<0.3){m.armRZ=-0.15;m.armRX=-0.65;m.elbowR=1.2;m.spineY=0.1;m.bodyZ=0.06;}else{var ft=(pt-0.3)/0.25;m.armRZ=-0.15+0.25*ft;m.armRX=-0.65+0.2*ft;m.elbowR=1.2+0.15*ft;m.spineY=0.1*(1-ft);m.bodyZ=0.06*(1-ft);}return m;}
if(this.behType==='kick'){guardBase(m);pt=t-this.behStart;if(pt>1.2){this.behType=null;return m;}if(pt<0.22){var i=pt/0.22;m.bodyZ=-0.15*i;m.spineX=0.08*i;var kY=standYBase+0.8*i,kZ=-0.2-0.15*i;var ik=solveIK(kY,kZ,L1,L2);m.hipRX=ik.hip;m.kneeR=ik.knee;}else if(pt<0.38){var i=(pt-0.22)/0.16;m.bodyZ=-0.15;m.spineX=0.08;var kY=standYBase+0.6-0.6*i,kZ=-0.35+0.8*i;var ik=solveIK(kY,kZ,L1,L2);m.hipRX=ik.hip;m.kneeR=ik.knee;m.ankleR=0.5*i;}else{var ft=(pt-0.38)/0.82;m.bodyZ=-0.15*(1-ft);m.spineX=0.08*(1-ft);var ikR=solveIK(standYBase,-0.2,L1,L2);m.hipRX=ikR.hip;m.kneeR=ikR.knee;m.ankleR=0.5*(1-ft);}return m;}
if(this.behType==='combo'){guardBase(m);pt=t-this.behStart;if(pt>0.9){this.behType=null;return m;}if(pt<0.1){var i=pt/0.1;m.armLX=-0.45-0.55*i;m.elbowL=1.35-1.25*i;m.spineY=0.08*i;}else if(pt<0.18){m.armLX=-1.0;m.elbowL=0.1;m.spineY=0.08;}else if(pt<0.28){var ft1=(pt-0.18)/0.1;m.armLX=-1.0+0.55*ft1;m.elbowL=0.1+1.25*ft1;m.spineY=0.08*(1-ft1)-0.12*ft1;m.armRX=-0.45-0.55*ft1;m.elbowR=1.35-1.25*ft1;m.bodyX=0.05*ft1;}else if(pt<0.4){m.armLX=-0.45;m.elbowL=1.35;m.spineY=-0.12;m.armRX=-1.0;m.elbowR=0.1;m.bodyX=0.05;}else if(pt<0.55){var ft2=(pt-0.4)/0.15;m.armRX=-1.0+0.55*ft2;m.elbowR=0.1+1.25*ft2;m.spineY=-0.12*(1-ft2);m.bodyX=0.05*(1-ft2);}else{var ft3=(pt-0.55)/0.35;guardBase(m);m.spineY=0.05*(1-ft3);}return m;}
if(this.behType==='dodge'){guardBase(m);pt=(t-this.behStart)/0.55;if(pt>=1){this.behType=null;return m;}m.bodyZ=Math.sin(pt*Math.PI)*0.14;m.spineY=-Math.sin(pt*Math.PI)*0.12;m.headY=-Math.sin(pt*Math.PI)*0.08;return m;}
if(this.behType==='lookaround'){pt=(t-this.behStart)/4.5;if(pt>=1){this.behType=null;return m;}m.headY=Math.sin(pt*Math.PI*2)*0.28;m.headX=Math.sin(pt*Math.PI)*0.04;return m;}
if(this.behType==='shift'){pt=(t-this.behStart)/2.5;if(pt>=1){this.behType=null;return m;}m.bodyZ=Math.sin(pt*Math.PI)*0.04;m.hipLZ=Math.sin(pt*Math.PI)*0.05;m.hipRZ=-Math.sin(pt*Math.PI)*0.05;return m;}
if(this.behType==='breathe'){pt=(t-this.behStart)/3.5;if(pt>=1){this.behType=null;return m;}m.breathBoost=1+Math.sin(pt*Math.PI)*0.8;return m;}
if(this.behType==='glance'){pt=(t-this.behStart)/1.5;if(pt>=1){this.behType=null;return m;}m.headY=Math.sin(pt*Math.PI)*0.18;m.headX=-Math.sin(pt*Math.PI)*0.03;return m;}
if(this.behType==='headtilt'){pt=(t-this.behStart)/3;if(pt>=1){this.behType=null;return m;}m.headZ=Math.sin(pt*Math.PI)*0.08;m.headY=Math.sin(pt*Math.PI*0.5)*0.05;return m;}
if(this.behType==='jump'){pt=t-this.behStart;if(pt>1.0){this.behType=null;return m;}if(pt<0.15){var i=pt/0.15;var jk=solveIK(standYBase*(1-0.12*i),0,L1,L2);m.kneeL=jk.knee;m.kneeR=jk.knee;m.hipLX=jk.hip;m.hipRX=jk.hip;m.bodyX=0.05*i;m.armL=0.3*i;m.armR=0.3*i;}else if(pt<0.55){var ft=(pt-0.15)/0.4;m.jumpY=Math.sin(ft*Math.PI)*0.45;var ext=standYBase*(0.88+0.12*Math.sin(ft*Math.PI));var jk2=solveIK(ext,0,L1,L2);m.kneeL=jk2.knee;m.kneeR=jk2.knee;m.hipLX=jk2.hip;m.hipRX=jk2.hip;m.bodyX=0.03;m.armL=0.4;m.armR=0.4;}else{var lt=(pt-0.55)/0.45;var jk3=solveIK(standYBase*(1-0.08*(1-lt)),0,L1,L2);m.kneeL=jk3.knee;m.kneeR=jk3.knee;m.hipLX=jk3.hip;m.hipRX=jk3.hip;m.bodyX=0.03*(1-lt);m.armL=0.4*(1-lt);m.armR=0.4*(1-lt);}return m;}
if(this.behType==='wave'){pt=(t-this.behStart)/2.5;if(pt>=1){this.behType=null;return m;}m.armR=0.55+Math.sin(pt*Math.PI*8)*0.15;m.armRX=-0.3+Math.sin(pt*Math.PI*8)*0.05;m.elbowR=0.3+Math.sin(pt*Math.PI*8)*0.12;m.headY=Math.sin(pt*Math.PI)*0.1;m.mouthBoost=0.08*Math.sin(pt*Math.PI);return m;}
if(this.behType==='spin'){pt=(t-this.behStart)/2.5;if(pt>=1){this.behType=null;return m;}m.bodyZ=Math.sin(pt*Math.PI*2)*0.12;m.spineY=Math.sin(pt*Math.PI*2)*0.22;m.headY=Math.sin(pt*Math.PI*2)*0.28;m.armL=0.35;m.armR=0.35;return m;}
if(this.behType==='bounce'){pt=t-this.behStart;if(pt>1.5){this.behType=null;return m;}m.jumpY=Math.abs(Math.sin(pt*4.5))*0.1;m.armL=Math.sin(pt*4.5)*0.12;m.armR=-Math.sin(pt*4.5)*0.12;var bk=solveIK(standYBase*(1-0.06*Math.abs(Math.sin(pt*4.5))),0,L1,L2);m.kneeL=bk.knee;m.kneeR=bk.knee;m.hipLX=bk.hip;m.hipRX=bk.hip;m.mouthBoost=0.1;return m;}
if(this.behType==='clap'){pt=t-this.behStart;if(pt>1.5){this.behType=null;return m;}var ci=Math.abs(Math.sin(pt*8));m.armL=0.3+ci*0.15;m.armR=0.3+ci*0.15;m.armLX=-0.3;m.armRX=-0.3;m.elbowL=0.4+ci*0.2;m.elbowR=0.4+ci*0.2;m.mouthBoost=0.1;return m;}
if(this.behType==='sigh'){pt=(t-this.behStart)/4;if(pt>=1){this.behType=null;return m;}m.breathBoost=1+Math.sin(pt*Math.PI)*1.0;m.headX=Math.sin(pt*Math.PI)*0.08;m.bodyX=Math.sin(pt*Math.PI)*0.03;m.spineX=Math.sin(pt*Math.PI)*0.04;return m;}
if(this.behType==='lookdown'){pt=(t-this.behStart)/4.5;if(pt>=1){this.behType=null;return m;}m.headX=Math.sin(pt*Math.PI)*0.2;m.headY=Math.sin(pt*Math.PI*2)*0.05;return m;}
if(this.behType==='droop'){pt=(t-this.behStart)/3.5;if(pt>=1){this.behType=null;return m;}m.spineX=Math.sin(pt*Math.PI)*0.07;m.headX=Math.sin(pt*Math.PI)*0.06;m.bodyX=Math.sin(pt*Math.PI)*0.02;return m;}
if(this.behType==='wilt'){pt=(t-this.behStart)/4;if(pt>=1){this.behType=null;return m;}m.spineX=0.06*Math.sin(pt*Math.PI);m.headX=0.07*Math.sin(pt*Math.PI);m.bodyX=0.03*Math.sin(pt*Math.PI);return m;}
if(this.behType==='clench'){pt=(t-this.behStart)/1.5;if(pt>=1){this.behType=null;return m;}m.tensionBoost=Math.sin(pt*Math.PI)*0.45;m.elbowL=0.15+Math.sin(pt*Math.PI)*0.2;m.elbowR=0.15+Math.sin(pt*Math.PI)*0.2;m.armLX=-0.12*Math.sin(pt*Math.PI);m.armRX=-0.12*Math.sin(pt*Math.PI);return m;}
if(this.behType==='lunge'){pt=t-this.behStart;if(pt>0.9){this.behType=null;return m;}if(pt<0.2){var i=pt/0.2;m.bodyX=0.08*i;m.spineX=0.05*i;m.elbowL=0.15+0.15*i;m.elbowR=0.15+0.15*i;m.tensionBoost=0.4*i;m.armLX=-0.15*i;m.armRX=-0.15*i;}else{var ft=(pt-0.2)/0.7;m.bodyX=0.08*(1-ft);m.spineX=0.05*(1-ft);m.elbowL=0.3-0.15*ft;m.elbowR=0.3-0.15*ft;m.tensionBoost=0.4*(1-ft);m.armLX=-0.15*(1-ft);m.armRX=-0.15*(1-ft);}return m;}
if(this.behType==='glare'){pt=(t-this.behStart)/2.5;if(pt>=1){this.behType=null;return m;}m.headX=-Math.sin(pt*Math.PI)*0.05;m.browBoost=-0.15;m.tensionBoost=0.15*Math.sin(pt*Math.PI);return m;}
if(this.behType==='stomp'){pt=t-this.behStart;if(pt>0.6){this.behType=null;return m;}if(pt<0.15){var i=pt/0.15;var stY=standYBase*(1+0.15*i);var ik=solveIK(stY,-0.1,L1,L2);m.hipRX=ik.hip;m.kneeR=ik.knee;m.jumpY=0.03*i;}else if(pt<0.25){m.jumpY=0.03;}else{var ft=(pt-0.25)/0.35;var stY2=standYBase*(1.15-0.15*ft);var ik2=solveIK(stY2,-0.1+0.1*ft,L1,L2);m.hipRX=ik2.hip;m.kneeR=ik2.knee;m.jumpY=0.03*(1-ft)+Math.sin(ft*Math.PI)*0.04;m.bodyX=0.06*Math.sin(ft*Math.PI);m.tensionBoost=0.3*Math.sin(ft*Math.PI);m.ankleR=0.3*Math.sin(ft*Math.PI);}return m;}
if(this.behType==='pound'){pt=t-this.behStart;if(pt>0.8){this.behType=null;return m;}if(pt<0.15){var i=pt/0.15;m.armR=0.4*i;m.armRX=-0.5*i;m.elbowR=0.3*i;}else if(pt<0.3){m.armR=0.4;m.armRX=-0.5;m.elbowR=0.3;}else{var ft=(pt-0.3)/0.5;m.armR=0.4*(1-ft);m.armRX=-0.5*(1-ft);m.elbowR=0.3*(1-ft);m.bodyX=0.04*Math.sin(ft*Math.PI);}return m;}
if(this.behType==='tremble'){pt=t-this.behStart;if(pt>1.8){this.behType=null;return m;}m.bodyZ=Math.sin(t*12)*0.004;m.spineZ=Math.sin(t*11)*0.004;m.headZ=Math.sin(t*10)*0.003;m.headX=Math.sin(t*9)*0.003;m.elbowL=0.08+Math.sin(t*13)*0.015;m.elbowR=0.08+Math.sin(t*13)*0.015;return m;}
if(this.behType==='cower'){pt=(t-this.behStart)/2.2;if(pt>=1){this.behType=null;return m;}var i=Math.sin(pt*Math.PI);m.bodyX=i*0.08;m.spineX=i*0.1;m.headX=i*0.08;m.elbowL=0.15+i*0.6;m.elbowR=0.15+i*0.6;var cwY=standYBase*(1-0.08*i);var ik=solveIK(cwY,0,L1,L2);m.kneeL=ik.knee;m.kneeR=ik.knee;m.hipLX=ik.hip;m.hipRX=ik.hip;m.armLX=0.1*i;m.armRX=0.1*i;return m;}
if(this.behType==='flinch'){pt=t-this.behStart;if(pt>0.5){this.behType=null;return m;}if(pt<0.1){var i=pt/0.1;m.bodyX=0.06*i;m.headX=0.04*i;m.elbowL=0.15+0.4*i;m.elbowR=0.15+0.4*i;var flY=standYBase*(1-0.06*i);var ik=solveIK(flY,0,L1,L2);m.kneeL=ik.knee;m.kneeR=ik.knee;m.hipLX=ik.hip;m.hipRX=ik.hip;m.armLX=0.08*i;m.armRX=0.08*i;}else{var ft=(pt-0.1)/0.4;m.bodyX=0.06*(1-ft);m.headX=0.04*(1-ft);m.elbowL=0.55-0.4*ft;m.elbowR=0.55-0.4*ft;var flY2=standYBase*(0.94+0.06*ft);var ik2=solveIK(flY2,0,L1,L2);m.kneeL=ik2.knee;m.kneeR=ik2.knee;m.hipLX=ik2.hip;m.hipRX=ik2.hip;m.armLX=0.08*(1-ft);m.armRX=0.08*(1-ft);}return m;}
if(this.behType==='cringe'){pt=(t-this.behStart)/1.5;if(pt>=1){this.behType=null;return m;}var i=Math.sin(pt*Math.PI);m.bodyX=0.04*i;m.spineX=0.06*i;m.headX=0.05*i;m.elbowL=0.1+i*0.5;m.elbowR=0.1+i*0.5;m.armLX=0.1*i;m.armRX=0.1*i;var crY=standYBase*(1-0.06*i);var ik=solveIK(crY,0,L1,L2);m.kneeL=ik.knee;m.kneeR=ik.knee;m.hipLX=ik.hip;m.hipRX=ik.hip;return m;}
if(this.behType==='showcase'){m.headY=Math.sin(t*0.15)*0.3;m.headX=Math.sin(t*0.15*0.7+0.5)*0.05-0.02;m.headZ=Math.sin(t*0.15*0.5)*0.03;m.spineY=Math.sin(t*0.12)*0.06;m.bodyZ=Math.sin(t*0.1)*0.02;return m;}
return m;}};
/* DIE BÜHNE DER WELT (E2 „die Bühne nimmt die Welt“): das Labor zeichnet auf der EINEN Bühne der Hülle (`AnazhHuelle.studio`) —
   three r184 WebGPU, das Licht, der Himmel, die Uhr und die Saat der Welt (im Tor und im Reiter der Werkstatt die ihren, `heimat`),
   ihr Boden, ihre Kamera und Kugel. Der Leib ist DAS WERK der Bühne: der Ofen des Wirts (`_workshopOvenPreview` →
   `_buildHumanGroup`, die Gelenk-Gestalt mit beiden Stufen, Tuch und Stoff der Welt) aus den Dials und Wahlen der Seite
   (`werkDerSeite`, derselbe Kanal wie die Brücke). Gefallen: das r128 der terrain-Familie, die eigenen Lichter, die Umgebung,
   Bloom, FXAA, der Kino-Pass, der eigene Boden und Kontakt-Schatten. Das Labor rechnet weiter in Einheiten des Leibs (koerper
   `leibMassstab` Meter je Einheit): sein Raum `labor` trägt den Maßstab — Park, Spiel und Reihen stehen in ihm, die Kamera der
   Bühne in Metern. */
const sitz=AnazhHuelle.sitzung({werte:params,anwenden:()=>{syncUI();gestaltNeu();}});sitz.leiste(document.getElementById('sitzung'));
let KPARAMS=window.__koerperCore.PARAMS_BY_KIND.koerper;
// DIE ERKLÄRUNG trägt das Fach Regler ganz (huelle4 7.12.): die Zeilen des Kerns (PARAMS_BY_KIND.koerper) je grp ein Satz — der Leib
// ist der Satz der Parameter, Pose und Haar sind benannte Sätze; bis hier rief das Labor den Generator dreimal neben der Erklärung.
const leibSatz=(g,ort)=>({ort:document.getElementById(ort),zeilen:KPARAMS.filter(z=>z.grp===g),werte:params,sitzung:sitz,gruppen:false,zuruecksetzen:false,ruheMs:150,format:z=>fmtVal(z.id),bei:()=>updateLabel(),nachRuhe:()=>gussBald()});
// das Alter des Leibs ist das Fach der Hülle (huelle12 8.12., `alterFach`: dieselbe Zeile in Jahren wie das Tier) — die Achse bleibt
// `age` des Kerns (0..1 = 18–80 Jahre), sie steht nicht mehr unter den Körper-Reglern
// DIE MENGE DER REIHE (`reiheDerMenge` unten) und ihr Paar in der Spur: Dichte ↔ Tempo je Bild gegen die Kurve des Kerns (menge-core
// `tempo`, Weidmann 1993: v0 1,34 m/s, γ 1,913, ρmax 5,4 P/m²) mit dem Band der Sprosse mensch.menge.dichte S3 (± 15 %, 0,5–4 P/m²);
// der Nerv des Paars spricht, liegen mehr als 10 % der Bilder außer Band (die Sprosse verlangt ≥ 90 % im Band)
var MENGE = { an: false, fertig: false, L: 10, stufen: [0.25, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4], jeS: 5, t: 0, n: 0, x: [], z: [], v: [], w: { dichte: 0, tempo: 0 }, gruppe: null, mesh: null, zahn: 0 };
var MENGE_PAAR = { x: 'dichte', y: 'tempo', kurve: function (r) { return window.__mengeCore.tempo(r); }, band: 0.15, von: 0.5, bis: 4, schwelle: 0.1, name: 'Weidmann 1993 · v(ρ) ± 15 %', achsen: ['ρ P/m²', 'v m/s'], xMax: 5.4, yMax: 1.5 };
// DER ORT DES LEIBS IN DER ZEIT (platz2 9.12., Schlange B12): Region und Jahr sind das Fach Zeit der Hülle (`zeit` unten) — dieselbe
// Achse wie Haus und Wagen; bis hier stand der Leib fest in der Epoche „mittelalter“ der Tafel des Fachwerks (EPOCHEN, ein Name statt
// eines Jahrs). Der Start ist das Jahr dieser Epoche (1320, Mitteleuropa)
var LEIB_ORT={region:'mitteleuropa',jahr:1320,grad:12};
const STUDIO = AnazhHuelle.studio({ welt: 'koerperstudio', werk: werkDerSeite, lod: function () { return 0; }, fov: 35, nachBau: leibGebaut, takt: laborTakt,
  parameter: KPARAMS.filter(z=>z.grp==='KOERPER'), regler: leibSatz('KOERPER','reglerKoerper'),
  alter: Object.assign(leibSatz('KOERPER','reglerAlter'), { werte: params, achse: 'age', min: 0, max: 1, step: 0.01, def: KPARAMS.find(z=>z.id==='age').def, jahre: v=>18+v*62, law: KPARAMS.find(z=>z.id==='age').law }),
  // die Stufe ist das Fach der Hülle (huelle12 8.12., `stufeFach`: Auge · L0 · L1 wie Tier, Pflanze und Haus — gefallen die eigene Reihe)
  gang: { ort: document.getElementById('reglerGang'), werte: GANG, achse: 'tempo', min: 0, max: 9, step: 0.1, def: 0, einheit: v => v.toFixed(1).replace('.', ',') + ' m/s', null: 'Tempo des Leibs', law: 'das Tempo von Schritt und Lauf (Rennen) in m/s: der Takt, der Fußweg und der Tastgrad folgen ihm über die Froude-Zahl (tetrapoda gangSchritt, Zweibeiner-Zeile koerper bewegung.gang)' },
  stufe: { ort: document.getElementById('stufen'), stufen: [0, 1], auge: true, bei: w => { stufeWahl = String(w); stufeSchalten(); } },
  // die Spur des Leibs im Spiel (spur1 8.12., `spurWerteLeib` unten): Lage über die Zeit, Sprünge über 12,4 m/s rot; läuft die Menge
  // (`reiheDerMenge`, platz3 9.12.), spurt sie Dichte und Tempo — ihr Paar ist das Fundamentaldiagramm neben Weidmann 1993 (menge-core `tempo`)
  spur: { werte: function () { return MENGE.an ? mengeWerte() : spurWerteLeib(); }, achse: 'zeit', uhr: function () { return MENGE.an ? MENGE.t : play.t; }, paare: [MENGE_PAAR], sprung: { lage: 12.4 }, kanten: [['hips', 'head'], ['schulterL', 'schulterR'], ['schulterL', 'ellbogenL'], ['ellbogenL', 'handL'], ['schulterR', 'ellbogenR'], ['ellbogenR', 'handR'], ['hufteL', 'hufteR'], ['hufteL', 'knieL'], ['knieL', 'knoechelL'], ['hufteR', 'knieR'], ['knieR', 'knoechelR']] },
  saetze: { pose: leibSatz('POSE','reglerPose'), haar: leibSatz('HAAR','reglerHaar') },
  // DIE ZEIT DES LEIBS ist das Fach der Hülle (B12): Kultur und Jahr eines Orts → der Mensch der Welt dort (`leibDerWelt`: die Pyramide
  // des Jahrs, die Tracht der Region im Jahr — fachwerk `trachtBei`, koerper `trachtDesTags`), derselbe Regler wie Haus und Wagen
  zeit: { ort: document.getElementById('reglerZeit'), jahr: [-800, 2030, LEIB_ORT.jahr], region: LEIB_ORT.region,
    etikett: function (z) { var T = window.__fachwerkCore.trachtBei(z.region, z.jahr); return T.top + ' · ' + T.bottom + ' · ' + T.shoes; },
    bei: function (z) { LEIB_ORT.region = z.region; LEIB_ORT.jahr = z.jahr; if (!_buehneSteht) return; LEIB_WELT = null; Object.assign(params, leibDerWelt(STUDIO.buehne.wirt).dials); syncUI(); gestaltNeu(); } } });
const scene = STUDIO.szene, camera = STUDIO.kamera, renderer = STUDIO.buehne.renderer, controls = STUDIO.kugel;
const labor = new THREE.Group(); labor.scale.setScalar(window.__koerperCore.leibMassstab()); scene.add(labor);
// die Paletten wohnen im Gesetzbuch (koerper-core SKIN_TONES · HAIR_COLORS · CLOTH_COLORS) — die Wahlen münzen daraus die Guss-Farben
let SKIN_TONES=window.__koerperCore.SKIN_TONES,HAIR_COLORS=window.__koerperCore.HAIR_COLORS,CLOTH_COLORS=window.__koerperCore.CLOTH_COLORS;
let {trochanterY}=window.__koerperCore.labProportionen();
/* LABOR = WELT (K45-2, Synthese §4 W5d „das Labor zeigt den Ofen-Körper“; E2): die Gestalt des Labors IST der Leib der Welt — der
   Ofen des Wirts der Bühne (DERSELBE Bäcker foundry-core BAKERS_BY_KIND.koerper, Saat 0 wie `_ofenMenschTemplate`, die Vorlage, ihr
   Klon, die Gelenk-Gestalt: L0 nah, die Grobstufe L1 jenseits `ab` (± `hyst`) an den Knochen der feinen und als Zwilling im Wurf,
   das Tuch über der Haut, der Stoff der Welt in TSL) aus denselben Dials und Wahlen (params = START_PARAMS + die Wahlen, die die
   Übergabe der Welt reicht; der Prüfer der Übergabe `_studioWerkPruefen`). Mit E2 fielen der Guss des Labors an seinem eigenen
   Gelenk-Baum und sein r128-Stoff `laborStoff` (die Look-Gesetze HAUT_LOOK · HAAR_LOOK und die Webung als GLSL-Zwilling des
   Welt-Stoffs); mit K45-2 der eigene Leib (bauMensch mit 64er-Kugeln, 332 645 Dreiecke gegen die Welt-Zeile 40 000). */
var KC=window.__koerperCore,BZ=KC.PORTAL_RENDER_CONFIG.lod.budget.koerper,STUFEN=KC.PORTAL_RENDER_CONFIG.lod.kindStages.koerper;
/* DIE STUFE AM AUGE (E3, foundry-core LOD_AUGE): der Leib wechselt, wo der Fehler seiner Grobstufe (Tafel-Zeile koerper, der Fuß im Gang 0,335 m) am Schirm DIESER Seite einen Bildpunkt trägt — dasselbe Gesetz wie die Welt (am Schirm 1080 bei 75° 236 m); bis E3 las das Labor die Meter-Grenze des Buchs `ab` 40 m, die die Welt nie las */
var _lodTafel=null;function leibAb(){var LA=window.__terrainCore&&window.__terrainCore.LOD_AUGE,FW=window.__fachwerkCore;if(!LA||!FW||!FW.LEUCHTE_FORM)throw new Error("KÖRPERSTUDIO: die Stufe am Auge fehlt (foundry-core LOD_AUGE, fachwerk LEUCHTE_FORM)");var T=_lodTafel||(_lodTafel=LA.tafel(FW.LEUCHTE_FORM));return LA.wechsel(T,"koerper",STUFEN[1],1,LA.brennweite(T,renderer.domElement.height,camera.fov),null);}
var stufeWahl='auto',gestalt=null,laborT=0,irisBasis=[null,null];
var character=null,torsoG=null,headGroup=null,irisL=null,irisR=null,lidTL=null,lidTR=null,kiefer=null,torsoR=0.38;
// die Guss-Eingabe der Welt: die Dials samt Wahlen, Haut- und Haar-Ton aus den Paletten (stamm `_menschGussFarben`) — die Leiste
// misst die Fern-Stufen, die das Labor nicht zeigt, an einer Wegwerf-Gestalt derselben Dials
function gussOv(){return {dials:Object.assign({},params),skinColor:SKIN_TONES[params.skinTone].hex>>>0,hairColor:HAIR_COLORS[params.hairColor].base>>>0};}
// DAS WERK DER SEITE (der EINE Übergabe-Kanal: dieselbe Zeile reicht die Brücke der Welt): Rezept, Saat 0, die Dials und Wahlen
// DER LEIB DER WELT (E2 Teil 2 „das Studio zeigt DENSELBEN Leib wie die Welt“): das Labor beginnt mit einer Gestalt der Welt — dieselben
// Glieder des Stamms wie jede Siedlung (`_bewohnerGestaltAus`: Genom, Dials, Gesicht; `_bewohnerTrachtIn`: die Tracht des Tags in
// der Epoche, ohne Ort an der Luft und dem Regen der Reihe), die erste reife Gestalt einer Siedlung auf der Saat der Heimat (sonst der des Studios) in der Epoche des Mittelalters (fachwerk EPOCHEN, wie das Dorf der Welt). Die Wahlen und die
// Regler-Dials gehen in `params` (die Regler tragen sie weiter), das Gesicht und der Kopf reisen als `gestalt` (`B.werk` gießt
// sie wie `_bewohnerLeibAn` unter dem Sentinel des Mitspielers). `?gestalt=<json>` stellt das ov einer gelesenen Gestalt der
// Welt hin (die Werkbank: Bewohner Nr. 34 in Nami). Bis hier begann das Labor mit dem eigenen Satz START_PARAMS (T-Shirt navy,
// weiße Sneaker, Haar „mittel“ in voller Fülle, muskulös) ohne ein Gesicht — ein Mensch, den keine Siedlung trägt: Schulter als
// Kugel, Haar als Helm, die Schuhe als weiße Klumpen (koerperstudio-nachher-welt.png gegen nami-leib-nah-2.png).
var LEIB_WELT=null;
function leibDerWelt(wirt){
  if(LEIB_WELT)return LEIB_WELT;
  var q=new URLSearchParams(location.search).get('gestalt'),ov,bau=null,breite=1,tiefe=1,groesse=1;
  // (ein gelesener Bewohner: { ov, bau, breite, tiefe, groesse } — oder nur das ov seiner Gestalt, dann im Kanon des Skeletts)
  if(q){var B=JSON.parse(q);if(B&&B.ov){ov=B.ov;bau=B.bau||null;breite=B.breite||1;tiefe=B.tiefe||1;groesse=B.groesse||1;}else ov=B;}
  else{
    var h=STUDIO.heimat(),saat=h&&h.welt&&typeof h.welt.saat==='string'&&h.welt.saat?h.welt.saat:'koerperstudio';
    var jahr=LEIB_ORT.jahr;
    var T=window.__fachwerkCore.trachtBei(LEIB_ORT.region,jahr),M={k:KC.trachtDesTags(T,LEIB_ORT.grad,0)};M.kf=T.frau?KC.trachtDesTags(T,LEIB_ORT.grad,0,true):M.k;
    var tuch=Object.keys(CLOTH_COLORS);
    // (die erste Gestalt der Siedlung in der Reife, 20 bis 50 Jahre: die Gestalten tragen die Pyramide der Epoche, Kind bis Greis)
    var von=wirt.constructor.BEWOHNER.gestalten,plan={seed:window.__samenCore.samenHash(saat),jahr:jahr},tr=function(d){return wirt._bewohnerTrachtIn(d,T,tuch,M);},G=null;
    for(var gi=0;gi<von&&!(G&&G.gen.jahre>=20&&G.gen.jahre<=50);gi++)G=wirt._bewohnerGestaltAus(plan,gi,von,tr);
    ov=G.ov;
    // (der Bau der Gestalt: die Achsen ihres Genoms — wie jeder Bewohner den seinen trägt, `_bewohnerGeburt`)
    var dG=wirt._dialsAusGenom(G.gen);bau={};KC.BAU_GESETZ.achsen.forEach(function(a){bau[a.achse]=dG[a.achse];});
  }
  var dials={},gesicht={};for(var k in ov)(k in KC.START_PARAMS?dials:gesicht)[k]=ov[k];
  return (LEIB_WELT={ov:ov,dials:dials,gesicht:gesicht,bau:bau,breite:breite,tiefe:tiefe,groesse:groesse});
}
function werkDerSeite(wirt){
  if(wirt&&!LEIB_WELT){Object.assign(params,leibDerWelt(wirt).dials);syncUI();syncPickers();updateLabel();}
  return {kind:'koerper',preset:Object.keys(KC.PRESETS)[0],seed:0,ov:Object.assign({},params),gestalt:LEIB_WELT?LEIB_WELT.gesicht:null};
}
// DAS TUCH (haar.K4, Labor = Welt): der Zustand des Wirts (`_tuchTeileVon` · `_tuchZustandAn`: das Gitter der feinen Stufe, die
// grobe folgt ihm, die Haut der feinen ist die Kollision, je Tuch-Mesh die eigene Positions-Spalte) und derselbe weiche Löser des
// Körper-Kerns; je Bild EIN Schritt nach der Pose (die Welt-Matrizen stehen), solange L0 das Bild trägt — jenseits ruht das Tuch in
// der Pose (`tuchRuhe`). Die Stufe des Gitters wählt der Schirm: Bildpunkte je Meter am Leib.
var _sp=new THREE.Vector3();
function tuchTakt(dt){if(!gestalt||!gestalt.tuch)return;
  if(gestalt.istFern){if(!gestalt.tuchRuht){KC.tuchRuhe(gestalt.tuch);gestalt.tuchRuht=true;}return;}
  (headGroup||character).getWorldPosition(_sp);var pxM=innerHeight/(2*Math.tan(camera.fov*Math.PI/360))/Math.max(1e-3,camera.position.distanceTo(_sp));
  gestalt.tuchRuht=false;gestalt.leib.updateMatrixWorld(true);KC.tuchTakt(gestalt.tuch,dt,pxM);}
// DER STUFEN-SCHALTER (die Welt-Regel `_gelenkStufe` am Leib der Bühne): jenseits ab × (1 ± hyst) trägt L1 das Bild, diesseits L0 —
// und L1 wirft immer als Zwilling (die Wurf-Ebene der Welt). Wählbar: auto · L0 · L1; der Abstand ist der der Kamera in Metern.
function stufeSchalten(){if(!gestalt)return;var fern;
  if(stufeWahl==='auto'){(headGroup||character).getWorldPosition(_sp);var d=camera.position.distanceTo(_sp),h=gestalt.hyst;fern=!(d<leibAb()*(gestalt.istFern?1-h:1+h));}
  else fern=stufeWahl==='1';
  if(fern===gestalt.istFern)return;gestalt.istFern=fern;
  STUDIO.buehne.wirt._gelenkStufe(gestalt.leib,fern?Infinity:0);
  var el=document.getElementById('stufeIst');if(el)el.textContent='zeigt L'+(fern?1:0);}
function laborStufe(){return gestalt?(gestalt.istFern?1:0):null;}
// DER TORSO-HALBMESSER der Arm-Kapsel (_poseGuard) misst die gezeigte Haut: in der Taille (zwischen Hüft- und Kopf-Gelenk) der
// Median-Abstand der Haut-Ecken von der Leib-Achse — die Masse des Leibs schiebt kauernde Arme weiter hinaus.
function torsoHalbmesser(t,liste){var inv=new THREE.Matrix4().copy(character.matrixWorld).invert(),v=new THREE.Vector3();
  var yH=0;['hip1','hip-1'].forEach(function(n){t[n].getWorldPosition(v);v.applyMatrix4(inv);yH+=v.y/2;});t.head.getWorldPosition(v);v.applyMatrix4(inv);var yW=yH+(v.y-yH)*0.35;
  var haut=liste.find(function(n){return n.isSkinnedMesh&&n.userData.__klasse==='haut';});if(!haut)return 0.38;
  // die Ecken der Haut in der Pose des Gusses im Rahmen der Wurzel (gehäutet: der Klon trägt die Bind-Lage der Vorlage)
  var pa=haut.geometry.attributes.position,M=new THREE.Matrix4().multiplyMatrices(inv,haut.matrixWorld),q=new THREE.Vector3(),r=[],zc=0,i;haut.skeleton.update();
  for(i=0;i<pa.count;i++){haut.getVertexPosition(i,q).applyMatrix4(M);if(Math.abs(q.y-yW)<0.08){zc+=q.z;r.push(q.x,q.z);}}
  if(!r.length)return 0.38;zc/=r.length/2;var d=[];for(i=0;i<r.length;i+=2)d.push(Math.hypot(r[i],r[i+1]-zc));d.sort(function(a,b){return a-b;});
  return d[d.length>>1]+0.08;}
// DAS SKELETT DER KETTE aus dem Klon in der Ruhe des Gusses (wie der Wirt `_leibKette`): je benanntes Gelenk Lage, Drehung, Skala
// und Eltern; die Hand-Mitte der Vorlage (Rig `handMitte`), das Volumen des Gusses (`__leibV` an der Wurzel)
function skelettVon(nah,t,leib){var joints=[];nah.traverse(function(n){if(!n.name||t[n.name]!==n)return;
    joints.push({name:n.name,parent:n.parent&&n.parent.name&&t[n.parent.name]===n.parent?n.parent.name:null,pos:n.position.toArray(),quat:n.quaternion.toArray(),scale:n.scale.toArray()});});
  var rig=leib&&leib.userData.rig;return {joints:joints,root:'mensch',handMitte:rig?rig.handMitte:null,leibV:t.mensch.userData.__leibV};}
function gelenkeVon(nah){var t={};nah.traverse(function(n){if((n.isBone||n.isGroup)&&n.name&&!t[n.name])t[n.name]=n;});return t;}
// DER GUSS: die Regler, die Haar- und Kleid-Wahl und die Farben rufen ihn nach der Ruhe — die Bühne baut das Werk neu (`STUDIO.bau`:
// der Ofen der Welt aus Dials und Wahlen; die Welt bäckt je Dials+Farben, kein Live-Morph), `leibGebaut` greift den Leib
var _buehneSteht=false;STUDIO.buehne.steht.then(function(){_buehneSteht=true;});
function gestaltNeu(){syncPickers();updateLabel();mundLidBlatt();if(_buehneSteht)STUDIO.bau();}
// DER LEIB IST GEBAUT (nachBau der Bühne): das Labor greift die Gelenke des Klons (dieselben Namen liest der Stamm-Rig: mensch ·
// torso · head · arm/elbow/hand · hip/knee/ankle · Lider · Iris · Kiefer), die Ruhe der Arme, den Halbmesser der Kapsel, das Rig des
// Kerns (`leibRig`) und das Skelett der Kette; das Tuch nimmt den Zustand des Wirts, die Leiste misst die Stufen
// SEIN BAU AUF SEINEN KNOCHEN (E2 Teil 3, Labor = Welt): der Leib der Welt trägt den Bau seines Genoms wie jeder Bewohner — Breite und
// Tiefe an den Häuten, seine Größe am ganzen Leib, die Knochen dorthin, wo der Guss seines Baus sie stellt (`_leibBauAn`: koerper `leibBauAuf` — die Schulter
// in Abstand und Höhe, die Glieder in ihrer Länge), die Arme in der Ruhe seines Baus (`_leibBauArmeAn`: koerper `leibBauArme`) —
// dieselben Methoden des Wirts wie `_bewohnerLeibAn` und `_tickBewohner`. `ov` die Prägung des Gusses (`g.userData.werk.ov`):
// `dK` sind die Dials, unter denen der Ofen goss (Buch, Prägung, Gesicht), `bauZu` dieselben mit dem Bau. Bis hier stand der
// Leib des Labors im Kanon des Skeletts: Nr. 34 (bauSchulter −1,09, bauArm −0,92) trug die Schulter der Gestalt, nicht seine.
function leibBauDerWelt(leib,ov){
  if(!LEIB_WELT||!LEIB_WELT.bau)return;
  var wirt=STUDIO.buehne.wirt,dK=Object.assign({},KC.START_PARAMS,wirt._bewohnerBuch()||{},ov||{},LEIB_WELT.gesicht),bauZu=Object.assign({},dK,LEIB_WELT.bau);
  leib.traverse(function(n){if(n.isSkinnedMesh)n.scale.set(LEIB_WELT.breite,1,LEIB_WELT.tiefe);});
  // (seine Größe trägt der ganze Leib, die Sohle bleibt am Boden — wie die Welt ihn stellt, `_bewohnerGeburt` · `_bewohnerStellen`)
  leib.scale.setScalar(LEIB_WELT.groesse);leib.position.y=wirt.constructor.PLAYER_FOOT_OFFSET*(LEIB_WELT.groesse-1);
  wirt._leibBauAn(leib,dK,bauZu);
  wirt._leibBauArmeAn(leib,KC.leibBauRuhe(dK),bauZu);
}
function leibGebaut(g){
  var leib=g.userData.werk.leib,G=leib&&leib.userData._gelenk;
  if(!G)throw new Error('KÖRPERSTUDIO: der Ofen der Welt gießt keine Gelenk-Gestalt (fail-closed)');
  var spiel=play.on;if(spiel)exitPlay();
  var lageAlt=character?{p:character.position.clone(),r:character.rotation.clone()}:null;
  leibBauDerWelt(leib,g.userData.werk.ov);
  var t=gelenkeVon(G.nah);
  for(var k in parts)delete parts[k];Object.assign(parts,t);
  character=t.mensch;torsoG=t.torso;headGroup=t.head;irisL=t.irisL||null;irisR=t.irisR||null;
  // DIE IRIS SITZT, WO DER GUSS SIE STELLT (koerper AUGEN.iris.vor 0,1 im Augapfel): der Blick wandert um ihre Lage wie in der Welt
  // (`_animateHumanoidAugen`, `_irisBase`) — bis hier setzte das Labor sie auf z 0,08: die Iris sank um ein Fünftel in den Augapfel
  irisBasis=[irisL?irisL.position.clone():null,irisR?irisR.position.clone():null];lidTL=t.lidTL||null;lidTR=t.lidTR||null;kiefer=t.kiefer||null;
  if(!character||!torsoG||!headGroup)throw new Error('KÖRPERSTUDIO: dem Leib der Welt fehlt mensch, torso oder head (fail-closed)');
  ['arm1','arm-1'].forEach(function(n){if(t[n]){t[n].userData.baseRotZ=t[n].rotation.z;t[n].userData.baseRotX=t[n].rotation.x;}});
  var l0=[];G.nah.traverse(function(n){if(n.isMesh)l0.push(n);});
  leib.updateMatrixWorld(true);torsoR=torsoHalbmesser(t,l0);
  gestalt={leib:leib,G:G,root:G.nah,l0:l0,l1:G.meshes.slice(),hyst:G.hyst,istFern:null,sk:skelettVon(G.nah,t,leib),rig:KC.leibRig(t),tuch:null};
  var wirt=STUDIO.buehne.wirt;if(wirt._tuchTeileVon(leib)){wirt._tuchZustandAn(leib);gestalt.tuch=leib.userData._tuch||null;}
  if(lageAlt){character.position.copy(lageAlt.p);character.rotation.copy(lageAlt.r);}
  if(kosten){kosten.messen({traverse:function(f){l0.forEach(f);}},STUFEN[0]);kosten.messen({traverse:function(f){gestalt.l1.forEach(f);}},STUFEN[1]);
    /* die Fern-Stufen zeigt das Labor nicht — die Leiste misst sie am Welt-Guss derselben Dials (eine Wegwerf-Gestalt) */
    var ov=gussOv();STUFEN.slice(2).forEach(function(s){var g2=BAKERS_BY_KIND.koerper(KC,'mensch',0,s,ov);g2.traverse(function(n){if(n.isMesh)n.castShadow=BZ[s].schatten===s;});kosten.messen(g2,s,true);});}
  stufeSchalten();
  if(spiel)enterPlay();
}
function updateLabel(){const lbl=document.getElementById('presetLabel');const age=Math.round(18+params.age*62);let body='athletisch',gen='Mann';if(params.mass>0.6)body='übergewichtig';else if(params.mass<0.2)body='mager';else if(params.tone>0.7)body='muskulös';else if(params.tone<0.3)body='schlank';if(params.gender<0.3)gen='Frau';else if(params.gender<0.6)gen='androgyn';lbl.textContent=`${body} ${gen} · ${age}`;}
/* DIE HÜLLE (K41): die Sitzung trägt jede Tat (Regler-Zug, Haar-/Kleid-Wahl, Farbe, Zufall, Reset) als EINEN Rückgängig-Schritt über params; der EINE Generator liest PARAMS_BY_KIND.koerper (je grp ein Abschnitt) und schreibt params in place — der Guss folgt nach der Ruhe. */
function fmtVal(k){if(k==='height')return params.height.toFixed(2);if(k==='age')return Math.round(18+params.age*62);return Math.round(params[k]*100)+'%';}
var _gussT=null;function gussBald(){clearTimeout(_gussT);_gussT=setTimeout(gestaltNeu,150);}
const kosten=AnazhHuelle.kosten(document.getElementById('kosten'),{budget:BZ,stufen:STUFEN,renderer:renderer,quelle:'gemessen an der gezeigten Gestalt = dem Welt-Guss (foundry-core BAKERS_BY_KIND.koerper, dieselben Dials und Farben, Saat 0): L0 nah, L1 jenseits '+Math.round(leibAb())+' m am Auge dieser Seite (± '+Math.round(BZ.hyst*100)+' %) und als Wurf'});
const reglerKoerper=[STUDIO.alter.regler,STUDIO.regler,STUDIO.saetze.pose,STUDIO.saetze.haar];
function syncUI(){reglerKoerper.forEach(r=>r.sync());}
const HAARSTILE=[...document.querySelectorAll('#hairStyles button')].map(b=>b.dataset.h);
document.getElementById('btnReset').addEventListener('click',()=>sitz.schritt(()=>{Object.assign(params,window.__koerperCore.START_PARAMS,LEIB_WELT?LEIB_WELT.dials:{});syncUI();gestaltNeu();}));/* der Zufall zieht aus dem Samen der Sitzung (derselbe Same = derselbe Mensch) */document.getElementById('btnRandom').addEventListener('click',()=>{sitz.seedSetzen((Date.now()^((Math.random()*4294967296)>>>0))>>>0,true);const R=AnazhHuelle.zufall(sitz.seed);sitz.schritt(()=>{params.height=0.9+R()*0.25;params.mass=R();params.tone=R();params.age=R()*0.8;params.gender=R();params.hairLen=0.3+R()*1.5;params.hairVol=0.6+R()*1.2;params.arms=R()*0.3;params.hairStyle=HAARSTILE[Math.floor(R()*HAARSTILE.length)];params.hairColor=randKey(HAIR_COLORS,R);params.top=randPick(['tshirt','pullover','tank','poncho','tshirt','pullover'],R);params.topColor=randKey(CLOTH_COLORS,R);params.bottom=randPick(['pants','shorts','pants'],R);params.bottomColor=randKey(CLOTH_COLORS,R);params.shoes=randPick(['sneaker','boot','sneaker'],R);params.shoeColor=randKey(CLOTH_COLORS,R);params.skinTone=randKey(SKIN_TONES,R);syncUI();gestaltNeu();});});document.querySelectorAll('#emotions button').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('#emotions button').forEach(function(b2){b2.classList.remove('active');});b.classList.add('active');emoMode=b.dataset.e;emo.set(emoMode);STUDIO.ansicht.regler.setzen({dreh:emoMode==='showcase'?1:0});});});
function randPick(a,R){return a[Math.floor((R||Math.random)()*a.length)];}
function randKey(o,R){var k=Object.keys(o);return k[Math.floor((R||Math.random)()*k.length)];}
function buildSwatches(containerId,palette,getKey,onPick){var cont=document.getElementById(containerId);if(!cont)return;cont.innerHTML='';Object.keys(palette).forEach(function(key){var sw=document.createElement('div');sw.className='sw';sw.title=palette[key].name;var hex=(palette[key].base!=null)?palette[key].base:palette[key].hex;sw.style.background='#'+('000000'+hex.toString(16)).slice(-6);if(key===getKey())sw.classList.add('active');sw.addEventListener('click',function(){cont.querySelectorAll('.sw').forEach(function(x){x.classList.remove('active');});sw.classList.add('active');sitz.schritt(function(){onPick(key);});});cont.appendChild(sw);});}
function wirePicker(containerId,attr,onPick){var cont=document.getElementById(containerId);if(!cont)return;cont.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){cont.querySelectorAll('button').forEach(function(x){x.classList.remove('active');});b.classList.add('active');sitz.schritt(function(){onPick(b.dataset[attr]);});});});}
// jede Wahl ist eine Dial-Zeile des Gusses: Haut- und Haar-Ton, Frisur und Kleid backen neu (die Welt bäckt je Dials+Farben)
function syncPickers(){[['hairStyles','h','hairStyle'],['topStyles','t','top'],['botStyles','b','bottom'],['shoeStyles','s','shoes']].forEach(function(c){var cont=document.getElementById(c[0]);if(cont)cont.querySelectorAll('button').forEach(function(b){b.classList.toggle('active',b.dataset[c[1]]===params[c[2]]);});});buildSwatches('skinTones',SKIN_TONES,function(){return params.skinTone;},function(k){params.skinTone=k;gestaltNeu();});buildSwatches('hairColors',HAIR_COLORS,function(){return params.hairColor;},function(k){params.hairColor=k;gestaltNeu();});buildSwatches('topColors',CLOTH_COLORS,function(){return params.topColor;},function(k){params.topColor=k;gestaltNeu();});buildSwatches('botColors',CLOTH_COLORS,function(){return params.bottomColor;},function(k){params.bottomColor=k;gestaltNeu();});buildSwatches('shoeColors',CLOTH_COLORS,function(){return params.shoeColor;},function(k){params.shoeColor=k;gestaltNeu();});}
wirePicker('hairStyles','h',function(v){params.hairStyle=v;gestaltNeu();});
wirePicker('topStyles','t',function(v){params.top=v;gestaltNeu();});
wirePicker('botStyles','b',function(v){params.bottom=v;gestaltNeu();});
wirePicker('shoeStyles','s',function(v){params.shoes=v;gestaltNeu();});
// (die Reihen gießen ihre Menschen im Ofen des Wirts der Bühne — `reiheDerTracht` unten wartet auf ihn)
window.reiheDerTracht = reiheDerTracht;
window.reiheDesSitzens = reiheDesSitzens;
gestaltNeu();syncUI();emo.set('idle');

// PROZEDURALE MIKRO-NOISE: zwei oszillatoren im goldenen-schnitt-verhaeltnis (x1.618) -> quasi-
// periodisch, wiederholt sich NIE. jeder kanal bekommt einen eigenen seed -> kopf/arme/huefte
// sind dekorreliert statt phasenstarr (der alte sinus-brei war nach ~20s als loop erkennbar,
// und beide arme teilten sich sin(t*0.8) in IDENTISCHER phase).
function _pn(t,f,s){return Math.sin(t*f+s*12.9898)*0.62+Math.sin(t*f*1.618+s*78.233)*0.38;}
// BLICK-SYSTEM: sakkaden-ziele pro emotion (angst: hektisch+weit / wut: starrer blick / trauer:
// gesenkt / freude: lebhaft / kampf: fokussiert). die augen springen SCHNELL zum ziel (14/s),
// der kopf bekommt dasselbe ziel klein aufaddiert und folgt TRAEGE ueber die PD-federn ->
// 'eyes lead, head follows'. jede ~2. sakkade loest ein blinzeln aus (menschlicher reflex).
var _gz={x:0,y:0,tx:0,ty:0,next:0};
function _gazeUpdate(dt,t,mode){
  if(t>_gz.next){var cad,ax,ay,by=0;
    if(mode==='fear'){cad=0.5+Math.random()*0.7;ax=1.0;ay=0.55;}
    else if(mode==='angry'){cad=2.6+Math.random()*2.4;ax=0.15;ay=0.10;}
    else if(mode==='sad'){cad=2.0+Math.random()*2.0;ax=0.40;ay=0.35;by=-0.55;}
    else if(mode==='joy'){cad=0.9+Math.random()*1.0;ax=0.90;ay=0.55;by=0.15;}
    else if(mode==='fight'){cad=0.8+Math.random()*0.8;ax=0.50;ay=0.20;}
    else{cad=1.4+Math.random()*2.2;ax=0.70;ay=0.40;}
    _gz.next=t+cad;_gz.tx=(Math.random()*2-1)*ax;_gz.ty=(Math.random()*2-1)*ay+by;}
  var k=1-Math.exp(-14*dt);_gz.x+=(_gz.tx-_gz.x)*k;_gz.y+=(_gz.ty-_gz.y)*k;}
// DAS BLATT DES MUNDS UND DES LIDS (tag 25): die Kennwerte des Kerns zur Gestalt — Zähne nach Alter (koerper `gebiss`), die Rate
// des Lidschlags (`lidSchlag`, Ruhe 17 je Minute — Bentivoglio 1997) und seine Dauer (Band 100–400 ms)
function mundLidBlatt(){var el=document.getElementById('mundLidIst');if(!el)return;var KC=window.__koerperCore,G=KC.gebiss(params.age,0),L=KC.LID_SCHLAG;
  el.textContent=Math.round(G.J)+' J · Zähne '+G.zahl+(function(){var m=[].concat.apply([],[].concat.apply([],G.milch)).length;return m?' (Milch '+m+')':'';})()+' · Schneide '+G.sichtO+'/'+G.sichtU+' mm'+' · Lid '+Math.round(L.jeRate*0.5)+'/min in Ruhe · '+Math.round((L.zu+L.halt+L.auf)*1000)+' ms';}
// DER TAKT DES LABORS: Emotion, Verhalten und PD-Federn treiben die GELENKE des Gusses (dieselben Namen liest der Stamm-Rig:
// mensch · torso · head · arm/elbow/hand · hip/knee/ankle · Lider · Iris) — was die Welt nicht als Gelenk trägt (Atem-Skalen
// der Brust, Muskel-Spannung, Finger-Faust, Brauen, Lippen), bewegt auch das Labor nicht mehr.
// die Schau dreht die Kamera um ihr Ziel (die Kugel der Bühne kennt kein Selbst-Drehen; 0,8 Umläufe je Minute wie zuvor)
// der Drehteller ist das Fach Ansicht der Hülle (huelle12 8.12., `ansichtFach` 12°/s): Showcase stellt ihn an — gefallen die eigene Drehung 0,8 U/min
// der Takt der Bühne (`takt` des Studios, nach ihrer Kugel) — true hält ihr Bild wach: der Leib lebt in jedem Bild
function laborTakt(dtB){var dt=1/60;laborT+=dtB;var t=laborT;if(MENGE.an)return mengeTakt(dtB);if(window.KREUZUNG&&KREUZUNG.an)return kreuzungTakt(dtB);if(!character)return true;
// DAS SPIEL FÜHRT ALLEIN (Labor = Welt): der Schritt des EINEN Gesetzes, die Pose der Welt, die Kamera — das PD-Rig des Studios ruht
if(play.on){if(play.steht)return true;playTakt(dt);stufeSchalten();tuchTakt(dt);return true;}
emo.update(dt,t);var bm=emo.getBeh(t);var e=emo.cur;
var targetY=bm.jumpY||0;var dy=targetY-bodyPhys.y;bodyPhys.vy+=dy*300*dt;bodyPhys.vy-=25*dt;bodyPhys.vy*=0.88;bodyPhys.y+=bodyPhys.vy*dt;if(bodyPhys.y<0){bodyPhys.y=0;if(bodyPhys.vy<0)bodyPhys.vy*=-0.15;}
// V18.491.141 KPMUL_VIS.lab=pd-gain
for(var k in phys){phys[k].kp=physBase[k].kp*e.kpMul;phys[k].kd=physBase[k].kd*e.kpMul;}
var microSway=(_pn(t,0.5,21)+_pn(t,0.27,25)*0.5)*e.sway;var breathWave=Math.sin(t*e.freq)*e.breath*bm.breathBoost;_gazeUpdate(dt,t,emoMode);
phys.bodyZ.target=e.bodyZ+bm.bodyZ+microSway;phys.bodyX.target=e.bodyX+bm.bodyX+_pn(t,0.7,7)*0.004;
phys.spineY.target=e.spineY+bm.spineY+_pn(t,0.25,5)*0.015;phys.spineX.target=e.spineX+bm.spineX+_pn(t,0.6,6)*0.008;phys.spineZ.target=e.spineZ+bm.spineZ+microSway*0.5;
phys.headY.target=e.headY+bm.headY+_pn(t,0.3,1)*0.04+_pn(t,0.17,2)*0.02+_gz.x*0.22;phys.headX.target=e.headX+bm.headX+_pn(t,0.5,3)*0.015+params.age*0.08+_gz.y*0.12;phys.headZ.target=e.headZ+bm.headZ+_pn(t,0.4,4)*0.008;
phys.breath.target=breathWave+Math.sin(t*e.freq*2.1)*e.breath*0.3*bm.breathBoost;phys.chestY.target=_pn(t,0.3,16)*0.012;
phys.armRZ.target=e.armR+bm.armR+_pn(t,0.8,8)*0.025+Math.sin(t*e.freq)*0.015*bm.breathBoost;phys.armLZ.target=e.armL+bm.armL+_pn(t,0.8,9)*0.025-Math.sin(t*e.freq)*0.015*bm.breathBoost;
phys.armRX.target=e.armRX+bm.armRX+_pn(t,0.5,10)*0.018;phys.armLX.target=e.armLX+bm.armLX+_pn(t,0.5,11)*0.018;
phys.elbowR.target=e.elbowR+bm.elbowR+_pn(t,1.2,12)*0.015;phys.elbowL.target=e.elbowL+bm.elbowL+_pn(t,1.2,13)*0.015;
phys.hipRX.target=e.hipRX+bm.hipRX+_pn(t,0.6,14)*0.008;phys.hipLX.target=e.hipLX+bm.hipLX+_pn(t,0.6,15)*0.008;
phys.hipRZ.target=e.hipRZ+bm.hipRZ;phys.hipLZ.target=e.hipLZ+bm.hipLZ;
phys.kneeR.target=e.kneeR+bm.kneeR;phys.kneeL.target=e.kneeL+bm.kneeL;
var comHeight=trochanterY*0.7;var comOffX=Math.sin(phys.bodyX.current)*comHeight;var comOffZ=Math.sin(phys.bodyZ.current)*comHeight;var balStrength=(emoMode==='run')?0.2:1.0;
phys.ankleR.target=Math.max(-0.2,Math.min(0.5,bm.ankleR+comOffX*0.03*balStrength));phys.ankleL.target=Math.max(-0.2,Math.min(0.5,bm.ankleL+comOffX*0.03*balStrength));
phys.kneeR.target+=Math.max(0,comOffZ)*0.05*balStrength;phys.kneeL.target+=Math.max(0,-comOffZ)*0.05*balStrength;
phys.hipRZ.target+=comOffZ*0.02*balStrength;phys.hipLZ.target-=comOffZ*0.02*balStrength;phys.kneeR.target+=Math.max(0,comOffX)*0.03*balStrength;phys.kneeL.target+=Math.max(0,comOffX)*0.03*balStrength;
for(var k2 in phys)phys[k2].update(dt);
// DYNAMIC BODY HEIGHT — from TARGETS (instant, no PD lag) + CLAMP to preset minimum
var tHR=e.hipRX+bm.hipRX,tKR=e.kneeR+bm.kneeR,tHL=e.hipLX+bm.hipLX,tKL=e.kneeL+bm.kneeL;
var aYR=ankleYFromAngles(tHR,tKR),aYL=ankleYFromAngles(tHL,tKL);
var gY=footBelowAnkle-trochanterY-Math.min(aYR,aYL);
var pGY=footBelowAnkle-trochanterY-Math.min(ankleYFromAngles(e.hipRX,e.kneeR),ankleYFromAngles(e.hipLX,e.kneeL));
gY=Math.max(gY,pGY-0.5); // clamp: can rise above preset (jump/flight) but not sink more than 0.5 below
groundSmooth+=(gY-groundSmooth)*(1-Math.exp(-40*dt));
character.position.y=bodyPhys.y+groundSmooth;
character.rotation.x=phys.bodyX.current;character.rotation.z=phys.bodyZ.current;
torsoG.rotation.y=phys.spineY.current;torsoG.rotation.x=phys.spineX.current;torsoG.rotation.z=phys.spineZ.current;
headGroup.rotation.y=phys.headY.current;headGroup.rotation.x=phys.headX.current;headGroup.rotation.z=phys.headZ.current;
if(parts['arm1']){parts['arm1'].rotation.z=parts['arm1'].userData.baseRotZ+phys.armRZ.current;parts['arm1'].rotation.x=parts['arm1'].userData.baseRotX+phys.armRX.current;}
if(parts['arm-1']){parts['arm-1'].rotation.z=parts['arm-1'].userData.baseRotZ-phys.armLZ.current;parts['arm-1'].rotation.x=parts['arm-1'].userData.baseRotX+phys.armLX.current;}
if(parts['elbow1'])parts['elbow1'].rotation.x=-phys.elbowR.current;
if(parts['elbow-1'])parts['elbow-1'].rotation.x=-phys.elbowL.current;
if(parts['hip1']){parts['hip1'].rotation.x=phys.hipRX.current;parts['hip1'].rotation.z=phys.hipRZ.current;}
if(parts['hip-1']){parts['hip-1'].rotation.x=phys.hipLX.current;parts['hip-1'].rotation.z=phys.hipLZ.current;}
if(parts['knee1'])parts['knee1'].rotation.x=phys.kneeR.current;
if(parts['knee-1'])parts['knee-1'].rotation.x=phys.kneeL.current;
if(parts['ankle1'])parts['ankle1'].rotation.x=phys.ankleR.current;
if(parts['ankle-1'])parts['ankle-1'].rotation.x=phys.ankleL.current;
// V18.491.131 AUGEN_VIS.lab=gaze-iris
// DER LIDSCHLAG UND DER KIEFER SIND GESETZ DES KERNS (tag 25, koerper `lidSchlag`/`mundOeffnung`) — dieselben wie im Spiel (stamm
// `_animateHumanoidAugen`); bis hier blinzelte das Labor zufällig je Sakkade 90 ms halb (ein Zwilling des Gesetzes)
var _KC=window.__koerperCore;if(kiefer)kiefer.rotation.x=_KC.mundWinkel(_KC.mundOeffnung(emoMode==='joy'?'joy':'gesellig',t,0));
var _lidL=_KC.lidLage(_KC.lidSchlag(t,e.blinkRate,0));if(lidTL){lidTL.position.y=_lidL[0];lidTL.position.z=_lidL[1];}if(lidTR){lidTR.position.y=_lidL[0];lidTR.position.z=_lidL[1];}   // w28-gesicht: der lidschlag WANDERT (koerper lidLage) -- das lid ist eine schale hinter dem augapfel, bis hier stauchte der schlag seine hoehe (das auge ging auf)
var irisX=_gz.x*0.016+_pn(t,2.0+e.irisSpeed*2.0,22)*0.003;var irisY=_gz.y*0.010+_pn(t,1.6+e.irisSpeed*1.6,23)*0.002;if(irisL)irisL.position.set(irisBasis[0].x+irisX,irisBasis[0].y+irisY,irisBasis[0].z);if(irisR)irisR.position.set(irisBasis[1].x+irisX,irisBasis[1].y+irisY,irisBasis[1].z);
_poseGuard();stufeSchalten();tuchTakt(dt);return true;}

// GELENK-LIMITS (profi-rigging: "careful rigging"/joint limits): laeuft NACH jeder posen-quelle
// (emotion, kampf-combo, ninja-modus) und erzwingt anatomische envelopes -> der arm kann nicht
// mehr durch den eigenen torso, das knie nicht in den gegenschenkel. selbstkollision wird an der
// QUELLE verhindert statt hinterher kaschiert.
// GELENK-LIMITS v2: harte anatomische anschlaege + KAPSEL-PUSHOUT statt pauschal-abduktion.
// v1 erzwang mindest-abduktion bei gebeugtem ellbogen -- das brach hook-punch (schwingt ueber die
// mitte!) und die angst-emotion (arme kauern nach innen). menschen koennen gebeugte arme VOR den
// koerper fuehren, nur nicht IN ihn. also: torso-kapsel (hueft-mitte->kopf-gelenk, folgt der lehne, radius
// skaliert mit der taille) -- nur bei echter penetration wird der arm minimal herausrotiert.
var _pgV1,_pgV2,_pgV3,_pgM;                               // lazy-init im guard: immun gegen aufruf-reihenfolge
function _segPointDist(px,py,pz,ax,ay,az,bx,by,bz){var abx=bx-ax,aby=by-ay,abz=bz-az;
  var t=((px-ax)*abx+(py-ay)*aby+(pz-az)*abz)/((abx*abx+aby*aby+abz*abz)||1);t=t<0?0:(t>1?1:t);
  return Math.hypot(px-(ax+abx*t),py-(ay+aby*t),pz-(az+abz*t));}
function _poseGuard(){
  if(!_pgM){_pgM=new THREE.Matrix4();_pgV1=new THREE.Vector3();_pgV2=new THREE.Vector3();_pgV3=new THREE.Vector3();}
  ['1','-1'].forEach(function(sd){var s=(sd==='1')?1:-1;
    var a=parts['arm'+sd],e=parts['elbow'+sd],h=parts['hip'+sd],k=parts['knee'+sd];
    if(e){if(e.rotation.x<-2.5)e.rotation.x=-2.5;if(e.rotation.x>0.06)e.rotation.x=0.06;}    // beuge-anschlag + KEINE hyperextension
    if(a){if(s*a.rotation.z>2.95)a.rotation.z=s*2.95;                                        // ueberkopf-anschlag
      if(s*a.rotation.z<-0.9)a.rotation.z=s*-0.9;                                            // adduktion max ~51 grad ueber mitte (hug/hook/kauern LEGAL, unmoegliches nicht)
      if(a.rotation.x<-2.9)a.rotation.x=-2.9;if(a.rotation.x>0.95)a.rotation.x=0.95;}
    if(k){if(k.rotation.x<-0.06)k.rotation.x=-0.06;if(k.rotation.x>2.4)k.rotation.x=2.4;}    // knie: keine hyperextension
    if(h&&k){var kf=Math.max(0,k.rotation.x);
      var minSpread=0.02+0.06*Math.min(1,kf/1.2);
      if(s*h.rotation.z<minSpread)h.rotation.z=s*minSpread;
      if(h.rotation.x<-1.9)h.rotation.x=-1.9;if(h.rotation.x>0.6)h.rotation.x=0.6;}});
  // die Kapsel steht an den Gelenken des Gusses: von der Hüft-Mitte (hip1 · hip-1) zum Kopf-Gelenk (der Hals), ihr Halbmesser misst
  // die gezeigte Haut (torsoHalbmesser beim Guss — die fette Figur schiebt kauernde Arme weiter hinaus)
  if(!character||!parts.hip1||!parts['hip-1']||!parts.head)return;
  character.updateMatrixWorld(true);
  _pgM.copy(character.matrixWorld).invert();
  parts.hip1.getWorldPosition(_pgV1);parts['hip-1'].getWorldPosition(_pgV3);_pgV1.add(_pgV3).multiplyScalar(0.5).applyMatrix4(_pgM);
  parts.head.getWorldPosition(_pgV2);_pgV2.applyMatrix4(_pgM);
  ['1','-1'].forEach(function(sd){var s=(sd==='1')?1:-1,a=parts['arm'+sd],eG=parts['elbow'+sd],hnd=parts['hand'+sd];
    if(!a||!eG||!hnd)return;
    for(var it=0;it<2;it++){                              // 2 fixpunkt-iterationen genuegen
      eG.getWorldPosition(_pgV3);_pgV3.applyMatrix4(_pgM);
      var d1=_segPointDist(_pgV3.x,_pgV3.y,_pgV3.z,_pgV1.x,_pgV1.y,_pgV1.z,_pgV2.x,_pgV2.y,_pgV2.z);
      hnd.getWorldPosition(_pgV3);_pgV3.applyMatrix4(_pgM);
      var d2=_segPointDist(_pgV3.x,_pgV3.y,_pgV3.z,_pgV1.x,_pgV1.y,_pgV1.z,_pgV2.x,_pgV2.y,_pgV2.z);
      var pen=torsoR-Math.min(d1,d2);
      if(pen<=0.005)break;
      a.rotation.z+=s*pen*0.9;                            // abduktion oeffnet den kuerzesten weg nach draussen
      a.updateMatrixWorld(true);}});}                     // nur den arm-teilbaum nachziehen (parent-matrizen sind frisch)
// ===================== DER SPIEL-MODUS: DER NINJA-PARK IST DER SPIELPLATZ DER WELT (w4-koerper-park) =====================
// LABOR = WELT: der Leib bewegt sich nach DEMSELBEN Gesetz wie der Spieler der Welt — je fester Schritt (1/60 s) der EINE Plan
// (koerper-core `leibPlan`: Antrieb, Sprung, Wand- und Doppelsprung, Klettern, Rutsch, die Verben an den Geräten), die Vertikale
// (`leibImpuls` · `leibFall`) und die Erdung (`leibLandung`) in Metern unter der Erd-Schwere; der Kontakt des Labors (die Park-
// Boxen: die Substanz der Werke, KIND_POLICY) trägt die Kapsel des Leibs (LEIB.kapsel). Die Pose: der Gang-Takt und die Rig-Pose
// der Welt (`leibGangTakt` · `leibRigPose`, das Rig auf denselben Gelenken wie `_buildHumanoidRig`), die Luft (`leibLuftPose`)
// und je Verb und Phase der EINE Löser (`leibVerbPose`). Der Park: die acht Geräte des Fachwerks (fachwerk GERAETE, gebaut von
// `buildInstance`, ihr Angebot `geraetAngebot`) auf einem Spielplatz-Boden. Die Arcade-Zeile (NINJA_FEEL), die Hocke, der
// Hocke-Tunnel, der kurze Sprung beim Loslassen und die Feel-Schichten (Anlauf-Neigung, Kurven-Lage) fielen: die Welt kennt sie nicht.
var FC = window.__fachwerkCore;
if (!FC || !FC.GERAETE || typeof FC.geraetAngebotIn !== 'function' || typeof FC.buildInstance !== 'function') throw new Error('Kern-Pflicht: fachwerk GERAETE/geraetAngebotIn/buildInstance (das Labor stellt die Werke der Welt auf)');
['leibPlan','leibSitz','leibGlieder','leibSchwenk','leibSchwenkPunkt','leibImpuls','leibFall','leibLandung','leibRichtung','leibZustand','leibKette','leibMasse','leibWerte','leibAbdruck','leibSprungKraft','leibGangTakt','leibRig','leibRigNeutral','leibRigPose','leibLuftPose','leibVerbPose','leibGeraetAusschwingen','leibMassstab','leibSohle','leibGussLage','leibStossPose','leibPoseWinkel','leibSollUrteil','leibPose','handVerfehlt','leibGriff','greifBeginn','greifPose','handSpringt'].forEach(function(f){if(typeof KC[f]!=='function')throw new Error('Kern-Pflicht: koerper '+f);});
var M_E = KC.leibMassstab();                 // Meter je Gelenk-Einheit: die Bühne in Metern, der Leib im Maß des Gusses
var G_WELT = KC.LEIB.sprung.refG;            // die Erd-Schwere (m/s²), dieselbe wie die Welt bei Spiel-Beginn
var KAPSEL = KC.LEIB.kapsel;                 // die Kapsel des Leibs (Sohle, Stufe, Haftung, Wand-Radius) — die der Welt
var _KAM = window.__koerperCore.bewegung.kamera;   // K06 — DER LEIB DER KAMERA: armRadiusM (die Kugel) + armRuhe (die Glättung) aus fx.bewegung.kamera
if (!_KAM || !isFinite(_KAM.armRadiusM) || !isFinite(_KAM.armRuhe)) throw new Error('Kern-Pflicht: koerper fx.bewegung.kamera');
// DER PLATZ (Meter, Gier): der Start bei 0/0 blickt nach +z; die Kletterwand und das Gerüst wenden ihre Front zum Start
var PARK_PLAN = [
  { id: 'schwebebalken', x: -3.5, z: 5.5, gier: 0 },
  { id: 'kletterwand', x: 0.5, z: 9.0, gier: Math.PI },
  { id: 'hangelbahn', x: 4.5, z: 6.5, gier: 0 },
  { id: 'turnreck', x: 8.5, z: 3.0, gier: 0 },
  { id: 'sprossengeruest', x: -8.0, z: 9.5, gier: Math.PI },
  { id: 'turmrutsche', x: -4.0, z: 14.5, gier: 0 },
  { id: 'doppelschaukel', x: 6.5, z: 13.5, gier: 0 },
  { id: 'balkenwippe', x: 0.5, z: 18.0, gier: 0 },
];
var parkTeile = [], parkAngebote = [], parkSchwenk = [], parkGroup = new THREE.Group();
// der Hang: Neigung rx um x (−30°: steigt nach +z), Dicke 2 m, die Deckfläche y = 0 bei z 1,5 und 5,20 m bei z 10,5 (tan 30° · 9 m);
// 7 m breit (x −17,5 … −10,5), damit der Leib ihn auch QUER über fünf Schritte geht (platz4, B3c: auf · ab · quer)
var HANG = (function () { var a = -Math.PI / 6, h1 = 1, zm = 6, s = Math.sin(a), c = Math.cos(a); return { rx: a, h: [3.5, h1, 5.8], c: [-14, -(h1 + 4.5 * s) / c, zm], x: -14, z0: 1.5, z1: 10.5 }; })();
parkGroup.visible = false; parkGroup.scale.setScalar(1 / M_E); labor.add(parkGroup);
// ein Punkt bzw. eine Richtung des Werks in den Welt-Rahmen (die Lage des Plans: Gier um y wie THREE rotation.y, die Höhe y)
function _parkPunkt(P, q) { var c = Math.cos(P.gier), s = Math.sin(P.gier); return [P.x + q[0] * c + q[2] * s, (P.y || 0) + q[1], P.z - q[0] * s + q[2] * c]; }
// DAS WERK ALS GESETZ (Daten, ohne Bild): seine Substanz (KIND_POLICY, die Teile der Kollision) und sein Angebot (`geraetAngebotIn`,
// dieselbe Platzierung wie die Welt) an der Lage des Plans {id, x, y, z, gier}
function parkSubstanz(P) {
  var art = FC.GERAETE[P.id].kind, sub = FC.KIND_POLICY[art].substanz;
  sub.parts.forEach(function (t) {
    var rx = (t.rotation && t.rotation.x) || 0;
    parkTeile.push({ c: _parkPunkt(P, [t.position.x, t.position.y, t.position.z]), h: [t.size.x / 2, t.size.y / 2, t.size.z / 2], gier: P.gier, rx: rx, tritt: !!t.tritt, werk: P.id });
  });
  FC.geraetAngebotIn(P.id, { x: P.x, y: P.y || 0, z: P.z, gier: P.gier, skala: 1 }).forEach(function (b) { b.werk = P.id; parkAngebote.push(b); });
}
function buildPark() {
  // der Boden des Spielplatzes (Fallschutz: Rindenmulch) — Oberkante y = 0
  var boden = new THREE.Mesh(new THREE.BoxGeometry(44, 1, 44), new THREE.MeshStandardMaterial({ color: 0x5b4a3a, roughness: 0.97, metalness: 0 }));
  boden.position.set(0, -0.5, 8); boden.receiveShadow = true; parkGroup.add(boden);
  parkTeile.push({ c: [0, -0.5, 8], h: [22, 0.5, 22], gier: 0, rx: 0, tritt: true });
  PARK_PLAN.forEach(function (P) {
    var g = FC.buildInstance(P.id, 1, 0);
    g.position.set(P.x, 0, P.z); g.rotation.y = P.gier;
    g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } if (o.userData && o.userData.__schwenk) parkSchwenk.push({ obj: o, plan: P, info: o.userData.__schwenk }); });
    parkGroup.add(g);
    parkSubstanz(P);
  });
  // DER HANG (spieler1, B3 der Schlange): eine Rampe aus Rindenmulch, 30° (die steilste Neigung, die der Gang der Welt noch geht, bevor
  // `hang.maxSlopeY` rutscht), 9 m waagrecht von z 1,5 nach 10,5 bei x −14 — ein geneigtes Tritt-Teil wie die Bahn der Rutsche: die
  // Kapsel steht auf ihrer Ebene (`_boxOben`), der Fuß auf dem Boden unter ihm (`playFussAmBoden`)
  var H = HANG, hm = new THREE.Mesh(new THREE.BoxGeometry(2 * H.h[0], 2 * H.h[1], 2 * H.h[2]), new THREE.MeshStandardMaterial({ color: 0x6b5843, roughness: 0.97, metalness: 0 }));
  hm.position.set(H.c[0], H.c[1], H.c[2]); hm.rotation.x = H.rx; hm.castShadow = true; hm.receiveShadow = true; parkGroup.add(hm);
  parkTeile.push({ c: H.c.slice(), h: H.h.slice(), gier: 0, rx: H.rx, tritt: true, werk: 'hang' });
  parkSchwenk.forEach(function (S) { S.ang = parkAngebote.find(function (a) { return a.werk === S.plan.id && a.teil === S.info.teil; }) || null; if (!S.ang) throw new Error('Labor: das schwingende Teil ' + S.info.teil + ' von ' + S.plan.id + ' hat kein Angebot'); });
}
// ein Welt-Punkt in den Rahmen der Box (Gier um y, dann Neigung rx um x)
function _boxLokal(b, p) { var dx = p[0] - b.c[0], dy = p[1] - b.c[1], dz = p[2] - b.c[2], cg = Math.cos(b.gier), sg = Math.sin(b.gier); var x = dx * cg - dz * sg, z = dx * sg + dz * cg, c = Math.cos(b.rx), s = Math.sin(b.rx); return [x, dy * c + z * s, -dy * s + z * c]; }
buildPark();
// DER LEIB DES SPIELS: der Zustand des EINEN Gesetzes (dieselben Felder wie der Wirt), die Lage (m, der Fuß-Punkt: die Sohle steht
// dort), Blick und Kamera, das Leben (Ausdauer), der Gang-Halter; die Werte der Seele (Tempo, Sprung, Masse) aus dem Gesetz des Leibs
var play = { on: false, cam: 'third', yaw: 0, pitch: 0.22, p: [0, 0, 0], t: 0, L: null, leben: { stamina: 100 }, halter: { walkPhase: 0 }, camX: 0, camY: 5, camZ: -9, lookX: 0, lookY: 3, lookZ: 0, fov: 35, fovBase: 35, posY: 0, vx: 0, vy: 0, vz: 0, onGround: true, faceYaw: 0, werte: null, masse: 0, kette: null, rig: null, M: null, Z: null, sohleY: 0 };
var keys = {};
var leibGruppe = new THREE.Group(); labor.add(leibGruppe); leibGruppe.rotation.order = 'YXZ';
// DIE VERB-TAFEL des Schritts aus den Tasten (dieselben Felder und Tasten wie die Welt: W/S vor, A/D quer — quer + = links, A —,
// Shift Sprint, Leertaste Sprung, C Rutsch und Sitz)
function playTafel() { if (vorf) return vorfTafel(); return { vor: (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0), quer: (keys['KeyA'] ? 1 : 0) - (keys['KeyD'] ? 1 : 0), sprint: !!keys['ShiftLeft'], sprung: !!keys['Space'], rutsch: !!keys['KeyC'] }; }
addEventListener('keydown', function (ev) { if (!play.on) return; keys[ev.code] = true;
  if (ev.code === 'KeyV' && !ev.repeat) play.cam = (play.cam === 'third') ? 'fps' : 'third';
  if (ev.code === 'Escape') exitPlay();
  if (ev.code === 'KeyR' && !ev.repeat) resetRun();
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'KeyC'].indexOf(ev.code) >= 0) ev.preventDefault(); });
addEventListener('keyup', function (ev) { keys[ev.code] = false; });
document.addEventListener('mousemove', function (ev) { if (!play.on || document.pointerLockElement !== renderer.domElement) return;
  play.yaw -= ev.movementX * 0.0024; play.pitch = Math.max(-0.85, Math.min(0.85, play.pitch - ev.movementY * 0.0022)); });
// DIE GESTALT IM SPIEL: das Rig der Welt auf den Gelenken des Gusses (dieselbe Zuordnung wie `_buildHumanoidRig`), die Kette des
// Lösers, die Bein-Maße in Metern (wie `_gaitBeinMass`: Gelenk-Länge × Skala × Maßstab), die Gang-Zeile der Erd-Schwere, die
// Sohle der Ruhe-Pose (die tiefste Fläche der L0 wie `sohleY` der Welt), die Werte und die Masse der Seele
function playLeib() {
  var t = parts, need = ['mensch', 'torso', 'head', 'arm1', 'arm-1', 'elbow1', 'elbow-1', 'hand1', 'hand-1', 'hip1', 'hip-1', 'knee1', 'knee-1', 'ankle1', 'ankle-1'];
  need.forEach(function (n) { if (!t[n]) throw new Error('Labor: dem Guss fehlt das Gelenk ' + n + ' (das Rig der Welt)'); });
  play.rig = gestalt.rig; // das Rig des Kerns (koerper `leibRig`), gebaut in der Ruhe des Gusses (`gestaltNeu`): die Ruhe der Arme reist mit
  var sk = gestalt.sk, s = t.mensch.scale;
  // die Höhe des Sitzes und die Dicke der Glieder aus der gegossenen Haut (koerper `leibSitz` · `leibGlieder`, dieselbe Messung wie die Welt)
  play.kette = KC.leibKette(Object.assign({}, sk, { sitz: KC.leibSitz(gestalt.root, sk, t), glieder: KC.leibGlieder(gestalt.root, sk, t) })); play.masse = KC.leibMasse(sk); play.werte = KC.leibWerte(params);
  var l1 = t.knee1.position.length(), l2 = t.ankle1.position.length();
  play.M = { l1: l1, l2: l2, wpl: Math.abs(s.y) * M_E, wz: Math.abs(s.z) * M_E, L: (l1 + l2) * Math.abs(s.y) * M_E };
  play.Z = Object.assign({}, KC.bewegung.gang, { g: G_WELT });
  // die Sohle des gebauten Fußes (koerper `leibSohle`, dieselbe Messung wie die Welt): [Spitze, Sohle, Ferse] im Knöchel-Raum
  play.sohle = { 1: KC.leibSohle(gestalt.root, t.ankle1), '-1': KC.leibSohle(gestalt.root, t['ankle-1']) };
  if (!play.sohle[1] || !play.sohle['-1']) throw new Error('Labor: der Guss trägt keine Haut am Knöchel (leibSohle)');
}
// DAS FENSTER IN DEN KERN (die EINE Matrix-Tafel der Hülle, dieselbe in Tetrapoda): im Spiel geht der Leib der Welt (leibPlan ·
// leibGangTakt · leibRigPose) — die Tafel zeigt die Phasen der beiden Beine (walkPhase, das zweite um π, wie tetrapoda gangBecken),
// die Knöchel und das Lot des Beckens über der Stützfläche der stehenden Füße; außerhalb des Spiels ruht sie
var matrixGlieder = { von: null, n: 0 };
var matrixTafel = AnazhHuelle.matrix({ ziel: document.body, quelle: 'koerper leibGangTakt · leibRigPose — der Leib der Welt', lesen: function () {
  if (!play.on || !play.rig || !play.gait) return null;
  var r = play.rig, v = new THREE.Vector3(), f = [], w = play.halter.walkPhase || 0;
  [r.legL.ankle, r.legR.ankle].forEach(function (a) { a.getWorldPosition(v); f.push([v.x, v.z]); });
  r.hips.getWorldPosition(v);
  if (matrixGlieder.von !== character) { matrixGlieder.von = character; matrixGlieder.n = 0; character.traverse(function (o) { if (o.isBone || (o.isGroup && o.name)) matrixGlieder.n++; }); }
  var n = matrixGlieder.n;
  return { glieder: n, art: play.gs ? play.gs.art : 'stand', S: play.gait.w > 0.05 ? play.gait.S : 0, tast: play.gait.tast, phasen: [w, w + Math.PI], fuesse: f, namen: ['L', 'R'], schwerpunkt: [v.x, v.z], gier: play.faceYaw, meterJe: 1 };
} });
matrixTafel.el.style.display = 'none';
// DIE SPUR DES LEIBS IM SPIEL (spur1 8.12., das Fach Spur der Hülle `spurFach`): was das Bild ohnehin rechnet — die Lage des Leibs
// (`play.p`, Meter), sein Tempo, die Stütze je Fuß aus dem Takt des Gesetzes (die Phasen der Matrix-Tafel, tetrapoda `gangFuss`)
// und die Gelenke des Rigs (das Stroboskop, Marey 1882), über die Uhr des Spiels. Der Nerv: keine Lage rückt schneller als der
// schnellste Mensch (Bolt, Berlin 2009: 12,35 m/s Spitze → 12,4 m/s). Außerhalb des Spiels ruht die Spur, ein neuer Lauf ist ein Schnitt.
var SPUR_RIG = [['hips', 'hips'], ['head', 'head'], ['schulterL', 'armL', 'shoulder'], ['ellbogenL', 'armL', 'elbow'], ['handL', 'armL', 'wrist'], ['schulterR', 'armR', 'shoulder'], ['ellbogenR', 'armR', 'elbow'], ['handR', 'armR', 'wrist'], ['hufteL', 'legL', 'hip'], ['knieL', 'legL', 'knee'], ['knoechelL', 'legL', 'ankle'], ['hufteR', 'legR', 'hip'], ['knieR', 'legR', 'knee'], ['knoechelR', 'legR', 'ankle']];
var spurLeib = { rig: null, w: null, glieder: [], v: new THREE.Vector3() };
function spurWerteLeib() {
  if (!play.on || !play.rig || !play.gait) return null;
  var r = play.rig, S = spurLeib, w, i;
  if (S.rig !== r) {
    S.rig = r; S.glieder = SPUR_RIG.map(function (z) { return [z[0], z.length === 2 ? r[z[1]] : r[z[1]] && r[z[1]][z[2]]]; }).filter(function (z) { return !!z[1]; });
    S.w = { lage: [0, 0, 0], v: 0, L: false, R: false }; S.glieder.forEach(function (z) { S.w[z[0]] = [0, 0, 0]; });
    if (STUDIO.spur) STUDIO.spur.schnitt();
  }
  w = S.w; w.lage[0] = play.p[0]; w.lage[1] = play.p[1]; w.lage[2] = play.p[2];
  w.v = Math.hypot(play.L.playerVel.x(), play.L.playerVel.z());
  for (i = 0; i < S.glieder.length; i++) { var a = w[S.glieder[i][0]]; S.v.setFromMatrixPosition(S.glieder[i][1].matrixWorld); a[0] = S.v.x; a[1] = S.v.y; a[2] = S.v.z; }
  // die Hüfte ist die Mitte der Hüft-Gelenke (das Becken), nicht die Wurzel des Rigs auf Fußhöhe (spur2 FUND d917ba9c8c, spieler1)
  if (w.hufteL && w.hufteR) for (i = 0; i < 3; i++) w.hips[i] = (w.hufteL[i] + w.hufteR[i]) / 2;
  // das Gleiten des stehenden Fußes seit seinem Aufsetzen (cm, koerper `stuetzGleiten`; 0 im Schwung) — der Nerv „FUSS GLEITET“ über 1 cm
  w.gleitenL = 100 * gleiten.letzt.L; w.gleitenR = 100 * gleiten.letzt.R;
  var g = play.gait, St = g.w > 0.05 ? g.S : 0, ph = play.halter.walkPhase || 0;
  // ein Fuß stützt nur am Boden im Gang (wie `playPose`: ohne Verb oder balancierend, nicht in der Luft) — auf Schaukel, Wand, Reck trägt kein Fuß
  var amBoden = (!play.L.leibVerb || play.L.leibVerb.verb === 'balancieren') && !play.L.isInAir;
  w.L = amBoden && (!(St > 0) || _TC.gangFuss(ph, St, g.tast).hub === 0); w.R = amBoden && (!(St > 0) || _TC.gangFuss(ph + Math.PI, St, g.tast).hub === 0);
  // die Hand am Ziel (`greifTakt`): der Abstand der gezeigten Hand von ihrem Ziel (cm) und der Nerv „HAND VERFEHLT“ als Band
  w.handFehlerCm = greif.hand ? greif.fehler * 100 : 0; w.handVerfehlt = !!(greif.hand && greif.nerv); w.handDrehGrad = greif.hand ? greif.dreh : 0;
  return w;
}
// DIE HAND GREIFT (hand1 9.12., Sprosse erleben.spieler.hand#1 — B5 „Greifen mit IK, die Hand trifft“): vor dem Start steht eine Werkbank
// mit Werkzeug (je ein Stiel und ein Kopf); der Griffpunkt eines Werkzeugs ist die Mitte seines Stiels (die Regel von bau-buch
// `_attachPointFor(bp, "griff")`: der stiel-artigste Teil). DIE ABSICHT: steht der Leib, nimmt die linke Hand das Werkzeug, das dem
// Blick am nächsten liegt und das sie erreicht (koerper `armIK` reicht, von der Schulter des gezeigten Leibs). Das Ziel ist eine
// FUNKTION der Zeit seit dem Wechsel der Absicht (Geschichte: der Wechsel mit Uhr und Hand-Lage), nie ein Nachzieher: die Hand fährt
// das Minimum-Ruck-Profil (Flash & Hogan 1985, J Neurosci 5:1688: s(τ) = 10τ³ − 15τ⁴ + 6τ⁵, Greifbewegung 0,5–1 s → koerper GREIF_GESETZ, Lage UND Drehung, hand2) vom
// Ort des Wechsels zum Griffpunkt; der EINE Löser (`leibPose`, die Beuge geschlossen aus `_beugeZu`) stellt Schulter und Ellbogen über
// die Gang-Pose. Gemessen wird die GEZEIGTE Hand (die Mitte der Hand des Rigs) gegen ihr Ziel — der Nerv „HAND VERFEHLT“ (koerper
// `handVerfehlt`, ≤ 1 cm) meldet beim Bruch-Buch der Bühne.
var GREIF = { werkbank: { x: 0.15, z: 0.3, y: 1.0, b: 1.0, t: 0.4 }, an: true };
var GREIF_WERKZEUG = [
  { name: 'Hammer', x: 0.28, z: 0.26, gier: 0.3, stiel: 0.26, kopf: [0.1, 0.035, 0.035] },
  { name: 'Meißel', x: 0.1, z: 0.27, gier: -0.2, stiel: 0.16, kopf: [0.02, 0.02, 0.05] },
  { name: 'Zange', x: 0.42, z: 0.3, gier: 0.6, stiel: 0.18, kopf: [0.04, 0.02, 0.05] },
  { name: 'Hobel', x: 0.22, z: 0.4, gier: 0.0, stiel: 0.08, kopf: [0.06, 0.06, 0.2] },
  { name: 'Säge (jenseits)', x: -0.15, z: 0.45, gier: 1.2, stiel: 0.1, kopf: [0.28, 0.08, 0.005] },
  { name: 'Axt (jenseits)', x: 0.0, z: 0.6, gier: 0.9, stiel: 0.36, kopf: [0.1, 0.05, 0.02] },
];
var greif = { ziel: null, von: null, t0: 0, tVor: -1, hand: null, fehler: 0, beuge: 0, nerv: null, gemeldet: false, gruppe: new THREE.Group(), v: new THREE.Vector3(), w: new THREE.Vector3() };
(function () {
  var W = GREIF.werkbank, holz = new THREE.MeshStandardMaterial({ color: 0x8a6440, roughness: 0.85 }), eisen = new THREE.MeshStandardMaterial({ color: 0x6d6f73, roughness: 0.45, metalness: 0.8 });
  var platte = new THREE.Mesh(new THREE.BoxGeometry(W.b, 0.06, W.t), holz); platte.position.set(W.x, W.y - 0.03, W.z + 0.12); greif.gruppe.add(platte);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (e) { var b = new THREE.Mesh(new THREE.BoxGeometry(0.06, W.y - 0.06, 0.06), holz); b.position.set(W.x + e[0] * (W.b / 2 - 0.05), (W.y - 0.06) / 2, W.z + 0.12 + e[1] * (W.t / 2 - 0.05)); greif.gruppe.add(b); });
  parkTeile.push({ c: [W.x, (W.y - 0.06) / 2, W.z + 0.12], h: [W.b / 2, W.y / 2, W.t / 2], gier: 0, rx: 0, tritt: true, werk: 'werkbank' });
  GREIF_WERKZEUG.forEach(function (Z) {
    var g = new THREE.Group(); g.position.set(Z.x, W.y + 0.02, Z.z); g.rotation.y = Z.gier;
    var st = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, Z.stiel), holz); g.add(st);
    var k = new THREE.Mesh(new THREE.BoxGeometry(Z.kopf[0], Z.kopf[1], Z.kopf[2]), eisen); k.position.set(0, 0, Z.stiel / 2 + Z.kopf[2] / 2); g.add(k);
    greif.gruppe.add(g); Z.griff = [Z.x, W.y + 0.02, Z.z]; Z.achse = [Math.sin(Z.gier), 0, Math.cos(Z.gier)]; // die Mitte des Stiels (Welt, m)
  });
  parkGroup.add(greif.gruppe);
})();
// die Absicht: das erreichbare Werkzeug, das dem Blick am nächsten liegt (der Kosinus zwischen Blick und Linie Schulter → Griff), oder
// keins. Erreichbar heißt: die Pose des Griffs reicht (koerper leibPose `reicht`, `armIK` im Rahmen und mit dem Glied des Lösers) —
// bis hier fragte die Absicht `armIK` aus der Schulter des Rigs mit geschätztem Handgelenk, und die Hand griff 2,5–3,7 cm neben Zange
// und Hobel, die nur so erreichbar schienen
function greifAbsicht(S, basis) {
  var ld = [Math.sin(play.yaw) * Math.cos(play.pitch), Math.sin(play.pitch), Math.cos(play.yaw) * Math.cos(play.pitch)], best = null, bc = -2;
  for (var i = 0; i < GREIF_WERKZEUG.length; i++) {
    var Z = GREIF_WERKZEUG[i];
    if (!KC.leibPose(play.kette, Object.assign({}, basis, { haende: { hand1: Z.griff }, griff: { hand1: Z.achse } })).reicht.hand1) continue;
    var d = [Z.griff[0] - S[0], Z.griff[1] - S[1], Z.griff[2] - S[2]], n = Math.hypot(d[0], d[1], d[2]), c = (d[0] * ld[0] + d[1] * ld[1] + d[2] * ld[2]) / n;
    if (c > bc) { bc = c; best = Z; }
  }
  return best;
}
// je Bild im Stand (kein Verb, kein Gang): Absicht → der Wechsel (koerper `greifBeginn`, Geschichte mit Uhr) → Lage UND Drehung der Hand f(t)
// (`greifPose`, Minimum-Ruck, der EINE Löser über der Gang-Pose) → die gezeigte Hand gegen ihr Ziel, ihre Drehung gegen das vorige Bild
function greifTakt() {
  var L = play.L, v = L.playerVel, r = play.rig;
  // die Hand des vorigen Bilds (wechselt die Absicht im Griff, fährt sie von dort) — nach einem Sprung der Uhr (ein neuer Lauf) gilt sie nicht
  var dtS = play.t - greif.tVor; // die Zeit dieses Bilds (s) — der Nerv urteilt je Bild auf 1/30 s gerechnet
  var vor = play.t > greif.tVor && play.t - greif.tVor < 0.1 ? greif.zeig : null; greif.hand = null; greif.zeig = null; greif.tVor = play.t;
  if (!(play.t >= greif.t0)) greif.ziel = null;
  if (!GREIF.an || L.leibVerb || L.isInAir || Math.hypot(v.x(), v.z()) > 0.1) { greif.ziel = null; return; }
  leibGruppe.updateMatrixWorld(true);
  var sh = r.armL.shoulder.getWorldPosition(new THREE.Vector3()), el = r.armL.elbow.getWorldPosition(new THREE.Vector3()), qh = r.armL.wrist.getWorldQuaternion(new THREE.Quaternion());
  var hm = play.kette.handMitte.hand1, hmW = r.armL.wrist.localToWorld(new THREE.Vector3(hm[0], hm[1], hm[2]));
  var hp = r.hips.getWorldPosition(new THREE.Vector3()), tq = parts.torso.rotation, kq = parts.head.rotation;
  var basis = { wurzel: { p: [hp.x, hp.y, hp.z], gier: play.faceYaw }, rumpf: { x: tq.x, y: tq.y, z: tq.z }, kopf: { x: kq.x, y: kq.y, z: kq.z } };
  var S = [sh.x, sh.y, sh.z];
  var Z = greifAbsicht(S, basis);
  if (!Z) { greif.ziel = null; return; }
  var von = vor || { p: [hmW.x, hmW.y, hmW.z], q: qh.toArray(), ell: [el.x, el.y, el.z], s: S };
  if (greif.ziel !== Z) { greif.ziel = Z; greif.t0 = play.t; greif.G = KC.greifBeginn(play.kette, basis, 'hand1', von, { punkt: Z.griff, achse: Z.achse }); greif.wechsel = (greif.wechsel || 0) + 1; var qa = von.q, qb = greif.G.nach.q; greif.altSprung = Math.max(greif.altSprung || 0, 2 * Math.acos(Math.min(1, Math.abs(qa[0] * qb[0] + qa[1] * qb[1] + qa[2] * qb[2] + qa[3] * qb[3]))) * 180 / Math.PI); } // der Wechsel (altSprung: die Drehung, die das Gesetz vor hand2 in EINEM Bild sprang) der Absicht: Geschichte mit Uhr
  var GP = KC.greifPose(play.kette, basis, greif.G, play.t - greif.t0), P = GP.pose; // der Stiel quer in der Faust (koerper `_griff`, dasselbe Gesetz wie an jedem Gerät)
  // die Wurzel wie im Verb (playPose): die Gier wandert aus der Gruppe in die Hüfte, nur Schulter, Ellbogen und Hand der linken Seite
  leibGruppe.rotation.set(0, 0, 0); leibGruppe.updateMatrixWorld(true);
  var eltern = r.hips.parent, qe = new THREE.Quaternion(); eltern.getWorldQuaternion(qe);
  var w = new THREE.Vector3(P.wurzel.p[0], P.wurzel.p[1], P.wurzel.p[2]); eltern.worldToLocal(w); r.hips.position.copy(w);
  r.hips.quaternion.copy(qe.invert().multiply(new THREE.Quaternion().fromArray(P.wurzel.q)));
  ['arm1', 'elbow1', 'hand1'].forEach(function (n) { parts[n].quaternion.fromArray(P.q[n]); });
  leibGruppe.updateMatrixWorld(true);
  var h = r.armL.wrist.localToWorld(new THREE.Vector3(hm[0], hm[1], hm[2])), e2 = r.armL.elbow.getWorldPosition(new THREE.Vector3()), s2 = r.armL.shoulder.getWorldPosition(new THREE.Vector3()), q2 = r.armL.wrist.getWorldQuaternion(new THREE.Quaternion()).toArray();
  var ob = e2.clone().sub(s2).normalize(), ua = h.clone().sub(e2).normalize();
  greif.hand = [h.x, h.y, h.z]; greif.zeig = { p: greif.hand, q: q2, ell: [e2.x, e2.y, e2.z], s: [s2.x, s2.y, s2.z] };
  // das Soll: unterwegs der Punkt des Wegs, im Griff die Mitte der Hand an der Stange aus der GEZEIGTEN Schulter (koerper `_griff`)
  var soll = GP.lage.fertig ? KC.leibGriff([s2.x, s2.y, s2.z], Z.griff, Z.achse).mitte : GP.lage.p;
  greif.fehler = Math.hypot(h.x - soll[0], h.y - soll[1], h.z - soll[2]); greif.beuge = Math.acos(Math.max(-1, Math.min(1, ob.dot(ua))));
  // die Drehung der Hand gegen das vorige Bild (°) — der Nerv „HAND SPRINGT“ (koerper `handSpringt`, 10° je Bild)
  greif.dreh = vor ? (2 * Math.acos(Math.min(1, Math.abs(vor.q[0] * q2[0] + vor.q[1] * q2[1] + vor.q[2] * q2[2] + vor.q[3] * q2[3])))) * 180 / Math.PI : 0;
  greif.drehMax = Math.max(greif.drehMax || 0, greif.dreh); if (GP.lage.fertig) greif.fehlerMax = Math.max(greif.fehlerMax || 0, greif.fehler); // über den Lauf: der grösste Sprung, der grösste Fehler im Griff
  greif.loeser = P.fehler.hand1; // der Rest des Lösers (m): was die Länge des Arms nicht erreicht
  greif.nerv = KC.handVerfehlt(greif.fehler, P.reicht.hand1, greif.beuge);
  var springt = vor ? KC.handSpringt(vor.q, q2, dtS) : null;
  if ((greif.nerv || springt) && !greif.gemeldet) {
    greif.gemeldet = true;
    var text = greif.nerv ? 'HAND VERFEHLT koerperstudio: ' + Z.name + ' ' + greif.nerv.wie + ' ' + (greif.nerv.m * 100).toFixed(2) + ' cm (Schwelle ' + (greif.nerv.schwelle * 100).toFixed(1) + ' cm) — t ' + play.t.toFixed(2) + ' s · Täter hand1 (koerper armIK/leibPose)' : 'HAND SPRINGT koerperstudio: ' + Z.name + ' ' + springt.grad.toFixed(1) + '° in einem Bild (Schwelle ' + springt.schwelle + '°) — t ' + play.t.toFixed(2) + ' s · Täter hand2 (koerper greifBeginn/greifLage)';
    var wirt = STUDIO.buehne.wirt; if (wirt && typeof wirt._bruchMelden === 'function') wirt._bruchMelden(text); else console.error(text);
  }
  if (!greif.nerv && !springt) greif.gemeldet = false;
}
// der Leib im Spiel: er zieht aus dem Werk der Bühne in die Gruppe des Spiels (Labor-Einheiten; der Leib selbst trägt Meter, seine
// Sohle steht im Fuß-Punkt der Gruppe — der Wirt stellt sie auf −PLAYER_FOOT_OFFSET seines Rahmens); Boden und Werk der Bühne ruhen,
// der Park trägt ihn, die Sonne folgt ihm
var _leibHeim = null;
function enterPlay() {
  if (!gestalt) return;
  play.on = true; controls.enabled = false; parkGroup.visible = true; emoMode = 'play';
  if (matrixTafel) matrixTafel.el.style.display = '';
  playLeib();
  var L = gestalt.leib, A = STUDIO.buehne.wirt.constructor;
  _leibHeim = { eltern: L.parent, p: L.position.clone(), q: L.quaternion.clone(), s: L.scale.clone() };
  leibGruppe.add(L); L.position.set(0, A.PLAYER_FOOT_OFFSET / M_E, 0); L.quaternion.identity(); L.scale.setScalar(1 / M_E);
  var gr = STUDIO.buehne.grund(); if (gr) gr.visible = false;
  document.getElementById('ui').style.display = 'none'; document.getElementById('playHint').style.display = 'block'; document.getElementById('hud').style.display = 'block';
  play.fovBase = camera.fov; play.fov = camera.fov; resetRun();
  AnazhHuelle.zeiger(renderer.domElement);
}
function exitPlay() {
  play.on = false; controls.enabled = true; parkGroup.visible = false;
  if (matrixTafel) matrixTafel.el.style.display = 'none';
  if (_leibHeim && gestalt) { var L = gestalt.leib; _leibHeim.eltern.add(L); L.position.copy(_leibHeim.p); L.quaternion.copy(_leibHeim.q); L.scale.copy(_leibHeim.s); }
  _leibHeim = null; leibGruppe.position.set(0, 0, 0); leibGruppe.rotation.set(0, 0, 0);
  var gr = STUDIO.buehne.grund(); if (gr) gr.visible = true;
  if (STUDIO.stand) STUDIO.buehne.sonneUeber(STUDIO.stand.mitte.x, STUDIO.stand.mitte.y, STUDIO.stand.mitte.z);
  if (headGroup) headGroup.visible = true;
  character.position.set(0, 0, 0); character.rotation.set(0, 0, 0);
  document.getElementById('ui').style.display = ''; document.getElementById('playHint').style.display = 'none'; document.getElementById('hud').style.display = 'none'; camera.fov = play.fovBase; camera.updateProjectionMatrix();
  if (document.pointerLockElement) document.exitPointerLock(); emoMode = 'idle'; emo.set('idle'); STUDIO.rahmen();
}
function resetRun() {
  // ein neuer Lauf ist ein SPRUNG des Orts (Satz 8: Geschichte, kein Schritt des Leibs) — die Spur schneidet, ihr Nerv misst nie über ihn hinweg (praesenz1)
  if (STUDIO.spur) STUDIO.spur.schnitt();
  play.L = KC.leibZustand(); play.p = [0, 0, 0]; play.t = 0; play.yaw = 0; play.leben = { stamina: 100 }; play.halter = { walkPhase: 0 };
  play.L.lastGroundedTime = 0; play.amBoden = true;
  play.steht = false; FUSS.L.on = FUSS.R.on = false; gleiten.L = {}; gleiten.R = {}; gleiten.letzt.L = gleiten.letzt.R = 0;
  parkAngebote.forEach(function (a) { a.zustand = {}; });
  play.camX = 0; play.camY = 5; play.camZ = -9;
}
renderer.domElement.addEventListener('click', function () { if (play.on && document.pointerLockElement !== renderer.domElement) AnazhHuelle.zeiger(renderer.domElement); });
document.getElementById('btnPlay').addEventListener('click', enterPlay);
// DER WIRT DES GESETZES im Labor (die Rückrufe des Plans): geerdet nach dem letzten Kontakt, am Steilhang kein Sprung (das Labor
// trägt keinen), der Abdruck aus Kraft und Masse unter der Erd-Schwere, der Kopfraum unter den Park-Boxen
function _playOrt(T) {
  var W = play.werte, L = play.L;
  return { tempo: T.sprint ? W.sprintSpeed : W.speed, gehTempo: W.speed, hang: 1, ritt: null, rittKAcc: null, rittKBrake: null, reitet: false, fahr: null, wasser: false, wasserKBrake: 0,
    leben: play.leben, angebote: parkAngebote, lage: play.p, beinM: play.M.L, mass: play.kette.mass, masse: play.masse, g: G_WELT,
    amBoden: function () { return play.amBoden; }, hangSprung: function () { return false; },
    abdruck: function () { return KC.leibAbdruck(KC.leibSprungKraft(W.jumpPower, play.masse), play.masse, G_WELT); }, kopfraum: function () { return _kopfraum(); } };
}
function _kopfraum() {
  var top = play.p[1] + 2 * KAPSEL.fussM, best = Infinity;
  parkTeile.forEach(function (b) { if (b.rx) return; var l = _boxLokal(b, [play.p[0], top, play.p[2]]); if (Math.abs(l[0]) < b.h[0] && Math.abs(l[2]) < b.h[2] && l[1] < -b.h[1]) best = Math.min(best, -b.h[1] - l[1]); });
  return best;
}
// DER KONTAKT DES LABORS (die Kapsel des Leibs gegen die Park-Boxen, Meter): waagrecht schiebt jede Box, die das Band über der
// Stufe trifft, den Leib hinaus (die Normale ist die Wand-Wahrheit des Wandsprungs und des Kletterns, gestempelt mit der Uhr des
// Schritts), lotrecht trägt die höchste Oberkante im Band [Sohle − Haftung, Sohle + Stufe] — die Haftung nur, wer geerdet war
// die tiefste Stelle des Bands (Sohle + Stufe … Kopf, lotrecht bei x/z) in der Box: im Rahmen der Box ist das Band eine Strecke
// (lotrecht nur ohne Neigung), geschnitten mit ihrer Höhe; quer bleibt x, längs wandert z mit der Neigung — am tiefsten liegt die
// Strecke an einem ihrer Enden oder dort, wo sie die Mitte der Box kreuzt (z = 0). null: das Band trifft die Box nicht
function _bandTief(b, x, y0, y1, z) {
  var a = _boxLokal(b, [x, y0, z]), e = _boxLokal(b, [x, y1, z]), dy = e[1] - a[1], u0 = 0, u1 = 1;
  if (Math.abs(dy) < 1e-12) { if (Math.abs(a[1]) > b.h[1]) return null; }
  else { var ua = (-b.h[1] - a[1]) / dy, ub = (b.h[1] - a[1]) / dy; u0 = Math.max(0, Math.min(ua, ub)); u1 = Math.min(1, Math.max(ua, ub)); if (u0 > u1) return null; }
  var dz = e[2] - a[2], us = [u0, u1];
  if (Math.abs(dz) > 1e-12) { var uz = -a[2] / dz; if (uz > u0 && uz < u1) us.push(uz); }
  var best = null, bd = Infinity;
  for (var k = 0; k < us.length; k++) {
    var lz = a[2] + us[k] * dz, ex = Math.abs(a[0]) - b.h[0], ez = Math.abs(lz) - b.h[2];
    var d = ex > 0 && ez > 0 ? Math.hypot(ex, ez) : Math.max(ex, ez);
    if (d < bd) { bd = d; best = [a[0], lz]; }
  }
  return best;
}
// die Oberkante der Box lotrecht über x/z (ihre Deckfläche, am geneigten Teil eine Ebene), null außerhalb ihres Grundrisses (+ m)
function _boxOben(b, x, z, m) {
  var dx = x - b.c[0], dz = z - b.c[2], cg = Math.cos(b.gier), sg = Math.sin(b.gier), xg = dx * cg - dz * sg, zg = dx * sg + dz * cg;
  var c = Math.cos(b.rx), s = Math.sin(b.rx), dy = (b.h[1] - zg * s) / c, lz = (zg - b.h[1] * s) / c;
  if (Math.abs(xg) > b.h[0] + m || Math.abs(lz) > b.h[2] + m) return null;
  return b.c[1] + dy;
}
// das Band eines Teils: ein geneigtes Teil ohne Tritt (die Böcke der Schaukel, die Streben des Recks) trägt keine Stufe — es ist
// Wand für die ganze Kapsel; jedes andere ist Wand über der Stufe (darunter steigt der Leib auf es)
function _bandUnten(b) { return b.rx && !b.tritt ? 0.05 : KAPSEL.stufeM + 0.05; }
function playKontakt(dt) {
  var L = play.L, v = L.playerVel, R = KAPSEL.radiusM, p = play.p;
  var vy = KC.leibImpuls(L); vy = KC.leibFall(L, vy, -G_WELT, dt);
  var nx = p[0] + v.x() * dt, ny = p[1] + vy * dt, nz = p[2] + v.z() * dt, vx = v.x(), vz = v.z();
  for (var i = 0; i < parkTeile.length; i++) {
    var b = parkTeile[i], unten = _bandUnten(b);
    // das Band der Kapsel gegen die Box: ihre tiefste Stelle trägt die Normale (auch am geneigten Holz)
    var l = _bandTief(b, nx, ny + unten, ny + 2 * KAPSEL.fussM, nz);
    if (!l) continue;
    var ex = Math.abs(l[0]) - b.h[0], ez = Math.abs(l[1]) - b.h[2];
    if (ex >= R || ez >= R) continue;
    // kreuzt das Band die Mitte des Teils, schiebt es zur Seite, von der der Leib kam
    var sz = Math.sign(l[1]) || Math.sign(_boxLokal(b, [p[0], ny + unten, p[2]])[2]) || 1;
    var dxl, dzl;
    if (ex > 0 && ez > 0) { var d = Math.hypot(ex, ez); if (d >= R) continue; dxl = Math.sign(l[0]) * ex * (R - d) / d; dzl = sz * ez * (R - d) / d; }
    else if (ex > ez) { dxl = (Math.sign(l[0]) || 1) * (R - ex); dzl = 0; } else { dxl = 0; dzl = sz * (R - ez); }
    // längs des geneigten Teils verschiebt ein Meter waagrecht die Lage im Rahmen der Box um cos(Neigung)
    dzl /= Math.max(0.2, Math.cos(b.rx));
    var cg = Math.cos(b.gier), sg = Math.sin(b.gier), wx = dxl * cg + dzl * sg, wz = -dxl * sg + dzl * cg;
    nx += wx; nz += wz;
    var n = Math.hypot(wx, wz);
    if (n > 1e-9) { var ux = wx / n, uz = wz / n, vn = vx * ux + vz * uz; if (vn < 0) { vx -= vn * ux; vz -= vn * uz; } L._wandKontaktNx = ux; L._wandKontaktNz = uz; L._wandKontaktAt = L._simZeit; }
  }
  // die Decke: wer steigt (Sprung, Klettern an der Wand), stößt mit dem Kopf an die Unterkante einer Box über ihm
  if (vy > 0) {
    var kopf = ny + 2 * KAPSEL.fussM;
    for (var c2 = 0; c2 < parkTeile.length; c2++) {
      var D = parkTeile[c2]; if (D.rx) continue;
      var dl = _boxLokal(D, [nx, kopf, nz]), unterK = D.c[1] - D.h[1];
      if (Math.abs(dl[0]) < D.h[0] + R * 0.5 && Math.abs(dl[2]) < D.h[2] + R * 0.5 && kopf > unterK && p[1] + 2 * KAPSEL.fussM <= unterK + 1e-6) { ny = unterK - 2 * KAPSEL.fussM; vy = 0; }
    }
  }
  // die Auflage: die höchste Deckfläche im Band [Sohle − Haftung, Sohle + Stufe] — das gerade Teil eben, das geneigte Tritt-Teil
  // (die Bahn der Rutsche) über seine Ebene; ein geneigtes Teil ohne Tritt trägt nie
  var sup = -Infinity;
  for (var j = 0; j < parkTeile.length; j++) {
    var B = parkTeile[j]; if (B.rx && !B.tritt) continue;
    var yTop = _boxOben(B, nx, nz, R * 0.55);
    if (yTop !== null && yTop <= ny + KAPSEL.stufeM && yTop > sup) sup = yTop;
  }
  var am = false;
  if (vy <= 0.5 && sup > -Infinity) {
    var gap = ny - sup;
    if ((gap <= 0 && gap >= -KAPSEL.stufeM) || (gap > 0 && gap <= KAPSEL.haftM && play.amBoden)) { ny = sup; vy = 0; am = true; }
  }
  play.p = [nx, ny, nz]; L._fieldVy = vy; L.playerVel.setValue(vx, vy, vz); play.amBoden = am;
  KC.leibLandung(L, am, false, L._simZeit);
  if (ny < -25) resetRun();
}
// DER SCHRITT (1/60 s, wie FIXED_DT der Welt): Tafel → Richtung → Plan → (das Gerät führt die Lage | der Kontakt des Labors) →
// die wachen Geräte schwingen aus
function playSchritt(T, dt) {
  var L = play.L;
  L._simZeit = play.t;
  KC.leibRichtung(L, play.yaw, T.vor, T.quer);
  KC.leibPlan(L, T, _playOrt(T), play.t, dt);
  if (L.leibVerb && L.leibVerb.lage) { play.p = L.leibVerb.lage.slice(); play.amBoden = false; }
  else { if (L._verbLage) { play.p = L._verbLage; L._verbLage = null; } playKontakt(dt); }
  parkAngebote.forEach(function (a) { if (!L.leibVerb || L.leibVerb.ang !== a) KC.leibGeraetAusschwingen(a, G_WELT, dt); });
  play.t += dt;
}
// DIE POSE DES SCHRITTS: der Gang (die Phase des Gesetzes am Halter, das Tempo des Leibs), die Rig-Pose der Welt über der neutralen
// (absolut, wie `_animateHumanoidRig`), die Luft und je Verb der Löser; die Gruppe steht im Fuß-Punkt und blickt längs der Fahrt
function playPose(dt) {
  var L = play.L, r = play.rig, v = L.playerVel, sp = Math.hypot(v.x(), v.z()), V = L.leibVerb;
  KC.leibRigNeutral(r);
  r.hips.position.set(0, r._baseHipY == null ? r.hips.position.y : r._baseHipY, 0); r.hips.quaternion.identity();
  var amGang = !V || V.verb === 'balancieren', tempo = amGang && !L.isInAir ? sp : 0;
  var gs = _TC.gangSchritt(tempo, play.M.L, play.Z);
  var gait = KC.leibGangTakt(_TC, play.halter, gs, tempo, dt, 1, Math.max(1, play.werte.speed), play.M.L);
  play.gs = gs; play.gait = gait; // was die Matrix-Tafel vom Gang liest
  // die Steigung längs der Fahrt (+ bergauf, rad): der Boden 0,3 m vor und hinter der Kapsel — der Fußweg liegt bergauf vor der Hüfte
  // (koerper `leibHangVor` in `leibRigPose`; die Welt liest sie aus den Proben der Füße, `ik.hang`); `alt` zeigt den Gang ohne sie
  var hs = Math.sin(play.faceYaw) * 0.3, hc = Math.cos(play.faceYaw) * 0.3, hv = _bodenUnter(play.p[0] + hs, play.p[2] + hc), hh = _bodenUnter(play.p[0] - hs, play.p[2] - hc);
  gait.hangRad = play.fussRegel !== 'alt' && amGang && !L.isInAir && isFinite(hv) && isFinite(hh) ? Math.atan2(hv - hh, 0.6) : 0;
  KC.leibRigPose(r, play.t, play.halter.walkPhase, tempo > 0.05, gait, KC.MOTION.idle, KC.MOTION.idle, play.M, play.Z, _TC);
  KC.leibStossPose(r, L, play.faceYaw, play.M); // der Ausfallschritt (physik.K5), wie die Welt
  var lehne = KC.leibLuftPose(r, L, play.t);
  // die Gier des Leibs: im Verb die des Geräts, frei längs der Fahrt (gleitend), im Stand der Blick
  var ziel = V && V.gier != null ? V.gier : (sp > 0.3 ? Math.atan2(v.x(), v.z()) : null);
  if (ziel != null) { var d = ((ziel - play.faceYaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; play.faceYaw += V ? d : d * (1 - Math.pow(0.00016, dt)); }
  leibGruppe.position.set(play.p[0] / M_E, play.p[1] / M_E, play.p[2] / M_E);
  leibGruppe.rotation.set(lehne || 0, play.faceYaw, 0);
  var P = V ? KC.leibVerbPose(play.kette, L, play.t) : null;
  if (P) {
    // die Wurzel aus der Welt-Lage des Lösers (Meter) in den Rahmen ihres Eltern-Gelenks, die Glieder lokal
    leibGruppe.rotation.set(0, 0, 0); leibGruppe.updateMatrixWorld(true);
    var eltern = r.hips.parent, w = new THREE.Vector3(P.wurzel.p[0], P.wurzel.p[1], P.wurzel.p[2]); // Meter: die Welt der Bühne
    eltern.worldToLocal(w); r.hips.position.copy(w);
    var qe = new THREE.Quaternion(); eltern.getWorldQuaternion(qe);
    r.hips.quaternion.copy(qe.invert().multiply(new THREE.Quaternion().fromArray(P.wurzel.q)));
    for (var n in P.q) if (parts[n]) parts[n].quaternion.fromArray(P.q[n]);
  }
  // die schwingenden Teile der Geräte folgen ihrem Zustand (die Schaukel θ, die Wippe φ)
  parkSchwenk.forEach(function (S) { var z = S.ang.zustand, w2 = S.ang.verb === 'schaukeln' ? z.theta || 0 : z.phi || 0; S.obj.quaternion.setFromAxisAngle(new THREE.Vector3().fromArray(S.info.achse), w2); });
  // der alte Schnittstellen-Spiegel für Kamera und HUD (Labor-Einheiten)
  play.posY = play.p[1] / M_E; play.vx = v.x(); play.vy = v.y(); play.vz = v.z(); play.onGround = play.amBoden;
  return P;
}
// DER STEHENDE FUSS IST EIN ORT DER WELT (spieler1, B3 der Schlange — dasselbe Gesetz wie die Welt `_gaitApplyFussIK` · `_gaitLegIK`):
// nach der Pose des Gangs sinkt das Becken für den tieferen Fuß (koerper `leibBeckenSenke`), jeder stehende Fuß friert beim Aufsetzen
// seinen Ort ein — waagrecht, wo die Pose ihn hinstellt, lotrecht der Boden unter ihm (`_bodenUnter`, die Deckflächen des Parks) —, und
// die Kette reicht ihn (koerper `leibZweiKnochen`, in Metern; längs im Maß der Hüfte wie die Welt); reicht sie nicht, löst der Lock und
// die Pose führt. Im Stand ohne Gang ruht die Sohle der Pose auf dem Boden. Vorher trug die Kapsel den Fuß: am 30°-Hang stieg der
// stehende Fuß mit dem Leib um v · tan 30° je Sekunde (`play.fussRegel = 'alt'` zeigt es).
var FUSS = { L: { on: false, x: 0, y: 0, z: 0 }, R: { on: false, x: 0, y: 0, z: 0 } }, _FV = new THREE.Vector3(), _FH = new THREE.Vector3();
function _bodenUnter(x, z) {
  var y0 = play.p[1] + KAPSEL.stufeM, best = -Infinity;
  for (var i = 0; i < parkTeile.length; i++) { var b = parkTeile[i]; if (b.rx && !b.tritt) continue; var y = _boxOben(b, x, z, 0); if (y !== null && y <= y0 && y > best) best = y; }
  return best;
}
// die Neigung des Bodens längs der Fahrt unter einem Fuß (± 0,1 m), bis ± 0,45 rad (das Sprunggelenk, wie die Welt)
function _bodenKipp(x, z, sy, cy) { var k = Math.atan2(_bodenUnter(x + 0.1 * sy, z + 0.1 * cy) - _bodenUnter(x - 0.1 * sy, z - 0.1 * cy), 0.2); return isFinite(k) ? Math.max(-0.45, Math.min(0.45, k)) : 0; }
function playFussAmBoden() {
  var r = play.rig, g = play.gait, L = play.L;
  if (!r || !g || L.leibVerb || L.isInAir || !play.amBoden || play.fussRegel === 'alt') { FUSS.L.on = FUSS.R.on = false; return; }
  leibGruppe.updateMatrixWorld(true);
  var M = play.fussMass;
  if (!M) { r.legL.hip.getWorldScale(_FV); var wpl = Math.abs(_FV.y), wz = Math.abs(_FV.z) || wpl; r.hips.parent.getWorldScale(_FH);
    M = play.fussMass = { l1: play.M.l1 * wpl, l2: play.M.l2 * wpl, wpl: wpl, wz: wz, k: Math.abs(_FH.y), soleH: play.sohle[1][1] * wpl * r.legL.knee.scale.y * r.legL.ankle.scale.y }; }
  var geht = g.w >= 0.35, st = r._gangStand, roll = r._gangRoll || [null, null], sy = Math.sin(play.faceYaw), cy = Math.cos(play.faceYaw);
  var beine = [[r.legL, FUSS.L, !geht || !st || st[0], roll[0]], [r.legR, FUSS.R, !geht || !st || st[1], roll[1]]];
  // der Fuß, der eben aufsetzt, friert seinen Ort ein, BEVOR das Becken sinkt — so trägt der Bedarf an R auch ihn (sonst löste der Lock
  // im ersten Bild des Stands, und ein Bild später griff er daneben: 1,5 cm je Schritt auf der Ebene)
  if (geht) beine.forEach(function (b) {
    if (!b[2]) { b[1].on = false; b[1].schwang = true; return; }
    if (b[1].on) return;
    b[0].ankle.getWorldPosition(_FV);
    // der Fuß, der aus dem Schwung aufsetzt, steht, wo der volle Gang ihn hinstellt (praesenz5, koerper `leibAufsatzVor` — wie die Welt)
    if (b[1].schwang) { b[0].hip.getWorldPosition(_FH); var fv = (_FV.x - _FH.x) * sy + (_FV.z - _FH.z) * cy, dv = KC.leibAufsatzVor(fv, g.w) - fv; _FV.x += dv * sy; _FV.z += dv * cy; }
    b[1].schwang = false;
    var r0 = KC.leibFussRolle(b[3] && b[3].roll ? b[3] : null, 0, _bodenKipp(_FV.x, _FV.z, sy, cy), M.wpl)[0] * (M.wz / M.wpl);
    b[1].on = true; b[1].x = _FV.x - r0 * sy; b[1].z = _FV.z - r0 * cy; b[1].y = _bodenUnter(b[1].x, b[1].z);
  });
  if (!geht) FUSS.L.schwang = FUSS.R.schwang = false; // im Stand setzt kein Fuß aus dem Schwung auf
  // der Boden unter jedem Fuß (der stehende an seinem Ort, sonst unter dem Knöchel der Pose) gegen die Sohle der Kapsel
  var dy = beine.map(function (b) { b[0].ankle.getWorldPosition(_FV); var x = geht && b[2] && b[1].on ? b[1].x : _FV.x, z = geht && b[2] && b[1].on ? b[1].z : _FV.z; return _bodenUnter(x, z) - play.p[1]; });
  var senke = KC.leibBeckenSenke(dy[0], dy[1], M.l1 + M.l2);
  if (senke < -0.005) { r.hips.position.y += senke / M.k; leibGruppe.updateMatrixWorld(true); }
  // liegt ein stehender Fuß jenseits von R, sinkt das Becken um den Fehlbetrag (koerper `leibBeckenBedarf`), höchstens um den Deckel
  // (die Welt: 0,05 Bein — darüber tritt der Fuß, Stufe und Kante)
  var R = _TC.gangReich(M.l1 + M.l2);
  if (geht) {
    // der Deckel des Fußes, der am meisten braucht (koerper `leibBeckenDeckel`, platz4: am stetigen Hang trägt er den Boden unter dem Fuß —
    // wie die Welt); `play.fussDeckel` (Anteil des Beins) setzt ihn fest, 0,05 ist das Gesetz der Ebene, das bis hier auch am Hang galt
    var mehr = 0, deckel = 0;
    beine.forEach(function (b) { if (!b[2] || !b[1].on) return; b[0].hip.getWorldPosition(_FH); var kp = _bodenKipp(b[1].x, b[1].z, sy, cy), rb = KC.leibFussRolle(b[3], 0, kp, M.wpl), vw = (b[1].x - _FH.x) * sy + (b[1].z - _FH.z) * cy;
      var bd = KC.leibBeckenBedarf(vw * (M.wpl / M.wz) + rb[0], _FH.y - (b[1].y + M.soleH) - rb[1], R, (b[1].x - _FH.x) * cy - (b[1].z - _FH.z) * sy); if (bd > mehr) { mehr = bd; deckel = KC.leibBeckenDeckel(M.l1 + M.l2, vw, kp); } });
    if (play.fussDeckel != null) deckel = play.fussDeckel * (M.l1 + M.l2);
    if (mehr > 0 && mehr <= deckel) { r.hips.position.y -= mehr / M.k; leibGruppe.updateMatrixWorld(true); }
  }
  beine.forEach(function (b) {
    var leg = b[0], lock = b[1], stand = b[2];
    if (!stand) { lock.on = false; return; }
    leg.ankle.getWorldPosition(_FV);
    var tx = _FV.x, tz = _FV.z, ty, rol = geht && b[3] && b[3].roll ? b[3] : null;
    // die Rolle des Fußes (koerper `leibFussRolle`, wie die Welt): der Lock hält den FLACHEN Knöchel — beim Aufsetzen zieht die Rolle ab,
    // jedes Bild legt sie wieder an
    if (geht) { if (!lock.on) { var r0 = KC.leibFussRolle(rol, 0, _bodenKipp(_FV.x, _FV.z, sy, cy), M.wpl)[0] * (M.wz / M.wpl); lock.on = true; lock.x = _FV.x - r0 * sy; lock.z = _FV.z - r0 * cy; lock.y = _bodenUnter(lock.x, lock.z); } tx = lock.x; tz = lock.z; ty = lock.y; }
    else { lock.on = false; ty = _bodenUnter(tx, tz); if (Math.abs(_FV.y - M.soleH - ty) < KC.LEIB_AM_BODEN.fussM) return; }
    if (!isFinite(ty)) { lock.on = false; return; }
    leg.hip.getWorldPosition(_FH);
    var kipp = _bodenKipp(tx, tz, sy, cy);
    var rr = KC.leibFussRolle(rol, 0, kipp, M.wpl);
    var vor = ((tx - _FH.x) * sy + (tz - _FH.z) * cy) * (M.wpl / M.wz) + rr[0], unten = _FH.y - (ty + M.soleH) - rr[1];
    // das Bein erreicht seinen Ort im Raum (platz8, koerper `leibBeinQuer`, wie die Welt): die Hüfte rollt die Ebene der Kette vom Knöchel
    // der Pose auf den Ort quer zur Gier (Achse cos, -sin wie `leibStossPose`)
    var BQ = KC.leibBeinQuer((tx - _FH.x) * cy - (tz - _FH.z) * sy, unten), BP = KC.leibBeinQuer((_FV.x - _FH.x) * cy - (_FV.z - _FH.z) * sy, unten), dRoll = geht ? BQ.roll - BP.roll : 0; // prettier-ignore
    if (geht) unten = BQ.unten;
    var res = KC.leibZweiKnochen(M.l1, M.l2, vor, unten);
    if (geht && (Math.hypot(vor, unten) > R + 1e-6 || BQ.rest > KC.FUSS_GLEITEN.schwelleM)) res.reached = false; // die EINE Schwelle der Welt (K07), im Raum
    if (res.reached && dRoll) { leg.hip.rotation.z += dRoll; leg.ankle.rotation.z -= dRoll; }
    var Z = play.fussZahl || (play.fussZahl = { stand: 0, reicht: 0, fehlM: 0 });
    if (geht) Z.stand++;
    if (!res.reached) { if (geht) lock.los = (lock.los || 0) + 1; lock.on = false; return; } // das Ziel entläuft der Reichweite: die Pose übernimmt (wie die Welt)
    if (geht) Z.reicht++;
    leg.hip.rotation.x = res.hip; leg.knee.rotation.x = res.knee;
    leg.ankle.rotation.x = (rol ? rol.roll : 0) - (res.hip + res.knee) - kipp;
    if (geht) { leg.hip.updateMatrixWorld(true); leg.ankle.getWorldPosition(_FV); Z.fehlM = Math.max(Z.fehlM, Math.hypot(_FV.x - tx - rr[0] * (M.wz / M.wpl) * sy, _FV.y - ty - M.soleH - rr[1], _FV.z - tz - rr[0] * (M.wz / M.wpl) * cy)); }
  });
}
// DAS MASS DES GLEITENS (spieler1, koerper `stuetzGleiten` · der Nerv `fussGleitet`): je Fuß der Weg seines Knöchels vom Aufsetzen bis zum
// Abheben, im Gang am Boden (der Stand des Gesetzes, `r._gangStand`); je Schritt eine Zeile — wo er aufsetzte, wie weit er glitt
var gleiten = { L: {}, R: {}, schritte: [], letzt: { L: 0, R: 0 }, sohle: [] };
function playGleiten() {
  var r = play.rig, g = play.gait; if (!r || !g) return;
  var amBoden = (!play.L.leibVerb || play.L.leibVerb.verb === 'balancieren') && !play.L.isInAir && g.w >= 0.35, st = r._gangStand, roll = r._gangRoll || [null, null];
  var sy = Math.sin(play.faceYaw), cy = Math.cos(play.faceYaw), M = play.fussMass || { wpl: play.M.wpl, wz: play.M.wz };
  [['L', r.legL, 0], ['R', r.legR, 1]].forEach(function (f) {
    // der FLACHE Knöchel (die Rolle des Gesetzes zieht ab, koerper `leibFussRolle`): er steht, solange der Fuß steht — die Rolle selbst ist kein Gleiten
    var G = gleiten[f[0]], war = G.an; f[1].ankle.getWorldPosition(_FV);
    var rf = KC.leibFussRolle(roll[f[2]], 0, _bodenKipp(_FV.x, _FV.z, sy, cy), M.wpl), rv = rf[0] * (M.wz / M.wpl);
    _FV.x -= rv * sy; _FV.z -= rv * cy; _FV.y -= rf[1];
    var m = KC.stuetzGleiten(G, amBoden && (!st || st[f[2]]), _FV.x, _FV.y, _FV.z, 0);
    gleiten.letzt[f[0]] = isFinite(m) ? m : 0;
    // DIE SOHLE IM STAND (platz4, koerper `fussAmBoden` — das Maß der Welt `_fussNerv`): die Sohle des flachen Knöchels gegen den Boden unter
    // ihr, je Bild und stehendem Fuß (m, + schwebt) — die Reihe des Hangs liest das p95 je Richtung
    if (isFinite(m) && play.fussMass) { var bu = _bodenUnter(_FV.x, _FV.z); if (isFinite(bu)) { gleiten.sohle.push([_FV.y - play.fussMass.soleH - bu, _FV.x, bu, _FV.z]); if (gleiten.sohle.length > 6000) gleiten.sohle.shift(); } }
    // je Schritt das Gewicht des Gangs beim Aufsetzen (w0) und wie oft der Lock im Stand die Reichweite verlor (los) — warum ein Schritt gleitet (praesenz5)
    var F_ = FUSS[f[0]]; if (!war && G.an) { G.w0 = g.w; G.gier0 = play.faceYaw; G.wMin = g.w; F_.los = 0; }
    // wohin er glitt (platz8): beim Größten des Stands der Weg längs und quer zur Gier des Aufsetzens und lotrecht, dazu die Drehung des Leibs
    if (G.an) { G.wMin = Math.min(G.wMin, g.w); if (m > 0 && m >= G.max) { var dx = _FV.x - G.x, dz = _FV.z - G.z, s0 = Math.sin(G.gier0), c0 = Math.cos(G.gier0); G.dv = [dx * s0 + dz * c0, dx * c0 - dz * s0, _FV.y - G.y, play.faceYaw - G.gier0]; } }
    if (war && !G.an) { gleiten.schritte.push({ fuss: f[0], x: G.x, y: G.y, z: G.z, m: G.letzt, nerv: !!KC.fussGleitet(G.letzt), w0: G.w0, wMin: G.wMin, los: F_.los || 0, dv: G.dv || [0, 0, 0, 0] }); G.dv = null; if (gleiten.schritte.length > 400) gleiten.schritte.shift(); }
  });
}
function playHud() {
  var h = document.getElementById('hud'); if (!h || !play.on) return;
  var L = play.L, V = L.leibVerb, v = L.playerVel, sp = Math.hypot(v.x(), v.z());
  var verb = V ? V.verb : L._parkourSlide ? 'rutschen (Boden)' : L._parkourKletter > 0 ? 'klettern (Wand)' : L.isInAir ? (L._airJumps ? 'Doppelsprung' : 'Sprung') : sp > play.werte.speed * 1.5 ? 'laufen' : sp > 0.1 ? 'gehen' : 'stehen';
  var tempo = V && isFinite(V.tempo) ? V.tempo : sp;
  var s = verb + (V ? ' · Phase ' + V.phase : '') + ' · ' + tempo.toFixed(2) + ' m/s · Ausdauer ' + Math.round(play.leben.stamina);
  // das Instrument: die Winkel der Pose (links), nach der Vorführung das Urteil des Kerns gegen VERB_SOLL
  var w = messung && play.winkel; if (w) s += ' · Knie ' + w.knieL.toFixed(0) + '° Hüfte ' + w.huefteL.toFixed(0) + '° Ellbogen ' + w.ellbogenL.toFixed(0) + '° Schulter ' + w.schulterL.toFixed(0) + '°';
  if (greif.hand) s += ' · Hand → ' + greif.ziel.name + ' ' + (greif.fehler * 100).toFixed(2) + ' cm · Ellbogen ' + (greif.beuge * 180 / Math.PI).toFixed(0) + '° · dreht ' + greif.dreh.toFixed(1) + '°/Bild' + (greif.nerv ? ' · HAND VERFEHLT' : ''); // hand1: der Griff
  if (play.urteil && !vorf) s += play.urteil.length ? ' · Vorführung: ' + play.urteil.length + ' Verstöße — ' + play.urteil[0] : ' · Vorführung: jedes Verb im Soll';
  if (h.textContent !== s) h.textContent = s;
}
function playTakt(dt) {
  var T = playTafel();
  playSchritt(T, dt);
  play.leben.stamina = Math.min(100, play.leben.stamina + (play.L.leibVerb || play.L._parkourKletter > 0 ? 0 : 8 * dt));
  var P = playPose(dt);
  if (!P) playFussAmBoden();
  if (!P) greifTakt(); // im Stand nimmt die Hand das Werkzeug im Blick (hand1) — nach dem Fuß am Hang, über seiner Pose
  leibGruppe.updateMatrixWorld(true);
  playGleiten();
  STUDIO.buehne.sonneUeber(play.p[0], play.p[1], play.p[2]);
  if (messung) playMessen(P);
  playKamera(dt);
  playHud();
  if (matrixTafel) matrixTafel.zeichne();
  if (vorf) vorfWeiter();
}
// ===================== DAS INSTRUMENT DER BEWEGUNG (w4-koerper-park: das Labor misst den Leib) =====================
// Je Takt die Winkel der gezeigten Pose (koerper `leibPoseWinkel`) je Verb und Phase, am Gerät die Hand am Anker und die Sohle
// des gebauten Fußes (koerper `leibSohle`) gegen seine Teile, die Tempi, beim Sprint die Kapsel gegen jedes Teil (das Band des
// Kontakts); das Urteil spricht der Kern (`leibSollUrteil` gegen VERB_SOLL) — das HUD zeigt die Winkel der Phase, die
// Vorführung fährt jedes Verb an seinem Gerät (der Knopf; headless `playVorfuehrung(true)`).
var messung = null, vorf = null, _V3 = new THREE.Vector3(), _GELENKE = ['mensch', 'head', 'hip1', 'hip-1', 'knee1', 'knee-1', 'ankle1', 'ankle-1', 'arm1', 'arm-1', 'elbow1', 'elbow-1', 'hand1', 'hand-1'];
function _wm(v) { return [v.x * M_E, v.y * M_E, v.z * M_E]; }
// ein Gelenk (bzw. ein Punkt in seinem Rahmen) in Metern: die Bühne zeichnet in Metern, der Raum des Labors steht in ihrem Ursprung
function _wl(n, l) { var v = l ? parts[n].localToWorld(_V3.set(l[0], l[1], l[2])) : parts[n].getWorldPosition(_V3); return [v.x, v.y, v.z]; }
// die Tiefe eines Punkts (m) in einem Teil des Parks (> 0: im Teil; auf der Tritt-Fläche steht er)
function _teilTiefe(b, p) { var l = _boxLokal(b, p); return b.tritt && l[1] >= b.h[1] - 0.01 ? -1 : Math.min(b.h[0] - Math.abs(l[0]), b.h[1] - Math.abs(l[1]), b.h[2] - Math.abs(l[2])); }
function _ankerAbstand(a, p) { var best = Infinity, d3 = function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); };
  (a.griff || []).forEach(function (q) { best = Math.min(best, d3(q)); });
  (a.holme || []).forEach(function (h) { var A = h[0], ab = [h[1][0] - A[0], h[1][1] - A[1], h[1][2] - A[2]], u = Math.max(0, Math.min(1, ((p[0] - A[0]) * ab[0] + (p[1] - A[1]) * ab[1] + (p[2] - A[2]) * ab[2]) / (ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2]))); best = Math.min(best, d3([A[0] + ab[0] * u, A[1] + ab[1] * u, A[2] + ab[2] * u])); });
  return best; }
// der Name eines Angebots im Urteil: Werk, Verb, schwingendes Teil
function _angName(a) { return a.werk + ' ' + a.verb + (a.teil && a.verb === 'schaukeln' ? ' ' + a.teil : ''); }
// DIE HAUT GEGEN DAS GERÄT (w4-koerper-park, „kein Durchgreifen“): die Proben der gegossenen Haut (L0 ohne Augen, ein Punkt je 2-cm-Zelle
// der Bind-Lage, je Punkt sein tragender Knochen) — im Takt gehäutet (`applyBoneTransform`, dieselbe Rechnung wie der Shader) und gegen
// jedes Teil des Werks geprüft: die Substanz (Pfosten, Wand, Sprossen, Bahn) und die Teile am Leib aus dem Angebot (Sitz, Kette, Hebel,
// Hangel-Sprossen; was schwingt, steht an der Lage seines Zustands, koerper `leibSchwenk`). Die greifende Hand umschließt ihre Stange:
// ein Teil, dessen zwei kleine Maße ≤ 6 cm sind und das die Mitte der Hand oder einen ihrer Anker (um 3 cm) trägt, zählt für die
// Punkte dieser Hand nicht.
var _REGION = { mensch: 'Rumpf', torso: 'Rumpf', head: 'Kopf', arm: 'Oberarm', elbow: 'Unterarm', hand: 'Hand', hip: 'Oberschenkel', knee: 'Unterschenkel', ankle: 'Fuß' };
function _hautProben() {
  if (gestalt.__proben) return gestalt.__proben;
  var vox = 0.02 / M_E, liste = [], _bv = new THREE.Vector3();
  gestalt.l0.forEach(function (n) {
    if (/eye|iris|pupil/.test(n.userData.__klasse || '')) return;
    // die Guss-Lage (koerper `leibGussLage`): das Tuch, das der weiche Löser im Bild bewegt, misst in seiner Ruhe — wie die Welt
    var pa = KC.leibGussLage(n), si = n.geometry.attributes.skinIndex, sw = n.geometry.attributes.skinWeight, zellen = {};
    for (var i = 0; i < pa.count; i++) {
      var key = Math.round(pa.getX(i) / vox) + ',' + Math.round(pa.getY(i) / vox) + ',' + Math.round(pa.getZ(i) / vox);
      if (zellen[key]) continue; zellen[key] = 1;
      var bone = null;
      if (n.isSkinnedMesh) { var bw = -1, ws = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)], is = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)]; for (var c = 0; c < 4; c++) if (ws[c] > bw) { bw = ws[c]; bone = n.skeleton.bones[is[c]].name; } }
      else { var o = n.parent; while (o && !_REGION[o.name.replace(/-?1$/, '')]) o = o.parent; bone = o ? o.name : 'mensch'; }
      var basis = bone.replace(/-?1$/, ''), seite = /-1$/.test(bone) ? '-1' : /1$/.test(bone) ? '1' : '';
      // die Ecke im Bind-Raum (bindMatrix × Ecke) und ihre vier Gewichte — der Takt häutet sie wie der Shader (applyBoneTransform)
      _bv.set(pa.getX(i), pa.getY(i), pa.getZ(i)); if (n.isSkinnedMesh) _bv.applyMatrix4(n.bindMatrix);
      liste.push({ n: n, i: i, region: _REGION[basis] + (seite ? ' ' + seite : ''), hand: basis === 'hand' ? 'hand' + seite : null, bv: [_bv.x, _bv.y, _bv.z],
        si: n.isSkinnedMesh ? [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)] : null, sw: n.isSkinnedMesh ? [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)] : null });
    }
  });
  gestalt.__proben = liste;
  return liste;
}
function _teilName(t) { return (t.werk ? 'Teil' : 'Teil am Leib') + ' ' + t.h.map(function (x) { return (2 * x).toFixed(2); }).join('×') + ' m'; }
function _hautGegenGeraet(V, D) {
  var proben = _hautProben(), werk = V.ang.werk, teile = [];
  // je Teil seine Mitte an der Lage dieses Takts und der Halbmesser seiner Kugel (die Vorprüfung: nur Punkte in ihr rechnen den Rahmen)
  parkTeile.forEach(function (b) { if (b.werk === werk) teile.push({ b: b, S: null, m: b.c, r: Math.hypot(b.h[0], b.h[1], b.h[2]) }); });
  parkAngebote.forEach(function (a) { if (a.werk !== werk || !a.teile) return; var S = KC.leibSchwenk(a), U = S ? { p: S.p, ax: S.ax, w: -S.w } : null;
    a.teile.forEach(function (b) { teile.push({ b: b, S: U, m: S ? KC.leibSchwenkPunkt(S, b.c) : b.c, r: Math.hypot(b.h[0], b.h[1], b.h[2]) }); }); });
  // die Stangen, die eine Hand umschließt: ihre Mitte oder einer ihrer Anker (der Griff, den sie hält, den sie verlässt, den sie
  // erreicht — klettern `halt`/`von`/`ziel`, hangeln `griff`/`wechsel.griff`) liegt in ihr, um 3 cm
  var umgriff = {};
  ['hand1', 'hand-1'].forEach(function (h) { var anker = [_wl(h, gestalt.sk.handMitte[h])];
    if (V.verb === 'klettern') [V.halt, V.von, V.ziel].forEach(function (A) { if (A && A[h]) anker.push(A[h]); });
    if (V.verb === 'hangeln') { if (V.griff && V.griff[h]) anker.push(V.griff[h]); if (V.wechsel && V.wechsel.hand === h) anker.push(V.wechsel.griff); }
    umgriff[h] = teile.filter(function (T) { var b = T.b, hs = b.h.slice().sort(function (x, y) { return x - y; }); if (hs[1] > 0.03) return false;
      return anker.some(function (c) { var l = _boxLokal(b, T.S ? KC.leibSchwenkPunkt(T.S, c) : c); return Math.abs(l[0]) < b.h[0] + 0.03 && Math.abs(l[1]) < b.h[1] + 0.03 && Math.abs(l[2]) < b.h[2] + 0.03; }); }); });
  // je Haut einmal im Takt: A_b = matrixWorld × bindMatrixInverse × Knochen-Welt × boneInverse (dieselbe Folge wie applyBoneTransform)
  var mats = new Map(), Mx = new THREE.Matrix4(), Mo = new THREE.Matrix4();
  gestalt.l0.forEach(function (n) { if (!n.isSkinnedMesh) return; Mo.multiplyMatrices(n.matrixWorld, n.bindMatrixInverse);
    mats.set(n, n.skeleton.bones.map(function (b, k) { return Mx.multiplyMatrices(b.matrixWorld, n.skeleton.boneInverses[k]).premultiply(Mo).elements.slice(); })); });
  for (var j = 0; j < proben.length; j++) {
    var q = proben[j], x = q.bv[0], y = q.bv[1], z = q.bv[2], p;
    if (q.si) { var A = mats.get(q.n), X = 0, Y = 0, Z = 0;
      for (var k = 0; k < 4; k++) { var wk = q.sw[k]; if (!wk) continue; var e = A[q.si[k]]; X += wk * (e[0] * x + e[4] * y + e[8] * z + e[12]); Y += wk * (e[1] * x + e[5] * y + e[9] * z + e[13]); Z += wk * (e[2] * x + e[6] * y + e[10] * z + e[14]); }
      p = [X, Y, Z]; }
    else { var e2 = q.n.matrixWorld.elements; p = [e2[0] * x + e2[4] * y + e2[8] * z + e2[12], e2[1] * x + e2[5] * y + e2[9] * z + e2[13], e2[2] * x + e2[6] * y + e2[10] * z + e2[14]]; }
    for (var t = 0; t < teile.length; t++) {
      var T = teile[t], b = T.b, dm0 = p[0] - T.m[0], dm1 = p[1] - T.m[1], dm2 = p[2] - T.m[2];
      if (dm0 * dm0 + dm1 * dm1 + dm2 * dm2 > T.r * T.r) continue;
      if (q.hand && umgriff[q.hand].indexOf(T) >= 0) continue;
      var l = _boxLokal(b, T.S ? KC.leibSchwenkPunkt(T.S, p) : p), e = Math.min(b.h[0] - Math.abs(l[0]), b.h[1] - Math.abs(l[1]), b.h[2] - Math.abs(l[2]));
      if (e > D.durch) { D.durch = e; D.durchWo = q.region + ' in ' + _teilName(b) + ' auf ' + (p[1] - V.ang.boden).toFixed(2) + ' m, Phase ' + V.phase; }
    }
  }
}
function playMessen(P) {
  var L = play.L, V = L.leibVerb, M = messung, S = vorf && vorf.szene, G = {}, w;
  _GELENKE.forEach(function (n) { G[n] = _wl(n); });
  var q = parts.mensch.getWorldQuaternion(new THREE.Quaternion()), f = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
  // die Zeile: am Gerät Verb und Phase, frei die Art der Szene (die Luft nach dem Sprung, die Hocke, der Abstoß)
  var t = play.t, zeile = V ? V.verb + ':' + V.phase : S && S.frei && (!S.ab || vorf.n >= S.ab) ? (L.isInAir ? (t - (L._wandSprungAt || -Infinity) < KC.VERB_POSE.kickSec ? 'wandsprung:0' : t - (L._doppelSprungAt || -Infinity) < KC.VERB_POSE.tuckSec ? 'doppelsprung:0' : 'springen:' + (L.playerVel.y() > 0 ? 1 : 2)) : S.frei === 'springen' ? null : S.frei + ':0') : null;
  // am Gerät trägt jedes Angebot seine Zeilen (die Verben an JEDEM Gerät), frei die Messung
  var D = V && S ? M.geraete[V.ang.id] || (M.geraete[V.ang.id] = { name: _angName(V.ang), verb: V.verb, posen: 0, zeilen: {}, hand: 0, handWo: null, fuss: -Infinity, fussWo: null, durch: -Infinity, durchWo: null, glied: 0, gliedWo: null, griffe: {} }) : null;
  if (zeile) { w = KC.leibPoseWinkel(G, [f.x, f.y, f.z]); var ZZ = D ? D.zeilen : M.zeilen, Z = ZZ[zeile] || (ZZ[zeile] = { n: 0, w: {} }); Z.n++;
    for (var k in w) { var b = Z.w[k] || (Z.w[k] = [Infinity, -Infinity]); b[0] = Math.min(b[0], w[k]); b[1] = Math.max(b[1], w[k]); } play.winkel = w;
    // der Griff: die Hand des Paars, die an einen neuen Anker greift — ihr Ellbogen an seinem Tiefpunkt im Schwung
    if (D && V.verb === 'klettern' && V.paar >= 0) { var gh = V.paar === 0 ? 'hand1' : 'hand-1';
      if (_umgreift(V, gh)) { var gk = V.seitGlied.toFixed(4) + gh, ge = w[gh === 'hand1' ? 'ellbogenL' : 'ellbogenR'], GR = D.griffe[gk];
        if (!GR || ge < GR.w) D.griffe[gk] = { w: ge, wo: gh + ' Phase ' + V.phase + ' bei ' + play.t.toFixed(2) + ' s' }; } } }
  if (D) {
    D.posen++;
    if (D.posen % 3 === 1) _hautGegenGeraet(V, D);
    // jedes Glied so nah an seinem Ziel, wie seine Länge erlaubt (koerper `leibPose` ueber, w21-leib-bau)
    if (P) for (var gn in P.ueber) if (P.ueber[gn] > D.glied) { D.glied = P.ueber[gn]; D.gliedWo = gn + ' Phase ' + V.phase; }
    ['hand1', 'hand-1'].forEach(function (h) {
      // die Stand-Hände: im Kreuzgang greift eine um, am Holm die wechselnde
      if (!P || (V.verb === 'klettern' && _seitePaar(V, h) && _umgreift(V, h)) || (V.verb === 'hangeln' && V.wechsel && V.wechsel.hand === h)) return;
      var d = V.verb === 'klettern' || V.verb === 'hangeln' ? _ankerAbstand(V.ang, _wl(h, gestalt.sk.handMitte[h])) : P.fehler[h];
      if (d > D.hand) { D.hand = d; D.handWo = h + ' Phase ' + V.phase; } });
    ['1', '-1'].forEach(function (s) { var so = play.sohle[s];
      [[so[2], 'Ferse'], [play.kette.ballenZ, 'Ballen'], [so[0], 'Spitze']].forEach(function (z) { var p = _wl('ankle' + s, [0, -so[1], z[0]]);
        parkTeile.forEach(function (b) { if (b.werk !== V.ang.werk) return; var e = _teilTiefe(b, p); if (e > D.fuss) { D.fuss = e; D.fussWo = z[1] + ' ankle' + s + ' Phase ' + V.phase; } }); }); });
  }
  // NP-03 DIE KAMERA HAT EINEN LEIB (K06): nach dem Einschwingen jeder Szene steht sie in keinem Teil des Parks (um KAMERA_RAND
  // Lab-Maß), und zwischen Blickziel und Kamera liegt keins (die eigene Strecken-Probe, nie die des Lösers)
  if (S && vorf.n >= 60 && play.cam === 'third') { var K = M.kamera, wer = null, c = [camera.position.x, camera.position.y, camera.position.z], Lk = _wm({ x: play.blick[0], y: play.blick[1], z: play.blick[2] }); K.takte++;
    parkTeile.forEach(function (b) { if (wer) return; var P = _boxLokal(b, c), A = _boxLokal(b, Lk), r = KAMERA_RAND * M_E, t0 = 0, t1 = 1, a;
      for (a = 0; a < 3 && Math.abs(P[a]) < b.h[a] + r; a++);
      if (a === 3) return (wer = 'Kamera in ' + (b.werk || 'Boden'));
      for (a = 0; a < 3; a++) { var D = P[a] - A[a]; if (Math.abs(D) < 1e-12) { if (Math.abs(A[a]) > b.h[a]) return; continue; } var u = (-b.h[a] - A[a]) / D, v = (b.h[a] - A[a]) / D; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); if (t0 > t1) return; }
      wer = (b.werk || 'Boden') + ' zwischen Ziel und Kamera'; });
    if (wer) { K.fehl++; if (!K.erste) K.erste = S.name + ' Takt ' + vorf.n + ': ' + wer; } }
  if (S && S.kapsel && !V) { var C = M.kapsel[S.name] || (M.kapsel[S.name] = { tief: 0, wo: null }), u = KAPSEL.stufeM + 0.05;
    parkTeile.forEach(function (b) { var un = b.rx && !b.tritt ? 0.05 : u; for (var i = 0; i <= 5; i++) { var h = un + i / 5 * (2 * KAPSEL.fussM - un), l = _boxLokal(b, [play.p[0], play.p[1] + h, play.p[2]]);
      if (Math.abs(l[1]) > b.h[1]) continue; var pen = KAPSEL.radiusM - Math.hypot(Math.max(0, Math.abs(l[0]) - b.h[0]), Math.max(0, Math.abs(l[2]) - b.h[2]));
      if (pen > C.tief) { C.tief = pen; C.wo = (b.werk || 'Boden') + ' ' + h.toFixed(2) + ' m'; } } }); }
}
// die Hand des Paars greift wirklich um (ihr Ziel ist nicht ihr Griff — sonst hält sie, während der Fuß des Paars umsetzt)
function _umgreift(V, h) { var a = V.von && V.von[h], b = V.ziel && V.ziel[h]; return !!(a && b && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 1e-6); }
// die Hand der schwingenden Seite (der Kreuzgang: Paar 0 = Hand 1 + Fuß −1, Paar 1 = Hand −1 + Fuß 1)
function _seitePaar(V, h) { return (V.paar === 0 && h === 'hand1') || (V.paar === 1 && h === 'hand-1'); }
// DIE VORFÜHRUNG: je Szene der Ort (aus dem Angebot des Werks im Park), die Gier, die Tasten je Takt-Strecke (W A S D, + Umschalt,
// ^ Leertaste, C), die Hooks des Anfangs, des Takts und des Endes; das Ende trägt die Tempi in die Messung
function _ang(werk, verb, teil) { return parkAngebote.find(function (a) { return a.werk === werk && a.verb === verb && (!teil || a.teil === teil); }); }
function _vor(a, d) { var n = a.normale; return [a.flaeche[0] + n[0] * d, 0, a.flaeche[2] + n[1] * d]; }
// das Klettern: hinauf, auf halber Höhe hält der Leib (die Phase des Haltens an jedem Gerät), dann weiter — das Tempo misst den Stieg
function _klettert(werk) { return { name: 'klettern ' + werk, geraet: 'klettern ' + werk, ort: function () { var a = _ang(werk, 'klettern'); return { p: _vor(a, 0.4), gier: Math.atan2(-a.normale[0], -a.normale[1]) }; }, skript: [[40, 'W'], [40, ''], [560, 'W']],
  takt: function (st) { if (play.L.leibVerb && vorf.tasten === 'W') (st.v = st.v || []).push(play.L.leibVerb.tempo); }, ende: function (st) { (messung.tempo.klettern = messung.tempo.klettern || []).push(st.v ? st.v.reduce(function (x, y) { return x + y; }, 0) / st.v.length : NaN); } }; }
function _sprint(name, x, z, gier) { return { name: name, kapsel: true, ort: function () { return { p: [x, 0, z], gier: gier }; }, skript: [[150, 'W+']], ende: function () { messung.kapsel[name] = Object.assign(messung.kapsel[name] || { tief: 0 }, { weg: Math.hypot(play.p[0] - x, play.p[2] - z) }); } }; }
var VORFUEHRUNG = [
  { name: 'schaukeln', geraet: 'schaukeln', ort: function () { var a = _ang('doppelschaukel', 'schaukeln', 'sitz0'); return { p: [a.sitz[0], 0, a.sitz[2] + 0.3], gier: 0 }; }, skript: [[1, 'C'], [2, ''], [720, 'W'], [1, ''], [720, '']],
    takt: function (st) { var V = play.L.leibVerb; if (!V) return; var z = V.ang.zustand; if (vorf.n === 724) { z.theta = 0.25; z.omega = 0; st.nd = []; st.prev = 0.25; }
      // (die Messung SETZT die Schaukel: ein Sprung der Geschichte, kein Schritt des Leibs — der Leib zeigt ihn im Schritt danach, dort schneidet die Spur; praesenz1)
      if (vorf.n === 725 && STUDIO.spur) STUDIO.spur.schnitt();
      if (st.nd) { if (st.prev < 0 && z.theta >= 0) st.nd.push(play.t); st.prev = z.theta; } },
    ende: function (st) { var a = _ang('doppelschaukel', 'schaukeln', 'sitz0'), Lp = a.achse.a[1] - a.sitz[1] - KC.VERB_GESETZ.schaukeln.sitzSchwerpunktM;
      messung.tempo.periode = [st.nd && st.nd.length > 1 ? (st.nd[st.nd.length - 1] - st.nd[0]) / (st.nd.length - 1) : NaN, 2 * Math.PI * Math.sqrt(Lp / G_WELT)]; } },
  { name: 'rutschen', geraet: 'rutschen', ort: function () { var a = _ang('turmrutsche', 'rutschen'); return { p: [a.bahn[0][0], a.podest, a.bahn[0][2] - 0.15], gier: 0 }; }, skript: [[1, 'C'], [600, '']],
    takt: function (st) { var V = play.L.leibVerb; if (V) st.vmax = Math.max(st.vmax || 0, V.tempo); else if (st.vmax && st.aus == null) st.aus = Math.hypot(play.L.playerVel.x(), play.L.playerVel.z()); },
    ende: function (st) { messung.tempo.rutscheMax = [st.vmax]; messung.tempo.rutscheAusgang = [st.aus]; } },
  { name: 'wippen', geraet: 'wippen', ort: function () { var a = _ang('balkenwippe', 'wippen'); return { p: [a.sitz[0][0], 0, a.sitz[0][2] + 0.3], gier: 0 }; }, skript: [[1, 'C'], [60, ''], [1, '^'], [90, '']],
    takt: function (st) { var V = play.L.leibVerb; if (V) { st.phi = Math.max(st.phi || 0, Math.abs(V.ang.zustand.phi)); st.max = V.ang.phiMax; } }, ende: function (st) { messung.tempo.wippe = [st.phi, st.max]; } },
  // der zweite Sitz der Doppelschaukel (jedes Angebot jedes Geräts): aufsitzen, anschwingen, ausschwingen
  { name: 'schaukeln sitz1', geraet: 'schaukeln', ort: function () { var a = _ang('doppelschaukel', 'schaukeln', 'sitz1'); return { p: [a.sitz[0], 0, a.sitz[2] + 0.3], gier: 0 }; }, skript: [[1, 'C'], [2, ''], [360, 'W'], [1, ''], [240, '']] },
  _klettert('sprossengeruest'), _klettert('kletterwand'), _klettert('turmrutsche'),
  { name: 'hangeln', geraet: 'hangeln hangelbahn', ort: function () { var h = _ang('hangelbahn', 'hangeln').holme[0]; return { p: [(h[0][0] + h[1][0]) / 2, 0, h[0][2]], gier: 0 }; }, skript: [[1, '^'], [60, '^'], [360, 'W']],
    takt: function (st) { if (play.L.leibVerb && !st.p0) { st.p0 = play.p.slice(); st.t0 = play.t; } }, ende: function (st) { messung.tempo.hangeln = [st.p0 ? Math.hypot(play.p[0] - st.p0[0], play.p[2] - st.p0[2]) / (play.t - st.t0) : NaN]; } },
  { name: 'reck', geraet: 'hangeln turnreck', ort: function () { var h = _ang('turnreck', 'hangeln').holme[0]; return { p: [(h[0][0] + h[1][0]) / 2, 0, h[0][2]], gier: 0 }; }, skript: [[1, '^'], [60, '^'], [240, 'A']],
    takt: function (st) { if (play.L.leibVerb && !st.p0) { st.p0 = play.p.slice(); st.t0 = play.t; } }, ende: function (st) { messung.tempo.hangelnQuer = [st.p0 ? Math.hypot(play.p[0] - st.p0[0], play.p[2] - st.p0[2]) / (play.t - st.t0) : NaN]; } },
  { name: 'balancieren', geraet: 'balancieren', ort: function () { var b = _ang('schwebebalken', 'balancieren').bahn[0]; return { p: [b[0], b[1], b[2] + 0.3], gier: 0 }; }, skript: [[2, 'W'], [180, 'W+']],
    takt: function (st) { if (play.L.leibVerb) st.v = Math.max(st.v || 0, play.L.leibVerb.tempo); }, ende: function (st) { messung.tempo.balancieren = [st.v]; } },
  { name: 'gehen', frei: 'gehen', ab: 60, ort: function () { return { p: [14, 0, -12], gier: 0 }; }, skript: [[300, 'W']], ende: function () { messung.tempo.gehen = [Math.hypot(play.L.playerVel.x(), play.L.playerVel.z())]; } },
  { name: 'laufen', frei: 'laufen', ab: 60, ort: function () { return { p: [14, 0, -12], gier: 0 }; }, skript: [[300, 'W+']], ende: function () { messung.tempo.laufen = [Math.hypot(play.L.playerVel.x(), play.L.playerVel.z())]; } },
  { name: 'springen', frei: 'springen', ort: function () { return { p: [16, 0, 0], gier: 0 }; }, skript: [[10, ''], [1, '^'], [120, '']], takt: function (st) { st.h = Math.max(st.h || 0, play.p[1]); }, ende: function (st) { messung.tempo.sprungHoehe = [st.h]; } },
  { name: 'doppelsprung', frei: 'springen', ort: function () { return { p: [16, 0, 4], gier: 0 }; }, skript: [[10, ''], [1, '^'], [12, ''], [1, '^'], [60, '']], takt: function () { if (play.L._doppelSprungAt != null) messung.doppel = true; } },
  { name: 'wandsprung', frei: 'springen', ort: function () { return { p: [16, 0, 8], gier: 0 }; }, skript: [[10, ''], [1, '^'], [8, ''], [1, '^'], [40, '']],
    takt: function () { if (vorf.n === 18) Object.assign(play.L, { _wandKontaktNx: 0, _wandKontaktNz: -1, _wandKontaktAt: play.t }); if (play.L._wandSprungAt != null) messung.wand = true; } },
  // NP-02 DIE GERÄTE HALTEN: der Sprint gegen Wand, Turm, Bock und Pfosten (die Kapsel des Kontakts, gate:kamera-laub)
  _sprint('Rücken der Kletterwand', 0.5, 13, Math.PI), _sprint('Turm der Rutsche', -7.5, 14.5, Math.PI / 2), _sprint('Bock der Schaukel', 2.5, 12.8, Math.PI / 2), _sprint('Pfosten der Hangel-Leiter', 2.4, 1.5, 0),
];
function vorfTafel() { var t = vorf.tasten || ''; if (typeof t === 'object') return Object.assign({ vor: 0, quer: 0, sprint: false, sprung: false, rutsch: false }, t); return { vor: (t.indexOf('W') >= 0 ? 1 : 0) - (t.indexOf('S') >= 0 ? 1 : 0), quer: (t.indexOf('A') >= 0 ? 1 : 0) - (t.indexOf('D') >= 0 ? 1 : 0), sprint: t.indexOf('+') >= 0, sprung: t.indexOf('^') >= 0, rutsch: t.indexOf('C') >= 0 }; }
// die nächste Szene: der Leib frisch an ihrem Ort (resetRun), die Strecken ihres Skripts der Reihe nach
function vorfSzene(i) { var S = (vorf.liste || VORFUEHRUNG)[i]; vorf.i = i; vorf.szene = S; vorf.n = 0; vorf.st = {}; vorf.k = 0; vorf.rest = S ? S.skript[0][0] : 0; if (!S) return;
  resetRun(); var o = S.ort(); play.p = o.p.slice(); play.yaw = play.faceYaw = o.gier; vorf.tasten = S.skript[0][1]; }
function vorfWeiter() { var S = vorf.szene; if (!S) return; if (S.takt) S.takt(vorf.st); vorf.n++;
  if (--vorf.rest > 0) return; if (++vorf.k < S.skript.length) { vorf.rest = S.skript[vorf.k][0]; vorf.tasten = S.skript[vorf.k][1]; return; }
  if (S.ende) S.ende(vorf.st); vorfSzene(vorf.i + 1); if (!vorf.szene) { vorf = null; resetRun(); play.urteil = KC.leibSollUrteil(messung); } }
// headless (sofort): die ganze Vorführung in einem Zug, die Messung zurück; der Knopf zeigt sie Takt für Takt
function playVorfuehrung(sofort, liste) { if (!play.on) enterPlay(); messungNeu(); vorf = { liste: liste || null }; vorfSzene(0); if (sofort) { while (vorf) playTakt(1 / 60); return messung; } return null; }
// Lab-Maß: der Rand um jedes Teil, in dem die Kamera nie steht — der Leib der Kamera (armRadiusM) bis auf die Bisektion des Lösers
// (10 Schritte, ≤ 1 % des Rands)
var KAMERA_RAND = _KAM.armRadiusM * 0.97;
function messungNeu() { messung = { zeilen: {}, geraete: {}, angebote: parkAngebote.map(function (a) { return { id: a.id, name: _angName(a) }; }), tempo: {}, kapsel: {}, kamera: { takte: 0, fehl: 0, erste: null }, doppel: false, wand: false }; return messung; }
document.getElementById('btnVorfuehrung').addEventListener('click', function () { playVorfuehrung(false); });
function _clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
function _mix(a, b, t) { return a + (b - a) * t; }
// DIE KAMERA GEGEN DIE WAHRE GESTALT (K06): die Strecke p + d·t (t 0..1, Labor-Maß) gegen das Teil b — im Rahmen des Teils (Gier
// und Neigung, wie der Kontakt), um r aufgeblasen: der Eintritt t, Infinity ohne Schnitt (Slab); eine geneigte Planke ist eine
// Planke, nie ihre Achsen-Box (der Blick des Rutschenden lag in der Box der ganzen Bahn)
function _kamSeg(px, py, pz, dx, dy, dz, b, r) { var P = _boxLokal(b, [px * M_E, py * M_E, pz * M_E]), Q = _boxLokal(b, [(px + dx) * M_E, (py + dy) * M_E, (pz + dz) * M_E]), t0 = 0, t1 = 1;
  for (var a = 0; a < 3; a++) { var D = Q[a] - P[a], lo = -b.h[a] - r * M_E, hi = b.h[a] + r * M_E; if (Math.abs(D) < 1e-12) { if (P[a] < lo || P[a] > hi) return Infinity; continue; } var u = (lo - P[a]) / D, v = (hi - P[a]) / D; if (u > v) { var q = u; u = v; v = q; } if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) return Infinity; }
  return t0; }
// der Punkt steht frei: in keinem Teil, um r aufgeblasen (Labor-Maß)
function _kamFrei(x, y, z, r) { for (var i = 0; i < parkTeile.length; i++) { var b = parkTeile[i], l = _boxLokal(b, [x * M_E, y * M_E, z * M_E]); if (Math.abs(l[0]) < b.h[0] + r * M_E && Math.abs(l[1]) < b.h[1] + r * M_E && Math.abs(l[2]) < b.h[2] + r * M_E) return false; } return true; }
// DIE KAMERA DES SPIELS (Labor-Einheiten; K06 DIE KAMERA HAT EINEN LEIB, NP-03): hinter dem Blick, über der Schulter, die Strecke
// Blickziel → Kamera gegen jede Park-Box um armRadiusM (in Labor-Maß) aufgeblasen; die Kamera hält vor dem ersten Eintritt
function playKamera(dt) {
  var c = leibGruppe.position, sp = Math.hypot(play.vx, play.vz) / M_E, R = _KAM.armRadiusM;
  var fT = play.fovBase + _clamp(sp / 18, 0, 1) * 7; play.fov += (fT - play.fov) * (1 - Math.pow(0.02, dt));
  if (Math.abs(camera.fov - play.fov) > 0.02) { camera.fov = play.fov; camera.updateProjectionMatrix(); }
  if (play.cam === 'third') {
    if (headGroup) headGroup.visible = true;
    var lead = Math.min(sp * 0.10, 2.2);
    var ltx = c.x + Math.sin(play.faceYaw) * lead - Math.cos(play.yaw) * 0.65, lty = c.y + 3.15, ltz = c.z + Math.cos(play.faceYaw) * lead + Math.sin(play.yaw) * 0.65;
    var dist = 11.6 + sp * 0.14, ldx = Math.sin(play.yaw) * Math.cos(play.pitch), ldy = Math.sin(play.pitch), ldz = Math.cos(play.yaw) * Math.cos(play.pitch);
    var shX = -Math.cos(play.yaw) * 1.75, shZ = Math.sin(play.yaw) * 1.75;
    var icx = c.x - ldx * dist + shX, icy = c.y + 3.85 - ldy * dist, icz = c.z - ldz * dist + shZ;
    var ks = 1 - Math.pow(_KAM.armRuhe, dt);
    play.camX = _mix(play.camX, icx, ks); play.camY = _mix(play.camY, icy, ks); play.camZ = _mix(play.camZ, icz, ks);
    play.lookX = _mix(play.lookX, ltx, ks * 1.4); play.lookY = _mix(play.lookY, lty, ks * 1.4); play.lookZ = _mix(play.lookZ, ltz, ks * 1.4);
    var kbx = c.x, kbz = c.z, klx = play.lookX - kbx, klz = play.lookZ - kbz, ks2 = 1;
    for (var i = 0; i < parkTeile.length; i++) { var h0 = _kamSeg(kbx, play.lookY, kbz, klx, 0, klz, parkTeile[i], R + 0.01); if (h0 > 0 && h0 < ks2) ks2 = h0; }
    var LX = kbx + klx * ks2, LY = play.lookY, LZ = kbz + klz * ks2;
    // der Blickpunkt liegt nie in einem Teil: hinkt die Glättung durch eins (der Ausstieg oben aufs Podest versetzt den Leib), springt
    // er auf sein Soll über dem Leib
    if (!_kamFrei(LX, LY, LZ, 0)) { LX = play.lookX = ltx; LY = play.lookY = lty; LZ = play.lookZ = ltz; }
    var kdx = play.camX - LX, kdy = play.camY - LY, kdz = play.camZ - LZ, kt = 1;
    for (var j = 0; j < parkTeile.length; j++) { var b = parkTeile[j], h = _kamSeg(LX, LY, LZ, kdx, kdy, kdz, b, R); if (h === 0) { h = _kamSeg(LX, LY, LZ, kdx, kdy, kdz, b, 0); h = h === 0 ? Infinity : Math.max(0, h - R / Math.hypot(kdx, kdy, kdz)); } if (h < kt) kt = h; }
    if (!_kamFrei(LX + kdx * kt, LY + kdy * kt, LZ + kdz * kt, R)) { var klo = 0, khi = kt; for (var k = 0; k < 10; k++) { var km = (klo + khi) / 2; if (_kamFrei(LX + kdx * km, LY + kdy * km, LZ + kdz * km, R)) klo = km; else khi = km; } kt = klo; }
    camera.position.set((LX + kdx * kt) * M_E, (LY + kdy * kt) * M_E, (LZ + kdz * kt) * M_E); camera.lookAt(LX * M_E, LY * M_E, LZ * M_E); play.blick = [LX, LY, LZ];
  } else {
    if (headGroup) headGroup.visible = false;
    var hp = new THREE.Vector3(); headGroup.getWorldPosition(hp); labor.worldToLocal(hp);
    camera.position.set(hp.x * M_E, (hp.y + 0.15) * M_E, hp.z * M_E);
    var lx = Math.sin(play.yaw) * Math.cos(play.pitch), ly = Math.sin(play.pitch), lz = Math.cos(play.yaw) * Math.cos(play.pitch);
    camera.lookAt((hp.x + lx) * M_E, (hp.y + 0.15 + ly) * M_E, (hp.z + lz) * M_E);
  }
}
// ===================== END PLAY SYSTEM =====================
var BUILD='B64·benchmark';console.log('%cDA VINCI BUILD '+BUILD,'color:#7fd;font-weight:bold');
(function(){var d=document.createElement('div');d.id='buildtag';d.textContent=BUILD;d.style.cssText='position:fixed;right:8px;bottom:6px;font:10px monospace;color:#9fb2c8;opacity:.45;z-index:99;pointer-events:none;';document.body.appendChild(d);})();

/* ==================== DIE BRÜCKE ZUR HEIMAT (die Hülle, K41) ==================== */
/* EINE Brücke (../huelle/huelle.js): die DSL spricht die ECHTEN UI-Pfade — die acht Bewegungs-/Emotions-Profile leben
   als #emotions-Buttons (data-e, click() → emo.set), "zufall"/"zuruecksetzen" klicken btnRandom/btnReset (exakt der
   Nutzer-Pfad). DSL-Wörter deutsch (Registry == Brücke wortgleich). Esc meldet die Heimkehr — im Ninja-Park-Spielmodus
   gehört Esc dem exitPlay, die Brücke schweigt dort. */
(function () {
    var EMOTION = {
        entspannt: "idle",
        freude: "joy",
        trauer: "sad",
        wut: "angry",
        angst: "fear",
        rennen: "run",
        kampf: "fight",
        showcase: "showcase",
    };
    AnazhHuelle.bruecke({
        welt: "koerperstudio",
        // DAS ZIEL-BILD (D8): die Hülle rendert diese Welt als Panorama aus dem Blick ihrer Kamera — die Tor-Membran der Heimat zeigt es
        panorama: function () {
            return STUDIO.steht.then(function () {
                return { THREE: THREE, renderer: renderer, scene: scene, kamera: camera };
            });
        },
        label: "Da Vinci Studio — Lebendiger Mensch",
        dsl: Object.keys(EMOTION).concat(["zufall", "zuruecksetzen"]),
        wort: function (w) {
            if (EMOTION[w]) {
                var b = document.querySelector('#emotions button[data-e="' + EMOTION[w] + '"]');
                if (b) b.click();
            } else if (w === "zufall") document.getElementById("btnRandom").click();
            else if (w === "zuruecksetzen") document.getElementById("btnReset").click();
        },
        esc: function () {
            return !(typeof play !== "undefined" && play && play.on); /* Esc = Ninja-Park verlassen (exitPlay) */
        },
        /* DAS WERK DER BÜHNE (der EINE Übergabe-Kanal der Hülle): die Dials und Wahlen des Gusses (Saat 0 wie `gussOv`) —
           die Welt prägt den Avatar damit; der Knopf steht nur im Portal. */
        werk: function () {
            return { kind: "koerper", preset: Object.keys(window.__koerperCore.PRESETS)[0], seed: 0, ov: Object.assign({}, params) };
        },
        wurzel: function () {
            return STUDIO.wurzel;
        },
        // DER TAUSCH (huelle `tausch`, studio 5): die Bühne trägt das neue Buch (`B.tausch`: Faden neu, jede Vorlage des Ofens fällt) —
        // die Seite bindet jede Zahl, die sie beim Laden aus dem Kern las, neu (`kernBinden`) und gießt den Leib an Dials und Wahlen,
        // wie sie stehen; Bühne, Kamera, Gestalt und Gefühl bleiben, die Seite lädt nicht
        tausch: function () {
            kernBinden();
            labor.scale.setScalar(KC.leibMassstab());
            return STUDIO.bau();
        },
        werkOrt: document.getElementById("werkOrt"),
    });
})();
// DER KERN IST GEBUNDEN, NICHT GEFANGEN (studio 5, 6.12.): jede Zahl, die die Seite beim Laden aus koerper-core und tetrapoda-core
// las, liest sie hier neu — dieselben Zeilen wie oben (Proportionen, Schwere, Paletten, Budget, Kapsel, Kamera); die Gestalt der
// Hand (`params`) und das Gefühl (`emo`) sind Zustand der Seite und bleiben
function kernBinden(){
  KC=window.__koerperCore;
  _LP=KC.labProportionen();
  ['H','thighLen','calfLen','footBelowAnkle','trochanterY','standYWalkMul','standYRunMul'].forEach(function(k){if(!isFinite(_LP[k]))throw new Error('Kern-Pflicht: koerper labProportionen.'+k);});
  _H=_LP.H;L1=_LP.thighLen;L2=_LP.calfLen;footBelowAnkle=_LP.footBelowAnkle;standYBase=-(_LP.trochanterY-footBelowAnkle);standYWalk=standYBase*_LP.standYWalkMul;standYRun=standYBase*_LP.standYRunMul;
  G_BUEHNE=KC.LEIB.sprung.refG/KC.leibMassstab();
  _TC=window.__tetrapodaCore;_GZ0=KC.bewegung&&KC.bewegung.gang;
  SKIN_TONES=KC.SKIN_TONES;HAIR_COLORS=KC.HAIR_COLORS;CLOTH_COLORS=KC.CLOTH_COLORS;
  trochanterY=_LP.trochanterY;
  BZ=KC.PORTAL_RENDER_CONFIG.lod.budget.koerper;STUFEN=KC.PORTAL_RENDER_CONFIG.lod.kindStages.koerper;
  KPARAMS=KC.PARAMS_BY_KIND.koerper;
  M_E=KC.leibMassstab();G_WELT=KC.LEIB.sprung.refG;KAPSEL=KC.LEIB.kapsel;_KAM=KC.bewegung.kamera;
}// DIE REIHE DER TRACHT (bewohner9, mensch.menge.bild S2 „Zwillingssuche 0“): n Menschen nebeneinander im Kleid der Region im Jahr —
// derselbe Schnitt (fachwerk `trachtBei`, koerper `trachtDesTags`), dieselben Farben (koerper `trachtFarben`) und derselbe Ton des
// Tuchs je Samen (koerper `menschPalette` mit Same, `tuchTon`: jede Ecke der Kleid-Zonen skaliert mit dem Verhältnis ihrer Palette zur
// Palette ohne Samen — wie die Ton-Tafel der Welt) wie der Bewohner der Welt; das Paar unter `TUCH_ZWILLING` (koerper `tuchAbstand`,
// ΔE*ab 2,3 · Mahy 1994) ist ein Zwilling, die Zahl steht IM Bild über der Reihe und in `window.__reiheMass` (für `--mass`).
// Aufruf: `studio koerperstudio reihe --nach "return reiheDerTracht({region:'mitteleuropa', jahr:1949})" --mass "return window.__reiheMass"`
// EIN MENSCH DER WELT im Raum des Labors (die Reihen): der Ofen des Wirts der Bühne aus seinen Dials (`_buildHumanGroup` als eigenes
// Stück: Stoff, Stufen und Tuch der Vorlage, die Farben aus den Paletten wie `_menschGussFarben`), seine Sohle auf y = 0, die
// Gruppe in Einheiten des Leibs; `nah` die Haut der feinen Stufe, `alle` beide Stufen. Die beiden Vorlagen gießt der Ofen je in
// einem eigenen Takt der Seite (Grobstufe, dann die feine — je ein Guss hält den Faden ≈ 2 s), der Leib kommt dann aus dem Memo
async function laborMensch(d) {
  var wirt = STUDIO.buehne.wirt, A = wirt.constructor, dials = Object.assign({}, KC.START_PARAMS, wirt._koerperStudioDials() || {}, d), F = wirt._menschGussFarben(dials);
  for (var lod = 1; lod >= 0; lod--) { wirt._ofenMenschTemplate(dials, F.skin, F.hair, lod, false); await new Promise(function (ok) { setTimeout(ok, 0); }); }
  var g = wirt._buildHumanGroup(d), G = g.userData._gelenk;
  if (!G) throw new Error('KÖRPERSTUDIO: der Ofen der Welt gießt keinen Leib (Reihe)');
  wirt._gelenkStufe(g, 0);
  var nah = [], alle = [];
  G.nah.traverse(function (n) { if (n.isMesh) nah.push(n); });
  g.traverse(function (n) { if (n.isMesh) alle.push(n); });
  var root = new THREE.Group(); root.add(g); g.scale.setScalar(1 / M_E); g.position.y = A.PLAYER_FOOT_OFFSET / M_E; root.userData.__weltLeib = g;
  var t = gelenkeVon(G.nah);
  return { root: root, nah: G.nah, teile: t, liste: nah, alle: alle, sk: skelettVon(G.nah, t, g) };
}
// die Teile einer Reihe fort: der Leib der Welt über den Wirt (seine Stoffe teilt er mit jedem Leib der Bühne), Schild und Brett ganz
function reiheFort(liste) {
  if (MENGE.an) Object.assign(MENGE, { an: false, n: 0, mesh: null }); // (die Menge ruht mit ihren Teilen: der Leib spurt wieder)
  if (window.KREUZUNG && KREUZUNG.an) KREUZUNG.ruhe(); // (die Kreuzung ruht mit ihren Teilen, die Bahn der Kamera kehrt zurück — menge-kreuzung.js)
  liste.forEach(function (g) { labor.remove(g);
    if (g.userData.__weltLeib) return STUDIO.buehne.wirt._disposeSoulGroup(g.userData.__weltLeib);
    g.traverse(function (x) { if (x.isMesh || x.isSprite) { if (x.geometry && !x.isSprite) x.geometry.dispose(); if (x.material.map) x.material.map.dispose(); x.material.dispose(); } }); });
}
async function reiheDerTracht(o) {
  o = o || {};
  await STUDIO.steht; // die Menschen gießt der Ofen des Wirts der Bühne: er steht mit ihrem ersten Werk
  var FCr = window.__fachwerkCore, SC = window.__samenCore;
  var region = o.region || 'mitteleuropa', jahr = o.jahr != null ? o.jahr : 1949, n = o.n || 12, grad = o.grad != null ? o.grad : 12, same0 = o.same || 1;
  var T = FCr.trachtBei(region, jahr), Km = KC.trachtDesTags(T, grad, 0), Kf = T.frau ? KC.trachtDesTags(T, grad, 0, true) : Km;
  var _reihe = window.__reiheTeile || [];
  reiheFort(_reihe);
  _reihe = window.__reiheTeile = [];
  if (STUDIO.wurzel) STUDIO.wurzel.visible = false;
  var haut = Object.keys(SKIN_TONES), haar = Object.keys(HAIR_COLORS), stile = HAARSTILE.length ? HAARSTILE : [params.hairStyle];
  var abstand = 0.34 * _H, leute = [];
  for (var i = 0; i < n; i++) {
    // (je Mensch ein eigener Takt der Seite: zwölf Güsse in EINEM Ruf hielten die Seite über 20 s an — der Ruf der Werkbank brach)
    if (i) await new Promise(function (ok) { setTimeout(ok, 0); });
    var same = same0 * 1000 + i, w = SC.mulberry32(SC.samenHash('reihe:' + same)), frau = i % 2 === 1;
    var d = Object.assign({}, KC.START_PARAMS, {
      gender: frau ? 0.05 + 0.2 * w() : 0.8 + 0.2 * w(), age: 0.05 + 0.6 * w(), height: 0.93 + 0.14 * w(), mass: 0.15 + 0.45 * w(), tone: 0.3 + 0.4 * w(),
      skinTone: haut[Math.floor(w() * haut.length)], hairColor: haar[Math.floor(w() * haar.length)], hairStyle: stile[Math.floor(w() * stile.length)],
    });
    var K = frau ? Kf : Km;
    Object.assign(d, { top: K.top, bottom: K.bottom, shoes: K.shoes });
    if (K.ueber) d.ueber = K.ueber; else delete d.ueber;
    Object.assign(d, KC.trachtFarben(T, d, w(), w(), w()));
    var ov = { skinColor: SKIN_TONES[d.skinTone].hex >>> 0, hairColor: HAIR_COLORS[d.hairColor].base >>> 0 };
    var s0 = await laborMensch(d);
    var P0 = KC.menschPalette(d, ov.skinColor, ov.hairColor), P = KC.menschPalette(d, ov.skinColor, ov.hairColor, same);
    s0.alle.forEach(function (m) {
      var ga = m.geometry.attributes; if (!ga.color || !ga.aTon) return;
      m.geometry = m.geometry.clone(); ga = m.geometry.attributes; // die Vorlage im Memo des Ofens bleibt unberührt
      var c = ga.color.clone(); m.geometry.setAttribute('color', c);
      for (var v = 0; v < c.count; v++) { var t = Math.round(ga.aTon.getX(v)); if (t < 5 || t > 7) continue;
        c.setXYZ(v, c.getX(v) * P[t * 3] / Math.max(1e-6, P0[t * 3]), c.getY(v) * P[t * 3 + 1] / Math.max(1e-6, P0[t * 3 + 1]), c.getZ(v) * P[t * 3 + 2] / Math.max(1e-6, P0[t * 3 + 2])); }
      c.needsUpdate = true;
    });
    var root = s0.root; root.position.x = (i - (n - 1) / 2) * abstand; labor.add(root); _reihe.push(root);
    leute.push({ same: same, frau: frau, P: P, kleid: d.top + '/' + d.bottom + '/' + d.shoes + (d.ueber ? '+' + d.ueber : ''), farben: d.topColor + '/' + d.bottomColor });
  }
  var zw = 0, paare = 0;
  for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) { paare++; if (KC.tuchAbstand(leute[a].P, leute[b].P) < KC.TUCH_ZWILLING) zw++; }
  var M = window.__reiheMass = { zwillinge: zw, paare: paare, region: region, jahr: jahr, grad: grad, mann: Km.top + '/' + Km.bottom + '/' + Km.shoes + (Km.ueber ? '+' + Km.ueber : ''), frau: Kf.top + '/' + Kf.bottom + '/' + Kf.shoes + (Kf.ueber ? '+' + Kf.ueber : ''), leute: leute.map(function (l) { return l.kleid + ' ' + l.farben; }) };
  // die Zahl IM Bild: ein Schild über der Reihe
  var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 96; var x2 = cv.getContext('2d');
  x2.fillStyle = 'rgba(0,0,0,0.6)'; x2.fillRect(0, 0, 1024, 96); x2.fillStyle = zw ? '#ff7060' : '#9fe870'; x2.font = 'bold 40px sans-serif';
  x2.fillText(region + ' ' + jahr + ' · ' + grad + ' °C · Zwillinge ' + zw + ' von ' + paare + ' Paaren', 20, 62);
  var tx = new THREE.CanvasTexture(cv), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false }));
  sp.scale.set(n * abstand * 0.9, n * abstand * 0.9 * 96 / 1024, 1); sp.position.set(0, 1.18 * _H, 0); labor.add(sp); _reihe.push(sp);
  var hb = (n * abstand) / 2 / Math.tan((camera.fov * Math.PI) / 360) * 1.05; camera.position.set(0, 0.6 * _H * M_E, hb * M_E); controls.target.set(0, 0.55 * _H * M_E, 0); camera.lookAt(controls.target);
  return M;
}
// DIE REIHE DES VERSATZES (bewohner29, mensch.menge.bevoelkerung#2/#4 — Schöpfer 7.12.: „leute in der ferne porten sich umher“): die
// Platte der Chronophotographie (Muybridge 1887, Platte 1: gleiche Schrittlänge von Phase zu Phase) für den Ort, den das Bild
// zeichnet — je Zeile ein Gehender (1,34 m/s, Bild 33 ms, 72 Bilder), je dritte Bild eine Marke am Ort, den das Bild zeigt. Der
// Täter der Welt (Markt Daetert 4496, 17,4 Uhr: 198 von 200 Sprüngen „gang lang“): den gesehenen Fernen setzt die Scheibe des
// Budgets auf Achten — sein Schritt der CPU trägt k Bilder Weg, und der Satz zeichnete ihn erst danach. Zeile 1 k = 8, Zeile 2
// k = 24 (die Scheibe am Abend), Zeile 3 der Ferne, 12 m hinter seiner Uhr, ungesehen. `regel` 'alt' zeichnet den Ort der CPU,
// 'neu' den Zug des Bilds (koerper `leibZug`: vom gezeigten Ort zum Ort der CPU in der Zeit seines Schritts, f(t) im Stoff; was
// darüber springt, steht sofort — nur ungesehen frei). Jeden Versatz urteilt der Nerv koerper `leibStetig` (leib1) —
// grün der Schritt, rot der Sprung vor Zeugen, grau der Sprung, den keiner sieht.
// Aufruf: `studio koerperstudio reihe --nach "return reiheDesVersatzes()"` (die Regel trägt ihr Vorgabewert)
async function reiheDesVersatzes(o) {
  o = o || {};
  // ohne Warten auf das erste Werk: sein Bau (die Bühne der Welt) hielt den Haupt-Faden 1,8 s unter der Wache des --nach
  STUDIO.steht.then(function () { if (STUDIO.wurzel) STUDIO.wurzel.visible = false; });
  // je Schritt eine neue Aufgabe (setTimeout, nicht `scheduler.yield`): der Studio-Rahmen rechnet im Haupt-Faden der Welt — erst eine neue
  // Aufgabe lässt die Wache der Tür (ihr Ping) zwischen zwei Schritte, auch wenn die Welt eben selbst lange Bilder zeichnet
  var scheibe = function () { return new Promise(function (ok) { setTimeout(ok, 0); }); };
  var regel = o.regel || 'neu', M = KC.leibMassstab(), dt = 1 / 30, v = 1.34, bilder = o.bilder || 72;
  var _reihe = window.__reiheTeile || [];
  reiheFort(_reihe);
  _reihe = window.__reiheTeile = [];
  if (STUDIO.wurzel) STUDIO.wurzel.visible = false;
  await scheibe();
  var zeilen = [{ n: 'gesehen, Schritt je 8 Bilder', k: 8, hinten: 0, sieht: true }, { n: 'gesehen, Schritt je 24 Bilder', k: 24, hinten: 0, sieht: true }, { n: 'ungesehen, 12 m hinter der Uhr', k: 1, hinten: 12, sieht: false }];
  var zeileZ = 3.0, lang = v * dt * bilder + 14;
  var stoff = { schritt: new THREE.MeshBasicMaterial({ color: 0x7fd860 }), sprung: new THREE.MeshBasicMaterial({ color: 0xff4a3a }), frei: new THREE.MeshBasicMaterial({ color: 0x8a8f96 }), boden: new THREE.MeshStandardMaterial({ color: 0x55575a, roughness: 0.95 }), leib: new THREE.MeshStandardMaterial({ color: 0xd8c8a8, roughness: 0.7 }) };
  var wuerfel = new THREE.BoxGeometry(1, 1, 1);
  var kasten = function (mat, x, y, z, w, h, d) { var m = new THREE.Mesh(wuerfel, mat); m.scale.set(w / M, h / M, d / M); m.position.set(x / M, y / M, z / M); labor.add(m); _reihe.push(m); return m; };
  var schild = function (txt, rot, w, x, y, z) {
    var cv = document.createElement('canvas'); cv.width = 768; cv.height = 96; var c2 = cv.getContext('2d');
    c2.fillStyle = 'rgba(0,0,0,0.65)'; c2.fillRect(0, 0, 768, 96); c2.fillStyle = rot ? '#ff7060' : '#9fe870'; c2.font = 'bold 30px sans-serif';
    String(txt).split('\n').forEach(function (l, i) { c2.fillText(l, 12, 38 + i * 40); });
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false })); sp.scale.set(w / M, (w / M) * 96 / 768, 1); sp.position.set(x / M, y / M, z / M); labor.add(sp); _reihe.push(sp); };
  var mass = { regel: regel, bilder: bilder, spruenge: 0, weitSchritte: 0, zeilen: [] };
  for (var zi = 0; zi < zeilen.length; zi++) {
    var Zl = zeilen[zi], z = (zi - 1) * zeileZ, cpu = 0, uhr = Zl.hinten, q = 0, zug = null, spr = 0, weit = 0;
    kasten(stoff.boden, lang / 2 - 1, -0.01, z, lang, 0.02, 1.2);
    for (var f = 1; f <= bilder; f++) {
      var t = f * dt, q0 = q;
      uhr += v * dt;
      if (f % Zl.k === 0 || (Zl.hinten && f === 1)) {
        var dtS = Zl.hinten && f === 1 ? dt : Zl.k * dt;
        cpu = uhr; // der Schritt der CPU: die ganze Zeit seit seinem letzten
        if (regel === 'alt') zug = null;
        else {
          var Zg = KC.leibZug(cpu - q, 0, dtS, Zl.sieht);
          zug = Zg.sofort ? null : { x0: q, t0: t - dt, v: Zg.v, L: Zg.L };
        }
      }
      q = zug ? zug.x0 + Math.min(zug.L, zug.v * (t - zug.t0)) : cpu;
      var d = q - q0, U = KC.leibStetig({ x: q0, z: 0 }, { x: q, z: 0 }, dt, v), frei = !U || !Zl.sieht;
      if (!frei) spr++;
      if (Zl.sieht && U) weit = Math.max(weit, U.vielfach);
      var art = !U ? 'schritt' : frei ? 'frei' : 'sprung';
      if (art !== 'schritt') kasten(stoff[art], q0 + d / 2, 0.25, z, Math.max(0.06, Math.abs(d)), 0.5, 0.14);
      else if (f % 3 === 0) kasten(stoff.schritt, q, 0.125, z, 0.05, 0.25, 0.12);
    }
    var kr = (KC.LEIB && KC.LEIB.kapsel && KC.LEIB.kapsel.radiusM) || 0.25;
    kasten(stoff.leib, q, 0.875, z, 2 * kr, 1.75, 2 * kr);
    mass.spruenge += spr; mass.weitSchritte = Math.max(mass.weitSchritte, weit);
    mass.zeilen.push({ zeile: Zl.n, spruenge: spr, weitSchritte: +weit.toFixed(2) });
    schild(Zl.n + ' · Sprünge vor Zeugen ' + spr + '\ngrößter Versatz ×' + weit.toFixed(1) + ' Schritt', spr > 0, 5, 2.5, 2.4, z);
    await scheibe();
  }
  schild('Regel ' + regel + ' · Sprünge vor Zeugen ' + mass.spruenge + ' (Soll 0)\nMuybridge 1887: gleiche Schrittlänge je Phase', mass.spruenge > 0, 6, lang / 2 - 1, 3.6, -zeileZ * 1.6);
  mass.weitSchritte = +mass.weitSchritte.toFixed(2);
  return (window.__reiheMass = mass);
}
window.reiheDesVersatzes = reiheDesVersatzes;
// DIE REIHE DES WECHSELS (leib1, mensch.menge.bild#4 „0 Ploppen am Übergang“ — Schöpfer 8.12.: „wenn sie in den nahen bereich
// kommen, laggen noch, teleportieren“): je Zeile ein Leib, der von fern über die Nah-Grenze (x = 0) läuft, je Bild (1/60 s) seine
// gezeigte Lage als Linie über der Zeit (x = Ort, y = Bild) — fern zeigt ihn der Satz als Zug (koerper `leibZug`: vom gezeigten
// Ort zum Ort der CPU in der Zeit ihres Schritts, die Scheibe auf `k` Bilder), nah der Gelenk-Leib am Ort der CPU (jedes Bild).
// Je Bild urteilt der Nerv koerper `leibStetig` (vMax 2,53 m/s nach Bohannon 1997 + 0,05 m): grün stetig, rot der Bruch; gezählt
// die Sprünge über 0,08 m. `regel` 'alt': der Nah-Leib tritt nur als Gehender am gezeigten Ort an, der Satz beginnt nach der Nähe
// am Zug des Wurfs; 'neu': EINE Lage für beide Darstellungen (`_bewohnerGezeigt`: wer eben ankam, tritt am gezeigten Ort an,
// der Satz beginnt am Ort des Nah-Leibs). Zeile 3 provoziert den Nerv: ein Versatz von 3 m im Nah-Leib — er MUSS feuern.
// Aufruf: `studio koerperstudio reihe --nach "return reiheDesWechsels({ regel: 'neu' })" --mass "return window.__reiheMass"`
async function reiheDesWechsels(o) {
  o = o || {};
  STUDIO.steht.then(function () { if (STUDIO.wurzel) STUDIO.wurzel.visible = false; });
  var scheibe = function () { return window.__scheibe ? window.__scheibe() : new Promise(function (ok) { setTimeout(ok, 0); }); };
  var regel = o.regel || 'neu', M = KC.leibMassstab(), dt = 1 / 60, v = 1.34, bilder = o.bilder || 150, LS = KC.LEIB_STETIG;
  var _reihe = window.__reiheTeile || [];
  reiheFort(_reihe);
  _reihe = window.__reiheTeile = [];
  if (STUDIO.wurzel) STUDIO.wurzel.visible = false;
  await scheibe();
  // nahAb/nahBis: die Bilder in der Nah-Wahl; halt: ab diesem Bild steht die CPU (er kam an); versatz: das Bild des provozierten Sprungs
  var zeilen = [
    { n: 'Gehender fern → nah → fern (Scheibe 8)', k: 8, nahAb: 60, nahBis: 110, halt: Infinity, versatz: 0 },
    { n: 'Ankommender: hält, sein Zug läuft noch (Scheibe 24)', k: 24, nahAb: 60, nahBis: Infinity, halt: 48, versatz: 0 },
    { n: 'provoziert: Versatz 3 m im Nah-Leib', k: 8, nahAb: 60, nahBis: Infinity, halt: Infinity, versatz: 90 },
  ];
  var zeileZ = 5.0, start = -1.34 * 1.0, hoch = 0.02; // (je Bild 2 cm hoch: 150 Bilder = 3 m)
  var stoff = { schritt: new THREE.MeshBasicMaterial({ color: 0x7fd860 }), nah: new THREE.MeshBasicMaterial({ color: 0x60b8ff }), sprung: new THREE.MeshBasicMaterial({ color: 0xff4a3a }), grenze: new THREE.MeshBasicMaterial({ color: 0xffd040, transparent: true, opacity: 0.35 }), boden: new THREE.MeshStandardMaterial({ color: 0x55575a, roughness: 0.95 }) };
  var wuerfel = new THREE.BoxGeometry(1, 1, 1);
  var kasten = function (mat, x, y, z, w, h, d) { var m = new THREE.Mesh(wuerfel, mat); m.scale.set(w / M, h / M, d / M); m.position.set(x / M, y / M, z / M); labor.add(m); _reihe.push(m); return m; };
  var schild = function (txt, rot, w, x, y, z) {
    var cv = document.createElement('canvas'); cv.width = 768; cv.height = 96; var c2 = cv.getContext('2d');
    c2.fillStyle = 'rgba(0,0,0,0.65)'; c2.fillRect(0, 0, 768, 96); c2.fillStyle = rot ? '#ff7060' : '#9fe870'; c2.font = 'bold 30px sans-serif';
    String(txt).split('\n').forEach(function (l, i) { c2.fillText(l, 12, 38 + i * 40); });
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false })); sp.scale.set(w / M, (w / M) * 96 / 768, 1); sp.position.set(x / M, y / M, z / M); labor.add(sp); _reihe.push(sp); };
  var mass = { regel: regel, bilder: bilder, spruenge08: 0, nerv: 0, zeilen: [] };
  for (var zi = 0; zi < zeilen.length; zi++) {
    var Zl = zeilen[zi], ox = (zi - 1) * zeileZ, z = 0, uhr = start, cpu = start, zug = null, wurf = null, q = start, spr = 0, nerv = 0, weit = 0, warNah = false, vorNah = null;
    kasten(stoff.grenze, ox, (bilder * hoch) / 2, z, 0.02, bilder * hoch, 1.0);
    for (var f = 1; f <= bilder; f++) {
      var t = f * dt, q0 = q, nah = f >= Zl.nahAb && f < Zl.nahBis, geht = f < Zl.halt;
      if (geht) uhr += v * dt;
      if (f === Zl.versatz) uhr += 3; // (der provozierte Sprung: die Lage der CPU um 3 m versetzt)
      var faellig = nah || f % Zl.k === 0 || f === Zl.versatz;
      if (faellig && (geht || cpu !== uhr)) {
        var dtS = nah ? dt : Zl.k * dt, von = q;
        cpu = uhr;
        // der Wurf (der Satz zeichnet seinen Schatten auch nah): sein Zug vom gezeigten Ort zum Ort der CPU
        if (nah) { von = regel === 'alt' && wurf ? wurf.x0 + Math.min(wurf.L, wurf.v * (t - wurf.t0)) * wurf.u : vorNah != null ? vorNah : q; var Zw = KC.leibZug(cpu - von, 0, dtS, true); wurf = Zw.sofort ? null : { x0: von, u: Zw.ux, t0: t - dt, v: Zw.v, L: Zw.L }; }
        else { if (warNah && regel === 'alt' && wurf) von = wurf.x0 + Math.min(wurf.L, wurf.v * (t - wurf.t0)) * wurf.u; var Zg = KC.leibZug(cpu - von, 0, dtS, true); zug = Zg.sofort ? null : { x0: von, u: Zg.ux, t0: t - dt, v: Zg.v, L: Zg.L }; }
      }
      var imZug = !!zug && zug.v * (t - zug.t0) < zug.L;
      if (nah && !warNah) {
        // der Eintritt in die Nah-Wahl: 'alt' stellt nur den Gehenden an den gezeigten Ort, 'neu' jeden, dessen Zug im Bild noch läuft
        var D = zug ? zug.x0 + Math.min(zug.L, zug.v * (t - zug.t0)) * zug.u : q;
        if ((geht || (regel !== 'alt' && imZug)) && Math.abs(D - cpu) >= LS.epsM) cpu = uhr = D;
        zug = null;
      }
      if (nah) { q = cpu; vorNah = q; } else q = zug ? zug.x0 + Math.min(zug.L, zug.v * (t - zug.t0)) * zug.u : cpu;
      warNah = nah;
      var U = KC.leibStetig({ x: q0, z: 0 }, { x: q, z: 0 }, dt, LS.vMaxMS), d = q - q0;
      if (Math.abs(d) > 0.08) spr++;
      if (U) { nerv++; weit = Math.max(weit, U.m); }
      var y = (f - 0.5) * hoch;
      if (U || Math.abs(d) > 0.08) kasten(stoff.sprung, ox + q0 + d / 2, y, z, Math.max(0.03, Math.abs(d)), hoch * 1.5, 0.3);
      else kasten(nah ? stoff.nah : stoff.schritt, ox + q0 + d / 2, y, z, Math.max(0.025, Math.abs(d)), hoch * 1.05, 0.12);
    }
    mass.spruenge08 += spr; mass.nerv += nerv;
    mass.zeilen.push({ zeile: Zl.n, spruenge08: spr, nerv: nerv, weitM: +weit.toFixed(2) });
    schild(Zl.n + '\nSprünge > 0,08 m: ' + spr + ' · Nerv feuert ' + nerv + '×' + (weit ? ' (' + weit.toFixed(2) + ' m)' : ''), zi === 2 ? nerv === 0 : spr > 0, 4.4, ox, bilder * hoch + 0.45 + (zi % 2) * 0.45, z);
    await scheibe();
  }
  schild('Regel ' + regel + ' · Wechsel fern ↔ nah (gelb: die Nah-Grenze)\nBohannon 1997: ≤ 2,53 m/s · je Bild ≤ v·dt + 0,05 m', mass.spruenge08 - (mass.zeilen[2].spruenge08) > 0, 6, 0, -0.6, 0);
  mass.nervProvoziert = mass.zeilen[2].nerv > 0;
  mass.selbsttest = KC.leibStetigSelbsttest(); // (der Nerv im Kern: provoziert 3 m → feuert, der Schritt → still; [] heißt heil)
  mass.ohneVersatz = mass.zeilen[0].spruenge08 + mass.zeilen[1].spruenge08;
  return (window.__reiheMass = mass);
}
window.reiheDesWechsels = reiheDesWechsels;
// DIE REIHE DER BANK (menge2, B2 der Schlange: „Menschen gehen nicht durch Spieler und Bänke“): die Tafel des Kerns (`tafelSubstanz`,
// dieselben Boxen, die das Blocker-Netz der Welt trägt — Tisch, zwei Bänke, ihre Beine) und Gehende, die quer über sie wollen, dazu
// einer, der an seinen Platz geht. Welche Box den Gang sperrt, entscheidet koerper `gangSperre` ('neu') oder die Regel bis menge2
// ('alt': jede tritt-Box frei, sonst ab der Stufe 0,6 m — die Bank 0,45 m nie). Ist die Gerade zum Ziel gesperrt (die Kapsel 0,35 m
// am Rahmen der sperrenden Boxen), geht er über die nähere Ecke dieses Rahmens. Je Bild fragt der Nerv koerper `leibDurchdringt`
// (Fruin 1971: halbe Körper-Tiefe 0,23 m) jede Bank, die nicht seinen Platz trägt — rot, wo er feuert.
// Aufruf (beide Regeln nebeneinander): `studio koerperstudio reihe --nach "return reiheDerBank()" --mass "return window.__reiheMass"`
async function reiheDerBank(o) {
  o = o || {};
  STUDIO.steht.then(function () { if (STUDIO.wurzel) STUDIO.wurzel.visible = false; });
  var M = KC.leibMassstab(), regeln = o.regel ? [o.regel] : ['alt', 'neu'], R = KC.LEIB.kapsel.radiusM, stufe = KC.LEIB.kapsel.stufeM, dt = 1 / 30, v = 1.34, F = KC.tafelForm();
  var _reihe = window.__reiheTeile || [];
  reiheFort(_reihe);
  _reihe = window.__reiheTeile = [];
  if (STUDIO.wurzel) STUDIO.wurzel.visible = false;
  await new Promise(function (ok) { setTimeout(ok, 0); });
  var stoff = { sperrt: new THREE.MeshStandardMaterial({ color: 0xb07040, roughness: 0.8 }), frei: new THREE.MeshStandardMaterial({ color: 0x4a8aff, roughness: 0.8, transparent: true, opacity: 0.55 }), gang: new THREE.MeshBasicMaterial({ color: 0x7fd860 }), rot: new THREE.MeshBasicMaterial({ color: 0xff4a3a }), boden: new THREE.MeshStandardMaterial({ color: 0x55575a, roughness: 0.95 }) };
  var wuerfel = new THREE.BoxGeometry(1, 1, 1);
  var kasten = function (mat, x, y, z, w, h, d) { var m = new THREE.Mesh(wuerfel, mat); m.scale.set(w / M, h / M, d / M); m.position.set(x / M, y / M, z / M); labor.add(m); _reihe.push(m); return m; };
  var schild = function (txt, rot, w, x, y, z) {
    var cv = document.createElement('canvas'); cv.width = 768; cv.height = 96; var c2 = cv.getContext('2d');
    c2.fillStyle = 'rgba(0,0,0,0.65)'; c2.fillRect(0, 0, 768, 96); c2.fillStyle = rot ? '#ff7060' : '#9fe870'; c2.font = 'bold 30px sans-serif';
    String(txt).split('\n').forEach(function (l, i) { c2.fillText(l, 12, 38 + i * 40); });
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false })); sp.scale.set(w / M, (w / M) * 96 / 768, 1); sp.position.set(x / M, y / M, z / M); labor.add(sp); _reihe.push(sp); };
  // die Boxen der Tafel wie das Blocker-Netz (gelaende-kollision: min/max, `tritt`, `sitz` aus dem Teil)
  var boxen = KC.tafelSubstanz().parts.map(function (p) { return { minX: p.position.x - p.size.x / 2, maxX: p.position.x + p.size.x / 2, minZ: p.position.z - p.size.z / 2, maxZ: p.position.z + p.size.z / 2, botY: p.position.y - p.size.y / 2, topY: p.position.y + p.size.y / 2, tritt: p.tritt === true, sitz: p.sitz === true }; });
  var abstand = function (b, x, z) { var dx = Math.max(b.minX - x, 0, x - b.maxX), dz = Math.max(b.minZ - z, 0, z - b.maxZ); return Math.hypot(dx, dz); };
  var drin = function (x, z) { return boxen.some(function (s) { return s.sitz && abstand(s, x, z) < 1e-9; }); };
  // die Gehenden: quer über die Tafel (x fest, z von −3 nach +3), längs an ihr vorbei (z fest, an und auf der Linie der Bänke) und
  // einer an seinen Platz (der äußere der Bank −z)
  var platz = F.plaetze[0];
  var leute = [-0.8, 0.8].map(function (x) { return { n: 'quer x ' + x, x0: x, z0: -3, x1: x, z1: 3 }; }).concat([-1.2, -0.8, 0.8].map(function (z) { return { n: 'längs z ' + z, x0: -2.8, z0: z, x1: 2.8, z1: z }; }));
  leute.push({ n: 'an den Platz', x0: platz.x, z0: -3, x1: platz.x, z1: platz.z, platz: true });
  var alle = {};
  regeln.forEach(function (regel, ri) {
    var ox = (ri - (regeln.length - 1) / 2) * 6.5;
    var ab = function (b) { return regel === 'alt' ? (b.tritt ? Infinity : stufe) : KC.gangSperre(b, stufe); };
    var sperrt = boxen.filter(function (b) { return b.topY > ab(b); });
    boxen.forEach(function (b) { kasten(sperrt.indexOf(b) >= 0 ? stoff.sperrt : stoff.frei, ox + (b.minX + b.maxX) / 2, (b.botY + b.topY) / 2, (b.minZ + b.maxZ) / 2, b.maxX - b.minX, b.topY - b.botY, b.maxZ - b.minZ); });
    kasten(stoff.boden, ox, -0.01, 0, 6, 0.02, 7);
    var mass = { regel: regel, sperrend: sperrt.length + ' von ' + boxen.length + ' Boxen', nerv: 0, nervPlatz: 0, angekommen: 0, gehende: [] };
    leute.forEach(function (L) {
      // der Rahmen der sperrenden Boxen (ohne den Sitz seines Platzes) samt Kapsel: die Gerade, die ihn schneidet, geht über seine nähere Ecke
      var frei = sperrt.filter(function (b) { return !(b.sitz && L.platz && (drin(L.x1, L.z1) || drin(L.x0, L.z0))); });
      var X0 = Math.min.apply(null, frei.map(function (b) { return b.minX; })) - R - 0.05, X1 = Math.max.apply(null, frei.map(function (b) { return b.maxX; })) + R + 0.05;
      var Z0 = Math.min.apply(null, frei.map(function (b) { return b.minZ; })) - R - 0.05, Z1 = Math.max.apply(null, frei.map(function (b) { return b.maxZ; })) + R + 0.05;
      var weg = [{ x: L.x0, z: L.z0 }], trifft = function (x, z) { return x > X0 && x < X1 && z > Z0 && z < Z1; };
      var quer = false;
      for (var k = 0; k <= 20; k++) if (trifft(L.x0 + (L.x1 - L.x0) * k / 20, L.z0 + (L.z1 - L.z0) * k / 20)) quer = true;
      if (quer && !L.platz && Math.abs(L.z1 - L.z0) >= Math.abs(L.x1 - L.x0)) { var ex = Math.abs(L.x0 - X0) < Math.abs(L.x0 - X1) ? X0 : X1; weg.push({ x: ex, z: Z0 }, { x: ex, z: Z1 }); }
      else if (quer && !L.platz) { var ez = Math.abs(L.z0 - Z0) < Math.abs(L.z0 - Z1) ? Z0 : Z1; weg.push({ x: X0, z: ez }, { x: X1, z: ez }); }
      weg.push({ x: L.x1, z: L.z1 });
      var x = L.x0, z = L.z0, wi = 1, nerv = 0, f = 0;
      while (wi < weg.length && f++ < 400) {
        var q = weg[wi], d = Math.hypot(q.x - x, q.z - z), s = Math.min(d, v * dt), x0 = x, z0 = z;
        if (d > 1e-9) { x += (q.x - x) / d * s; z += (q.z - z) / d * s; }
        if (Math.hypot(q.x - x, q.z - z) < 1e-6) wi++;
        // der Nerv: jede Bank, die nicht seinen Platz trägt
        var U = null;
        boxen.forEach(function (b) { if (!U && b.sitz && !(L.platz && drin(L.x1, L.z1))) U = KC.leibDurchdringt(abstand(b, x, z)); });
        if (U) nerv++;
        kasten(U ? stoff.rot : stoff.gang, ox + (x + x0) / 2, 0.02, (z + z0) / 2, Math.max(0.05, Math.abs(x - x0)), U ? 0.06 : 0.03, Math.max(0.05, Math.abs(z - z0)));
      }
      var an = wi >= weg.length;
      mass.nerv += L.platz ? 0 : nerv; if (L.platz) mass.nervPlatz += nerv; if (an) mass.angekommen++;
      mass.gehende.push({ n: L.n, nerv: nerv, angekommen: an, wegM: +weg.reduce(function (s, p, i) { return i ? s + Math.hypot(p.x - weg[i - 1].x, p.z - weg[i - 1].z) : 0; }, 0).toFixed(2) });
    });
    schild('Regel ' + regel + ' · die Bank ' + (regel === 'alt' ? 'frei (tritt, 0,45 < Stufe 0,6 m)' : 'sperrt (koerper gangSperre)') + '\nLeib in Bank: ' + mass.nerv + ' Bilder · am Platz ' + mass.nervPlatz + ' · an ' + mass.angekommen + '/' + leute.length, mass.nerv > 0, 4.8, ox, 1.6, 2.6);
    alle[regel] = mass;
  });
  var mass = { je: alle, nerv: alle[regeln[regeln.length - 1]].nerv };
  mass.selbsttest = KC.leibInKoerperSelbsttest(); // (der Nerv im Kern: die Mitte auf der Bank feuert, eine Kapsel daneben still; [] heißt heil)
  return (window.__reiheMass = mass);
}
window.reiheDerBank = reiheDerBank;
// DIE REIHE DER MENGE (platz3 9.12., A0 der Schlange — das Fundamentaldiagramm im Fach Spur, `spur.paare`): Gehende auf einer
// periodischen Fläche L × L, alle in +x mit dem freien Tempo der Kurve (v0 1,34 m/s). Je Bild zählt jeder die Leiber binnen R (er selbst
// mit, menge-core `dichte`, R = BEWOHNER.dichteM 1,5 m wie die Welt) und geht menge-core `schritt` — dieselbe Rechnung wie die Welt
// (`_bewohnerGehen`). Die Messfläche ist die ganze Fläche (die klassische Dichte N ÷ A, PedPy/Seyfried 2005), das Tempo das Mittel
// aller; die Dichte steigt in Stufen 0,25 … 4 P/m² zu je 5 s. Die Spur schreibt je Bild (ρ, v̄), ihr Paar zeichnet es neben Weidmann.
// Die Bühne fährt die Reihe von Hand (`STUDIO.schritt`, 1/60 s), denn ein verdeckter Reiter gibt keinen Bild-Takt; danach steht sie.
// Aufruf: `studio koerperstudio reihe --nach "return reiheDerMenge()" --mass "return window.__reiheMass"`
var MENGE_R = 1.5; // (die Welt: AnazhRealm.BEWOHNER.dichteM, siedlung-bewohner — der Kreis der Zählung)
function mengeZufall(s) { return function () { s = (s + 0x6d2b79f5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function mengeWerte() { return MENGE.n ? MENGE.w : null; }
// der Takt der Menge (im Takt der Bühne, `laborTakt`): die Stufe der Dichte aus der Uhr, je Gehender die Zählung und der Schritt
function mengeTakt(dt) {
  var G = MENGE, MC = window.__mengeCore, L = G.L, i, j;
  if (G.fertig || !(dt > 0)) return false;
  G.t += dt;
  var k = Math.min(G.stufen.length - 1, Math.floor(G.t / G.jeS)), soll = Math.round(G.stufen[k] * L * L);
  if (G.t >= G.stufen.length * G.jeS) G.fertig = true;
  while (G.n < soll) { G.x[G.n] = (G.zufall() - 0.5) * L; G.z[G.n] = (G.zufall() - 0.5) * L; G.n++; }
  G.n = Math.min(G.n, soll);
  var R2 = MENGE_R * MENGE_R, summe = 0;
  for (i = 0; i < G.n; i++) {
    var c = 0;
    for (j = 0; j < G.n; j++) { var dx = G.x[j] - G.x[i], dz = G.z[j] - G.z[i]; dx -= L * Math.round(dx / L); dz -= L * Math.round(dz / L); if (dx * dx + dz * dz <= R2) c++; }
    G.v[i] = MC.schritt(MC.ZUG.weidmann.v0, MC.dichte(c, MENGE_R)) * G.biege; // (`biege` ≠ 1 nur im Selbsttest des Nervs)
    summe += G.v[i];
  }
  for (i = 0; i < G.n; i++) { G.x[i] += G.v[i] * dt; if (G.x[i] >= L / 2) G.x[i] -= L; }
  G.w.dichte = G.n / (L * L); G.w.tempo = G.n ? summe / G.n : 0;
  var je = G.je[k] || (G.je[k] = { b: 0, v: 0 }); je.b++; je.v += G.w.tempo;
  // das Bild: je Gehender eine Säule (Schulterbreite 0,46 m, Fruin 1971), die Farbe sein Tempo (hell frei, rot gestaut); jedes sechste Bild
  var M = G.mesh, m4 = new THREE.Matrix4(), col = new THREE.Color();
  M.count = G.n;
  for (i = 0; i < G.n; i++) { m4.makeTranslation(G.x[i], 0, G.z[i]); M.setMatrixAt(i, m4); col.setRGB(1 - G.v[i] / 1.34 * 0.4, 0.35 + 0.6 * G.v[i] / 1.34, 0.35 + 0.5 * G.v[i] / 1.34); M.setColorAt(i, col); }
  M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true;
  return G.fertig || (G.zahn = (G.zahn + 1) % 6) === 0;
}
async function reiheDerMenge(o) {
  o = o || {};
  await STUDIO.steht;
  if (!window.__mengeCore || typeof window.__mengeCore.schritt !== 'function') throw new Error('KÖRPERSTUDIO: menge-core `schritt` fehlt (die Reihe der Menge liest das Gesetz der Welt)');
  var _reihe = window.__reiheTeile || [];
  reiheFort(_reihe);
  _reihe = window.__reiheTeile = [];
  if (STUDIO.wurzel) STUDIO.wurzel.visible = false;
  play.on = false;
  var G = MENGE, L = G.L, dt = o.dt || 1 / 60;
  if (o.stufen) G.stufen = o.stufen;
  Object.assign(G, { an: true, fertig: false, t: 0, n: 0, x: [], z: [], v: [], je: [], zahn: 0, biege: o.biege || 1, zufall: mengeZufall(o.same || 1) });
  // die Sicht von oben auf die Fläche (die Kugel der Bühne nimmt sie, die Hand jederzeit)
  camera.position.set(0, 15, 13); controls.target.set(0, 0, 0); controls.update();
  // die Fläche in Metern (der Labor-Teller trägt das Maß des Leibs): Boden, Rand, die Säulen der Gehenden
  var gr = new THREE.Group(); gr.scale.setScalar(1 / M_E); labor.add(gr); _reihe.push(gr);
  var boden = new THREE.Mesh(new THREE.PlaneGeometry(L, L), new THREE.MeshStandardMaterial({ color: 0x55575a, roughness: 0.95 })); boden.rotation.x = -Math.PI / 2; gr.add(boden);
  var rand = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(L, 0.02, L)), new THREE.LineBasicMaterial({ color: 0x7fe8ff })); rand.position.y = 0.01; gr.add(rand);
  var saeule = new THREE.CylinderGeometry(0.23, 0.23, 1.7, 10); saeule.translate(0, 0.85, 0);
  var nMax = Math.round(Math.max.apply(null, G.stufen) * L * L);
  G.mesh = new THREE.InstancedMesh(saeule, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }), nMax); G.mesh.count = 0; G.mesh.frustumCulled = false; gr.add(G.mesh);
  if (STUDIO.spur) { STUDIO.spur.oeffne(false); STUDIO.spur.schnitt(); }
  var t0 = performance.now(), bilder = 0;
  while (!G.fertig) { for (var q = 0; q < 60 && !G.fertig; q++) { STUDIO.schritt(dt); bilder++; } await new Promise(function (ok) { setTimeout(ok, 0); }); }
  var ms = performance.now() - t0;
  if (STUDIO.spur) STUDIO.spur.oeffne(true);
  var st = STUDIO.spur ? STUDIO.spur.stand() : null, P = st && st.paare.find(function (p) { return p.x === 'dichte'; });
  // je Stufe das mittlere Tempo gegen Weidmann (die Zahl der Sprosse: die größte Abweichung in 0,5–4 P/m²)
  var MC = window.__mengeCore;
  var mass = { gehende: G.n, flaecheM2: L * L, bilder: bilder, sekunden: +G.t.toFixed(2), reiheMs: Math.round(ms), imBand: P && P.imBand != null ? +(100 * P.imBand).toFixed(1) : null, drin: P ? P.drin : 0, aus: P ? P.aus : 0, paarBrueche: st ? st.paarBrueche : null, schreibMs: st ? +st.schreibMs.toFixed(4) : null, selbsttest: MC.selbsttest() };
  mass.stufen = G.je.map(function (c, k) { var r = G.stufen[k], W = MC.tempo(r), v = c.v / c.b; return r + ': v ' + v.toFixed(3) + ' W ' + W.toFixed(3) + ' (' + (100 * (v - W) / W).toFixed(1) + ' %)'; }).join(' · ');
  mass.abwMaxPct = +Math.max.apply(null, G.je.map(function (c, k) { var r = G.stufen[k], W = MC.tempo(r); return r >= 0.5 && r <= 4 ? Math.abs(100 * (c.v / c.b - W) / W) : 0; })).toFixed(1);
  return (window.__reiheMass = mass);
}
window.reiheDerMenge = reiheDerMenge;
// DIE REIHE DES HANGS (spieler1, B3 der Schlange: „der Spieler gleitet am Hang“): der Leib des Spiels geht den 30°-Hang des Parks
// hinauf (Taste W, 1/60 s je Schritt über die Bühne — die Spur schreibt mit), je Regel: `alt` die Pose allein (die Kapsel trägt den
// Fuß), `neu` der stehende Fuß als Ort der Welt (`playFussAmBoden`). Das Maß je Regel: die Schritte am Hang (aufgesetzt über 0,3 m),
// ihr Gleiten (cm, koerper `stuetzGleiten`) p50/p95/max und wie viele den Nerv `fussGleitet` (> 1 cm) reißen; danach steht der Leib der
// letzten Regel am Hang. Aufruf: `studio koerperstudio reihe --nach "return reiheDesHangs()"`
// AUF · AB · QUER (platz4, B3c der Schlange — Sprosse erleben.spieler.praesenz#1: „Fuß p95 ≤ 3 cm“): `o.richtungen` (Vorgabe alle drei)
// geht derselbe Leib den Hang hinauf (vom Fuß des Hangs), hinab (vom Kopf, im Stand losgehend) und quer (an der Mitte, Gier π/2). Je
// Richtung das Gleiten je Stand (p95, Clavet GDC 2016: ≤ 1 cm je Schritt) und die Sohle im Stand gegen den Boden unter ihr (p95 |d|,
// koerper `fussAmBoden`: ≤ 3 cm), und DER STREIFEN des letzten Schritt-Zyklus: das Stroboskop der Gelenke je 8 Bilder (133 ms, Muybridge
// 1887 Platte 74 „ascending an incline“: 12 Lagen je Zyklus, Marey 1882) in der Farbe der Richtung, jeder Stand am Hang eine Marke am
// Boden (grün ≤ 1 cm Gleiten, rot darüber). Die Sichten: `window.__reiheSichten` (seite · schraeg · nah am Fuß).
// die Regel, die das Bild zeigt (die andere misst davor): `alt` → `neu` ist der Zug Vorher → Nachher der Reihe
var HANG_ZEIGT = 'neu';
var HANG_RICHTUNG = {
  auf: { farbe: 0x40d8ff, start: function () { return [HANG.x - 2, 0, HANG.z0 - 1.5, 0]; }, fertig: function (p) { return p[2] > HANG.z1 - 0.8; }, amHang: function (x, y, z) { return y > 0.3 && z < HANG.z1 - 0.3; } },
  ab: { farbe: 0xffa040, start: function () { return [HANG.x + 2, NaN, HANG.z1 - 0.8, Math.PI]; }, fertig: function (p) { return p[2] < HANG.z0 - 1; }, amHang: function (x, y, z) { return y > 0.3 && z < HANG.z1 - 0.3; } },
  quer: { farbe: 0xff60d0, start: function () { return [HANG.x - HANG.h[0] + 0.6, NaN, 7.5, Math.PI / 2]; }, fertig: function (p) { return p[0] > HANG.x + HANG.h[0] - 0.8; }, amHang: function (x, y, z) { return y > 0.3 && Math.abs(x - HANG.x) < HANG.h[0] - 0.3; } },
};
async function reiheDesHangs(o) {
  o = o || {};
  // ohne Warten auf das erste Werk (wie `reiheDesVersatzes`): sein Bau hielt den Haupt-Faden 1,8 s unter der Wache des --nach; die Reihe
  // braucht nur Park, Rig und Gang. Je 30 ms eine neue Aufgabe (setTimeout): erst sie lässt den Ping der Tür zwischen zwei Schritte
  // (gemessen Zug 17 → 18: --nach 86,4 → 14,1 s, Abbruch der Wache 1 → 0)
  var regeln = o.regel ? [o.regel] : o.alt ? [HANG_ZEIGT === 'alt' ? 'neu' : 'alt', HANG_ZEIGT] : [HANG_ZEIGT], nMax = o.bilder || 720, je = {};
  var richtungen = o.richtungen || ['auf', 'ab', 'quer'];
  var _ab = performance.now();
  var scheibe = function () { if (performance.now() - _ab < 30) return Promise.resolve(); return new Promise(function (ok) { setTimeout(function () { _ab = performance.now(); ok(); }, 0); }); };
  await scheibe();
  if (!play.on) enterPlay();
  await scheibe();
  parkGroup.visible = true; // (ein heißer Tausch eines Kerns lässt die Seite im Spiel stehen — der Park gehört zur Reihe, gleich wie sie kam)
  // die kalte Seite gießt den Leib nach: erst mit Rig und Gang zählt ein Schritt (höchstens 20 s)
  for (var w = 0; w < 2000 && !(play.rig && play.gait); w++) await new Promise(function (ok) { setTimeout(ok, 10); });
  var q = function (a, f) { if (!a.length) return NaN; var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.min(b.length - 1, Math.floor(f * b.length))]; };
  // der Streifen: die Teile der Reihe in Metern (die Gruppe trägt das Maß der Bühne zurück)
  var _reihe = window.__reiheTeile || [];
  reiheFort(_reihe);
  _reihe = window.__reiheTeile = [];
  var gr = new THREE.Group(); gr.scale.setScalar(1 / M_E); labor.add(gr); _reihe.push(gr);
  var hangTeil = parkTeile.find(function (b) { return b.werk === 'hang'; });
  var KANTEN = [['hips', 'head'], ['schulterL', 'schulterR'], ['schulterL', 'ellbogenL'], ['ellbogenL', 'handL'], ['schulterR', 'ellbogenR'], ['ellbogenR', 'handR'], ['hufteL', 'hufteR'], ['hufteL', 'knieL'], ['knieL', 'knoechelL'], ['hufteR', 'knieR'], ['knieR', 'knoechelR']];
  var _v = new THREE.Vector3();
  var lage = function () { var r = play.rig, L = {}; SPUR_RIG.forEach(function (z) { var b = z.length === 2 ? r[z[1]] : r[z[1]] && r[z[1]][z[2]]; if (b) { b.getWorldPosition(_v); L[z[0]] = [_v.x, _v.y, _v.z]; } }); if (L.hufteL && L.hufteR) L.hips = [0, 1, 2].map(function (k) { return (L.hufteL[k] + L.hufteR[k]) / 2; }); return L; };
  var schild = function (txt, rot, x, y, z) {
    var cv = document.createElement('canvas'); cv.width = 768; cv.height = 136; var c2 = cv.getContext('2d');
    c2.fillStyle = 'rgba(0,0,0,0.65)'; c2.fillRect(0, 0, 768, 136); c2.fillStyle = rot ? '#ff7060' : '#9fe870'; c2.font = 'bold 30px sans-serif';
    String(txt).split('\n').forEach(function (l, i) { c2.fillText(l, 12, 38 + i * 42); });
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false })); sp.scale.set(3.4, 3.4 * 136 / 768, 1); sp.position.set(x, y, z); gr.add(sp); };
  for (var ri = 0; ri < regeln.length; ri++) for (var di = 0; di < richtungen.length; di++) {
    var regel = regeln[ri], ri_ = richtungen[di], R = HANG_RICHTUNG[ri_], S0 = R.start(), zeigt = regel === HANG_ZEIGT;
    play.fussRegel = regel; play.fussDeckel = o.deckel != null ? o.deckel : null;
    resetRun();
    await scheibe();
    var y0 = isFinite(S0[1]) ? S0[1] : _boxOben(hangTeil, S0[0], S0[2], 0);
    play.p = [S0[0], y0, S0[2]]; play.yaw = play.faceYaw = S0[3]; play.fussZahl = null;
    // ein neuer Lauf ist ein Setzen des Leibs: die Stände beginnen am neuen Ort (koerper `stuetzGleiten`, praesenz5)
    gleiten.L = {}; gleiten.R = {}; gleiten.schritte = []; gleiten.sohle = []; FUSS.L.on = FUSS.R.on = false;
    vorf = { tasten: 'W', szene: null };
    var ring = [], bilder = 0, dtR = o.dt > 0 ? o.dt : 1 / 60;
    // DIE TASTEN DER TÜR (platz8, B3d — wie `fahrt gang` der Welt, scripts/lib/tuer-wege GANG): `o.tippen` Tasten, abwechselnd W und S,
    // je aus der Ruhe (Gewicht des Gangs unter 0,01 drei Bilder lang, höchstens 120) gedrückt, bis der Leib 1 cm ging (höchstens 60
    // Bilder), dann los; der Leib steht dafür in der Mitte des Hangs. `o.dt` die Zeit je Bild (s; die Welt zeichnet am Hang 56–189 ms)
    var tip = o.tippen > 0 ? { n: 0, an: false, ruhig: 0, k: 0, p0: null } : null;
    if (tip) { play.p = [S0[0] + (ri_ === 'quer' ? HANG.h[0] - 0.6 : 0), NaN, (HANG.z0 + HANG.z1) / 2, S0[3]]; play.p[1] = _boxOben(hangTeil, play.p[0], play.p[2], 0); play.p.length = 3; vorf = { tasten: '', szene: null }; }
    // je Schritt die Scheibe der Tür (`__scheibe`: gibt ab, wenn der Faden 40 ms hielt) — der Haupt-Faden der Seite bleibt frei
    for (var i = 0; i < nMax && (tip ? tip.n < o.tippen : !R.fertig(play.p)); i++) {
      await scheibe();
      if (tip) {
        var gw = play.gait ? play.gait.w : 0;
        if (tip.an) { tip.k++; if (Math.hypot(play.p[0] - tip.p0[0], play.p[2] - tip.p0[2]) > 0.01 || tip.k > 60) { tip.an = false; tip.n++; tip.ruhig = 0; tip.k = 0; vorf.tasten = ''; } }
        else { tip.ruhig = gw < 0.01 ? tip.ruhig + 1 : 0; tip.k++; if (tip.ruhig >= 3 || tip.k > 120) { tip.an = true; tip.k = 0; tip.p0 = play.p.slice(); vorf.tasten = tip.n % 2 ? 'S' : 'W'; } }
      } else vorf = vorf || { tasten: 'W', szene: null };
      STUDIO.schritt(dtR); bilder++;
      if (zeigt && i % 8 === 0 && play.rig) { ring.push(lage()); if (ring.length > 9) ring.shift(); }
    }
    vorf = null; play.steht = true; // der Leib hält im Schritt: das Bild zeigt ihn im Gang am Hang
    var am = gleiten.schritte.filter(function (x) { return R.amHang(x.x, x.y, x.z); });
    var cm = am.map(function (x) { return 100 * x.m; });
    var so = gleiten.sohle.filter(function (s) { return R.amHang(s[1], s[2], s[3]); }).map(function (s) { return 100 * Math.abs(s[0]); });
    var schlimm = am.reduce(function (a, x) { return !a || x.m > a.m ? x : a; }, null), nr = schlimm ? am.indexOf(schlimm) : -1;
    je[regel + '_' + ri_] = { schlimmNr: nr, schlimmW0: schlimm ? +schlimm.w0.toFixed(2) : null, schlimmLos: schlimm ? schlimm.los : null, schlimmDv: schlimm ? schlimm.dv.map(function (v, k) { return k < 3 ? Math.round(100 * v) : +v.toFixed(2); }).join(',') + ',' + schlimm.wMin.toFixed(2) : null, schlimmZ: schlimm ? +schlimm.z.toFixed(2) : null, schritte: am.length, gleitenP95cm: +q(cm, 0.95).toFixed(2), gleitenMaxCm: +Math.max.apply(null, cm.concat([0])).toFixed(2), nerv: am.filter(function (x) { return x.nerv; }).length, sohleP95cm: +q(so, 0.95).toFixed(2), sohleMaxCm: +Math.max.apply(null, so.concat([0])).toFixed(2), sohleBilder: so.length, sohleNerv: so.filter(function (c) { return c > 100 * KC.LEIB_AM_BODEN.fussM; }).length, bilder: bilder, lockReicht: play.fussZahl ? +(play.fussZahl.reicht / Math.max(1, play.fussZahl.stand)).toFixed(3) : null };
    if (!zeigt) continue;
    await scheibe();
    // DER STREIFEN: die Gelenke je Lage als Linien in der Farbe der Richtung, heller je später
    // (je Glied ein Stab von 2 cm — eine Linie zeichnet die Bühne nur ein Pixel breit)
    var c0 = new THREE.Color(R.farbe), stab = new THREE.CylinderGeometry(0.02, 0.02, 1, 5), _a = new THREE.Vector3(), _b = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    ring.forEach(function (L, k) { var mat = new THREE.MeshBasicMaterial({ color: c0.clone().lerp(new THREE.Color(0xffffff), 0.55 * (1 - k / Math.max(1, ring.length - 1))) });
      KANTEN.forEach(function (e) { var a = L[e[0]], b = L[e[1]]; if (!a || !b) return; _a.fromArray(a); _b.fromArray(b); var d = _b.clone().sub(_a), len = d.length(); if (!(len > 1e-4)) return;
        var m = new THREE.Mesh(stab, mat); m.scale.set(1, len, 1); m.position.copy(_a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); gr.add(m); }); });
    // die Stände am Hang: eine Marke am Boden unter dem Knöchel (grün ≤ 1 cm Gleiten, rot darüber)
    am.forEach(function (x) { var mk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), new THREE.MeshBasicMaterial({ color: x.nerv ? 0xff3020 : 0x60e040 })); var b = _bodenUnter(x.x, x.z); mk.position.set(x.x, (isFinite(b) ? b : x.y) + 0.01, x.z); gr.add(mk); });
    var J = je[regel + '_' + ri_], rot = !(J.gleitenP95cm <= 1) || !(J.sohleP95cm <= 3);
    var oben = ring.length ? ring[ring.length - 1].head : play.p;
    schild(ri_ + ' · ' + J.schritte + ' Stände\nGleiten p95 ' + J.gleitenP95cm + ' cm (≤ 1) · Sohle p95 ' + J.sohleP95cm + ' cm (≤ 3)', rot, oben[0], oben[1] + 0.9, oben[2]);
  }
  window.__reiheSichten = 'seite=' + [HANG.x + 16, 8, 6].join(',') + '>' + [HANG.x, 2.2, 6].join(',') + ';schraeg=' + [HANG.x + 9, 9, -4].join(',') + '>' + [HANG.x, 2, 6].join(',') + ';nah=' + [play.p[0] + 2.2, play.p[1] + 0.5, play.p[2] - 1.2].join(',') + '>' + [play.p[0], play.p[1] + 0.2, play.p[2]].join(',');
  await scheibe();
  var mass = { selbsttest: KC.fussGleitenSelbsttest().length };
  await scheibe();
  mass.selbsttest += KC.leibAmBodenSelbsttest().length;
  Object.keys(je).forEach(function (r) { Object.keys(je[r]).forEach(function (k) { if (je[r][k] != null) mass[r + '_' + k] = je[r][k]; }); });
  return (window.__reiheMass = mass);
}
window.reiheDesHangs = reiheDesHangs;
// DIE REIHE DES SITZENS (bewohner10, „das Sitzen folgt aus dem Möbel“, koerper `leibSitzLage`): derselbe Leib an Sitzflächen
// verschiedener Höhe — Stufe, Schemel, die Bank der Tafel, Hocker —, je Zeile ein Leib (Mann, Frau, Kind), die letzte Zeile das
// Hinsetzen des Manns an der Bank (zur Uhr 0 · ⅓ · ⅔ · 1 von SITZ.hinS). Jeder Leib im Rig der Welt (`leibRig`) in der Pose der
// Welt (`leibRigPose`, MOTION mahl), seine Sohle in der Ebene der Fläche und die Höhe seines Sitzes an seiner gegossenen Haut
// (`leibSitz`) — wie der Wirt (`_bewohnerSitzen`, `_bewohnerSitzRig`). Das Maß IM Bild und in `window.__reiheMass`: je Figur der
// Spalt Gesäß ↔ Fläche (cm; + Luft, − in der Fläche) und Fuß ↔ Boden (cm), an der Haut gehäutet wie im Shader (`getVertexPosition`).
// Ein Sitz gilt, wenn das Gesäß höchstens 1 cm in der Fläche liegt und höchstens 3 cm über ihr, der Fuß nie im Boden.
// Aufruf: `studio koerperstudio reihe --nach "return reiheDesSitzens()" --mass "return window.__reiheMass" --sichten "<window.__reiheSichten>"`
async function reiheDesSitzens(o) {
  o = o || {};
  await STUDIO.steht; // die Menschen gießt der Ofen des Wirts der Bühne: er steht mit ihrem ersten Werk
  var M = KC.leibMassstab(), V = new THREE.Vector3(), TF = KC.TAGES_GESETZ.tafel, HS = KC.SITZ ? KC.SITZ.hinS : 1.8;
  var sitze = o.sitze || [{ n: 'Stufe', h: 0.19, t: 0.3 }, { n: 'Schemel', h: 0.3, t: 0.3 }, { n: 'Bank', h: TF.bankH, t: TF.bankT }, { n: 'Hocker', h: 0.65, t: 0.3 }];
  var leiber = o.leiber || [{ n: 'Mann', d: { gender: 0.95, age: 0.35, height: 1.06, mass: 0.4 }, s: 1 }, { n: 'Frau', d: { gender: 0.08, age: 0.35, height: 0.95, mass: 0.35 }, s: 1 }, { n: 'Kind', d: { gender: 0.5, age: 0.05, height: 0.9, mass: 0.3 }, s: 0.72 }];
  var _reihe = window.__reiheTeile || [];
  reiheFort(_reihe);
  _reihe = window.__reiheTeile = [];
  if (STUDIO.wurzel) STUDIO.wurzel.visible = false;
  await new Promise(function (ok) { setTimeout(ok, 0); });
  var figuren = [];
  leiber.forEach(function (L, z) { sitze.forEach(function (S, c) { figuren.push({ L: L, S: S, zeile: z, spalte: c, u: 1 }); }); });
  [0, 1 / 3, 2 / 3, 1].forEach(function (u, c) { figuren.push({ L: leiber[0], S: sitze[2], zeile: leiber.length, spalte: c, u: u }); });
  var dx = 1.2 / M, zeileX = 40, holz = new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.8 }), boden = new THREE.MeshStandardMaterial({ color: 0x55575a, roughness: 0.95 });
  var schild = function (txt, farbe, w, x, y, z) {
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; var c2 = cv.getContext('2d');
    c2.fillStyle = 'rgba(0,0,0,0.65)'; c2.fillRect(0, 0, 512, 96); c2.fillStyle = farbe; c2.font = 'bold 30px sans-serif';
    String(txt).split('\n').forEach(function (l, i) { c2.fillText(l, 12, 38 + i * 40); });
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false })); sp.scale.set(w, w * 96 / 512, 1); sp.position.set(x, y, z); labor.add(sp); _reihe.push(sp); };
  var mass = [];
  for (var i = 0; i < figuren.length; i++) {
    await new Promise(function (ok) { setTimeout(ok, 0); });
    var F = figuren[i], L = F.L, S = F.S, d = Object.assign({}, KC.START_PARAMS, L.d);
    var s0 = await laborMensch(d), t = s0.teile, root = s0.root, r = KC.leibRig(t);
    await new Promise(function (ok) { setTimeout(ok, 0); });
    root.scale.setScalar(L.s);
    var haut = s0.liste.filter(function (n) { return n.isSkinnedMesh; });
    var jede = function (f) { root.updateMatrixWorld(true); haut.forEach(function (n) { n.skeleton.update(); var c = n.geometry.attributes.position.count; for (var k = 0; k < c; k++) { n.getVertexPosition(k, V); V.applyMatrix4(n.matrixWorld); if (root.parent === labor) labor.worldToLocal(V); f(V); } }); };
    // die Sohle im Stand der Bindung (ohne Kontrapost: das Becken des Standbeins kippt die Sohle um 1,7 cm)
    KC.leibRigNeutral(r); KC.leibRigEingeschwungen(r);
    var sohle = Infinity; jede(function (p) { if (p.y < sohle) sohle = p.y; });
    await new Promise(function (ok) { setTimeout(ok, 0); });
    // der Sitz am Rig wie der Wirt (`_bewohnerSitzRig`): die Haut, der Boden unter der Fläche, die Meter je Einheit, die Uhr
    r.sitzKipp = KC.leibSitz(s0.nah, s0.sk, t); r.sitzBodenM = S.h; r.sitzMeter = M * L.s; r.sitzAb = F.u >= 1 ? -Infinity : 10 - F.u * HS;
    await new Promise(function (ok) { setTimeout(ok, 0); });
    KC.leibRigNeutral(r); KC.leibRigEingeschwungen(r); KC.leibRigPose(r, 10, 0, false, null, KC.MOTION.mahl, KC.MOTION.idle, null, null, null);
    await new Promise(function (ok) { setTimeout(ok, 0); });
    var x0 = F.zeile * zeileX + F.spalte * dx, hU = S.h / M;
    root.rotation.y = Math.PI / 2; root.position.set(x0, hU - sohle, 0); labor.add(root); _reihe.push(root);
    // die Fläche (Tiefe t längs der Blickrichtung, 0,45 m breit, 4 cm Brett auf zwei Wangen) und der Boden
    var brett = new THREE.Mesh(new THREE.BoxGeometry(S.t / M, 0.04 / M, 0.45 / M), holz); brett.position.set(x0, hU - 0.02 / M, 0); labor.add(brett); _reihe.push(brett);
    var wange = new THREE.Mesh(new THREE.BoxGeometry(S.t / M, hU - 0.04 / M, 0.04 / M), holz); wange.position.set(x0, (hU - 0.04 / M) / 2, -0.2 / M); labor.add(wange); _reihe.push(wange);
    var gr = new THREE.Mesh(new THREE.BoxGeometry(dx, 0.02, 2.4), boden); gr.position.set(x0, -0.01, 0); gr.receiveShadow = true; labor.add(gr); _reihe.push(gr);
    var spalt = Infinity, fuss = Infinity;
    await new Promise(function (ok) { setTimeout(ok, 0); });
    jede(function (p) { if (p.y < fuss) fuss = p.y; if (Math.abs(p.x - x0) <= S.t / M / 2 && Math.abs(p.z) <= 0.225 / M && p.y > hU - 0.25 / M && p.y - hU < spalt) spalt = p.y - hU; });
    var m = { leib: L.n, sitz: S.n, hCm: Math.round(S.h * 100), u: +F.u.toFixed(2), spaltCm: +(spalt * M * 100).toFixed(1), fussCm: +(fuss * M * 100).toFixed(1) };
    m.gut = F.u < 1 || (m.spaltCm >= -1 && m.spaltCm <= 3 && m.fussCm >= -1);
    mass.push(m);
    schild(F.u < 1 ? 'Hinsetzen ' + Math.round(F.u * HS * 10) / 10 + ' von ' + HS + ' s\nFuß ' + m.fussCm + ' cm' : L.n + ' · ' + S.n + ' ' + m.hCm + ' cm\nSpalt ' + m.spaltCm + ' · Fuß ' + m.fussCm + ' cm', m.gut ? '#9fe870' : '#ff7060', 3.6, x0, 7.2, 0);
  }
  var sitzend = mass.filter(function (m) { return m.u >= 1; }), falsch = sitzend.filter(function (m) { return !m.gut; }).length;
  var sichten = []; // die Sichten in Metern (die Kamera der Bühne)
  for (var z = 0; z <= leiber.length; z++) { var xc = z * zeileX + 1.5 * dx; sichten.push(String.fromCharCode(97 + z) + '=' + (xc * M).toFixed(2) + ',' + (3.2 * M).toFixed(2) + ',' + (19 * M).toFixed(2) + '>' + (xc * M).toFixed(2) + ',' + (3.2 * M).toFixed(2) + ',0'); schild('Sitze falsch: ' + falsch + ' von ' + sitzend.length + '\nSpalt > 3 · in der Fläche > 1 · Fuß im Boden', falsch ? '#ff7060' : '#9fe870', 6, xc, -1.2, 0); }
  window.__reiheSichten = sichten.join(';');
  return (window.__reiheMass = { falsch: falsch, sitzend: sitzend.length, hinS: HS, figuren: mass, sichten: window.__reiheSichten });
}
