// ════════════════════════════════════════════════════════════════════
// worlds/fachwerk/fachwerk.js — DIE LAB-SHELL (W-A5b Portal-Umzug, das
// W-A4c-Muster von worlds/schmiede/schmiede.js): byte-treu aus den zwei
// Inline-Skripten von index.html extrahiert (die Portal-CSP verlangt
// script-src 'self' — kein Inline-Skript, kein CDN). Der STUDIO-KERN
// (../../fachwerk-core.js, __fachwerkCore) lädt VOR dieser Datei — die
// Shell LIEST die eine Quelle (G2.1). Die W12-Brücke sitzt am Datei-Ende.
// ════════════════════════════════════════════════════════════════════
/* eslint-disable */
// ══════════════════════════════════════════════════════════════════════════
//  PARAMETRISCHES FACHWERKHAUS  ·  AnazhRealm — LAB-SHELL (W-A5a Kern-Split).
//  Die generative Substanz (HAUS-Fabrik · Textur-Bäcker · Materialien ·
//  KULTUREN · Bake-Vokabular der Dorf-Pipeline) lebt im STUDIO-KERN
//  ../../fachwerk-core.js (__fachwerkCore, VOR diesem Skript geladen) — EINE
//  Quelle für Lab-Shell, Foundry-Worker und AnazhRealm (G2.1, kein Nachbau).
//  Hier bleiben: Szene/Renderer · UI/Regler (applyKultur/readParams/applyMeta → bauRezept) ·
//  DORF (Layout · Straßen · Epochen · Jahresringe · Streaming — die W-A5b-
//  Quelle, KEIN W-A5a-Kanal) · Begehen/Kollision · LOD-Sonde · Selbsttest.
// ══════════════════════════════════════════════════════════════════════════
// DER KERN IST GEBUNDEN, NICHT GEFANGEN (studio 5, 6.12., der Tausch der Hülle `bruecke({ tausch })`): Namensraum, geteilte
// Materialien, Haus-Fabrik, Dorf- und Stufen-Glieder binden EINMAL hier und neu, sobald ein Zug einen neuen Kern in die stehende
// Seite tauscht (`kernBinden`; die Bühne trägt ihr neues Buch da schon, huelle `B.tausch`)
let FC,HAUS,M,_MM,_mmFor,mLay,mat,DEFCOL,KULTUR,KULTNAMES,kulturFromSeed,bauRezept,KULLVOL,DESTNUR,TURMNUR,MASSNUR,LOD1F,
    bakeHaus,bakeLOD,wandTonAus,stapelBau,fpVon,lod2Koerper,mischeGeoms,hofFuer,fragFuer,masseVon,
    DORF,dorfLayout,strassengraph,lodPlan,PROXYHAUS,rotAABB,obbR,obbSep,distPunktOBB,ORTSNAME,DORF_NORM,REGION_HIST,LOD1SKIP;
function kernBinden(){
  FC=window.__fachwerkCore;
  HAUS=FC.HAUS;                                                          // die parametrische Haus-Fabrik — EINE Quelle
  M=FC.materials(); _MM=FC._MM;                                          // geteilte Materialien (nie disposen) + VC-Zwillinge (die Ort-Ansichten der Bühne)
  ({_mmFor,mLay,mat}=FC);                                                // Rollen-Materialien (Bake · Layout · Fabrik)
  ({DEFCOL,KULTUR,KULTNAMES}=FC);
  ({bauRezept}=FC);                                                      // das Bau-Gesetz (Dorf + Regler teilen es)
  // „Aus dem Samen“ wählt der Same IM POOL DES JAHRS (B12): bis hier warf `FC.kulturFromSeed` über alle Kulturen — die Seite
  // stand im Jahr 1320 viktorianisch, das Fach Zeit sagte fränkisch
  kulturFromSeed=s=>bauweiseDerZeit(ZEIT.jetzt,s);
  ({KULLVOL,DESTNUR,TURMNUR,MASSNUR,LOD1F}=FC);
  ({bakeHaus,bakeLOD,wandTonAus,stapelBau}=FC);
  ({fpVon,lod2Koerper}=FC);
  ({mischeGeoms,hofFuer,fragFuer,masseVon}=FC);                          // die EINE Stufen-Quelle (Sonde ≡ Dorf ≡ Vertrag)
  ({DORF,dorfLayout,strassengraph,lodPlan,PROXYHAUS}=FC);                // die DORF-QUELLE (unten, W-A5b)
  ({rotAABB,obbR,obbSep,distPunktOBB,ORTSNAME}=FC);
  ({DORF_NORM,REGION_HIST,LOD1SKIP}=FC);
}
kernBinden();
let farbeJetzt=DEFCOL; const tintM=c=>{ farbeJetzt=c; return FC.tintM(c); };   // die Farbe reist im Rückgängig-Zustand (Sitzung der Hülle)
// ════════════════ Lab-Shell — Szene · UI · DORF (W-A5b-Quelle) ════════════════
// DIE FORM DER ZEILE ohne Regler (fachwerk `fernForm`: Überstand, Gaube, Umgang der Fernost-Kulturen) reist mit der Kultur in readParams
let kulturForm={};
function applyKultur(name, seed){                                                               // setzt Regler + Farben als kohärentes Bündel — QUELLE ist das Bau-Gesetz bauRezept (Dorf nutzt dasselbe)
  kulturForm={}; if(name==='manuell'){ tintM(DEFCOL); return; }
  if(name==='samen') name=kulturFromSeed(seed);
  const kp=bauRezept({bauweise:name}, null, seed); if(!kp){ tintM(DEFCOL); return; }
  for(const b of ['ovEave','ovRake','gaube','engawa','juzhe']) if(kp[b]!=null) kulturForm[b]=kp[b];
  formSetzen({pitchDeg:kp.pitchDeg, W:kp.W, D:kp.D, storeys:kp.storeys, hip:kp.hip, roofCurve:kp.roofCurve,
    treppgiebel:+!!kp.treppgiebel, kuppel:+!!kp.kuppel, portikus:+!!kp.portikus, arkade:+!!kp.arkade, turm:+!!kp.turm,
    zinnen:+!!kp.zinnen, veranda:+!!kp.veranda, vorkragung:+!!kp.vorkragung, pilotis:+!!kp.pilotis, terrasse:+!!kp.terrasse});
  $('pB').value=kp.brace; $('pStil').value=kp.stil;
  tintM(kp.col);
  const vl=(id,v)=>{ if($(id)) $(id).value=v; };
  vl('pDachTyp',kp.dachTyp); vl('pBogenTyp',kp.bogenTyp); vl('pG',kp.grundriss);
}
// ═══ DORF-QUELLE — lebt seit W-A5b im Kern __fachwerkCore (byte-treu verschoben, sha256-Paritäts-Beleg im Wellen-Bericht; exportSettlement exportiert sie als Slot-DATEN an den Host). Die Shell LIEST die eine Quelle: ═══
// ════════════ DORF-BAU (Browser): misst reale Fußabdrücke, packt per dorfLayout, VERSCHMILZT statisch ════════════
// VERSCHMELZUNGS-GESETZ: alle statischen Prims werden pro ROLLE in EIN indiziertes Mesh gebacken (Weltmatrix + Kulturfarbe×Patina in Vertexfarben)
// → Draw-Calls fallen von ~Zehntausenden auf ~20. Tür-/Fensterflügel-Teilbäume bleiben LEBENDIG (Raycast + Mechanik unangetastet).
let dorf=null, dorfGroup=null, dorfCellars=[], dorfBodenY=null;                       // dorfBodenY: der EINE Dorf-Boden (Bild + Schritt), gesetzt von buildDorf
function proxyGroup(hp){ const pr=PROXYHAUS(hp), g=new THREE.Group();
  pr.B.forEach(q=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(q.b[3],q.b[4],q.b[5]),M[q.r]||M.holz); m.position.set(q.b[0],q.b[1],q.b[2]); g.add(m); });
  pr.T2.forEach(q=>{ const bg=new THREE.BufferGeometry(), v=[]; q.verts.forEach(p2=>v.push(p2[0],p2[1],p2[2]));
    bg.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); bg.computeVertexNormals(); g.add(new THREE.Mesh(bg,M[q.r]||M.holz)); });
  return {g, bb:pr.bb, prims:pr.B.length+pr.T2.length}; }
let dorfB=null, dorfChunks=null, lastLOD=0, promoPend=null;                                   // promoPend: Bau aus Phase 1, wartet auf Einbau im nächsten Tick
const dorfRauch={quellen:[], teilchen:[]};
// ATOMARER TAUSCH (geteiltes Material, ein Frame): jede Stufe erscheint im selben Bild, in dem die alte fällt — identische Flächen
// leben NIE doppelt. Die Dither-Blende der Stufen-Wechsel (r128-GLSL über onBeforeCompile, IGN-Sieb) fiel mit dem r128 des Labors
// (fachwerk-buehne): die Bühne der Welt zeichnet WebGPU, ihr Stoff kennt kein onBeforeCompile.
function finalizeGeoms(geoms){ const out=[];
  for(const role in geoms){ const G=geoms[role]; if(!G.vo) continue;
    const bg=new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute(G.pos,3));
    bg.setAttribute('normal',   new THREE.Float32BufferAttribute(G.nrm,3));
    bg.setAttribute('color',    new THREE.Float32BufferAttribute(G.col,3));
    if(G.uv&&G.uv.length===(G.pos.length/3)*2) bg.setAttribute('uv', new THREE.Float32BufferAttribute(G.uv,2));
    bg.setIndex(G.idx);
    const mm=new THREE.Mesh(bg,_mmFor(role)); mm.castShadow=true; mm.receiveShadow=true; dorfGroup.add(mm); out.push(mm); }
  return out; }
function chunkKey(x,z){ return (Math.floor((x+3000)/48))+'_'+(Math.floor((z+3000)/48)); }
function rebakeChunk(ck){ const C=dorfChunks&&dorfChunks[ck]; if(!C) return;                  // STREAMING-ZELLE · ATOMARER TAUSCH — identische Flächen leben NIE doppelt
  const alt=C.meshes; C.meshes=[];
  const geoms={};
  for(const bi of C.list){ const B=dorfB[bi]; if(B.lod!=='chunk') continue; mischeGeoms(geoms, fragFuer(B, C.stufe)); }
  if(C.stufe<=2) for(const bi of C.list){ mischeGeoms(geoms, hofFuer(dorfB[bi])); }           // HOF für ALLE (auch promovierte — der Hof überlebt die Promotion); fern (Vogel) trägt kein Hof-Detail
  C.meshes=finalizeGeoms(geoms);
  if(C.sicht===false) C.meshes.forEach(m=>{ m.visible=false; });                              // der Sicht-Zustand überlebt den Rebake
  alt.forEach(m=>{ m.geometry.dispose(); dorfGroup.remove(m); }); }                           // das Alte stirbt im selben Frame
function bauSolidsUndTueren(B, H, bi){
  const y0=B.q.y; H.solids.forEach(s=>solids.push({min:[s.min[0],s.min[1]+y0,s.min[2]],max:[s.max[0],s.max[1]+y0,s.max[2]], th:B.q.phi, tx:B.q.x, tz:B.q.z, bi}));   // DER BODEN DES HAUSES (K10): Solids, Keller und Türen stehen auf q.y
  if(H.cellar){ const c=H.cellar; dorfCellars.push({x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1,floorY:c.floorY+y0, th:B.q.phi, tx:B.q.x, tz:B.q.z, bi}); }
  ['innenwaende','tueren','anbau','fluegel','balkon','fenster','moebel'].forEach(k=>H.subsystems[k]&&H.subsystems[k].traverse(o=>{
    if(o.userData&&(o.userData.door||o.userData.window)){
      doorList.push({leaf:o, openA:o.userData.openA, axis:o.userData.axis||'y', block:o.userData.block||null, th:B.q.phi, tx:B.q.x, tz:B.q.z, open:(o.userData.open!==undefined)?o.userData.open:true, blockObj:null, ty:y0, bi}); } })); }
function promoteBauen(bi){ const B=dorfB[bi]; if(!B||B.lod!=='chunk') return null;             // PHASE 1 (schwer, abbrechbar): NUR bauen — kein Szenen-Effekt, kein Zustand
  const sN=(B.p.storeys||1), turm2=sN>=6;
  const hp2=Object.assign({},B.p,{nur: (turm2||B.p.arm)? {moebel:false} : {}});   // RING-A-WÜRDE: Türme und Armut sparen Möbel, aber INNENWÄNDE baut die Nahstufe immer — sonst schaut man DURCH das Haus (max 9 Gebäude, der Preis ist es wert; auch der Turm: durch seine offenen Flügel stand der Himmel)
  const st=(sN>11)? stapelBau(hp2, {gelaende:false})
    : (()=>{ const H=HAUS(THREE,mat,hp2); return {g:H.build({gelaende:false}), H}; })();
  return {bi, st}; }
function promoteFertig(pend){ const bi=pend.bi, B=dorfB[bi], st=pend.st;                      // PHASE 2: Bake + Szene + Solids/Türen — die vordefinierte Feinstufe
  if(!B||B.lod!=='chunk'){ st.g.traverse(o=>{ if(o.geometry)o.geometry.dispose(); }); return; }   // Welt hat sich gedreht (demotiert/neu gebaut) → Bau verwerfen, kein Leck
  const wrap=new THREE.Group(); wrap.rotation.y=B.q.phi; wrap.position.set(B.q.x,B.q.y,B.q.z); wrap.add(st.g); wrap.updateMatrixWorld(true);
  const geoms={}; geoms.__decken=FC.deckenZeile(masseVon(st), FC.raumVon(st, B.p.col)); bakeLOD(st.g, B.p.col, geoms, 0); B.meshes=finalizeGeoms(geoms);      // EIN Bake-Pfad · ATOMAR: Vollbau erscheint im selben Frame, in dem die Hülle fällt — nie Lücke, nie Doppelbild
  wrap.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } });            // FLÜGEL-GESETZ: was bakeLOD lebend ließ (Türen/Fenster), muss auch GERENDERT werden
  dorfGroup.add(wrap); B.liveWrap=wrap;                                                      // FIX: wrap hing nie in der Szene → promovierte Häuser hatten unsichtbare Türen/Fenster (Loch-Fassade)
  B.lod='voll'; B.dyn=true; B.H=st.H;
  { const ix=solids.indexOf(B.huelle); if(ix>=0) solids.splice(ix,1); }                     // HAUS-LEBENSZYKLUS: die Hülle fällt im selben Tick, in dem die Haus-Solids kommen — die offene Tür ist begehbar (vorher 4 von 4 promovierten Häusern zu)
  bauSolidsUndTueren(B,st.H,bi);
  if(st.H.chimney){ const mc=st.H.chimney, mcx=(mc.min[0]+mc.max[0])/2, mcz=(mc.min[2]+mc.max[2])/2, c2=Math.cos(B.q.phi), s3=Math.sin(B.q.phi);
    dorfRauch.quellen.push({bi, x:B.q.x+mcx*c2+mcz*s3, y:B.q.y+mc.max[1]+0.2, z:B.q.z-mcx*s3+mcz*c2}); }        // RAUCH folgt der Promotion
  rebakeChunk(B.chunk); }
function promoteB(bi){ const p=promoteBauen(bi); if(p) promoteFertig(p); }                    // SYNCHRON-Pfad (Selbsttest & Direktaufrufe) — identisches Ergebnis, ein Tick
function demoteB(bi){ const B=dorfB[bi]; if(!B||!B.dyn) return;                               // DEMOTION: hinter dem Rücken wieder Fassade — ATOMAR: Vollbau fällt im selben Frame, in dem die (gecachte) Hülle zurückkehrt
  B.meshes.forEach(m=>{ m.geometry.dispose(); dorfGroup.remove(m); });
  B.meshes=[];
  if(B.liveWrap){ dorfGroup.remove(B.liveWrap); B.liveWrap.traverse(o=>{ if(o.geometry)o.geometry.dispose(); }); B.liveWrap=null; }   // Flügel rückstandslos (Materialien sind geteilt — nie disposen)
  for(let k=solids.length-1;k>=0;k--) if(solids[k].bi===bi) solids.splice(k,1);
  for(let k=dorfCellars.length-1;k>=0;k--) if(dorfCellars[k].bi===bi) dorfCellars.splice(k,1);
  for(let k=doorList.length-1;k>=0;k--) if(doorList[k].bi===bi){
    if(doorList[k].blockObj){ const ix=solids.indexOf(doorList[k].blockObj); if(ix>=0)solids.splice(ix,1); }
    doorList.splice(k,1); }
  for(let k=dorfRauch.quellen.length-1;k>=0;k--) if(dorfRauch.quellen[k].bi===bi) dorfRauch.quellen.splice(k,1);
  if(B.huelle) solids.push(B.huelle);                                                        // HAUS-LEBENSZYKLUS: fern trägt wieder die Hülle — kein Geister-Haus (vorher 0 Solids nach der Demotion)
  B.lod='chunk'; B.dyn=false; B.H=null; rebakeChunk(B.chunk); }
// DER RING AM AUGE (E3, EIN Wert an EINER Stelle): Ein- und Austritt der Promotion sind die Grenze der Stufe 1 jedes Hauses am
// Schirm der Bühne — das Gesetz der Welt (studio-bruecke `_archStufenGrenzen`: foundry-core LOD_AUGE.grenzen an der Tafel des
// Wirts LOD_SCHIRM, der Fehler der Vorlage = die Kultur, innen = der Umkreis des Grundrisses / (1 − h)); hinein bei (1 − h)·ab,
// hinaus bei (1 + h)·ab wie LOD_AUGE.stufe. Bis hier galten 38/60 m in jedem Haus und an jedem Schirm. lodPlan bleibt rein: es
// liest den Abstand in Einheiten von ab. Neu gerechnet, wenn das Dorf, die Zeilen der Leinwand oder das Sichtfeld wechseln.
let ringMemo=null;
function ringAmAuge(){
  const zeilen=renderer.domElement.height, key=zeilen+'|'+camera.fov;
  if(ringMemo&&ringMemo.key===key&&ringMemo.dorfB===dorfB) return ringMemo;
  const W=STUDIO.buehne.wirt&&STUDIO.buehne.wirt.constructor, KS=window.__terrainCore&&window.__terrainCore.LOD_AUGE;
  if(!KS) throw new Error('fachwerk: der Ring am Auge fehlt (foundry-core LOD_AUGE)');
  if(!W||!W.LOD_SCHIRM) return null;                                                             // der Wirt der Bühne steht noch nicht: bis dahin wird kein Haus befördert
  const TS=W.LOD_SCHIRM, L=W._studioRenderConfig.lod, f=KS.brennweite(TS, zeilen, camera.fov);
  let h=TS.hyst;
  const ab=dorfB.map(B=>{ const G=KS.grenzen(TS, L.kindStages.haus, L.budget&&L.budget.haus, false, hh=>Math.hypot(B.q.obb.ex,B.q.obb.ez)/(1-hh),
      s=>KS.wechsel(TS, 'haus', s, 1, f, W.KAM_FOV_GRAD, B.p.kultur, L.budget));
    h=G.h; return G.grenzen[0].ab; });
  return ringMemo={key, dorfB, ab, h, rin:1-h, rout:1+h}; }
function lodTick(now){ if(!dorf||!dorfB) return; if(now-lastLOD<240) return; lastLOD=now;     // DREI-RING-STREAMING, ZEITGESCHNITTEN: Bau und Einbau in getrennten Ticks — der schwerste Frame halbiert
  const T0=performance.now();
  const px=camera.position.x, pz=camera.position.z;
  const fw=new THREE.Vector3(); camera.getWorldDirection(fw); const fl=Math.hypot(fw.x,fw.z)||1, fx=fw.x/fl, fz=fw.z/fl;   // BLICK-GESETZ: was der Spieler ANSIEHT, lädt zuerst — Rücken wartet
  const vprio=(dx,dz,d)=>{ if(d<0.001)return 0; return d*(1.12-0.5*((dx*fx+dz*fz)/d)); };    // vorn ≈ 0.62·d, hinten ≈ 1.62·d — nur Reihenfolge, nie Ring-Grenzen
  const RG=ringAmAuge(); if(!RG) return;
  const list=dorfB.map((B,i)=>{ const dx=B.q.obb.cx-px, dz=B.q.obb.cz-pz, d=Math.hypot(dx,dz);
    return {i, dist:d/RG.ab[i], pr:vprio(dx,dz,d), lod:(B.lod==='voll'?'voll':'proxy'), dyn:B.dyn, kern:B.kern}; });   // dist in Einheiten der Grenze des Hauses, pr in Metern
  const act=lodPlan(list, (dorf&&dorf.maxDyn)||5, RG.rin, RG.rout);
  for(const i of act.demote) demoteB(i);
  if(promoPend){ const B=dorfB[promoPend.bi];                                                 // PHASE 2: fertigen Bau einbauen — oder verwerfen, wenn der Spieler weiterzog
    const weg=!B||B.lod!=='chunk'||Math.hypot(px-B.q.obb.cx, pz-B.q.obb.cz)>RG.ab[promoPend.bi]*RG.rout;
    if(weg){ promoPend.st.g.traverse(o=>{ if(o.geometry)o.geometry.dispose(); }); } else promoteFertig(promoPend);
    promoPend=null; }
  else if(act.promote.length) promoPend=promoteBauen(act.promote[0]);                         // PHASE 1: nur bauen — Einbau folgt im nächsten Tick
  if(performance.now()-T0>8){ return; }                                                       // FRAME-BUDGET-GESETZ: war der Tick schon schwer, wartet der Chunk-Wechsel — nie zwei Lasten in einem Frame
  let best=null,bd=1e9,bs=3;
  for(const ck in dorfChunks){ const C=dorfChunks[ck]; const dx=C.cx-px, dz=C.cz-pz, d2=Math.hypot(dx,dz);
    const sicht=(d2-36)<sichtWeit+10;                                                          // SICHT-CULLING: hinter der Sichtweite des Orts (`sichtWeit`, die Weite des früheren Labor-Nebels) kostet keine Zelle einen Draw — reiner Sichtbarkeits-Schalter, kein Rebake
    if(sicht!==C.sicht){ C.sicht=sicht; C.meshes.forEach(m=>{ m.visible=sicht; }); }
    let soll=C.stufe;                                                                          // HYSTERESE gegen Flattern · RANDNÄHE-GESETZ: Distanz zur ZELLE (−34 Halbdiagonale), nicht zum Zentrum — Gebäude am Chunk-Rand standen dem Spieler grob vor der Nase
    const dc=Math.max(0,d2-34);
    if(dc<100)soll=1; else if(dc>135&&C.stufe===1)soll=2;
    if(soll!==1){ if(dc<220&&C.stufe===3)soll=2; else if(dc>275&&C.stufe===2)soll=3; }
    if(soll!==C.stufe){ const p2=(soll<C.stufe)?vprio(dx,dz,d2):d2+800;                        // Aufwertungen VOR Abwertungen, vorn vor hinten
      if(p2<bd){ bd=p2; best=ck; bs=soll; } } }
  if(best){ dorfChunks[best].stufe=bs; rebakeChunk(best); } }                          // Stufen-Wechsel in der Ferne: atomar wie jeder Rebake
// AUSSTATTUNG am Ort: das Gesetzbuch baut (buildInstance, Stufe 0), die Gestalt 1..V aus der Lage gewürfelt (die Welt
// würfelt sie aus dem Samen des Eintrags — dieselben V Individuen).
function ausstattungAm(id, x, z, ry){
  const V=(FC.AUSSTATTUNG[id]&&FC.AUSSTATTUNG[id].gestalten)||1;
  const h=(Math.imul(Math.round(x*10)|0, 73856093) ^ Math.imul(Math.round(z*10)|0, 19349663))>>>0;
  const g=FC.buildInstance(id, 1+(h%V), 0);
  g.position.set(x,0,z); g.rotation.y=ry||0;
  g.traverse(o=>{ if(o.isMesh) o.receiveShadow=true; });
  return g;
}
// ═══ DER ORT AUF DEM WELTGRUND (K10) — das Studio plant das Dorf auf derselben Gelände-Funktion wie die Welt ═══
// Die Lage der Welt (gelaende-core lageGrund: Saat ?welt=, sonst die Eingangs-Welt) und der Ort (?ort=x,z, sonst der erste
// Hang der Ring-Suche hangOrt): der Export (exportSettlement, dasselbe Layout wie dieses Labor) wird dort zum Plan v2 (fachwerk
// ortPlan über gelaende-core ortCtx — dieselbe Formel, die der Wirt rechnet: Plan-Hash Studio = Welt, gate:settlement Teil O).
// Jedes Haus steht auf seinem y (q.y = Slot-y − yRef, der Bezug ist der Platz), der Dorf-Boden ist die Höhe samt Erdbau.
// Fail-closed: weicht das Labor-Layout vom Export ab, wirft der Ort (das Studio zeigte sonst ein anderes Dorf als die Welt).
const GK=window.__gelaendeCore;
const WELT=(()=>{ const u=new URLSearchParams(location.search), o=(u.get('ort')||'').split(',').map(Number);
  return {seed:u.get('welt')||window.__samenCore.EINGANG, ort:(o.length===2&&o.every(Number.isFinite))?{x:o[0],z:o[1]}:null, L:null, genesis:u.get('ort')==='genesis'}; })();
// DIE TRASSE AUF DEM WELTGRUND (siedlung.K3): das Höhen-Raster um den Ort (fachwerk trasseRahmen, gelaende-core hoehenRaster) — das
// Labor-Layout und der Export lesen DASSELBE Raster wie die Welt am Ort ihrer Zelle: die Gassen folgen dem Hang.
function trasseAufWelt(dp){
  const L=WELT.L||(WELT.L=GK.lageGrund(WELT.seed, window.SimplexNoise));
  if(!WELT.ort){ const h=GK.hangOrt(L, (x,z)=>GK.hoehe(L,x,z,true)>L.waterLevel+3); if(!h) throw new Error('fachwerk: kein Hang auf der Welt '+WELT.seed); WELT.ort={x:Math.round(h.x), z:Math.round(h.z)}; }
  return GK.hoehenRaster(L, WELT.ort.x, WELT.ort.z, FC.trasseRahmen(dp.nH)); }
function ortAufWelt(dp, plan, lay, hoehe){
  const L=WELT.L;
  const v2=FC.ortPlan(FC.exportSettlement({seed:dp.seed, nH:dp.nH, epoche:dp.epoche, budget:dp.budget, erbe:dp.erbe, wohl:dp.wohl, hoehe}), WELT.ort, GK.ortCtx(L));
  let k=0; const ys=[];
  const geparkt=(q)=>!q||!q.obb||Math.abs(q.obb.cx)>5000||Math.abs(q.obb.cz)>5000;                // die ±9999-Parkplätze des Layouts reisen nicht
  for(let i=0;i<plan.houses.length;i++){ const q=lay.pl[i];
    if(geparkt(q)){ if(q) q.y=0; continue; }
    const sl=v2.slots[k++];
    if(!sl||sl.x!==q.x||sl.z!==q.z||sl.phi!==q.phi) throw new Error('fachwerk: das Labor-Layout weicht vom Export ab (Haus '+i+')');
    ys.push(sl.y); q.y=sl.y; }
  if(k!==v2.slots.length) throw new Error('fachwerk: der Export trägt '+v2.slots.length+' Häuser, das Labor '+k);
  if(v2.felder) lay.felder=v2.felder;                                                            // DIE ÄCKER DES ORTS (getreide-feld): der Plan v2 rückt den Acker am Steilhang (`ortPlan` Schritt 5) — das Labor malt, was die Welt legt
  const yRef=(v2.platz&&Number.isFinite(v2.platz.y))? v2.platz.y : ys.slice().sort((a,b)=>a-b)[ys.length>>1];
  for(let i=0;i<plan.houses.length;i++){ const q=lay.pl[i]; if(!geparkt(q)) q.y-=yRef; }
  return {v2, ort:WELT.ort, yRef, L:Object.assign({},L,{erdbau:GK.erdbauNormal(v2.erdbau)})}; }
// DER BODEN-FALL (K10): die Ausstattung des Dorfs (Wege, Platz, Zäune, Felder, Brunnen, Stände, Bäume, …) baut im ebenen
// Rahmen; hier fällt sie EINMAL auf den Dorf-Boden — je Instanz der Grund an ihrem Ort, jedes andere Mesh Ecke für Ecke
// (y += dorfBodenY(x, z) im Welt-Rahmen: der Weg folgt dem Hang, der Mast steht senkrecht), jedes Solid um den Grund an
// seiner Mitte. Was schon steht (geerdet: die Laternen), bleibt; die Häuser stehen auf q.y.
function bodenFall(kind0, solid0){
  const kinder=dorfGroup.children.slice(kind0), m4=new THREE.Matrix4(), p3=new THREE.Vector3(), q4=new THREE.Quaternion(), s3=new THREE.Vector3();
  for(const c of kinder){ if(c.userData.dorfBoden||c.userData.geerdet) continue;
    if(c.isInstancedMesh){ for(let i=0;i<c.count;i++){ c.getMatrixAt(i,m4); m4.decompose(p3,q4,s3); p3.y+=dorfBodenY(p3.x,p3.z); c.setMatrixAt(i,m4.compose(p3,q4,s3)); } c.instanceMatrix.needsUpdate=true; continue; }
    c.updateMatrixWorld(true); const meshes=[]; c.traverse(o=>{ if(o.isMesh) meshes.push(o); });
    for(const m of meshes){ const g=m.geometry.clone(); g.applyMatrix4(m.matrixWorld); const P=g.attributes.position;
      for(let i=0;i<P.count;i++) P.setY(i, P.getY(i)+dorfBodenY(P.getX(i),P.getZ(i)));
      P.needsUpdate=true; g.computeBoundingSphere(); m.geometry=g; m.position.set(0,0,0); m.rotation.set(0,0,0); m.scale.set(1,1,1); m.updateMatrix();
      if(m!==c) dorfGroup.add(m); }
    if(!c.isMesh) dorfGroup.remove(c); }
  for(let i=solid0;i<solids.length;i++){ const s=solids[i]; if(s.geerdet||s.bi!==undefined) continue;
    const cx=s.th!=null? s.tx : (s.min[0]+s.max[0])/2, cz=s.th!=null? s.tz : (s.min[2]+s.max[2])/2, y=dorfBodenY(cx,cz);
    s.min=[s.min[0],s.min[1]+y,s.min[2]]; s.max=[s.max[0],s.max[1]+y,s.max[2]]; } }
function buildDorf(dp){
  genesisAn=false;
  ortSzene();
  if(dorfGroup){ dorfGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();}); scene.remove(dorfGroup); }
  tintM(DEFCOL);
  const plan=DORF(dp); dorfGroup=new THREE.Group(); dorfCellars=[]; doorList.length=0; solids=[];
  if(promoPend){ promoPend.st.g.traverse(o=>{ if(o.geometry)o.geometry.dispose(); }); promoPend=null; }   // hängender Phase-1-Bau überlebt keinen Weltwechsel
  dorfB=[]; dorfChunks={};
  const maxDyn=Math.max(3,Math.min(9,(plan.norm.budget/42000)|0));                          // VOGEL-GESETZ: nichts initial voll — der Budget-Regler ist die Ring-Tiefe
  let prims=0, nVoll=0, nProxy=0;
  const massB=(hp,Bm)=>({p:hp, lod:'chunk', dyn:false, kern:false, ext:Bm.ext, reich:Bm.reich, dims:Bm.dims, wandX:Bm.wandX, fp:Bm.fp, masse:Bm.masse,
    spawnL:Bm.spawnL, hofGap:plan.norm.gap, meshes:[]});                                        // HOF-GESETZ: Tür-Punkt + Parzellen-Spielraum wandern mit — das Haus-Wissen formt gleich den Hof
  const ext=[], voll={};                                                                      // das Los liest die EINE Hülle des Mass-Baus — bis los-huelle maß ein voll gebautes Haus seine eigene Box über den ganzen Bau
  for(let i=0;i<plan.houses.length;i++){ const hp0=plan.houses[i];
    const Bm=FC.massBau(Object.assign({},hp0), true);                                          // DER EINE MASS-BAU (wie exportSettlement `massBauExport`): Hülle, Maße, Massen aus derselben Funktion
    const el=plan.lose[i]? FC.massBau(Object.assign({},plan.lose[i]), true).ext : Bm.ext;       // DIE JAHRESRINGE: das Los ist die Hülle des Baus im Schnitt (wie der Export)
    const pa=FC.passeImLos(hp0, Bm, el);                                                        // DIE PASSUNG: derselbe Leib wie die Schleife in exportSettlement — die alte Kirche im Los der Gegenwart (bis hier ungepasst: „Labor-Layout weicht vom Export ab (Haus 0)“)
    if(pa.hp!==hp0 && hp0.rolle==='kirche') voll[i]={hp:hp0, B:Bm, el};
    plan.houses[i]=pa.hp; prims+=60; nProxy++; ext.push(el); dorfB.push(massB(pa.hp, pa.B)); }
  const hoehe=trasseAufWelt(dp), lay=dorfLayout(plan, ext, plan.seed, FC.hoeheAusRaster(hoehe));
  let ymax=0;
  { const N=plan.norm;                                                                        // REIHEN-SNAP-GESETZ wohnt im Kern (U6c, __fachwerkCore.reihenSnap) — buildDorf UND exportSettlement rufen DIESELBE Funktion; läuft VOR der Platzierung, damit Solids/OBB konsistent fließen
    const snaps=FC.reihenSnap(dorfB, lay.pl, N.gap);
    if(snaps) console.log('REIHEN-SNAP: '+snaps+' Paare angedockt (Fuge → '+N.gap+'m)');
    dorfB.forEach((B,i)=>{ B.q=lay.pl[i]; }); FC.brandwand(dorfB, N.gap);                         // die Brandwand VOR dem Los-Gesetz, wie der Export (die Traufe ueber dem Nachbarn ist kein Ueberlapp); der Ruf unten zaehlt dieselben Seiten
    { const E=FC.loseEntzerren(dorfB, lay.pl, plan.lose);                                        // DIE LOSE UEBERDECKEN SICH NIE: nach Snap und Brandwand, vor allem, was an einer Wand haengt — dieselbe Funktion wie der Export
      if(E.paare||E.rest.length) console.log('LOSE: '+E.paare+' Paare entzerrt'+(E.rest.length?', '+E.rest.length+' liegen noch ineinander':'')); }
    FC.mastWeicht(lay.pl, lay);                                                                  // DER MAST WEICHT DER GERUECKTEN WAND: nach dem Snap, vor Brunnen und Wandlaterne — dieselbe Funktion wie der Export
    FC.brunnenWeicht(dorfB, lay.pl, lay);                                                       // DER BRUNNEN WEICHT DEM HAUS (S4-N4): nach dem Snap — dieselbe Funktion wie exportSettlement
    FC.wandLaternen(dorfB, lay.pl, lay);
    FC.platzSaum(lay.pl, lay, plan);                                                            // DER PLATZ REICHT BIS ZUR BAUFLUCHT (Kommentar unten)
    { const Bs=dorfB.map(B=>B), n=FC.kircheVoll(plan, Bs, lay, voll);                            // DIE KIRCHE NIMMT FREIEN GRUND: nach dem Layout wächst die geschmälerte Kirche wie im Export (`kircheVoll`, das Layout bleibt)
      if(n) for(const k in voll){ const i=+k; if(Bs[i]!==dorfB[i]) dorfB[i]=Object.assign(massB(plan.houses[i], Bs[i]), {q:dorfB[i].q}); } } }   // DER PLATZ REICHT BIS ZUR BAUFLUCHT: nach dem Snap — dieselbe Funktion wie exportSettlement: nach dem Snap — dieselbe Funktion wie exportSettlement (die Flaechen malt die Schleife der Zonen unten)                                                     // DIE WANDLATERNE (K66-2): nach dem Snap an der Wand des Kerns — dieselbe Funktion wie exportSettlement
  const ORT=ortAufWelt(dp, plan, lay, hoehe);                                                      // DER ORT AUF DEM WELTGRUND (K10): jedes q trägt y
  dorfB.forEach((B,i)=>{ const q=lay.pl[i]; B.q=q; ymax=Math.max(ymax, ext[i].y1||0);
    if(B.lod==='voll'){ const wrap=new THREE.Group();
      wrap.rotation.y=q.phi; wrap.position.set(q.x,q.y,q.z); wrap.add(B.g); dorfGroup.add(wrap); wrap.updateMatrixWorld(true);
      const geoms={}; bakeHaus(B.g, B.p.col, geoms); B.meshes=finalizeGeoms(geoms);
      bauSolidsUndTueren(B, B.H, i); }
    else { B.ext=ext[i];
      const e=ext[i]; B.huelle={min:[e.x0,q.y,e.z0],max:[e.x1,q.y+e.y1,e.z1], th:q.phi, tx:q.x, tz:q.z, bi:i}; solids.push(B.huelle);   // HAUS-LEBENSZYKLUS: die Ganz-Haus-Hülle trägt fern; die Promotion tauscht sie gegen die Haus-Solids, die Demotion setzt sie zurück (EIN Zyklus je Haus)
      B.chunk=chunkKey(q.obb.cx,q.obb.cz);
      (dorfChunks[B.chunk]=dorfChunks[B.chunk]||{list:[],meshes:[],stufe:3,cx:0,cz:0,n:0}).list.push(i); } });
  for(const ck in dorfChunks){ const C=dorfChunks[ck]; C.cx=0; C.cz=0;
    C.list.forEach(bi=>{ C.cx+=dorfB[bi].q.obb.cx; C.cz+=dorfB[bi].q.obb.cz; }); C.cx/=C.list.length; C.cz/=C.list.length; }
  { const bwN=FC.brandwand(dorfB, plan.norm.gap);                                             // BRANDWAND-GESETZ wohnt im Kern (U6c, __fachwerkCore.brandwand) — parallele Nachbarn mit anliegender Fuge werden fensterlose Brandmauern, der Same erfährt es via hp.brandwand
    if(bwN) console.log('BRANDWAND: '+bwN+' anliegende Seiten erkannt'); }
  for(const ck in dorfChunks){ const C=dorfChunks[ck];                                        // WARMSTART-GESETZ: Chunks starten in ihrer DISTANZ-Stufe zum Spawn — der Spieler steht ab Sekunde 0 in Stufe-1-Umgebung statt sekundenlang im Vogel-Schwarm (Michis Nah-Destillat-Fotos)
    const dc=Math.max(0, Math.hypot(C.cx-lay.spawn.x, C.cz-lay.spawn.z)-34);
    const bs=Math.max(0.55, Math.min(1.35, Math.sqrt((RW.budget||170000)/170000)));   /*Quelle: der REGLER selbst — norm.budget war Epochen-Konstante (GEMESSEN 100%)*/         /*BUDGET-WARMSTART-GESETZ: die Startlast FOLGT dem Prim-Regler — Radien skalieren mit sqrt(Budget), der Teller-Vollausbau war reglertaub*/
    C.stufe = dc<100*bs? 1 : (dc<220*bs? 2 : 3);
    rebakeChunk(ck); }
  const W2=lay.welt;
  const glatt=(P)=>{ if(!P||P.length<3) return P;                                            // SPLINE-GESETZ: Catmull-Rom-Verdichtung (~2.2m) NUR am Band — der Graph bleibt unberührt; th aus der Spline selbst
    const gp=i=>P[Math.max(0,Math.min(P.length-1,i))], out=[];
    for(let i=0;i<P.length-1;i++){ const p0=gp(i-1),p1=gp(i),p2=gp(i+1),p3=gp(i+2);
      const L=Math.hypot(p2.x-p1.x,p2.z-p1.z), n2=Math.max(1,Math.min(12,Math.round(L/2.2)));
      for(let k=0;k<n2;k++){ const t=k/n2, t2=t*t, t3=t2*t;
        out.push({x:0.5*((2*p1.x)+(-p0.x+p2.x)*t+(2*p0.x-5*p1.x+4*p2.x-p3.x)*t2+(-p0.x+3*p1.x-3*p2.x+p3.x)*t3),
                  z:0.5*((2*p1.z)+(-p0.z+p2.z)*t+(2*p0.z-5*p1.z+4*p2.z-p3.z)*t2+(-p0.z+3*p1.z-3*p2.z+p3.z)*t3)}); } }
    out.push({x:P[P.length-1].x, z:P[P.length-1].z});
    for(let i=0;i<out.length;i++){ const a=out[Math.max(0,i-1)], b=out[Math.min(out.length-1,i+1)];
      out[i].th=Math.atan2(b.z-a.z, b.x-a.x); }
    return out; };
  const rib=(pts,w,y,prof)=>{ const v=[]; pts=glatt(pts);                                     /*QUERPROFIL-GESETZ: rib lernt Ingenieurs-Querschnitte — prof=[[offAnteil,dy],...]; ohne prof: flach wie eh (alle Alt-Aufrufe unberuehrt)*/
    const P5=prof||[[-1,0],[1,0]];
    for(let k=0;k+1<pts.length;k++){ const A=pts[k],B2=pts[k+1];
      const na=[-Math.sin(A.th),Math.cos(A.th)], nb=[-Math.sin(B2.th),Math.cos(B2.th)], h=w/2;
      for(let s6=0;s6+1<P5.length;s6++){ const o0=P5[s6][0]*h, o1=P5[s6+1][0]*h, y0=y+P5[s6][1], y1=y+P5[s6+1][1];
        v.push(A.x+na[0]*o1,y1,A.z+na[1]*o1, B2.x+nb[0]*o0,y0,B2.z+nb[1]*o0, A.x+na[0]*o0,y0,A.z+na[1]*o0);
        v.push(A.x+na[0]*o1,y1,A.z+na[1]*o1, B2.x+nb[0]*o1,y1,B2.z+nb[1]*o1, B2.x+nb[0]*o0,y0,B2.z+nb[1]*o0); } }
    const bg=new THREE.BufferGeometry(); bg.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); bg.computeVertexNormals(); return bg; };
  const modernS=plan.jahr>1880&&plan.staedtisch;                                              // EPOCHEN-BELAG-GESETZ: Erde → Pflaster → Asphalt, Gehweg-Material je Zeit getrennt (Michis Raumplanung)
  const pflasterS=!modernS&&plan.staedtisch&&plan.jahr>=1640;                                 // Barock pflastert (1719 fiel durch die alte 1720-Grenze — GEMESSEN)                                 // Barock/Gründerzeit: gepflasterte Stadt
  // DER DORF-BODEN (K10) — EINE Funktion dorfBodenY(x,z) trägt Bild UND Schritt (gravity liest dieselbe): die Höhe der Welt samt
  // dem Erdbau des Plans v2 (gelaende-core hoehe über ORT.L) im Bezug des Platzes, ein Raster der Kante ≥ 1 m über dem Dorf und
  // seinem Rand; zwischen den Knoten die Ebene des Dreiecks, das das Gitter zeigt (der Fuß steht auf dem Bild). Vorher war er 0
  // auf dem Land und im Deko-Fluss dessen Bett: das Dorf stand flach, gleich wo die Welt es trug.
  { const RAND=24, x0=W2.x0-RAND, z0=W2.z0-RAND, SX=W2.x1-W2.x0+2*RAND, SZ=W2.z1-W2.z0+2*RAND, zelle=Math.max(1.0, Math.max(SX,SZ)/240);
    const nx=Math.max(1,Math.ceil(SX/zelle)), nz=Math.max(1,Math.ceil(SZ/zelle)), gx=SX/nx, gz=SZ/nz, hy=new Float32Array((nx+1)*(nz+1));
    for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++) hy[j*(nx+1)+i]=GK.hoehe(ORT.L, ORT.ort.x+x0+gx*i, ORT.ort.z+z0+gz*j, true)-ORT.yRef;
    dorfBodenY=(x,z)=>{ let fx=(x-x0)/gx, fz=(z-z0)/gz, i=Math.floor(fx), j=Math.floor(fz);
      i=Math.max(0,Math.min(nx-1,i)); j=Math.max(0,Math.min(nz-1,j)); fx=Math.max(0,Math.min(1,fx-i)); fz=Math.max(0,Math.min(1,fz-j));
      const a=hy[j*(nx+1)+i], b=hy[j*(nx+1)+i+1], c=hy[(j+1)*(nx+1)+i], d=hy[(j+1)*(nx+1)+i+1];
      return fx+fz<=1? a+(b-a)*fx+(c-a)*fz : d+(c-d)*(1-fx)+(b-d)*(1-fz); };
    const pos=new Float32Array((nx+1)*(nz+1)*3), idx=[];
    for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++){ const o=(j*(nx+1)+i)*3; pos[o]=x0+gx*i; pos[o+1]=hy[j*(nx+1)+i]-0.02; pos[o+2]=z0+gz*j; }
    for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ const a=j*(nx+1)+i, b=a+1, c=a+nx+1, d=c+1; idx.push(a,c,b, b,c,d); }   // CCW von oben → Normale +y, FrontSide = Oberseite
    const bg=new THREE.BufferGeometry(); bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); bg.setIndex(idx); bg.computeVertexNormals();
    const gnd=new THREE.Mesh(bg,M.gras); gnd.receiveShadow=true; gnd.userData.dorfBoden=true; dorfGroup.add(gnd); }
  const ausstattung0=dorfGroup.children.length, solids0=solids.length;                       // ab hier: die Ausstattung, die auf den Boden fällt (bodenFall)
  const asMat= modernS? new THREE.MeshLambertMaterial({color:0x43464c, side:THREE.DoubleSide})
             : pflasterS? new THREE.MeshLambertMaterial({color:0x8f8a82, side:THREE.DoubleSide}) : M.weg;
  const gwMat= modernS? new THREE.MeshLambertMaterial({color:0x9aa0a6, side:THREE.DoubleSide})
             : pflasterS? new THREE.MeshLambertMaterial({color:0xb5b0a5, side:THREE.DoubleSide}) : null;
  const fuzMat=(modernS||pflasterS)? new THREE.MeshLambertMaterial({color:0xa9a49a, side:THREE.DoubleSide}) : null;   // FUSSGÄNGERZONEN-GESETZ: um den Platz herrscht der Mensch — ein Belag, kein Bordstein, keine Fahrspur-DNA
  const pzk=lay.platz? {x:lay.platz.cx, z:lay.platz.cz, r:Math.max(lay.platz.ex,lay.platz.ez)+11} : null;
  const offPts=(pts,off)=>pts.map(q=>({x:q.x-Math.sin(q.th)*off, z:q.z+Math.cos(q.th)*off, th:q.th}));
  const wMat=new THREE.MeshLambertMaterial({color:0xd9dbdd, side:THREE.DoubleSide});
  const bordMat=new THREE.MeshLambertMaterial({color:0x84898f, side:THREE.DoubleSide});
  lay.roads.forEach(rd=>{
    const fuz=!!(fuzMat&&pzk&&rd.pts.some(p2=>Math.hypot(p2.x-pzk.x,p2.z-pzk.z)<pzk.r));
    if(!fuz&&gwMat&&rd.gen<2){                                                                       /*BORDSTEIN-GLIEDER-GESETZ: die alten VOLLBREITEN Deckplatten (w+2.5@0.115 / w+2.2@0.13) lagen ZENTRIERT UEBER der Fahrbahn — Asphalt+Mittellinie waren seit je UNSICHTBAR (Michis Grau). Jetzt: je Seite EIN Randstein mit FLANKE bis in die Rinne + EIN Gehwegstreifen — der Querschnitt besteht aus Gliedern, nicht Decken.*/
      const profBi=[[-1,-0.082],[-0.82,-0.082],[-0.45,-0.012],[1,0]];                           /*Strassenflanke faellt 0.115→0.033 (Rinne 0.025+Anschlag)*/
      const profBa=[[-1,0],[0.45,-0.012],[0.82,-0.082],[1,-0.082]];
      for(const sg7 of [-1,1]){ const kp7=offPts(rd.pts, sg7*(rd.w/2+0.175));
        const km=new THREE.Mesh(rib(kp7,0.35,0.115, sg7>0?profBi:profBa),bordMat); km.receiveShadow=true; dorfGroup.add(km);
        const gp7=offPts(rd.pts, sg7*(rd.w/2+0.35+0.55));
        const gm=new THREE.Mesh(rib(gp7,1.1,0.13),gwMat); gm.receiveShadow=true; dorfGroup.add(gm); }
      for(let k=0;k+2<rd.pts.length;k+=2){ const A=rd.pts[k],B2=rd.pts[k+2];
        const dx=B2.x-A.x, dz=B2.z-A.z, len=Math.hypot(dx,dz)+0.3, ang=Math.atan2(-dz,dx), mx=(A.x+B2.x)/2, mz=(A.z+B2.z)/2;
        for(const sg of [-1,1]){ const ox=-Math.sin(A.th)*sg*(rd.w/2+0.6), oz=Math.cos(A.th)*sg*(rd.w/2+0.6);
          solids.push({min:[-len/2,0,-0.62],max:[len/2,0.13,0.62], th:ang, tx:mx+ox, tz:mz+oz, gw:1}); } } }
    const kr=Math.min(0.075, rd.w*0.0125);                                                    /*STRASSEN-QUERPROFIL-GESETZ: die Fahrbahn ist ein BAUWERK — modern/pflaster: Bombierung 2.5% zur Mitte + Rinnstein-Mulde beidseits (Wasser laeuft AUSSEN); Erde-Gasse: MITTELRINNE wie das Mittelalter baute (Wasser laeuft INNEN)*/
    const prof = fuz? null
      : (modernS||pflasterS)? [[-1,-0.010],[-0.86,-0.020],[-0.78,0],[0,kr],[0.78,0],[0.86,-0.020],[1,-0.010]]
      : [[-1,0.004],[-0.16,0.004],[0,-0.026],[0.16,0.004],[1,0.004]];
    const m=new THREE.Mesh(rib(rd.pts,rd.w,0.045,prof),fuz?fuzMat:asMat); m.receiveShadow=true; dorfGroup.add(m);
    if((modernS||pflasterS)&&!fuz&&rd.gen===0){ for(let gk=1;gk<rd.pts.length;gk+=3){ const q5=rd.pts[gk];   /*GULLY sitzt IN der Rinnstein-Tieflinie (off 0.86, y Krone−Mulde) — Entwaesserung folgt der Physik, nicht dem Zufall*/
      const gu=new THREE.Mesh(new THREE.BoxGeometry(0.52,0.018,0.52), M.dunkel);
      gu.position.set(q5.x-Math.sin(q5.th)*(rd.w/2*0.86), 0.045-0.020+0.011, q5.z+Math.cos(q5.th)*(rd.w/2*0.86)); gu.rotation.y=-q5.th; dorfGroup.add(gu); } }
    if(!fuz&&modernS&&rd.gen===0){ for(let k=0;k+1<rd.pts.length;k+=2){                              // MITTELLINIEN-GESETZ: gestrichelt entlang der Kurve
        const seg=[rd.pts[k],rd.pts[k+1]]; const lm=new THREE.Mesh(rib(seg,0.15,0.045+kr+0.005),wMat); dorfGroup.add(lm); } }   /*MITTELLINIE AUF DER KRONE: 0.055 lag unter der Bombierung — Markierungen reiten das Profil*/
    if(!fuz&&modernS&&rd.gen===1&&rd.pts.length>3){ const q=rd.pts[1], ang=-q.th;                    // ZEBRA-GESETZ an der Einmündung
      const krZ=Math.min(0.075, rd.w*0.0125);                                                /*ZEBRA-PROFILFOLGE: drei Segmente je Streifen reiten die Bombierung — Rand/Krone/Rand*/
      for(let z2=0;z2<5;z2++){ const u=1.2+z2*0.62, px=q.x+Math.cos(q.th)*u, pz=q.z+Math.sin(q.th)*u, nx=-Math.sin(q.th), nz=Math.cos(q.th);
        for(const [oA,yA] of [[-rd.w*0.30, 0.045+krZ*0.45+0.008],[0, 0.045+krZ+0.008],[rd.w*0.30, 0.045+krZ*0.45+0.008]]){
          const zb=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.012,rd.w*0.30),wMat);
          zb.position.set(px+nx*oA, yA, pz+nz*oA); zb.rotation.y=ang; dorfGroup.add(zb); } } }
    if(!modernS&&!pflasterS&&!fuz&&rd.gen===0){ for(const sg of [-0.78,0.78]){                 // SPURRILLEN nur in ERDE — Karren graben sich nicht in Pflaster                                    // SPURRILLEN-GESETZ: Karren gruben sich ein
        const sp=new THREE.Mesh(rib(offPts(rd.pts,sg),0.32,0.048),mLay('boden')); sp.receiveShadow=true; dorfGroup.add(sp); } } });
  lay.feldwege.forEach(fw=>{ const m=new THREE.Mesh(rib(fw.pts,fw.w,0.03),M.weg); m.receiveShadow=true; dorfGroup.add(m); });
  if(lay.platz){ const pz=lay.platz, pm=new THREE.Mesh(new THREE.BoxGeometry(pz.ex*2,0.09,pz.ez*2),(pz.typ==='gras')?M.gras:((modernS||pflasterS)?new THREE.MeshLambertMaterial({color:0xa9a49a, side:THREE.DoubleSide}):M.weg));   // MARKT trägt den Zonen-Belag
    pm.position.set(pz.cx,0.045,pz.cz); pm.receiveShadow=true; dorfGroup.add(pm); }
  const netzAm=(netze,x,z,gier)=>{ netze.forEach(N=>{ const g=new THREE.BufferGeometry();   // EIN STUECK DER EINFRIEDUNG (mauer-im-stoff): das Netz des Gesetzbuchs je Stoff (fachwerk mauerNetz · zaunNetz) im Layout-Stoff seiner Rolle — dasselbe Netz legt die Welt in den Satz ihres Bau-Stoffs (_einfriedungLege); bis hier baute das Labor je Wand, Krone, Turm und Dach einen Quader
      g.setAttribute('position',new THREE.BufferAttribute(N.pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(N.nrm,3)); g.setAttribute('uv',new THREE.BufferAttribute(N.uv,2)); g.setIndex(new THREE.BufferAttribute(N.idx,1));
      { const tn=FC.MAUER_GESTALT.ton[N.stoff], c0=tn!=null?FC._linHex(tn):FC._colFor(N.stoff), fk=new Float32Array(N.farbe.length); for(let i=0;i<fk.length;i++) fk[i]=N.farbe[i]/(c0[i%3]||1); g.setAttribute('color',new THREE.BufferAttribute(fk,3)); }   // der Ton je Ecke als Faktor auf den Stoff der Rolle (das Mauerwerk der Lagen, wehr mosaik; die Untersicht)
      const me=new THREE.Mesh(g,mLay(N.stoff)); me.position.set(x,0,z); me.rotation.y=gier; me.castShadow=true; me.receiveShadow=true; dorfGroup.add(me); }); };
  if(lay.mauer){ const MG=FC.mauerGestalt(lay.mauer, plan.region, plan.jahr), W=MG.wand, T=MG.turm, BW=MG.bollwerk;      // DIE WEHR IHRER ZEIT (fachwerk MAUER_FORM, mensch.macht.wehrbau#2): Palisade · Steinring · Bastion in Gestalt und Maßen des Gesetzbuchs (mauerNetz: Wehrgang, Brustwehr, Zinnen, Zeltdach, Pfähle) — dasselbe Netz baut die Welt (_stlMauerBuild)
    MG.segs.forEach((sg,si)=>{ const dx=sg.x1-sg.x0, dz=sg.z1-sg.z0, lang=Math.hypot(dx,dz), len=lang+W.ueber;
      const ang=Math.atan2(-dz,dx), gier=Math.atan2(dx,dz), mx=(sg.x0+sg.x1)/2, mz=(sg.z0+sg.z1)/2;
      netzAm(FC.mauerNetz(MG,{art:'wand', lang:lang, fuss:0, steig:0, aussen:(Math.cos(gier)*mx-Math.sin(gier)*mz>=0?1:-1), saat:si+1}), mx, mz, gier);   // +x des Stücks zeigt vom Ort weg: dort stehen Brustwehr und Zinnen
      solids.push({min:[-len/2,0,-W.dick/2],max:[len/2,W.hoch,W.dick/2], th:ang, tx:mx, tz:mz}); });
    const tB=T?T.breit:BW?BW.vor*Math.SQRT2:0, tH=T?T.hoch:BW?BW.hoch:0;   // der Turm oder das Bollwerk (die Raute, ihre innere Ecke am Ring)
    const WK=window.__wehrCore;   // die Tuerme im Takt der Schussweite und die Torbauten der Strassen (wehr mauerTuerme · mauerTore) — dieselben Listen legt die Welt (_stlMauerBuild)
    if(tB>0) WK.mauerTuerme(MG).forEach((tw,ti)=>{ netzAm(FC.mauerNetz(MG,{art:'turm', fuss:0, saat:ti+1}), tw.x, tw.z, tw.gier);
      const hb=BW?tB/2:tw.halb; solids.push({min:[tw.x-hb,0,tw.z-hb],max:[tw.x+hb,tH,tw.z+hb]}); });
    WK.mauerTore(MG, lay.roads).forEach((g,gi)=>netzAm(FC.mauerNetz(MG,{art:'tor', fuss:0, saat:gi+1, breit:g.breit}), g.x, g.z, g.gier)); }
  lay.brunnen.forEach(b3=>{ const bg2=ausstattungAm('brunnen', b3.x, b3.z, 0); dorfGroup.add(bg2);   // AUSSTATTUNG: der Ziehbrunnen kommt aus dem Gesetzbuch (Lab = Welt)
    solids.push({min:[b3.x-0.95,0,b3.z-0.95],max:[b3.x+0.95,0.75,b3.z+0.95]}); });
  lay.fences.forEach((f,fi)=>{ const dx=f.x1-f.x0, dz=f.z1-f.z0, len=Math.hypot(dx,dz); if(len<0.8)return;
    const ang=Math.atan2(-dz,dx), mx=(f.x0+f.x1)/2, mz=(f.z0+f.z1)/2;
    netzAm(FC.zaunNetz(len,0,fi+1), mx, mz, Math.atan2(dx,dz));   // der Zaun des Gesetzbuchs (Pfosten und zwei Riegel) — dasselbe Netz legt die Welt (_stlWegeRaten)
    solids.push({min:[-len/2,0,-0.08],max:[len/2,0.95,0.08], th:ang, tx:mx, tz:mz}); });
  lay.felder.forEach(f=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(f.ex*2,0.1,f.ez*2),mLay('lehm'));
    m.position.set(f.cx,0.05,f.cz); m.rotation.y=f.phi; m.receiveShadow=true; dorfGroup.add(m);
    const nfu=Math.max(2,(f.ez*2/1.6)|0); for(let q2=1;q2<nfu;q2++){ const fu=new THREE.Mesh(new THREE.BoxGeometry(f.ex*2-0.8,0.05,0.28),mLay('boden'));
      const lz=-f.ez+q2*2*f.ez/nfu, c2=Math.cos(f.phi), s3=Math.sin(f.phi);
      fu.position.set(f.cx+lz*s3,0.11,f.cz+lz*c2); fu.rotation.y=f.phi; fu.receiveShadow=true; dorfGroup.add(fu); } });
  lay.staende.forEach(st=>{ const pz=lay.platz;                                                 // AUSSTATTUNG: der Marktstand kommt aus dem Gesetzbuch, die Front schaut zur Platz-Mitte (dieselbe Regel wie die Welt)
    const ry=Number.isFinite(st.th)? st.th : (pz? Math.atan2(-(pz.cx-st.x), -(pz.cz-st.z)) : 0);   // die Reihen des Markts der Stadt tragen ihre Front (STADT_GRAMMATIK), der Stand des Dorfs schaut zur Mitte
    dorfGroup.add(ausstattungAm('marktstand', st.x, st.z, ry));
    solids.push({min:[-1.05,0,-0.5],max:[1.05,0.9,0.5], th:ry, tx:st.x, tz:st.z}); });
  (lay.zonen||[]).forEach(q=>{ if(q.form!=='kasten') return;                                    // DIE STADT DER GRAMMATIK: ihre Flächen (der Rasen des Friedhofs) und die Gegenstände ihrer Viertel (das Grab) — derselbe Plan, den die Welt hebt
    const m=new THREE.Mesh(new THREE.BoxGeometry(q.ex*2,0.06,q.ez*2),q.belag==='gras'?M.gras:M.weg); m.position.set(q.cx,0.03,q.cz); m.rotation.y=q.phi; m.receiveShadow=true; dorfGroup.add(m); });
  (lay.gegenstaende||[]).forEach(q=>{ const T=FC.AUSSTATTUNG[q.art].tritt; dorfGroup.add(ausstattungAm(q.art, q.x, q.z, q.th));
    solids.push({min:[-T.ex,0,-T.ez],max:[T.ex,0.9,T.ez], th:q.th, tx:q.x, tz:q.z}); });
  { let dh=((plan.seed||7)*1103515245+12345)>>>0; const dr=()=>{ dh^=dh<<13; dh^=dh>>>17; dh^=dh<<5; dh>>>=0; return (dh&0xffff)/0x10000; };   /*AUSSTATTUNGS-DNA + PLATZIERUNGS-BEDINGUNGS-GESETZ: jedes Ding hat REALITAETS-Bedingungen — frei() prueft Fahrbahn+Fluss, setzFrei() streut bis erfuellt*/
    const frei=(x,z,r)=>{
      for(const rd2 of lay.roads){ for(let i2=0;i2+1<rd2.pts.length;i2++){ const A2=rd2.pts[i2],B3=rd2.pts[i2+1];
        const dx2=B3.x-A2.x,dz2=B3.z-A2.z,L3=dx2*dx2+dz2*dz2||1; let t2=((x-A2.x)*dx2+(z-A2.z)*dz2)/L3; t2=Math.max(0,Math.min(1,t2));
        if(Math.hypot(x-(A2.x+dx2*t2), z-(A2.z+dz2*t2)) < rd2.w/2+r) return false; } }
      return true; };
    const setzFrei=(fn,x,z,r,streu)=>{ for(let v2=0;v2<7;v2++){ const ax=x+(v2?(dr()*2-1)*streu:0), az=z+(v2?(dr()*2-1)*streu:0);
      if(frei(ax,az,r)){ fn(ax,az); return true; } } return false; };
    const fass=(x,z)=>{ const g3=new THREE.Group(); g3.position.set(x,0,z); g3.rotation.y=dr()*3.14;   /*FASS-SAME: die Form WÄCHST aus Böttcher-Regeln — Daubenzahl=⌈Umfang/Daubenbreite⌉, Bauchung als Neigung, Reifenzahl aus der Höhe*/
      const rF=0.26, hF=0.66, dB=0.088, nD=Math.ceil(2*Math.PI*rF/dB);
      for(let d3=0;d3<nD;d3++){ const a3=d3/nD*2*Math.PI;
        const st5=new THREE.Mesh(new THREE.BoxGeometry(dB*0.96, hF, 0.03), mLay('holz'));
        st5.position.set(Math.cos(a3)*rF, hF/2, Math.sin(a3)*rF);
        st5.rotation.order='YXZ'; st5.rotation.y=-a3+Math.PI/2; st5.rotation.x=0.0;
        g3.add(st5); }
      const nR=Math.max(2, Math.round(hF/0.3));
      for(let r3=0;r3<nR;r3++){ const hy=0.1+r3*(hF-0.2)/(nR-1);
        for(const ay of [0,Math.PI/4]){ const rg=new THREE.Mesh(new THREE.BoxGeometry(rF*2+0.05,0.045,rF*2+0.05), M.dunkel); rg.position.y=hy; rg.rotation.y=ay; g3.add(rg); } }
      dorfGroup.add(g3); };
    const bank=(x,z,th)=>{ const g3=new THREE.Group(); g3.position.set(x,0,z); g3.rotation.y=th;   /*BANK-SAME: Tischler-Regeln — Sitzhöhe 0.45 (Norm), Tiefe 0.42, Länge=Plätze×0.62, Lehne=Sitz+0.32 bei 8° Neigung, Bein=Sitz/10*/
      const nP=2, sH=0.45, sT=0.42, L4=nP*0.62, bQ=sH/10;
      const si=new THREE.Mesh(new THREE.BoxGeometry(L4,0.07,sT), mLay('holz')); si.position.y=sH+0.035; g3.add(si);
      for(const lx of [-(L4/2-bQ),(L4/2-bQ)]){ const be=new THREE.Mesh(new THREE.BoxGeometry(bQ,sH,sT-0.06), mLay('holz')); be.position.set(lx,sH/2,0); g3.add(be); }
      const le=new THREE.Mesh(new THREE.BoxGeometry(L4,0.32,0.055), mLay('holz')); le.position.set(0,sH+0.30,-(sT/2-0.03)); le.rotation.x=-0.14; g3.add(le);
      dorfGroup.add(g3); };
    const heu=(x,z)=>{ const g3=new THREE.Group(); g3.position.set(x,0,z); g3.rotation.y=dr()*3.14;
      const h1=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.9,1.5), mLay('stroh')); h1.position.y=0.45; g3.add(h1);
      const h2=new THREE.Mesh(new THREE.BoxGeometry(1.05,0.6,1.05), mLay('stroh')); h2.position.y=1.13; h2.rotation.y=Math.PI/4; g3.add(h2);
      const st3=new THREE.Mesh(new THREE.BoxGeometry(0.09,2.0,0.09), mLay('holz')); st3.position.y=1.0; g3.add(st3);
      dorfGroup.add(g3); };
    const karren=(x,z,th)=>{ const g3=new THREE.Group(); g3.position.set(x,0,z); g3.rotation.y=th;   /*KARREN-SAME: Stellmacher-Regeln — Rad-Ø=Bettbreite×0.72 (Spurstabilität), Achshöhe=Rad/2, Bettboden=Achse+0.14, Deichsel=Bettlänge×0.8*/
      const bB=0.95, bL=1.7, radD=bB*0.72, achsH=radD/2, bettY=achsH+0.14+0.15;
      const bett=new THREE.Mesh(new THREE.BoxGeometry(bL,0.3,bB), mLay('holz')); bett.position.y=bettY; g3.add(bett);
      for(const dz3 of [-(bB/2+0.06),(bB/2+0.06)]){ const w1=new THREE.Mesh(new THREE.BoxGeometry(radD,radD,0.07), mLay('holz')); w1.position.set(-bL*0.2,achsH,dz3);
        const w2=w1.clone(); w2.rotation.z=Math.PI/4; g3.add(w1); g3.add(w2); }
      for(const dz3 of [-0.3,0.3]){ const gr=new THREE.Mesh(new THREE.BoxGeometry(bL*0.8,0.06,0.07), mLay('holz')); gr.position.set(bL*0.55+bL*0.4,bettY-0.06,dz3); gr.rotation.z=-0.12; g3.add(gr); }
      dorfGroup.add(g3); };
    if(lay.platz&&lay.platz.typ!=='gras'){ const pz3=lay.platz;                                // PLATZ → BÄNKE an den Kanten, Blick zur Mitte
      for(const [bx,bz,bth] of [[pz3.cx-pz3.ex+1.1,pz3.cz,Math.PI/2],[pz3.cx+pz3.ex-1.1,pz3.cz,-Math.PI/2],[pz3.cx,pz3.cz-pz3.ez+1.1,0]]) bank(bx,bz,bth);
      setzFrei((ax,az)=>karren(ax,az,dr()*3.14), pz3.cx+pz3.ex*0.55, pz3.cz+pz3.ez*0.62, 0.9, 2.4);
      for(let f3=0;f3<3;f3++) setzFrei(fass, pz3.cx-pz3.ex*0.7+dr()*0.8, pz3.cz+pz3.ez*0.7-dr()*0.8, 0.5, 1.8); }
    lay.felder.forEach(f3=>{ const nH2=1+((dr()*3)|0);                                        /*VORGEWENDE-GESETZ: Heuballen am Wendestreifen der Schmalseiten — nie ueber den Furchen*/
      for(let k3=0;k3<nH2;k3++){ const sk=(dr()<0.5)?-1:1;
        heu(f3.cx + sk*f3.ex*0.82, f3.cz - f3.ez*0.7 + dr()*f3.ez*1.4); } });
    if(fuzMat&&pzk&&lay.laternen.length>1){ const nahL=lay.laternen.filter(l3=>Math.hypot(l3.x-pzk.x,l3.z-pzk.z)<pzk.r+6);   // SCHICHT-4: WIMPELKETTEN über der Fußgängerzone — der Markt feiert
      for(let k3=0;k3+1<nahL.length&&k3<6;k3+=2){ const A5=nahL[k3], B5=nahL[k3+1];
        const dx5=B5.x-A5.x, dz5=B5.z-A5.z, L5=Math.hypot(dx5,dz5); if(L5<3||L5>26) continue;
        const lH5=Math.max(2.7,Math.min(4.6,0.55*plan.norm.strasseW+1.6))-0.35;
        for(let s5=0;s5<14;s5++){ const t6=(s5+0.5)/14, sag6=Math.sin(t6*Math.PI)*0.55;       /*WIMPEL-SEIL: die Kette braucht ihr Seil — sonst schwebt Konfetti (Michis Bild)*/
          const sl=new THREE.Mesh(new THREE.BoxGeometry(L5/14+0.04,0.025,0.025), M.dunkel);
          sl.position.set(A5.x+dx5*t6, lH5-sag6, A5.z+dz5*t6); sl.rotation.y=Math.atan2(dz5,dx5); dorfGroup.add(sl); }
        for(let w5=1;w5<=6;w5++){ const t5=w5/7, sag=Math.sin(t5*Math.PI)*0.55;
          const wp=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.3,0.03), new THREE.MeshLambertMaterial({color:[0xb0533a,0xd0a94a,0x5f7a4a,0x7a5fa0][w5&3], side:THREE.DoubleSide}));
          wp.position.set(A5.x+dx5*t5, lH5-sag-0.17, A5.z+dz5*t5); wp.rotation.y=Math.atan2(dz5,dx5); dorfGroup.add(wp); } } }
    if(lay.brunnen.length){ const b6=lay.brunnen[0];                                          // SCHICHT-4: TAUBEN am Brunnen — kleines Leben, große Wirkung
      for(let k3=0;k3<4+((dr()*3)|0);k3++){ const a6=dr()*6.28, r6=0.6+dr()*2.2;
        const tx6=b6.x+Math.cos(a6)*r6, tz6=b6.z+Math.sin(a6)*r6; if(!frei(tx6,tz6,0.12)) continue;
        const tb=new THREE.Group(); tb.position.set(tx6, 0.72*((dr()<0.4)?1:0)+0.06, tz6); tb.rotation.y=dr()*6.28;
        const k6=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.11,0.1), mLay('stein')); k6.position.y=0.055; tb.add(k6);
        const h6=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.07,0.06), mLay('stein')); h6.position.set(0.09,0.12,0); tb.add(h6);
        dorfGroup.add(tb); } }
    if(plan.staedtisch&&plan.jahr<600){                                                       /*ANTIKE-AUSSTATTUNG: Amphoren, Trog, Meilensteine, Zisterne — die 222er-Strasse hoert auf leer zu sein*/
      const amph=(x,z)=>{ const g3=new THREE.Group(); g3.position.set(x,0,z); g3.rotation.y=dr()*3.14;
        const b1=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.62,0.34), mLay('lehm')); b1.position.y=0.31; g3.add(b1);
        const b2=b1.clone(); b2.rotation.y=Math.PI/4; g3.add(b2);
        const hals=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.18,0.16), mLay('lehm')); hals.position.y=0.71; g3.add(hals);
        dorfGroup.add(g3); };
      if(lay.platz){ for(let a7=0;a7<5;a7++) setzFrei(amph, lay.platz.cx-lay.platz.ex*0.6+dr()*lay.platz.ex*1.2, lay.platz.cz-lay.platz.ez*0.72, 0.4, 1.6);
        const zi7=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.07,1.5), mLay('stein')); zi7.position.set(lay.platz.cx+lay.platz.ex*0.35, 0.045, lay.platz.cz+lay.platz.ez*0.3); zi7.rotation.y=0.4; dorfGroup.add(zi7);
        const zi8=zi7.clone(); zi8.rotation.y=0.4+Math.PI/4; dorfGroup.add(zi8); }
      if(lay.brunnen.length){ const b7=lay.brunnen[0];
        const tr7=new THREE.Mesh(new THREE.BoxGeometry(1.7,0.42,0.62), mLay('stein')); tr7.position.set(b7.x+1.9,0.21,b7.z+0.4); dorfGroup.add(tr7);
        const wa7=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.05,0.46), new THREE.MeshLambertMaterial({color:0x5f88a8})); wa7.position.set(b7.x+1.9,0.40,b7.z+0.4); dorfGroup.add(wa7); }
      const lang7=lay.roads.filter(r7=>r7.gen<2).sort((a7,b7)=>(b7.len||0)-(a7.len||0))[0];
      if(lang7){ for(const u7 of [10, (lang7.len||30)*0.6]){ const k7=Math.min(lang7.pts.length-1,(u7/2.2)|0), q7=lang7.pts[k7];
        const ms=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.95,0.3), mLay('stein')); ms.position.set(q7.x-Math.sin(q7.th)*(lang7.w/2+0.9),0.475,q7.z+Math.cos(q7.th)*(lang7.w/2+0.9)); dorfGroup.add(ms);
        const mk7=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.1,0.34), mLay('stein')); mk7.position.set(ms.position.x,0.99,ms.position.z); dorfGroup.add(mk7); } } }
    { const nB=plan.staedtisch? Math.min(44, 12+((plan.houses&&plan.houses.length)||20)/2|0) : 8;   /*BEWOHNER-SILHOUETTEN: die Stadt hat Menschen — zwei Kutten-Gruppen, instanziert, am Gehwegrand und Platz*/
      const posB=[]; let vers=0;
      while(posB.length<nB && vers<nB*9){ vers++;
        const rd7=lay.roads[(dr()*lay.roads.length)|0]; if(!rd7||rd7.pts.length<4) continue;
        const q7=rd7.pts[1+((dr()*(rd7.pts.length-2))|0)], sg7=dr()<0.5?-1:1;
        const bx7=q7.x-Math.sin(q7.th)*sg7*(rd7.w/2+0.9+dr()*0.8), bz7=q7.z+Math.cos(q7.th)*sg7*(rd7.w/2+0.9+dr()*0.8);
        posB.push({x:bx7,z:bz7,th:dr()*6.28}); }
      if(lay.platz) for(let p7=0;p7<Math.min(8,nB/3|0);p7++) posB.push({x:lay.platz.cx+(dr()-0.5)*lay.platz.ex*1.4, z:lay.platz.cz+(dr()-0.5)*lay.platz.ez*1.4, th:dr()*6.28});
      const mtxB=new THREE.Matrix4();
      for(const [tint7, teil7] of [[0x6b5a48, posB.filter((_,i7)=>i7%2===0)],[0x8a8378, posB.filter((_,i7)=>i7%2===1)]]){ if(!teil7.length) continue;
        const kk=new THREE.InstancedMesh(new THREE.BoxGeometry(0.36,1.06,0.24), new THREE.MeshLambertMaterial({color:tint7}), teil7.length);
        const kf=new THREE.InstancedMesh(new THREE.BoxGeometry(0.17,0.19,0.17), new THREE.MeshLambertMaterial({color:0xc9a583}), teil7.length);
        teil7.forEach((p7,i7)=>{ kk.setMatrixAt(i7, mtxB.makeRotationY(p7.th).setPosition(p7.x,0.53,p7.z));
          kf.setMatrixAt(i7, mtxB.makeRotationY(p7.th).setPosition(p7.x,1.16,p7.z)); });
        kk.name='inst_bewohner'; kk.castShadow=true;
        [kk,kf].forEach(im=>{ im.instanceMatrix.needsUpdate=true; dorfGroup.add(im); }); } }
    if(plan.jahr<1905){ for(const rd7 of lay.roads){ if(!rd7.quer||(rd7.len||0)<16) continue;   /*GASSEN-WAESCHE: Leinen quer ueber die Binnengasse — das Gassenbild schlechthin*/
      const k7=(rd7.pts.length/2)|0, q7=rd7.pts[k7], nx7=-Math.sin(q7.th), nz7=Math.cos(q7.th), sp7=rd7.w/2+1.1;
      const seg7=10; for(let s7=0;s7<seg7;s7++){ const t7=(s7+0.5)/seg7, sag7=Math.sin(t7*Math.PI)*0.35;
        const sl7=new THREE.Mesh(new THREE.BoxGeometry(sp7*2/seg7+0.03,0.02,0.02), M.dunkel);
        sl7.position.set(q7.x+nx7*(t7*2-1)*sp7, 3.05-sag7, q7.z+nz7*(t7*2-1)*sp7); sl7.rotation.y=Math.atan2(nz7,nx7); dorfGroup.add(sl7); }
      for(const tw of [-0.35,0.15,0.55]){ const tu=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.42,0.02), new THREE.MeshLambertMaterial({color:[0xd8d2c4,0x9db3c8,0xc4a58f][((tw*10+9)|0)%3], side:THREE.DoubleSide}));
        tu.position.set(q7.x+nx7*tw*sp7, 2.83-Math.sin((tw/2+0.5)*Math.PI)*0.3, q7.z+nz7*tw*sp7); tu.rotation.y=Math.atan2(nz7,nx7); dorfGroup.add(tu); } } }
    if(plan.staedtisch&&plan.jahr<1935){ let gp7=0;                                            /*STRASSEN-LEBEN: geparkte Karren an Nebenstrassen — die Wirtschaft steht am Rand*/
      for(const rd7 of lay.roads){ if(rd7.gen!==1||gp7>=4) continue; const L7=rd7.len||((rd7.pts.length-1)*2.2);
        for(let u7=14; u7<L7-8 && gp7<4; u7+=26+dr()*18){ const k7=Math.min(rd7.pts.length-1,(u7/2.2)|0), q7=rd7.pts[k7], sg7=dr()<0.5?-1:1;
          const kx7=q7.x-Math.sin(q7.th)*sg7*(rd7.w/2+1.7), kz7=q7.z+Math.cos(q7.th)*sg7*(rd7.w/2+1.7);
          if(frei(kx7,kz7,0.8)){ karren(kx7,kz7,q7.th+(dr()<0.5?0:Math.PI)); gp7++; } } } }
    if(!plan.staedtisch&&lay.feldwege.length){ const fw4=lay.feldwege[0].pts;                  // DORFAUSGANG → BILDSTOCK am ersten Feldweg
      if(fw4&&fw4.length>1){ const A4=fw4[1]; const g4=new THREE.Group(); g4.position.set(A4.x+1.3,0,A4.z+1.3);
        const p4=new THREE.Mesh(new THREE.BoxGeometry(0.24,1.7,0.24), mLay('stein')); p4.position.y=0.85; g4.add(p4);
        const n4=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.5,0.34), mLay('stein')); n4.position.y=1.85; g4.add(n4);
        const d4=new THREE.Mesh(new THREE.BoxGeometry(0.68,0.09,0.5), M.ziegel); d4.position.y=2.16; g4.add(d4);
        dorfGroup.add(g4); } } }
  if(lay.laternen.length){                                                                    /*DIE LATERNE aus dem Gesetzbuch (K10 x K11, fachwerk AUSSTATTUNG laterne): Lab = Welt - derselbe Leib (Eisenmast, Glas-Kopf, Haube), dasselbe Licht-Datum LICHT_GESETZ.laterne; die Elektro-Bauart des Saums fiel mit dem Zwilling*/
    const mtx=new THREE.Matrix4(), maste=lay.laternen.filter(la=>!la.wand);                  /*je Gestalt und Rolle EIN InstancedMesh (metall, glas): der Mast und die Wandlaterne (K66-2) je zwei Draws fuer alle*/
    for(const [rz,name,liste] of [['laterne','inst_laternen_',maste],['wandlaterne','inst_wandlaternen_',lay.laternen.filter(la=>la.wand)]]){ if(!liste.length) continue;
      const lg=FC.buildInstance(rz, 1, 0);
      lg.traverse(o=>{ if(!o.isMesh) return; const im=new THREE.InstancedMesh(o.geometry, o.material, liste.length); im.name=name+((o.material.userData&&o.material.userData.__seh)||'teil');
        liste.forEach((la,i)=>im.setMatrixAt(i, mtx.makeRotationY(-(la.th||0)).setPosition(la.x,0,la.z)));
        im.instanceMatrix.needsUpdate=true; im.castShadow=o.castShadow; im.receiveShadow=true; dorfGroup.add(im); }); }
    maste.forEach(la=>solids.push({min:[la.x-0.12,-0.2,la.z-0.12],max:[la.x+0.12,3.4,la.z+0.12]}));   /*die Wandlaterne haengt ueber dem Kopf: kein Solid*/
    if(modernS){ maste.forEach((la,i)=>{ if(i%2) return;                                /*MUELLEIMER hinter dem Mast: Gehwegseite = GEGEN die Arm-Richtung — nie zur Fahrbahn*/
      const bx7=la.x-Math.cos(la.th||0)*0.5, bz7=la.z-Math.sin(la.th||0)*0.5;
      const mu=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.55,0.34), M.dunkel); mu.position.set(bx7,0.275,bz7); dorfGroup.add(mu);
      const mr=new THREE.Mesh(new THREE.BoxGeometry(0.38,0.05,0.38), M.metall); mr.position.set(bx7,0.56,bz7); dorfGroup.add(mr); }); }
    }
  if(plan.staedtisch&&plan.jahr>1700){                                                        /*ALTSTADT-BODEN-GESETZ: im Kern liegt PFLASTER zwischen den Haeusern, nicht Wiese — das Quartier ist Gewebe, kein Rasen mit Bauten*/
    let zx=0,zz=0,zn=0,rmx=20; for(const rd9 of lay.roads) for(const q9 of rd9.pts){ zx+=q9.x; zz+=q9.z; zn++; }
    zx/=Math.max(1,zn); zz/=Math.max(1,zn);
    for(const rd9 of lay.roads) for(const q9 of rd9.pts){ const d9=Math.hypot(q9.x-zx,q9.z-zz); if(d9>rmx)rmx=d9; }
    const rK=rmx*0.40, seg9=52, pos9=[];
    for(let s9=0;s9<seg9;s9++){ const a0=s9/seg9*6.2832, a1=(s9+1)/seg9*6.2832;
      pos9.push(zx,0.012,zz, zx+Math.cos(a1)*rK,0.012,zz+Math.sin(a1)*rK, zx+Math.cos(a0)*rK,0.012,zz+Math.sin(a0)*rK); }
    const bgA=new THREE.BufferGeometry(); bgA.setAttribute('position', new THREE.Float32BufferAttribute(pos9,3)); bgA.computeVertexNormals();
    const mA=new THREE.Mesh(bgA, new THREE.MeshLambertMaterial({color:0xb3ac9c, side:THREE.DoubleSide})); mA.receiveShadow=true; dorfGroup.add(mA);
    lay.altstadtR={x:zx,z:zz,r:rK}; }
  { let wh=((plan.seed||5)*2246822519+101)>>>0; const wr=()=>{ wh^=wh<<13; wh^=wh>>>17; wh^=wh<<5; wh>>>=0; return (wh&0xffff)/0x10000; };   /*WALD-GESETZ: das Umland ist nicht NICHTS — Blob-Noise-Waldmassen im Ring um die Stadt + Ufergehoelz am Fluss; dieselbe Instanz-Fabrik traegt alles*/
    let R9=20; for(const rd9 of lay.roads) for(const q9 of rd9.pts){ const d9=Math.hypot(q9.x-lay.spawn.x,q9.z-lay.spawn.z); if(d9>R9)R9=d9; }
    const strFrei=(x,z,r)=>{ for(const rd9 of lay.roads){ for(let i9=0;i9+1<rd9.pts.length;i9++){ const A9=rd9.pts[i9],B9=rd9.pts[i9+1];
        const dx9=B9.x-A9.x,dz9=B9.z-A9.z,L9=dx9*dx9+dz9*dz9||1; let t9=((x-A9.x)*dx9+(z-A9.z)*dz9)/L9; t9=Math.max(0,Math.min(1,t9));
        if(Math.hypot(x-(A9.x+dx9*t9), z-(A9.z+dz9*t9)) < rd9.w/2+r) return false; } }
      return true; };
    const blob=(x,z)=>{ const h9=Math.sin(x*0.061+7.3)*Math.cos(z*0.053-2.1)+Math.sin((x+z)*0.031); return h9>0.55; };
    let nW=0; for(let v9=0; v9<5200 && nW<2100; v9++){ const a9=wr()*6.283, rr9=R9*(1.04+wr()*0.85);
      const wx9=lay.spawn.x+Math.cos(a9)*rr9, wz9=lay.spawn.z+Math.sin(a9)*rr9;
      if(!blob(wx9,wz9)) continue; if(!strFrei(wx9,wz9,2.2)) continue;
      lay.trees.push({x:wx9+wr()*3-1.5, z:wz9+wr()*3-1.5, h:2.1+wr()*2.7}); nW++; }
    }
  if(lay.trees.length){ const n=lay.trees.length, mtx=new THREE.Matrix4(), _p=new THREE.Vector3(), _q=new THREE.Quaternion(), _s=new THREE.Vector3();
    const stI=M.stamm.clone(); stI.vertexColors=false;                                        // Instanz-Box trägt keine Vertexfarben — geerbtes vertexColors hätte SCHWARZ multipliziert
    const st2=new THREE.InstancedMesh(new THREE.BoxGeometry(0.3,1,0.3), stI, n);              // Einheits-Stamm: Höhe je Instanz über die Skalenmatrix
    const lb=new THREE.InstancedMesh(new THREE.BoxGeometry(1.9,1.7,1.9), M.laub, n);
    lay.trees.forEach((tr,i)=>{ st2.setMatrixAt(i, mtx.compose(_p.set(tr.x,tr.h/2,tr.z), _q, _s.set(1,tr.h,1)));
      lb.setMatrixAt(i, mtx.makeTranslation(tr.x,tr.h+0.6,tr.z));
      solids.push({min:[tr.x-0.18,0,tr.z-0.18],max:[tr.x+0.18,tr.h,tr.z+0.18]}); });
    st2.castShadow=true; lb.castShadow=true; st2.name='inst_baeume';
    [st2,lb].forEach(im=>{ im.instanceMatrix.needsUpdate=true; dorfGroup.add(im); }); }
  scene.add(dorfGroup);
  const R2=Math.max(W2.x1-W2.x0,W2.z1-W2.z0)/2;
  sun.shadow.camera.left=-R2-6; sun.shadow.camera.right=R2+6; sun.shadow.camera.top=R2+6; sun.shadow.camera.bottom=-R2-6; sun.shadow.camera.far=R2*2.8+120; sun.shadow.camera.updateProjectionMatrix();   // FAR-GESETZ: Schatten enden nicht mehr bei 140m — die ferne Stadt lag schattenlos
  sichtWeit=R2*3.2+140;
  dorfRauch.quellen=[]; dorfRauch.teilchen.forEach(T2=>{scene.remove(T2.m);}); dorfRauch.teilchen.length=0;   // Quellen entstehen mit der Promotion
  { const gi=plan.houses.findIndex(h2=>h2.rolle==='gasthaus');                                 // AUSLEGER am Gasthaus
    if(gi>=0&&dorfB[gi]&&dorfB[gi].lod==='voll'){ const q=lay.pl[gi], e=ext[gi], c2=Math.cos(q.phi), s3=Math.sin(q.phi);
      const fx=q.x+((e.x0+e.x1)/2*0.4)*c2+(e.z0-0.35)*s3, fz=q.z-((e.x0+e.x1)/2*0.4)*s3+(e.z0-0.35)*c2;
      const ba=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.1,1.1),mLay('holz')); ba.position.set(fx,3.3,fz); ba.rotation.y=q.phi; dorfGroup.add(ba);
      const br=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.55,0.06),M.ziegel2); br.position.set(fx-0.45*s3*0+fx*0+fx- (0.0), 2.85, fz); br.position.set(fx,2.85,fz); br.rotation.y=q.phi; dorfGroup.add(br); } }
  const chd=document.getElementById('chronik')||(()=>{ const d2=document.createElement('div'); d2.id='chronik';
    d2.style.cssText='position:fixed;left:12px;bottom:10px;padding:7px 12px;background:rgba(12,15,20,.82);border:1px solid #2a3442;border-radius:8px;color:#dce6f5;font:12px ui-sans-serif;z-index:30;pointer-events:none';
    document.body.appendChild(d2); return d2; })();
  chd.textContent=plan.name+' · gegr. '+plan.jahr+' · '+plan.groesse+' · '+plan.houses.length+' Gebäude'+(lay.mauer?' · ummauert':'')+(lay.laternen.length?' · '+lay.laternen.length+' Laternen':'');
  chd.style.display='block';
  bodenFall(ausstattung0, solids0);                                                          // die Ausstattung steht auf dem Weltgrund (K10)
  dorf={plan, lay, ort:ORT, spawn:{x:lay.spawn.x, z:lay.spawn.z}, prims, R:R2, ymax, maxDyn};          // BUDGET-ADER-FIX: maxDyn wurde seit Ära 8 berechnet, aber NIE angeschlossen — lodTick las immer den Fallback 5, der Budget-Regler war tot
  D={W:R2*2, D:R2*2, ridgeY:Math.max(8,ymax), baseY:0}; P=dorfB[0].lod==='voll'?dorfB[0].H.P:P;
  console.log('DORF:',plan.region,plan.groesse,plan.kernel,'ab',plan.jahr,'+'+plan.spanne+'J ·',nVoll,'voll +',nProxy,'im Strom (Hülle/Destillat) ·',prims,'Prims · Graph V='+lay.graph.nV,'E='+lay.graph.nE,'Zyklen='+lay.graph.zyklen,(lay.mauer?'· MAUER R'+lay.mauer.R.toFixed(0)+' Tore:'+lay.mauer.gates.length:''),'· R='+R2.toFixed(0)+'m');
}
function frameDorf(){ blick({r:Math.min(90,(dorf?dorf.R:30)*2.0+12), el:0.30, az:0.85, tx:0, ty:6, tz:0, weit:90}); }
// ═══ DER GENESIS-ORT (Labor = Welt, Pflicht F) — derselbe Weg wie jedes Dorf: genesisLayout → ortPlan (Plan v2) auf dem Weltgrund ═══
// `?ort=genesis` oder das Wort „genesis": der Plan der Welt-Saat mit den Welten seiner Slot-Tafel an M (0/0, sonst ?ort ist kein
// Ort), der Boden samt Erdbau (gelaende-core hoehe über der Lage), je Fläche ihr Belag, die Ausstattung und das Bootshaus aus diesem
// Gesetzbuch (buildInstance), Tore, Bäume, Fels, Tiere und Wache als Marken, die Stationen in ihrem Urteil (genesisPosen).
// Der Plan-Hash (FC.ortHash) steht in der Zeile unten und in window.__genesisOrt — die Linse nennt denselben (Studio = Welt).
let genesisAn=false;
function buildGenesis(){
  ortSzene();
  if(dorfGroup){ dorfGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();}); scene.remove(dorfGroup); }
  dorf=null; dorfB=[]; dorfChunks={}; dorfCellars=[]; doorList.length=0; solids=[]; genesisAn=true;
  dorfGroup=new THREE.Group();
  const L=WELT.L||(WELT.L=GK.lageGrund(WELT.seed, window.SimplexNoise)), M0=WELT.ort||{x:0,z:0};
  const v2=FC.ortPlan(FC.genesisLayout(FC.genesisSaat(WELT.seed), FC.GENESIS_ORT.tafel.map(t=>t.welt)), M0, GK.ortCtx(L));
  const Lb=Object.assign({},L,{erdbau:GK.erdbauNormal(v2.erdbau)}), y0=v2.platz.y, H=(x,z)=>GK.hoehe(Lb,M0.x+x,M0.z+z,true)-y0;
  // DER BODEN: ein Gitter über die Zonen (ohne das Viertel), je Ecke die Höhe samt Erdbau und die Farbe ihrer Zone
  // das Pflaster ist der Stein des Stein-Gesetzes (porta STEIN_GESETZ.kopfstein, seine Farbe) — dieselbe Zeile wie der Boden der Welt
  const KS=window.__portaCore.STEIN_GESETZ;
  const FARBE={weg:0x8a7f6c, gras:0x5f7d3a, pflaster:KS.farbe[KS.kopfstein.stein], feld:0x2f4a24, grundriss:0x8c8c8c, gehege:0x7a6a4a, graben:0x4a4033, wasser:0x3a4a52, ort:0x9a8f78};
  const hu=v2.zonen.filter(q=>q.art!=='ort'&&!/^feldweg/.test(q.name)).reduce((b,q)=>[Math.min(b[0],q.huelle[0]),Math.min(b[1],q.huelle[1]),Math.max(b[2],q.huelle[2]),Math.max(b[3],q.huelle[3])],[Infinity,Infinity,-Infinity,-Infinity]);
  const d=2.5, nx=Math.ceil((hu[2]-hu[0])/d), nz=Math.ceil((hu[3]-hu[1])/d), pos=new Float32Array((nx+1)*(nz+1)*3), col=new Float32Array(pos.length), idx=[], c3=new THREE.Color();
  for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++){ const o=(j*(nx+1)+i)*3, x=hu[0]+i*d, z=hu[1]+j*d, q=FC.genesisZone(v2,x,z);
    pos[o]=x; pos[o+1]=H(x,z); pos[o+2]=z; c3.setHex(q?(q.art==='flaeche'?FARBE[q.belag]:FARBE[q.art]):0x4a5238); col[o]=c3.r; col[o+1]=c3.g; col[o+2]=c3.b; }
  for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ const a=j*(nx+1)+i, b=a+1, c=a+nx+1, e=c+1; idx.push(a,c,b, b,c,e); }
  const bg=new THREE.BufferGeometry(); bg.setAttribute('position',new THREE.BufferAttribute(pos,3)); bg.setAttribute('color',new THREE.BufferAttribute(col,3)); bg.setIndex(idx); bg.computeVertexNormals();
  const gnd=new THREE.Mesh(bg,new THREE.MeshLambertMaterial({vertexColors:true})); gnd.receiveShadow=true; dorfGroup.add(gnd);
  // DAS WASSER des Teichs auf seinem Spiegel (die Ellipse des Beckens)
  const tw=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshLambertMaterial({color:0x3f6e8c, transparent:true, opacity:0.85}));
  tw.rotation.x=-Math.PI/2; tw.scale.set(v2.becken.a,v2.becken.b,1); tw.position.set(v2.becken.cx,v2.becken.spiegel-y0,v2.becken.cz); dorfGroup.add(tw);
  // DIE WERKE aus dem Gesetzbuch: Laterne, Bank, Brunnen, das Bootshaus — dieselbe buildInstance wie der Foundry-Worker der Welt
  const werk=(id,q,gier)=>{ const V=(FC.AUSSTATTUNG[id]&&FC.AUSSTATTUNG[id].gestalten)||(FC.WERKE[id]&&FC.WERKE[id].gestalten)||1, g=FC.buildInstance(id,1+((q.seed>>>0)%V),0);
    g.position.set(q.x,q.y-y0,q.z); g.rotation.y=gier||0; g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); dorfGroup.add(g); };
  for(const q of v2.ausstattung) werk(q.art==='bank'?'sitzbank':q.art,q,q.gier);
  for(const h of v2.haeuser){ const g=FC.buildInstance(h.kultur,h.seed,1); g.position.set(h.x,h.y-y0,h.z); g.rotation.y=h.phi; dorfGroup.add(g); }
  // DIE MARKEN: Tor (Pfeiler und Sturz, die Öffnung zur Mitte), Vorschau, Baum je Art, Fels, Tiere, Wache
  const box=(w,h,t,c,x,y,z,ry)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,t),new THREE.MeshLambertMaterial({color:c})); m.position.set(x,y,z); m.rotation.y=ry||0; m.castShadow=true; dorfGroup.add(m); return m; };
  for(const t of v2.tore){ const g=new THREE.Group(); g.position.set(t.x,t.y-y0,t.z); g.rotation.y=t.gier;
    [-1.55,1.55].forEach(px=>{ const p=new THREE.Mesh(new THREE.BoxGeometry(0.5,4.2,0.6),M.stein||M.holz); p.position.set(px,2.1,0); g.add(p); });
    const s=new THREE.Mesh(new THREE.BoxGeometry(3.6,0.5,0.6),M.stein||M.holz); s.position.set(0,4.45,0); g.add(s); dorfGroup.add(g);
    if(t.vorschau) box(2,1.2,2,0xc89b3c,t.vorschau.x,t.vorschau.y-y0+0.6,t.vorschau.z,t.vorschau.blick); }
  const NADEL={fichte:1,tanne:1};
  for(const b of v2.baeume){ const y=H(b.x,b.z), m=new THREE.Mesh(NADEL[b.art]?new THREE.ConeGeometry(2.6,11,8):new THREE.SphereGeometry(4.6,10,8),new THREE.MeshLambertMaterial({color:NADEL[b.art]?0x2c4a2a:0x4f6f2f}));
    m.position.set(b.x,y+(NADEL[b.art]?5.5:6.4),b.z); m.castShadow=true; dorfGroup.add(m); }
  for(const f of v2.formationen) box(2*f.ex,f.hoch,2*f.ez,0x7d7a74,f.x,H(f.x,f.z)+f.hoch/2,f.z,f.gier);
  for(const g of v2.gehege) for(const r of g.ruhe) box(1.1,0.75,0.4,0x6b6259,r.x,g.y-y0+0.38,r.z);
  box(0.5,1.8,0.3,0x2b4d7a,v2.wache.x,v2.wache.y-y0+0.9,v2.wache.z,v2.wache.gier);
  // DIE STATIONEN IN IHREM URTEIL (fachwerk genesisPosen, das Gesetz der Stationen — dieselbe Rechnung wie die Posen-Linse): je Pose
  // die Kamera als Kugel mit dem Strahl zu ihrem Blick, grün wer hält, rot wer bricht (die Zeile der Pose in der Konsole)
  const P=FC.genesisPosen(v2,{hoeheAt:(x,z)=>GK.hoehe(Lb,x,z,true)});
  const strahl=(a,b,c)=>{ const g=new THREE.BufferGeometry().setFromPoints([a,b]); dorfGroup.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:c}))); };
  P.posen.forEach(u=>{ const c=u.befunde.length?0xe04040:0x58d068, a=new THREE.Vector3(u.x,u.y-y0,u.z);
    const m=new THREE.Mesh(new THREE.SphereGeometry(0.6,10,8),new THREE.MeshBasicMaterial({color:c})); m.position.copy(a); dorfGroup.add(m);
    strahl(a,new THREE.Vector3(u.blick.x,H(u.blick.x,u.blick.z)+1,u.blick.z),c); });
  console.log('GENESIS-POSEN:\n'+P.text);
  scene.add(dorfGroup);
  sun.shadow.camera.left=-160; sun.shadow.camera.right=160; sun.shadow.camera.top=160; sun.shadow.camera.bottom=-160; sun.shadow.camera.far=500; sun.shadow.camera.updateProjectionMatrix();
  sichtWeit=1800;
  const hash=FC.ortHash(v2);
  window.__genesisOrt={v2, hash, saat:FC.genesisSaat(WELT.seed), welt:WELT.seed};
  const chd=document.getElementById('chronik')||(()=>{ const d2=document.createElement('div'); d2.id='chronik';
    d2.style.cssText='position:fixed;left:12px;bottom:10px;padding:7px 12px;background:rgba(12,15,20,.82);border:1px solid #2a3442;border-radius:8px;color:#dce6f5;font:12px ui-sans-serif;z-index:30;pointer-events:none';
    document.body.appendChild(d2); return d2; })();
  chd.textContent='Genesis-Ort · Welt '+WELT.seed+' · '+v2.tore.length+' Tore · Posen '+(P.posen.length-P.fehl.length)+'/'+P.posen.length+' · '+v2.erdbau.length+' Erdbau · Plan-Hash '+hash;
  chd.style.display='block';
  console.log('GENESIS:', 'Plan-Hash', hash, 'Kern', v2.hoehen.kern, 'Terrasse', v2.hoehen.terrasse, 'Spiegel', v2.hoehen.spiegel, v2.erdbau.length, 'Erdbau');
}
function frameGenesis(){ blick({r:320, el:0.62, az:0.55, tx:20, ty:0, tz:-10, weit:600}); }
// ════════════ DER HAUSHALT ════════════ das Bau-Gesetz wohnt im Kern (bauRezept) — eine Quelle für Labor + Dorf + Welt:
// das Los ist das Haus der gewählten Kultur (oder das von Hand gestellte), der Haushalt legt sein Raumprogramm darüber.
function applyMeta(){
  const k=$('pK').value, name=k==='samen'?kulturFromSeed(SEED):k;
  const kp=k!=='manuell'&&bauRezept({bauweise:name},null,SEED), los=kp?Object.assign(kp,{kultur:name}):Object.assign(readParams(),{kultur:null});
  // der Haushalt im Median (wohl 1): der Stand formt kein Raumprogramm, er pflegt die Patina (`werkDerBuehne` → fachwerk `stoffAlter`) —
  // GEFALLEN (B12 dritter Lauf): wohl aus dem Fach Stand; Geschosse, Kopfzahl und Anbau sind ganze Zahlen, die Fahrt sprang bei Rang 0,5
  const hp=bauRezept({nutzung:'wohnhaus',los},{personen:RW.leute,wohl:1},SEED);
  formSetzen({W:hp.W, D:hp.D, storeys:hp.storeys, annexN:hp.annexN|0, balcony:hp.balcony|0});
  if($('pG'))$('pG').value=hp.grundriss;
}
// mat lebt im Kern (__fachwerkCore, oben aliast) — eine Quelle für Fabrik + Bake + Layout.

const LODNAME=['Editor · voll (live)','Ring A · Promotion (gebakt)','Chunk Stufe 1 · nah','Chunk Stufe 2 · Destillat','Chunk Stufe 3 · Vogel'];
// ════════════════ Form-Regler — DIE HÜLLE (K41) ════════════════
// EINE Werte-Tafel RW: die 21 B4-Zeilen des Kerns (PARAMS_BY_KIND.haus, in den Einheiten des Gesetzbuchs — hip/roofCurve/
// bend 0..1, terrAsym −1..1, die 0/1-Zeilen als Schalter, annexN 0..2) UND die Bedienungs-Zeilen des Labs in derselben
// Form (Meta-Gesetz, LOD-Sonde, Dorf, Explosion). Der EINE Generator schreibt RW, readParams liest RW, nie das DOM.
const $=id=>document.getElementById(id);
const hipName=h=>h<0.02?'Satteldach':(h>0.98?'Walmdach':'Krüppelwalm');
const RW={stand:0.5};   // stand: das Fach Stand (der Median) — die Zeile `stand` des Kerns
let HAUS_PARAMS=FC.PARAMS_BY_KIND.haus;
// DER ZUSTAND (B12): die Zeilen stand · alter · jahr des Kerns tragen die Fächer Stand, Verschleiß und Zeit — die Form zeigt sie nicht doppelt
const formZeilen=()=>HAUS_PARAMS.filter(z=>z.grp!=='ZUSTAND');
// das ov des Werks: die Form aus RW, der Zustand aus den Fächern — EIN Satz für Bühne, Kosten-Leiste und Welt
function ovDerBuehne(){ const ov={}; formZeilen().forEach(z=>{ ov[z.id]=RW[z.id]; }); ov.stand=RW.stand; ov.alter=VS.alter; ov.jahr=ZEIT.jetzt.jahr; return ov; }
// DER HAUSHALT (das Bau-Gesetz, `bauRezept`): Personen und Wohlstand legen das Raumprogramm des Wohnhauses auf die Kultur — dasselbe
// Gesetz, das jedes Los des Dorfs baut. Jahr und Klima fielen mit dem Labor-Meta-Gesetz (w28-bau-rezept): keine Zeile liest sie, bis der rahmen
// Klima trägt.
const BED_META=[{id:'leute',lab:'👥 Personen',min:1,max:12,step:1,def:3}];   // der Wohlstand ist das Fach Stand der Hülle (B12, `stand` an der Erklärung) — gefallen die eigene Zeile „Wohlstand 0–100“
// die LOD-Sonde ist das Fach Stufe der Hülle (huelle12 8.12., `stufeFach`: dieselbe Reihe wie Tier, Mensch und Pflanze, je Stufe ihr Wort aus LODNAME; die Kamera bleibt stehen — die Stufen direkt vergleichbar) — gefallen der Schieber 0..4
const BED_DORF=[{id:'nH',lab:'Häuser',min:4,max:320,step:1,def:12},{id:'budget',lab:'Prim-Budget',min:100000,max:400000,step:10000,def:170000}];
// die Explosion ist das Fach Ansicht der Hülle (huelle12 8.12., `ansicht`: 0..1 wie Garage, Tier und Mensch — gefallen der Satz 0..100)
const ANSICHT={explosion:0,dreh:0}, VS={alter:0,tC:7,niederschlagMm:547.5,kuesteM:5000,gebrauch:0};   // VS: der Stand des Fachs Verschleiß (Alter · Klima des Orts · Gebrauch)
function reglerFmt(z,v){ switch(z.id){
  case 'W': case 'D': return (+v).toFixed(1)+' m'; case 'pitchDeg': return v+'°'; case 'hip': return hipName(v);
  case 'roofCurve': case 'bend': case 'terrAsym': return Math.round(v*100)+' %'; case 'annexN': return v?v+'×':'aus';
  case 'budget': return Math.round(v/1000)+'k'; }
  return null; }
function readParams(){
  return Object.assign({}, kulturForm, { W:RW.W, D:RW.D, pitchDeg:RW.pitchDeg, hip:RW.hip, storeys:RW.storeys, brace:$('pB').value, grundriss:$('pG').value, stil:$('pStil').value,
           doppel:RW.doppel, terrain:$('pTerrain').checked?1:0, annex:RW.annexN>0?1:0, annexN:RW.annexN, balcony:RW.balcony, roofCurve:RW.roofCurve,
           treppgiebel:RW.treppgiebel, kuppel:RW.kuppel, portikus:RW.portikus, dachTyp:($('pDachTyp')?$('pDachTyp').value:'sattel'),
           bogenTyp:($('pBogenTyp')?$('pBogenTyp').value:'none'), arkade:RW.arkade, turm:RW.turm, zinnen:RW.zinnen, veranda:RW.veranda,
           vorkragung:RW.vorkragung, pilotis:RW.pilotis, terrAsym:RW.terrAsym, terrasse:RW.terrasse, bend:RW.bend, seed:SEED }); }
function labels(){}   // die Werte zeigt der Generator selbst (je Zeile, im Gesetz-Format)
let SEED=3;
// → die Zusage des Baus der Bühne (das Haus) oder null (der Ort baut synchron)
function regen(keepCam){ let bau=null; if($('pDorf')&&$('pDorf').checked){ buildDorf(Object.assign({nH:RW.nH, seed:SEED, budget:RW.budget}, dorfDerZeit())); if(!keepCam) frameDorf(); } else { buildHouse(readParams()); bau=STUDIO.bau(); if(!keepCam) frameHouse(); }
  wahlMerken(); kostenLeiste.neu(); return bau; }
// Die Sitzung: jede Tat (Regler, Schalter, Kultur, Auswahl, Würfel, Same) ist EIN Rückgängig-Schritt über RW samt Wahl-Feldern,
// Same und Farbe; das Schloss je Achse hält eine Achse beim Würfeln fest.
// DIE ZEIT DER SEITE (B12): der Stand des Fachs Zeit { region, jahr } — der Start ist das Jahr der Legende „mittelalter“ (1320)
const ZEIT={jetzt:{region:'mitteleuropa',jahr:1320}}, ZEIT_SPANNE=200;   // die Spanne eines Orts im Studio: 200 Jahre bis zur Gegenwart (ANGENOMMEN)
// die Bauweise, die die Region im Jahr trägt: ihre Stufe der Historie (REGION_HIST, samen-core `zeitStufe`), im Pool die Wahl des Samens
function bauweiseDerZeit(z,s=SEED){ const P=window.__samenCore.zeitStufe(REGION_HIST[z.region],z.jahr,0)[1]; return P[(s>>>0)%P.length]; }
// das Dorf in Region und Jahr: gewachsen aus dem Samen, seine Gegenwart ist das Jahr des Fachs (DORF `erbe`: Region, Gründung, Spanne)
// der Regler des Stands ist im Ort der Rang seines Wohls (`wohl`, Vielfaches des Medians, samen-core `standVermoegen`): DORF
// würfelt den Stand je Haus daraus (`standLos`) — Stand 0,5 = Median = byte-alt; im Einzelhaus ist er der gesetzte Stand
function dorfDerZeit(){ const z=ZEIT.jetzt; return {epoche:'gewuerfelt', wohl:window.__samenCore.standVermoegen(RW.stand,z.jahr), erbe:{region:z.region, jahr:z.jahr-ZEIT_SPANNE, spanne:ZEIT_SPANNE}}; }
const sitz=AnazhHuelle.sitzung({werte:RW,sperren:true,seed:SEED,
  zustand:()=>({k:$('pK').value,b:$('pB').value,g:$('pG').value,stil:$('pStil').value,dach:$('pDachTyp').value,bogen:$('pBogenTyp').value,
    aus:$('pAus').value,dorf:$('pDorf').checked,zeit:Object.assign({},ZEIT.jetzt),terrain:$('pTerrain').checked,seed:SEED,farbe:farbeJetzt}),
  zustandSetzen:z=>{ $('pK').value=z.k; $('pB').value=z.b; $('pG').value=z.g; $('pStil').value=z.stil; $('pDachTyp').value=z.dach; $('pBogenTyp').value=z.bogen;
    $('pAus').value=z.aus; $('pDorf').checked=z.dorf; if(z.zeit){ ZEIT.jetzt=z.zeit; STUDIO.zeit.setzen(z.zeit); } $('pTerrain').checked=z.terrain; SEED=z.seed; sitz.seedSetzen(SEED,true);
    $('vK').textContent=(z.k==='samen'?'Samen→'+kulturFromSeed(SEED):z.k); $('vAus').textContent=$('pAus').options[$('pAus').selectedIndex].text; tintM(z.farbe); },
  anwenden:()=>{ explodeSetzen(); regen(true); },
  beiSeed:s=>sitz.schritt(()=>{ SEED=s; const fest=gesperrteWerte(); if($('pK').value!=='manuell'){ applyKultur($('pK').value, SEED); $('vK').textContent=($('pK').value==='samen'?'Samen→'+kulturFromSeed(SEED):$('pK').value); } formSetzen(fest); regen(true); })});
sitz.leiste($('sitzung'));
const gesperrteWerte=()=>{ const f={}; HAUS_PARAMS.forEach(z=>{ if(sitz.gesperrt(z.id)) f[z.id]=RW[z.id]; }); return f; };
// ════════════════ DIE BÜHNE DER WELT (fachwerk-buehne, mensch.bau.bauen#1 — das Labor ist ein Modus der Welt-Engine) ════════════════
// Das Labor zeichnet auf der EINEN Bühne der Hülle (AnazhHuelle.studio → buehne, wie garage · schmiede · portale): die Engine der
// Welt (three r184 WebGPU), ihr Licht an ihrer Uhr (welt-licht.js `buehne`: Tafeln, Sonne, Umgebung, Belichtung, Tonkurve — die
// 18-%-Karte mittags auf Mittelgrau, Lehre 21) und als WERK den Körper, den der Ofen der Welt baut (`buehne.werk`: der Foundry-
// Faden, `_foundryBuildGroup`, der Stoff der Welt — Lehre 19). Das Werk ist genau das, was „In der Welt ansehen" schickt
// (`werkDerBuehne`), in der Stufe der Sonde (`stufeDerBuehne`).
// GEFALLEN mit diesem Schnitt: der eigene r128-WebGLRenderer (ACES, Belichtung 1,12, PCF-weich), das eigene Licht (Sonne 2,1 ·
// Hemisphäre 0,62 · Ambient 0,22 · das Herdfeuer als Punktlicht; die Tageszeiten `setZeit` samt Nacht und Fenster-Glut — die Uhr
// trägt jetzt die Zeile der Bühne: Früh · Mittag · Spät · Nackt), der Labor-Nebel, der eigene Boden (Kreis 130 m) und die
// Dither-Blende der Dorf-Stufen (r128-GLSL über onBeforeCompile). Im Labor stand der beschattete Giebel (Luma 128) heller als
// das besonnte Dach (106), in der Welt 16 zu 54 — das Tageslicht trägt Schatten zu Sonne um 1 : 6 (Lehre 21).
// DIE ZWEI SZENEN auf der EINEN Bühne: das WERK (Haus oder Ausstattung, der Körper des Ofens auf dem Boden der Atmosphäre;
// die Anatomie auf Zuruf: Subsysteme, Explosion, Schnitt und Begehen zeigen das lebende Haus desselben Gesetzes `HAUS`, wie die
// Garage ihr Ton-Modell) und der ORT (Dorf · Genesis · LOD-Sonde: die Planung des Labors aus dem Kern, ihr eigener Boden).
// DER GRUND DES HAUSES (E2): das Haus steht in der Welt am Weg und am Platz des Orts — sein Grund ist das Pflaster der Gasse
// (porta-core STEIN_GESETZ, derselbe Stein, den der Boden der Welt unter dem Ort zeichnet: 0x75736e, linear 0,17), nicht der
// olivgrüne Boden der Atmosphäre. Er wirft sein Licht in die Schattenwand (der Rückstrahl der Bühne, welt-licht `buehne`).
const PFLASTER=new THREE.Color(__portaCore.STEIN_GESETZ.farbe[__portaCore.STEIN_GESETZ.kopfstein.stein]).toArray();
const app=document.getElementById('app');
// DIE ERKLÄRUNG trägt das Fach Regler ganz (huelle4 7.12.): der Satz der 21 B4-Zeilen des Kerns und vier benannte Sätze der
// Bedienung — Haushalt (Meta-Gesetz), LOD-Sonde, Dorf, Explosion; bis hier rief das Labor den Generator viermal neben der Erklärung.
const STUDIO=AnazhHuelle.studio({welt:'fachwerk', werk:werkDerBuehne, lod:stufeDerBuehne, fov:45, ziel:app, boden:PFLASTER,
  parameter:formZeilen(),
  regler:{ort:$('reglerForm'),werte:RW,sitzung:sitz,format:reglerFmt,basis:()=>{ const kp=$('pK').value!=='manuell'&&bauRezept({bauweise:$('pK').value==='samen'?kulturFromSeed(SEED):$('pK').value},null,SEED); return kp||null; },
    nachRuhe:()=>regen(true)},
  saetze:{
    // META-GESETZ treibt alle Form-Regler — Zug + Folge sind EIN Rückgängig-Schritt
    haushalt:{ort:$('reglerMeta'),zeilen:BED_META,werte:RW,sitzung:sitz,format:reglerFmt,gruppen:false,zuruecksetzen:false,nachRuhe:()=>{ applyMeta(); regen(true); }},
    dorf:{ort:$('reglerDorf'),zeilen:BED_DORF,werte:RW,sitzung:sitz,format:reglerFmt,gruppen:false,zuruecksetzen:false,nachRuhe:()=>{ if($('pDorf').checked) regen(true); }},
    },
  ansicht:{ort:$('reglerExp'),werte:ANSICHT,explosion:()=>explodeSetzen()},
  // der Verschleiß ist das Fach der Hülle (patina1 8.12., `verschleissFach`): das Werk der Bühne trägt die Palette seines Alters —
  // dieselbe Rechnung wie jedes Haus im Dorf der Welt (fachwerk `stoffAlter` → schmiede-core STOFF_GESETZ.verschleiss)
  verschleiss:{ort:$('reglerExp'),leeren:false,werte:VS,law:'Jahre seit dem Bau (das Jahr des Orts minus das Baujahr)',nachRuhe:()=>regen(true)},
  // LOD-SONDE: Kamera bleibt stehen → Stufen direkt vergleichbar
  stufe:{ort:$('reglerLOD'),stufen:[0,1,2,3,4],namen:LODNAME,wahl:0,bei:(w)=>{ RW.lod=w; if(!($('pDorf')&&$('pDorf').checked)) regen(true); }},
  // DIE ZEIT DES ORTS ist das Fach der Hülle (platz2 9.12., Schlange B12): Kultur (die Region) und Jahr eines Orts der Welt, dieselbe
  // Achse wie Wagen und Leib — das Haus nimmt die Bauweise, die die Region im Jahr trägt (REGION_HIST über samen-core `zeitStufe`, die
  // Wahl im Pool aus dem Samen), das Dorf wächst in Region und Jahr (DORF `erbe`). GEFALLEN: die Wahl der Epoche als Name der Tafel
  // (die Auswahl „Epoche“ der Seite über die Legenden der Tafel) — ein Name statt eines Jahrs, ein zweites Gesetz der Zeit neben dem des Orts
  zeit:{ort:$('reglerZeit'),jahr:[-800,2030,ZEIT.jetzt.jahr],region:ZEIT.jetzt.region,etikett:z=>bauweiseDerZeit(z),
    bei:z=>sitz.schritt(()=>{ ZEIT.jetzt=z; if(!$('pDorf').checked){ $('pK').value='samen'; $('vK').textContent='Samen→'+kulturFromSeed(SEED); applyKultur('samen', SEED); applyMeta(); } regen(true); })},
  // DER STAND DES HAUSHALTS ist das Fach der Hülle (B12, `standFach`): der Rang im Vermögen des Orts, das Gesetz ist samen-core
  // STAND_GESETZ (Alfani 2017); das Haus antwortet auf gleichem Los und gleicher Gestalt mit seiner PFLEGE (`werkDerBuehne`: das
  // Wohl `wohlVomStand` im Jahr des Fachs Zeit → `stoffAlter`, samen-core `standPflege`) — sichtbar, sobald das Werk altert
  stand:{ort:$('reglerMeta'),werte:RW,achse:'stand',leeren:false,jahr:()=>ZEIT.jetzt.jahr,bei:()=>sitz.schritt(()=>{ regen(true); })},
  nachBau:(g)=>werkGebaut(g), takt:(dt)=>laborTakt(dt)});
const formRegler=STUDIO.regler, dorfRegler=STUDIO.saetze.dorf, expRegler=STUDIO.ansicht.regler;
const scene=STUDIO.szene, camera=STUDIO.kamera, renderer=STUDIO.buehne.renderer, sun=STUDIO.buehne.sonne;
// DER SCHNITT (halbes Haus): die Ebene x = 0 an der Gruppe der Anatomie (r184: `ClippingGroup`, die Engine der Welt kennt kein
// `renderer.clippingPlanes`). Der Bootstrap reicht die Klasse nicht ins globale THREE: sie kommt aus demselben Modul der Import-Karte
// (three/webgpu, schon geladen), die Anatomie hängt bis dahin am Teller.
const clip=new THREE.Plane(new THREE.Vector3(-1,0,0),0.0);
const anatomie=new THREE.Group(); STUDIO.teller.add(anatomie);
let schnitt=null;
import('three/webgpu').then(W=>{ schnitt=new W.ClippingGroup(); schnitt.clippingPlanes=[clip]; schnitt.enabled=$('cut').checked&&mode!=='walk';
  STUDIO.teller.add(schnitt); schnitt.add(anatomie);
  // der Längsschnitt des Aufzugs (B24a, der Entwurf `aufzug/index.html` „Schnitt Längs“): die Ebene x = 0, die Hälfte −x fällt
  schnittWerk=new W.ClippingGroup(); schnittWerk.clippingPlanes=[new THREE.Plane(new THREE.Vector3(1,0,0),0.001)]; STUDIO.teller.add(schnittWerk); STUDIO.wecke(); });
let schnittWerk=null;
// DER AUFZUG LÄUFT (B24a): jedes bewegte Teil (Kabine · Türen · Seile · Gegengewicht · Schachttüren) ist eine Funktion der Uhr aus dem
// Kern (`aufzugTeilMatrix` ← `aufzugLauf`, Barney 2003: Tür 2,5 s), auf jeder Stufe dieselbe; `AUFZUG_UHR` hält die Uhr fest
let aufzugUhr=0, aufzugWerk=null;
function aufzugStellen(g){ aufzugWerk=null; if(schnittWerk) schnittWerk.clear();
  if(($('pAus')?$('pAus').value:'haus')!=='aufzug') return;
  const teile=[]; g.traverse(o=>{ if(o.userData.__schwenk&&o.userData.__schwenk.welle) teile.push(o); });
  aufzugWerk={m:FC.aufzugMass(((werkDerBuehne().seed>>>0)^FC.AUSSTATTUNG.aufzug.salz)>>>0), teile, bruch:null};
  if(schnittWerk) schnittWerk.add(g); aufzugTakt(0); }
function aufzugTakt(dt){ if(!aufzugWerk) return false;
  const fest=Number.isFinite(window.AUFZUG_UHR); aufzugUhr=fest?window.AUFZUG_UHR:aufzugUhr+dt;
  for(const o of aufzugWerk.teile){ o.matrixAutoUpdate=false; o.matrix.fromArray(FC.aufzugTeilMatrix(aufzugWerk.m,o.userData.__schwenk.welle,aufzugUhr)); o.matrixWorldNeedsUpdate=true; }
  // DER NERV `aufzugFahrtHaelt` (EN 81-20 ±10 mm, Kern 5 mm): still bis zum Bruch, dann EINMAL mit Ort, Wert und Täter
  const Z=FC.aufzugLauf(aufzugWerk.m,aufzugUhr); if(Z.bruch&&!aufzugWerk.bruch){ aufzugWerk.bruch=Z.bruch; console.error('BRUCH '+Z.bruch+' · Uhr '+aufzugUhr.toFixed(2)+' s'); }
  return !fest; }
// die Sichtweite des Orts (die Zellen dahinter kosten keinen Draw): das Haus 150 m, das Dorf aus seinem Radius, die Genesis 1 800 m
let sichtWeit=150;
let rahmenBitte=false;
function ortSzene(){ hausFort(); sondeFort(); STUDIO.teller.visible=false; const g=STUDIO.buehne.grund(); if(g) g.visible=false; STUDIO.wecke(); }
function werkSzene(){ STUDIO.teller.visible=true; const g=STUDIO.buehne.grund(); if(g) g.visible=true; sichtWeit=150; }
// DAS WERK STEHT (der Ofen der Welt lieferte): es ist die Wurzel der Bühne (`houseGroup`, die Station und die Brücke lesen sie)
function werkGebaut(g){
  houseGroup=g; aufzugStellen(g);
  const gr=STUDIO.buehne.grund(); if(gr) gr.visible=STUDIO.teller.visible;
  if(rahmenBitte){ rahmenBitte=false; STUDIO.rahmen(); }
  const aus=$('pAus')?$('pAus').value:'haus';
  if(aus!=='haus'&&FC.AUSSTATTUNG[aus]&&!haus){
    const bb=new THREE.Box3().setFromObject(g); let dc=0; g.traverse(o=>{ if(o.isMesh) dc++; });
    D={W:bb.max.x-bb.min.x, D:bb.max.z-bb.min.z, ridgeY:Math.max(1.4, bb.max.y), baseY:0, eaveY:bb.max.y};
    const inf=$('lodInfo'); if(inf){ inf.style.display='block';
      inf.textContent=FC.AUSSTATTUNG[aus].lab+' · Gestalt '+werkDerBuehne().seed+'/'+(FC.AUSSTATTUNG[aus].gestalten||1)+' · Stufe '+stufeDerBuehne()+'\n'+dc+' Meshes · '+(g.userData.werk.tris|0).toLocaleString('de-DE')+' Dreiecke (der Ofen der Welt)'; } }
  ansicht();
  kostenLeiste.neu(); }
// DAS WERK DER BÜHNE (der EINE Übergabe-Kanal der Hülle): das Einzelstück der Ausstattung mit seiner Gestalt, sonst das Haus der
// gewählten Kultur mit dem Samen der Bühne und den Werten der Haus-Zeilen (die Welt-Gestalt der Kosten-Leiste) — die Bühne
// zeichnet GENAU dieses Werk, das nächste gesetzte Werk des Rezepts trägt es. Der Same ist die Gestalt (`_foundryGestaltFor`): das
// Haus zieht Fenstertakt, OG-Stoff, Giebel-Verband und Gauben aus ihm; bis 30.10. reiste Same 1 (studios.K4).
function werkDerBuehne(){
  const aus=$('pAus')?$('pAus').value:'haus';
  if(aus==='haus'&&WELTWERK&&WELTWERK.k===$('pK').value&&WELTWERK.seed===SEED&&WELTWERK.rw===JSON.stringify(RW)) return WELTWERK.w;
  if(aus!=='haus'&&FC.AUSSTATTUNG[aus]) return {kind:'ausstattung', preset:aus, seed:1+((SEED>>>0)%(FC.AUSSTATTUNG[aus].gestalten||1)), ov:{stand:RW.stand}};   // der Stand des Werks (B12): derselbe Regler, dieselbe Zeile wie am Haus
  const k=$('pK').value, pk=FC.PRESETS[k]?k:kulturFromSeed(SEED);
  // DER ZUSTAND DES WERKS (Fächer Stand · Verschleiß · Zeit): reist als Zeilen stand · alter · jahr durch den Vertrag, der Kern prägt
  // die Palette (`zustandsPalette` → `stoffAlter`, die Rechnung des Dorfs). GEFALLEN: die Palette `ov.col` der Seite — die Klemme des
  // Vertrags (netz-portal `_studioWerkPruefen`) warf sie fort, die Fahrt über Alter und Stand stand stumm (ΔBild 0)
  return {kind:'haus', preset:pk, seed:SEED, ov:ovDerBuehne()}; }
// DAS HAUS EINER STELLE DER WELT (Weltwerke im Studio): reicht die Sitzung ein Haus, wie die Welt es setzt (`welt`: Gestalt,
// Stufe und Drehung ihres Eintrags; `werkbank studio fachwerk … --werk`), zeigt die Bühne GENAU dieses Haus — Kultur, Samen und
// Stempel des Eintrags (`ov`: Nutzung, Programm, Farben, Brandwand, Sockel am Hang) in der Stufe und Drehung der Welt. Es gilt,
// bis die Hand Kultur, Samen oder einen Regler wechselt (der Stand der Regler beim Reichen, `rw`).
let WELTWERK=null;
const weltWerkTaugt=(w)=>!!(w&&w.kind==='haus'&&w.welt&&typeof w.welt==='object'&&FC.PRESETS[w.preset]&&Number.isInteger(w.seed));
function weltWerkStellen(w){ if($('pAus')) $('pAus').value='haus'; if($('pDorf')) $('pDorf').checked=false;
  $('pK').value=w.preset; $('vK').textContent=w.preset; SEED=w.seed; sitz.seedSetzen(SEED,true); applyKultur(w.preset, SEED);
  WELTWERK={w, k:w.preset, seed:w.seed, rw:JSON.stringify(RW)}; }
function weltWerkReise(w){ if(!weltWerkTaugt(w)) return; if(WELTWERK&&JSON.stringify(WELTWERK.w)===JSON.stringify(w)) return;
  sitz.schritt(()=>{ weltWerkStellen(w); regen(true); }); }
// die Stufe des Werks: das Haus in L0 (die Welt zeichnet es an der Pose der Station in L0), die Ausstattung in der Stufe der Sonde
function stufeDerBuehne(){ const aus=$('pAus')?$('pAus').value:'haus'; return (aus!=='haus'&&FC.AUSSTATTUNG[aus]&&(RW.lod|0)>=2)?1:0; }

// ════════════════ Subsystem-UI (einmal angelegt) ════════════════
const ORDER=['fundament','geruest','riegel','streben','zimmermann','gefache','giebel','dachwerk','dachdeckung','boeden','innenwaende','herd','treppe','tueren','fenster','moebel','anbau','balkon','kuppel','portikus','hof','dachAlt','arkade','turm','zinnen','veranda','vorkragung','pilotis','terrasse','rundbau'];
const LABEL={fundament:'Fundament · Sockel · Schwelle',geruest:'Gerüst (Ständer · Rähm · Balken)',riegel:'Riegel (Felderteilung)',streben:'Streben (Figuren)',zimmermann:'Holzverbindungen (Zapfen · Nägel)',gefache:'Ausfachung (Backstein)',giebel:'Giebel',dachwerk:'Dachwerk (Sparren · Pfetten)',dachdeckung:'Eindeckung (Lattung · Ziegel)',boeden:'Böden (Dielung)',innenwaende:'Innenwände (Räume)',herd:'Herd · Kamin',treppe:'Treppe',tueren:'Haustür',fenster:'Fenster (öffenbar)',moebel:'Möbel',anbau:'Anbau · Garage',balkon:'Balkon (Laube)'};
// V18.491.229 — Lab explode-Y ← EXPL_GESETZ fail-soft; Host none (EXPL_VIS).
const _EG=(FC&&FC.EXPL_GESETZ)||(window.__fachwerkCore&&window.__fachwerkCore.EXPL_GESETZ)||null;
const EXPL_FALLBACK={fundament:-1.2,geruest:0,riegel:0.15,streben:0.3,zimmermann:0.3,gefache:0.55,giebel:1.6,dachwerk:3.0,dachdeckung:4.4,boeden:0.9,innenwaende:0.5,herd:0.25,treppe:0.35,tueren:0.15,fenster:0.35,moebel:0.7,anbau:0.0,balkon:0.6,kuppel:4.4,portikus:0.2,hof:0.1,dachAlt:4.4,arkade:0.3,turm:0.0,zinnen:5.0,veranda:0.4,vorkragung:0.7,pilotis:-1.5,terrasse:5.5,rundbau:0.0};
const EXPL=(function(){ const o={}; for(const k of Object.keys(EXPL_FALLBACK)){ const v=_EG&&_EG[k]; o[k]=Number.isFinite(v)?v:EXPL_FALLBACK[k]; } return o; })();
const subsDiv=document.getElementById('subs'); const checks={};
ORDER.forEach(k=>{const r=document.createElement('div');r.className='row';
  const cb=document.createElement('input');cb.type='checkbox';cb.checked=true;cb.id='cb_'+k;
  const lb=document.createElement('label');lb.htmlFor=cb.id;lb.textContent=LABEL[k]||k;
  cb.onchange=()=>{if(haus&&haus.subsystems[k])haus.subsystems[k].visible=cb.checked; ansicht();}; checks[k]=cb;
  r.appendChild(cb);r.appendChild(lb);subsDiv.appendChild(r);});
document.getElementById('alle').onclick=()=>{if(!haus)return;ORDER.forEach(k=>{checks[k].checked=true;if(haus.subsystems[k])haus.subsystems[k].visible=true;});ansicht();};
document.getElementById('roh').onclick=()=>{if(!haus)return;const roh=['fundament','geruest','riegel','streben','dachwerk'];
  ORDER.forEach(k=>{const on=roh.includes(k);checks[k].checked=on;if(haus.subsystems[k])haus.subsystems[k].visible=on;});ansicht();};

// ════════════════ HAUS — mutierbar, live regenerierbar ════════════════
let haus, houseGroup, hausGroup, sondeGroup, D, P;   // houseGroup: das Werk (der Ofen der Welt) · hausGroup: das lebende Haus (Anatomie, Begehen) · sondeGroup: die LOD-Sonde
// DIE WURZEL TRÄGT DAS WERK (studios.K4, Labor = Welt): `houseGroup` ist das Haus, das „In der Welt ansehen" setzt — die Parzelle
// (Wiese, Vorderweg, Trittplatten, Hecke; HAUS `gelaende`) ist Möbel der Anatomie und steht daneben, wie die Welt sie nie mitbaut
// (fachwerk-core: „NICHT in buildInstance: die Parzelle"). Bis w16 hing sie in der Wurzel: Box 31 × 13,3 × 31 m gegen das Haus der
// Welt 10,0 × 13,2 × 8,8 m (Tafel K4, viktorianisch) — die Bühne rahmte aus dem 2,4-fachen Abstand.
let parzelle=null;
function parzelleSetzen(g){
  if(parzelle){ parzelle.traverse(o=>{if(o.geometry)o.geometry.dispose();}); anatomie.remove(parzelle); }
  parzelle=g||null;
  if(!parzelle) return;
  parzelle.position.y=0; anatomie.add(parzelle);
  parzelle.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
}
function hausFort(){ if(hausGroup){ hausGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();}); anatomie.remove(hausGroup); hausGroup=null; STUDIO.raum(null); } haus=null; parzelleSetzen(null); }   // der Raum geht ans Werk des Ofens zurück
function sondeFort(){ if(sondeGroup){ sondeGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();}); STUDIO.teller.remove(sondeGroup); sondeGroup=null; } }
// DIE ANATOMIE AUF ZURUF: steht ein Subsystem aus, liegt die Explosion offen, schneidet der Schnitt oder geht der Spieler durchs
// Haus, zeigt die Bühne das lebende Haus desselben Gesetzes (HAUS — Subsysteme, Flügel, Kollision); sonst das Werk der Welt
function anatomieAn(){ return !!haus && (mode==='walk' || explode>0 || $('cut').checked || ORDER.some(k=>!checks[k].checked)); }
function ansicht(){ const an=anatomieAn(); if(houseGroup) houseGroup.visible=!an&&!sondeGroup; if(hausGroup) hausGroup.visible=an; if(parzelle) parzelle.visible=an; STUDIO.wecke(); }
let lodSpawn=null;                 // Begeh-Spawn der LOD-Sonde (haus ist dort null)
let solids=[], doorList=[];        // Kollision + Türen (von Closures referenziert)
let explode=0;

function buildHouse(params){
  genesisAn=false;
  if(dorfGroup){ dorfGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();}); scene.remove(dorfGroup); dorfGroup=null; dorf=null; dorfCellars=[];
    if(promoPend){ promoPend.st.g.traverse(o=>{ if(o.geometry)o.geometry.dispose(); }); promoPend=null; }
    tintM(DEFCOL); if($('pK'))applyKultur($('pK').value,SEED); }
  hausFort(); sondeFort(); werkSzene();
  const _ch=document.getElementById('chronik'); if(_ch)_ch.style.display='none'; dorfRauch.teilchen.forEach(T2=>{scene.remove(T2.m);}); dorfRauch.teilchen.length=0; dorfRauch.quellen.length=0;
  const lodSt=RW.lod|0;   // LOD-SONDE: >0 = Dorf-Bake-Pfad statt Editor-Haus (Bedienungs-Zeile der Hülle)
  const ausId=document.getElementById('pAus')?document.getElementById('pAus').value:'haus';      // AUSSTATTUNG statt Haus (Feuerstelle · Marktstand · Ziehbrunnen)
  if(ausId!=='haus'&&FC.AUSSTATTUNG[ausId]){ buildAusstattungLab(ausId); return; }
  if(lodSt>0){ buildHausLOD(params, lodSt); return; }
  { const inf=document.getElementById('lodInfo'); if(inf)inf.style.display='none'; }
  haus=HAUS(THREE,mat,params); hausGroup=haus.build({gelaende:false}); anatomie.add(hausGroup); parzelleSetzen(haus.subsystems.gelaende);
  { const st={g:hausGroup, H:haus}; STUDIO.raum(FC.deckenZeile(masseVon(st), FC.raumVon(st, params.col)), hausGroup); }   // DER RAUM DES LEBENDEN HAUSES (w28-innenlicht, Labor = Welt): seine Decken mit dem Raum-Licht des Gesetzbuchs, wie der Bake
  hausGroup.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  D=haus.dims; P=haus.P;
  solids=haus.solids;                                  // neue Kollisions-Liste
  doorList.length=0;                                   // Türen neu sammeln (Array-Identität halten)
  ['innenwaende','tueren','anbau','fluegel','balkon','fenster','moebel'].forEach(k=>haus.subsystems[k] && haus.subsystems[k].traverse(o=>{
    if(o.userData&&(o.userData.door||o.userData.window)){ doorList.push({leaf:o, openA:o.userData.openA, axis:o.userData.axis||'y', block:o.userData.block||null, open:(o.userData.open!==undefined)?o.userData.open:true, blockObj:null, ty:0}); }}));
  // Checkbox-Zustände + Explosion auf neues Haus anwenden
  ORDER.forEach(k=>{ if(haus.subsystems[k]){ haus.subsystems[k].visible=checks[k].checked; haus.subsystems[k].position.y=explode*(EXPL[k]||0); } });
  ansicht();
}

// ════════════════ AUSSTATTUNG (Einzelstück) ════════════════
// LAB = WELT: das Stück baut der Ofen der Welt (das Werk der Bühne: Art ausstattung, die Gestalt aus dem Samen) — die LOD-Sonde
// wählt die Stufe (Editor/Ring A = nah · Chunk-Stufen = mittel, `stufeDerBuehne`), der Samen-Knopf die Gestalt. Maße und Zeile
// der Sonde liest `werkGebaut` am gelieferten Körper.
function buildAusstattungLab(){
  haus=null; solids=[]; doorList.length=0; lodSpawn={x:0, z:3.2};
  ansicht();
}

// ════════════════ LOD-SONDE (Einzelhaus) ════════════════
// SONDEN-GESETZ: exakt die Dorf-Pfade (promoteB / rebakeChunk Stufe 1·2·3), 1 Haus am Ursprung, KEIN Cross-Fade.
// Was die Sonde zeigt, zeigt das Dorf — Fehler hier ≡ Fehler dort. Subsysteme/Explosion/Schnitt greifen nicht (gebakt).
function buildHausLOD(params, stufe){
  haus=null; solids=[]; doorList.length=0;
  const mass=stapelBau(Object.assign({},params,{nur:MASSNUR}), LOD1F);                       // MASS-BUILD liefert ext/dims — identisch zu buildDorf
  const bx=FC.koerperHuelle(mass.g);                                                          // DIE EINE Hülle (los-huelle), wie massBau
  const B={p:params, q:{phi:0,x:0,y:0,z:0,obb:{cx:0,cz:0}}, lod:'chunk', dyn:false,
           ext:{x0:bx.min.x,x1:bx.max.x,z0:bx.min.z,z1:bx.max.z,y1:bx.max.y}, dims:mass.H.dims, fp:fpVon(mass.H), masse:masseVon(mass),
           spawnL:{x:mass.H.spawn.x, z:mass.H.spawn.z}, hofGap:2.5, meshes:[]};              // Sonde zeigt den LÄNDLICHEN Hof (gap 2.5) — Stadt-gap 0.06 wäre korrekt hofleer
  D=mass.H.dims; P=mass.H.P; lodSpawn=mass.H.spawn;
  mass.g.traverse(o=>{ if(o.geometry)o.geometry.dispose(); });
  const geoms={}, turm=(params.storeys||1)>=6; let pfad='', liveG=null;
  if(stufe>=3&&!turm){ fragFuer(B,1); B.frag=null; B.fragStufe=undefined; }                   // WARM-PFAD: wandTon wie im Dorf beim Abstieg aus Stufe 1 gemessen (Fragment verworfen, Ton bleibt)
  if(stufe===1){                                                                             // ≡ promoteB (ohne Solids/Türen-Registrierung)
    const hp2=Object.assign({},params,{nur: turm? {moebel:false,innenwaende:false} : (params.arm? {moebel:false} : {})});
    const st=((params.storeys||1)>11)? stapelBau(hp2,{gelaende:false})
      : (()=>{ const H=HAUS(THREE,mat,hp2); return {g:H.build({gelaende:false}), H}; })();
    geoms.__decken=FC.deckenZeile(masseVon(st), FC.raumVon(st, params.col));   // der Innen-Stoff liest die Decken (w28-innenlicht, Labor = Welt)
    bakeLOD(st.g, params.col, geoms, 0);
    liveG=st.g;                                                                              // was lebend blieb (Türen/Fenster) wird gerendert — wie promoteB seit dem liveWrap-Fix
    pfad='build{gelaende:false} → bakeLOD(0) + liveWrap · RING-A-WÜRDE: Innenwände immer'+(turm?' · Turm-Schacht (Glasetagen zeigen Böden)':'');
  } else if(stufe===2){                                                                      // ≡ rebakeChunk C.stufe===1 — EINE QUELLE: fragFuer selbst
    mischeGeoms(geoms, fragFuer(B,1)); mischeGeoms(geoms, hofFuer(B)); B.frag=null; B.fragStufe=undefined;
    pfad='HOF + fragFuer(1): stapelBau+LOD1F'+(turm?'+TURMNUR':'')+' → bakeLOD(0, alles) + INNENDUNKEL-Liner'+(turm?' + lod2Koerper + fensterFern':'');
  } else if(stufe===3){                                                                      // ≡ rebakeChunk C.stufe===2 — EINE QUELLE
    mischeGeoms(geoms, fragFuer(B,2)); mischeGeoms(geoms, hofFuer(B)); B.frag=null; B.fragStufe=undefined;
    pfad= turm ? 'fragFuer(2): Turm fern — nur lod2Koerper (wandTon-Körper)'
               : 'fragFuer(2): DESTNUR → bakeLOD(KULLVOL, alles) + lod2Koerper(wandTon) + fensterFern';
  } else {                                                                                   // ≡ rebakeChunk C.stufe===3 (VOGEL) — EINE QUELLE
    mischeGeoms(geoms, fragFuer(B,3)); B.frag=null; B.fragStufe=undefined;
    pfad='fragFuer(3): NUR lod2Koerper — GRUNDRISS-TREU: '+(B.fp?B.fp.length:1)+' Körper · wandTon warm · glas ⇒ glasfern';
  }
  sondeGroup=new THREE.Group(); let tris=0, dc=0;
  for(const role in geoms){ const G=geoms[role]; if(!G.vo) continue;
    const bg=new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute(G.pos,3));
    bg.setAttribute('normal',   new THREE.Float32BufferAttribute(G.nrm,3));
    bg.setAttribute('color',    new THREE.Float32BufferAttribute(G.col,3));
    bg.setIndex(G.idx);
    const mm=new THREE.Mesh(bg,_mmFor(role)); mm.castShadow=true; mm.receiveShadow=true;    // KEIN Blend: die Sonde zeigt den Endzustand
    sondeGroup.add(mm); tris+=G.idx.length/3; dc++; }
  if(liveG){ liveG.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); sondeGroup.add(liveG); }
  STUDIO.teller.add(sondeGroup); ansicht();
  const inf=document.getElementById('lodInfo'); if(inf){ inf.style.display='block';
    inf.textContent=LODNAME[stufe]+(turm?' · TURM-Pfad (≥6 Geschosse)':'')+'\n'+dc+' Draw-Calls · '+(tris|0).toLocaleString('de-DE')+' Dreiecke\n'+pfad; }
}

function formSetzen(o){ formRegler.setzen(o,true); }
// Die Kosten-Leiste: die WELT-Gestalt der gewählten Kultur (fachwerk-core buildInstance, die B4-Regler als ov — derselbe
// Bau wie der Foundry-Worker) gegen die Budget-Zeile je Stufe, die NUR-WURF-Stufe 3 eingeschlossen. Ohne Kultur
// („manuell“/„Samen“) misst sie die Kultur des Samens.
const kostenLeiste=AnazhHuelle.kosten($('kosten'),{budget:FC.PORTAL_RENDER_CONFIG.lod.budget.haus,stufen:FC.PORTAL_RENDER_CONFIG.lod.kindStages.haus,renderer:renderer,
  bauen:s=>{ const k=$('pK').value; const id=FC.PRESETS[k]?k:kulturFromSeed(SEED); return FC.buildInstance(id,SEED,s,ovDerBuehne()); },
  quelle:'gemessen an der Welt-Gestalt (fachwerk-core buildInstance, der Same der Bühne, die Regler als ov); L3·Wurf = der Fernkörper im Schatten'});
// Eine Auswahl ist ein Rückgängig-Schritt: zurück auf den Wert vor der Wahl (gemerkt nach jedem Bau), dann die Wahl als Tat.
const WAHL=['pK','pB','pG','pStil','pDachTyp','pBogenTyp','pTerrain','pDorf'], wahlVor={};
const wahlLies=id=>$(id).type==='checkbox'?$(id).checked:$(id).value;
const wahlSchreib=(id,v)=>{ if($(id).type==='checkbox')$(id).checked=v; else $(id).value=v; };
function wahlMerken(){ WAHL.forEach(id=>{ wahlVor[id]=wahlLies(id); }); }
function wahlSchritt(id,tat){ const neu=wahlLies(id); wahlSchreib(id,wahlVor[id]); sitz.schritt(()=>{ wahlSchreib(id,neu); if(tat)tat(neu); }); }
['pB','pG','pStil','pDachTyp','pBogenTyp','pTerrain'].forEach(id=>$(id).addEventListener('change',()=>{ wahlSchritt(id); regen(true); }));
$('pK').addEventListener('change',()=>{ wahlSchritt('pK',neu=>{ applyKultur(neu, SEED); $('vK').textContent=(neu==='samen'?'Samen→'+kulturFromSeed(SEED):neu); }); regen(true); });
if($('pAus')) $('pAus').addEventListener('change',()=>{ $('vAus').textContent=$('pAus').options[$('pAus').selectedIndex].text; regen(false); });
// „⚂ Felder“: ein neuer Same (die Kultur würfelt ihre Felder neu); derselbe Weg wie das Same-Feld der Sitzung
$('pSeed').onclick=()=>sitz.seedSetzen((Math.random()*1e6|0)+1);
$('pTest').onclick=()=>{ const R=[];
  const ok=(nm,c)=>R.push((c?'✓ ':'✗ ')+nm);
  try{
    if($('pDorf')&&!$('pDorf').checked){ $('pDorf').checked=true; }
    SEED=4242; dorfRegler.setzen({nH:30},true); STUDIO.zeit.setzen(ZEIT.jetzt={region:'mitteleuropa',jahr:1965}); regen(false);
    ok('Bau: Solids '+solids.length, solids.length>40);
    ok('Bau: Türen (initial 0, kommen mit Ring A) '+doorList.length, true);
    const nCh=Object.keys(dorfChunks).length; ok('Streaming: Chunks '+nCh, nCh>0);
    ok('Licht: Laternen '+dorf.lay.laternen.length, dorf.lay.laternen.length>0);
    { const li=dorfGroup.children.find(o=>o.name&&o.name.indexOf('inst_laternen')===0), bi5=dorfGroup.children.find(o=>o.name==='inst_baeume');   /*Zeitreise: gas/e-Gruppen — Praefix statt Exaktname*/
      const lis=dorfGroup.children.filter(o=>o.name&&o.name.indexOf('inst_laternen')===0);   /*die Laterne des Gesetzbuchs: je Rolle EIN InstancedMesh*/
      const nMast=dorf.lay.laternen.filter(la=>!la.wand).length;
      ok('Instancing: Laternen als InstancedMesh ('+lis.length+' Rollen × '+nMast+', statt '+(nMast*lis.length)+' Draws)', !!li&&lis.every(o=>o.count===nMast));
      ok('Instancing: Bäume als InstancedMesh', !dorf.lay.trees.length||(!!bi5&&bi5.count===dorf.lay.trees.length)); }
    ok('Straße: Bordstein-Solids '+solids.filter(s=>s.gw).length, solids.filter(s=>s.gw).length>0);
    ok('Name: '+dorf.plan.name, !!dorf.plan.name&&dorf.plan.name.length>3);
    const bi=dorfB.findIndex(B=>B.lod==='chunk');
    if(bi>=0){ const s0=solids.length; promoteB(bi);
      ok('Promotion: Meshes '+dorfB[bi].meshes.length+' · Solids +'+(solids.length-s0)+' · Hülle weg', dorfB[bi].meshes.length>0&&solids.length>s0&&dorfB[bi].lod==='voll'&&!solids.includes(dorfB[bi].huelle));
      ok('Promotion: Türen/Fenster in Szene (liveWrap)', !!dorfB[bi].liveWrap&&dorfB[bi].liveWrap.parent===dorfGroup);
      ok('Leben: Rauch folgt Kamin ('+dorfRauch.quellen.length+' Quellen · Kamin: '+(!!(dorfB[bi].H&&dorfB[bi].H.chimney))+')', (dorfRauch.quellen.length>0)===!!(dorfB[bi].H&&dorfB[bi].H.chimney));   // INVARIANTE: Rauch ⟺ Kamin — ein kaminloses Haus DARF nicht rauchen
      demoteB(bi);
      ok('Demotion: rückstandslos, die Hülle trägt wieder', dorfB[bi].meshes.length===0&&dorfB[bi].lod==='chunk'&&!dorfB[bi].liveWrap&&solids.filter(s=>s.bi===bi).length===1&&solids.includes(dorfB[bi].huelle)); }
    const ti=dorfB.findIndex(B=>B.lod==='chunk'&&(B.p.storeys||1)>=6);
    if(ti>=0){ const d0=doorList.length; promoteB(ti);
      ok('Turm-Feinstufe: Meshes '+dorfB[ti].meshes.length+' · Türen +'+(doorList.length-d0), dorfB[ti].meshes.length>0&&dorfB[ti].lod==='voll'&&doorList.length>d0);
      demoteB(ti); }
    { const b2=dorfB.findIndex(B=>B.lod==='chunk');
      if(b2>=0){ const p=promoteBauen(b2);
        ok('Zeitschnitt: Phase 1 baut OHNE Zustandsänderung', !!p&&dorfB[b2].lod==='chunk'&&!dorfB[b2].dyn);
        promoteFertig(p);
        ok('Zeitschnitt: Phase 2 vollendet (voll + liveWrap)', dorfB[b2].lod==='voll'&&!!dorfB[b2].liveWrap);
        demoteB(b2);
        const p2=promoteBauen(b2); if(p2){ dorfB[b2].lod='voll';                              // Welt dreht sich unter dem Bau weg …
          promoteFertig(p2);                                                                  // … Phase 2 muss verwerfen, nicht doppeln
          ok('Zeitschnitt: Abbruch verwirft rückstandslos', !dorfB[b2].liveWrap);
          dorfB[b2].lod='chunk'; } } }
    ok('Grundriss-Fluss: fp an jedem Gebäude', dorfB.every(B=>Array.isArray(B.fp)&&B.fp.length>=1));
    { let hofN=0, hofErr=0; for(const B of dorfB){ try{ const g3=hofFuer(B); for(const r3 in g3){ if(g3[r3].vo){hofN++; break;} } }catch(e2){ hofErr++; } }
      ok('Hof-Gesetz: kompiliert für alle · belebte Parzellen '+hofN+'/'+dorfB.length+' (Stadt-gap 0.06 ⇒ korrekt karg)', hofErr===0); }
    { const ck3=Object.keys(dorfChunks).find(k=>dorfChunks[k].list.some(bi4=>dorfB[bi4].lod==='chunk'));
      if(ck3){ const C3=dorfChunks[ck3], b4=C3.list.find(bi4=>dorfB[bi4].lod==='chunk');
        const f1=fragFuer(dorfB[b4], C3.stufe), f2=fragFuer(dorfB[b4], C3.stufe);
        ok('Fragment-Cache: warmer Treffer (kein Neubau)', f1===f2&&dorfB[b4].fragStufe===C3.stufe);
        const t3=performance.now(); rebakeChunk(ck3); const dt3=performance.now()-t3;
        ok('Atomarer Rebake aus Cache: '+dt3.toFixed(1)+'ms', C3.meshes.length>0); } }
    { const cks=Object.keys(dorfChunks).filter(k=>dorfChunks[k].list.some(bi2=>dorfB[bi2].lod==='chunk'));
      if(cks.length){ const ck=cks[0], C=dorfChunks[ck], alt=C.stufe; C.stufe=1; rebakeChunk(ck);
        let ortOk=false; if(C.meshes.length){ const bb=new THREE.Box3().setFromObject(C.meshes[0]);
          const mx2=(bb.min.x+bb.max.x)/2, mz2=(bb.min.z+bb.max.z)/2;
          ortOk=Math.hypot(mx2-C.cx,mz2-C.cz)<70 && Math.hypot(mx2,mz2)>0.001===Math.hypot(C.cx,C.cz)>0.001; }
        ok('Orts-Sonde: Stufe-1-Rebake am Chunk-Zentrum', ortOk&&C.meshes.length>0);
        C.stufe=alt; rebakeChunk(ck); } }
    const RG=ringAmAuge(); ok('LOD-Ring am Auge (der Wirt der Bühne steht)', !!RG);
    let lp=0; if(RG) for(let tr2=0;tr2<10;tr2++){ const L2=[]; for(let i2=0;i2<40;i2++){ const d2=Math.random()*3; L2.push({i:i2,dist:d2,pr:d2*40,lod:Math.random()<0.6?'proxy':'voll',dyn:Math.random()<0.2,kern:Math.random()<0.2}); }
      const a2=lodPlan(L2,5,RG.rin,RG.rout); for(const i2 of a2.promote){ const b2=L2.find(x=>x.i===i2); if(b2.lod!=='proxy'||b2.kern||b2.dist>=RG.rin)lp++; } }
    ok('LOD-Ring-Invarianten', lp===0);
  }catch(e){ R.push('✗ AUSNAHME: '+e.message); }
  const fails=R.filter(r2=>r2[0]==='✗').length;
  console.log('%cSELBSTTEST','font-weight:bold', R);
  const chd=document.getElementById('chronik'); if(chd){ chd.textContent='SELBSTTEST '+(R.length-fails)+'/'+R.length+(fails?' — FEHLER (Konsole!)':' GRÜN — ')+' '+(fails?'':chd.textContent); }
  alert('SELBSTTEST '+(R.length-fails)+'/'+R.length+(fails?' — Details in der Konsole':' GRÜN')+'\n\n'+R.join('\n')); };
$('pRand').onclick=()=>{ const neu=(Math.random()*1e6|0)+1; sitz.seedSetzen(neu,true); const R=AnazhHuelle.zufall(neu);
  if($('pDorf')&&$('pDorf').checked){ sitz.schritt(()=>{ SEED=neu; dorfRegler.setzen({nH:Math.round(Math.exp(Math.log(5)+R()*(Math.log(320)-Math.log(5))))},true); }); regen(false); return; }
  const G=['I','L','U','T','kreuz'];
  sitz.schritt(()=>{ SEED=neu; const fest=gesperrteWerte();
    $('pK').value = KULTNAMES[Math.floor(R()*KULTNAMES.length)]; $('vK').textContent=$('pK').value;
    applyKultur($('pK').value, SEED);                                                  // Kultur setzt Neigung·Proportion·Figur·Stil·Farben kohärent
    $('pG').value=G[Math.floor(R()*G.length)];                                         // Grundriss frei dazu
    formSetzen({hip:Math.round(R()*50)/50, annexN:R()<0.4?1:0});                        // FIX Issue3: KEIN Geschoss-Override — applyKultur setzt die Geschosse je Kultur
    formSetzen({balcony:(R()<0.45 && RW.storeys>=2)?1:0});
    formSetzen(fest); });
  regen(false); };
$('pDorf').addEventListener('change',()=>{ wahlSchritt('pDorf'); regen(false); });

// Explosion / Schnitt
function explodeSetzen(){ explode=ANSICHT.explosion; if(haus)ORDER.forEach(k=>{if(haus.subsystems[k])haus.subsystems[k].position.y=explode*(EXPL[k]||0);}); ansicht(); }
$('cut').onchange=e=>{ schnitt.enabled=e.target.checked; ansicht(); };   // der Schnitt: die ClippingGroup der Anatomie (r184 kennt keine renderer.clippingPlanes)

// ════════════════ Kamera: die Kugel der Bühne & Begehung ════════════════
// Die Kamera hält die Kugel des Studios (AnazhHuelle.studio): das Werk rahmt S.rahmen(), die Orts-Ansichten setzen ihren Blick.
let mode='orbit';
function blick(o){ const ce=Math.cos(o.el);
  camera.position.set(o.tx+Math.sin(o.az)*ce*o.r, o.ty+Math.sin(o.el)*o.r, o.tz+Math.cos(o.az)*ce*o.r);
  STUDIO.kugel.target.set(o.tx,o.ty,o.tz); STUDIO.kugel.minDistance=6; STUDIO.kugel.maxDistance=o.weit;
  camera.near=0.1; camera.far=Math.max(600,o.weit*4); camera.updateProjectionMatrix(); camera.lookAt(o.tx,o.ty,o.tz); STUDIO.wecke(); }
function frameHouse(){ rahmenBitte=true; if(STUDIO.stand){ rahmenBitte=false; STUDIO.rahmen(); } }
const cv=renderer.domElement;

// ── Begehung (Ego) ──
const player={pos:new THREE.Vector3(0,0,0),vy:0,onGround:false,groundY:0};
let yaw=Math.PI, pitch=0; const keys={};
// V18.491.166 — Lab Ego-Begehung ← BEGEH_GESETZ
// E5 — die Schwere liest der Kern (Planet × BEGEH_SCHWERE_FAKTOR); ohne Kern oder Planet bricht die Begehung beim Namen, keine eigene Zahl.
const _BG=(window.__fachwerkCore&&window.__fachwerkCore.BEGEH_GESETZ)||null;
const R=(_BG&&Number.isFinite(_BG.radius))?_BG.radius:0.3;
const PH=(_BG&&Number.isFinite(_BG.playerH))?_BG.playerH:1.7;
const EYE=(_BG&&Number.isFinite(_BG.eyeY))?_BG.eyeY:1.62;
const STEP=(_BG&&Number.isFinite(_BG.step))?_BG.step:0.46;
const G=(()=>{ if(!_BG) throw new Error('fachwerk: die Begehung liest ihre Schwere aus fachwerk-core (BEGEH_GESETZ.g) — der Kern ist nicht geladen'); return _BG.g; })();
const JUMP_VY=(_BG&&Number.isFinite(_BG.jumpVy))?_BG.jumpVy:6.0;
const raycaster=new THREE.Raycaster();
function toggleDoor(d){ d.open=!d.open;
  if(!d.open && d.block){ d.blockObj={min:[d.block[0],d.block[1]+d.ty,d.block[2]],max:[d.block[3],d.block[4]+d.ty,d.block[5]], th:d.th, tx:d.tx, tz:d.tz}; solids.push(d.blockObj); }
  else if(d.blockObj){ const i=solids.indexOf(d.blockObj); if(i>=0)solids.splice(i,1); d.blockObj=null; } }
function targetedDoor(){ if(mode!=='walk')return null;
  raycaster.set(camera.position, new THREE.Vector3(-Math.sin(yaw)*Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw)*Math.cos(pitch)));
  let best=null,bd=2.6;
  for(const d of doorList){ const h=raycaster.intersectObject(d.leaf,true); if(h.length&&h[0].distance<bd){bd=h[0].distance;best=d;} }
  return best; }
const dhint=document.createElement('div');
dhint.style.cssText='position:fixed;left:50%;top:56%;transform:translateX(-50%);color:#fff;font:13px system-ui;background:rgba(0,0,0,.5);padding:4px 9px;border-radius:5px;display:none;pointer-events:none;z-index:30';
document.body.appendChild(dhint);
function overlap(p,s){ let px=p.x, pz=p.z;   // KREIS-KOLLISIONS-GESETZ: Spieler in den lokalen Rahmen gedrehter Solids transformieren — exakt, da Kreis rotationsinvariant
  if(s.th!=null){ const c=Math.cos(s.th), si=Math.sin(s.th), dx=px-s.tx, dz=pz-s.tz; px=dx*c-dz*si; pz=dx*si+dz*c; }
  if(!(p.y<s.max[1]&&p.y+PH>s.min[1])) return false;
  const yk=p.y+PH-R, r=s.min[1]>yk? Math.sqrt(Math.max(0,R*R-(s.min[1]-yk)*(s.min[1]-yk))) : R;   // KOPF-KAPPE: der Körper endet oben rund (Halbkugel r=R) — der Kopf steht über der Achse, nie an der Zylinder-Kante (vorher stieß die Kante auf jeder Speichertreppe an den Estrich hinter dem Antritt: 0 von 4 Speicherläufen oben)
  return px-r<s.max[0]&&px+r>s.min[0] && pz-r<s.max[2]&&pz+r>s.min[2];}
function moveAxis(ax,d){if(!d)return;const i=ax==='x'?0:2;const p=player.pos;const oldA=p[ax],oldY=p.y;p[ax]+=d;
  let climb=p.y;
  for(const s of solids){if(overlap(p,s)){const top=s.max[1];
    if(top-p.y<=STEP){ if(top>climb)climb=top; }              // besteigbar (Stufe/Schwelle/Boden): höchste merken
    else { p[ax]=oldA; p.y=oldY; return; }}}                  // echte Wand: GANZE Achsbewegung zurück → nie penetrieren, nie quer rauswerfen
  p.y=climb;                                                   // erst wenn keine Wand blockierte: Stufe besteigen
  if(climb>oldY){ for(const s of solids){ if(overlap(p,s)){ p[ax]=oldA; p.y=oldY; return; } } } }   // KOPF-GESETZ: die Stufe trägt nur, wenn der GANZE Körper (Fuß bis Kopf) auf ihr Platz hat — sonst bleibt der Schritt aus (vorher klemmte der Kopf im Dachboden-Boden, 0,000 m Weg)
function gravity(dt){const p=player.pos;player.vy-=G*dt;p.y+=player.vy*dt;player.onGround=false;
  let gf=(dorf&&dorfBodenY)?dorfBodenY(p.x,p.z):0; const kcl=dorf?dorfCellars:((haus&&haus.cellar)?[haus.cellar]:[]);   // Dorf: der EINE Dorf-Boden (im Fluss das Bett) · JEDES Kellerhaus fällt auf seine Tiefe
  for(const kc of kcl){ let px=p.x, pz=p.z; if(kc.th!=null){ const c=Math.cos(kc.th), si=Math.sin(kc.th), dx=px-kc.tx, dz=pz-kc.tz; px=dx*c-dz*si; pz=dx*si+dz*c; }
    if(px>kc.x0&&px<kc.x1&&pz>kc.z0&&pz<kc.z1){ gf=kc.floorY; break; } }
  if(p.y<gf){p.y=gf;player.vy=0;player.onGround=true;}
  for(const s of solids){if(overlap(p,s)){
    if(player.vy<=0 && p.y>=s.max[1]-STEP-0.35){p.y=s.max[1];player.vy=0;player.onGround=true;}
    else if(player.vy>0 && p.y+PH>s.min[1]){p.y=Math.max(s.min[1]-PH,player.groundY);player.vy=0;}}}   // Kopfstoß NIE unter den Stand-Boden → kein Rauswerfen
  if(player.onGround)player.groundY=p.y;}
let walkVor=null;
function enterWalk(){walkVor={pos:camera.position.clone(),ziel:STUDIO.kugel.target.clone(),dreh:STUDIO.teller.rotation.y};
  mode='walk';$('ui').style.display='none'; STUDIO.kugel.enabled=false; STUDIO.teller.rotation.y=0;   // begangen wird in den Achsen des Hauses
  $('hud').style.display='block';$('esc').style.display='block';
  if(haus)ORDER.forEach(k=>{if(haus.subsystems[k]){haus.subsystems[k].visible=true;haus.subsystems[k].position.y=0;}checks[k].checked=true;});
  schnitt.enabled=false;$('cut').checked=false;expRegler.setzen({explosion:0},true);explode=0; ansicht();
  const sp=dorf?dorf.spawn:(haus?haus.spawn:(lodSpawn||{x:0,z:-8}));                        // LOD-SONDE: begehbar ohne Kollision (durchlaufen = inspizieren)
  player.pos.set(sp.x,(dorf&&dorfBodenY)?dorfBodenY(sp.x,sp.z):0,sp.z);player.vy=0;player.groundY=player.pos.y;yaw=Math.PI;pitch=0;
  AnazhHuelle.zeiger(cv);}
function exitWalk(){mode='orbit';$('ui').style.display='';
  $('hud').style.display='none';$('esc').style.display='none';dhint.style.display='none';
  if(document.pointerLockElement)document.exitPointerLock();
  if(walkVor){ STUDIO.teller.rotation.y=walkVor.dreh; camera.position.copy(walkVor.pos); STUDIO.kugel.target.copy(walkVor.ziel); walkVor=null; }
  STUDIO.kugel.enabled=true; ansicht(); }
$('begehen').onclick=enterWalk;
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'&&mode==='walk')exitWalk();
  if(e.code==='KeyE'&&mode==='walk'){const d=targetedDoor();if(d)toggleDoor(d);}
  if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code)&&mode==='walk')e.preventDefault();});
addEventListener('keyup',e=>{keys[e.code]=false;});
document.addEventListener('mousemove',e=>{if(mode!=='walk'||document.pointerLockElement!==cv)return;
  yaw-=e.movementX*0.0024;pitch-=e.movementY*0.0024;pitch=Math.max(-1.45,Math.min(1.45,pitch));});
cv.addEventListener('click',()=>{if(mode==='walk'&&document.pointerLockElement!==cv)AnazhHuelle.zeiger(cv);});

function walkUpdate(dt){
  const sp=(keys['ShiftLeft']?5.0:2.8)*dt;
  const f=(keys['KeyW']?1:0)-(keys['KeyS']?1:0);
  const s=(keys['KeyD']?1:0)-(keys['KeyA']?1:0);
  if(f||s){const sy=Math.sin(yaw),cy=Math.cos(yaw);
    let dx=(-sy*f + cy*s), dz=(-cy*f - sy*s); const l=Math.hypot(dx,dz)||1;
    moveAxis('x',dx/l*sp); moveAxis('z',dz/l*sp);}
  if(keys['Space']&&player.onGround){player.vy=JUMP_VY;player.onGround=false;}
  gravity(dt);
  const cp=Math.cos(pitch);
  camera.position.set(player.pos.x,player.pos.y+EYE,player.pos.z);
  camera.lookAt(player.pos.x - Math.sin(yaw)*cp, player.pos.y+EYE+Math.sin(pitch), player.pos.z - Math.cos(yaw)*cp);
  for(const d of doorList){ const ax=d.axis||'y'; if(d.base==null)d.base=d.leaf.rotation[ax]-(d.preOpen?(d.openA||0):0); const tgt=d.base+(d.open?d.openA:0); d.leaf.rotation[ax] += (tgt-d.leaf.rotation[ax])*Math.min(1,dt*10); }   // TÜR-BASIS-GESETZ: Ziel = Bau-Basis (inkl. bend) + openA — kein Schwingen in die Zarge
  const td=targetedDoor();
  if(td){ dhint.textContent='E — Tür '+(td.open?'schliessen':'öffnen'); dhint.style.display='block'; } else dhint.style.display='none';
}

// ════════════════ Takt ════════════════
// Der Takt ist der Loop der Bühne (S.takt): Begehung, Dorf-LOD und Rauch; true hält das Bild wach.
function laborTakt(dt){
  if(mode==='walk')walkUpdate(dt);
if(dorf&&dorfB){ lodTick(performance.now());
  // RAUCH_VIS.lab = "box-lambert" — Feel .125; Box+Lambert via RAUCH_GESETZ (sprites = Redesign).
  if(dorfRauch.quellen.length){
    const RG=(window.__fachwerkCore&&window.__fachwerkCore.RAUCH_GESETZ)||null;
    const maxT=(RG&&RG.maxTeilchen)||26;
    const spawnP=(RG&&RG.spawnChance)||0.3;
    const vyBase=(RG&&RG.vyBase)||0.014;
    const vyRange=(RG&&RG.vyRange)||0.012;
    const dxSpread=(RG&&RG.dxSpread)||0.006;
    const fade=(RG&&RG.fade)||0.0035;
    const a0=(RG&&RG.a0)||0.55;
    const aKill=(RG&&RG.aKill)||0.03;
    const size=(RG&&RG.size)||0.34;
    const color=(RG&&RG.color)||0xb9bec6;
    const scaleMul=(RG&&RG.scaleMul)||1.006;
    if(dorfRauch.teilchen.length<maxT&&Math.random()<spawnP){
      const qq=dorfRauch.quellen[(Math.random()*dorfRauch.quellen.length)|0];
      const pm=new THREE.Mesh(new THREE.BoxGeometry(size,size,size), new THREE.MeshLambertMaterial({color:color, transparent:true, opacity:a0}));
      pm.position.set(qq.x,qq.y,qq.z); scene.add(pm); dorfRauch.teilchen.push({m:pm, vy:vyBase+Math.random()*vyRange, dx:(Math.random()-0.5)*dxSpread, a:a0}); }
    for(let k=dorfRauch.teilchen.length-1;k>=0;k--){ const T2=dorfRauch.teilchen[k];
      T2.m.position.y+=T2.vy; T2.m.position.x+=T2.dx; T2.a-=fade; T2.m.material.opacity=T2.a; T2.m.scale.multiplyScalar(scaleMul);
      if(T2.a<=aKill){ scene.remove(T2.m); T2.m.geometry.dispose(); T2.m.material.dispose(); dorfRauch.teilchen.splice(k,1); } } } }
const laeuft=aufzugTakt(dt);
return laeuft||mode==='walk'||!!(dorf&&dorfB); }

// ── Start ──
// DIE BÜHNE STARTET IM WERK (studios.K4, Labor = Welt): die Kultur aus dem Samen — das Haus, das „In der Welt ansehen" trägt
// (`werk`: Kultur des Samens + die Haus-Zeilen; PRESETS = „derselbe Zustand, den ein Klick auf die Kultur beim Lab-Start zeigt").
// Bis hier startete sie in „Manuell" mit dem L-Grundriss des Formulars und übergab die Kultur des Samens (viktorianisch, I):
// die Bühne zeigte einen Flügel bis z 7,34 m, den die Welt nie baut (Box-Tiefe 11,74 gegen 8,80 m, Tafel K4).
{ const r=AnazhHuelle.reise(); if(weltWerkTaugt(r)) weltWerkStellen(r); }   // das Haus einer Stelle der Welt steht schon im ersten Bau
if(!WELTWERK) applyKultur($('pK').value, SEED); if($('pK').value==='samen') $('vK').textContent='Samen→'+kulturFromSeed(SEED); if(WELT.genesis){ buildGenesis(); frameGenesis(); } else { buildHouse(readParams()); frameHouse(); } wahlMerken(); kostenLeiste.neu();   // das Werk baut die Bühne selbst, sobald ihr Licht liegt

/* ==================== DIE BRÜCKE ZUR HEIMAT (die Hülle, K41) ==================== */
/* EINE Brücke (../huelle/huelle.js): die DSL spricht die ECHTEN UI-Pfade — die 32 Kulturen leben im <select id="pK">
   (Wert setzen + change-Event = exakt der Nutzer-Pfad, applyKultur + regen laufen, ein Rückgängig-Schritt), "dorf"/
   "haus" schalten die Dorf-Checkbox (#pDorf, change-Event). Kultur-Namen sind schon ASCII (KULTNAMES). Esc meldet die
   Heimkehr — im Begeh-Modus gehört Esc dem Pointer-Lock-Release (exitWalk), die Brücke schweigt dort. */
(function () {
    function setSelect(id, value) {
        var el = document.getElementById(id);
        if (!el) return false;
        var ok = false;
        for (var i = 0; i < el.options.length; i++) if (el.options[i].value === value) ok = true;
        if (!ok) return false;
        el.value = value;
        el.dispatchEvent(new Event("change"));
        return true;
    }
    function setCheck(id, on) {
        var el = document.getElementById(id);
        if (!el) return false;
        if (!!el.checked !== !!on) {
            el.checked = !!on;
            el.dispatchEvent(new Event("change"));
        }
        return true;
    }
    AnazhHuelle.bruecke({
        welt: "fachwerk",
        // DAS ZIEL-BILD (D8): die Hülle rendert diese Welt als Panorama aus dem Blick ihrer Kamera — die Tor-Membran der Heimat zeigt es
        panorama: function () {
            return STUDIO.steht.then(function () {
                return { THREE: THREE, renderer: renderer, scene: scene, kamera: camera };
            });
        },
        label: "Fachwerkhaus — parametrisch, begehbar",
        dsl: FC.KULTNAMES.concat(["dorf", "haus", "genesis"]),
        wort: function (w) {
            if (w === "genesis") {
                buildGenesis();
                frameGenesis();
            } else if (w === "dorf") setCheck("pDorf", true);
            else if (w === "haus") setCheck("pDorf", false);
            else setSelect("pK", w);
        },
        esc: function () {
            return mode !== "walk"; /* Esc = Pointer-Lock im Begeh-Modus */
        },
        /* DAS WERK DER BÜHNE (der EINE Übergabe-Kanal der Hülle): das Einzelstück der Ausstattung mit seiner Gestalt, sonst
           das Haus der gewählten Kultur mit dem Samen der Bühne und den Werten der Haus-Zeilen (die Welt-Gestalt der
           Kosten-Leiste) — das nächste gesetzte Werk des Rezepts trägt es. Der Same ist die Gestalt (`_foundryGestaltFor`):
           das Haus zieht Fenstertakt, OG-Stoff, Giebel-Verband und Gauben aus ihm; bis 30.10. reiste Same 1 (studios.K4). */
        werk: werkDerBuehne,
        /* DER RÜCKWEG (`reise`): ein reisendes Haus einer Stelle der Welt (`welt`) stellt Kultur und Samen der Seite und zeigt
           genau dieses Haus (`weltWerkReise`); ein Werk ohne Stelle lässt die Seite, wie sie ist */
        reise: function (w) {
            weltWerkReise(w);
        },
        wurzel: function () {
            return houseGroup;
        },
        // DER TAUSCH (huelle `tausch`): ein neuer Fachwerk-Kern steht im Namensraum, die Bühne trägt schon sein Buch (`B.tausch`: Faden
        // neu, Ofen leer) — die Seite bindet ihn neu (Glieder, Stoffe, Regler-Zeilen, Explosion) und baut Haus oder Ort mit Kultur, Same
        // und Reglern, wie sie stehen; Bühne, Kamera und Regler bleiben, die Seite lädt nicht
        tausch: function () {
            kernBinden();
            HAUS_PARAMS = FC.PARAMS_BY_KIND.haus;
            for (const k of Object.keys(EXPL_FALLBACK)) {
                const v = FC.EXPL_GESETZ && FC.EXPL_GESETZ[k];
                EXPL[k] = Number.isFinite(v) ? v : EXPL_FALLBACK[k];
            }
            return regen(true);
        },
        werkOrt: STUDIO.kopf ? STUDIO.kopf.werkOrt : null,
    });
})();