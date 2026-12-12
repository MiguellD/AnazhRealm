#!/usr/bin/env node
// ════════════════════════════════════════════════════════════════════
// PRÜFSTAND · AUFZUG — prüft den Kern fachwerk-core.js AUFZUG (B24), nicht mehr die Seite.
// Der Kern ist die Seite artifacts/entwurf/aufzug wörtlich (KERN + ZUSTAND); --von <index.html>
// legt die Seite daneben: derive + evalLehren der 6 Formen Kern ↔ Seite, max |Δ| ≤ 1e-3.
// GEMESSEN statt behauptet · Exit ≠ 0 bei jedem Bruch → Regressions-Gate.
//   T1 Normanker EN 81-20 Tab. 6      T5 Schwellenspalt (EN 5.4.4)
//   T2 Presets × Lehren               T6 Tableau-Fenster (EN 81-70)
//   T3 Licht-Matrix (EN 5.4.10.1)     T7 Folgekamera-Invarianz
//   T4 Atmung beidseitig (EN 5.4.9)   T8/T9 Handlauf · Wenden/Rücksicht
// ════════════════════════════════════════════════════════════════════
import {readFileSync,existsSync} from 'fs';
import {fileURLToPath} from 'url';
import {dirname,join} from 'path';
import {createRequire} from 'module';
const here=dirname(fileURLToPath(import.meta.url));
const require=createRequire(import.meta.url);
const K=require(join(here,'../../../scripts/lib/welt-boot.cjs')).studioKern('fachwerk-core.js','__fachwerkCore').AUFZUG;
if(!K)throw new Error('fachwerk-core.js trägt kein AUFZUG');
function seite(pfad){const src=readFileSync(pfad,'utf8');
  function slice(a,b){const i=src.indexOf(a),j=src.indexOf(b);
    if(i<0||j<=i)throw new Error('Marker fehlt: '+a+' … '+b);
    return src.slice(i,j);}
  return (new Function(slice('// ─KERN·BEGINN─','// ─KERN·ENDE─')+'\n'+slice('// ─ZUSTAND·BEGINN─','// ─ZUSTAND·ENDE─')+'\nreturn{derive,evalLehren,P,PRESETS,CULTURES};'))();}

let fails=0,checks=0;
function ok(cond,msg){checks++;if(!cond){fails++;console.log('  ✗ FAIL  '+msg);}else console.log('  ✓ '+msg);}
function cfg(preset){const p=Object.assign({},K.P,K.PRESETS[preset]);
  Object.assign(p,K.CULTURES[p.kultur]);                      // applyKultur des UI, nachgebildet
  return p;}
const NEU=['hoehe','licht','handlauf','cop','wende','luft','biege','seilsich','bauraum'];  // die sechs neuen/fusionierten Lehren
const SAUBER=['Personenlift','Panorama','Express'];           // müssen VOLL grün sein
// Homelift (Grube, EN 81-21), Bettenlift & Autoaufzug (Proportion/Tür = Lastenformat)
// sitzen BEWUSST außerhalb einzelner Alt-Lehren — der Richter urteilt gegen erklärte Absicht.

console.log('── T1 · NORMANKER — EN 81-20 Tab. 6, exakte Stützstellen ──');
ok(Math.abs(K.AmaxEN(450)-1.30)<1e-9,'AmaxEN(450)  = 1,30 m²');
ok(Math.abs(K.AmaxEN(630)-1.66)<1e-9,'AmaxEN(630)  = 1,66 m²');
ok(Math.abs(K.AmaxEN(1000)-2.40)<1e-9,'AmaxEN(1000) = 2,40 m²');
ok(Math.abs(K.AmaxEN(2500)-5.00)<1e-9,'AmaxEN(2500) = 5,00 m²');
ok(K.AmaxEN(700)>1.66&&K.AmaxEN(700)<1.90,'Interpolation monoton (700 kg → '+K.AmaxEN(700).toFixed(3)+')');

console.log('\n── T2 · PRESETS × LEHREN — neue Lehren nirgends FAIL · Kernpresets voll grün ──');
for(const name in K.PRESETS){const res=K.evalLehren(cfg(name));
  const failNeu=res.filter(r=>r.st==='fail'&&NEU.indexOf(r.L.id)>=0);
  const failAlt=res.filter(r=>r.st==='fail'&&NEU.indexOf(r.L.id)<0).map(r=>r.L.id);
  const warns=res.filter(r=>r.st==='warn').map(r=>r.L.id);
  ok(failNeu.length===0,name.padEnd(12)+'neue Lehren 0×fail'
    +(failAlt.length?'  [Absicht ausserhalb: '+failAlt.join(',')+']':'')
    +(warns.length?'  (warn: '+warns.join(',')+')':''));
  if(SAUBER.indexOf(name)>=0)ok(res.every(r=>r.st!=='fail'),name.padEnd(12)+'VOLL fail-frei ('+res.filter(r=>r.st==='pass').length+'/'+res.length+' pass)');
  for(const r of failNeu)console.log('      → '+r.L.id+' = '+r.v.toFixed(3));}

console.log('\n── T3 · LICHT — E ≥ 100 lx für JEDE Decke auf JEDEM Preset (EN 5.4.10.1) ──');
const decken=['spots','voute','linie','raster','licht','himmel'];
for(const name in K.PRESETS){const row=[];let allOk=true;
  for(const dk of decken){const p=cfg(name);p.decke=dk;const D=K.derive(p);
    row.push(dk+':'+String(Math.round(D.lux)).padStart(3));if(D.lux<100)allOk=false;}
  ok(allOk,name.padEnd(12)+row.join('  '));}

console.log('\n── T4 · ATMUNG — unten UND oben je ≥ 1 % von A (EN 5.4.9), aus den Geometrie-Konstanten ──');
for(const name in K.PRESETS){const D=K.derive(cfg(name));
  ok(D.vent.unten>=D.vent.soll&&D.vent.oben>=D.vent.soll,
    name.padEnd(12)+'↓'+String(Math.round(D.vent.unten*1e4)).padStart(4)+' cm²  ↑'
    +String(Math.round(D.vent.oben*1e4)).padStart(4)+' cm²  Soll '+String(Math.round(D.vent.soll*1e4)).padStart(4)+' cm²');}

console.log('\n── T5 · SCHWELLENSPALT — 30 mm, rückwärts aus max. 35 mm (EN 5.4.4) ──');
for(const name in K.PRESETS){const D=K.derive(cfg(name));
  ok(Math.abs(D.spalt-0.030)<1e-9&&D.spalt<=0.035,name.padEnd(12)+(D.spalt*1000).toFixed(0)+' mm');}

console.log('\n── T6 · TABLEAU — oberster Knopf im Fenster 0,90–1,20 m für 2…12 Etagen (EN 81-70) ──');
{let allOk=true;const tops=[];
 for(let n=2;n<=12;n++){const p=cfg('Personenlift');p.etagen=n;const D=K.derive(p);
   tops.push(n+'→'+D.copTop.toFixed(2));if(D.copTop>1.20+1e-9||D.copTop<0.90)allOk=false;}
 ok(allOk,tops.join('  '));}

console.log('\n── T7 · FOLGEKAMERA — starres Folgen: Nutzer-Offset bleibt EXAKT, Ziel wird erreicht ──');
{let cam={x:5.2,y:3.1,z:7.7},tgt={x:0.4,y:2.0,z:0.3},fol={x:0,y:2.0,z:0.3};
 const off0={x:cam.x-tgt.x,y:cam.y-tgt.y,z:cam.z-tgt.z};
 let ziel={x:0,y:2.0,z:0.3},maxDev=0;
 for(let s=0;s<600;s++){if(s===60)ziel={x:0,y:14.6,z:0.3};                  // Kabine fährt 12,6 m
   const r=K.folgeSchritt(cam,tgt,fol,ziel,1/60);fol=r.fol;cam=r.cam;tgt=r.tgt;
   const d=Math.max(Math.abs(cam.x-tgt.x-off0.x),Math.abs(cam.y-tgt.y-off0.y),Math.abs(cam.z-tgt.z-off0.z));
   if(d>maxDev)maxDev=d;}
 ok(maxDev<1e-9,'Offset-Drift über 600 Frames: '+maxDev.toExponential(2)+'  (Soll < 1e-9)');
 ok(Math.abs(fol.y-14.6)<0.01,'Konvergenz: fol.y = '+fol.y.toFixed(3)+'  (Soll 14,600)');}

console.log('\n── T8 · HANDLAUF — Default trifft das EN-81-70-Fenster (900 ± 25 mm) ──');
{const r=K.evalLehren(cfg('Personenlift')).find(x=>x.L.id==='handlauf');
 ok(r.st==='pass'&&Math.abs(r.v-0.90)<1e-9,'handlaufH = '+r.v.toFixed(3)+' m → '+r.st);}

console.log('\n── T9 · WENDEN / RÜCKSICHT — Spiegel-, Glas- und Durchlader-Logik (EN 81-70) ──');
{const a=K.evalLehren(cfg('Panorama')).find(x=>x.L.id==='wende');
 ok(Math.abs(a.v-1.0)<1e-9&&a.st==='pass','Panorama: Glaswand ersetzt den Spiegel → 1,00 pass');
 const b=K.evalLehren(cfg('Autoaufzug')).find(x=>x.L.id==='wende');
 ok(b.v===1.25&&b.st==='pass','Autoaufzug (Durchlader): befreit → 1,25 pass');
 const c=K.evalLehren(cfg('Homelift')).find(x=>x.L.id==='wende');
 ok(Math.abs(c.v-1.0)<1e-9&&c.st==='pass','Homelift: Spiegel gibt Rücksicht → 1,00 pass');
 const p=cfg('Homelift');p.spiegel='kein';const d=K.evalLehren(p).find(x=>x.L.id==='wende');
 ok(d.st==='fail'&&d.v<1.0,'Homelift OHNE Spiegel: ehrlich '+d.v.toFixed(3)+' → '+d.st);}

console.log('── T10 · TRAGMITTEL — Biegegesetz D/d je Medium, über alle 6 Presets ──');
for(const art of['stahl','riemen','aramid']){
  let alle=true,zeile=[];
  for(const name in K.PRESETS){const p=cfg(name);p.tragmittel=art;
    const D=K.derive(p),be=K.evalLehren(p).find(r=>r.L.id==='biege');
    if(be.st!=='pass'||D.trag.rTreib<D.trag.minD/2-1e-12)alle=false;
    if(name==='Personenlift')zeile=[D.trag.n,(D.trag.rTreib*1000).toFixed(0),be.v.toFixed(2)];}
  ok(alle,art.padEnd(8)+'biege=pass auf allen 6 Presets · Personenlift: '+zeile[0]+'× · rTreib '+zeile[1]+' mm · D/d '+zeile[2]);}
console.log('── T11 · KOMPENSATION — Pflicht genau dort, wo die Förderhöhe sie verlangt ──');
{let okk=true,txt=[];
 for(const name in K.PRESETS){const D=K.derive(cfg(name));
   if(D.komp.ja!==(name==='Express'))okk=false;
   txt.push(name+':'+(D.komp.ja?'JA':'—'));}
 ok(okk,'komp.ja ⇔ H>28 m: '+txt.join(' · '));}
console.log('── T12 · BAURAUM — 2:1-Totpunktstrang: Lehre wird rot im engen Schacht, heilt mit der Tiefe ──');
{const eng=cfg('Personenlift');eng.aufhaengung=2;eng.ggwLage='hinten';
 const wA=K.evalLehren(eng).find(r=>r.L.id==='bauraum');
 const weit=Object.assign({},eng);weit.schachtT=eng.schachtT+1.2;
 const wB=K.evalLehren(weit).find(r=>r.L.id==='bauraum');
 ok(wA.st==='fail'&&wB.st==='pass'&&wB.v>wA.v,
   'hinten: st=1,90 → '+wA.v.toFixed(2)+' ('+wA.st+') · st=3,10 → '+wB.v.toFixed(2)+' ('+wB.st+') — Tiefe heilt');
 const sA=cfg('Personenlift');sA.aufhaengung=2;sA.ggwLage='seitlich';
 const vA=K.evalLehren(sA).find(r=>r.L.id==='bauraum');
 const sB=Object.assign({},sA);sB.schachtB=sA.schachtB+1.2;
 const vB=K.evalLehren(sB).find(r=>r.L.id==='bauraum');
 ok(vB.v>vA.v&&vB.st!=='fail','seitlich: sb=1,80 → '+vA.v.toFixed(2)+' ('+vA.st+') · sb=3,00 → '+vB.v.toFixed(2)+' ('+vB.st+') — Breite heilt');
 const eins=cfg('Personenlift');
 ok(K.evalLehren(eins).find(r=>r.L.id==='bauraum').st==='pass','1:1: gegenstandslos, pass');}
console.log('── T13 · SEILZAHL — Bild und Sicherheitslehre hängen an DERSELBEN Ungleichung, 18 Kombis ──');
{let alle=true,edge=[];
 for(const art of['stahl','riemen','aramid'])for(const name in K.PRESETS){
   const pc=cfg(name);pc.tragmittel=art;const D=K.derive(pc);
   const se=K.evalLehren(pc).find(r=>r.L.id==='seilsich');
   const roh=Math.ceil(12*(D.mKab+pc.nennlast)*9.81/(D.trag.fmin*D.ratio));
   if(roh<=12){if(!(se.st==='pass'&&se.v>=12-1e-9))alle=false;}
   else{if(!(se.v<12&&se.st!=='pass'))alle=false;}                         // gekappt: unter 12, warn ODER fail — beides ehrlich rot/gelb
   if((art!=='riemen')&&se.st==='fail')alle=false;
   if(roh>12)edge.push(art+'@'+name);}
 ok(alle,'(pass ⇔ ungekappte Strangzahl ≤ 12) über 3 Medien × 6 Presets · Kappungsfälle ehrlich rot: '+(edge.join(', ')||'keine'));}
console.log('── T14 · DURCHLADER — Kabine mittig, beide Schwellen EIN Gesetz, GGW-Zwang seitlich ──');
{const a=cfg('Autoaufzug');const D=K.derive(a);
 ok(Math.abs(D.zK)<1e-9&&D.seit===true,'Kabine mittig (zK='+(D.zK*1000).toFixed(1)+' mm) · Durchlader erzwingt seitliches GGW');
 const s=K.evalLehren(a).find(r=>r.L.id==='spalt');
 ok(s.st==='pass'&&D.spalt<=0.035+1e-9,'st=6,04: Schwellenspalt '+(D.spalt*1000).toFixed(0)+' mm ≤ 35 mm ('+s.st+')');
 const alt=Object.assign({},a);alt.schachtT=7.00;
 const s2=K.evalLehren(alt).find(r=>r.L.id==='spalt');
 ok(s2.st==='fail'&&K.derive(alt).spalt>0.4,'Gegenprobe st=7,00: '+(K.derive(alt).spalt*1000).toFixed(0)+' mm → '+s2.st+' — die Lehre kettet st an kabT');
 const h=cfg('Personenlift');h.durchlader=true;
 ok(K.derive(h).seit===true,'auch bei ggwLage=hinten: durch ⇒ seitlich (hinten ist Tür)');}
console.log('── T15 · PUFFER — Energieform der Norm: Hub ~ 0,0674 v², geklemmt an die Grube ──');
{const e=cfg('Express');const De=K.derive(e);
 ok(Math.abs(De.bufH-(0.0674*2.5*2.5+0.10))<1e-9,'Express v=2,5: bufH = '+(De.bufH*1000).toFixed(0)+' mm = 0,0674·v²+0,10');
 const p1=cfg('Personenlift');const b1=K.derive(p1).bufH;
 const p2=Object.assign({},p1);p2.geschw=2.0;const b2=K.derive(p2).bufH;
 ok(Math.abs((b2-0.10)/(b1-0.10)-4)<0.02,'v verdoppelt ⇒ Verzehrhub vervierfacht ('+(b1*1000).toFixed(0)+'→'+(b2*1000).toFixed(0)+' mm) — quadratisch, nicht linear');
 const p3=Object.assign({},p1);p3.geschw=4.0;p3.grube=0.80;
 ok(Math.abs(K.derive(p3).bufH-(0.80-0.35))<1e-9,'Grubenklemme greift: bufH = grube − 0,35');}
console.log('── T16 · TRAKTION & AUSGLEICH — komp folgt der Seilmasse, nicht einer Höhenschwelle ──');
{let kopp=true,ja=[];
 for(const name in K.PRESETS){const c=cfg(name);const D=K.derive(c);
   if(D.komp.ja!==(D.mSeil>0.05*(D.mKab+0.5*c.nennlast)))kopp=false;
   if(D.komp.ja)ja.push(name+' ('+D.mSeil.toFixed(0)+' kg Seil)');}
 ok(kopp&&ja.length===1&&ja[0].indexOf('Express')===0,'komp.ja ⇔ mSeil > 5% Nutzmasse · aktiv nur: '+ja.join(', '));
 const h=cfg('Personenlift');h.etagen=15;const Dh=K.derive(h);
 const a=Object.assign({},h);a.tragmittel='aramid';const Da=K.derive(a);
 const th=K.evalLehren(h).find(r=>r.L.id==='trieb'),ta=K.evalLehren(a).find(r=>r.L.id==='trieb');
 ok(Dh.komp.ja&&!Da.komp.ja&&th.st!=='fail'&&ta.st!=='fail',
   'H=40,6 m: Stahl ('+Dh.mSeil.toFixed(0)+' kg) verlangt Ausgleich, Aramid ('+Da.mSeil.toFixed(0)+' kg) nicht — Medium entscheidet, Traktion hält beidseits');}
console.log('── T17 · GGW-VOLUMEN — Masse aus Stahl×Volumen, das Cap ist tot ──');
{let mok=true;
 for(const name in K.PRESETS){const D=K.derive(cfg(name));
   const mPl=7850*0.90*(D.gw-0.12)*D.ggwT*0.116,gez=D.plateN*mPl;
   if(!(gez>=D.mGgw-1e-6&&gez<D.mGgw+mPl+1e-6))mok=false;}
 ok(mok,'gezeichnete Plattenmasse deckt mGgw in allen 6 Presets (± eine Platte)');
 const au=cfg('Autoaufzug');const Da=K.derive(au);
 const au2=Object.assign({},au);au2.nennlast=7000;const Da2=K.derive(au2);
 ok(Da.gw>1.2&&Da.gw<1.7&&Da2.gw>Da.gw,'Auto: gw='+Da.gw.toFixed(2)+' m aus Massebedarf · Q 5000→7000 ⇒ gw '+Da2.gw.toFixed(2)+' — Länge folgt der Last');
 const be=K.derive(cfg('Bettenlift'));
 ok(be.ggwH<2.3,'Bettenlift: ggwH='+be.ggwH.toFixed(2)+' m (Cap-Ära: 3,14 m Fiktion) — ehrliche Platten sind schwerer');}
console.log('── T18 · SCHIENE — Profilwahl aus dem Fang-Lastfall, Fuß im Bild folgt ──');
{const erw={'Personenlift':'T70','Express':'T89','Autoaufzug':'T114'};let wok=true,txt=[];
 for(const name in erw){const D=K.derive(cfg(name));
   if(D.schiene.name!==erw[name])wok=false;txt.push(name+'→'+D.schiene.name+' (σ '+(D.schiene.sigma/1e6).toFixed(0)+' MPa)');}
 ok(wok,txt.join(' · '));
 let alle=true;for(const name in K.PRESETS)if(K.evalLehren(cfg(name)).find(r=>r.L.id==='schiene').st==='fail')alle=false;
 const pl=cfg('Personenlift');pl.nennlast=2600;const Dp=K.derive(pl);
 ok(alle&&Dp.schiene.name!=='T70','Lehre über 6 Presets ohne fail · Personenlift Q=2600 ⇒ '+Dp.schiene.name+' — Profil wächst mit der Last');}

console.log('\n── T19 · SITZT — die Tiefensitz-Lücke ist geschlossen (Stichproben der Gittersuche) ──');
{const pat={...K.PRESETS['Personenlift'],schachtB:2.10,schachtT:1.20,kabB:0.92,kabT:1.47,nennlast:460};
 const r=K.evalLehren(pat).find(x=>x.L.id==='sitzT');
 ok(r&&r.st==='fail','Patho-Anlage (425 mm Durchtritt): sitzT FAIL, Wert '+(r?r.v.toFixed(1):'?')+'\u00d7');
 for(const p of ['Personenlift','Panorama','Bettenlift','Homelift','Express','Autoaufzug']){
   const l=K.evalLehren(K.PRESETS[p]).find(x=>x.L.id==='sitzT');
   ok(l&&l.st==='pass','Preset '+p+': sitzT pass ('+l.v.toFixed(1)+'\u00d7)');}}

console.log('\n── T20 · FAHRPLAN — Zeitgesetz trifft B16-Theorie, landet exakt, nie Ueberschwingen ──');
{const rk=J=>2*Math.sqrt(0.1/J);
 const c1=K.PRESETS['Personenlift'],pl1=K.planFahrt(0,c1.geschossH,c1.geschw,c1.beschl,c1.ruck);
 const th1=c1.geschossH/c1.geschw+c1.geschw/c1.beschl+c1.beschl/c1.ruck;
 ok(Math.abs(pl1.T-th1)<1e-6,'Personenlift 1 Et. (Trapez): T='+pl1.T.toFixed(4)+' s == Theorie+Rand '+th1.toFixed(4));
 const c2=K.PRESETS['Express'],pl2=K.planFahrt(0,3*c2.geschossH,c2.geschw,c2.beschl,c2.ruck);
 const th2=3*c2.geschossH/c2.geschw+c2.geschw/c2.beschl+c2.beschl/c2.ruck;
 ok(Math.abs(pl2.T-th2)<1e-6,'Express 3 Et. (Trapez): T='+pl2.T.toFixed(4)+' s == Theorie+Rand '+th2.toFixed(4));
 const b3=c2.beschl*c2.beschl/c2.ruck,vp=(-b3+Math.sqrt(b3*b3+4*c2.beschl*c2.geschossH))/2;
 const pl3=K.planFahrt(0,c2.geschossH,c2.geschw,c2.beschl,c2.ruck),th3=2*(vp/c2.beschl+c2.beschl/c2.ruck);
 ok(Math.abs(pl3.T-th3)<1e-6,'Express 1 Et. (Dreieck vp='+vp.toFixed(2)+'): T='+pl3.T.toFixed(4)+' == '+th3.toFixed(4));
 for(const [nm,pl,zl] of [['Trapez',pl1,c1.geschossH],['Dreieck',pl3,c2.geschossH]]){
   const e=K.planEval(pl,pl.T);
   ok(Math.abs(e.y-zl)<1e-6&&Math.abs(e.v)<1e-6,nm+': Endzustand exakt (y-Fehler '+((e.y-zl)*1e6).toFixed(2)+' um, v '+e.v.toExponential(1)+')');}
 const plW=K.planFahrt(0,3.8,1.65,1.33,0.42);let mono=true,over=false,vmax=0;
 for(let k=0;k<=800;k++){const e=K.planEval(plW,plW.T*k/800);
   if(e.v<-1e-9)mono=false;if(e.y>3.8+1e-6)over=true;vmax=Math.max(vmax,e.v);}
 ok(plW.T<10&&mono&&!over,'Orbit-Zelle a=1.33 j=0.42 hub 3.8: landet in '+plW.T.toFixed(2)+' s, monoton, kein Ueberschwingen (vmax '+vmax.toFixed(2)+')');
 const plM=K.planFahrt(0,0.008,1.0,0.8,1.0),eM=K.planEval(plM,plM.T);
 ok(Math.abs(eM.y-0.008)<1e-6,'Mikro-Hub 8 mm: Spitze eingepasst, Ende exakt (T='+plM.T.toFixed(2)+' s)');}
// ── ABGLEICH Kern ↔ Seite (--von <index.html>): jede Zahl aus derive und jede Lehre der 6 Formen
{const ai=process.argv.indexOf('--von');
 const pfad=ai>0?process.argv[ai+1]:null;
 if(pfad&&!existsSync(pfad)){console.log('\n  ✗ FAIL  Seite fehlt: '+pfad);fails++;checks++;}
 else if(pfad){const S=seite(pfad);let dmax=0,n=0,wo='';
  function walk(a,b,pf){if(typeof a==='number'||typeof b==='number'){n++;const d=Math.abs((+a)-(+b));
      if(!(d<=dmax)&&!(Number.isNaN(+a)&&Number.isNaN(+b))){dmax=Number.isFinite(d)?d:Infinity;wo=pf;}return;}
    if(a&&b&&typeof a==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))walk(a[k],b[k],pf+'.'+k);}
    else if(a!==b){dmax=Infinity;wo=pf+' ('+a+' ≠ '+b+')';}}
  console.log('\n── ABGLEICH Kern ↔ Seite '+pfad);
  for(const nm of Object.keys(K.PRESETS)){const pk=K.form(nm);const ps=Object.assign({},S.P,S.PRESETS[nm]);Object.assign(ps,S.CULTURES[ps.kultur]);
    walk(K.derive(pk),S.derive(ps),nm+'.derive');walk(K.evalLehren(pk).map(l=>[l.v,l.st]),S.evalLehren(ps).map(l=>[l.v,l.st]),nm+'.lehren');}
  ok(dmax<=1e-3,'6 Formen Kern ↔ Seite: '+n+' Zahlen, max |Δ| '+dmax.toExponential(2)+(wo?' bei '+wo:''));}}
console.log('\n══ ERGEBNIS: '+(checks-fails)+' / '+checks+' Prüfungen bestanden ══');
process.exit(fails?1:0);
