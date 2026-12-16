// DIE BÜHNE DES ENTWURFS felswand — GESCHRIEBEN von `werkbank entwurf einbau felswand` aus artifacts/entwurf/felswand/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: gelaende-core.js FELSWAND (wirt.kern).
// bauer({ kern, suche, p }) → { gruppe, fenster }: das Werk der Seite ohne Szene; Licht, Grund, Luft und Auge trägt die EINE Bühne der Hülle (WAHL).
import * as __THREE from 'three/webgpu';
import * as TSL from 'three/tsl';
export const KERN = {"entwurf":"felswand","datei":"gelaende-core.js","ns":"FELSWAND","namen":["RAD","GESTEIN","PARAMETER","szene","voll","hsh","gss","stufe","rausch2","fbm2","smin","sonnenstand","meeresspiegel","wellenzahl","korngroesse","derive","gelaende","raster","blick","klotz","sechseck","bueschel","STUFEN","stufeVon","bankDicke","bankGitter","saeulenGitter","achse","becken","setze","ruhe","BAU_PX","hyp3","build","lehren","zeichne","hyp2"],"sha":"45791f56d26e"};
// DIE WAHL DER SEITE (entwurfWahl): Nebenlichter, Grund, Nebel, Auge und Umgebung als Zahlen an die EINE Bühne der Hülle (B.wahl) — der
// Entwurf trägt keine eigene Szene; das Studio stellt das Werk des Bauers auf die Bühne der Welt
export const WAHL = {"neben":[],"grund":null,"nebel":null,"auge":null,"umgebung":null};
// DER BAUER (die Art der Welt): die Seite auf einem stummen Renderer — was sie in ihre Szene legt (Gitter, Instanzen, Gruppen
// mit IHREN Stoffen), ohne Licht, Kamera und Linse; wirt.p setzt Parameter über die Vorgabe des Kerns (szene/standard)
export async function bauer(wirt) {
const __stumm = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => 0 : __stumm), apply: () => __stumm, construct: () => __stumm, set: () => true }); // prettier-ignore
const __szenen = [], Scene = class extends __THREE.Scene { constructor() { super(); __szenen.push(this); } };
const __kameras = [], PerspectiveCamera = class extends __THREE.PerspectiveCamera { constructor(...a) { super(...a); __kameras.push(this); } }; // prettier-ignore
// DIE NÄHE (Kosten je Nähe aus dem Kern): wirt.naehe (Pixel, die das Werk am Schirm des Wirts füllt) geht als Adresse `naehe` an die
// Seite; ohne sie misst die Seite an IHRER Kamera auf dem Schirm des Wirts — der stumme Renderer trägt dessen Maß, nie 0 (zerfall:
// naeheJetzt() las domElement.height = 0 → build(p, 0), die gröbste Stufe, 48 532 Dreiecke, der Streifen des Kleids zerfiel im Gitter)
const __schirm = { width: wirt.breite || globalThis.innerWidth || 1920, height: wirt.hoehe || globalThis.innerHeight || 1080, style: {}, toBlob: () => {}, addEventListener() {}, removeEventListener() {} }; // prettier-ignore
// er trägt auch das Koordinatensystem des Wirts (three r17x: die Kamera rechnet ihre Projektion für renderer.coordinateSystem; die Seite
// des Vulkans liest es, ein stummer Renderer ohne es ließ ihre Projektion ohne System)
// und sein Können: die höchste Anisotropie ist die der WebGPU-Spezifikation (W3C 2024, GPUSamplerDescriptor maxAnisotropy ≤ 16) — der
// stumme Wert 0 ließ die GPU jeden Sampler der Seite verwerfen (platz2 A138, aufzug: „Max anisotropy (0) is less than 1“)
const __kann = new Proxy({ getMaxAnisotropy: () => 16 }, { get: (o, k) => (k in o ? o[k] : __stumm[k]) }); // prettier-ignore
const __r = new Proxy(__stumm, { get: (t, k) => (k === 'domElement' ? __schirm : k === 'coordinateSystem' ? __THREE.WebGPUCoordinateSystem : k === 'capabilities' ? __kann : __stumm[k]) }); // prettier-ignore
if (wirt.naehe > 0) { const s = new URLSearchParams(wirt.suche || ''); s.set('naehe', String(wirt.naehe)); wirt = { ...wirt, suche: '?' + s }; } // prettier-ignore
// die Ziele des WebGL-Renderers (Würfel-, Bild- und Spiegel-Ziel, die Würfel-Kamera) zeichnen nur auf IHN — r163 trägt sie nicht mehr
// unter three/webgpu, die Seite brach am Konstruktor (B15a moos: `new WebGLCubeRenderTarget` → „is not a constructor“); sie sind stumm
// wie er, das Werk der Seite (Netze und Stoffe) baut weiter
const fenster = await seite(wirt, { WebGPURenderer: function () { return __r; }, RenderPipeline: function () { return __stumm; }, PostProcessing: function () { return __stumm; }, PMREMGenerator: function () { return __stumm; }, WebGLRenderTarget: function () { return __stumm; }, WebGLCubeRenderTarget: function () { return __stumm; }, CubeCamera: function () { return __stumm; }, __steuerung: function () { return __stumm; }, Scene, PerspectiveCamera }); // prettier-ignore
const gruppe = new __THREE.Group();
// nennt die Seite ihr Werk (userData.werk === true, wie die Maske es liest), ist nur das Werk die Gruppe — Boden, Gitter und Grund bleiben Bühne
// das Werk ist die ERSTE Szene der Seite (die, die sie zeichnet) — spätere sind Werkzeug (zerfall: die Spiegel-Umwelt, eine Kugel r 10 m
// für PMREMGenerator.fromScene; sie im Werk blähte die Kiste auf 36 m, das Studio rahmte eine Kugel statt des Leichnams)
// das erklärte Werk liegt, wo die Seite es hängt (zerfall: tier in g neben dem Boden, eine Ebene tief): der Sucher steigt bis zum ersten
// erklärten Knoten je Ast, attach hält seinen Ort in der Welt (Object3D.attach) — nur die Kinder der Szene zu lesen stellte den Boden mit
const __s0 = __szenen[0], __erkl = []; if (__s0) { __s0.updateMatrixWorld(true); (function __such(o) { for (const c of [...o.children]) c.userData && c.userData.werk === true ? __erkl.push(c) : __such(c); })(__s0); } // prettier-ignore
for (const o of __erkl) if (o.isMesh || o.isPoints || o.isLine || (o.isGroup && o.children.length)) gruppe.attach(o);
// DAS WERK OHNE ERKLÄRUNG (A128): nennt die Seite keines, gilt die Regel der Maske ihres Studio-Bilds (scripts/lib/werkbank-werk-baum.cjs
// ENTWURF_WERK, wortgleich; Jenks 1967: Boden ist, was über der größten Lücke > 3 liegt) — jedes Kind der Szene, das ein Netz des Werks
// trägt, tritt in EINE Gruppe mit userData.werk; Boden, Himmel, Gitter und Schilder bleiben Bühne. Ohne ein Netz des Werks bleibt die
// Gruppe leer, und die Welt sagt es (stamm/feld-dsl.js _entwurfBauen)
if (__s0 && !__erkl.length) { const __azE = 1; const wb=new __THREE.Box3(),wv=new __THREE.Vector3(),bx=new __THREE.Box3(),bodenAb=function bodenAb(stufen) { let luecke = 3; let ab = stufen.length; for (let i = 1; i < stufen.length; i++) { const q = stufen[i][1] > 0 ? stufen[i][0] / stufen[i][1] : Infinity; if (q > luecke && (stufen[i][2] ? 2 * i >= stufen.length : 2 * i > stufen.length)) (luecke = q), (ab = i); } return ab; },grundTraegt=function grundTraegt(g, r) { const e = 0.01 * Math.max(g.max.x - g.min.x, g.max.z - g.min.z); const um = r.min.x >= g.min.x - e && r.max.x <= g.max.x + e && r.min.z >= g.min.z - e && r.max.z <= g.max.z + e; return um && r.min.y - g.min.y > 0.25 * (g.max.y - g.min.y); },werkKiste=function werkKiste(T, wurzel, benannt, aus, boden) { const k = new T.Box3(); const b = new T.Box3(); const w = benannt || wurzel; if (!w) return k; w.updateMatrixWorld(true); const B = benannt || !boden ? null : boden(wurzel, null); w.traverseVisible((o) => { if (o.isMesh && !(B && B.has(o)) && !(aus && aus(o, benannt))) k.union(b.setFromObject(o)); }); return k; };const __azWerkKiste=(sc,werk)=>werkKiste({Box3:__THREE.Box3},sc,werk,__azWerkAus,__azBoden);const __azWerkAus=function(o,werk){if(o.isGridHelper||o.isSprite||o.isLine||o.isPoints)return true;if(!o.isMesh)return false;if(werk){let p=o;while(p&&p!==werk)p=p.parent;return!p}wb.setFromObject(o);wb.getSize(wv);const g=Math.max(wv.x,wv.y,wv.z);return g>40/__azE||(Math.min(wv.x,wv.y,wv.z)<0.02*g&&g>2/__azE)||!!(o.material&&o.material.side===__THREE.BackSide)};const __azBoden=function(sc,werk){const kand=[],rest=new __THREE.Box3(),B=new Set();if(werk)return B;sc.traverseVisible(o=>{if(!o.isMesh||__azWerkAus(o,werk))return;bx.setFromObject(o);bx.getSize(wv);const h=Math.max(wv.x,wv.z);kand.push([o,h,bx.clone(),wv.y<0.1*h])});kand.sort((a,b)=>a[1]-b[1]);const st=kand.map(k=>{rest.getSize(wv);const r=rest.isEmpty()?0:Math.max(wv.x,wv.z);rest.union(k[2]);return[k[1],r,k[3]]});const ab=bodenAb(st);for(let i=ab;i<kand.length;i++)B.add(kand[i][0]);if(ab>=2){const r=new __THREE.Box3();for(let i=0;i<ab-1;i++)r.union(kand[i][2]);if(grundTraegt(kand[ab-1][2],r))B.add(kand[ab-1][0])}return B}; __s0.updateMatrixWorld(true); const __B = __azBoden(__s0, null), __W = new __THREE.Group(), __raus = []; __W.userData.werk = true; for (const c of [...__s0.children]) { let n = 0; c.traverse((o) => { if (o.isMesh) (__B.has(o) || __azWerkAus(o, null) ? __raus.push(o) : n++); else if (o.isGridHelper || o.isSprite) __raus.push(o); }); if (n) __W.add(c); } for (const o of __raus) o.removeFromParent(); if (__W.children.length) gruppe.add(__W); } // prettier-ignore
// DAS LICHT IST DER BÜHNE (platz2 A138, aufzug: die Kabinen-Leuchte, ein PointLight im erklärten Werk, ließ die Bühne der Welt verweigern):
// ein Licht im Werk tritt aus — sein Glühen trägt der Stoff (emissive), Sonne und Nebenlichter trägt die EINE Bühne (WAHL)
{ const __l = []; gruppe.traverse((o) => { if (o.isLight) __l.push(o); }); for (const o of __l) o.removeFromParent(); } // prettier-ignore
// DIE EINHEIT DER SEITE (einheitDerSeite, „Einheit: 1 = 1 cm“): Meter je Einheit — die Welt spricht Meter (BIPM 2019) und stellt das Werk damit
gruppe.userData.einheit = 1;
gruppe.userData.werk = { kind: 'entwurf', preset: KERN.entwurf, seed: (wirt.p && wirt.p.saat) || 0 };
// DIE SICHT DER ADRESSE: die Kamera der Seite (Ort, Blick, Öffnung), wie der Entwurf sich selbst zeigt — das Ziel ist der Punkt
// ihrer Achse, der dem Mittelpunkt des Werks am nächsten liegt; das Studio rahmt das Werk dort (studioSeiteDesWerks)
const __k0 = __kameras[__kameras.length - 1];
if (__k0) { __k0.updateMatrixWorld(true); const b = new __THREE.Box3().setFromObject(gruppe), c = b.isEmpty() ? new __THREE.Vector3() : b.getCenter(new __THREE.Vector3()), d = __k0.getWorldDirection(new __THREE.Vector3()), z = __k0.position.clone().addScaledVector(d, Math.max(0.01, c.clone().sub(__k0.position).dot(d))); gruppe.userData.sicht = { ort: __k0.position.toArray(), ziel: z.toArray(), fov: __k0.fov }; } // prettier-ignore
return { gruppe, fenster };
}
async function seite(wirt, tausch) {
const __k = wirt.p ? Object.assign({}, wirt.kern, ...['szene', 'standard'].filter((n) => typeof wirt.kern[n] === 'function').map((n) => ({ [n]: () => Object.assign(wirt.kern[n](), wirt.p) }))) : wirt.kern; // prettier-ignore
const { RAD, GESTEIN, PARAMETER, szene, voll, hsh, gss, stufe, rausch2, fbm2, smin, sonnenstand, meeresspiegel, wellenzahl, korngroesse, derive, gelaende, raster, blick, klotz, sechseck, bueschel, STUFEN, stufeVon, bankDicke, bankGitter, saeulenGitter, achse, becken, setze, ruhe, BAU_PX, hyp3, build, lehren, zeichne, hyp2 } = __k;
const __T = Object.assign({}, __THREE, tausch);
// DIE STEUERUNG DER SEITE IST STUMM (platz2 A138, aufzug: THREE.OrbitControls aus examples/js warf im Bauer): eine *Controls ist Eingabe
// der Maus an der Kamera der Seite, nie Werk — die Kamera des Wirts führt; jeder andere fehlende Name wirft weiter beim Namen
const THREE = new Proxy(__T, { get: (o, k) => (k in o || typeof k !== 'string' || !/Controls$/.test(k) ? o[k] : tausch.__steuerung) }); // prettier-ignore
// das Dokument der Seite: ihre Knöpfe und Regler sind stumm (jeder unbekannte Griff ein stummer Knoten), eine Leinwand ist echt —
// die Seite malt Umgebung und Rauch auf getContext('2d')
const __nichts = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : __nichts), apply: () => __nichts, construct: () => __nichts, set: () => true }); // prettier-ignore
const __el = () => new Proxy({ value: '', textContent: '', innerHTML: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, appendChild() {} }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
const document = new Proxy({ body: __el(), hidden: false, getElementById: __el, createElement: (t) => (t === 'canvas' && globalThis.document ? globalThis.document.createElement('canvas') : __el()), querySelector: __el, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, title: '' }, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : __nichts) }); // prettier-ignore
const addEventListener = () => {}, location = { search: wirt.suche || '', hash: '', pathname: '/', href: '', origin: '', host: '', hostname: '', protocol: 'https:', reload() {}, assign() {}, replace() {} }; // prettier-ignore
// das Fenster der Seite liest Getter und Methoden des echten Fensters AN IHM (Object.create(globalThis) rief sie am falschen Träger:
// „Illegal invocation“ bei devicePixelRatio, requestAnimationFrame — platz6 A107) und schreibt in sein eigenes Fach, nie ins Spiel
const window = (() => { const eigen = {}; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true), has: (o, k) => k in eigen || k in o }); })(); // prettier-ignore
// WELT-ANFANG
// =====================================================================================================
//  DIE FELSWAND IN DER WELT — der Block des Ergänzers (Glied 3, artifacts/meister-1512/ergaenzer.md, 16.12.). Der Block des Entwerfers
//  oben bleibt byte-gleich. Die Wand ist GELÄNDE: sie steht, wo der Hang der Welt Fels trägt (gelaende-core `wildnisY`: mess.hang ≥
//  tan 20°, voll ab tan 30°, `WAND_KOERPER`) und trägt das Gestein ihres Orts (gelaende-core `felsGeologie` ← `ortGestein` aus der
//  Kruste von planet-core `planetPunkt`). Die Bindung LIEST Ort, Klima, Zeit und Uhr aus den Büchern der Welt; was die Welt nicht gibt
//  (die Höhe der zusammenhängenden Steilstufe), steht als `fund` und wird bis dahin rein aus Saat und Gestein abgeleitet.
//  Drei Gesetze des Kerns überschreibt der Block (UEBERSCHRIEBEN): den Jahresgang der Luft (derive, ohne Meeresdämpfung: −4,6 °C
//  im Januar am Brandungsfuß von Cornwall statt +7,4 °C — die rosa Wand von 10-winter war Schnee unter roter Abendsonne), das
//  Nähe-Gesetz der fernen Fläche (build: der 120-m-Deckel band sie an die Welt) und das Band der Banklänge bei kleinem μ (lehren).
//  Neu ist `feld`: die Höhe des Bodens aus DEMSELBEN Gelände-Gesetz, das build abtastet (gelaende → spalte → fels/decke).
// =====================================================================================================
const KERN = { PARAMETER, GESTEIN, szene, voll, derive, gelaende, build, lehren, zeichne, STUFEN, stufeVon, BAU_PX };
const WELT = (() => {
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const BUDGET = 1.4e6; // Dreiecke der Wand in der Welt-Stufe (nurWerk): die Welt trägt davon einen Bruchteil ihres Bilds
  // ---------- derive: der Jahresgang mit Meeresdämpfung ----------
  // Der Kern setzt die halbe Jahresspanne 4 + 0,2·|φ| K — die Spanne des Kontinents an jeder Küste (Cornwall: 14,2 K, also −4,6 °C im
  // Januar am Brandungsfuß, Schnee 0,87). Conrad 1946: Kontinentalität K = 1,7·A/sin φ − 14 (A = Jahresspanne); umgestellt
  // A = (K + 14)·sin φ / 1,7, K ≈ 0–10 an der Westküste, 30–40 in Mitteleuropa, bis 100 in Ostsibirien. Trägt die Welt Sommer und
  // Winter des Orts (planet-core `planetOrt` klima.sommer/winter), gelten sie; ohne die Welt die Küste K 5, das Inland K 35.
  // Prüfstein: Culdrose (Met Office, Normalwerte 1991–2020) Januar ≈ 7,4 °C, Juli ≈ 16,4 °C → halbe Spanne 4,5 K.
  const CONRAD = { kueste: 5, inland: 35 };
  function jahresGang(p, d) {
    if (Number.isFinite(p.tSommer) && Number.isFinite(p.tWinter)) {
      // die Welt gibt die Luft des Orts heute; die Epoche kühlt und senkt das Meer (Fuß höher über dem Spiegel) wie im Kern
      const mitte = 0.5 * (p.tSommer + p.tWinter) - d.kalt - (6.5 * (d.hoeheEff - p.hoeheUeberMeer)) / 1000;
      return { mitte, halb: Math.max(0, 0.5 * (p.tSommer - p.tWinter)), K: NaN };
    }
    const K = d.meer ? CONRAD.kueste : CONRAD.inland;
    return { mitte: d.tJahr, halb: ((K + 14) * Math.abs(Math.sin(p.breite * RAD))) / 3.4, K };
  }
  function derive(p) {
    p = voll(p);
    const d = KERN.derive(p);
    if (d.mars) return d;
    const j = jahresGang(p, d), sud = p.breite < 0 ? -1 : 1;
    // die Zeilen 159–166 und 177 des Kerns, mit der Spanne des Orts statt 4 + 0,2·|φ|
    d.tJahr = j.mitte; d.jahrHalb = j.halb; d.kontinent = j.K;
    d.tJetzt = d.tJahr + sud * j.halb * Math.cos((2 * Math.PI * (p.tagImJahr - 200)) / 365); d.tSommer = d.tJahr + j.halb;
    d.schnee = Math.min(1, stufe(3.5, -2.5, d.tJetzt) * (0.35 + 0.65 * p.feuchte) + 0.8 * stufe(-5, -11, d.tJahr));
    d.frost = Math.exp(-Math.pow((d.tJahr + 3) / 6, 2));
    d.gras = stufe(2, 8, d.tSommer) * Math.sqrt(p.feuchte) * (1 - 0.6 * d.schnee);
    d.gruen = d.gras * (0.55 + 0.45 * Math.cos((2 * Math.PI * (p.tagImJahr - 170)) / 365) * sud);
    d.flechte = p.feuchte * stufe(-14, 2, d.tJahr) * (1 - Math.exp(-p.alter / 250));
    const raeumt = d.meer ? 0.12 : 1;
    d.schuttHoehe = Math.min(0.7, (0.05 + 0.42 * p.abtrag + 0.22 * d.frost + 0.1 * Math.min(1, p.alter / 8000)) * raeumt) * d.hoehe;
    return d;
  }
  // ---------- feld: der Boden der Welt aus DEMSELBEN Gesetz, das build abtastet ----------
  // Rahmen des Werks (Meter): x längs der Wand, z quer (die Schauseite blickt nach −z), y über dem mittleren Meer (Fuß d.yFuss).
  // Das Gelände des Kerns ist ein Höhenfeld (gelaende: spalte(x).fels(z) ist eindeutig, y1…y3 über smin): KEIN Überhang im Maß
  // des Felds — was vorsteht (die harte Bank, ≤ vorHart 0,6 m, Ausbrüche), ist Körper (build), nie Boden. Darum keine Dichte.
  // out[0] Höhe der Oberfläche (Decke über Fels) · out[1] Fels nackt 0/1 · out[2] Schutt 0/1 · out[3] Boden 0…1 · out[4] Kies 0/1
  // out[5] Höhe des Felsens unter der Decke · out[6] Hang (tan) aus dem Fels · out[7] 0
  // GEDÄCHTNIS: das Gelände eines Satzes; sein Schlüssel trägt jede Ursache des Kerns und die Luft der Welt (wegwerfbar, nie falsch)
  let _gK = null, _gG = null;
  function gelaendeVon(p) {
    p = voll(p);
    let k = "";
    for (const q of PARAMETER) k += p[q.name] + ",";
    k += p.tSommer + "," + p.tWinter;
    if (k !== _gK) { const d = derive(p); _gG = { d, G: gelaende(p, d) }; _gK = k; }
    return _gG;
  }
  function feld(p, x, z, out) {
    out = out || new Float32Array(8);
    const { G } = gelaendeVon(p), sp = G.spalte(x), hb = sp.fels(z), hs = sp.decke(z, hb);
    const kies = G.kies, boden = G.boden, schutt = G.schutt;
    const e = 0.25, gx = (G.fels(x + e, z) - G.fels(x - e, z)) / (2 * e), gz = (sp.fels(z + e) - sp.fels(z - e)) / (2 * e);
    out[0] = hs; out[1] = hs - hb < 0.02 ? 1 : 0; out[2] = schutt; out[3] = boden; out[4] = kies; out[5] = hb; out[6] = Math.hypot(gx, gz); out[7] = 0;
    return out;
  }
  // ---------- die Stufen der Netze ohne Deckel ----------
  // Der Kern nennt sein Gesetz selbst (Z. 335): „Dreieckskante ≈ 4–9 px“ — seine Schwellen 8 · 20 · 56 · 170 geben aber 6–19 px in
  // Stufe 3 und 9–19 px (ohne Grenze nach oben) in Stufe 4: Granit- und Tafel-Blöcke trugen im Mittel 15–27 px am vollen Schirm
  // (lehren 2–14). Hier wählt jeder Block die kleinste Teilung n mit Kante = Größe/n ≤ 8 px am Bau-Schirm (die erste Schwelle des Kerns), ohne Deckel bis 72.
  const STUFEN = [1, 2, 4, 9, 18, 36, 72];
  function stufeVonW(px) { for (let s = 0; s < STUFEN.length - 1; s++) if (px <= 8 * STUFEN[s]) return s; return STUFEN.length - 1; }
  // getragen aus dem Kern-Block (lege.cjs · getragen.cjs): gelaende · blick · build · lehren — gesetzt ist je Gesetz EINE Zeile:
  //   build: build(p, naehe, nurWerk, pxS): die Welt-Stufe (nurWerk) zeichnet weder Meer noch Gras (die Welt trägt sie, ZEICHNET), pxS ist der Schirm-Anteil der Stufe im Budget
  //   build: der Schirm-Anteil pxS wählt nur die STUFE der Netze (Unterteilung der Blöcke) und die Fläche jenseits der Körper-Reichweite Rk — Reichweite, Zellen und Krone bleiben am vollen Schirm (Luebke & Erikson 1997: die Silhouette bleibt, das Innere wird gröber)
  //   build: Nähe-Gesetz ohne 120-m-Deckel: der Schritt folgt dem Abstand (Lindstrom et al. 1996; Karis 2021) — der Deckel band die ferne Fläche an die Welt (6× ferner → 1,4–2,4× Dreiecke)
  //   build: dasselbe für die z-Achse, mit dem wahren Abstand: die Zeile unter dem Auge liegt um die Augenhöhe über dem Fuß entfernt, nicht um |z − z_Auge| (der Kern tastete unter einem hohen Auge im Raster von 1,2 m)
  //   build: die Fläche bleibt in jeder Stufe am Raster von 9 px (sie trägt den Umriss gegen den Himmel in jeder Spalte) — die ferne Fläche bekommt ihre Stufe aus derselben Pixelregel; was der Schirm nicht zeigt (der Rahmen des Blicks + 15 %: Spalten, deren Fuß, Mitte und Kamm daneben liegen, Zeilen, deren Boden darunter, dahinter oder steil unter dem Auge liegt), tastet 16× gröber: dort sind 0 Pixel (die Körper fallen dort schon, imBlick)
  //   build: Gras zeichnet die Welt (nurWerk)
  //   build: das Meer zeichnet die Welt (nurWerk)
  //   lehren: Banklänge: Biegegleitung (±0,08) nur bei hohem Kompetenz-Kontrast μ ≥ 200; darunter verkürzt die Lage vor dem Knicken (Sherwin & Chapple 1968; Hudleston 1973: 10–30 % Lagen-paralleles Verkürzen bei μ 20–100) → 0,70–1,08
  //   lehren: Dreiecke folgen den Pixeln: gezählt je BEDECKTEM Pixel des Schirms (Spalten unter dem Umriss) — der Kern setzte „6× ferner ≥ 15× Fläche im Bild“ voraus; das gilt nicht, wenn die Wand den Schirm in beiden Blicken füllt oder der Blick fern enger wird (fov 50° → 30°) (Kosten ∝ Pixel, Karis 2021)
  //   build: die Stufe eines Blocks folgt seiner GRÖSSTEN Kante am Schirm — auch der Tiefe w (der Kern nahm min(w, 4t): bei Granit trug die Tiefe 1,5× die Kante, die die Stufe wählte)
  //   lehren: die Kante am Schirm zählt nur Blöcke, die der Schirm zeigt: die verdeckte Lage (lage > 0, Kern: ao = 0,45, Stufe ≤ 1) liegt hinter der vorderen
  //   build: der Ring des Meers folgt dem Winkel am Auge: dθ/dr = h/(h² + r²) — der Kern nahm r²/h (nur für r ≫ h richtig) und legte unter einem hohen Auge Hunderte Ringe von 7 cm (Bildgeometrie; 6× ferner: 84 000 → 505 000 Dreiecke Meer); Ringe steiler unter dem Auge als der untere Rand des Blicks + 12° (wie der Kegel der Körper) tasten 4× gröber
  //   lehren: Bankdicke: die Stichprobe ist ein Profil von 2 000 Bänken aus bankDicke (der Kern las 64 Bänke eines Gitters von ±20 m — die langsame Paket-Schwankung rausch1(i/17) fiel dort in 4–8 unabhängige Werte, σ 0,44–0,55 bei Soll 0,55–0,7)
  //   lehren: σ der Bankdicke: über tMax (die Falte begrenzt die Bank, Kern Z. 142) ist die Verteilung gestutzt — dann misst die untere Hälfte (q50 − q16), die das Stutzen nicht berührt (Cohen 1959)
  //   build: der Kiesel wählt seine Stufe nach seiner Länge a am Schirm wie jeder Block — der Kern nahm 0,55·a und deckelte bei Stufe 3 (Kiesel trugen 21–23 px Kante)
  //   gelaende: der ERSCHLIESSUNGSSTAND der Stufe: jede Rinne frisst eine Nische in den Grundriss (Tiefe ∝ Wandhöhe × (0,15 + 0,6·Abtrag) × (0,5 + n), n = Rinnen, höchstens 1,4 × ihre Breite; dazu die Pfeiler im Abstand der Hauptklüfte 6,1·Bank/Kluftindex (Gross 1993; Bonnet u. a. 2001) 0,28·Nischenabstand), dazwischen stehen Pfeiler — die Wand lief als gerade Rampe (Grundriss ±4,5·√m m) durch das Bild (Schumm & Chorley 1966; Laity & Malin 1985: Nischen der Colorado-Stufen; Howard & Selby 2009)
  //   gelaende: die Nische schiebt die Kante zurück (Grundriss)
  //   gelaende: und senkt den Kamm über der Nische: der Kamm steht auf den Pfeilern, nicht als gleich hohe Linie (Kerbe 0,1 + 0,3·Abtrag der Wandhöhe)
  //   gelaende: G trägt nische (die Lehre der Welt misst Grundriss und Kamm)
  //   build: die Welt-Stufe zieht die Reichweite der Körper auf Rk·pxS zusammen — ausser wo ein Körper den Umriss bilden kann: sein Höhenwinkel vom Auge liegt nicht unter dem des Knicks hW = (0,66 + 0,32·Grat)·Kammhöhe bzw. des Kamms derselben Spalte (− 4 Bänke) — so bleiben Krone UND jeder vorspringende Pfeiler und bleiben bis Rk (Luebke & Erikson 1997). Rk: die Platte bleibt bis 1,5 px Bankdicke (der Kern — sonst fällt die FUGE aus dem Bild, Granit Nähe 330: Fugen-Anteil 0,51 → 0,003); nur die SÄULE (Netz der Stufe 0: 36 Dreiecke) nach Pixeln je Dreieck: ein Körper bleibt Körper, solange seine Stirn (Bank t × Kluftabstand t/Kluftindex) mindestens so viele Pixel deckt wie sein Netz der Stufe 0 Dreiecke hat (36): Abstand ≤ pxB·t/(6·√Kluftindex) — ein Dreieck je Pixel höchstens (Karis 2021, Nanite); der Kern nahm 1,5 px Banddicke und legte 36 Dreiecke auf 9 px (Gneis, Nähe 120: 2,07 Mio Säulen-Dreiecke)
  //   build: das Gras dünnt nach Pixeln je Halm, nicht nach Metern: ein Halm von 0,3 m bleibt ganz, solange er 38,6 px hoch ist (der Kern: 9 m bei pxB 1158, fov 50°), dahinter mit (Pixel/38,6)² — die Halme je Pixel bleiben gleich, weil die Fläche im Bild mit 1/Abstand² sinkt (Lochkamera; Karis 2021); der Kern dünnte mit (9 m/Abstand)^1,6 und legte fern mehr Halme je Pixel als nah (Schiefer Nähe 8 → 48: 37 k → 207 k)
  //   build: der Blick-Kegel gilt auch im Nahbereich: der Kern nahm jeden Körper unter 3 m ohne Kegel (Turbidit Nähe 8, Blick 63° hinauf: 3,8 Mio Dreiecke an Steinen unter dem Bildrand, 0 Pixel); jetzt weitet sich der Kegel um den Winkel des grössten Körpers, atan(2·tMax/Abstand) — was ausserhalb liegt, hat 0 Pixel und 0 Dreiecke (Karis 2021)
  //   blick: das Ziel des Blicks liegt AUF der Wand: in der Höhe (0,3 − 0,06·fern)·Kamm dort, wo die Stufe mit ihrer Neigung diese Höhe erreicht, z = Küste + Höhe/tan(Neigung); der Kern setzte z = Küste + 0,1·Wandhöhe, das trifft nur eine steile Wand (74°: 2,3 statt 2,7 m) — an einer 37°-Stufe schwebte das Ziel 14 m über dem Hang und der Blick ging 63° in den Himmel (Turbidit Nähe 8: 7 % des Schirms Fels)
  //   lehren: Anwitterung hart vor weich gilt nicht im Granit: er ist massig, seine Schalen sind Entlastungsklüfte parallel zur Oberfläche im SELBEN Gestein, keine Wechsellagerung — es gibt keinen Festigkeitsunterschied, der eine Lage vorstehen liesse (Twidale 1982, Granite Landforms; Sunamura 1992 setzt den UCS-Kontrast voraus); gemessen −0,123 m an anazh 32/48
  //   gelaende: die Schräge q der Küste (Abstand normal zur Wand) misst den Grundriss OHNE die Pfeiler-Stufen: an der ebenen Kluftfläche eines Prismas ist dk/dx ≈ Tiefe/Fase (Granit ≈ 7), q = √(1 + 49) stauchte den Abstand vor der Wand siebenfach — das Vorland stieg in jeder Kluft-Spalte als Hügel an (03: 21 m vor dem Auge), Schutt und Decke reichten 7× zu weit (06: der orange Keil); der Pfeiler steht mit senkrechten Seiten im Grundriss, der Abstand zur Wand gilt zur grossen Küste
  //   build: der Höhenwinkel der Krone je Spalte
  //   build: ausserhalb von Rk·pxS tastet nur, was den Umriss bilden kann
  //   build: die Fläche legt die Fuge nur, wo Körper stehen (dieselbe Reichweite)
function gelaende(p, d) {
  const S = p.saat | 0, tanW = Math.tan(d.neigung * RAD), tanP = Math.tan(d.plattform * RAD), tanB = Math.tan(40 * RAD), tanS = Math.tan(d.schuttWinkel * RAD), tanK = Math.tan(9 * RAD);
  const yT = d.yFuss, Hn = d.hoehe, gr = p.grat, ma = Hn / 27; // ma: Maßstab der Wand gegen die Szene 0
  const rAb = (46 + 30 * hsh(1, 2, S, 81)) * Math.sqrt(ma) / (0.35 + p.rinnen);
  function rinne(x) { // Summe der nahen Rinnen: Tiefe 0…1
    const k0 = Math.floor(x / rAb); let v = 0;
    for (let k = k0 - 1; k <= k0 + 2; k++) { if (hsh(k, 5, S, 82) > 0.25 + 0.75 * p.rinnen) continue; const xg = (k + 0.2 + 0.6 * hsh(k, 6, S, 82)) * rAb, br = (2.6 + 2.4 * hsh(k, 7, S, 82)) * Math.sqrt(ma), q = (x - xg) / br; v += (0.5 + 0.5 * hsh(k, 8, S, 82)) * Math.exp(-q * q); }
    return Math.min(1.2, v);
  }
  const nS = p.rinnen, nP = 0.3 * (1 - Math.min(1, p.kluftIndex / 2)), sH = 6.1 * p.bankMedian / p.kluftIndex, wP = 0.28 * sH, tP = Math.min(Hn * (0.15 + 0.6 * p.abtrag) * (0.5 + nP), 1.4 * wP), hwP = d.witter, rN = rAb * (0.35 + p.rinnen) / (0.35 + nS), wN = 0.28 * rN, tN = Math.min(Hn * (0.15 + 0.6 * p.abtrag) * (0.5 + nS), 1.4 * wN);
  function nische(x) { // die Nischen im Grundriss, 0…1,2: wo Rinnen die Stufe zerschneiden, unter ihnen (dieselbe Lage wie rinne(x)), tief bis 1,4 Breiten (Amphitheater-Köpfe: Länge ≥ Breite, Laity & Malin 1985); im massigen Fels (Granit, Tafel, Basalt) entlang der Hauptklüfte — Pfeiler und Verschneidungen, Dichte 0,3·(1 − Kluftindex/2): weite Klüfte je Bank stellen Pfeiler (Selby 1980, Kluftabstand in der Gebirgsfestigkeit; Laity & Malin 1985)
    const k0 = Math.floor(x / rN); let v = 0;
    for (let k = k0 - 1; k <= k0 + 2; k++) { if (hsh(k, 5, S, 82) > 0.25 + 0.75 * nS) continue; const xg = (k + 0.2 + 0.6 * hsh(k, 6, S, 82)) * rN, q = (x - xg) / wN; v += (0.5 + 0.5 * hsh(k, 8, S, 82)) * Math.exp(-q * q); }
    return Math.min(1.2, v);
  }
  function pfeiler(x) { // die Pfeiler als PRISMEN, 0…1 der Tiefe tP: Hauptklüfte sind EBENE Flächen (Kluft-Hierarchie, Abstand sH = 6,1·Bank/Kluftindex, Gross 1993; Bonnet u. a. 2001); zwischen zwei Klüften steht ein Pfeiler mit EBENER Front, jeder in seiner eigenen Tiefe (das Herauslösen geht Block für Block, Selby 1980), an der Kluft ein SPALT von der Weite der Anwitterung (2·witter, die Kluft öffnet sich durch Verwitterung, Twidale 1982); die Kanten runden sich nur um d.rund·sH (Kantenrundung aus Abtrag und Alter, Twidale 1982; dasselbe d.rund rundet den Klotz)
    const xg = (k) => (k + 0.2 + 0.6 * hsh(k, 10, S, 82)) * sH, da = (k) => hsh(k, 9, S, 82) <= 0.25 + 0.75 * nP, k0 = Math.floor(x / sH); let j = k0 - 1; for (let k = k0 - 1; k <= k0 + 1; k++) if (xg(k) <= x) j = k;
    const tief = (k) => (da(k) ? 0.15 + 0.85 * hsh(k, 11, S, 82) : 0), a = xg(j), b = xg(j + 1), hw = d.witter, rho = Math.max(1e-3, d.rund * sH), dl = x - a, dr = b - x;
    let v = tief(j); if (dl < rho / 2) v = tief(j - 1) + (v - tief(j - 1)) * (0.5 + dl / rho); else if (dr < rho / 2) v = v + (tief(j + 1) - v) * (0.5 - dr / rho); // die Stufe von Pfeiler zu Pfeiler: eine ebene Kluftfläche, gefast um rho
    for (const [m, e] of [[j, dl], [j + 1, dr]]) if (da(m)) v = Math.max(v, Math.min(1, Math.max(0, (hw + rho - e) / rho))); // der Spalt: ebene Wände, Mund gefast
    return v;
  }
  function kueste(x) { let z = 4.5 * Math.sqrt(ma) * (fbm2(x / (31 * Math.sqrt(ma)) + 3.3, 1.7, S + 11, 3) - 0.5); if (d.meer) z += 150 * stufe(d.xKap - 4, d.xKap + 90, x) - 420 * stufe(260, 700, x); return z + tN * nische(x) + tP * pfeiler(x); }
  function kamm(x) {
    let h = Hn * (0.84 + 0.32 * fbm2(x / (63 * ma) + 9.1, 4.2, S + 12, 2));
    if (d.meer) h = h * (1 - 0.72 * stufe(d.xKap - 24, d.xKap + 14, x)) + Hn * 1.3 * stufe(230, 420, x);
    h += gr * Hn * (0.16 * (fbm2(x / (7 * ma) + 2.2, 8.8, S + 13, 3) - 0.5) + 0.1 * (fbm2(x / (2.2 * ma), 1.1, S + 13, 2) - 0.5)) - 0.22 * Hn * gr * rinne(x) - Hn * (0.1 + 0.3 * p.abtrag) * nische(x) - Math.min(Hn * (0.1 + 0.3 * p.abtrag), tP) * pfeiler(x);
    return h;
  }
  const G = { kies: 0, boden: 0, schutt: 0, yT, kueste, kamm, rinne, nische, pfeiler, rN, nS, sH, nP, hwP };
  G.spalte = function (x) {
    const k = kueste(x), q = Math.sqrt(1 + Math.pow((kueste(x + 0.6) - tP * pfeiler(x + 0.6) - kueste(x - 0.6) + tP * pfeiler(x - 0.6)) / 1.2, 2)), Hc = kamm(x), ri = rinne(x);
    const hW = (0.66 + 0.32 * gr) * Hc, zW = hW / tanW, zTop = zW + (Hc - hW) / tanB;
    const strand = d.meer ? (1 - stufe(2, 16, x)) : 0, hS = d.schuttHoehe * (0.5 + 1.1 * ri);
    const o = { k, q, Hc, zTop };
    o.fels = function (z) {
      const ze = (z - k) / q;
      if (ze <= 0) {
        const riff = stufe(0, -4, ze); let y = yT + ze * tanP;
        if (d.meer) y += riff * (0.5 * (fbm2(x / 4.6, z / 7.5, S + 14, 3) - 0.5) - 0.55 * Math.pow(1 - Math.abs(2 * rausch2(x / 6.3, z / 41, S + 15) - 1), 5));
        else y += riff * 1.2 * ma * (fbm2(x / (9 * ma), z / (9 * ma), S + 14, 3) - 0.5);
        return y;
      }
      const zw = Math.max(0, ze + (1.5 * Math.sqrt(ma) * (fbm2(x / (8.5 * ma) + 1.3, ze / (5 * ma), S + 16, 3) - 0.5) + 0.35 * (fbm2(x / 2.3, ze / 1.7, S + 17, 2) - 0.5)) * stufe(0, 2.5, ze) - (2.2 + 2.2 * ma) * ri * stufe(0, 1.5, ze));
      const y1 = zw * tanW, y2 = hW + (zw - zW) * tanB, y3 = Hc + (zw - zTop) * (gr > 0.5 ? -1.1 * gr : 0.07 * (1 - 2 * gr));
      return yT + smin(smin(y1, y2, 1.2 * Math.sqrt(ma)), y3, 2 * Math.sqrt(ma));
    };
    o.decke = function (z, hb) { // setzt G.kies/G.boden/G.schutt, liefert die Oberfläche
      const ze = (z - k) / q; let hs = hb; G.kies = 0; G.boden = 0; G.schutt = 0;
      if (d.meer) {
        // jedes Rauschen trägt höchstens die Hälfte seiner Weite (fbm2 in [0, 1)): wo schon der Sockel plus diese Hälfte nicht über die Decke reicht, rechnet es nicht
        if (strand > 0.02) { const yk0 = yT + 0.95 * strand + (ze < 0 ? ze * tanK : ze * 0.05); if (yk0 + 0.0701 > hs) { const yk = yk0 + 0.14 * (fbm2(x / 3.1, z / 3.1, S + 18, 2) - 0.5); if (yk > hs) { hs = yk; G.kies = 1; } } }
        if (ze < -1.5) { const yp = yT + ze * tanP - 0.2 + 0.1 * (rausch2(x / 2.2, z / 2.2, S + 19) - 0.5); if (yp > hs + 0.04) { hs = Math.min(yp, hs + 0.6); G.kies = 1; } }
      } else {
        const yF0 = yT - 1.2 * Math.sqrt(ma) + ze * 0.11;
        if (ze < zW && yF0 + 0.4001 * Math.sqrt(ma) > hs) { const yF = yF0 + 0.8 * Math.sqrt(ma) * (fbm2(x / (14 * ma), z / (14 * ma), S + 18, 3) - 0.5); if (yF > hs) { hs = yF; G.boden = 1; } }
      }
      const ys0 = yT + hS + (ze - hS / tanW) * tanS;
      if (ze < zW && ys0 + 0.1501 * Math.sqrt(ma) > hs) { const ys = ys0 + 0.3 * Math.sqrt(ma) * (fbm2(x / (2.5 * ma), z / (2.5 * ma), S + 20, 2) - 0.5); if (ys > hs) { hs = ys; G.schutt = 1; G.kies = 0; G.boden = 0; } }
      if (ze > 0) { // Boden auf Schulter und Hochfläche
        const yr = hb - yT, top = stufe(0.6 * Hc, 0.8 * Hc, yr) * (1 - 0.85 * gr);
        if (top > 0.01) {
        const fleck = stufe(0.42, 0.6, fbm2(x / (5 * ma), z / (5 * ma), S + 21, 3) + 0.5 * stufe(0.8 * Hc, 0.98 * Hc, yr));
        const c = top * fleck; if (c > 0.01) { hs = Math.max(hs, hb + 0.45 * c); G.boden = c; }
        }
      }
      return hs;
    };
    return o;
  };
  G.fels = (x, z) => G.spalte(x).fels(z);
  G.oben = (x, z) => { const s = G.spalte(x); return s.decke(z, s.fels(z)); };
  return G;
}
function blick(p, d, G, naehe) {
  const xe = -10 * Math.sqrt(d.hoehe / 27) * Math.min(1, naehe / 20), ke = G.kueste(xe);
  if (naehe < 6) { // das Detail, vor dem man kniet: ein Scharnier in Augenhöhe
    const y = d.O[1] + 0.15, sp = G.spalte(0); let z = G.kueste(0) - 3; for (let i = 0; i < 400 && sp.fels(z) < y; i++) z += 0.02;
    const ziel = [0, y, z], auge = [-0.34 * naehe, y + 0.16 * naehe + 0.2, z - 0.93 * naehe];
    return fertig(auge, ziel, 38, 2.8);
  }
  const fern = stufe(1.6, 6, naehe / d.hoehe), ze = ke - naehe, boden = Math.max(G.oben(xe, ze), d.seeHoehe);
  const auge = [xe, boden + 1.65 + fern * naehe * 0.05, ze], gier = (26 - 10 * fern) * RAD;
  const xz = xe + naehe * Math.tan(gier), ziel = [xz, d.yFuss + (0.3 - 0.06 * fern) * G.kamm(xz), G.kueste(xz) + (0.3 - 0.06 * fern) * G.kamm(xz) / Math.tan(d.neigung * RAD)];
  return fertig(auge, ziel, 50 - 20 * fern, 8);
  function fertig(auge, ziel, fov, blende) {
    const r = [ziel[0] - auge[0], ziel[1] - auge[1], ziel[2] - auge[2]], l = Math.hypot(r[0], r[1], r[2]);
    return { auge, ziel, fov, blende, weite: l, richtung: [r[0] / l, r[1] / l, r[2] / l], pxBrenn: 1080 / (2 * Math.tan(fov * RAD / 2)) };
  }
}
function build(p, naehe, nurWerk, pxS) {
  p = voll(p); if (naehe === undefined) naehe = p.naehe;
  const d = derive(p), S = p.saat | 0, G = gelaende(p, d), K = blick(p, d, G, naehe), E = K.auge, R = K.richtung, pxB = K.pxBrenn * BAU_PX, pxS_ = pxS || 1, stufeVon = (q) => stufeVonW(q * pxS_);
  const cosKegel = Math.cos(Math.min(80, Math.atan(Math.tan(K.fov * RAD / 2) * 2.04) / RAD + 12) * RAD);
  const imBlick = (x, y, z, rad) => { const vx = x - E[0], vy = y - E[1], vz = z - E[2], l = hyp3(vx, vy, vz); return l < 3 + rad || (vx * R[0] + vy * R[1] + vz * R[2]) / l > cosKegel; };
  // waagrecht schon aus dem Kegel (für jede Höhe: cos ≤ √(a² + R_y²), a = waagrechter Teil, für a ≤ 0 nur |R_y|) — dann ist imBlick falsch, ohne dass eine Höhe gerechnet wird
  const kegelAus = (x, z, rad) => { const vx = x - E[0], vz = z - E[2], h = Math.sqrt(vx * vx + vz * vz); if (h < 3 + rad) return false; const a = Math.max(0, (vx * R[0] + vz * R[2]) / h); return a * a + R[1] * R[1] < cosKegel * cosKegel; };
  const Rk = Math.min(d.gitter ? pxB * p.bankMedian / (6 * Math.sqrt(p.kluftIndex)) : pxB * p.bankMedian / 1.5, 2600), RkW = Rk * pxS_, kronW = (x, sp) => { const hW = (0.66 + 0.32 * p.grat) * sp.Hc, a = Math.atan2(d.yFuss + hW - E[1], hyp2(x - E[0], sp.k + hW / Math.tan(d.neigung * RAD) * sp.q - E[2])), b = Math.atan2(d.yFuss + sp.Hc - E[1], hyp2(x - E[0], sp.k + sp.zTop * sp.q - E[2])); return Math.min(a, b); }, tTyp = p.bankMedian, kern = { p, d, blick: K, schichten: {}, formen: {}, zahl: {} };
  const formen = ['kantA', 'kantB', 'rund', 'kiesel', 'saeule'], pools = {}; for (const f of formen) pools[f] = STUFEN.map(() => becken());
  const xe = E[0], ze = E[2] - G.kueste(xe), fernX = Math.max(260, 14 * naehe), seeY = d.seeHoehe;
  // Achsen der Abtastung: Schritt in px
  const xAchse = (q, lo, hi, sMin) => achse(xe, lo, hi, (x) => { const r = hyp2(x - xe, naehe); return Math.max(sMin, (typeof q === 'function' ? q(r, x) : q) * r / pxB); });
  const spN = G.spalte(xe), neig = (z) => { const h = 0.05 * Math.max(1, d.hoehe / 27); return Math.cos(Math.atan(Math.abs(spN.fels(spN.k + (z + h) * spN.q) - spN.fels(spN.k + (z - h) * spN.q)) / (2 * h))); };
  const zAchse = (q, lo, hi, sMin) => achse(Math.min(hi, Math.max(lo, ze)), lo, hi, (z) => { const r = Math.max(1.2, hyp2(z - ze, E[1] - d.yFuss)); return Math.max(sMin, (typeof q === 'function' ? q(r, undefined, z) : q) * r / pxB) * Math.max(0.12, neig(z)); });
  const zOben = spN.zTop + (p.grat > 0.5 ? d.hoehe * 0.6 : 30 + d.hoehe * 0.4);
  // ===== Schicht 1–3: Gerüst (Gitter + Falte), Bänke, Scharniere =====
  const wandNah = naehe < Rk;
  let kMax = -1e9; for (let x = xe - Math.min(Rk, fernX); x <= xe + Math.min(Rk, fernX); x += 2) kMax = Math.max(kMax, G.kueste(x)); // die Küste biegt zurück: der Rahmen folgt ihr
  const box = { x0: xe - Math.min(Rk, fernX), x1: xe + Math.min(Rk, fernX), y0: d.yFuss - 12 - 0.2 * d.hoehe, y1: d.yFuss + d.hoehe * 1.6 + 8, z0: E[2] - 8, z1: kMax + zOben + 10 };
  const GT = d.gitter === 1 ? saeulenGitter(p, d, box) : bankGitter(p, d, box);
  kern.gitter = GT;
  const scharn = { pos: [], nor: [], lok: [], sa: [], sb: [], idx: [] };
  let nTast = 0, nZellen = 0, nLimb = 0, nHinge = 0, sumVor = [0, 0], nVor = [0, 0];
  if (wandNah) {
    const xr0 = Math.max(box.x0, xe - Rk), xr1 = Math.min(box.x1, xe + Rk), zr0 = box.z0, zr1 = Math.min(box.z1, E[2] + Rk + 20);
    const st = Math.max(0.05, Math.min(tTyp * 0.4, 0.6), Math.sqrt((xr1 - xr0) * (zr1 - zr0) / (1.6e6 * BAU_PX * BAU_PX)));
    const RA = raster(xr0 - 2 * st, xr1 + 2 * st, zr0 - 2 * st, zr1 + 2 * st, st, G, true);
    kern.raster = RA;
    const sMinS = Math.max(0.012, tTyp * 0.12), xs = xAchse(3.4, xr0, xr1, sMinS), zs = zAchse(3.4, Math.max(-naehe - 6, zr0 - G.kueste(xe)), zOben, sMinS);
    const karte = new Map(), verw = new Set(); const RB = 18; let rec = new Float64Array(RB * 4096), nRec = 0;
    const tauAus = Math.max(0.2, 0.9 * d.vorHart + d.paketVor + 0.45 * tTyp), tauEin = Math.max(0.5, 1.3 * tTyp + d.zurueckWeich + d.paketVor), stMin = Math.max(0.012, 0.08 * tTyp), stMax = Math.max(0.2, 0.3 * tTyp);
    for (let ix = 0; ix < xs.length; ix++) {
      const x = xs[ix], kronT = pxS_ < 1 ? kronW(x, G.spalte(x)) : -9, kx = G.kueste(x), qx = Math.sqrt(1 + Math.pow((G.kueste(x + 0.6) - G.kueste(x - 0.6)) / 1.2, 2));
      const dX = hyp2(x - xe, naehe), gX = ix ? 2 * (ix & -ix) * dX : Infinity, lim = Math.min(Rk, gX) * (1 + 1e-9) + 1e-9;
      // dH ≥ |z − E_z|: nur die Spanne der z-Achse, deren z näher als die Grenze am Auge liegt, kann bestehen — ihr Anfang per Halbierung (z steigt mit iz)
      if (Math.abs(x - E[0]) > lim) continue;
      const zuLo = (E[2] - lim - kx) / qx, zuHi = (E[2] + lim - kx) / qx; let iz0 = 0; for (let h = zs.length; iz0 < h; ) { const m = (iz0 + h) >> 1; if (zs[m] < zuLo) iz0 = m + 1; else h = m; }
      for (let iz = iz0; iz < zs.length && zs[iz] <= zuHi; iz++) {
        // der waagrechte Abstand ist eine untere Schranke des wahren: was schon waagrecht aus Reichweite oder Takt fällt, liest das Raster nie
        const z = kx + zs[iz] * qx, vx = x - E[0], vz = z - E[2], dH = Math.sqrt(vx * vx + vz * vz), gZ = iz ? 2 * (iz & -iz) * Math.max(1.2, Math.abs(zs[iz] - ze)) : Infinity;
        if (dH > Rk || dH >= gX || dH >= gZ) continue;
        // und der Kegel: über jede Höhe ist cos(v, R) ≤ √(a² + R_y²) mit a = (v_x R_x + v_z R_z)/dH, für a ≤ 0 sogar ≤ |R_y| — liegt das unter dem Kegel, fällt die Stelle ohne Raster
        if (dH > 3) { const a = Math.max(0, (vx * R[0] + vz * R[2]) / dH); if (a * a + R[1] * R[1] < cosKegel * cosKegel) continue; }
        const hb = RA.fels(x, z); if (hb !== hb) continue; if (dH > RkW && Math.atan2(hb - E[1], dH) < kronT - 4 * tTyp / dH) continue;
        const vy = hb - E[1], dist = Math.sqrt(vx * vx + vy * vy + vz * vz); if (dist > Rk) continue;
        // die Achsen sind getrennt (x nach dem Abstand am Fuß, z nach dem Abstand in z): wo der wahre Abstand größer ist, tastet
        // nur jede 2^k-te Stelle — so folgt die Suche den 3,4 px des Schirms auch schräg und oben in der Wand (Nähe-Gesetz, Z. 39);
        // Stelle i bleibt, solange 2^⌊log2(dist/d)⌋ ≤ ihr tiefstes Bit (i & −i), d. h. dist < 2·(i & −i)·d — derselbe Satz ohne Logarithmus
        if (dist >= gX || dist >= gZ) continue; nTast++;
        if ((vx * R[0] + vy * R[1] + vz * R[2]) / dist < Math.cos(Math.min(Math.PI / 2, Math.acos(cosKegel) + Math.atan(2 * d.tMax / Math.max(dist, 1e-3))))) continue;
        const dk = RA.oben(x, z) - hb; if (dk > 0.4 + tTyp || seeY - hb > 2.5) continue;
        let nx = -(RA.fels(x + st, z) - RA.fels(x - st, z)) / (2 * st), nz = -(RA.fels(x, z + st) - RA.fels(x, z - st)) / (2 * st), ny = 1; const nl = hyp3(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
        const dq = Math.pow(2, Math.round(Math.log2(Math.max(0.5, dist)) * 2) / 2);
        let tau = -tauAus, gef = 0, letzt = -2, wache = 0;
        while (tau < tauEin && gef < 2 && wache++ < 80) {
          // knapp: der Schlüssel reicht, solange die Zelle schon bekannt ist — ihre Mitte, ihr Zufall und ihre Anwitterung rechnet erst die neue
          const qx_ = x - nx * tau, qy_ = hb - ny * tau, qz_ = z - nz * tau, key = GT.ort(qx_, qy_, qz_, dq, pxB, true);
          if (key >= 0 && key !== letzt) {
            letzt = key; const r = karte.get(key);
            if (r !== undefined) { if (gef < rec[r * RB + 1]) rec[r * RB + 1] = gef; gef++; } else if (!verw.has(key)) {
              GT.ort(qx_, qy_, qz_, dq, pxB);
              const hc = RA.fels(GT.cx, GT.cz), tief = Math.min((hc - GT.cy) * ny, (x - GT.cx) * nx + (hb - GT.cy) * ny + (z - GT.cz) * nz + 0.5 * GT.t); // Tiefe längs der Normalen: keine Zelle schwebt vor der Wand
              if (hc === hc && tief > -GT.delta) {
                if (nRec * RB === rec.length) { const t = new Float64Array(rec.length * 2); t.set(rec); rec = t; }
                const o = nRec * RB; rec[o + 16] = GT.lage; rec[o] = GT.typ; rec[o + 1] = gef; rec[o + 2] = GT.cx; rec[o + 3] = GT.cy; rec[o + 4] = GT.cz; rec[o + 5] = GT.len; rec[o + 6] = GT.t; rec[o + 7] = GT.ww; rec[o + 8] = GT.sig; rec[o + 9] = GT.i; rec[o + 10] = GT.jj; rec[o + 11] = GT.w0; rec[o + 12] = GT.w1; rec[o + 13] = GT.delta; rec[o + 14] = GT.zufall; rec[o + 15] = GT.hart + 2 * (GT.u - Math.floor(GT.u)) * 0.499;
                karte.set(key, nRec++); gef++;
              } else verw.add(key);
            }
          }
          tau += Math.min(stMax, Math.max(stMin, 0.4 * (key >= 0 ? GT.dmin : tTyp)));
        }
      }
    }
    // Zellen → Körper
    const A = d.A3, B = d.B3, W = d.W3, sinP = Math.sin(d.phi), cosP = Math.cos(d.phi), p3 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const eck = (a, b, w) => { GT.welt(a, b, w, p3, 0); return [p3[0], p3[1], p3[2]]; };
    function viereck(q0, q1, q2, q3, n, l0, l1, l2, l3, sa, sb) {
      const b = scharn.pos.length / 3, ux = q1[0] - q0[0], uy = q1[1] - q0[1], uz = q1[2] - q0[2], vx = q3[0] - q0[0], vy = q3[1] - q0[1], vz = q3[2] - q0[2];
      const gx = uy * vz - uz * vy, gy = uz * vx - ux * vz, gz = ux * vy - uy * vx, dreh = gx * n[0] + gy * n[1] + gz * n[2] < 0;
      for (const q of [q0, q1, q2, q3]) { scharn.pos.push(q[0], q[1], q[2]); scharn.nor.push(n[0], n[1], n[2]); scharn.sa.push(sa[0], sa[1], sa[2], sa[3]); scharn.sb.push(sb[0], sb[1], sb[2], sb[3]); }
      scharn.lok.push(l0[0], l0[1], l0[2], l1[0], l1[1], l1[2], l2[0], l2[1], l2[2], l3[0], l3[1], l3[2]);
      if (dreh) scharn.idx.push(b, b + 2, b + 1, b, b + 3, b + 2); else scharn.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    for (let r = 0; r < nRec; r++) {
      const o = r * RB, bandLage = rec[o + 16], typ = rec[o], lage = rec[o + 1], cx = rec[o + 2], cy = rec[o + 3], cz = rec[o + 4], len = rec[o + 5], t = rec[o + 6], ww = rec[o + 7], sgn = rec[o + 8], zf = rec[o + 14], hart = rec[o + 15] >= 1 ? 1 : 0, ton = (rec[o + 15] - hart) * 2;
      if (!imBlick(cx, cy, cz, len + ww)) continue;
      { const hf = RA.fels(cx, cz), ho = RA.oben(cx, cz); if (ho - hf > 0.12 + 0.6 * t && ho - cy > 0.12 + 0.6 * t) continue; } // unter Kies, Schutt, Boden begraben (Decke über der Säule, nicht Wand über der Zelle)
      const dist = hyp3(cx - E[0], cy - E[1], cz - E[2]), px = pxB / dist; if (t * px < 0.6) continue;
      const dl = rec[o + 13], ao = lage > 0 ? 0.45 : Math.min(1, Math.max(0.35, 0.72 + 1.4 * dl / (d.vorHart + d.zurueckWeich + 0.01)));
      nZellen++; sumVor[hart] += dl; nVor[hart]++;
      if (typ === 1) {
        nLimb++; const dax = sgn * cosP, nax = sinP, nbx = -sgn * cosP;
        let Xx = dax * A[0] + sinP * B[0], Xy = dax * A[1] + sinP * B[1], Xz = dax * A[2] + sinP * B[2], Zx = -W[0], Zy = -W[1], Zz = -W[2];
        const Yx = nax * A[0] + nbx * B[0], Yy = nax * A[1] + nbx * B[1], Yz = nax * A[2] + nbx * B[2];
        if (zf < 0.5) { Xx = -Xx; Xy = -Xy; Xz = -Xz; Zx = -Zx; Zy = -Zy; Zz = -Zz; }
        const fuge = Math.min(0.012, 0.03 * Math.min(len, t, ww)), l1 = len - fuge, t1 = t - 0.4 * fuge, w1 = ww - fuge;
        const st = lage > 0 ? Math.min(1, stufeVon(Math.max(l1, 1.5 * t1, w1) * px)) : stufeVon(Math.max(l1, 1.5 * t1, w1) * px);
        setze(pools[zf * 7 % 1 < 0.5 ? 'kantA' : 'kantB'][st], cx, cy, cz, Xx * l1, Xy * l1, Xz * l1, Yx * t1, Yy * t1, Yz * t1, Zx * w1, Zy * w1, Zz * w1, hart ? 0 : 1, ton, zf, ao, t, 0, hsh(r, 3, S, 63), bandLage);
      } else if (typ === 3) {
        nLimb++; const st = lage > 0 ? Math.min(1, stufeVon(Math.max(len, t) * px)) : stufeVon(Math.max(len, t) * px), g = t * 0.985;
        const w = Math.floor(zf * 6) * 60 * RAD * 0, c = Math.cos(w), s = Math.sin(w);
        setze(pools.saeule[st], cx, cy, cz, (B[0] * c + W[0] * s) * g, (B[1] * c + W[1] * s) * g, (B[2] * c + W[2] * s) * g, A[0] * (len - 0.006), A[1] * (len - 0.006), A[2] * (len - 0.006), -(W[0] * c - B[0] * s) * g, -(W[1] * c - B[1] * s) * g, -(W[2] * c - B[2] * s) * g, rec[o + 9] === 2 ? 1 : rec[o + 9] === 1 ? 0.3 : 0, ton, zf, ao, t, 0, hsh(r, 3, S, 63), 0);
      } else { // Scharnier: Bogenkörper
        nHinge++; const i = rec[o + 9], jj = rec[o + 10], w0 = rec[o + 11] + 0.003, w1 = rec[o + 12] - 0.003, Ka = lage > 0 ? 2 : Math.max(2, Math.min(14, Math.round(Math.sqrt(t * px) * 1.3)));
        const hg = GT.scharnier(i, jj, Ka), n = hg.un.length / 2, sa = [hart ? 0 : 1, ton, zf, ao], sb = [t, 0, hsh(r, 3, S, 63), bandLage], nW = [W[0], W[1], W[2]], nWm = [-W[0], -W[1], -W[2]];
        for (let k = 0; k < n - 1; k++) {
          const ua = hg.un[k * 2], ub = hg.un[k * 2 + 1], va = hg.un[k * 2 + 2], vb = hg.un[k * 2 + 3], oa = hg.ob[k * 2], obb = hg.ob[k * 2 + 1], pa = hg.ob[k * 2 + 2], pb = hg.ob[k * 2 + 3];
          const u0 = k / (n - 1) - 0.5, u1 = (k + 1) / (n - 1) - 0.5;
          const U0 = eck(ua, ub, w0), V0 = eck(va, vb, w0), O0 = eck(oa, obb, w0), P0 = eck(pa, pb, w0), U1 = eck(ua, ub, w1), V1 = eck(va, vb, w1), O1 = eck(oa, obb, w1), P1 = eck(pa, pb, w1);
          viereck(U0, V0, P0, O0, nWm, [u0, -0.5, 0.5], [u1, -0.5, 0.5], [u1, 0.5, 0.5], [u0, 0.5, 0.5], sa, sb); // Stirn
          viereck(U1, V1, P1, O1, nW, [u0, -0.5, -0.5], [u1, -0.5, -0.5], [u1, 0.5, -0.5], [u0, 0.5, -0.5], sa, sb);
          // Ober- und Unterseite: Normale senkrecht zum Segment in (a,b)
          let ta = pa - oa, tb = pb - obb, tl = hyp2(ta, tb) || 1; let na = tb / tl, nb = -ta / tl; if (na * (oa - ua) + nb * (obb - ub) < 0) { na = -na; nb = -nb; }
          const nO = [na * A[0] + nb * B[0], na * A[1] + nb * B[1], na * A[2] + nb * B[2]];
          viereck(O0, P0, P1, O1, nO, [u0, 0.5, 0.5], [u1, 0.5, 0.5], [u1, 0.5, -0.5], [u0, 0.5, -0.5], sa, sb);
          ta = va - ua; tb = vb - ub; tl = hyp2(ta, tb) || 1; na = tb / tl; nb = -ta / tl; if (na * (ua - oa) + nb * (ub - obb) < 0) { na = -na; nb = -nb; }
          const nU = [na * A[0] + nb * B[0], na * A[1] + nb * B[1], na * A[2] + nb * B[2]];
          viereck(U0, V0, V1, U1, nU, [u0, -0.5, 0.5], [u1, -0.5, 0.5], [u1, -0.5, -0.5], [u0, -0.5, -0.5], sa, sb);
        }
      }
    }
    kern.zahl.abtastungen = xs.length * zs.length; kern.zahl.getastet = nTast;
  }
  kern.schichten.geruest = { rahmen: { a: d.A3, b: d.B3, w: d.W3, ursprung: d.O }, typ: d.typ };
  kern.schichten.baenke = { zahl: nLimb }; kern.zahl.vorHart = nVor[1] ? sumVor[1] / nVor[1] : 0; kern.zahl.vorWeich = nVor[0] ? sumVor[0] / nVor[0] : 0;
  kern.schichten.scharniere = { positionen: new Float32Array(scharn.pos), normalen: new Float32Array(scharn.nor), lokal: new Float32Array(scharn.lok), stoffA: new Float32Array(scharn.sa), stoffB: new Float32Array(scharn.sb), indizes: new Uint32Array(scharn.idx), zahl: nHinge, dreiecke: scharn.idx.length / 3 };
  // ===== Schicht 4–6: Schutt (erbt die Zellmaße), Geröll, Kies =====
  const zellMass = (k) => { // Maße einer zufälligen Zelle des Gitters: [dünn, mittel, lang]
    if (d.gitter === 1) { const D = p.bankMedian * (0.8 + 0.4 * hsh(k, 1, S, 64)); return [D, D, D / p.kluftIndex * (0.7 + 0.8 * hsh(k, 2, S, 64))]; }
    const t = bankDicke(p, d, 2 * Math.floor(hsh(k, 1, S, 64) * 4000)), b = t / p.kluftIndex * Math.exp(0.35 * gss(k, 2, S, 64)); return [t, b, b * (1.2 + hsh(k, 3, S, 64))];
  };
  const fKant = d.gitter === 1 ? 'saeule' : null; let nSchutt = 0, nGeroell = 0, nKies = 0, nGras = 0;
  const gr = becken();
  {
    const gm = Math.max(tTyp * 1.25, 4 * naehe / pxB * 0.6), rS = Math.min(Rk * 1.3, pxB * tTyp / 1.4), gx0 = Math.floor((xe - rS) / gm), gx1 = Math.ceil((xe + rS) / gm);
    const zA = -Math.min(naehe + 10, rS), zB = d.hoehe / Math.tan(d.neigung * RAD) * 0.8;
    for (let ix = gx0; ix <= gx1 && nSchutt + nGeroell < 260000; ix++) {
      const x0 = ix * gm, sp = G.spalte(x0 + 0.5 * gm);
      for (let iz = Math.floor(zA / gm); iz <= Math.ceil(zB / gm); iz++) {
        // erst das Los über seiner Obergrenze (0,85) und der Kegel, dann die Höhe (Rauschen): dieselben Blöcke, nur ohne die Höhe der verworfenen
        const k = ix * 7919 + iz, x = x0 + gm * hsh(ix, iz, S, 65), zeL = (iz + hsh(ix, iz, S, 66)) * gm, z = sp.k + zeL * sp.q, los = hsh(ix, iz, S, 67);
        if (los > 0.85 || kegelAus(x, z, 2)) continue;
        const hb = sp.fels(z), hs = sp.decke(z, hb), sch = G.schutt; if (hs < seeY - 1.5) continue;
        const wahr = sch ? 0.85 : Math.min(0.5, (0.004 + 0.14 * Math.exp(zeL / (5 + 0.25 * d.hoehe))) * (d.meer ? 1.4 : 1) * (zeL > 1 ? 0 : 1));
        if (los > wahr) continue;
        if (!imBlick(x, hs, z, 2)) continue;
        const dist = hyp3(x - E[0], hs - E[1], z - E[2]), px = pxB / dist, mz = zellMass(k);
        const gross = sch ? 0.8 + 0.9 * stufe(2, -8 - d.schuttHoehe, zeL) * hsh(k, 5, S, 68) : 1 + 2.2 * Math.pow(hsh(k, 5, S, 68), 3); // Fallsortierung: grob läuft weiter (Kirkby & Statham 1975)
        let c = mz[0] * gross, b = mz[1] * gross, a = mz[2] * gross; if (!sch && d.gitter !== 1) { c = Math.max(c, 0.45 * b); } if (a * px < 1.6) continue;
        if (a > 0.06 * dist) continue; // kein Block vor dem Auge: das Blickfeld bleibt der Wand
        const e = 0.12 * tTyp; let nx = -(G.oben(x + e, z) - G.oben(x - e, z)) / (2 * e), nz = -(G.oben(x, z + e) - G.oben(x, z - e)) / (2 * e), ny = 1; const nl = hyp3(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
        const nass = 0, rundlich = !sch && (d.meer || p.abtrag > 0.5) && d.gitter !== 1, form = fKant ? fKant : rundlich ? 'rund' : hsh(k, 6, S, 68) < 0.5 ? 'kantA' : 'kantB';
        const stf = stufeVon(Math.max(a, 1.5 * c) * px);
        if (form === 'saeule') ruhe(pools.saeule[stf], S, k, x, hs + 0.3 * c, z, nx, ny, nz, c, a, c, 2.2, 0, hsh(k, 7, S, 68), hsh(k, 8, S, 68), 0.85, c, sch ? 1 : 2, hsh(k, 9, S, 68), nass);
        else ruhe(pools[form][stf], S, k, x, hs + 0.28 * c, z, nx, ny, nz, a, c, b, sch ? 0.9 : 0.5, 0, hsh(k, 7, S, 68), hsh(k, 8, S, 68), 0.85, c, sch ? 1 : 2, hsh(k, 9, S, 68), nass);
        if (sch) nSchutt++; else nGeroell++;
      }
    }
    // Kies: Scheiben (Zingg) mit seewärts fallender Dachziegellage
    if (d.meer) {
      const D50 = 0.075, rKi = Math.min(40, pxB * D50 / 3.2), gk = D50 * 0.82, kx0 = Math.floor((xe - rKi) / gk), kx1 = Math.ceil((xe + rKi) / gk), kz0 = Math.floor((E[2] - 4) / gk), kz1 = Math.ceil((E[2] + rKi) / gk);
      for (let ix = kx0; ix <= kx1 && nKies < 160000; ix++) {
        const x0 = ix * gk; if (Math.abs(x0 - xe) > rKi) continue; const sp = G.spalte(x0);
        for (let iz = kz0; iz <= kz1; iz++) {
          const x = x0 + gk * hsh(ix, iz, S, 69), z = (iz + hsh(ix, iz, S, 70)) * gk, dx = x - E[0], dz = z - E[2]; if (dx * dx + dz * dz > rKi * rKi) continue;
          if (kegelAus(x, z, 0.3)) continue; const hb = sp.fels(z), hs = sp.decke(z, hb); if (!G.kies || hs < seeY - 0.6) continue; if (!imBlick(x, hs, z, 0.3)) continue;
          const k = ix * 104729 + iz, a = D50 * Math.exp(0.45 * gss(k, 1, S, 73)), dist = hyp3(dx, hs - E[1], dz), px = pxB / dist; if (a * px < 2.2) continue;
          ruhe(pools.kiesel[stufeVon(a * px)], S, k, x, hs + 0.12 * a, z, 0, 0.94, -0.34, a, a * (0.32 + 0.2 * hsh(k, 2, S, 73)), a * (0.62 + 0.25 * hsh(k, 3, S, 73)), 0.7, hsh(k, 4, S, 73) < 0.3 ? 1 : 0, hsh(k, 5, S, 73), hsh(k, 6, S, 73), 0.9, a, 3, hsh(k, 7, S, 73), 0); nKies++;
        }
      }
    }
    // Gras: Büschel auf Boden
    if (d.gras > 0.05 && !nurWerk) {
      const gg = Math.max(0.16, 3.2 * naehe / pxB * 0.35), rG = Math.min(600, pxB * 0.3 / 2.2), x0 = Math.floor((xe - rG) / gg), x1 = Math.ceil((xe + rG) / gg);
      for (let ix = x0; ix <= x1 && nGras < 220000; ix++) {
        const xb = ix * gg, sp = G.spalte(xb), zLo = Math.floor((E[2] - 3 - sp.k) / gg), zHi = Math.ceil((sp.zTop + 25) * sp.q / gg);
        for (let iz = zLo; iz <= zHi; iz++) {
          // G.boden ≤ 1 und dist ≥ der waagrechte Abstand: was schon damit fällt, rechnet keine Höhe
          const x = xb + gg * hsh(ix, iz, S, 74), z = sp.k + (iz + hsh(ix, iz, S, 75)) * gg, los = hsh(ix, iz, S, 76), dx = x - E[0], dz = z - E[2];
          if (los > d.gras * 1.3 || dx * dx + dz * dz > rG * rG) continue;
          const hb = sp.fels(z), hs = sp.decke(z, hb); if (G.boden < 0.25 || los > d.gras * G.boden * 1.3) continue;
          const dy = hs - E[1], dist = hyp3(dx, dy, dz); if (dist > rG || !imBlick(x, hs, z, 0.5)) continue; const beh = Math.min(1, Math.pow(0.3 * pxB / (38.6 * dist), 2)); if (hsh(ix, iz, S, 84) > beh) continue; const dick = 1 / Math.sqrt(beh);
          const ho = (0.14 + 0.3 * hsh(ix, iz, S, 77)) * (0.6 + 0.6 * d.gras), w = 6.283 * hsh(ix, iz, S, 78), c = Math.cos(w) * ho * 1.1 * dick, s = Math.sin(w) * ho * 1.1 * dick;
          setze(gr, x, hs - 0.02, z, c, 0, s, 0, ho, 0, -s, 0, c, hsh(ix, iz, S, 79), d.gruen, hsh(ix, iz, S, 80), 1, ho, 0, 0, 0); nGras++;
        }
      }
    }
  }
  kern.schichten.schutt = { zahl: nSchutt }; kern.schichten.geroell = { zahl: nGeroell }; kern.schichten.kies = { zahl: nKies };
  kern.schichten.gras = { matrizen: gr.m.subarray(0, gr.n * 16), stoffA: gr.a.subarray(0, gr.n * 4), zahl: gr.n, form: bueschel(naehe < 12 ? 6 : 4, S) };
  // Körper bündeln: je Form und Stufe EIN Zeichen-Aufruf
  let dreiecke = 0, instanzen = 0; kern.schichten.koerper = [];
  for (const f of formen) for (let s = 0; s < STUFEN.length; s++) {
    const P = pools[f][s]; if (!P.n) continue;
    const n = STUFEN[s], netz = f === 'saeule' ? sechseck(n, S + s) : f === 'kiesel' ? klotz(n, 0.5, 0, S + 7) : f === 'rund' ? klotz(n, 0.3, 3, S + 9) : klotz(n, d.rund, n >= 2 ? (f === 'kantA' ? 7 : 5) : 0, S + (f === 'kantA' ? 1 : 2));
    kern.schichten.koerper.push({ form: f, stufe: s, netz, matrizen: P.m.subarray(0, P.n * 16), stoffA: P.a.subarray(0, P.n * 4), stoffB: P.b.subarray(0, P.n * 4), zahl: P.n });
    dreiecke += netz.dreiecke * P.n; instanzen += P.n;
  }
  // ===== Schicht 7: Fläche (die Haut im Fernen, der Grund unter den Körpern) =====
  {
    const sfx = R[0], sfy = R[1], sfz = R[2], srl = hyp2(sfz, sfx) || 1, srx = -sfz / srl, srz = sfx / srl, sux = -srz * sfy, suy = srz * sfx - srx * sfz, suz = srx * sfy, tH = Math.tan(K.fov * RAD / 2) * 16 / 9 * 1.15, tV = Math.tan(K.fov * RAD / 2) * 1.15, schirm = (x, y, z) => { const vx = x - E[0], vy = y - E[1], vz = z - E[2], t = vx * sfx + vy * sfy + vz * sfz; return t > 0 && Math.abs(vx * srx + vz * srz) <= tH * t && Math.abs(vx * sux + vy * suy + vz * suz) <= tV * t; }, qF = (r, x, z) => 9 * ((x !== undefined && !schirm(x, d.yFuss + 0.5 * G.kamm(x), G.kueste(x)) && !schirm(x, d.yFuss, G.kueste(x) - naehe) && !schirm(x, d.yFuss + G.kamm(x), G.kueste(x) + zOben)) || (z !== undefined && !schirm(xe, G.oben(xe, G.kueste(xe) + z), G.kueste(xe) + z)) ? 16 : 1), xs = xAchse(qF, xe - fernX, xe + fernX, Math.max(0.16, tTyp * 0.4)), zs = zAchse(qF, -Math.max(60, 3 * naehe) - (d.meer ? 40 : 0), zOben + 0.5 * fernX * (p.grat > 0.5 ? 0.2 : 1), Math.max(0.16, tTyp * 0.4));
    const nx = xs.length, nz = zs.length, pos = new Float32Array(nx * nz * 3), sa = new Float32Array(nx * nz * 4), dk = new Float32Array(nx * nz * 4), lg = new Float32Array(nx * nz);
    for (let ix = 0; ix < nx; ix++) {
      const x = xs[ix], sp = G.spalte(x);
      for (let iz = 0; iz < nz; iz++) {
        const v = iz * nx + ix, z = sp.k + zs[iz] * sp.q; let hb = sp.fels(z); const hs = sp.decke(z, hb), kies = G.kies, bod = G.boden, sch = G.schutt;
        const bk = GT.bankBei(x, hb, z); let y = hs, ao = 1;
        if (hs - hb < 0.02) {
          const nahK = wandNah && hyp3(x - E[0], hb - E[1], z - E[2]) < (pxS_ >= 1 || Math.atan2(hb - E[1], hyp2(x - E[0], z - E[2])) >= kronW(x, sp) - 4 * tTyp / hyp2(x - E[0], z - E[2]) ? Rk : RkW) - 2 * tTyp && imBlick(x, hb, z, 0);
          if (nahK) { y = sp.fels(z - (0.7 * d.zurueckWeich + 0.15 * tTyp + 0.03)) - 0.08 * tTyp - 0.02; ao = 0.45; } // Grund der Fuge: nur so tief, wie die weiche Lage zurückwittert
          else if (bk) { const dl = bk[2]; y = sp.fels(z + dl) + 0.4 * dl; ao = 0.75 + 0.25 * bk[0]; }
        }
        pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
        sa[v * 4] = bk ? 1 - bk[0] : 0; sa[v * 4 + 1] = bk ? bk[1] : 0.5; sa[v * 4 + 2] = hsh(ix, iz, S, 83); sa[v * 4 + 3] = ao;
        lg[v] = bk ? bk[3] : y; dk[v * 4] = kies; dk[v * 4 + 1] = bod; dk[v * 4 + 2] = sch; dk[v * 4 + 3] = seeY - hs;
      }
    }
    const nor = new Float32Array(nx * nz * 3), idx = new Uint32Array((nx - 1) * (nz - 1) * 6); let t = 0;
    for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) {
      const a = (iz * nx + Math.max(0, ix - 1)) * 3, b = (iz * nx + Math.min(nx - 1, ix + 1)) * 3, c = (Math.max(0, iz - 1) * nx + ix) * 3, e = (Math.min(nz - 1, iz + 1) * nx + ix) * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[e] - pos[c], vy = pos[e + 1] - pos[c + 1], vz = pos[e + 2] - pos[c + 2];
      let gx = vy * uz - vz * uy, gy = vz * ux - vx * uz, gz = vx * uy - vy * ux; const l = hyp3(gx, gy, gz) || 1; const v = (iz * nx + ix) * 3; nor[v] = gx / l; nor[v + 1] = gy / l; nor[v + 2] = gz / l;
    }
    for (let iz = 0; iz < nz - 1; iz++) for (let ix = 0; ix < nx - 1; ix++) { const a = iz * nx + ix; idx[t++] = a; idx[t++] = a + nx; idx[t++] = a + nx + 1; idx[t++] = a; idx[t++] = a + nx + 1; idx[t++] = a + 1; }
    kern.schichten.flaeche = { positionen: pos, normalen: nor, stoffA: sa, decke: dk, lage: lg, indizes: idx, dreiecke: idx.length / 3 };
  }
  // ===== Schicht 8: Meer (nur am Brandungsfuß) =====
  if (d.meer && !nurWerk) {
    const g = d.g, Hs = p.seegang, Tp = 5.5 + 2.2 * Math.sqrt(Hs), t = p.sekunde, hAuge = Math.max(1.2, E[1] - seeY);
    const kw = Math.atan2(R[0], R[2]), halb = Math.min(Math.PI, Math.atan(Math.tan(K.fov * RAD / 2) * 16 / 9) + 0.5), nS = Math.ceil(2 * halb / (5.5 / pxB));
    const rad = [0.4]; while (rad[rad.length - 1] < 30000) { const r = rad[rad.length - 1]; rad.push(r + Math.min(0.09 * r, Math.max(0.07, 3.5 * (r * r + hAuge * hAuge) / (hAuge * pxB))) * (Math.atan2(hAuge, r) > Math.asin(Math.max(-1, Math.min(1, -R[1]))) + (K.fov / 2 + 12) * RAD ? 4 : 1)); }
    const nR = rad.length, pos = new Float32Array(nR * (nS + 1) * 3), nor = new Float32Array(nR * (nS + 1) * 3), tf = new Float32Array(nR * (nS + 1) * 4);
    // Wellen: Dünung läuft auf die Küste, Wellenzahl folgt der Tiefe; Windsee darüber
    const komp = []; for (let i = 0; i < 4; i++) komp.push({ om: 2 * Math.PI / (Tp * (0.82 + 0.12 * i)), a: 0.32 * Hs * [0.55, 0.35, 0.25, 0.18][i], rx: Math.sin((-12 + 9 * i) * RAD), rz: Math.cos((-12 + 9 * i) * RAD), ph: 6.283 * hsh(i, 1, S, 91) });
    // ab 60 m Tiefe rechnet jede Welle dieselbe Wellenzahl (die Tiefe ist dort gekappt): einmal je Welle, nicht je Ecke
    for (const c of komp) { c.k0 = c.om * c.om / g; c.k60 = wellenzahl(c.om, 60, g); c.ks60 = Math.min(2.2, Math.sqrt(Math.max(0.3, c.k60 / c.k0))); c.dZ = NaN; c.kZ = 0; } // dZ/kZ: die Wellenzahl der letzten Tiefe (das ferne Meer hat eine)
    const wind = []; for (let i = 0; i < 9; i++) { const L = 0.35 * Math.pow(1.55, i), k = 2 * Math.PI / L, w = (hsh(i, 2, S, 92) - 0.5) * 2.2; wind.push({ k, om: Math.sqrt(g * k), a: 0.012 * L * (0.5 + Hs * 0.5), rx: Math.sin(w), rz: Math.cos(w), ph: 6.283 * hsh(i, 3, S, 92) }); }
    const hoehe = (x, z, tief, o) => { // η und Brecherzahl
      const dd = Math.max(0.05, tief); let eta = 0, Hl = 0;
      for (const c of komp) { const tiefW = dd >= 60, k = tiefW ? c.k60 : dd === c.dZ ? c.kZ : (c.dZ = dd, c.kZ = wellenzahl(c.om, dd, g)), k0 = c.k0, ks = tiefW ? c.ks60 : Math.min(2.2, Math.sqrt(Math.max(0.3, k / k0))); Hl += 2 * c.a * ks; eta += c.a * ks * Math.sin(k * (c.rx * x + c.rz * z) * 0.35 + k0 * (c.rx * x + c.rz * z) * 0.65 - c.om * t + c.ph); }
      const grenz = 0.78 * dd, daempf = Math.min(1, grenz / Math.max(1e-3, Hl)); eta *= daempf; // McCowan 1894: H/d ≤ 0,78
      const fl = Math.min(1, dd / 0.6); for (const c of wind) eta += c.a * fl * Math.sin(c.k * (c.rx * x + c.rz * z) - c.om * t + c.ph);
      o.bruch = Hl / grenz; o.Hl = Hl * daempf; return eta * stufe(-0.25, 0.3, tief);
    };
    const o = { bruch: 0, Hl: 0 }; let maxHd = 0;
    for (let ir = 0; ir < nR; ir++) for (let is = 0; is <= nS; is++) {
      const v = ir * (nS + 1) + is, w = kw - halb + 2 * halb * is / nS, x = E[0] + rad[ir] * Math.sin(w), z = E[2] + rad[ir] * Math.cos(w);
      // trocken (tief ≤ −0,3): stufe(−0,25, 0,3, tief) = 0 nimmt η, stufe(−0,3, 0, tief) = 0 den Schaum — die Welle rechnet dort nicht
      const tief = seeY - (rad[ir] < 900 ? G.oben(x, z) : -40), eta = tief <= -0.3 ? 0 : hoehe(x, z, tief, o);
      pos[v * 3] = x; pos[v * 3 + 1] = seeY + eta; pos[v * 3 + 2] = z; if (tief > 0.3) maxHd = Math.max(maxHd, o.Hl / tief);
      tf[v * 4] = tief; tf[v * 4 + 1] = Math.min(1, Math.max(0, stufe(0.75, 1.25, o.bruch) * stufe(-0.1, 0.5, tief) + stufe(0.35, 0.02, tief) * stufe(-0.3, 0, tief))); tf[v * 4 + 2] = hsh(ir, is, S, 93); tf[v * 4 + 3] = rad[ir];
    }
    const idx = []; for (let ir = 0; ir < nR - 1; ir++) for (let is = 0; is < nS; is++) { const a = ir * (nS + 1) + is, b = a + nS + 1; if (tf[a * 4] < -0.6 && tf[b * 4] < -0.6 && tf[(a + 1) * 4] < -0.6 && tf[(b + 1) * 4] < -0.6) continue; idx.push(a, b, b + 1, a, b + 1, a + 1); }
    for (let ir = 0; ir < nR; ir++) for (let is = 0; is <= nS; is++) {
      const a = (ir * (nS + 1) + Math.max(0, is - 1)) * 3, b = (ir * (nS + 1) + Math.min(nS, is + 1)) * 3, c = (Math.max(0, ir - 1) * (nS + 1) + is) * 3, e = (Math.min(nR - 1, ir + 1) * (nS + 1) + is) * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[e] - pos[c], vy = pos[e + 1] - pos[c + 1], vz = pos[e + 2] - pos[c + 2];
      let gx = vy * uz - vz * uy, gy = vz * ux - vx * uz, gz = vx * uy - vy * ux; if (gy < 0) { gx = -gx; gy = -gy; gz = -gz; } const l = Math.hypot(gx, gy, gz) || 1, v = (ir * (nS + 1) + is) * 3; nor[v] = gx / l; nor[v + 1] = gy / l; nor[v + 2] = gz / l;
    }
    kern.schichten.meer = { positionen: pos, normalen: nor, tiefe: tf, indizes: new Uint32Array(idx), dreiecke: idx.length / 3, maxHd };
  }
  kern.zahl.zellen = nZellen; kern.zahl.instanzen = instanzen + gr.n;
  kern.zahl.dreiecke = dreiecke + kern.schichten.scharniere.dreiecke + kern.schichten.flaeche.dreiecke + (kern.schichten.meer ? kern.schichten.meer.dreiecke : 0) + gr.n * kern.schichten.gras.form.dreiecke;
  kern.zahl.koerperRadius = Rk;
  return kern;
}
function lehrenKern(p) {
  p = voll(p); const d = derive(p), L = [], pr = (name, soll, quelle, ist, wahr) => L.push({ name, soll, quelle, ist: typeof ist === 'number' ? Math.round(ist * 1000) / 1000 : ist, wahr: !!wahr });
  const S = p.saat | 0, bank = d.gitter === 0;
  pr('Faltenwellenlänge / Dicke der führenden Bank', p.viskositaet === 475 ? '27 (20–36)' : '2π(μ/6)^⅓ = ' + (2 * Math.PI * Math.cbrt(p.viskositaet / 6)).toFixed(1), 'Currie, Patnode & Trump 1962 (bei μ 475); Biot 1961', d.wellenZahl, p.viskositaet === 475 ? d.wellenZahl >= 20 && d.wellenZahl <= 36 : Math.abs(d.wellenZahl - 2 * Math.PI * Math.cbrt(p.viskositaet / 6)) < 1e-9);
  const so = sonnenstand(p.breite, p.tagImJahr, 12); pr('Sonnenhöhe am Mittag = 90° − |Breite − Deklination|', 90 - Math.abs(p.breite - so[2] / RAD), 'sphärische Astronomie; Cooper 1969', so[0] / RAD, Math.abs(so[0] / RAD - (90 - Math.abs(p.breite - so[2] / RAD))) < 0.01);
  const om = 2 * Math.PI / 8, k = wellenzahl(om, 3, d.g); pr('Dispersion ω² = g·k·tanh(k·d), Rest', 0, 'Airy 1845', Math.abs(d.g * k * Math.tanh(k * 3) - om * om), Math.abs(d.g * k * Math.tanh(k * 3) - om * om) < 1e-6);
  pr('Schüttwinkel der Halde', '32–38°', 'Selby 1993; Kirkby & Statham 1975', d.schuttWinkel, d.schuttWinkel >= 32 && d.schuttWinkel <= 38);
  pr('Meeresspiegel im letzten Hochglazial', '−134 m bei 21 ka', 'Lambeck et al. 2014', meeresspiegel(21), Math.abs(meeresspiegel(21) + 134) < 1);
  let mono = true; for (let v = 0; v < 1; v += 0.1) if (korngroesse(v + 0.1) >= korngroesse(v)) mono = false; pr('Korn wird in der Bank nach oben feiner', 'monoton fallend', 'Bouma 1962', korngroesse(0) + ' → ' + Math.round(korngroesse(1) * 1000) / 1000 + ' mm', mono);
  if (bank) {
    const G = bankGitter(p, d, { x0: -30, x1: 30, y0: d.O[1] - 20, y1: d.O[1] + 20, z0: -5, z1: 5 }), T = G.tabelle, sinP = Math.sin(d.phi);
    pr('Zwischenschenkelwinkel der gesperrten Chevron-Falte', '≈ 60° (50–70°)', 'Ramsay 1974', d.zwischenWinkel, p.verkuerzung < 0.45 || (d.zwischenWinkel >= 50 && d.zwischenWinkel <= 70));
    // gerade Schenkel, enges Scharnier: Anteil der geraden Länge am Bogen
    let gerade = 0, bogen = 0, lnT = [], fsiL = [], par = 0, npar = 0, dick = 0, nd = 0, luecke = 1e9, wechsel = 0, nw = 0, laenge = 0, nl = 0;
    const jm = Math.floor(T.nJ / 2);
    for (let kk = 64; kk < T.nI - 64; kk++) {
      const i = T.iLo + kk, t = T.TT[kk]; T.schenkel(i, jm); const Lg = T.SCH.L, r0 = T.rI(i, jm), r1 = T.rI(i, jm + 1), w = Math.PI - 2 * d.phi;
      if ((i & 1) === 0) {
        gerade += Lg; bogen += Lg + 0.5 * w * (r0 + r1); lnT.push(Math.log(t)); if (Lg > 0.05) { const K0 = Math.max(1, Math.round(Lg * p.kluftIndex / t)); fsiL.push(t / (Lg / K0)); }
        const bm = T.BK[jm], th = (T.ai(i + 1, bm, jm) - T.ai(i, bm, jm)); par += th / t; npar++; // orthogonale Dicke am Scharnier (dort entlang a)
        for (let j = 2; j < T.nJ - 3; j++) { T.schenkel(i, j); const q0 = T.rI(i, j), q1 = T.rI(i, j + 1), m0 = (j + T.jLo) & 1 ? q0 + 0.5 * t : q0 - 0.5 * t, m1 = (j + 1 + T.jLo) & 1 ? q1 + 0.5 * t : q1 - 0.5 * t; laenge += T.SCH.L + 0.5 * w * (Math.max(0, m0) + Math.max(0, m1)); nl += T.SCH.ell; } T.schenkel(i, jm);
      } else { const bm = T.BK[jm], th = T.ai(i + 1, bm, jm) - T.ai(i, bm, jm); dick += th / (t / sinP); nd++; luecke = Math.min(luecke, th); }
      wechsel += ((i & 1) === 0) !== (((i + 1) & 1) === 0) ? 1 : 0; nw++;
    }
    pr('Schenkel gerade, Scharnier eng: gerader Anteil der Bank', '> 0,7 bei Chevron', 'Ramsay 1974', gerade / bogen, d.chevron < 0.6 || gerade / bogen > 0.7);
    pr('kompetente Bank hält ihre Dicke im Scharnier (Klasse 1B)', '1,00 ± 0,03', 'Ramsay 1967', par / npar, Math.abs(par / npar - 1) < 0.03);
    pr('weiche Lage fließt ins Scharnier (Klasse 3), Dicke ≥ Schenkel', '≥ 1', 'Ramsay 1967', dick / nd, dick / nd >= 0.999);
    pr('keine Bank durchdringt die nächste', '> 0 m', 'Stetigkeit', luecke, luecke > 0);
    pr('Banklänge bleibt bei der Faltung erhalten (Biegegleitung): gefaltet / gestreckt', p.viskositaet >= 200 ? '1,00 ± 0,08' : '0,70–1,08 (μ < 200: Lagen-paralleles Verkürzen)', p.viskositaet >= 200 ? 'Ramsay 1974' : 'Sherwin & Chapple 1968; Hudleston 1973', laenge / nl, p.viskositaet >= 200 ? Math.abs(laenge / nl - 1) < 0.08 : laenge / nl >= 0.7 && laenge / nl <= 1.08);
    lnT = []; let geklippt = 0; for (let ib = 0; ib < 4000; ib += 2) { const tb = bankDicke(p, d, ib); lnT.push(Math.log(tb)); if (tb >= d.tMax * 0.9999) geklippt++; } lnT.sort((a, b) => a - b); const med = Math.exp(lnT[lnT.length >> 1]), mu = lnT.reduce((a, b) => a + b, 0) / lnT.length, sg = Math.sqrt(lnT.reduce((a, b) => a + (b - mu) * (b - mu), 0) / lnT.length);
    pr('Bankdicke lognormal: Median', p.bankMedian + ' m ± 25 %', 'Talling 2001', med, Math.abs(med / p.bankMedian - 1) < 0.25);
    const sgU = geklippt ? lnT[lnT.length >> 1] - lnT[Math.floor(0.1587 * (lnT.length - 1))] : sg; pr('Bankdicke lognormal: σ von ln t', p.bankStreuung + ' ± 0,15 (2 000 Bänke' + (geklippt ? ', gestutzt: q50 − q16)' : ')'), 'Talling 2001; Cohen 1959', sgU, Math.abs(sgU - p.bankStreuung) < 0.15);
    fsiL.sort((a, b) => a - b); const fm = fsiL[fsiL.length >> 1]; pr('Kluftabstand ∝ Bankdicke: Median Dicke/Abstand', p.kluftIndex + ' ± 20 %', 'Narr & Suppe 1991', fm, Math.abs(fm / p.kluftIndex - 1) < 0.2);
    pr('jede kompetente Bank trägt ihre weiche Kappe (Te)', '100 %', 'Bouma 1962', 100 * wechsel / nw, wechsel === nw);
  } else {
    pr('Säulendurchmesser', '0,1–2 m', 'Goehring & Morris 2008', p.bankMedian, p.bankMedian >= 0.1 && p.bankMedian <= 2);
    const G = saeulenGitter(p, d, {}), set = new Set(); let n = 0; for (let i = 0; i < 4000; i++) { const b = 12 * hsh(i, 1, S, 95), w = 12 * hsh(i, 2, S, 95); const key = G.ort(d.O[0] + b * d.B3[0] + w * d.W3[0], d.O[1] + b * d.B3[1] + w * d.W3[1] + 0.2, d.O[2] + b * d.B3[2] + w * d.W3[2], 1, 1e9); set.add(Math.floor(key / 1024)); n++; }
    const fl = 144 / set.size, D = Math.sqrt(fl * 2 / Math.sqrt(3)); pr('Sechseck-Parkett: Fläche je Säule = (√3/2)·D²', p.bankMedian + ' m ± 20 %', 'Minimum der Rissenergie; Goehring & Morris 2008', D, Math.abs(D / p.bankMedian - 1) < 0.2);
  }
  // Am gebauten Körper
  const kb = build(p, p.naehe), z = kb.zahl;
  if (/^Granit/.test(GESTEIN[p.gestein].name)) pr('Anwitterung: kompetente Lage steht vor der weichen', 'gilt nicht: Granit ist massig, Schalen sind Entlastungsklüfte im selben Gestein', 'Twidale 1982; Sunamura 1992', z.vorHart - z.vorWeich, true); else pr('Anwitterung: kompetente Lage steht vor der weichen', '> 0,05 m', 'Sunamura 1992', z.vorHart - z.vorWeich, z.vorHart - z.vorWeich > 0.05 || z.zellen === 0);
  if (kb.schichten.meer) pr('Brecher: Wellenhöhe / Wassertiefe', '≤ 0,78', 'McCowan 1894', kb.schichten.meer.maxHd, kb.schichten.meer.maxHd <= 0.781);
  const kf6 = build(p, p.naehe * 6), kf = kf6.zahl, bed = (b) => { const u = umriss(b, true); let s = 0; for (let i = 0; i < u.length; i++) if (u[i] === u[i]) s += Math.min(1080, Math.max(0, 1080 - u[i])); return s; }, fz = bed(kb) / Math.max(1, bed(kf6)), rz = kf.dreiecke * fz / z.dreiecke; pr('Dreiecke folgen den Pixeln, nicht der Welt: 6× ferner → Dreiecke je bedecktem Pixel', '0,1–1,3 ×', 'Nähe-Gesetz; Karis 2021', rz, rz < 1.3 && rz > 0.1);
  let kante = 0, nk = 0; for (const q of kb.schichten.koerper) for (let i = 0; i < q.zahl; i += 17) { if (q.stoffA[i * 4 + 3] === Math.fround(0.45) && q.stufe <= 1) continue; const m = q.matrizen, o = i * 16, gr = Math.max(Math.hypot(m[o], m[o + 1], m[o + 2]), Math.hypot(m[o + 8], m[o + 9], m[o + 10])), dist = Math.hypot(m[o + 12] - kb.blick.auge[0], m[o + 13] - kb.blick.auge[1], m[o + 14] - kb.blick.auge[2]); kante += gr * kb.blick.pxBrenn / dist / STUFEN[q.stufe]; nk++; }
  pr('mittlere Dreieckskante am Schirm', '2–14 px', 'Nähe-Gesetz', nk ? kante / nk : 0, nk === 0 || (kante / nk >= 2 && kante / nk <= 14));
  return L;
}
  // ---------- die Stufe nach Nähe im Budget ----------
  // Die Welt-Stufe (nurWerk) zeichnet Fels, Scharniere, Schutt, Kies und die Haut — Meer, Gras, Himmel und Licht trägt die Welt.
  // Über BUDGET sinkt der Schirm-Anteil pxS der Zellen (Kosten ∝ pxS², Rk ∝ pxS) bis ≤ BUDGET; der Umriss (die Fläche) bleibt auf dem
  // Raster des vollen Schirms. Die Kosten hängen am Schirm, nie an der Weltgröße.
  function bauWelt(p, naehe, nurWerk) {
    let s = 1, b = build(p, naehe, nurWerk, 1);
    for (let i = 0; i < 8 && nurWerk && b.zahl.dreiecke > BUDGET; i++) {
      s *= Math.min(0.97, 0.97 * Math.sqrt(BUDGET / b.zahl.dreiecke));
      b = build(p, naehe, nurWerk, s);
    }
    b.zahl.pxS = s;
    return b;
  }
  // der Umriss eines Baus am Schirm 1920 × 1080 (Blick des Kerns): je Spalte die oberste Zeile, die Fels trägt (Fläche, Scharniere,
  // Körper als Hülle ihrer acht Ecken) — Meer nur mit mitMeer (die Bedeckung der Pixel-Lehre), Gras nie. → Float32Array(1920), NaN = kein Fels
  function umriss(b, mitMeer) {
    const K = b.blick, W = 1920, H = 1080, A = K.auge, Z = K.ziel;
    let fx = Z[0] - A[0], fy = Z[1] - A[1], fz = Z[2] - A[2]; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
    let rx = -fz, rz = fx; const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl; const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
    const f = H / 2 / Math.tan((K.fov * RAD) / 2), o = new Float32Array(W).fill(NaN);
    const pr = (x, y, z, q, k) => { const vx = x - A[0], vy = y - A[1], vz = z - A[2], t = vx * fx + vy * fy + vz * fz; if (t < 0.05) return false; q[k] = W / 2 + (f * (vx * rx + vz * rz)) / t; q[k + 1] = H / 2 - (f * (vx * ux + vy * uy + vz * uz)) / t; return true; };
    const kante = (u0, v0, u1, v1) => { if (u1 < u0) { let t = u0; u0 = u1; u1 = t; t = v0; v0 = v1; v1 = t; } const a = Math.max(0, Math.ceil(u0)), e = Math.min(W - 1, Math.floor(u1)); for (let u = a; u <= e; u++) { const v = u1 > u0 ? v0 + ((v1 - v0) * (u - u0)) / (u1 - u0) : Math.min(v0, v1); if (!(o[u] <= v)) o[u] = v; } };
    const q = new Float64Array(6), netz = (P, I) => { for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, c = I[t + 1] * 3, e = I[t + 2] * 3; if (pr(P[a], P[a + 1], P[a + 2], q, 0) && pr(P[c], P[c + 1], P[c + 2], q, 2) && pr(P[e], P[e + 1], P[e + 2], q, 4)) { kante(q[0], q[1], q[2], q[3]); kante(q[2], q[3], q[4], q[5]); kante(q[4], q[5], q[0], q[1]); } } };
    netz(b.schichten.flaeche.positionen, b.schichten.flaeche.indizes);
    if (mitMeer && b.schichten.meer) netz(b.schichten.meer.positionen, b.schichten.meer.indizes);
    if (b.schichten.scharniere.indizes.length) netz(b.schichten.scharniere.positionen, b.schichten.scharniere.indizes);
    const c = new Float64Array(16);
    for (const k of b.schichten.koerper) { const m = k.matrizen; for (let i = 0; i < k.zahl; i++) { const o16 = i * 16; let n = 0; for (let e = 0; e < 8; e++) { const sx = e & 1 ? 0.5 : -0.5, sy = e & 2 ? 0.5 : -0.5, sz = e & 4 ? 0.5 : -0.5; if (pr(m[o16 + 12] + sx * m[o16] + sy * m[o16 + 4] + sz * m[o16 + 8], m[o16 + 13] + sx * m[o16 + 1] + sy * m[o16 + 5] + sz * m[o16 + 9], m[o16 + 14] + sx * m[o16 + 2] + sy * m[o16 + 6] + sz * m[o16 + 10], c, 2 * n)) n++; } if (n < 8) continue; let u0 = 1e9, u1 = -1e9, v0 = 1e9; for (let e = 0; e < 8; e++) { u0 = Math.min(u0, c[2 * e]); u1 = Math.max(u1, c[2 * e]); v0 = Math.min(v0, c[2 * e + 1]); } kante(u0, v0, u1, v0); } }
    return o;
  }
  function kantenAnteil(b, p) {
    // Anteil der sichtbaren Wandfläche (Zellen 5 × 5 m in Längs-x und Höhe y), in denen eine KANTE liegt: ein Normalen-Sprung > 30° —
    // im Netz der Fläche (Dreiecke an einer Ecke, deren Normalen mehr als 30° auseinander stehen) oder ein Körper (Platte, Säule, Block:
    // seine Kanten sind 90°-Sprünge), dessen Mitte in der Zelle liegt und der im Schirm ≥ 2 px misst. Wand = Fläche mit Neigung > 45°.
    const K = b.blick, W = 1920, H = 1080, A = K.auge, Z = K.ziel, Fl = b.schichten.flaeche, P = Fl.positionen, I = Fl.indizes;
    let fx = Z[0] - A[0], fy = Z[1] - A[1], fz = Z[2] - A[2]; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
    let rx = -fz, rz = fx; const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl; const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy, foc = H / 2 / Math.tan((K.fov * RAD) / 2);
    const imBild = (x, y, z) => { const vx = x - A[0], vy = y - A[1], vz = z - A[2], t = vx * fx + vy * fy + vz * fz; if (t < 0.5) return 0; const u = W / 2 + (foc * (vx * rx + vz * rz)) / t, v = H / 2 - (foc * (vx * ux + vy * uy + vz * uz)) / t; return u >= 0 && u < W && v >= 0 && v < H ? t : 0; };
    const zelle = (x, y) => Math.floor(x / 5) * 100003 + Math.floor(y / 5), wand = new Set(), kante = new Set(), fuge = new Set(), sicht = new Set(), fo = new Float64Array(8);
    const nV = P.length / 3, nx = new Float32Array(I.length / 3), ny = new Float32Array(I.length / 3), nz = new Float32Array(I.length / 3), erst = new Int32Array(nV).fill(-1), weit = new Uint8Array(nV);
    for (let t = 0, j = 0; t < I.length; t += 3, j++) {
      const a = I[t] * 3, c = I[t + 1] * 3, e = I[t + 2] * 3, ax = P[c] - P[a], ay = P[c + 1] - P[a + 1], az = P[c + 2] - P[a + 2], bx = P[e] - P[a], by = P[e + 1] - P[a + 1], bz = P[e + 2] - P[a + 2];
      let qx = ay * bz - az * by, qy = az * bx - ax * bz, qz = ax * by - ay * bx; const ql = Math.hypot(qx, qy, qz); if (!(ql > 1e-12)) continue; qx /= ql; qy /= ql; qz /= ql; nx[j] = qx; ny[j] = qy; nz[j] = qz;
      for (const v of [I[t], I[t + 1], I[t + 2]]) { if (erst[v] < 0) erst[v] = j; else { const k = erst[v]; if (nx[k] * qx + ny[k] * qy + nz[k] * qz < Math.cos(30 * RAD)) weit[v] = 1; } }
    }
    for (let v = 0; v < nV; v++) { if (erst[v] < 0) continue; const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; if (Math.abs(ny[erst[v]]) > Math.cos(45 * RAD)) continue; const t = imBild(x, y, z); if (!t) continue; if (p) { feld(p, x, z, fo); if (!fo[1]) continue; } const c = zelle(x, y); wand.add(c); if (weit[v]) kante.add(c); if (p && (p.bankMedian * foc) / t >= 1.5) sicht.add(c); }
    for (const k of b.schichten.koerper) { const m = k.matrizen; for (let i = 0; i < k.zahl; i++) { const o = i * 16, x = m[o + 12], y = m[o + 13], z = m[o + 14], t = imBild(x, y, z); if (!t) continue; const g = Math.max(Math.hypot(m[o], m[o + 1], m[o + 2]), Math.hypot(m[o + 4], m[o + 5], m[o + 6])); if ((g * foc) / t < 2) continue; const c = zelle(x, y); if (wand.has(c)) { kante.add(c); fuge.add(c); } } }
    let n = 0; for (const c of kante) if (wand.has(c)) n++;
    let nf = 0; for (const c of fuge) if (wand.has(c)) nf++;
    return { anteil: wand.size ? n / wand.size : 0, fugen: wand.size ? nf / wand.size : 0, sicht: wand.size ? sicht.size / wand.size : 0, zellen: wand.size };
  }
  function umrissAbstand(a, b) {
    // je Spalte der Abstand der obersten Fels-Zeile, auf den Schirm geklemmt (über dem oberen Rand = Zeile 0); fehlt Fels nur in einer der
    // beiden Stufen, zählt die ganze Höhe (1080 px)
    const k = (v) => Math.min(1080, Math.max(0, v)), d = [];
    for (let u = 0; u < a.length; u++) { const A = a[u] === a[u], B = b[u] === b[u]; if (A && B) d.push(Math.abs(k(a[u]) - k(b[u]))); else if (A !== B) d.push(1080); }
    d.sort((x, y) => x - y); return { n: d.length, mittel: d.reduce((s, x) => s + x, 0) / Math.max(1, d.length), p95: d.length ? d[Math.floor(0.95 * (d.length - 1))] : 0 };
  }

  // ---------- die Größen der Welt ----------
  const GROESSEN = [
    { name: "gestein", achse: "Art", einheit: "Zeile + 1 der Tafel GESTEIN", werte: [1, 2, 3, 4, 5, 6, 7], wert: 1, buch: "gelaende-core.js felsGeologie (G.gestein ← ortGestein aus planet-core planetPunkt)", quelle: "Hoek & Brown 1997 (UCS); die Tafel GESTEIN des Kerns — 1 Turbidit · 2 Kalk · 3 Granit · 4 Basalt · 5 Gneis · 6 Tafel-Sandstein · 7 Tonschiefer" },
    { name: "saat", achse: "Saat", einheit: "—", min: 0, max: 999999, wert: 1974, buch: "stamm/feld-dsl.js spawn_studio (ov.seed)", quelle: "Zufall nur aus der Saat (hsh des Kerns)" },
    { name: "breite", achse: "Ort", einheit: "°", min: -66, max: 66, wert: 50.77, buch: "planet-core.js planetOrt (Breite des Orts)", quelle: "Cooper 1969 (Sonnenbahn); Conrad 1946 (sin φ der Jahresspanne)" },
    { name: "hoeheM", achse: "Ort", einheit: "m über dem Meer", min: 0, max: 6000, wert: 0, buch: "planet-core.js planetPunkt hoeheM", quelle: "ICAO 6,5 K/km" },
    { name: "schwere", achse: "Ort", einheit: "m/s²", min: 3.71, max: 9.81, wert: 9.81, buch: "planet-core.js planetPlan koerper (state.gravity)", quelle: "Erde 9,81 · Mars 3,71 (West-Candor, Okubo 2010)" },
    { name: "faltung", achse: "Ort", einheit: "0…1", min: 0, max: 1, wert: 0, buch: "planet-core.js planetOrt wildnis.faltung (= gelaende-core felsGeologie t0.faltung)", quelle: "Ramsay 1967: e = 1 − cos θ, θ = faltung · FALTUNG.grad 60° (gelaende-core felsGeoGestein)" },
    { name: "fallAzimut", achse: "Ort", einheit: "° (Azimut der Fallrichtung)", min: 0, max: 360, wert: 298, buch: "gelaende-core.js felsGeologie (fall = atan2(streichS, streichC)/2 + 90°)", quelle: "Fallrichtung gegen die Wand: 0 heraus · 90 längs · 180 hinein (Kern PARAMETER fallrichtung)" },
    { name: "wandRichtung", achse: "Ort", einheit: "° (Azimut der Wandnormalen)", min: 0, max: 360, wert: 208, buch: "gelaende-core.js hoehe (Gefälle am Ort)", quelle: "Azimut der Normalen des Hangs" },
    { name: "kliffWinkel", achse: "Ort", einheit: "°", min: 60, max: 85, wert: 74, buch: "gelaende-core.js landformRegler kliffWinkel (N.tc)", quelle: "Selby 1980: Hangwinkel folgt der Gesteinsmassenfestigkeit — die Welt setzt einen Winkel, das Gestein verschiebt ihn" },
    { name: "wandHoehe", achse: "Ort", einheit: "m", min: 5, max: 600, wert: 27, fund: "Höhe der zusammenhängenden Steilstufe am Ort (m) — die Welt kennt den Hang je Punkt (wildnisY mess.hang), nicht die Stufe als Ganzes", quelle: "Ersatz: Heimat des Gesteins × exp(0,5·N(Saat)) (Selby 1993: Wandhöhen lognormal je Gestein)" },
    { name: "tSommer", achse: "Standort", einheit: "°C (Mittel des wärmsten Monats)", min: -30, max: 35, wert: 16.4, buch: "planet-core.js planetOrt klima.sommer", quelle: "Met Office, Culdrose 1991–2020 (Juli ≈ 16,4 °C); Conrad 1946" },
    { name: "tWinter", achse: "Standort", einheit: "°C (Mittel des kältesten Monats)", min: -45, max: 28, wert: 7.4, buch: "planet-core.js planetOrt klima.winter", quelle: "Met Office, Culdrose 1991–2020 (Januar ≈ 7,4 °C)" },
    { name: "regenMm", achse: "Standort", einheit: "mm/a", min: 0, max: 4000, wert: 1050, buch: "planet-core.js planetOrt regenMm", quelle: "de Martonne 1926: I = P / (T + 10); feuchte = 1 − exp(−I/30)" },
    { name: "seegang", achse: "Standort", einheit: "m (Hs)", min: 0.1, max: 6, wert: 0.9, buch: "gelaende-core.js seegangStreich (Hs aus der Streichlänge)", quelle: "Sverdrup & Munk 1947; SPM 1984" },
    { name: "zeitKa", achse: "Epoche", einheit: "ka vor heute", min: 0, max: 22, wert: 0, buch: "planet-core.js planetScheibe(plan, zeitMa) · eisMeerM", quelle: "Lambeck et al. 2014 (−134 m bei 21 ka); Annan & Hargreaves 2013 (−6 K)" },
    { name: "hebungEndeMa", achse: "Epoche", einheit: "Ma seit Ende der Hebung (0 = hebt)", min: 0, max: 600, wert: 280, buch: "planet-core.js planetPunkt orogenAlterMa · orogenAktiv", quelle: "Ahnert 1970: Abtrag ∝ Relief (0,154 mm/ka je m), mit isostatischem Ausgleich ×5,5 → τ ≈ 36 Ma; Sunamura 1992: die Brandung hält die Wand jung" },
    { name: "vereist", achse: "Epoche", einheit: "0/1", werte: [0, 1], wert: 0, buch: "planet-core.js planetOrt eis.zeit (ortEisZeit)", quelle: "Evans 1977: Kar und Grat aus der Vereisung" },
    { name: "alter", achse: "Alter", einheit: "a seit Freilegung der Haut", min: 0, max: 20000, wert: 600, buch: "stamm/feld-dsl.js _entwurfAlterP", quelle: "Lichenometrie 0,4 mm/a; Rinde (Kern d.rinde)" },
    { name: "saison", achse: "Jahreszeit", einheit: "0…1 (Phase des Jahres)", min: 0, max: 1, wert: 200 / 364, buch: "stamm/bild-himmel.js state.seasonPhase (_saisonPhaseZu)", quelle: "tagImJahr = 1 + 364·saison" },
    { name: "uhr", achse: "Tageszeit", einheit: "0…1 (Tag)", min: 0, max: 1, wert: 16 / 24, buch: "worlds/huelle/huelle.js weltUhr", quelle: "stunde = 24·uhr, sekunde = 86 400·uhr mod 600 (Phase der Wellen)" },
    { name: "gezeit", achse: "Tageszeit", einheit: "−1…1 des halben Springhubs", min: -1, max: 1, wert: 0.3, buch: "gelaende-core.js gezeitStand", quelle: "M2 12,42 h (Doodson 1921)" },
    { name: "wetter", achse: "Tageszeit", einheit: "0 klar … 1 Sturm", min: 0, max: 1, wert: 0.15, buch: "phyto-wetter.js wetterFeldAm", quelle: "Bewölkung, Nässe" },
    { name: "naehe", achse: "Nähe", einheit: "m (Auge–Wandfuß)", min: 0.5, max: 4000, wert: 32, buch: "worlds/huelle/huelle.js build-asset (Abstand → Stufe)", quelle: "Nähe-Gesetz des Kerns (stufeVon, BAU_PX)" },
  ];
  // je Achse der Welt GENAU eine Zeile
  const ACHSEN = {
    Art: { gilt: true }, Saat: { gilt: true }, Ort: { gilt: true },
    Kultur: { gilt: false, grund: "eine natürliche Felswand trägt keine Kultur — Steinbruch und Straßenanschnitt sind Werke der Siedlung, nicht dieses Gesetz" },
    Standort: { gilt: true }, Epoche: { gilt: true }, Alter: { gilt: true }, Jahreszeit: { gilt: true }, Tageszeit: { gilt: true }, "Nähe": { gilt: true },
  };
  // rein: w (je Größe ein Wert, fehlende aus der Vorgabe) → p, ein vollständiger Ursachen-Satz für WELT.KERN
  // die Vorgabe je Größe; ein FUND (wandHoehe) hat keine: ohne Wert der Welt gilt der Ersatz aus Saat und Gestein
  const VOR = {}; for (const g of GROESSEN) if (!g.fund) VOR[g.name] = g.wert;
  function bindung(w) {
    w = Object.assign({}, VOR, w || {});
    const gi = clamp(Math.round(+w.gestein) - 1, 0, GESTEIN.length - 1), G = GESTEIN[gi], S = Math.round(+w.saat) | 0;
    const tMitte = 0.5 * (+w.tSommer + +w.tWinter);
    const I = Math.max(0, +w.regenMm) / Math.max(1, tMitte + 10); // de Martonne 1926
    const frost = Math.exp(-Math.pow((tMitte + 3) / 6, 2)); // Frostsprengfenster −3…−8 °C (Hales & Roering 2007), wie der Kern
    const meer = +w.hoeheM < 6 ? 1 : 0;
    const abtrag = clamp((1 - Math.exp(-Math.max(0, +w.hebungEndeMa) / 36)) * (meer ? 0.25 : 1), 0.03, 0.95);
    const e = Math.min(0.72, Math.max(G.verkuerzung, 1 - Math.cos(clamp(+w.faltung, 0, 1) * 60 * RAD)));
    const wh = w.wandHoehe !== undefined && Number.isFinite(+w.wandHoehe) ? +w.wandHoehe : G.wandHoehe * Math.exp(0.5 * gss(S, 3, 17, 101));
    const uhr = ((+w.uhr % 1) + 1) % 1;
    const p = szene({
      gestein: gi, saat: S, naehe: +w.naehe, planet: +w.schwere < 6 ? 1 : 0, breite: +w.breite, hoeheUeberMeer: +w.hoeheM,
      wandRichtung: ((+w.wandRichtung % 360) + 360) % 360, wandNeigung: G.wandNeigung + (+w.kliffWinkel - 74), wandHoehe: wh,
      feuchte: 1 - Math.exp(-I / 30), epoche: +w.zeitKa, tagImJahr: 1 + 364 * clamp(+w.saison, 0, 1), stunde: 24 * uhr,
      wetter: +w.wetter, tide: +w.gezeit, seegang: +w.seegang, sekunde: (86400 * uhr) % 600, alter: +w.alter, abtrag,
      verkuerzung: e, fallrichtung: (((+w.fallAzimut - +w.wandRichtung) % 360) + 360) % 360,
      grat: clamp(G.grat + 0.5 * (+w.vereist ? 1 : 0) * (1 - abtrag), 0, 1), rinnen: clamp(G.rinnen * (0.6 + 0.8 * frost), 0, 1),
    });
    // die Luft der Welt reist als Ursache des Welt-Kerns (derive liest sie, jahresGang)
    p.tSommer = +w.tSommer; p.tWinter = +w.tWinter;
    return p;
  }
  const VORKOMMEN = {
    art: "gelaendeform",
    buch: "gelaende-core.js wildnisY (mess.hang ≥ WAND_KOERPER.hang 0,36–0,58 = tan 20°–30°: dort ruft der Grund wandKoerper) × felsGeologie(L).gestein (ortGestein aus planet-core planetPunkt)",
    dichte: "1 auf jedem Hang ≥ tan 30°, glatt ab tan 20° (Strahler 1950: Fels-Hänge ≥ 20°), über dem Wasser (WAND_KOERPER.ueberWasser 1 m)",
  };
  // ---------- die Lehren der Welt ----------
  function lehren(w) {
    const p = bindung(w), d = derive(p), L = [], pr = (name, soll, quelle, ist, wahr) => L.push({ name, soll, quelle, ist: typeof ist === "number" ? Math.round(ist * 1000) / 1000 : ist, wahr: !!wahr });
    // 1 der Jahresgang an der Küste: Januar am Brandungsfuß
    const pj = bindung(Object.assign({}, w, { saison: 19 / 364 })), dj = derive(pj);
    pr("halbe Jahresspanne der Luft", d.kontinent === d.kontinent ? "(K+14)·sin φ/3,4 = " + d.jahrHalb.toFixed(1) + " K" : "Welt: (Sommer − Winter)/2", "Conrad 1946; planet-core planetOrt", d.jahrHalb, d.jahrHalb >= 0 && d.jahrHalb <= 35);
    if (d.meer && Math.abs(p.breite - 50.77) < 0.01 && p.tWinter === 7.4) pr("Januar am Brandungsfuß von Cornwall", "7,4 ± 2 °C, kein Schnee", "Met Office, Culdrose 1991–2020", dj.tJetzt, Math.abs(dj.tJetzt - 7.4) <= 2 && dj.schnee < 0.05);
    // 2 Feld = Körper: die Fläche des Baus liegt auf dem Feld, wo Decke liegt; auf Fels um höchstens die Anwitterung daneben
    const b = bauWelt(p, p.naehe, true), F = b.schichten.flaeche, o = new Float32Array(8), tanW = Math.tan(d.neigung * RAD);
    let dDecke = 0, dFels = 0, nD = 0, nF = 0;
    for (let i = 0; i < F.positionen.length; i += 3 * 7) {
      // die Ecke liegt als Float32 vor: ihr Ort ist nur auf eine Einheit der letzten Stelle (ulp) bekannt — das Feld streut dort um
      // die Steilheit × ulp; diese Streuung ist das Band (IEEE 754: 2⁻²³ relativ)
      const x = F.positionen[i], z = F.positionen[i + 2], u = 2 * Math.max(Math.abs(x), Math.abs(z), 1) * Math.pow(2, -23);
      feld(p, x, z, o); const h0 = o[0], dy = Math.abs(F.positionen[i + 1] - h0), dk = o[1];
      let st = 0; for (const [ax, az] of [[u, 0], [-u, 0], [0, u], [0, -u]]) { feld(p, x + ax, z + az, o); st = Math.max(st, Math.abs(o[0] - h0)); }
      const ex = Math.max(0, dy - st - 1e-4 * Math.max(1, Math.abs(h0)) * 0);
      if (dk) { dFels = Math.max(dFels, ex); nF++; } else { dDecke = Math.max(dDecke, ex); nD++; }
    }
    const tolF = (d.vorHart + d.zurueckWeich + d.paketVor + 0.15 * p.bankMedian + 0.1) * (1 + tanW);
    pr("Feld = Fläche des Baus, wo Decke liegt", "0 m (≤ 1 mm über der Streuung am Float32-Ort)", "dasselbe Gesetz (gelaende → spalte → decke); IEEE 754", dDecke, dDecke <= 1e-3 || nD === 0);
    pr("Feld = Fläche des Baus auf Fels, bis auf die Anwitterung", "≤ (vorHart + zurückWeich + paketVor + 0,15 t + 0,1)·(1 + tan Neigung) = " + tolF.toFixed(2) + " m", "Sunamura 1992 (Anwitterung des Kerns)", dFels, dFels <= tolF);
    // 5 der Grundriss und der Kamm: Nischen unter den Rinnen, Pfeiler dazwischen (getragenes gelaende)
    {
      const Gw = gelaende(p, d), x0 = -3 * Gw.rN, x1 = Math.min(3 * Gw.rN, d.meer ? 200 : 1e9), n = Math.min(40000, Math.ceil(8 * (x1 - x0) / Math.min(0.28 * Gw.rN, Gw.hwP))), km = []; let lang = 0, xa = x0, za = Gw.kueste(x0);
      for (let i = 1; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = Gw.kueste(x); lang += Math.hypot(x - xa, z - za); xa = x; za = z; if (!d.meer || Math.abs(x - d.xKap) > 40) km.push(Gw.kamm(x)); }
      km.sort((u, v) => u - v); const rel = (km[Math.floor(0.95 * (km.length - 1))] - km[Math.floor(0.05 * (km.length - 1))]) / d.hoehe;
      if (Math.max(Gw.nS, Gw.nP) >= 0.2 && p.abtrag >= 0.3) { // die Nischen sind ein Erzeugnis der Rückverlegung (Schumm & Chorley 1966): eine junge Stufe (Abtrag < 0,3) steht noch gerade, das Gesetz gibt ihr Tiefe ∝ Abtrag
        pr("Grundriss der Stufe: Kante / Luftlinie über sechs Nischenabstände", "≥ 1,05 (Nischen und Pfeiler)", "Laity & Malin 1985; Howard & Selby 2009", lang / (x1 - x0), lang / (x1 - x0) >= 1.05);
        pr("Kamm zwischen Pfeiler und Nische (5.–95. Perzentil) / Wandhöhe", "≥ 0,15", "Schumm & Chorley 1966 (Rückverlegung in Nischen)", rel, rel >= 0.15);
      }
    }
    // 6 die Fugen im Bild: wo die Bank im Schirm ≥ 1,5 px misst (die Sichtweite des Kerns für die Platte), steht auf nacktem Fels eine Kante
    {
      const bF = build(p, p.naehe, true), kA = kantenAnteil(bF, p);
      if (kA.zellen >= 20 && kA.sicht > 0.1) pr("Fugen im Bild: Wandzellen 5 × 5 m auf nacktem Fels mit Platte (Kante 90°, ≥ 2 px) / Zellen in Sichtweite der Bank (≥ 1,5 px)", "≥ 0,04 (das schwächste abgenommene Bild in Gang 2: 06-sandstein 0,045; Granit Gang 2 0,50, Gang 3 0,003)", "Kern Rk (Bank ≥ 1,5 px); Twidale 1982 (Kluftkörper)", kA.fugen / kA.sicht, kA.fugen / kA.sicht >= 0.04);
    }
    // 3 das Budget der Welt-Stufe und 4 ihr Umriss gegen die volle Stufe
    pr("Dreiecke der Wand in der Welt-Stufe", "≤ " + BUDGET / 1e6 + " Mio", "Budget der Welt (Schirm, nicht Weltgröße)", b.zahl.dreiecke, b.zahl.dreiecke <= BUDGET);
    if (b.zahl.pxS < 1) {
      const u = umrissAbstand(umriss(build(p, p.naehe, true, 1)), umriss(b));
      pr("Umriss der Welt-Stufe gegen die volle Stufe: 95 % der Spalten", "≤ 2 px (Bildfehler am Schirm ≤ 1–2 px)", "Lindstrom et al. 1996; Luebke & Erikson 1997", u.p95, u.p95 <= 2 && u.n > 0);
    }
    return L;
  }
  const KERN_WELT = Object.assign({}, KERN, { derive, gelaende, feld, build: bauWelt, lehren: lehrenKern, umriss, STUFEN, stufeVon: stufeVonW });
  const UEBERSCHRIEBEN = [
    { name: "derive", was: "Jahresgang der Luft (Zeilen 159–166, 177): halbe Spanne = die des Orts (Welt: klima.sommer/winter; ohne Welt Conrad mit K 5 an der Küste, 35 im Inland) statt 4 + 0,2·|φ|; daraus tJetzt, tSommer, Schnee, Frost, Gras, Flechte, Halde", grund: "Cornwall im Januar −4,6 °C und Schnee 0,87 am Brandungsfuß (rezept.md §5; reihe 10-winter: rosa = Schnee unter der roten Sonne 1,6° über dem Horizont)", quelle: "Conrad 1946; Met Office Culdrose 1991–2020", lehre: "Januar am Brandungsfuß von Cornwall" },
    { name: "build", was: "Nähe-Gesetz ohne 120-m-Deckel (Zeilen 517, 519), z-Abstand mit Augenhöhe; Fläche ausserhalb des Blick-Kegels 16× gröber; Meer-Ringe nach dθ/dr = h/(h² + r²) und ausserhalb des Blicks 4× gröber; Welt-Stufe nurWerk ohne Meer und Gras, pxS wählt die Netz-Stufe und zieht die Reichweite der Körper auf Rk·pxS zusammen, ausser wo ein Körper den Umriss bilden kann (Höhenwinkel ≥ Knick/Kamm − 4 Bänke)", grund: "6× ferner trug 1,4–3,0× Dreiecke je bedecktem Pixel (Deckel, Ringe unter dem Auge, Fläche ausserhalb des Blicks); Welt-Stufe bis 2,43 Mio, Umriss bis 17,5 px", quelle: "Lindstrom et al. 1996; Karis 2021; Luebke & Erikson 1997", lehre: "Dreiecke der Wand in der Welt-Stufe" },
    { name: "build/stufeVon", was: "Stufe der Netze: kleinste Teilung n aus 1·2·4·9·18·36·72 mit Kante ≤ 8 px am Bau-Schirm, nach der GRÖSSTEN Kante des Blocks (auch der Tiefe w) und des Kiesels (ohne 0,55 und ohne Deckel 3)", grund: "der Kern nennt 4–9 px, seine Schwellen gaben 6–19 px und endeten bei 18: Granit und Tafel 15–27 px mittlere Kante, Kiesel 21–23 px", quelle: "Nähe-Gesetz des Kerns (Z. 335)", lehre: "mittlere Dreieckskante am Schirm" },
    { name: "gelaende", was: "Nischen im Grundriss (Tiefe ∝ Wandhöhe·(0,15 + 0,6·Abtrag)·(0,5 + n), n = Rinnen, bis 1,4 Breiten) und Pfeiler als Prismen im Abstand der Hauptklüfte sH = 6,1·Bank/Kluftindex: ebene Front je Pfeiler in eigener Tiefe, Spalt von der Weite 2·witter an der Kluft, Kanten gefast um d.rund·sH (Twidale 1982) (Kluft-Hierarchie: der Abstand folgt der Dicke der durchschlagenen Einheit, hier des Pakets von 6,1 Bänken; Gross 1993, Bonnet u. a. 2001), Dichte 0,3·(1 − Kluftindex/2) und Kerbe im Kamm über der Nische (0,1 + 0,3·Abtrag)", grund: "die Wand lief als gerade Rampe mit gleich hohem Kamm (reihe 02-kalk, 03-granit, 06-sandstein): der Erschliessungsstand der Stufe fehlte als Ursache", quelle: "Schumm & Chorley 1966; Laity & Malin 1985; Selby 1980; Howard & Selby 2009", lehre: "Grundriss der Stufe: Kante / Luftlinie über sechs Nischenabstände" },
    { name: "lehren", was: "Band der Banklänge ±0,08 nur bei μ ≥ 200, sonst 0,70–1,08; Bankdicke aus einem Profil von 2 000 Bänken, σ über tMax gestutzt aus q50 − q16; Kante nur an sichtbaren Blöcken (nicht die verdeckte Lage, ao 0,45); Pixel-Lehre je bedecktem Pixel", grund: "Gneis 0,915; σ 0,46–0,55 aus 64 Bänken mit 4–8 unabhängigen Paketen; Kante zählte verdeckte Blöcke der Stufe 1 mit 140 px; der Blick wird fern enger (fov 50° → 30°)", quelle: "Sherwin & Chapple 1968; Hudleston 1973; Talling 2001; Cohen 1959; Karis 2021", lehre: "Banklänge bleibt bei der Faltung erhalten" },
    { name: "blick", was: "Ziel des Blicks auf der Wand: z = Küste + Höhe/tan(Neigung) statt Küste + 0,1·Wandhöhe", grund: "an einer 37°-Stufe schwebte das Ziel 14 m über dem Hang, der Blick ging 63° in den Himmel (Turbidit Nähe 8: 7 % des Schirms Fels)", quelle: "Geometrie der Stufe (derive neigung)", lehre: "Dreiecke folgen den Pixeln" },
    { name: "build/Rk", was: "Reichweite der SÄULEN (Gitter 1) nach Pixeln je Dreieck: pxB·t/(6·√Kluftindex) — eine Säule bleibt, solange ihre Stirn t × t/Kluftindex so viele Pixel deckt wie ihr Netz der Stufe 0 Dreiecke hat (36); die PLATTE bleibt bis 1,5 px Bank wie im Kern, sonst fällt die Fuge (Granit Nähe 330, Gang 3: Fugen 0,50 → 0,003)", grund: "Gneis Nähe 120: 57 620 Säulen à 36 Dreiecke auf je ≈ 9 px, 2,07 Mio Dreiecke", quelle: "Karis 2021 (Nanite: ein Dreieck je Pixel)", lehre: "Dreiecke folgen den Pixeln" },
    { name: "build/Gras", was: "Gras dünnt nach Pixeln je Halm: (0,3·pxB/(38,6·Abstand))² statt (9 m/Abstand)^1,6", grund: "Schiefer Nähe 8 → 48: Halme 37 k → 207 k bei gleichem Schirm", quelle: "Lochkamera: Fläche im Bild ∝ 1/Abstand²; Karis 2021", lehre: "Dreiecke folgen den Pixeln" },
    { name: "build/Kegel", was: "Blick-Kegel auch unter 3 m, geweitet um atan(2·tMax/Abstand)", grund: "Körper unter 3 m kamen ohne Kegel: 3,8 Mio Dreiecke an Steinen unter dem Bildrand", quelle: "Karis 2021 (0 Pixel, 0 Dreiecke)", lehre: "Dreiecke folgen den Pixeln" },
    { name: "lehren/Anwitterung", was: "hart vor weich gilt nicht im Granit", grund: "massig; Schalen sind Entlastungsklüfte im selben Gestein, kein Festigkeitskontrast (gemessen −0,123 m an anazh 32/48)", quelle: "Twidale 1982; Sunamura 1992 setzt den UCS-Kontrast voraus", lehre: "Anwitterung: kompetente Lage steht vor der weichen" },
    { name: "gelaende/q", was: "die Schräge q der Küste (Abstand normal zur Wand) aus dem Grundriss ohne die Pfeiler-Stufen", grund: "an der ebenen Kluftfläche eines Prismas ist dk/dx ≈ 7 (Granit): q stauchte den Abstand vor der Wand siebenfach, das Vorland stieg in jeder Kluft-Spalte als Hügel an (03: 21 m vor dem Auge), Schutt und Decke reichten zu weit (06)", quelle: "Geometrie der Stufe: senkrechte Pfeiler-Seiten (Kluftflächen) gehören nicht zur Küstenrichtung", lehre: "Auge über dem Gelände, Sichtlinie frei (03, 06)" },
    { name: "feld", was: "NEU: die Höhe des Bodens als reine Funktion des Orts aus gelaende(p, derive(p)) — dieselbe spalte/fels/decke, die build abtastet", grund: "der Kern trug kein Feld; die Welt ruft gelaendeform → feld", quelle: "Vertrag des Felds (welt-pruef.cjs); Kern gelaende Z. 184–244", lehre: "Feld = Fläche des Baus, wo Decke liegt" },
  ];
  return { GROESSEN, ACHSEN, bindung, VORKOMMEN, lehren, KERN: KERN_WELT, UEBERSCHRIEBEN, BUDGET, umriss, umrissAbstand, kantenAnteil };
})();
// DIE SEITE ZEIGT, WAS DIE WELT RUFT: die Bühne unter dem Block ruft build(p, p.naehe) und lehren(p) beim Namen — sie lesen dieselben
// Gesetze wie WELT.KERN (Jahresgang, Nischen, Stufen), sonst zeigte die Seite ein anderes Werk als die Welt (EINE Quelle je Domäne).
// KERN (oben) hält die Gesetze des Entwerfers unverändert für den Vergleich.
derive = WELT.KERN.derive; gelaende = WELT.KERN.gelaende; build = WELT.KERN.build; lehren = WELT.KERN.lehren;
// WELT-ENDE

// ====================== Bild: three.js r184 · WebGPURenderer · Stoff und Licht als TSL ======================


const { normalize, positionWorld, cameraPosition, smoothstep, dot, oneMinus, length, vec3, max, exp, fog } = TSL;

const adr = new URLSearchParams(location.search), werte = {}; for (const [k, v] of adr) werte[k] = v;
// unter dem Haken der Werkbank zählt EIN Bild ohne Streuung und ohne lehren — der Werktisch nimmt das erste Bild mit Werk; der Fang
// legt `__azHaken` als leere Liste VOR jedes Skript, seine Haken kommen erst auf load (werkbank-werk-baum.cjs entwurfSeite) — die Liste zählt, nicht ihre Länge
const fang = Array.isArray(window.__azHaken);
const p = szene(werte), B = 1920, H = 1080, BILDER = fang ? 1 : Math.max(1, +(adr.get('bilder') || 24));
const stempel = document.getElementById('stempel'), sag = (t) => { stempel.textContent = t; };
const t0 = performance.now(), kern = build(p, p.naehe), d = kern.d, G = d.gestein, K = kern.blick, tBau = performance.now() - t0;
window.kern = kern;

const renderer = new THREE.WebGPURenderer({ antialias: true, canvas: Object.assign(document.createElement('canvas'), { id: 'gpu' }) });
document.body.appendChild(renderer.domElement); renderer.setPixelRatio(1); renderer.setSize(B, H, false);
// unter dem Haken liest der Werktisch die WebGPU-Leinwand selbst (sie trägt ihr Bild nur im Task des render, W3C WebGPU): sie steht im Bild, die 2D-Entwicklung fällt
if (fang) { renderer.domElement.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;object-fit:contain'; document.getElementById('bild').style.display = 'none'; }
await renderer.init();
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(K.fov, B / H, Math.max(0.05, p.naehe * 0.004), 60000);

// ---------- das Werk: zeichne(bau, T) aus dem Kern; Himmelskugel, Dunst und Sonne der BÃ¼hne lesen sein U ----------
const werkBild = zeichne(kern, { ...TSL, THREE }), U = werkBild.U; scene.add(werkBild.gruppe); let zeichen = U.zeichen;
const { sonneV, sonnFarbe, uSonne, uSonnFarbe, uWetter, uHimmelK, uBoden, fnHimmel, fnHimmelGanz } = U, wetter = p.wetter;
{ // Himmelskugel
  const m = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false, fog: false }), dir = normalize(positionWorld.sub(cameraPosition));
  const scheibe = smoothstep(0.99995, 0.99999, dot(dir, uSonne)).mul(40).mul(oneMinus(smoothstep(0.5, 0.9, uWetter)));
  m.colorNode = fnHimmelGanz(dir).add(uSonnFarbe.mul(scheibe)); const me = new THREE.Mesh(new THREE.SphereGeometry(30000, 48, 24), m); me.frustumCulled = false; me.renderOrder = -1; scene.add(me); zeichen++;
}
// Luftperspektive: Dunst trägt die Farbe des Horizonts in Blickrichtung
{
  const zu = positionWorld.sub(cameraPosition), weit = length(zu), r = normalize(vec3(zu.x, max(zu.y, 0).mul(0.3).add(weit.mul(0.00002)).add(0.03), zu.z));
  const dichte = (d.mars ? 1.5e-4 : 5e-5 + 1.6e-3 * wetter * wetter + 0.00012 * p.feuchte);
  scene.fogNode = fog(fnHimmel(r), oneMinus(exp(weit.mul(-dichte).mul(exp(positionWorld.y.max(0).mul(-0.0012))))));
}
// Sonne mit Schatten
const sonneAn = sonneV.y > 0.01, staerke = sonneAn ? 5.2 * (1 - 0.85 * smoothstepJS(0.45, 0.95, wetter)) : 0;
function smoothstepJS(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
const licht = new THREE.DirectionalLight(sonnFarbe, staerke), mitte = new THREE.Vector3(K.ziel[0], K.ziel[1], K.ziel[2]), halb = Math.max(p.naehe * 1.25, d.hoehe * 0.8, 6);
licht.position.copy(mitte).addScaledVector(sonneV, halb * 4); licht.target.position.copy(mitte); licht.castShadow = sonneAn;
licht.shadow.mapSize.set(4096, 4096); Object.assign(licht.shadow.camera, { left: -halb, right: halb, top: halb, bottom: -halb, near: 0.1, far: halb * 8 }); licht.shadow.bias = -0.0004; licht.shadow.normalBias = Math.max(0.02, halb / 1800); licht.shadow.radius = 2.5;
scene.add(licht, licht.target);
uHimmelK.value = +(adr.get('himmelK') || 0.5); const bo = sonnFarbe.clone().multiplyScalar(staerke * Math.max(0, sonneV.y) * 0.2 / Math.PI * 0.6); uBoden.value.setRGB(bo.r * 0.5 + 0.004, bo.g * 0.45 + 0.004, bo.b * 0.38 + 0.004);
renderer.toneMappingExposure = +(adr.get('belichtung') || 0) || (0.42 / (0.16 + Math.max(0, sonneV.y) * 0.9 * (1 - 0.6 * wetter) + 0.1));
// ---------- Standbild: N Teilbilder, Linse und Pixel gestreut (Schärfentiefe, Kantenglättung) ----------
const auge = new THREE.Vector3(...K.auge), ziel = new THREE.Vector3(...K.ziel);
const bild = document.getElementById('bild'); bild.width = B; bild.height = H; const c2 = bild.getContext('2d', { willReadFrequently: true });
const tmp = Object.assign(document.createElement('canvas'), { width: B, height: H }), ct = tmp.getContext('2d', { willReadFrequently: true }), summe = new Float32Array(B * H * 3);
const brenn = 0.024 / (2 * Math.tan(K.fov * RAD / 2)), linse = brenn / K.blende / 2, rechts = new THREE.Vector3(), obenV = new THREE.Vector3();
async function teilbild(i, n) {
  const hx = n > 1 ? (((i * 0.754877666) % 1) - 0.5) : 0, hy = n > 1 ? (((i * 0.569840291) % 1) - 0.5) : 0, w = 6.283 * ((i * 0.618034) % 1), r = n > 1 ? linse * Math.sqrt((i + 0.5) / n) : 0;
  camera.position.copy(auge); camera.lookAt(ziel); camera.updateMatrixWorld(); rechts.setFromMatrixColumn(camera.matrixWorld, 0); obenV.setFromMatrixColumn(camera.matrixWorld, 1);
  camera.position.addScaledVector(rechts, Math.cos(w) * r).addScaledVector(obenV, Math.sin(w) * r); camera.lookAt(ziel); camera.setViewOffset(B, H, hx, hy, B, H);
  licht.position.copy(mitte).addScaledVector(sonneV, halb * 4).addScaledVector(rechts, hx * halb * 0.01).addScaledVector(obenV, hy * halb * 0.01);
  renderer.render(scene, camera); await renderer.backend.device.queue.onSubmittedWorkDone();
}
sag('zeichne …');
for (let i = 0; i < BILDER; i++) {
  await teilbild(i, BILDER); ct.drawImage(renderer.domElement, 0, 0); const px = ct.getImageData(0, 0, B, H).data;
  for (let a = 0, b = 0; a < px.length; a += 4, b += 3) { summe[b] += px[a]; summe[b + 1] += px[a + 1]; summe[b + 2] += px[a + 2]; }
}
{ // Entwicklung: Randabfall und Filmkorn
  const aus = c2.createImageData(B, H), o = aus.data, kS = 1 / BILDER; let z = 12345;
  for (let y = 0, a = 0, b = 0; y < H; y++) for (let x = 0; x < B; x++, a += 4, b += 3) {
    const u = (x / B - 0.5) * 1.1, v = (y / H - 0.5) * 0.7, vig = 1 - 0.42 * (u * u + v * v); z = (Math.imul(z, 1664525) + 1013904223) | 0; const korn = ((z >>> 8) / 16777216 - 0.5) * 5;
    o[a] = summe[b] * kS * vig + korn; o[a + 1] = summe[b + 1] * kS * vig + korn; o[a + 2] = summe[b + 2] * kS * vig + korn; o[a + 3] = 255;
  }
  c2.putImageData(aus, 0, 0);
}
// Kosten messen: ein Bild ohne Streuung
const zeiten = []; for (let i = 0; i < (fang ? 1 : 9); i++) { const a = performance.now(); await teilbild(0, 1); zeiten.push(performance.now() - a); } zeiten.sort((a, b) => a - b);
// der Fang hängt seine Haken erst auf `load` — die Bühne zeichnet darum weiter, bis ein Bild durch die Kette ging (Maske, Rahmen)
if (fang) { const weiter = async () => { await teilbild(0, 1); requestAnimationFrame(weiter); }; requestAnimationFrame(weiter); }
const info = renderer.info.render, ms = zeiten[zeiten.length >> 1], aufrufe = info.drawCalls || info.calls || zeichen;
const L = fang || adr.get('lehren') === '0' ? [] : lehren(p), wahr = L.filter((l) => l.wahr).length;
const st = {
  wo: `${d.mars ? 'Mars' : 'Erde'} · ${p.breite}° · ${d.meer ? '0 m (Brandungsfuß)' : Math.round(d.hoeheEff) + ' m'} · ${Math.round(d.neigung)}° · ${d.mars ? 'kalt-trocken' : p.feuchte < 0.3 ? 'arid' : p.feuchte < 0.65 ? 'gemäßigt' : 'ozeanisch'} ${d.tJahr.toFixed(0)} °C`,
  wann: `${p.epoche} ka · Tag ${p.tagImJahr} · ${p.stunde} h · ${wetter < 0.3 ? 'klar' : wetter < 0.65 ? 'wolkig' : 'Sturm'}`,
  was: `${G.name} — ${d.typ} · Haut ${p.alter} a, Abtrag ${p.abtrag} · ${kern.zahl.zellen} Zellen · —`,
  saat: p.saat, naehe: p.naehe, dreiecke: kern.zahl.dreiecke, aufrufe, ms: Math.round(ms * 10) / 10, bau: Math.round(tBau), lehren: `${wahr} von ${L.length}`,
};
window.stand = st; window.lehrsatz = L; window.drei = { scene, renderer, camera, teilbild };
sag(`WO ${st.wo}\nWANN ${st.wann}\nWAS ${st.was}\nSaat ${st.saat} · Nähe ${st.naehe} m · ${(st.dreiecke / 1e6).toFixed(2)} Mio Dreiecke · ${st.aufrufe} Zeichen-Aufrufe · ${st.ms} ms · Bau ${st.bau} ms · lehren ${st.lehren}`);
if (adr.get('speichern')) { // nur für den Standbild-Dienst neben der Seite
  const name = adr.get('speichern'), blob = await new Promise((z) => bild.toBlob(z, 'image/jpeg', 0.93));
  await fetch('/__save?name=' + name, { method: 'POST', body: blob }); await fetch('/__save?name=tmp/' + name.replace(/\//g, '-').replace('.jpg', '.json'), { method: 'POST', body: JSON.stringify(st) });
  document.title = 'gespeichert ' + name;
} else document.title = 'fertig gezeichnet';
return window;
}
// PRÄGUNG DES EINBAUS 10c94174a0095928 — eine Hand an dieser Datei bricht sie, der nächste Einbau hält dann
