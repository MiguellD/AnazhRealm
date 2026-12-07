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
var scene,camera,renderer,composer,fxaa,cinePass,controls,clock;
var wolf;
var H,sY,hY,sZ,hZ,lv,by,tv,bt,P={};
var groundMesh,contactShadow,keyLicht;
var _fp=new THREE.Vector3();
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
function gangTempo(vh){gangWerte.tempo=Math.max(0,+vh||0);if(gangRegler)gangRegler.setzen({tempo:gangWerte.tempo},true);}
// DIE STIMMUNG DES LABORS → die Stimmung des Verhaltens (VERHALTEN.stimmung): Flucht und Schau tragen keine Aktion (die Welt:
// die Flucht trägt keine)
var STIMMUNG={idle:'idle',joy:'joy',hunt:'jagd',alert:'alert'};
// EIN TAKT DES LEIBS (dt): die Kreatur-Uhr rückt, der Leib geht sein Tempo, alle 0,25 s wählt die Stimmung (wie der Takt der
// Welt), dann die Pose des Kerns; die Lage des Leibs steht danach in seiner Welt-Matrix (wie nach dem Bild der Welt)
function gangTakt(dt){
  if(!leib||!tierBaum)return null;var K=__tetrapodaCore,ud=leib.userData;
  laborUhr+=dt;
  var v=gangWerte.tempo*Math.sqrt(K.GANG_GESETZ.g*tierBaum.beinL);
  leib.position.z+=v*dt;folgen(0,v*dt);
  aktionTakt+=dt;
  if(aktionTakt>=0.25){aktionTakt=0;var mood=STIMMUNG[emoMode];
    if(mood)K.verhaltenWahl(K.VERHALTEN,mood,ud,0,laborUhr,false);else ud._verhaltenAktion=null;}
  K.tierPose(wirt,leib,tierBaum,laborUhr,0,v>0,K.MOTION[emoMode]||K.MOTION.idle,null);
  leib.updateMatrixWorld(true);
  var g=tierBaum._gang;
  cpgPhase=g.ph;gangS=g.S;gangTast=g.tast;
  if(g.art!==gangArtIst){gangArtIst=g.art;var a=document.getElementById('gangart');if(a)a.textContent=g.art;}
  return g;}
// DER BLICK FOLGT DEM LEIB (dx, dz): Kamera, Licht, Boden und Kontakt-Schatten gehen mit
function folgen(dx,dz){if(camera){camera.position.x+=dx;camera.position.z+=dz;}if(controls){controls.target.x+=dx;controls.target.z+=dz;}
  if(keyLicht){keyLicht.position.set(leib.position.x+6*MJ,8*MJ,leib.position.z+4*MJ);keyLicht.target.position.set(leib.position.x,0,leib.position.z);keyLicht.target.updateMatrixWorld();}
  if(groundMesh){groundMesh.position.x=leib.position.x;groundMesh.position.z=leib.position.z;}
  if(contactShadow){contactShadow.position.x=leib.position.x;contactShadow.position.z=leib.position.z;}}
// die Fenster-Stimmung (die Hülle und die Linse rufen sie über die Knöpfe)
var emo={name:'idle',set:function(name){this.name=name;if(leib){leib.userData._verhaltenAktion=null;leib.userData._verhaltenMood=undefined;leib.userData._verhaltenNext=undefined;}}};
/* LABOR = WELT (K45, Synthese §4 W5d „das Labor zeigt den Ofen-Körper"): die Gestalt des Labors IST der Guss der Welt —
   DERSELBE Bäcker wie Foundry-Worker und Wirts-Ofen (foundry-core BAKERS_BY_KIND.kreatur, Saat 0 wie der Kalt-Guss
   `_ofenKreaturTemplate`), aus denselben Dials, mit derselben LOD-Kette: L0 nah, L1 jenseits `ab` (± `hyst`) der Budget-
   Zeile, an die Knochen der feinen gebunden, und die Grobstufe wirft als Zwilling (die Welt-Regel `_gelenkGestalt` /
   `_gelenkStufe`, Maßstab 1 = Lab-Einheit). Gefallen: die Labor-Streu (Kugel-Perlen + 1,3 M Strähnen-Instanzen aus
   Math.random — ein ANDERES Tier als die Welt, ×21 über ihrer Zeile), ihr Guide-Mantel, ihre Fell-Textur und ihre zwei
   Shader. Die Stoffe webt `laborStoff` aus dem Bäcker-Stoff und den Gesetz-Daten FELL_LOOK · FELL_SCHALE — dieselben
   Zahlen liest der Welt-Stoff (stamm `fellSchale`, TSL). */
var BZ=__tetrapodaCore.PORTAL_RENDER_CONFIG.lod.budget.kreatur,STUFEN=__tetrapodaCore.PORTAL_RENDER_CONFIG.lod.kindStages.kreatur;
var FL=__tetrapodaCore.FELL_LOOK,FS=__tetrapodaCore.FELL_SCHALE;
var uZeit={value:0},stufeWahl='auto',gestalt=null,kostenStufen=null;
function gf(x){var s=(+x).toString();return s.indexOf('.')<0&&s.indexOf('e')<0?s+'.0':s;}
function gv(a){return 'vec3('+gf(a[0])+','+gf(a[1])+','+gf(a[2])+')';}
var GLSL_RAUSCHEN='vec3 mod289_s(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}\nvec4 mod289_s(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}\nvec4 permute_s(vec4 x){return mod289_s(((x*34.0)+1.0)*x);}\nvec4 taylorInvSqrt_s(vec4 r){return 1.79284291400159-0.85373472095314*r;}\nfloat snoise(vec3 v){const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289_s(i);vec4 p=permute_s(permute_s(permute_s(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);vec4 norm=taylorInvSqrt_s(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}\n';
// DAS FLECKENKLEID JE PIXEL (lebenszyklus#2): das Feld der Flecken aus der Lage im Raster (aKleid, der Ofen `__tierKleidLagen`) —
// dieselbe Mathe wie das Gesetz tetrapoda `kleidFeld` und die Welt (stamm/studio-stoff.js `_kleidFeld`); fw der Fuß des Pixels in r.
function kleidGLSL(){var R=__tetrapodaCore.KLEID_RASTER,H=R.hash,n=__tetrapodaCore.JUNG_GESTALT.deer.kleid.reihen;
  return 'float kleidFeld(vec4 k){float lk=1.0-step(0.0,k.y);float q=abs(k.y);vec2 kq=vec2(k.x,q);float fw=max(length(dFdx(kq)),length(dFdy(kq)))/'+gf(R.rJeA)+';'+
    'float hw=max('+gf(R.halb)+',fw);float j0=floor(q-'+gf(R.q0)+');float i0=floor(k.x);float w=0.0;'+
    'for(int dj=-1;dj<=1;dj++){float j=j0+float(dj);float gj=step(0.0,j);float rh=1.0-step('+gf(n)+',j);float zit=mix('+gf(R.zitter)+','+gf(R.zitterReihe)+',rh);'+
    'for(int di=-1;di<=1;di++){float i=i0+float(di);vec3 p3=fract(vec3(i,j+'+gf(R.seite)+'*lk,i)*vec3('+gf(H[0])+','+gf(H[1])+','+gf(H[2])+'));p3+=dot(p3,p3.yzx+'+gf(H[3])+');'+
    'vec2 h=fract(vec2((p3.x+p3.y)*p3.z,(p3.x+p3.z)*p3.y));float h3=fract((p3.y+p3.z)*p3.x);float dicht=clamp('+gf(R.dichte[2])+'-(j-'+gf(n)+')*'+gf(R.dichte[0])+','+gf(R.dichte[1])+',1.0);'+
    'float da=step(h3,dicht);float sz=mix(('+gf(R.groesse[0])+'+'+gf(R.groesse[1]-R.groesse[0])+'*h3/dicht)*da,1.0,rh);float pr=mix(da,1.0,rh);vec2 c=vec2(i+0.5+rh*0.5*mod(j,2.0)+(h.x-0.5)*2.0*zit,'+gf(R.q0)+'+j+0.5+(h.y-0.5)*2.0*zit);'+
    'float d=length(kq-c)/('+gf(R.rJeA)+'*max(sz,0.001));w=max(w,(1.0-smoothstep(1.0-hw,1.0+hw,d))*smoothstep('+gf(R.da[0])+','+gf(R.da[1])+',k.z-c.y)*gj*pr);}}'+
    'float mittel='+gf(Math.PI*R.rJeA*R.rJeA*R.mittel)+'*smoothstep('+gf(R.da[0])+','+gf(R.da[1])+',k.z-q)*smoothstep('+gf(R.q0-0.5)+','+gf(R.q0+0.5)+',q);return mix(w,mittel,smoothstep('+gf(R.aufloesung[0])+','+gf(R.aufloesung[1])+',fw));}\n';}
// DER LABOR-STOFF: der Bäcker-Stoff (Farbe linear, Rauheit, Seite, Glut — dieselben Zahlen, die als mp reisen) + die
// Vertex-Farbe als Farbe (die Welt liest nur sie) + die Look-Gesetze der Klasse als r128-GLSL: Fell (Rim · Sheen ·
// microFur · Wrap · Atem), Strähne/Schale (Spitzen-Rim · Spec über die Strähnen-Achse) und das Haar-Raster der Schale.
function laborStoff(m0,geo,skin,cache){
  var k=(m0.userData&&m0.userData.__klasse)||'dunkel',vc=!!geo.attributes.color,kleid=!!geo.attributes.aKleid&&(k==='fell'||k==='fellSchale'),key=k+(skin?'|s':'')+(vc?'|c':'')+(kleid?'|k':'');
  if(cache[key])return cache[key];
  var m=m0.clone();m.skinning=skin;if(vc){m.vertexColors=true;m.color.setRGB(1,1,1);}
  var schale=k==='fellSchale',koerper=k==='fell',strand=schale||k.indexOf('straehne')===0;
  if(koerper||strand){
    var L=koerper?FL.koerper:FL.straehne,ton=m0.color,tonL=Math.max(1e-4,0.2126*ton.r+0.7152*ton.g+0.0722*ton.b);
    if(schale){m.alphaTest=0.5;m.extensions=Object.assign({},m.extensions,{derivatives:true});}
    if(kleid)m.extensions=Object.assign({},m.extensions,{derivatives:true});
    m.onBeforeCompile=function(sh){
      sh.uniforms.uZeit=uZeit;
      var vk='uniform float uZeit;\nvarying vec3 vGeo;\n'+(schale?'attribute vec3 aSchale;\nattribute vec3 aWurzel;\nvarying vec3 vSchale;\nvarying vec3 vWurzel;\nvarying vec3 vKamm;\n':'')+(koerper?GLSL_RAUSCHEN:'')+(kleid?'attribute vec4 aKleid;\nvarying vec4 vKleid;\n':'');
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+vk).replace('#include <begin_vertex>','#include <begin_vertex>\nvGeo=position;'+(kleid?'vKleid=aKleid;':'')+(schale?'\nvSchale=aSchale;\nvWurzel=aWurzel;\nvKamm=position-aWurzel;vKamm-=normal*dot(vKamm,normal);':''));
      if(koerper)sh.vertexShader=sh.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\ntransformed+=objectNormal*snoise(transformed*'+gf(L.atem.freq)+'+uZeit*'+gf(L.atem.t)+')*'+gf(L.atem.amp)+';');
      var fk='varying vec3 vGeo;\n'+(schale?'varying vec3 vSchale;\nvarying vec3 vWurzel;\nvarying vec3 vKamm;\n':'')+(kleid?'varying vec4 vKleid;\n'+kleidGLSL():'');
      // die Locke über ihre Zelle (w10-figur): die Zellen der FS.nachbarn längs des Kamms reichen ihre Locke herüber — dieselbe Mathe wie
      // die Welt (stamm/studio-stoff.js fellSchale) und die Referenz tetrapoda `fellLocke`
      var lockeS=function(o){var z='floor(pS+kS*'+gf(o)+')';return 'zS='+z+';'+
        'h1=fract(sin(dot(zS,vec3('+gf(FS.hashA[0])+','+gf(FS.hashA[1])+','+gf(FS.hashA[2])+')))*'+gf(FS.hashA[3])+');'+
        'h2=fract(sin(dot(zS,vec3('+gf(FS.hashB[0])+','+gf(FS.hashB[1])+','+gf(FS.hashB[2])+')))*'+gf(FS.hashB[3])+');'+
        'mS=(vec3(h1,h2,fract((h1+h2)*'+gf(FS.hashC)+'))-0.5)*'+gf(FS.mitte)+';qS=pS-zS-0.5-mS;lS=dot(qS,kS);dS=sqrt((dot(qS,qS)-lS*lS)*'+gf(FS.strich)+'+lS*lS/'+gf(FS.strich)+');'+
        'hS=step(dS,rS)*step(tS,h1*'+gf(FS.endeSpanne)+'+'+gf(FS.ende)+');haarS=max(haarS,hS);'+
        // der Querschnitt (w20-haar-arm): der Ton der Locke dünnt vom Kern zur Kante auf den Unterton aus
        'querS=max(querS,hS*(1.0-smoothstep('+gf(FS.kern)+',1.0,dS/max(rS,1e-6))));';};
      var lockenS='';for(var oS=-FS.nachbarn;oS<=FS.nachbarn;oS++)lockenS+=lockeS(oS);
      var raster=schale?'\nfloat tS=vSchale.x;vec3 pS=vWurzel*(vSchale.z/'+gf(FS.locke)+');vec3 kS=vKamm/max(length(vKamm),1e-6);vec3 zS;float h1;float h2;vec3 mS;vec3 qS;float lS;float dS;float hS;float haarS=0.0;float querS=0.0;'+
        'float rS=sqrt(vSchale.y)*'+gf(FS.radius)+'*(1.0-tS*'+gf(FS.zulauf)+');'+lockenS+
        'float wolleS=step(tS,'+gf(FS.wolle)+')*step('+gf(FS.wolleAb)+',vSchale.y);'+
        // die Auflösung der Locke (w20-haar-arm, FS.aufloesung): ihre Breite in Pixeln blendet den Ton ein, darunter der mittlere Ton FS.mittel
        'float zeigS=smoothstep('+gf(FS.aufloesung[0])+','+gf(FS.aufloesung[1])+',sqrt(vSchale.y)*'+gf((FS.radius*(1-0.5*FS.zulauf)*2)/Math.sqrt(FS.strich))+'/max(max(length(dFdx(pS)),length(dFdy(pS))),1e-6))*(wolleS+(1.0-wolleS)*querS);'+
'diffuseColor.rgb*=mix('+gf(FS.mittel.ton)+',mix('+gf(FS.wurzel)+','+gf(FS.spitze)+',tS),zeigS);diffuseColor.a=max(haarS,wolleS);':'';
      var look='\nvec3 vdL=normalize(-vViewPosition);float ndvL=clamp(dot(normal,vdL),-1.0,1.0);float rimL=clamp(1.0-abs(ndvL),0.0,1.0);';
      if(koerper){var mf=L.microFur;look+='totalEmissiveRadiance+='+gv(L.rimFarbe)+'*pow(rimL,'+gf(L.rimPow)+')*'+gf(L.rimAmt)+'+'+gv(L.sheenFarbe)+'*pow(max(ndvL,0.0),'+gf(L.sheenPow)+')*'+gf(L.sheenAmt)+
        '+'+gv(mf.farbe)+'*pow(rimL,3.0)*step('+gf(mf.schwelle)+',fract(sin(dot(floor(vGeo.xz*'+gf(mf.dichte)+'),vec2('+gf(FS.hashA[0])+','+gf(FS.hashA[1])+')))*'+gf(FS.hashA[3])+'))*'+gf(mf.amt)+';';}
      else{/* ohne Vertex-Farbe ist der Ton der Anker selbst (die Welt füllt color mit mp.color): die Achse steht bei 1 */var sT=schale?'mix('+gf(FS.mittel.t)+',vSchale.x,zeigS)':!vc?'1.0':'clamp((dot(vColor,vec3(0.2126,0.7152,0.0722))/'+gf(tonL)+'-'+gf(L.wurzelAnker)+')/'+gf(Math.max(1e-3,1-L.wurzelAnker))+',0.0,1.0)';
        look+='float sTL='+sT+';totalEmissiveRadiance+='+gv(L.tipRimFarbe)+'*pow(rimL,'+gf(L.tipRimPow)+')*sTL+'+gv(L.specFarbe)+'*pow(max(ndvL,0.0),'+gf(L.specPow)+')*sTL*'+gf(L.specAmt)+';';}
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+fk).replace('#include <color_fragment>','#include <color_fragment>'+(kleid?'\ndiffuseColor.rgb=mix(diffuseColor.rgb,'+gv(__tetrapodaCore.KLEID_RASTER.tonLin)+',kleidFeld(vKleid)*vKleid.w);':'')+raster).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>'+look);
      if(koerper)sh.fragmentShader=sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','outgoingLight*=max(ndvL,0.0)*'+gf(L.wrap)+'+'+gf(1-L.wrap)+';\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );');
    };
    m.customProgramCacheKey=function(){return 'labor-welt-'+key;};
  }
  cache[key]=m;return m;
}
// DER GELENK-BAUM des Beipacks (die Welt: `_ofenAssembleAsset`): je Gelenk ein Knochen (die Haut bindet an ihn), benannt,
// in der Ruhe-Pose des Gusses.
function gelenkBaum(sk){var teile={},bones=Array.isArray(sk.skinJoints)&&sk.skinJoints.length>0,root=new THREE.Group();
  sk.joints.forEach(function(j){var b=bones?new THREE.Bone():new THREE.Group();b.name=j.name;teile[j.name]=b;});
  sk.joints.forEach(function(j){var b=teile[j.name];if(j.parent&&teile[j.parent])teile[j.parent].add(b);else if(j.name===sk.root)root.add(b);else(teile[sk.root]||root).add(b);b.position.fromArray(j.pos);b.quaternion.fromArray(j.quat);b.scale.fromArray(j.scale);});
  return {root:root,teile:teile};}
// EINE STUFE an den Baum: jedes Teil an sein Gelenk, jede Haut an die Knochen der FEINEN Stufe (die Grobstufe trägt dieselben
// Knochen — fehlt einer, bricht der Bau laut wie in der Welt).
function stufeAnlegen(lod,dials,baum,cache){
  var g=BAKERS_BY_KIND.kreatur(__tetrapodaCore,gattungAktiv,0,lod,dials),sk=g.userData.__skelett;
  if(!sk||!Array.isArray(sk.joints)||!sk.joints.length)throw new Error('Labor: der Ofen-Guss L'+lod+' trägt kein Skelett (fail-closed)');
  if(!baum)baum=gelenkBaum(sk);
  var liste=[];
  g.children.slice().forEach(function(m0){var geo=m0.geometry,skin=!!geo.attributes.skinIndex,mat=laborStoff(m0.material,geo,skin,cache);
    var n=skin?new THREE.SkinnedMesh(geo,mat):new THREE.Mesh(geo,mat),j=baum.teile[m0.userData.__assetJoint];
    if(!j)throw new Error('Labor: das Gelenk '+m0.userData.__assetJoint+' fehlt dem Baum (fail-closed)');
    n.userData.__seh=m0.material.userData.__seh;n.userData.__klasse=m0.material.userData.__klasse;n.receiveShadow=true;j.add(n);liste.push(n);});
  baum.root.updateMatrixWorld(true);
  var namen=Array.isArray(sk.skinJoints)?sk.skinJoints:[],bones=namen.map(function(nm){if(!baum.teile[nm])throw new Error('Labor: der Knochen '+nm+' der Stufe '+lod+' fehlt der feinen (fail-closed)');return baum.teile[nm];});
  liste.forEach(function(n){if(n.isSkinnedMesh)n.bind(new THREE.Skeleton(bones),n.matrixWorld.clone());});
  return {baum:baum,sk:sk,liste:liste};
}
// DAS MASS (tetrapoda `gestaltMass`, gtx-reh-gestalt): die Haut der feinen Stufe in ihrer Bind-Lage (dieselbe, die die Welt zeichnet;
// die Lesart von stamm `_beinQuerLeib`), die Gelenke aus den inversen Bind-Matrizen, der Kopf aus den starren Kopf-Häuten — neben dem
// Band der Art (GESTALT_BAND, die Referenz mit Zahl), live in der Tafel „Maß“; `window.gestaltMassJetzt()` reicht es dem Studio-Griff.
var massJetzt=null;
// DER KEIL DES KOPFS (die Haut-Ecken des Kopfs, Welt-Lage, die Nase vorn in z): Scheiben quer zur Länge L (± 0,02 L) — `keil` die
// Höhe 0,1 L hinter der Nasenspitze ÷ die Höhe am Auge, `wange` der größte Überstand der halben Breite über die Sehne Auge → Nase
// ÷ die Breite am Auge, `unterlinie` der größte Durchhang der Unterlinie unter ihre Sehne ÷ die Höhe am Auge (der Keil: beide 0).
function kopfKeil(Z,kv,zA,zN,L){var xa=Infinity,xb=-Infinity,i;for(i=0;i<kv.length;i+=3){xa=Math.min(xa,kv[i]);xb=Math.max(xb,kv[i]);}
  var xc=(xa+xb)/2,sch=function(z){var y0=Infinity,y1=-Infinity,w=0;for(var j=0;j<kv.length;j+=3)if(Math.abs(kv[j+2]-z)<0.02*L){y0=Math.min(y0,kv[j+1]);y1=Math.max(y1,kv[j+1]);w=Math.max(w,Math.abs(kv[j]-xc));}return {h:y1-y0,lo:y0,w:w};};
  var a=sch(zA),e=zN-0.08*L,b=sch(e),N=16,wa=0,ua=0;
  for(i=1;i<N;i++){var t=i/N,s=sch(zA+(e-zA)*t);wa=Math.max(wa,s.w-(a.w+(b.w-a.w)*t));ua=Math.max(ua,(a.lo+(b.lo-a.lo)*t)-s.lo);}
  Z.keil=sch(zN-0.1*L).h/a.h;Z.wange=wa/(2*a.w);Z.unterlinie=ua/a.h;}
function massLesen(s0,minY){
  var K=__tetrapodaCore,haut=null,schale=null,kz0=Infinity,kz1=-Infinity,nase=-Infinity,aug=[0,0],v=new THREE.Vector3(),kv=[];
  s0.liste.forEach(function(n){var nm=n.parent&&n.parent.name,pa=n.geometry.attributes.position,k=n.userData.__klasse;
    if(n.isSkinnedMesh&&!n.geometry.attributes.aSchale&&(!haut||pa.count>haut.geometry.attributes.position.count))haut=n;
    if(n.geometry.attributes.aSchale&&(!schale||pa.count>schale.geometry.attributes.position.count))schale=n;
    if((nm==='headGroup'||nm==='jawGroup')&&k==='fell'||k==='nase'||k==='tierauge')for(var i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(n.matrixWorld);
      if(k==='fell'){kz0=Math.min(kz0,v.z);kz1=Math.max(kz1,v.z);kv.push(v.x,v.y,v.z);}else if(k==='nase')nase=Math.max(nase,v.z);else{aug[0]+=v.z;aug[1]++;}}});
  if(!haut)throw new Error('Labor: die Stufe trägt keine Haut (fail-closed)');
  // die Bind-Lage einer Haut (Haut und Fell-Schalen: dieselbe Ruhe, in der der Kern misst)
  var bind=function(h){var pa=h.geometry.attributes.position,e=(h.bindMatrix||h.matrixWorld).elements,R=new Float64Array(pa.count*3);
    for(var i=0;i<pa.count;i++){var x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i);for(var q=0;q<3;q++)R[3*i+q]=e[q]*x+e[4+q]*y+e[8+q]*z+e[12+q];}return R;};
  var Q=bind(haut);
  var sk=haut.skeleton,M=new THREE.Matrix4(),lage=function(nm){var b=s0.baum.teile[nm],j=b?sk.bones.indexOf(b):-1;if(j<0)return null;var m=M.copy(sk.boneInverses[j]).invert().elements;return [m[12],m[13],m[14]];};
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
function disposeAnimal(){if(!gestalt)return;scene.remove(gestalt.root);gestalt.root.traverse(function(o){if(o.isMesh){o.geometry.dispose();o.material.dispose();}});gestalt=null;wolf=null;leib=null;tierBaum=null;}
// DER STUFEN-SCHALTER (die Welt-Regel `_gelenkStufe`): DIE STUFE AM AUGE (foundry-core `LOD_AUGE`, E3) — die Grenze ist der Fehler
// der Grobstufe (Tafel-Zeile `kreatur`, 0,0437 m) am Schirm, der zeichnet (Zeilen des Zeichenpuffers, Sichtfeld der Kamera), die Wahl
// mit Hysterese die EINE der Welt (`stufe`). Bis hier hielt das Labor `ab: 35` m aus seinem Buch daneben, die Welt wechselte an
// 31 m (Schirm 1080, 75°) — und das Labor-Fernrohr (32°) zeigte die Grobstufe schon, wo sie am Schirm 2,7-fach sichtbar ist. L1 wirft
// immer als Zwilling. r128 prüft den Wurf gegen die Ebenen der HAUPT-Kamera (WebGLShadowMap), eine Schatten-Ebene wie in der
// Welt (r184) wirft hier nicht: der Zwilling zeichnet nah ohne Farbe und Tiefe, sein Tiefen-Stoff wirft. Wählbar: auto · L0 · L1.
var _sp=new THREE.Vector3(),LA=__terrainCore.LOD_AUGE,LT=LA.tafel(null);
var _sg=null;
function stufeGrenzen(){var z=renderer.domElement.height,fov=camera.fov;if(_sg&&_sg.z===z&&_sg.fov===fov)return _sg.G;
  var f=LA.brennweite(LT,z,fov);
  _sg={z:z,fov:fov,G:LA.grenzen(LT,STUFEN,BZ,false,0,function(s){return LA.wechsel(LT,'kreatur',s,1,f,fov,undefined,null);})};return _sg.G;}
function stufeSchalten(){if(!gestalt)return;var fern,G=stufeGrenzen();
  if(stufeWahl==='auto'){wolf.getWorldPosition(_sp);var cur=gestalt.istFern==null?NaN:gestalt.istFern?1:0;fern=LA.stufe(camera.position.distanceTo(_sp),cur,G,leib.scale.x||1)===1;}
  else fern=stufeWahl==='1';
  var el=document.getElementById('stufeIst'),tx='zeigt L'+(fern?1:0)+' · Grenze '+Math.round(G.grenzen[0].ab*(leib.scale.x||1))+' m';if(el&&el.textContent!==tx)el.textContent=tx;
  if(fern===gestalt.istFern)return;gestalt.istFern=fern;
  gestalt.l0.forEach(function(m){m.visible=!fern;});gestalt.m1.forEach(function(mt){mt.colorWrite=fern;mt.depthWrite=fern;});}
function laborStufe(){return gestalt?(gestalt.istFern?1:0):null;}
/* DIE HÜLLE (K41): die fünf allometrischen Dials leben in T (geschrieben vom EINEN Generator aus PARAMS_BY_KIND.kreatur), nie im DOM. */
var T={},regler=null,sitz=null,kosten=null,gattungAktiv='wolf';
function deriveParams(){/* ULTRAGUSS U4: die Allometrie wohnt im Gesetzbuch (__tetrapodaCore.deriveTierParams) — die Shell reicht die Dials (samt der Schwere der Welt), ruft das EINE Gesetz. */return __tetrapodaCore.deriveTierParams(dialsJetzt());}
function buildAnimal(){
  disposeAnimal();P=deriveParams();
  var dials=dialsJetzt(),cache={};
  // DIE GRÖSSE DES ALTERS (tetrapoda JUNG_GESTALT, Labor = Welt: die Welt trägt das Jungtier in der Größe seines Rumpfs) — Kalb und
  // Alttier stehen im selben Maßstab
  var MJa=MJ*(__tetrapodaCore.deriveTierParams(dials).jungRumpf||1);
  var s0=stufeAnlegen(STUFEN[0],dials,null,cache),s1=stufeAnlegen(STUFEN[1],dials,s0.baum,{}),teile=s0.baum.teile,m=s0.sk.masse||{};
  wolf=teile[s0.sk.root];
  H=m.H;sY=m.sY;hY=m.hY;sZ=m.sZ;hZ=m.hZ;lv=m.lv;by=m.by;tv=m.tv;bt=m.bt;
  // DIE SOHLE (die Welt: `_ofenAssembleAsset`): der Stand liest die Haut, nie die Fell-Schalen darunter.
  var sohle=new THREE.Box3();s0.liste.forEach(function(n){if(!n.geometry.attributes.aSchale)sohle.expandByObject(n);});
  var minY=Number.isFinite(sohle.min.y)?sohle.min.y:0;
  // DER BAUM DES LEIBS wie in der Welt (stamm `_tetrapodaSoulParts` → userData._tierBaum): die Bein-Maße des Kerns
  // (`tierBeinMass`, in der Ruhe der Vorlage vermessen), die Hüft-Höhe in Metern, der Schwanz
  massLesen(s0,minY);
  var bein=__tetrapodaCore.tierBeinMass(THREE,{teile:teile,root:s0.baum.root,minY:minY},MJa);
  tierBaum={teile:teile,tailSegs:(s0.sk.tailSegs||[]).map(function(nm){return teile[nm];}).filter(Boolean),f:MJa,
    beinL:(new THREE.Vector3().setFromMatrixPosition(teile.legHL.matrixWorld).y-minY)*MJa,bein:bein};
  // DIE HÜLLE DES LEIBS (die Welt: `_leibHuelle`): die Gestalt × meterJeEinheit, die Sohle auf dem Boden
  var huelle=new THREE.Group();huelle.scale.setScalar(MJa);huelle.position.y=-minY*MJa;huelle.add(s0.baum.root);
  leib=new THREE.Group();leib.add(huelle);leib.userData._tierBaum=tierBaum;laborUhr=0;aktionTakt=0;
  // der Wurf: L0 wirft nach `schatten` der Zeile (1 = die Grobstufe ist ihr Zwilling), L1 mit ihrem Teil `wurf.seh`
  var z1=BZ[STUFEN[1]],seh=z1.wurf&&Array.isArray(z1.wurf.seh)?z1.wurf.seh:null;
  s0.liste.forEach(function(n){n.castShadow=BZ[STUFEN[0]].schatten===STUFEN[0];});
  s1.liste.forEach(function(n){n.castShadow=z1.schatten===STUFEN[1]&&(!seh||seh.indexOf(n.userData.__seh)>=0);});
  gestalt={root:leib,l0:s0.liste,l1:s1.liste,m1:s1.liste.map(function(n){return n.material;}).filter(function(mt,i,a){return a.indexOf(mt)===i;}),istFern:null};
  if(kosten){kosten.messen({traverse:function(f){s0.liste.forEach(f);}},STUFEN[0]);kosten.messen({traverse:function(f){s1.liste.forEach(f);}},STUFEN[1]);}
  scene.add(leib);leib.updateMatrixWorld(true);stufeSchalten();
  if(contactShadow){contactShadow.scale.setScalar(H*0.55*MJa);contactShadow.position.set(0,0.002,0);}
  folgen(0,0);
  var aug=camera.position.clone().sub(controls.target);controls.target.set(0,sY*0.38*MJa,0);camera.position.copy(controls.target).add(aug);controls.update();emo.set(emoMode);gangTakt(0);document.getElementById('loading').style.display='none';
}
function init(){
  // DIE HÜLLE (K41): Sitzung (Undo/Redo über T samt Gattung) + der EINE Generator + die Kosten-Leiste der Labor-Gestalt.
  sitz=AnazhHuelle.sitzung({werte:T,zustand:function(){return {gattung:gattungAktiv,markiert:!!document.querySelector("#presets button.active")};},zustandSetzen:function(z){gattungAktiv=z.gattung;gattungMarke(z.markiert?z.gattung:null);},anwenden:function(){buildAnimal();}});
  sitz.leiste(document.getElementById("sitzung"),{seed:false});
  // DIE ERKLÄRUNG (huelle3 7.12., Schöpfer: „heben wir alle aufs selbe niveau“): das Labor erklärt sich mit studio() an seinem eigenen
  // Zeichner (three r128 — die Bühne der Hülle ist r184); die Parameter des Kerns (PARAMS_BY_KIND.kreatur) sind die Regler des Kastens
  var STUDIO=AnazhHuelle.studio({welt:"tetrapoda",buehne:{renderer:function(){return renderer;}},kern:__tetrapodaCore,parameter:__tetrapodaCore.PARAMS_BY_KIND.kreatur,
    regler:{ort:document.getElementById("sliders"),werte:T,sitzung:sitz,gruppen:false,ruheMs:200,
      basis:function(){return gattungHier(gattungAktiv);},
      format:function(z,v){return z.id==="diet"?(v>0.7?"Carn":v>0.3?"Omni":"Herb"):z.id==="size"?(+v).toFixed(1):(+v).toFixed(2);},
      bei:function(){gattungMarke(null);},nachRuhe:function(){buildAnimal();}},
    // die zwei Sätze der Bewegung im selben Fach (huelle4 7.12.): der Gang (Tempo v̂, die Froude-Wurzel) und das Alter des Leibs
    saetze:{
      gang:{ort:document.getElementById("gang"),zeilen:[{id:"tempo",lab:"Tempo v̂ (Froude-Wurzel)",min:0,max:4,step:0.05,def:0}],werte:gangWerte,gruppen:false,ruheMs:0},
      alter:{ort:document.getElementById("alter"),zeilen:[{id:"alter",lab:"Alter (Jahre) — ab "+alterWerte.alter+" das Alttier",min:0,max:alterWerte.alter,step:0.05,def:alterWerte.alter}],werte:alterWerte,gruppen:false,ruheMs:200,nachRuhe:function(){buildAnimal();}}}});
  regler=STUDIO.regler;gangRegler=STUDIO.saetze.gang;alterRegler=STUDIO.saetze.alter;
  kosten=AnazhHuelle.kosten(document.getElementById("kosten"),{budget:BZ,stufen:STUFEN,renderer:function(){return renderer;},
    quelle:"gemessen an der gezeigten Gestalt = dem Welt-Guss (foundry-core BAKERS_BY_KIND.kreatur, dieselben Dials, Saat 0): L0 nah, L1 jenseits der Grenze am Schirm (foundry-core LOD_AUGE: der Fehler der Grobstufe ≤ 1 px, ± "+Math.round(BZ.hyst*100)+" %) und als Wurf"});
  scene=new THREE.Scene();scene.background=new THREE.Color(0x080604);camera=new THREE.PerspectiveCamera(32,innerWidth/innerHeight,0.1*MJ,200*MJ);camera.position.set(6*MJ,2*MJ,7*MJ);
  // DAS BILD DES LABORS wie die Welt (lebenszyklus#2): die letzte Stufe schreibt sRGB (IEC 61966-2-1; vorher zeigte sie die linearen
  // Werte — Braun 209,146,96 sah 166,77,33), ohne Kanten-Verstärker und Farbsaum (sie zogen um jeden hellen Fleck einen gelben Ring);
  // die Belichtung 0,5 hält das Braun des Fells, Creme steht unter 1 (vorher klippte der Fleck und las grau), Bloom erst ab 0,95.
  renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(devicePixelRatio);if(THREE.sRGBEncoding!==undefined)renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.5;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.appendChild(renderer.domElement);
  try{var c=document.createElement('canvas');c.width=256;c.height=256;var x=c.getContext('2d');var g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#ccaa88');g.addColorStop(0.5,'#443322');g.addColorStop(1,'#0a0805');x.fillStyle=g;x.fillRect(0,0,256,256);var t=new THREE.CanvasTexture(c);var p=new THREE.PMREMGenerator(renderer);scene.environment=p.fromEquirectangular(t).texture;t.dispose();}catch(e){}
  scene.add(new THREE.HemisphereLight(0xffeecc,0x332211,0.45));var key=keyLicht=new THREE.DirectionalLight(0xffd8a0,3.5);key.position.set(6*MJ,8*MJ,4*MJ);scene.add(key.target);key.castShadow=true;key.shadow.mapSize.width=2048;key.shadow.mapSize.height=2048;key.shadow.bias=-0.0001;key.shadow.camera.left=-8*MJ;key.shadow.camera.right=8*MJ;key.shadow.camera.top=8*MJ;key.shadow.camera.bottom=-8*MJ;key.shadow.camera.near=0.5*MJ;key.shadow.camera.far=30*MJ;scene.add(key);var rimL=new THREE.DirectionalLight(0x5588ff,1.4);rimL.position.set(-5,4,-5);scene.add(rimL);var fill=new THREE.DirectionalLight(0xaa7744,0.7);fill.position.set(0,2,-8);scene.add(fill);var goldBack=new THREE.DirectionalLight(0xff8833,0.5);goldBack.position.set(-3,3,8);scene.add(goldBack);
  var gC=document.createElement('canvas');gC.width=gC.height=512;var gx=gC.getContext('2d');var gg=gx.createRadialGradient(256,256,40,256,256,250);gg.addColorStop(0,'#1a1610');gg.addColorStop(0.4,'#0d0a07');gg.addColorStop(1,'#050302');gx.fillStyle=gg;gx.fillRect(0,0,512,512);var gTex=new THREE.CanvasTexture(gC);var groundMat=new THREE.MeshStandardMaterial({map:gTex,roughness:0.96,metalness:0});groundMesh=new THREE.Mesh(new THREE.CircleGeometry(20*MJ,64),groundMat);groundMesh.rotation.x=-Math.PI/2;groundMesh.position.y=-0.002;groundMesh.receiveShadow=true;scene.add(groundMesh);
  var csGeo=new THREE.CircleGeometry(1,48);var csMat=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.35,depthWrite:false});contactShadow=new THREE.Mesh(csGeo,csMat);contactShadow.rotation.x=-Math.PI/2;contactShadow.position.y=0.001;scene.add(contactShadow);
  composer=new THREE.EffectComposer(renderer);composer.addPass(new THREE.RenderPass(scene,camera));composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),0.35,0.4,0.95));fxaa=new THREE.ShaderPass(THREE.FXAAShader);fxaa.uniforms['resolution'].value.set(1/innerWidth,1/innerHeight);composer.addPass(fxaa);
  var cine={uniforms:{tDiffuse:{value:null},time:{value:0}},vertexShader:['varying vec2 vUv;','void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}'].join('\n'),fragmentShader:['uniform sampler2D tDiffuse;','uniform float time;','varying vec2 vUv;','float random(vec2 st){return fract(sin(dot(st.xy,vec2(12.9898,78.233)))*43758.5453123);}','void main(){vec2 uv=vUv;float dist=length(uv-0.5);vec3 color=texture2D(tDiffuse,uv).rgb;color*=smoothstep(1.2,0.1,dist*1.3);gl_FragColor=LinearTosRGB(vec4(color,1.0));gl_FragColor.rgb+=random(uv+time)*0.03-0.015;}'].join('\n')};cinePass=new THREE.ShaderPass(cine);cinePass.renderToScreen=true;composer.addPass(cinePass);
  controls=new THREE.OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=3*MJ;controls.maxDistance=80*MJ;controls.autoRotateSpeed=0.8;clock=new THREE.Clock();buildAnimal();
  document.querySelectorAll('#presets button').forEach(function(b){b.addEventListener('click',function(){sitz.schritt(function(){gattungMarke(b.dataset.p);var p=gattungHier(b.dataset.p);weltZeile();regler.setzen({size:p.size,neck:p.neck,leg:p.leg,diet:p.diet,build:p.build},true);buildAnimal();});});});
  document.querySelectorAll('#stufen button').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('#stufen button').forEach(function(b2){b2.classList.toggle('active',b2===b);});stufeWahl=b.dataset.s;stufeSchalten();});});
  document.querySelectorAll('#emotions button').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('#emotions button').forEach(function(b2){b2.classList.remove('active');});b.classList.add('active');emoMode=b.dataset.e;emo.set(emoMode);});});
  // DAS FENSTER IN DEN KERN (die EINE Matrix-Tafel der Hülle, dieselbe im Körper-Studio): die Phasen des Leibs, die Pfoten,
  // das Lot der Rumpf-Wurzel über der Stützfläche der stehenden Pfoten
  matrixTafel=AnazhHuelle.matrix({ziel:document.body,quelle:'tetrapoda tierPose — der Leib der Welt',lesen:function(){
    if(!tierBaum||!tierBaum._gang||!wolf)return null;var g=tierBaum._gang,Tt=tierBaum.teile,f=[];
    [Tt.flP,Tt.frP,Tt.hlP,Tt.hrP].forEach(function(p){p.getWorldPosition(_fp);f.push([_fp.x,_fp.z]);});
    wolf.getWorldPosition(_fp);
    return {glieder:Object.keys(Tt).length,art:g.art,S:g.S,tast:g.tast,phasen:g.ph,fuesse:f,namen:['VL','VR','HL','HR'],schwerpunkt:[_fp.x,_fp.z],gier:leib.rotation.y,meterJe:1};}});
  animate();
}
function gattungMarke(g){gattungAktiv=g||gattungAktiv;document.querySelectorAll('#presets button').forEach(function(b){b.classList.toggle('active',!!g&&b.dataset.p===g);});}
// DIE KLEINTIERE DER WELT (leben.tiere.arten S1, 05.12. — Labor = Welt): die Forelle, der Singvogel und die Hummel in DER
// Gestalt, die der Pool der Welt zeichnet (tetrapoda `kleintierGestalt` mit den Zahlen ihres Gesetzes, wie stamm `_kleintierGeo`),
// die Forelle in ihrer Körperwelle bei der Phase phi (je Ecke `fischBiege` — dieselbe Formel, die der Stoff der Welt rechnet).
// Die Bühne: nebeneinander über dem Boden (Forelle x −0,45 m, Amsel-Männchen 0, Hummel +0,3 m, je 0,15 m hoch; das Weibchen
// 0,5 m dahinter; die Rauheit des Gesetzes wie der Stoff der Welt), der Leib des Labors
// tritt beiseite (aus = false holt ihn zurück). Liefert das Maß: Fulton K der Forelle, Dreiecke je Art, Spannweite ÷ Länge.
var kleintiere=null;
function kleintierBuehne(o){
  o=o||{};var K=__tetrapodaCore,F=K.FISCH_GESETZ,V=K.VOGEL_GESETZ.leib,B=K.BESTAEUBER_GESETZ.leib;
  if(kleintiere){scene.remove(kleintiere);kleintiere.traverse(function(n){if(n.geometry)n.geometry.dispose();});kleintiere=null;}
  if(leib)leib.visible=o.aus===false;
  if(o.aus===false)return null;
  var phi=o.phi===undefined?1.2:+o.phi,L=F.leib.groesse[2],bk=[0,0],mass={};
  // das Kleid wie der Stoff der Welt: die Farbe je Ecke (sRGB → linear), das zweite Kleid (weib: farbeW), die Deckung je Ecke
  // (die Hummel-Flügel durchscheinend), die Tupfen der Forelle über u = ½ − z/L und dem Winkel um die Achse (fischTupfen)
  var tupf=null;
  function tupfKarte(){
    if(tupf)return tupf;var t=K.fischTupfen(F),d=new Uint8Array(t.rgba.length),cl=new THREE.Color();
    for(var i=0;i<d.length;i+=4){cl.setRGB(t.rgba[i]/255,t.rgba[i+1]/255,t.rgba[i+2]/255).convertSRGBToLinear();d[i]=cl.r*255;d[i+1]=cl.g*255;d[i+2]=cl.b*255;d[i+3]=t.rgba[i+3];}
    tupf=new THREE.DataTexture(d,t.breite,t.hoehe,THREE.RGBAFormat);tupf.magFilter=tupf.minFilter=THREE.LinearFilter;tupf.wrapT=THREE.RepeatWrapping;tupf.needsUpdate=true;return tupf;}
  function mesh(g,rau,biege,weib){
    var p=g.lage.slice(),n=g.normale.slice(),q=weib?g.farbeW:g.farbe,c=new Float32Array(4*p.length/3),col=new THREE.Color(),durch=false;
    for(var i=0;i<p.length;i+=3){
      if(biege){K.fischBiege(0.5-p[i+2]/L,phi,F,bk);p[i]+=bk[0]*L;var cs=1/Math.sqrt(1+bk[1]*bk[1]),sn=bk[1]*cs,nx=n[i],nz=n[i+2];n[i]=nx*cs+nz*sn;n[i+2]=nz*cs-nx*sn;}
      col.setRGB(q[i],q[i+1],q[i+2]).convertSRGBToLinear();var k=4*i/3;c[k]=col.r;c[k+1]=col.g;c[k+2]=col.b;c[k+3]=g.deckung[i/3];durch=durch||g.deckung[i/3]<1;}
    var geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));geo.setAttribute('normal',new THREE.BufferAttribute(n,3));
    geo.setAttribute('color',new THREE.BufferAttribute(c,4));geo.setIndex(new THREE.BufferAttribute(g.index,1));
    var mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:rau,metalness:0,transparent:durch,depthWrite:true});
    if(biege){geo.setAttribute('lok',new THREE.BufferAttribute(g.lage,3));var tx=tupfKarte();
      mat.onBeforeCompile=function(sh){sh.uniforms.tupf={value:tx};
        sh.vertexShader='attribute vec3 lok;\nvarying vec3 vLok;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLok=lok;');
        sh.fragmentShader='uniform sampler2D tupf;\nvarying vec3 vLok;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec4 tp=texture2D(tupf,vec2(0.5-vLok.z/'+L.toFixed(4)+',atan(vLok.x,vLok.y)/6.2831853+0.5));diffuseColor.rgb=mix(diffuseColor.rgb,tp.rgb,tp.a);');};}
    var m=new THREE.Mesh(geo,mat);m.castShadow=true;return m;}
  kleintiere=new THREE.Group();
  var gf=K.kleintierGestalt(F.leib.gestalt,L,F.leib.farbe,null),gv=K.kleintierGestalt(V.gestalt,1,V.gestalt.rumpfe[0].farbe,V.fluegel),gh=K.kleintierGestalt(B.gestalt,B.groesse[2],B.farbe,null);
  var fisch=mesh(gf,F.leib.gestalt.rau,true),vogel=mesh(gv,V.gestalt.rau,false),weibchen=mesh(gv,V.gestalt.rau,false,true),hummel=mesh(gh,B.gestalt.rau,false);
  fisch.position.set(-0.45,0.15,0);fisch.rotation.y=Math.PI/2;vogel.position.set(0,0.15,0);vogel.rotation.y=Math.PI/2;weibchen.position.set(0,0.15,-0.5);weibchen.rotation.y=Math.PI/2;hummel.position.set(0.3,0.15,0);hummel.rotation.y=Math.PI/2;
  kleintiere.add(weibchen);
  kleintiere.add(fisch,vogel,hummel);scene.add(kleintiere);
  // das Volumen der Forelle (Divergenz-Satz über ihre geschlossene Gestalt) × ρ → Fulton K = 100·W/L³ [g, cm]
  var P=gf.lage,I=gf.index,v=0;for(var j=0;j<I.length;j+=3){var a=3*I[j],b=3*I[j+1],d=3*I[j+2];v+=(P[a]*(P[b+1]*P[d+2]-P[b+2]*P[d+1])-P[a+1]*(P[b]*P[d+2]-P[b+2]*P[d])+P[a+2]*(P[b]*P[d+1]-P[b+1]*P[d]))/6;}
  var W=v*K.MASSSTAB.dichteKgM3*1000;
  mass.fischK={wert:+(100*W/Math.pow(L*100,3)).toFixed(3),band:[0.9,1.3]};
  mass.fischTris=gf.tris;mass.vogelTris=gv.tris;mass.hummelTris=gh.tris;
  mass.spannweite={wert:+(new THREE.Box3().setFromObject(vogel).getSize(new THREE.Vector3()).z/0.22).toFixed(2),band:[1.4,1.5]};
  return mass;
}
window.kleintierBuehne=kleintierBuehne;
function animate(){
  requestAnimationFrame(animate);if(!wolf||!leib)return;var t=clock.getElapsedTime(),dt=1/60;uZeit.value=t;cinePass.uniforms.time.value=t;controls.autoRotate=(emoMode==='showcase');
  // DER LEIB GEHT (tetrapoda tierPose, der Takt der Welt): die Kamera, das Licht, der Boden und der Kontakt-Schatten folgen ihm
  gangTakt(dt);
  if(matrixTafel)matrixTafel.zeichne();
  fxaa.uniforms['resolution'].value.set(1/innerWidth,1/innerHeight);controls.update();stufeSchalten();composer.render();
}
addEventListener('resize',function(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);});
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
            return { THREE: THREE, renderer: renderer, scene: scene, kamera: camera };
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
            var ov = {},
                pop = gattungHier(gattungAktiv);
            __tetrapodaCore.PARAMS_BY_KIND.kreatur.forEach(function (z) {
                if (T[z.id] !== pop[z.id]) ov[z.id] = T[z.id];
            });
            return { kind: "kreatur", preset: gattungAktiv, seed: 0, ov: ov };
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