// DIE GATTUNG DER WELT (der Saat-Eingang): die Gestalt-Dials einer Gattung sind die der Population DIESER Welt — das Gesetz des
// Kerns (`gattungDerWelt`, cv 0,05 um das Buch) an der Saat, die die Welt am Tor reicht (enter `welt`, stamm `_portalSendEnter`);
// ohne Tor das Buch. Die Schwere der Welt (g/g_Erde) reist als Dial `schwere` nur, wo sie von der Erde abweicht — wie der Guss
// der Welt (stamm `_ofenKreaturDials`). Leser: die Vorlage-Knöpfe, das Zurücksetzen, der Guss, das Werk der Brücke.
// Das JAHR der Welt (`jahr`, die Phase ihrer Jahres-Uhr, stamm `state.seasonPhase`) reist mit: das Geweih steht im Jahr der Welt
// (tetrapoda `geweihImJahr`); ohne Tor kein Jahr — das Buch (das blanke Geweih der Brunft).
var welt={saat:null,schwere:1,jahr:null};
function gattungHier(id){return __tetrapodaCore.gattungDerWelt(id,welt.saat);}
// die Dials des Gusses: die Regler über den übrigen Dials der Population (Geweih, Alter — kein Regler, das Buch der Gattung)
// DAS ALTER DES TIERS (tetrapoda JUNG_GESTALT, lebenszyklus#2): unter `bis` Jahren trägt der Leib die Gestalt seines Alters (Lauf und Kopf
// relativ zum Rumpf, das Geweih der Jahre) — dasselbe Gesetz wie der Guss der Welt (`_jungGuss`); ab `bis` das Alttier des Buchs.
var ALTER_BIS=Math.max.apply(null,Object.keys(__tetrapodaCore.JUNG_GESTALT).map(function(k){return __tetrapodaCore.JUNG_GESTALT[k].bis;}));
var alterWerte={alter:ALTER_BIS},alterRegler=null;
function dialsJetzt(){var d=Object.assign({},gattungHier(gattungAktiv),{size:T.size,neck:T.neck,leg:T.leg,diet:T.diet,build:T.build});if(welt.schwere!==1)d.schwere=welt.schwere;if(alterWerte.alter<ALTER_BIS)d.alter=alterWerte.alter;return d;}
// DIE WELT KOMMT AN (das enter des Tors; der Studio-Griff spricht denselben Weg): jeder Regler, der auf der Population der alten Welt
// steht, folgt der der neuen; ein bewegter Regler ist das Wort des Spielers und bleibt — dieselbe Lesart wie das Werk der Brücke.
// Fail-closed: eine Saat, die kein Wort und keine Zahl ist, oder eine Schwere ≤ 0 wirft beim Namen.
function weltSetzen(w){
  w=w||{};var saat=w.saat===undefined||w.saat===null?null:w.saat,schwere=w.schwere===undefined?1:w.schwere,jahr=typeof w.jahr==="number"&&isFinite(w.jahr)?w.jahr:null;
  if(saat!==null&&typeof saat!=='string'&&!(typeof saat==='number'&&isFinite(saat)))throw new Error('Tetrapoda: die Saat der Welt ist kein Wort und keine Zahl ('+typeof saat+')');
  if(typeof schwere!=='number'||!isFinite(schwere)||schwere<=0)throw new Error('Tetrapoda: die Schwere der Welt ist keine Zahl über 0 ('+schwere+')');
  var alt=gattungHier(gattungAktiv),folgt={},k;
  welt={saat:saat,schwere:schwere,jahr:jahr};
  var neu=gattungHier(gattungAktiv);for(k in neu)if(T[k]===alt[k])folgt[k]=neu[k];
  regler.setzen(folgt,true);
  weltZeile();buildAnimal();
}
// DIE ZEILE DER WELT: welche Population die Bühne zeigt — die Saat, die Schwere, die Gattung gegen ihr Buch
function weltZeile(){
  var el=document.getElementById('weltZeile');if(!el)return;
  if(welt.saat===null&&welt.schwere===1){el.textContent='';el.hidden=true;return;}
  var p=gattungHier(gattungAktiv),b=__tetrapodaCore.GATTUNGEN[gattungAktiv],de=function(v,n){return (+v).toFixed(n).replace('.',',');};
  el.hidden=false;
  el.textContent=(welt.saat===null?'Das Buch':'Population der Welt „'+welt.saat+'“')+(welt.schwere!==1?' · Schwere '+de(welt.schwere,2)+' g':'')+
    ' — Größe '+de(p.size,3)+' (Buch '+de(b.size,2)+') · Hals '+de(p.neck,3)+' ('+de(b.neck,3)+') · Lauf '+de(p.leg,3)+' ('+de(b.leg,2)+') · Bau '+de(p.build,3)+' ('+de(b.build,2)+')';
}
var emoMode='idle';
// DIE BÜHNE DER WELT (huelle6 8.12., Schöpfer 7.12.: „heben wir alle aufs selbe niveau“): das Labor zeichnet auf der EINEN Bühne
// der Hülle (`AnazhHuelle.studio({ werk })`, wie das Körperstudio) — three r184 WebGPU, Licht, Himmel, Uhr, Belichtung und Saat der
// Welt, ihr Grund, ihre Kamera und Kugel. Band: Unity HDRP 17 (2024), ein globales Volume, die Sonne 100 000 lx — eine Szene
// überschreibt nur, was sie nennt. Gefallen: three r128 der terrain-Familie samt zehn Beipack-Skripten, die sechs eigenen
// Lampen (Himmelslicht, Schlüssel, Rand, Füller, Gold), die Umgebung aus dem Verlauf, Bloom, FXAA, der Kino-Pass, die
// Belichtung 0,5, der eigene Boden und Kontakt-Schatten.
var STUDIO=null,scene,camera,renderer,controls;
var wolf;
var P={};
var _fp=new THREE.Vector3(),_fq=new THREE.Vector3();
// DIE WELT-GRÖSSE (tetrapoda MASSSTAB): das Labor steht in Metern wie die Welt — der Leib unter seiner Hülle × meterJeEinheit
var MJ=__tetrapodaCore.MASSSTAB.meterJeEinheit;
// DER LEIB DER WELT (w11-leib — Labor = Welt): die Pose ist tetrapoda `tierPose`, DIESELBE Funktion, die jedes Tier der Welt
// geht (stamm `_animateTierBaum` ruft sie): der Gang aus dem Tempo (gangWahl → gangSchritt: Takt, Fußweg, Folge nach der
// Froude-Zahl), die Pfoten weltfest auf dem Boden (Pfoten-IK, Tritt, Landung), die Senke des Rumpfs, Wiegen und Federn im
// Takt des Leibs, Kopf, Ohren und Schwanz aus dem MOTION-Profil, die Aktion der Stimmung (VERHALTEN, `verhaltenWahl`).
// Der Leib GEHT: das Tempo v̂ (der Regler, v = v̂·√(g·L) an der Hüft-Höhe L in Metern) trägt ihn längs +z, die Kamera
// folgt ihm. Gefallen: die PD-Federn je Gelenk, die Rumpf-Feder aus der Zahl stehender Füße (`updateBodyPhysics`), das
// Senken auf die tiefste Pfote, die eigenen Aktionen aus Math.random (`getBeh`) — ein ANDERES Tier als die Welt.
var leib=null,tierBaum=null,laborUhr=0,aktionTakt=0,matrixTafel=null;
var wirt={M3:THREE,nowS:function(){return laborUhr;},jahr:function(){return welt.jahr;},boden:function(){return 0;},kipp:function(){return {laengs:0,quer:0};},
  zeile:function(){return null;},bruch:function(n){throw new Error('Labor: Kern-Pflicht '+n+' (fail-closed)');},tmp:{}};
// was die Fenster vom Gang lesen (die Linse gate:tier-gang, die Matrix-Tafel): die Phasen der vier Beine (die Phasen DES
// Leibs, tb._gang.ph), der Fußweg und der Tastgrad des Takts
var cpgPhase=[0,0,0,0],gangS=0,gangTast=0.5,gangArtIst='stand';
var gangWerte={tempo:0},gangRegler=null;
// DIE VERWESUNG (D4/Leib, einbauer2 13.12.): der Regler ADD (Grad-Tage, Megyesi 2005; Stufen nach Payne 1965 35/110/300/650/1300) und
// die Gattung zeigen den GEFALLENEN Leib aus dem Gesetzbuch des Zerfalls (tetrapoda-core ZERFALL — der Entwurf artifacts/entwurf/zerfall
// zahlengleich: Leib, Fell, Verwesung, Eier, Maden, Fliegen, Waldboden) auf seiner Bühne (kadaver.js). Gefallen: der Stempel des
// Kadavers auf dem stehenden gebackenen Leib im Studio (kadaverAnlegen trägt nur noch die Welt, bis der Faden dort den Leib des
// Zerfalls legt). Ohne Griff (Regler, ?add=) zeigt das Studio den lebenden Leib.
var kadaverWerte={add:+(new URLSearchParams(location.search).get("add")||NaN),gattung:new URLSearchParams(location.search).get("kadaver")||"wildschwein"};
function kadaverLegen(){if(!(kadaverWerte.add>=0)||!window.kadaverBuehne)return null;var e=document.getElementById("kadaverWert");
  return window.kadaverBuehne({add:kadaverWerte.add,gattung:kadaverWerte.gattung}).then(function(r){if(e)e.textContent=r.ADD.toFixed(0)+" ADD · "+r.gattung+" · "+r.stufe+" · Eier "+r.eier+" · Maden "+r.maden+" · Fliegen "+r.fliegen;return r;});}
window.kadaverADD=function(v,gattung){kadaverWerte.add=Math.max(0,+v||0);if(gattung)kadaverWerte.gattung=gattung;
  var s=document.getElementById("kadaverRegler");if(s)s.value=kadaverWerte.add;return kadaverLegen();};
function kadaverReglerBauen(){var o=document.getElementById("alter");if(!o||document.getElementById("kadaverRegler"))return;var d=document.createElement("div"),K=__tetrapodaCore.GATTUNGEN;
  var opt=Object.keys(K).filter(function(k){return !K[k].zug;}).map(function(k){return '<option'+(k===kadaverWerte.gattung?' selected':'')+'>'+k+'</option>';}).join('');
  d.innerHTML='<label title="Grad-Tage nach dem Tod: Summe max(0, T)·h/24 (Megyesi 2005)">Verwesung <select id="kadaverGattung">'+opt+'</select> <span id="kadaverWert"></span><br><input id="kadaverRegler" type="range" min="0" max="1300" step="5" style="width:100%"></label>';
  o.parentNode.insertBefore(d,o.nextSibling);var s=document.getElementById("kadaverRegler"),g=document.getElementById("kadaverGattung");s.value=kadaverWerte.add>=0?kadaverWerte.add:0;
  s.onchange=function(){window.kadaverADD(s.value);};g.onchange=function(){window.kadaverADD(s.value,g.value);};}
function gangTempo(vh){gangWerte.tempo=Math.max(0,+vh||0);if(gangRegler)gangRegler.setzen({tempo:gangWerte.tempo},true);}
// DIE RAMPE DES GANGS (tiere1 9.12., Alexander & Jayes 1983: Trab bei Fr 0,5, Galopp bei 2,5): der Leib läuft in s Sekunden der Labor-Uhr
// von v̂ von bis v̂ bis an (Fr = v̂²), dann von vorn — die Spur zeigt Gangart (fr), Fußfall (fVL … fHR) und Gleiten über die Zeit
var gangR={an:false,t:0,von:0.2,bis:2,s:24};
window.gangRampe=function(an){gangR.an=an!==false;gangR.t=0;fussfall.maxAlle=0;fussfall.zP=0;fussfall.zG=0;fussfall.frT=null;fussfall.frG=null;fussfall.art=null;if(gangR.an)gangTempo(gangR.von);};
// DIE STIMMUNG DES LABORS → die Stimmung des Verhaltens (VERHALTEN.stimmung): Flucht und Schau tragen keine Aktion (die Welt:
// die Flucht trägt keine)
var STIMMUNG={idle:'idle',joy:'joy',hunt:'jagd',alert:'alert'};
// EIN TAKT DES LEIBS (dt): die Kreatur-Uhr rückt, der Leib geht sein Tempo, alle 0,25 s wählt die Stimmung (wie der Takt der
// Welt), dann die Pose des Kerns; die Lage des Leibs steht danach in seiner Welt-Matrix (wie nach dem Bild der Welt)
function gangTakt(dt){
  if(!leib||!tierBaum)return null;var K=__tetrapodaCore,ud=leib.userData;
  laborUhr+=dt;
  if(gangR.an&&dt>0){gangR.t=(gangR.t+dt)%gangR.s;gangTempo(gangR.von+(gangR.bis-gangR.von)*gangR.t/gangR.s);}
  var v=gangWerte.tempo*Math.sqrt(K.GANG_GESETZ.g*tierBaum.beinL);
  if(v>0){leib.getWorldPosition(_fq);leib.position.z+=v*dt;leib.updateMatrixWorld(true);leib.getWorldPosition(_fp);folgen(_fp.x-_fq.x,_fp.z-_fq.z);}
  aktionTakt+=dt;
  if(aktionTakt>=0.25){aktionTakt=0;var mood=STIMMUNG[emoMode];
    if(mood)K.verhaltenWahl(K.VERHALTEN,mood,ud,0,laborUhr,false);else ud._verhaltenAktion=null;}
  K.tierPose(wirt,leib,tierBaum,laborUhr,0,v>0,K.MOTION[emoMode]||K.MOTION.idle,null);
  leib.updateMatrixWorld(true);
  var g=tierBaum._gang;
  cpgPhase=g.ph;gangS=g.S;gangTast=g.tast;
  if(g.art!==gangArtIst){gangArtIst=g.art;var a=document.getElementById('gangart');if(a)a.textContent=g.art;}
  return g;}
// DER BLICK FOLGT DEM LEIB (dx, dz in der Welt der Bühne): die Kamera und die Kugel gehen mit, die Sonne der Bühne zielt über den
// Leib (ihr Schatten-Rahmen, `B.sonneUeber`), der Grund steht unter ihm
function folgen(dx,dz){camera.position.x+=dx;camera.position.z+=dz;controls.target.x+=dx;controls.target.z+=dz;
  var B=STUDIO.buehne,g=B.grund&&B.grund();B.sonneUeber(_fp.x,_fp.y,_fp.z);if(g){g.position.x=_fp.x;g.position.z=_fp.z;}}
// die Fenster-Stimmung (die Hülle und die Linse rufen sie über die Knöpfe)
var emo={name:'idle',set:function(name){this.name=name;if(leib){leib.userData._verhaltenAktion=null;leib.userData._verhaltenMood=undefined;leib.userData._verhaltenNext=undefined;}}};
/* LABOR = WELT (K45 → huelle6 8.12.): die Gestalt des Labors IST der Leib der Welt — das Werk der Bühne (`werkDerSeite`, derselbe
   Kanal wie die Brücke) gießt der Ofen des Wirts (`_workshopOvenPreview` → `_buildCreatureGroup`: Vorlage aus DEMSELBEN Bäcker
   foundry-core BAKERS_BY_KIND.kreatur, ihr Klon, die Gelenk-Gestalt mit beiden Stufen, das Welt-Maß, `_tierBaum`) und der Stoff der
   Welt (stamm `fellSchale`, TSL) zeichnet ihn. Gefallen mit dem r128: der Labor-Guss an eigenem Gelenk-Baum (`stufeAnlegen`,
   `gelenkBaum`) und sein Stoff `laborStoff` — die Look-Gesetze FELL_LOOK · FELL_SCHALE und das Fleckenkleid als GLSL-Zwilling des
   Welt-Stoffs (`GLSL_RAUSCHEN`, `kleidGLSL`). */
var BZ=__tetrapodaCore.PORTAL_RENDER_CONFIG.lod.budget.kreatur,STUFEN=__tetrapodaCore.PORTAL_RENDER_CONFIG.lod.kindStages.kreatur;
var stufeWahl='auto',gestalt=null;
// DAS MASS (tetrapoda `gestaltMass`, gtx-reh-gestalt): die Haut der feinen Stufe in ihrer Bind-Lage (dieselbe, die die Welt zeichnet;
// die Lesart von stamm `_beinQuerLeib`), die Gelenke aus den inversen Bind-Matrizen, der Kopf aus den starren Kopf-Häuten — neben dem
// Band der Art (GESTALT_BAND, die Referenz mit Zahl), live in der Tafel „Maß“; `window.gestaltMassJetzt()` reicht es dem Studio-Griff.
var massJetzt=null;
// DER GUSS, DEN DAS MASS LIEST: der Leib der Welt fasst seine Teile je Klasse zusammen (`_ofenAssembleAsset` — Nase, Auge und das
// Kopf-Fell verlieren dort ihre Klasse und ihr Gelenk), das Maß liest darum die Lieferung DESSELBEN Bäckers vor der Fassung
// (foundry-core BAKERS_BY_KIND.kreatur, die Dials, unter denen der Ofen der Welt goss: `_ofenKreaturDials` mit der Prägung des
// Werks) an ihrem Gelenk-Baum in der Ruhe — gelesen, nie gezeichnet, danach entsorgt. minY: die Sohle der Welt-Vorlage.
function massGuss(ov,minY){
  var d=STUDIO.buehne.wirt._ofenKreaturDials(gattungAktiv,ov||null);if(!d)throw new Error('Labor: der Ofen der Welt kennt die Gattung '+gattungAktiv+' nicht (fail-closed)');
  var g=BAKERS_BY_KIND.kreatur(__tetrapodaCore,gattungAktiv,0,STUFEN[0],d.dials),sk=g.userData.__skelett;
  if(!sk||!Array.isArray(sk.joints)||!sk.joints.length)throw new Error('Labor: der Guss trägt kein Skelett (fail-closed)');
  var teile={},knochen=Array.isArray(sk.skinJoints)&&sk.skinJoints.length>0,root=new THREE.Group(),liste=[];
  sk.joints.forEach(function(j){var b=knochen?new THREE.Bone():new THREE.Group();b.name=j.name;teile[j.name]=b;});
  sk.joints.forEach(function(j){var b=teile[j.name];(j.parent&&teile[j.parent]?teile[j.parent]:j.name===sk.root?root:teile[sk.root]||root).add(b);b.position.fromArray(j.pos);b.quaternion.fromArray(j.quat);b.scale.fromArray(j.scale);});
  g.children.slice().forEach(function(m0){var geo=m0.geometry,n=geo.attributes.skinIndex?new THREE.SkinnedMesh(geo,m0.material):new THREE.Mesh(geo,m0.material),j=teile[m0.userData.__assetJoint];
    if(!j)throw new Error('Labor: das Gelenk '+m0.userData.__assetJoint+' fehlt dem Baum (fail-closed)');n.userData.__klasse=m0.material.userData.__klasse;j.add(n);liste.push(n);});
  root.updateMatrixWorld(true);
  var bs=(sk.skinJoints||[]).map(function(nm){return teile[nm];});liste.forEach(function(n){if(n.isSkinnedMesh)n.bind(new THREE.Skeleton(bs),n.matrixWorld.clone());});
  massLesen(liste,teile,minY);
  liste.forEach(function(n){n.geometry.dispose();if(n.material.dispose)n.material.dispose();});}
// DER KEIL DES KOPFS (die Haut-Ecken des Kopfs, Welt-Lage, die Nase vorn in z): Scheiben quer zur Länge L (± 0,02 L) — `keil` die
// Höhe 0,1 L hinter der Nasenspitze ÷ die Höhe am Auge, `wange` der größte Überstand der halben Breite über die Sehne Auge → Nase
// ÷ die Breite am Auge, `unterlinie` der größte Durchhang der Unterlinie unter ihre Sehne ÷ die Höhe am Auge (der Keil: beide 0).
function kopfKeil(Z,kv,zA,zN,L){var xa=Infinity,xb=-Infinity,i;for(i=0;i<kv.length;i+=3){xa=Math.min(xa,kv[i]);xb=Math.max(xb,kv[i]);}
  var xc=(xa+xb)/2,sch=function(z){var y0=Infinity,y1=-Infinity,w=0;for(var j=0;j<kv.length;j+=3)if(Math.abs(kv[j+2]-z)<0.02*L){y0=Math.min(y0,kv[j+1]);y1=Math.max(y1,kv[j+1]);w=Math.max(w,Math.abs(kv[j]-xc));}return {h:y1-y0,lo:y0,w:w};};
  var a=sch(zA),e=zN-0.08*L,b=sch(e),N=16,wa=0,ua=0;
  for(i=1;i<N;i++){var t=i/N,s=sch(zA+(e-zA)*t);wa=Math.max(wa,s.w-(a.w+(b.w-a.w)*t));ua=Math.max(ua,(a.lo+(b.lo-a.lo)*t)-s.lo);}
  Z.keil=sch(zN-0.1*L).h/a.h;Z.wange=wa/(2*a.w);Z.unterlinie=ua/a.h;}
function massLesen(liste,teile,minY){
  var K=__tetrapodaCore,haut=null,schale=null,kz0=Infinity,kz1=-Infinity,nase=-Infinity,aug=[0,0],v=new THREE.Vector3(),kv=[];
  liste.forEach(function(n){var nm=n.parent&&n.parent.name,pa=n.geometry.attributes.position,k=n.userData.__klasse;
    if(n.isSkinnedMesh&&!n.geometry.attributes.aSchale&&(!haut||pa.count>haut.geometry.attributes.position.count))haut=n;
    if(n.geometry.attributes.aSchale&&(!schale||pa.count>schale.geometry.attributes.position.count))schale=n;
    if((nm==='headGroup'||nm==='jawGroup')&&k==='fell'||k==='nase'||k==='tierauge')for(var i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(n.matrixWorld);
      if(k==='fell'){kz0=Math.min(kz0,v.z);kz1=Math.max(kz1,v.z);kv.push(v.x,v.y,v.z);}else if(k==='nase')nase=Math.max(nase,v.z);else{aug[0]+=v.z;aug[1]++;}}});
  if(!haut)throw new Error('Labor: die Stufe trägt keine Haut (fail-closed)');
  // die Bind-Lage einer Haut (Haut und Fell-Schalen: dieselbe Ruhe, in der der Kern misst)
  var bind=function(h){var pa=h.geometry.attributes.position,e=(h.bindMatrix||h.matrixWorld).elements,R=new Float64Array(pa.count*3);
    for(var i=0;i<pa.count;i++){var x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i);for(var q=0;q<3;q++)R[3*i+q]=e[q]*x+e[4+q]*y+e[8+q]*z+e[12+q];}return R;};
  var Q=bind(haut);
  var sk=haut.skeleton,M=new THREE.Matrix4(),lage=function(nm){var b=teile[nm],j=b?sk.bones.indexOf(b):-1;if(j<0)return null;var m=M.copy(sk.boneInverses[j]).invert().elements;return [m[12],m[13],m[14]];};
  var m=K.gestaltMass(Q,haut.geometry.index?haut.geometry.index.array:null,lage,minY,kz1>kz0?[kz0,kz1]:null,schale?{P:bind(schale),I:schale.geometry.index?schale.geometry.index.array:null}:{P:[],I:null});
  if(m&&aug[1]&&nase>-Infinity)m.zahlen.schnauze=(nase-aug[0]/aug[1])/(kz1-kz0);
  if(m&&aug[1]&&nase>-Infinity)kopfKeil(m.zahlen,kv,aug[0]/aug[1],nase,kz1-kz0);
    // der Leib des Buchs (die Haut heißt Q — sie verschattete P, und jede Art las das Band des Wolfs)
  var TP=K.deriveTierParams(dialsJetzt());
  massJetzt=m?{art:K.artGestalt(TP).art,zahlen:m.zahlen,beine:m.beine,saum:m.saum,W:m.W,band:K.gestaltBand(TP),meterW:+(m.W*MJ*(TP.jungRumpf||1)).toFixed(3)}:null;
  massTafel();}
function massTafel(){var el=document.getElementById('mass');if(!el)return;el.textContent='';if(!massJetzt){el.textContent='Maß: keine Ablesung';return;}
  var Z=massJetzt.zahlen,B=massJetzt.band||{},de=function(x){return isFinite(x)?(+x).toFixed(3).replace('.',','):'–';};
  var kopfZ=document.createElement('div');kopfZ.textContent='MASS ('+massJetzt.art+', W '+de(massJetzt.meterW)+' m'+(B.quelle?' · '+B.quelle:' · kein Band der Art')+')';el.appendChild(kopfZ);
  Object.keys(Z).forEach(function(k){var b=B.zahlen&&B.zahlen[k],z=document.createElement('div'),aus=b&&!(Z[k]>=b[0]&&Z[k]<=b[1]);
    z.textContent=k+' '+de(Z[k])+(b?' ['+de(b[0])+'–'+de(b[1])+']':'');if(aus)z.style.color='#ff6a50';el.appendChild(z);});}
window.gestaltMassJetzt=function(){return massJetzt;};
// DER STUFEN-SCHALTER (die Welt-Regel `_gelenkStufe` am Leib der Bühne): DIE STUFE AM AUGE (foundry-core `LOD_AUGE`, E3) — die
// Grenze ist der Fehler der Grobstufe (Tafel-Zeile `kreatur`, 0,0437 m) am Schirm, der zeichnet (Zeilen der Leinwand der Bühne,
// Sichtfeld ihrer Kamera), die Wahl mit Hysterese die EINE der Welt (`stufe`); geschaltet wird am EINEN Schalter des Wirts
// (`_gelenkStufe`: Sichtbarkeit und Ebenen, die Grobstufe wirft als Zwilling auf der Wurf-Ebene der Welt). Wählbar: auto · L0 · L1.
var _sp=new THREE.Vector3(),LA=__terrainCore.LOD_AUGE,LT=LA.tafel(null);
var _sg=null;
function stufeGrenzen(){var z=renderer.domElement.height,fov=camera.fov;if(_sg&&_sg.z===z&&_sg.fov===fov)return _sg.G;
  var f=LA.brennweite(LT,z,fov);
  _sg={z:z,fov:fov,G:LA.grenzen(LT,STUFEN,BZ,false,0,function(s){return LA.wechsel(LT,'kreatur',s,1,f,fov,undefined,null);})};return _sg.G;}
function stufeSchalten(){if(!gestalt)return;var fern,G=stufeGrenzen();
  if(stufeWahl==='auto'){wolf.getWorldPosition(_sp);var cur=gestalt.istFern==null?NaN:gestalt.istFern?1:0;fern=LA.stufe(camera.position.distanceTo(_sp),cur,G,leib.scale.x||1)===1;}
  else fern=stufeWahl==='1';
  var w=STUDIO.buehne.wirt;
  if(fern!==gestalt.istFern){gestalt.istFern=fern;w._gelenkStufe(leib,fern?Infinity:0);}
  // DAS FELL AM SCHIRM DER BÜHNE (fell4 — Labor = Welt): dasselbe Gesetz des Wirts (`_fellBildschirmGesetz`: die Nah-Stufe des Kerns,
  // tetrapoda `fellNahGrenze`, der Durchmesser der Schalen-Kugel als Anteil des Schirms) am Auge der Kamera der Bühne, ihr Schirm
  // gemessen wie in der Welt (`_schirmMessen`: Zeichenpuffer und Sichtfeld); die Grobstufe ist kahl
  w._schirmMessen();w._fellBildschirmGesetz(leib,tierBaum,camera.position,!fern);
  var fA=tierBaum._fellG?tierBaum._fellG.grenzen[0].ab*(leib.scale.x||1):NaN;
  var el=document.getElementById('stufeIst'),tx='zeigt L'+(fern?1:0)+' · Grenze '+Math.round(G.grenzen[0].ab*(leib.scale.x||1))+' m · Fell '+(tierBaum._fellAn?'an':'aus')+' bis '+(fA>0?fA.toFixed(1).replace('.',','):'–')+' m';if(el&&el.textContent!==tx)el.textContent=tx;}
function laborStufe(){return gestalt?(gestalt.istFern?1:0):null;}
/* DIE HÜLLE (K41): die fünf allometrischen Dials leben in T (geschrieben vom EINEN Generator aus PARAMS_BY_KIND.kreatur), nie im DOM. */
var T={},regler=null,sitz=null,kosten=null,gattungAktiv='wolf';
function deriveParams(){/* ULTRAGUSS U4: die Allometrie wohnt im Gesetzbuch (__tetrapodaCore.deriveTierParams) — die Shell reicht die Dials (samt der Schwere der Welt), ruft das EINE Gesetz. */return __tetrapodaCore.deriveTierParams(dialsJetzt());}
// DAS WORT DES SPIELERS: die Regler, die von der Population dieser Welt abweichen (die Prägung gilt in der Welt über ihrer Population,
// stamm `_tetrapodaStudioDials`) — dieselbe Zeile reicht die Brücke der Welt
function ovDerSeite(){var ov={},pop=gattungHier(gattungAktiv);
  __tetrapodaCore.PARAMS_BY_KIND.kreatur.forEach(function(z){if(T[z.id]!==pop[z.id])ov[z.id]=T[z.id];});return ov;}
// DAS WERK DER SEITE (`o.werk` der Bühne): Gattung, Saat 0, das Wort des Spielers. DAS JUNGTIER (lebenszyklus#2) ist ein Werk der
// Welt, keine Prägung — die Welt gießt es über dem Guss mit der Stufe seines Alters (`_jungGuss`, der Stempel trägt es nie); die
// Bühne nimmt es wie den Eintrag einer Stelle der Welt (`w.welt`: der Prüfer der Übergabe klemmt es nicht weg).
function werkDerSeite(){var ov=ovDerSeite(),w={kind:'kreatur',preset:gattungAktiv,seed:0,ov:ov};
  if(alterWerte.alter<ALTER_BIS){w.ov=Object.assign({},ov,{alter:alterWerte.alter});w.welt={};}
  return w;}
// DER GUSS: Regler, Gattung, Alter und Welt rufen ihn — die Bühne baut das Werk neu (`STUDIO.bau`), `leibGebaut` greift den Leib
var buehneSteht=false;
function buildAnimal(){P=deriveParams();if(buehneSteht)STUDIO.bau();}
// DER LEIB IST GEBAUT (nachBau der Bühne): das Labor greift den Leib der Welt — seinen Baum (`_tierBaum`: Glieder, Bein-Maß, Hüft-
// Höhe), die Gelenk-Gestalt beider Stufen, das Maß der feinen in ihrer Bind-Lage; die Größe des Alters trägt der ganze Leib (die Welt:
// die Größe des Jungtiers aus seiner Masse), die Kosten-Leiste misst beide Stufen
function leibGebaut(g){
  var l=g.userData.werk.leib,G=l&&l.userData._gelenk,tb=l&&l.userData._tierBaum;
  if(!G||!tb)throw new Error('Labor: der Ofen der Welt gießt keine Gelenk-Gestalt mit Baum (fail-closed)');
  // der neue Leib tritt an die Stelle des alten (die Kamera, die ihm folgte, bleibt bei ihm; Sonne und Grund zielen auf ihn)
  if(leib&&leib!==l){l.position.copy(leib.position);l.rotation.copy(leib.rotation);l.updateMatrixWorld(true);l.getWorldPosition(_fp);folgen(0,0);}
  leib=l;tierBaum=tb;wolf=tb.teile.wolf;laborUhr=0;aktionTakt=0;kadaverLegen();
  var jung=__tetrapodaCore.deriveTierParams(dialsJetzt()).jungRumpf||1;leib.scale.setScalar(jung);leib.updateMatrixWorld(true);
  var nah=[],fern=G.meshes;G.nah.traverse(function(n){if(n.isMesh)nah.push(n);});
  // (das Maß in eigener Scheibe nach dem Bau: sein Guss hält den Faden nie im selben Stück wie der Ofen der Welt)
  setTimeout(function(){if(leib===l)massGuss(g.userData.werk.ov,-tb.wrap.position.y/tb.f);},0);
  gestalt={leib:leib,istFern:null};
  if(kosten){kosten.messen({traverse:function(f){nah.forEach(f);}},STUFEN[0]);kosten.messen({traverse:function(f){fern.forEach(f);}},STUFEN[1]);}
  stufeSchalten();emo.set(emoMode);gangTakt(0);
  var el=document.getElementById('loading');if(el)el.style.display='none';
}
// DER TAKT DES LABORS (takt der Bühne, dt in s): der Leib geht sein Tempo, die Stufe folgt dem Auge, die Matrix-Tafel liest den Kern;
// der Drehteller ist das Fach Ansicht der Hülle (huelle12 8.12., `ansichtFach` 12°/s): Showcase stellt ihn an — gefallen die eigene Drehung 0,8 U/min
function laborTakt(dt){if(!leib||!tierBaum)return true;
  for(var i=0;i<stR.je;i++)stRampeTakt(stR.bildS);var g=gangTakt(dt);if(g)fussfallTakt(g,dt);if(matrixTafel)matrixTafel.zeichne();stufeSchalten();return true;}
// DER FUSSFALL (tiere1 8.12., Hildebrand 1965 — die Stütze je Bein über die Zeit): je Bein [VL VR HL HR] des Leibs, wo sein Fuß
// trägt (`_gang.fuss[i].an`); dazu DAS FERNE TIER: derselbe Leib im Satz der Welt (stamm `_tierSatzSchritt`) — das gebackene Band
// seiner Gangart (tetrapoda `gangSatzFroude`, wie stamm KREATUR_SATZ.froude) mischt und rückt nach tetrapoda `gangSatz` am Tempo des Leibs;
// der Fuß des ersten Beins in der Stütze (`fern`), sein Gleiten (`fussHaelt`, cm) und der Takt des Satzes gegen den des Gesetzes.
// Gezeichnet wird er vom Fach Spur der Hülle (spur1 `spurFach`, Bänder je Wahrheitswert, Linien je Zahl) — die Seite rechnet nur.
var fussfall={s:0,ph:0,anker:[null,null,null,null],art:null,max:0,maxAlle:0,wv:NaN,frT:null,frG:null,w:{VL:false,VR:false,HL:false,HR:false,fVL:false,fVR:false,fHL:false,fHR:false,gleit_cm:0,takt:1,fr:0}};
// DER FERNE FUSSFALL IST DER DES SATZES (tiere1 9.12., tetrapoda `gangFussfall` · `gangSatzGewicht` · `gangSatzPhase` — dieselben Rufe wie
// stamm `_tierSatzSchritt`): fVL … fHR das Hildebrand-Diagramm des fernen Satzes, gleit_cm das größte Gleiten seiner VIER stehenden Füße,
// takt seine Zyklen gegen die des Gesetzes, fr die Froude-Zahl; frT/frG die Froude-Zahl, an der das anlaufende Tier trabt und galoppiert.
function fussfallTakt(g,dt){
  var K=__tetrapodaCore,L=tierBaum.beinL,v=g.v||0,art=g.art==='stand'?(fussfall.art||'schritt'):g.art,Z={g:K.GANG_GESETZ.g};
  var B=K.gangSchritt(Math.sqrt(K.gangSatzFroude(art)*Z.g*L),L,Z,art),gs=K.gangSchritt(v,L,Z,g.art),G=K.gangSatz(gs,B.schritt);
  if(art!==fussfall.art){if(art==='trab'&&fussfall.art==='schritt')fussfall.frT=gs.fr;if(art==='galopp'&&fussfall.art==='trab')fussfall.frG=gs.fr;fussfall.art=art;fussfall.anker=[null,null,null,null];fussfall.wv=NaN;}
  var weg=v*dt;fussfall.s+=weg;
  var vor=K.gangFussfall(art,fussfall.ph,B.tast),wz=K.gangSatzGewicht(G.w,fussfall.wv,weg,B.S,B.tast,vor.streu),dP=K.gangSatzPhase(weg,wz,fussfall.wv,B.S,B.tast,vor.fMittel);
  fussfall.ph+=2*Math.PI*dP;fussfall.wv=wz;
  var fall=K.gangFussfall(art,fussfall.ph,B.tast),gl=0;
  for(var i=0;i<4;i++){var N=K.fussHaelt(fussfall.anker[i],fall.an[i]?fussfall.s+wz*B.S*fall.f[i]:NaN,fall.an[i]&&wz>0);fussfall.anker[i]=N.anker;gl=Math.max(gl,N.gleit);}
  fussfall.max=Math.max(fussfall.max*Math.exp(-dt/4),gl);fussfall.maxAlle=Math.max(fussfall.maxAlle,gl);
  var w=fussfall.w,f=g.fuss||[],an=function(i){return !!(f[i]&&f[i].an&&!(f[i].tritt>=0));};
  w.VL=an(0);w.VR=an(1);w.HL=an(2);w.HR=an(3);w.fVL=fall.an[0];w.fVR=fall.an[1];w.fHL=fall.an[2];w.fHR=fall.an[3];w.gleit_cm=100*gl;w.fr=gs.fr||0;
  w.takt=G.schritt>0&&weg>0?dP/(weg/G.schritt):1;if(G.schritt>0&&weg>0){fussfall.zP=(fussfall.zP||0)+dP;fussfall.zG=(fussfall.zG||0)+weg/G.schritt;}
}
// DER LEIB KEHRT UM (die Fahrt der Rampe steht an einer Kamera): die Bühne verschiebt sich um den Weg des Leibs zurück — der Leib,
// sein Takt der Lage und jeder Fuß, der steht oder landet, um dasselbe dz (die Pfoten bleiben, wo sie zum Leib stehen), dann ein Bild
window.leibZurueck=function(){if(!leib||!tierBaum)return;var g=tierBaum._gang,dz=leib.position.z;leib.position.z=0;leib.updateMatrixWorld(true);
  if(g){if(Number.isFinite(g.lageZ))g.lageZ-=dz;(g.fuss||[]).forEach(function(f){['z','az','lz'].forEach(function(k){if(Number.isFinite(f[k]))f[k]-=dz;});});}
  folgen(0,-dz);laborTakt(1/60);};
// was der Studio-Griff vom Fußfall liest (`--mass`): das größte Gleiten des fernen Fußes (cm) und der Takt des Satzes gegen das Gesetz
window.fussfallJetzt=function(){if(!(tierBaum&&tierBaum._gang))return null;
  var m={gleit_cm:{wert:+(100*Math.max(fussfall.max,fussfall.maxAlle)).toFixed(2),band:[0,1]},takt_gesetz:{wert:+(fussfall.zG>0?fussfall.zP/fussfall.zG:fussfall.w.takt).toFixed(3),band:[0.9,1.1]}};
  if(fussfall.frT!==null)m.fr_trab={wert:+fussfall.frT.toFixed(2),band:[0.4,0.6]};if(fussfall.frG!==null)m.fr_galopp={wert:+fussfall.frG.toFixed(2),band:[2.2,2.8]};return m;};
function init(){
  // DIE HÜLLE (K41): Sitzung (Undo/Redo über T samt Gattung) + der EINE Generator + die Kosten-Leiste der Labor-Gestalt.
  sitz=AnazhHuelle.sitzung({werte:T,zustand:function(){return {gattung:gattungAktiv,markiert:!!document.querySelector("#presets button.active")};},zustandSetzen:function(z){gattungAktiv=z.gattung;gattungMarke(z.markiert?z.gattung:null);},anwenden:function(){buildAnimal();}});
  sitz.leiste(document.getElementById("sitzung"),{seed:false});
  // DIE ERKLÄRUNG auf der EINEN Bühne (huelle6 8.12.): das Werk der Seite, die Stufe hält der Schalter des Wirts (Bühne L0), der
  // Takt des Labors; die Parameter des Kerns (PARAMS_BY_KIND.kreatur) sind die Regler des Kastens
  STUDIO=AnazhHuelle.studio({welt:"tetrapoda",werk:werkDerSeite,lod:function(){return 0;},fov:32,nachBau:leibGebaut,takt:laborTakt,kern:__tetrapodaCore,
    // DIE SPUR (spur1 `spurFach`): der Fußfall des Leibs und des fernen Tiers über die Labor-Uhr (Bänder die Stützen, Linien Gleiten und Takt)
    spur:{werte:function(){return stR.an?Object.assign({},fussfall.w,stR.w):tierBaum&&tierBaum._gang?fussfall.w:null;},achse:'zeit',uhr:function(){return stR.an?stR.t:laborUhr;},fenster:13,offen:true},parameter:__tetrapodaCore.PARAMS_BY_KIND.kreatur,
    regler:{ort:document.getElementById("sliders"),werte:T,sitzung:sitz,gruppen:false,ruheMs:200,
      basis:function(){return gattungHier(gattungAktiv);},
      format:function(z,v){return z.id==="diet"?(v>0.7?"Carn":v>0.3?"Omni":"Herb"):z.id==="size"?(+v).toFixed(1):(+v).toFixed(2);},
      bei:function(){gattungMarke(null);},nachRuhe:function(){buildAnimal();}},
    // der Gang (Tempo v̂, die Froude-Wurzel) und die Stufe sind Fächer der Hülle (huelle12 8.12., `gangFach`, `stufeFach`: derselbe
    // Regler wie die Garage, dieselbe Reihe Auge · L0 · L1 wie Mensch, Pflanze und Haus — gefallen der Satz gang und die eigene Reihe)
    gang:{ort:document.getElementById("gang"),werte:gangWerte,achse:"tempo",min:0,max:4,step:0.05,def:0,einheit:function(v){return "v̂ "+v.toFixed(2);},law:"das Tempo des Leibs als Froude-Wurzel v̂ = v / √(g·l): unter 0,7 Schritt, darüber Trab, über 1,6 Galopp"},
    stufe:{ort:document.getElementById("stufen"),stufen:[0,1],auge:true,bei:function(w){stufeWahl=String(w);stufeSchalten();}},
    alter:{ort:document.getElementById("alter"),werte:alterWerte,achse:"alter",min:0,max:ALTER_BIS,step:0.05,def:ALTER_BIS,jahre:function(v){return v;},ruheMs:200,
      law:"tetrapoda JUNG_GESTALT: unter "+ALTER_BIS+" Jahren die Gestalt des Alters (Lauf und Kopf relativ zum Rumpf, das Geweih der Jahre), ab "+ALTER_BIS+" das Alttier",nachRuhe:function(){buildAnimal();}}});
  regler=STUDIO.regler;gangRegler=STUDIO.gang.regler;alterRegler=STUDIO.alter.regler;kadaverReglerBauen();
  scene=STUDIO.szene;camera=STUDIO.kamera;renderer=STUDIO.buehne.renderer;controls=STUDIO.kugel;
  STUDIO.buehne.steht.then(function(){buehneSteht=true;});
  kosten=AnazhHuelle.kosten(document.getElementById("kosten"),{budget:BZ,stufen:STUFEN,renderer:function(){return renderer;},
    quelle:"gemessen an der gezeigten Gestalt = dem Leib der Welt (der Ofen des Wirts, foundry-core BAKERS_BY_KIND.kreatur, dieselben Dials, Saat 0): L0 nah, L1 jenseits der Grenze am Schirm (foundry-core LOD_AUGE: der Fehler der Grobstufe ≤ 1 px, ± "+Math.round(BZ.hyst*100)+" %) und als Wurf"});
  P=deriveParams();
  document.querySelectorAll('#presets button').forEach(function(b){b.addEventListener('click',function(){sitz.schritt(function(){gattungMarke(b.dataset.p);var p=gattungHier(b.dataset.p);weltZeile();regler.setzen({size:p.size,neck:p.neck,leg:p.leg,diet:p.diet,build:p.build},true);buildAnimal();});});});
  document.querySelectorAll('#emotions button').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('#emotions button').forEach(function(b2){b2.classList.remove('active');});b.classList.add('active');emoMode=b.dataset.e;emo.set(emoMode);STUDIO.ansicht.regler.setzen({dreh:emoMode==='showcase'?1:0});});});
  // DAS FENSTER IN DEN KERN (die EINE Matrix-Tafel der Hülle, dieselbe im Körper-Studio): die Phasen des Leibs, die Pfoten,
  // das Lot der Rumpf-Wurzel über der Stützfläche der stehenden Pfoten
  matrixTafel=AnazhHuelle.matrix({ziel:document.body,quelle:'tetrapoda tierPose — der Leib der Welt',lesen:function(){
    if(!tierBaum||!tierBaum._gang||!wolf)return null;var g=tierBaum._gang,Tt=tierBaum.teile,f=[];
    [Tt.flP,Tt.frP,Tt.hlP,Tt.hrP].forEach(function(p){p.getWorldPosition(_fp);f.push([_fp.x,_fp.z]);});
    wolf.getWorldPosition(_fp);
    return {glieder:Object.keys(Tt).length,art:g.art,S:g.S,tast:g.tast,phasen:g.ph,fuesse:f,namen:['VL','VR','HL','HR'],schwerpunkt:[_fp.x,_fp.z],gier:leib.rotation.y,meterJe:1};}});
}
function gattungMarke(g){gattungAktiv=g||gattungAktiv;document.querySelectorAll('#presets button').forEach(function(b){b.classList.toggle('active',!!g&&b.dataset.p===g);});}
// DIE KLEINTIERE DER WELT (leben.tiere.arten S1, 05.12. — Labor = Welt): die Forelle, der Singvogel und die Hummel in DER
// Gestalt und DEM Stoff, die der Pool der Welt zeichnet (stamm `_kleintierGeo` · `_kleintierStoff`: tetrapoda `kleintierGestalt`,
// das Kleid je Ecke, die Tupfen der Forelle, ihre Körperwelle bei der Phase phi im Feld aKleintier.x, das Weibchen im zweiten
// Kleid aKleintier.z, die Hummel-Flügel durchscheinend) — je Tier EINE Instanz wie im Pool. Gefallen mit dem r128: der Stoff des
// Labors mit eigener Tupfen-Karte und eigener Biegung je Ecke. Die Bühne: nebeneinander über dem Boden (Forelle x −0,45 m,
// Amsel-Männchen 0, Hummel +0,3 m, je 0,15 m hoch; das Weibchen 0,5 m dahinter), der Leib des Labors tritt beiseite (aus = false
// holt ihn zurück). Liefert das Maß aus dem Gesetz: Fulton K der Forelle, Dreiecke je Art, Spannweite ÷ Länge.
var kleintiere=null;
function kleintierBuehne(o){
  o=o||{};var K=__tetrapodaCore,F=K.FISCH_GESETZ,V=K.VOGEL_GESETZ.leib,B=K.BESTAEUBER_GESETZ.leib,wirt=STUDIO.buehne.wirt,A=wirt.constructor;
  if(kleintiere){kleintiere.parent.remove(kleintiere);kleintiere.traverse(function(n){if(n.geometry)n.geometry.dispose();});kleintiere=null;}
  if(leib)leib.visible=o.aus===false||!!o.neben;
  if(o.aus===false)return null;
  var phi=o.phi===undefined?1.2:+o.phi,L=F.leib.groesse[2],mass={};
  function tier(art,x,z,weib){
    var geo=A._kleintierGeo(art);geo.setAttribute('aKleintier',new THREE.InstancedBufferAttribute(new Float32Array([art==='fisch'?phi:0,0,weib?1:0,0]),4));
    if(art==='vogel')geo.setAttribute('aKreis',new THREE.InstancedBufferAttribute(new Float32Array(4),4));
    var m=new THREE.InstancedMesh(geo,wirt._kleintierStoff(art),1);
    m.setMatrixAt(0,new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(x,0.15,z));m.setColorAt(0,new THREE.Color(1,1,1));m.castShadow=true;m.receiveShadow=true;return m;}
  kleintiere=new THREE.Group();var tv=tier('vogel',0,0),tf=tier('fisch',-0.45,0);
  kleintiere.add(tier('vogel',0,-0.5,true),tf,tv,tier('hummel',0.3,0));kleintiere.userData={vogel:tv,fisch:tf,neben:o.neben?1.2:0};
  if(leib)leib.getWorldPosition(_fp);else _fp.set(0,0,0);kleintiere.position.set(_fp.x+kleintiere.userData.neben,0,_fp.z);scene.add(kleintiere);
  var gf=K.kleintierGestalt(F.leib.gestalt,L,F.leib.farbe,null),gv=K.kleintierGestalt(V.gestalt,1,V.gestalt.rumpfe[0].farbe,V.fluegel),gh=K.kleintierGestalt(B.gestalt,B.groesse[2],B.farbe,null);
  // das Volumen der Forelle (Divergenz-Satz über ihre geschlossene Gestalt) × ρ → Fulton K = 100·W/L³ [g, cm]
  var Pg=gf.lage,I=gf.index,v=0;for(var j=0;j<I.length;j+=3){var a=3*I[j],b=3*I[j+1],d=3*I[j+2];v+=(Pg[a]*(Pg[b+1]*Pg[d+2]-Pg[b+2]*Pg[d+1])-Pg[a+1]*(Pg[b]*Pg[d+2]-Pg[b+2]*Pg[d])+Pg[a+2]*(Pg[b]*Pg[d+1]-Pg[b+1]*Pg[d]))/6;}
  var W=v*K.MASSSTAB.dichteKgM3*1000;
  mass.fischK={wert:+(100*W/Math.pow(L*100,3)).toFixed(3),band:[0.9,1.3]};
  mass.fischTris=gf.tris;mass.vogelTris=gv.tris;mass.hummelTris=gh.tris;
  // die Spannweite quer zur Länge (die Gestalt steht längs z, quer x — gedreht um π/2 wie im Bild)
  var x0=Infinity,x1=-Infinity;for(var q=0;q<gv.lage.length;q+=3){x0=Math.min(x0,gv.lage[q]);x1=Math.max(x1,gv.lage[q]);}
  mass.spannweite={wert:+((x1-x0)/0.22).toFixed(2),band:[1.4,1.5]};
  STUDIO.wecke();
  return mass;
}
window.kleintierBuehne=kleintierBuehne;
// DIE STROUHAL-RAMPE (tiere2 8.12., leben.tiere.bewegung#2: „St = f·A/U aus dem Ausgabe-Bild“): der Läufer, der Flieger und der
// Schwimmer gehen dieselbe Rampe des Tempos (in rampeS der Rampen-Uhr, dann halten sie das Höchste: der Leib v̂ 0,1 → 3,4, die Amsel 4 → 16 m/s, die Forelle 0,2 →
// 3 m/s). Gezeichnet wird, was die Welt zeichnet: der Schlag der Amsel ist ihr Gesetz (tetrapoda `vogelSchlag`, der Takt aus dem
// Leib) als Winkel im Feld aKleintier.x, die Forelle biegt mit der Phase ihrer Welle (`fischWelle`) — und ABGELESEN wird aus dem
// Gezeichneten: f aus zwei Aufwärts-Durchgängen des Winkels (der Phase), A aus der Höhe der Flügelspitze (der Querlage der
// Schwanzspitze, `fischBiege` bei x = 1) Spitze–Spitze über den letzten Schlag, beim Läufer aus der Höhe der Rumpf-Wurzel über
// einen Schritt-Zyklus; U ist das Tempo der Rampe. Die Spur zeigt St je Bild als Linie und das Band Taylor (0,2–0,4) als Balken.
// DIE KAMERA DER RAMPE (Muybridge 1887, die Platte als Reihe fester Abstände): jedes Bild der Bühne rückt die Uhr der Rampe um bildS
// = 1/60 s, wie lange die Bühne für das Bild auch brauchte — so sieht die Ablesung genau, was ein Spieler bei 60 Bildern/s sieht
// (ein gedrosseltes Fenster mit 0,07 s je Bild faltete den Schlag der Amsel, 12,4 Hz, auf die Hälfte)
// je Bild der Bühne rückt die Kamera der Rampe um `je` Bilder (jedes schreibt das Feld des Stoffs und liest es; das gedrosselte Fenster
// der Werkbank zeichnet ≈ 3 Bilder/s, die Rampe stünde sonst eine halbe Stunde)
var stR={an:false,t:0,rampeS:12,bildS:1/60,je:8,w:null,sp:{}};
function stSpurNeu(){return {t1:-1,u1:NaN,U:NaN,lo:Infinity,hi:-Infinity,A:NaN,f:NaN,vor:NaN,zyk:[]};}
// ein gezeichneter Kanal: der Winkel (die Phase) x, seine Höhe h, das Bild der Uhr t (dt seit dem letzten): ein Aufwärts-Durchgang
// (zwischen zwei Bildern linear gelegt — der Schlag der Amsel trägt ≈ 5 Bilder) schließt einen Zyklus; f aus den letzten zwei
// Durchgängen, A aus Spitze–Spitze der letzten sechs Zyklen (je Zyklus fallen die Bilder an andere Stellen des Schlags)
// u das Tempo jetzt: St teilt durch das Tempo über denselben Zyklus wie f (die Rampe steigt, die Forelle schlägt bei 0,2 m/s 1 Hz)
function stLies(k,x,h,t,dt,phase,u){var TAU=2*Math.PI,auf=phase?(x<k.vor):(k.vor<0&&x>=0);
  if(auf){var d=phase?x+TAU-k.vor:x-k.vor,tc=t-dt*x/(d||1);
    if(k.t1>=0){k.f=1/(tc-k.t1);k.U=(k.u1+u)/2;k.zyk.push([k.lo,k.hi]);if(k.zyk.length>6)k.zyk.shift();
      var lo=Infinity,hi=-Infinity;k.zyk.forEach(function(z){lo=Math.min(lo,z[0]);hi=Math.max(hi,z[1]);});k.A=hi-lo;}
    k.t1=tc;k.u1=u;k.lo=Infinity;k.hi=-Infinity;}
  k.vor=x;k.lo=Math.min(k.lo,h);k.hi=Math.max(k.hi,h);return k;}
function stRampeTakt(dt){if(!stR.an||!kleintiere)return;var K=__tetrapodaCore,V=K.VOGEL_GESETZ,F=K.FISCH_GESETZ,u=kleintiere.userData;
  stR.t+=dt;var q=stR.halt!=null?stR.halt:Math.min(1,stR.t/stR.rampeS),Uv=4+12*q,Uf=0.2+2.8*q;gangTempo(0.1+3.3*q);
  if(leib){leib.getWorldPosition(_fp);kleintiere.position.set(_fp.x+u.neben,0,_fp.z);}
  var S=K.vogelSchlag(V,Uv),W=K.fischWelle(Uf,F,1),phv=2*Math.PI*S.hz*stR.t,sch=V.leib.schlagRad*Math.sin(phv);
  stR.phi=((stR.phi||0)+2*Math.PI*W.hz*dt)%(2*Math.PI);
  var av=u.vogel.geometry.attributes.aKleintier,af=u.fisch.geometry.attributes.aKleintier;av.array[0]=sch;av.needsUpdate=true;af.array[0]=stR.phi;af.needsUpdate=true;
  // das Gezeichnete lesen: die Spitze des Flügels um die Schulter, die Spitze des Schwanzes quer, die Rumpf-Wurzel des Leibs
  var b=[0,0];K.fischBiege(1,stR.phi,F,b);
  // St der Amsel liest der EINE Zeuge der Welt (tetrapoda `schlagZeuge`, wie stamm `_tierStrouhalFlug`): f der Lauf der Phase des
  // Gesetzes, der Ausschlag der Lock-in des Felds der GPU (aKleintier), U ihr Weg stR.xv — bei der Bildzeit der Rampe stR.bildS
  stR.xv=(stR.xv||0)+Uv*dt;stR.zv=K.schlagZeuge(stR.zv,stR.t,av.array[0],{schlag:sch,schlagPhase:phv,schlagAnteil:1},stR.xv,0,0);
  if(stR.zv.fertig){stR.fv=stR.zv.fertig;stR.fvN=(stR.fvN||0)+1;}
  var kf=stLies(stR.sp.fisch||(stR.sp.fisch=stSpurNeu()),stR.phi,F.leib.groesse[2]*b[0],stR.t,dt,true,Uf);
  var g=tierBaum&&tierBaum._gang,stl=NaN;
  if(g&&wolf&&g.v>0){wolf.getWorldPosition(_fq);var kl=stLies(stR.sp.lauf||(stR.sp.lauf=stSpurNeu()),fussfall.ph%(2*Math.PI),_fq.y,stR.t,dt,true,g.v);stl=kl.f*kl.A/kl.U;}
  var fv=stR.fv,stv=fv?K.schlagZeugeSt(V,fv):NaN,stf=kf.f*kf.A/kf.U,im=function(x){return x>=K.ST_BAND[0]&&x<=K.ST_BAND[1];};
  stR.w={st_vogel:isFinite(stv)?stv:0,st_fisch:isFinite(stf)?stf:0,st_lauf:isFinite(stl)?stl:0,u_vogel:Uv,u_fisch:Uf,vogel_im_band:im(stv),fisch_im_band:im(stf)};
  stR.gesetz={vogel:fv?K.vogelSchlag(V,fv.U).st:S.st,fisch:W.st};
  // die Rampe im Ganzen: je Art die Bilder mit Ablesung, davon im Band, und der größte Abstand Bild ↔ Gesetz
  var z=stR.z||(stR.z={n:0,v:0,f:0,dv:0,df:0});if(isFinite(stv)&&isFinite(stf)&&(stR.halt!=null||stR.t<=stR.rampeS)){z.n++;z.v+=im(stv);z.f+=im(stf);z.dv=Math.max(z.dv,Math.abs(stv/stR.gesetz.vogel-1));z.df=Math.max(z.df,Math.abs(stf/W.st-1));}}
// die Rampe an (an = false: aus, der Fußfall spurt wieder): die Kleintiere neben dem Leib, die Uhr der Rampe von vorn
// bildS (s, optional): die Bildzeit der Rampen-Uhr — 1/60 das Studio, 0.021 die OMEN; der Zeuge liest den Schlag mit ihr
window.stRampe=function(an,bildS){stR.an=an!==false;stR.halt=null;stR.t=0;stR.sp={};stR.w=null;stR.z=null;stR.zv=null;stR.fv=null;stR.fvN=0;stR.xv=0;stR.bildS=bildS>0?bildS:1/60;
  if(stR.an){kleintierBuehne({neben:true});emo.set(emoMode);}else{kleintierBuehne({aus:false});gangTempo(0);}
  if(STUDIO.spur)STUDIO.spur.schnitt();return stR.an;};
// was der Studio-Griff liest (`--mass`): St je Art aus dem Bild jetzt, daneben die Zahl des Gesetzes am selben Tempo
// die FAHRT der Rampe (`studio tetrapoda reihe --fahrt "tempo=4>16:7" --stelle "return stStelle(x)"`): die Rampe steht beim Tempo x der Amsel
// (Forelle und Leib im selben Anteil), das Werk läuft 4 s der Rampen-Uhr (die Forelle schlägt bei 0,2 m/s ≈ 1 Hz: zwei Zyklen fürs f) — St aus dem Bild je Schritt
window.stStelle=function(x,bildS){if(!stR.an||bildS>0)window.stRampe(true,bildS);stR.halt=Math.max(0,Math.min(1,(x-4)/12));stR.sp={};stR.z=null;stR.zv=null;stR.fv=null;stR.fvN=0;for(var i=0;i<240;i++)stRampeTakt(stR.bildS);return undefined;};
window.stJetzt=function(){if(!stR.w)return null;var w=stR.w,g=stR.gesetz,d=function(x){return +x.toFixed(3);};
  return {st_vogel:{wert:d(w.st_vogel),band:[0.2,0.4]},st_vogel_gesetz:d(g.vogel),u_vogel:d(w.u_vogel),st_fisch:{wert:d(w.st_fisch),band:[0.2,0.4]},st_fisch_gesetz:d(g.fisch),u_fisch:d(w.u_fisch),st_lauf:d(w.st_lauf),rampe_bilder:stR.z.n,bild_ms:d(1000*stR.bildS),vogel_fenster:stR.fvN||0,vogel_pose_fehler_rad:stR.fv?stR.fv.fehler:null,vogel_im_band_anteil:d(stR.z.v/stR.z.n),fisch_im_band_anteil:d(stR.z.f/stR.z.n),bild_gegen_gesetz_max:{wert:d(Math.max(stR.z.dv,stR.z.df)),band:[0,0.05]}};};
init();

/* ==================== DIE BRÜCKE ZUR HEIMAT (die Hülle, K41) ==================== */
/* EINE Brücke (../huelle/huelle.js): die DSL spricht die ECHTEN UI-Pfade — die vier Gattungen leben als #presets-Buttons
   (data-p, click() = exakt der Nutzer-Pfad, Regler + buildAnimal laufen), die sechs Bewegungsprofile als #emotions-
   Buttons (data-e, click() → emo.set). Die DSL-Wörter sind deutsch (Registry == Brücke wortgleich, Umlaute ASCII-
   gefaltet: baer), die Tabellen mappen auf die Lab-Werte. Esc meldet die Heimkehr. */
(function () {
    var GATTUNG = { wolf: "wolf", fuchs: "fox", baer: "bear", hirsch: "deer" };
    var EMOTION = {
        entspannt: "idle",
        freude: "joy",
        jagd: "hunt",
        flucht: "flee",
        wachsam: "alert",
        showcase: "showcase",
    };
    function clickBtn(sel) {
        var b = document.querySelector(sel);
        if (b) b.click();
        return !!b;
    }
    AnazhHuelle.bruecke({
        welt: "tetrapoda",
        // DAS ZIEL-BILD (D8): die Hülle rendert diese Welt als Panorama aus dem Blick ihrer Kamera — die Tor-Membran der Heimat zeigt es
        panorama: function () {
            return STUDIO.steht.then(function () {
                return { THREE: THREE, renderer: renderer, scene: scene, kamera: camera };
            });
        },
        label: "Tetrapoda — Evolution Lab",
        dsl: Object.keys(GATTUNG).concat(Object.keys(EMOTION)),
        wort: function (w) {
            if (GATTUNG[w]) clickBtn('#presets button[data-p="' + GATTUNG[w] + '"]');
            else if (EMOTION[w]) clickBtn('#emotions button[data-e="' + EMOTION[w] + '"]');
        },
        // DIE WELT AM TOR: ihre Saat und ihre Schwere (enter `welt`) — die Bühne gießt die Population dieser Welt
        enter: function (_a, m) {
            if (m && m.welt) weltSetzen(m.welt);
        },
        /* DAS WERK DER BÜHNE (der EINE Übergabe-Kanal der Hülle): die zuletzt gewählte Gattung (Regler-Feintuning löscht die
           active-Klasse, die Wahl bleibt gemerkt) mit dem WORT DES SPIELERS — den Reglern, die von der Population dieser Welt
           abweichen. Die Prägung gilt in der Welt über ihrer Population (stamm `_tetrapodaStudioDials`): reichte die Bühne alle
           fünf Dials, würde die Streuung der Saat (oder das Buch) still zur Prägung, und die Welt verlöre ihre Population. Ein
           unberührtes Werk reicht keine Zeile: die Prägung der Gattung fällt, die Welt gießt ihre Population. Künftige Spawns
           der Gattung tragen es; der Knopf steht nur im Portal. */
        werk: function () {
            return { kind: "kreatur", preset: gattungAktiv, seed: 0, ov: ovDerSeite() };
        },
        wurzel: function () {
            return STUDIO.wurzel;
        },
        // DER RÜCKWEG: das reisende Werk (die Prägung der Welt, das zuletzt gereichte der Sitzung) stellt die Gattung und legt das
        // Wort des Spielers über die Population dieser Welt — dieselbe Reihenfolge wie der Guss der Welt
        reise: function (w) {
            sitz.schritt(function () {
                var bewegt = Object.keys(w.ov || {}).length > 0;
                gattungAktiv = w.preset;
                gattungMarke(bewegt ? null : w.preset);
                regler.setzen(Object.assign({}, gattungHier(w.preset), w.ov), true);
                weltZeile();
                buildAnimal();
            });
        },
        werkOrt: document.getElementById("werkOrt"),
    });
})();