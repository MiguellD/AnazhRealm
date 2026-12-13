// DIE BÜHNE DES JAHRESLAUFS (einbauer4 13.12., Meisterkarte 2 leben.pflanzen.jahreslauf) — der freie Entwurf
// artifacts/entwurf/jahreslauf (eine subalpine Wiese über einem Kaskaden-Tal, Paradise am Mount Rainier) wird das Pflanzen-Studio:
// das Gesetzbuch zahlengleich im Kern (phyto-jahr.js JAHRESLAUF: Klima, Schneedecke, Ausaperung je Ort, Waldgesetz, Phänologie,
// Blüte, Baum, Strauch, Fels, Gelände als Funktion des Orts, Sonne), hier seine Bühne WORTGLEICH aus dem Entwurf (index.html, BÜHNE):
// Himmel (Rayleigh, Dunst, Henyey-Greenstein, Zirren), Luftperspektive (Transmission exp(−∫β), Einstreuung = Himmel), Durchlicht,
// die Stoffe von Boden, Nadel, Strauch, Fels, Halm und Blume, der Tag (`setzeTag`) und die Kamera auf dem Renderer des Studios.
// Die Fähigkeiten des Entwurfs bringt die Bühne mit, solange sie steht: logarithmische Tiefe (0,08 m … 140 km), 4-fache
// Kantenglättung, ACES-Tonkurve mit Belichtung 0,92 in sRGB, weiche Schatten 4 096² — beim Abschalten kehrt der Renderer zurück.
// Die Eingänge sind die Namen der Welt (phyto-jahr `jahreslaufParameter`: saat · ort · hoeheUeberMeer · exposition · breite ·
// tagImJahr · stunde · klima · sichtweite) oder die Namen des Gesetzbuchs (JAHRESLAUF.PARAMETER).
// Griffe: talBuehne(o) · talBuehne({ aus: true }) · talTag(tag, stunde) · talFeld(i, o, w, h) · talBild(o) · talVergleich(i, neben)
//         · talStueck(i, n) · talKosten(n) — `?tal` stellt die Szene des Entwurfs beim Laden.
import * as THREE from 'three/webgpu';
import { Fn, attribute, uniform, vec3, float, mix, smoothstep, exp, max, min, pow, dot, normalize, length, positionWorld, cameraPosition,
  mx_fractal_noise_float, positionWorldDirection, output, select, abs, positionLocal, vec4, sin, clamp } from 'three/tsl';

const warte = () => new Promise((r) => { const t = () => (window.STUDIO && window.__phytoCore && window.__phytoCore.JAHRESLAUF ? r() : setTimeout(t, 100)); t(); });
await warte();
await window.STUDIO.steht;
const PC = window.__phytoCore, J = PC.JAHRESLAUF;
const { PARAMETER, BLUMEN, BAUMARTEN, BETA_R, werte, derive, build, lehren, phaenologie, bluete, blattFarbeBeere, halmFarbe, neuTrieb, duerrling, glatt,
  halmGeometrie, blumenGeometrie, bodenTag } = J;
const url = new URLSearchParams(location.search);
// DER RENDERER DER BÜHNE: der des Studios, gezeichnet durch EINE Kette mit der Ausgabe des Entwurfs — der Renderer der Welt trägt
// seine eigene Kurve und Blende (bild-himmel `_belichtung…`: toneMappingExposure je Takt, die Kurve der Uhr in seiner Tafel), mit ihr
// stand das erste Feld ganz weiß (Luma 255). Der Szenen-Pass trägt die Kantenglättung des Entwurfs (antialias: true = 4 Abtastungen),
// der Ausgabe-Knoten ACES mit Belichtung 0,92 und sRGB (renderer.toneMapping · toneMappingExposure · outputColorSpace des Entwurfs).
// `renderer` ist für den Text der Bühne derselbe Name wie im Entwurf: render · info · backend · domElement.
const R = window.STUDIO.buehne.renderer;
const uBelichtung = uniform(url.has('belichtung') ? +url.get('belichtung') : 0.92);
const { toneMapping: tonKurve, workingToColorSpace: zumSchirm } = THREE.TSL;
if (typeof tonKurve !== 'function' || typeof zumSchirm !== 'function' || typeof THREE.RenderPipeline !== 'function') throw new Error('tal.js: TSL toneMapping/workingToColorSpace oder RenderPipeline fehlt (r184-Bundle?)');
const kette = new THREE.RenderPipeline(R);
kette.outputColorTransform = false;
let szenePass = null; // steht mit der Szene (unten), die Kette zeichnet sie
const renderer = {
  render() { R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; if (R.getPixelRatio() !== 1) R.setPixelRatio(1); kette.render(); },
  get info() { return R.info; }, get backend() { return R.backend; }, get domElement() { return R.domElement; },
};

// ---- der Stand der Bühne (der Entwurf hält ihn als Namen der Seite; hier je Bau neu gesetzt) ----
let p = werte(), naehe = 1, B = null, S = null, D = null, tBau = 0, hKam = 0;
let Gl = null, gelGeo = null, strFarbe = null, strFall = null, halmMesh = null, blumMesh = null, halmMat = null, blumMat = null;
const baumMeshes = [];
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.08, 140000);
szenePass = THREE.TSL.pass(scene, camera, { samples: 4 });
kette.outputNode = vec4(zumSchirm(tonKurve(THREE.ACESFilmicToneMapping, uBelichtung, szenePass.rgb), THREE.SRGBColorSpace).rgb, 1.0);
let gier = url.has('gier') ? +url.get('gier') : 0, nick = url.has('nick') ? +url.get('nick') : -7;
function blick() { camera.position.set(0, hKam, 0); camera.rotation.set(nick * Math.PI / 180, -gier * Math.PI / 180, 0, 'YXZ'); }

// ---- Licht-Uniforms (aus dem Kern: Sonnenstand, Transmission) ----
const uSonne = uniform(new THREE.Vector3(0, 1, 0)), uSonnenFarbe = uniform(new THREE.Color(1, 1, 1));
const uBetaR = uniform(new THREE.Vector3(...BETA_R)), uBetaM = uniform(1e-5), uHM = uniform(p.aerosolHoehe), uHell = uniform(1);
const sonne = new THREE.DirectionalLight(0xffffff, 3.2);
sonne.castShadow = true; sonne.shadow.mapSize.set(4096, 4096);
Object.assign(sonne.shadow.camera, { left: -230, right: 230, top: 230, bottom: -230, near: 10, far: 4000 });
sonne.shadow.bias = -0.0002; sonne.shadow.normalBias = 0.03;
scene.add(sonne, sonne.target);
const himmelLicht = new THREE.HemisphereLight(0x9fb8e0, 0x3a3a26, 0.85);
scene.add(himmelLicht);

// ---- Gesetz Licht: Henyey-Greenstein-Phase (Mie-Vorwärtsstreuung im Dunst) ----
const phaseHG = Fn(([c, g]) => { const g2 = g.mul(g); return g2.oneMinus().div(pow(g2.add(1).sub(g.mul(c).mul(2)), 1.5).mul(12.566)); });
// ---- Gesetz Himmel: Rayleigh-Blau zum Zenit, Dunst-Weiß am Horizont (Weglänge ~ 1/sin h), Sonnen-Halo, Zirren ----
const himmelFarbe = Fn(([dir]) => {
  const y = max(dir.y, 0.0);
  const weg = float(1).div(y.add(0.035)).min(30.0);               // relative Luftmasse in Blickrichtung
  const rayleigh = vec3(0.07, 0.2, 0.62).mul(uHell);
  const dunst = vec3(0.64, 0.71, 0.8).mul(uHell);
  const t = float(1).sub(exp(weg.mul(-0.06)));                      // je länger der Weg, desto weißer
  let col = mix(rayleigh, dunst, t);
  const c = dot(dir, uSonne);
  col = col.add(vec3(uSonnenFarbe).mul(phaseHG(c, float(0.78)).mul(0.11).add(phaseHG(c, float(0.25)).mul(0.05))).mul(t.mul(0.7).add(0.3)));
  return col;
});
const zirren = Fn(([dir]) => {
  const y = max(dir.y, 0.0);
  const w = dir.xz.div(y.add(0.09));
  const q = vec3(w.x.mul(0.8).add(w.y.mul(0.6)), w.y.mul(0.8).sub(w.x.mul(0.6)), 0.3);
  const n = mx_fractal_noise_float(vec3(q.x.mul(0.3), q.y.mul(1.1), 0.3), 5, 2.1, 0.55);
  const fasern = mx_fractal_noise_float(vec3(q.x.mul(1.2), q.y.mul(7.0), 1.7), 3, 2.0, 0.5);
  const dichte = smoothstep(0.18, 0.6, n.add(fasern.mul(0.3))).mul(smoothstep(0.0, 0.25, y)).mul(0.4);
  return dichte;
});
scene.backgroundNode = Fn(() => {
  const dir = normalize(positionWorldDirection);
  const c = dot(dir, uSonne);
  let col = himmelFarbe(dir);
  const z = zirren(dir);
  col = mix(col, vec3(uSonnenFarbe).mul(uHell).mul(0.95).add(phaseHG(c, float(0.6)).mul(0.6)), z);
  col = col.add(vec3(uSonnenFarbe).mul(smoothstep(0.99997, 0.999995, c)).mul(60));
  return col;
})();
// ---- Gesetz Luftperspektive: Transmission T = exp(−∫β), Rayleigh (8 km) + Aerosol (H_M), Einstreuung = Himmel in Blickrichtung ----
const luftPerspektive = Fn(([farbe]) => {
  const v = positionWorld.sub(cameraPosition), dist = length(v), dir = v.div(dist);
  const y0 = cameraPosition.y, y1 = positionWorld.y, dy = y1.sub(y0);
  const dichte = (H) => { const a = exp(y0.negate().div(H)), b = exp(y1.negate().div(H)); return select(abs(dy).greaterThan(2.0), a.sub(b).mul(H).div(dy), a); };
  const tau = vec3(uBetaR).mul(dichte(float(8000))).add(uBetaM.mul(dichte(uHM)).mul(1.11)).mul(dist);
  const T = exp(tau.negate());
  const ein = himmelFarbe(normalize(vec3(dir.x, max(dir.y, 0.0).mul(0.5).add(0.005), dir.z)));
  return farbe.mul(T).add(ein.mul(T.oneMinus()));
});
const mitLuft = (m) => { m.outputNode = vec4(luftPerspektive(output.rgb), output.a); return m; };
// ---- Gesetz Durchleuchtung: Licht durch Blatt/Nadel (dünne Schicht, Vorwärtsstreuung zur Sonne hin) ----
const durchlicht = Fn(([albedo, staerke]) => {
  const V = normalize(positionWorld.sub(cameraPosition));
  return vec3(uSonnenFarbe).mul(albedo).mul(staerke).mul(pow(max(dot(V, uSonne), 1e-4), 4.0).mul(3.0).add(0.15));
});

// ---- Stoff: Boden (Wiese, Waldboden, Fels, Schnee, ferne Krone) aus den Ort-Gesetzen des Kerns ----
const bodenStoff = Fn(() => {
  const wald = attribute('aWald', 'float'), fels = attribute('aFels', 'float'), schnee = attribute('aSchnee', 'float');
  const gruen = attribute('aGruen', 'float'), welk = attribute('aWelk', 'float');
  const pw = positionWorld, dist = length(pw.sub(cameraPosition));
  const n1 = mx_fractal_noise_float(pw.xz.mul(0.011), 4, 2.0, 0.5);
  const n2 = mx_fractal_noise_float(pw.xz.mul(0.35), 3, 2.0, 0.5);
  const n3 = mx_fractal_noise_float(pw.xz.mul(4.0), 2, 2.0, 0.5);
  const wiesenGruen = mix(vec3(0.055, 0.1, 0.026), vec3(0.085, 0.12, 0.03), n2.mul(0.5).add(0.5));
  const stroh = vec3(0.2, 0.165, 0.09);
  const kahl = vec3(0.11, 0.085, 0.055);                                   // frisch ausgeapert: gelegtes Gras, Erde
  let wiese = mix(kahl, wiesenGruen, gruen.max(0.0));
  wiese = mix(wiese, stroh, welk.mul(0.85));
  wiese = wiese.mul(n3.mul(0.18).add(0.92)).mul(n2.mul(0.12).add(1.0));
  const waldBoden = vec3(0.04, 0.036, 0.024).mul(n2.mul(0.25).add(1));
  const krone = vec3(0.016, 0.03, 0.022).mul(n3.mul(0.35).add(n2.mul(0.25)).add(0.95));  // ferne Kronen als Fläche
  const fern = smoothstep(2800.0, 3800.0, dist);
  const unterWald = mix(waldBoden, krone, fern);
  const gestein = vec3(0.105, 0.1, 0.095).mul(n1.mul(0.35).add(1.0)).mul(sin(pw.y.mul(0.09).add(n1.mul(4.0))).mul(0.06).add(0.97)).mul(n3.mul(0.12).add(1));
  let c = mix(wiese, unterWald, wald);
  c = mix(c, gestein, fels);
  const schneeKante = smoothstep(0.35, 0.65, schnee.add(n2.mul(0.18)).add(n3.mul(0.05)));
  c = mix(c, vec3(0.86, 0.89, 0.93), schneeKante);
  return c;
});

// ---- Geometrien aus den Schichten ----
function geo(g, extra = {}) {
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.BufferAttribute(g.pos, 3));
  if (g.nor) G.setAttribute('normal', new THREE.BufferAttribute(g.nor, 3));
  for (const [k, [arr, n]] of Object.entries(extra)) G.setAttribute(k, new THREE.BufferAttribute(arr, n));
  G.setIndex(new THREE.BufferAttribute(g.idx, 1));
  return G;
}
// Bäume: je Art und Nähe EIN Zeichen-Aufruf
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V3 = new THREE.Vector3(), SK = new THREE.Vector3();
function nadelStoff(farbe) {
  const m = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.82, metalness: 0 }));
  const ao = attribute('aAo', 'float'), trV = attribute('aTriebV', 'float'), ton = attribute('aTon', 'vec3'), trI = attribute('aTrieb', 'float');
  const rinde = vec3(0.09, 0.075, 0.06);
  const nadel = vec3(...farbe).mul(ton);
  const trieb = mix(nadel, vec3(0.075, 0.13, 0.04), trI.mul(max(trV, 0.0)).mul(0.4));
  const alb = select(trV.lessThan(-0.5), rinde, trieb);
  m.colorNode = alb.mul(mix(float(0.3), float(1.0), ao));
  m.emissiveNode = durchlicht(alb, ao.mul(0.55));
  return m;
}
function baumMesh(gest, liste, mat, schatten) {
  const G = geo(gest, { aAo: [gest.ao, 1], aTriebV: [gest.trieb, 1] });
  const n = liste.length, ton = new Float32Array(n * 3), trieb = new Float32Array(n);
  const mesh = new THREE.InstancedMesh(G, mat, Math.max(n, 1)); mesh.count = n;
  for (let i = 0; i < n; i++) {
    const e = liste[i]; E.set(e[6], e[5], e[6] * 0.7); Q.setFromEuler(E); SK.set(e[3] * e[4], e[3], e[3] * e[4]);
    M4.compose(V3.set(e[0], e[1], e[2]), Q, SK); mesh.setMatrixAt(i, M4);
    ton[i * 3] = e[7]; ton[i * 3 + 1] = e[8]; ton[i * 3 + 2] = e[9];
  }
  G.setAttribute('aTon', new THREE.InstancedBufferAttribute(ton, 3));
  G.setAttribute('aTrieb', new THREE.InstancedBufferAttribute(trieb, 1));
  mesh.castShadow = schatten; mesh.receiveShadow = true; mesh.frustumCulled = false;
  mesh.userData.liste = liste; scene.add(mesh); baumMeshes.push(mesh); return mesh;
}
function setzeMesh(alt, g, mat) {
  if (alt) { scene.remove(alt); alt.geometry.dispose(); }
  const G = geo(g, { color: [g.farbe, 3] }), m = new THREE.Mesh(G, mat);
  m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m;
}

// ---- DER BAU: die Gestalt der Szene aus dem Kern (der Entwurf baut sie beim Laden der Seite; die Bühne je Ruf, dieselbe Folge) ----
function aufbauen(neuP, neuNaehe) {
  abraeumen();
  p = neuP; naehe = neuNaehe;
  const t0 = performance.now();
  B = build(p, naehe); S = B.schichten; D = B.d;
  tBau = performance.now() - t0;
  hKam = D.hoehe(0, 0, 0.05) + 1.65;
  uHM.value = p.aerosolHoehe;
  blick();
  // Gelände
  Gl = S.gelaende;
  gelGeo = geo(Gl, { aWald: [Gl.wald, 1], aFels: [Gl.fels, 1], aSchnee: [new Float32Array(Gl.wald.length), 1], aGruen: [new Float32Array(Gl.wald.length), 1], aWelk: [new Float32Array(Gl.wald.length), 1] });
  const gelMat = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.95, metalness: 0 }));
  gelMat.colorNode = bodenStoff();
  gelMat.roughnessNode = mix(float(0.95), float(0.55), attribute('aSchnee', 'float'));
  const gelaende = new THREE.Mesh(gelGeo, gelMat); gelaende.receiveShadow = true; gelaende.castShadow = true; gelaende.frustumCulled = false;
  scene.add(gelaende);
  // Bäume
  for (const art of ['tanne', 'hemlock']) {
    const mat = nadelStoff(BAUMARTEN[art].farbe);
    for (let lod = 0; lod < 3; lod++) baumMesh(S.baumGestalt[art][lod], S.baeume[art][lod], mat, lod < 2);
  }
  const snagMat = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.7, color: new THREE.Color(0.32, 0.3, 0.27) }));
  snagMat.colorNode = vec3(0.3, 0.285, 0.26).mul(mx_fractal_noise_float(positionLocal.mul(vec3(30, 2, 30)), 2, 2, 0.5).mul(0.25).add(1));
  baumMesh(duerrling(p.saat + 5), S.baeume.snag, snagMat, true);
  // Sträucher (Heidelbeere): Farbe und Laubfall je Strauch aus der Phänologie
  const stG = S.strauchGestalt, nSt = Math.max(S.straeucher.length, 1);
  const strGeo = geo(stG, { aAo: [stG.ao, 1], aZuf: [stG.zuf, 1] });
  strFarbe = new THREE.InstancedBufferAttribute(new Float32Array(nSt * 3), 3); strFall = new THREE.InstancedBufferAttribute(new Float32Array(nSt), 1);
  strGeo.setAttribute('aBlatt', strFarbe); strGeo.setAttribute('aFall', strFall);
  const strMat = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.7, side: THREE.DoubleSide }));
  {
    const ao = attribute('aAo', 'float'), alb = attribute('aBlatt', 'vec3');
    strMat.colorNode = alb.mul(mix(float(0.45), float(1), ao));
    strMat.positionNode = select(attribute('aZuf', 'float').lessThan(attribute('aFall', 'float')), vec3(0, -0.02, 0), positionLocal);
    strMat.emissiveNode = durchlicht(alb, ao.mul(1.1));
  }
  const strMesh = new THREE.InstancedMesh(strGeo, strMat, nSt); strMesh.count = S.straeucher.length;
  S.straeucher.forEach((e, i) => { E.set(0, e[4], 0); Q.setFromEuler(E); SK.set(e[3] * 1.1, e[3], e[3] * 1.1); M4.compose(V3.set(e[0], e[1], e[2]), Q, SK); strMesh.setMatrixAt(i, M4); });
  strMesh.castShadow = true; strMesh.receiveShadow = true; strMesh.frustumCulled = false; scene.add(strMesh);
  // Blöcke (Andesit mit Flechten)
  const blockMat = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.9 }));
  {
    const pw = positionWorld;
    const flechte = smoothstep(0.15, 0.45, mx_fractal_noise_float(pw.mul(2.2), 3, 2, 0.5)).mul(smoothstep(-0.2, 0.6, positionLocal.y));
    const korn = mx_fractal_noise_float(pw.mul(14.0), 2, 2, 0.5);
    blockMat.colorNode = mix(vec3(0.13, 0.125, 0.12), vec3(0.32, 0.31, 0.2), flechte.mul(0.6)).mul(korn.mul(0.15).add(1));
  }
  for (let v = 0; v < 4; v++) {
    const L = S.bloecke.filter((b) => b[5] === v); if (!L.length) continue;
    const G = geo(S.blockGestalt[v]); G.computeVertexNormals();
    const mesh = new THREE.InstancedMesh(G, blockMat, L.length);
    L.forEach((e, i) => { E.set(0.2 * Math.sin(e[4] * 3), e[4], 0.15 * Math.cos(e[4] * 5)); Q.setFromEuler(E); SK.set(e[3], e[3], e[3]); M4.compose(V3.set(e[0], e[1] - e[3] * 0.25, e[2]), Q, SK); mesh.setMatrixAt(i, M4); });
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  }
  // Halme und Blumen: Geometrie je Tag aus dem Kern
  halmMat = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.75, side: THREE.DoubleSide }));
  halmMat.colorNode = attribute('color', 'vec3');
  halmMat.emissiveNode = durchlicht(attribute('color', 'vec3'), float(0.8));
  blumMat = mitLuft(new THREE.MeshStandardNodeMaterial({ roughness: 0.6, side: THREE.DoubleSide }));
  blumMat.colorNode = attribute('color', 'vec3');
  blumMat.emissiveNode = durchlicht(attribute('color', 'vec3'), float(0.6));
  halmMesh = null; blumMesh = null;
}
// der alte Bau geht ganz: Geometrie und Stoff jedes Meshes (Sonne und Himmelslicht bleiben)
function abraeumen() {
  for (const o of scene.children.slice()) {
    if (o === sonne || o === sonne.target || o === himmelLicht) continue;
    scene.remove(o); o.geometry?.dispose(); o.material?.dispose?.();
  }
  baumMeshes.length = 0;
}

// ---- der Tag: alles, was vom Jahreslauf abhängt, rechnet der Kern neu ----
const DATUM = (t) => new Date(Date.UTC(2026, 0, t)).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', timeZone: 'UTC' });
function setzeTag(tag, stunde) {
  p.tag = tag; p.stunde = stunde; D = derive(p);
  // Sonne
  const sd = D.sonnenRichtung, sf = D.sonnenFarbe;
  uSonne.value.set(sd[0], sd[1], sd[2]);
  const hoch = Math.max(sd[1], 0);
  uHell.value = 0.35 + 0.65 * Math.min(1, hoch * 3.2);
  uSonnenFarbe.value.setRGB(sf[0], sf[1], sf[2]);
  uBetaM.value = D.betaMie * Math.exp(p.hoeheKamera / p.aerosolHoehe);
  sonne.color.setRGB(sf[0], sf[1], sf[2]); sonne.intensity = 3.4 * Math.min(1, hoch * 6);
  himmelLicht.intensity = 0.55 + 0.45 * uHell.value;
  sonne.target.position.set(0, hKam - 40, -170);
  sonne.position.set(sd[0] * 1500, hKam - 40 + sd[1] * 1500, -170 + sd[2] * 1500);
  // Boden-Haut
  const bt = bodenTag(p, D, Gl, tag);
  gelGeo.attributes.aSchnee.array.set(bt.schnee); gelGeo.attributes.aGruen.array.set(bt.gruen); gelGeo.attributes.aWelk.array.set(bt.welk);
  for (const k of ['aSchnee', 'aGruen', 'aWelk']) gelGeo.attributes[k].needsUpdate = true;
  // Maitrieb je Baum
  for (const m of baumMeshes) { const L = m.userData.liste, a = m.geometry.attributes.aTrieb; for (let i = 0; i < L.length; i++) a.array[i] = neuTrieb(tag, L[i][10]); a.needsUpdate = true; }
  // Sträucher
  S.straeucher.forEach((e, i) => {
    const ph = phaenologie(p, tag, { z: e[7], aus: e[5], ein: e[8], g21: D.g21An(e[7]) }, D);
    const c = blattFarbeBeere(ph, e[6]); strFarbe.array.set(c, i * 3);
    strFall.array[i] = Math.max(ph.fall, 1 - glatt(6, 26, ph.seit), ph.schnee);
  });
  strFarbe.needsUpdate = true; strFall.needsUpdate = true;
  halmMesh = setzeMesh(halmMesh, halmGeometrie(p, D, S.wiese.halme, tag), halmMat);
  blumMesh = setzeMesh(blumMesh, blumenGeometrie(p, D, S.wiese.orte, tag), blumMat);
  // Beschriftung
  const st = phaenologie(p, tag, { z: hKam, aus: D.schneeAn(hKam)[0], ein: D.schneeAn(hKam)[1] }, D);
  const offen = BLUMEN.map((a) => [a, bluete(a, st.seit).offen]).sort((a, b) => b[1] - a[1])[0];
  document.getElementById('datum').textContent = DATUM(tag) + ', ' + Math.floor(stunde) + ':' + String(Math.round((stunde % 1) * 60)).padStart(2, '0');
  document.getElementById('phase').textContent = st.schnee > 0.5 ? 'Schneedecke (' + Math.round(D.schneeAn(hKam)[2]) + ' mm SWE Spitze)' : offen[1] > 0.3 ? 'Blüte: ' + offen[0].art.split(' (')[1].replace(')', '') + ' · ' + Math.round(st.seit) + ' Tage nach Ausaperung' : st.rot > 0.3 ? 'Herbstfärbung der Heidelbeere' : 'Tag ' + Math.round(st.seit) + ' nach Ausaperung';
  zeichne();
}

// ---- Zeichnen auf Abruf (die Seite rechnet nur, wenn sich etwas ändert und sie sichtbar ist) ----
let ms = 0;
function zeichne() {
  if (document.hidden) return;
  const a = performance.now(); renderer.render(scene, camera); ms = performance.now() - a;
  const inf = renderer.info.render;
  document.getElementById('kosten').textContent = `${(inf.triangles / 1e6).toFixed(2)} Mio. Dreiecke · ${inf.drawCalls ?? inf.calls} Zeichen-Aufrufe · Bau ${(tBau / 1000).toFixed(1)} s · lehren ${lehren(p).filter((l) => l.wahr).length}/${lehren(p).length}`;
}
// Messen: n Bilder hintereinander, GPU-Warteschlange abgewartet
async function messen(n = 40) {
  const dev = renderer.backend.device; const a = performance.now();
  for (let i = 0; i < n; i++) { renderer.render(scene, camera); if (dev) await dev.queue.onSubmittedWorkDone(); else await new Promise(requestAnimationFrame); }
  return (performance.now() - a) / n;
}

// ---- DIE BÜHNE IM STUDIO: der Jahreslauf zeichnet auf dem Renderer des Studios, solange er steht (der Takt der Hülle ruht) ----
// Die Ausgabe des Entwurfs (WebGPURenderer({ antialias: true, logarithmicDepthBuffer: true }), ACES, Belichtung 0,92, sRGB,
// PCFSoftShadowMap) legt die Bühne an den Renderer des Studios und gibt beim Abschalten seine eigene zurück. Das UI des Entwurfs
// (Datum, Phase, Tag, Stunde, Kosten) steht über dem Bild, das Feld des Studios tritt solange zurück.
let alt = null;
const UI_HTML = '<div><b id="datum">—</b> · <span id="phase"></span></div>' +
  '<div>Tag <input id="tag" type="range" min="1" max="365" step="1"> Stunde <input id="stunde" type="range" min="5" max="20" step="0.1" style="width:140px"></div>' +
  '<div class="zahl" id="kosten">baut …</div>';
function anschalten() {
  if (alt) return;
  const ui = document.getElementById('ui'), kostenHuelle = document.getElementById('kosten');
  alt = { sm: R.shadowMap.enabled, st: R.shadowMap.type, pr: R.getPixelRatio(), ld: R.logarithmicDepthBuffer, ar: R.info.autoReset, ui, uiDisplay: ui ? ui.style.display : '', kostenHuelle };
  R.setAnimationLoop(null);
  if (ui) ui.style.display = 'none';
  if (kostenHuelle) kostenHuelle.id = 'kostenHuelle';
  const el = document.createElement('div'); el.id = 'talUi';
  el.style.cssText = 'position:fixed;left:18px;bottom:14px;z-index:400;color:#f2f0ea;font:13px/1.45 system-ui,sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.8);user-select:none';
  el.innerHTML = UI_HTML; document.body.appendChild(el);
  if (url.has('still')) el.style.display = 'none';
  const tagEl = document.getElementById('tag'), stdEl = document.getElementById('stunde');
  let wartet = 0; const neu = () => { clearTimeout(wartet); wartet = setTimeout(() => setzeTag(+tagEl.value, +stdEl.value), 60); };
  tagEl.oninput = neu; stdEl.oninput = neu;
  R.logarithmicDepthBuffer = true; // die Tiefe des Entwurfs (0,08 m … 140 km): die Stoffe der Bühne bauen danach
  R.info.autoReset = true;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.setPixelRatio(1);
}
function abschalten() {
  if (!alt) return;
  abraeumen();
  document.getElementById('talUi')?.remove();
  if (alt.kostenHuelle) alt.kostenHuelle.id = 'kosten';
  if (alt.ui) alt.ui.style.display = alt.uiDisplay;
  R.shadowMap.enabled = alt.sm; R.shadowMap.type = alt.st; R.logarithmicDepthBuffer = alt.ld; R.info.autoReset = alt.ar;
  R.setPixelRatio(alt.pr); R.setSize(innerWidth, innerHeight);
  alt = null;
  R.setAnimationLoop(() => window.STUDIO.schritt && window.STUDIO.schritt(1 / 60));
}
function groesse(w, h) { R.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
// die Parameter: welt (die Eingänge der Welt beim Namen, phyto-jahr `jahreslaufParameter`) oder die Namen des Gesetzbuchs
// (JAHRESLAUF.PARAMETER, wie die Adresse des Entwurfs ?tag=…&stunde=…); gier · nick die Kamera des Entwurfs (Grad), naehe die Dichte
function parameter(o) {
  const ueber = {};
  for (const q of PARAMETER) if (url.has(q.name)) ueber[q.name] = +url.get(q.name);
  const P = o.welt ? PC.jahreslaufParameter(o.welt) : werte(ueber);
  for (const q of PARAMETER) if (o[q.name] != null) P[q.name] = o[q.name];
  return P;
}
let gebaut = null; // der Schlüssel des stehenden Baus: was nicht vom Tag abhängt (alles außer tag und stunde) und die Nähe
async function stellen(o) {
  const P = parameter(o), nae = o.naehe != null ? o.naehe : url.has('naehe') ? +url.get('naehe') : 1;
  if (o.gier != null) gier = o.gier;
  if (o.nick != null) nick = o.nick;
  const schluessel = JSON.stringify(Object.assign({}, P, { tag: 0, stunde: 0 })) + '|' + nae;
  if (schluessel !== gebaut || !B) { aufbauen(P, nae); gebaut = schluessel; } else { p.tag = P.tag; p.stunde = P.stunde; }
  blick();
  setzeTag(P.tag, P.stunde);
  await R.compileAsync(scene, camera);
}
function stand() {
  const st = phaenologie(p, p.tag, { z: hKam, aus: D.schneeAn(hKam)[0], ein: D.schneeAn(hKam)[1] }, D);
  return { tag: p.tag, stunde: p.stunde, saat: p.saat, datum: document.getElementById('datum').textContent, phase: document.getElementById('phase').textContent,
    ausaperung: +D.schneeAn(hKam)[0].toFixed(1), einschneien: +D.schneeAn(hKam)[1].toFixed(1), schnee: +st.schnee.toFixed(3), gruen: +st.gruen.toFixed(3),
    sonne: { el: +(D.sonne.el * 180 / Math.PI).toFixed(2), az: +(D.sonne.az * 180 / Math.PI).toFixed(2) }, bauS: +(tBau / 1000).toFixed(2), naehe,
    lehren: lehren(p).filter((l) => l.wahr).length + '/' + lehren(p).length };
}
window.talBuehne = async function (o = {}) {
  if (o.aus) { abschalten(); return 'aus'; }
  anschalten(); groesse(o.w || innerWidth, o.h || innerHeight);
  await stellen(o); zeichne();
  return stand();
};
window.talTag = (tag, stunde = p.stunde) => { setzeTag(tag, stunde); return stand(); };
// EIN Feld der Bühne (w × h wie der Entwurf speichert: 1920 × 1080, Pixelverhältnis 1) — es liegt als Bild unter seinem Platz i
window.__talFelder = [];
window.talFeld = async function (i, o = {}, w = 1920, h = 1080) {
  anschalten(); groesse(w, h);
  await stellen(o);
  zeichne(); await new Promise((r) => setTimeout(r, 60)); zeichne();
  const blob = await new Promise((r) => renderer.domElement.toBlob(r, 'image/png'));
  const s = stand();
  window.__talFelder[i] = { blob, text: (o.titel ? o.titel + ' · ' : '') + s.datum + ' · ' + s.phase + ' · Saat ' + s.saat + ' · Studio terrain (Kern phyto-jahr JAHRESLAUF)' };
  return Object.assign({ i, laenge: blob.size }, s);
};
// DAS BLATT: die liegenden Felder 0 … n−1 und optional das Zielbild daneben, je Feld fw × fh, in Spalten; Beschriftung unten links
window.talBild = async function (o) {
  const fw = o.fw || 1920, fh = o.fh || 1080, sp = o.spalten || 2, felder = window.__talFelder.slice(0, o.n).map((f) => ({ blob: f.blob, text: f.text }));
  if (o.neben) felder.push({ blob: await (await fetch(o.neben)).blob(), text: 'Zielbild ' + o.neben.split('/').slice(-3).join('/') + ' (Entwurf, eigener Renderer)' });
  for (const f of felder) f.img = await createImageBitmap(f.blob);
  const zeilen = Math.ceil(felder.length / sp), c = document.createElement('canvas'); c.width = fw * Math.min(sp, felder.length); c.height = fh * zeilen;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  felder.forEach((f, i) => { const x = (i % sp) * fw, y = Math.floor(i / sp) * fh; g.drawImage(f.img, x, y, fw, fh); g.font = Math.round(fh / 40) + 'px monospace'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, y + fh - fh / 26, fw, fh / 26); g.fillStyle = '#f0e6d0'; g.fillText(f.text, x + 8, y + fh - fh / 90); });
  const bl = await new Promise((r) => c.toBlob(r, 'image/png'));
  window.__talBlatt = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(bl); });
  return { laenge: window.__talBlatt.length, breite: c.width, hoehe: c.height };
};
window.talStueck = (i, n) => window.__talBlatt.slice(i * n, (i + 1) * n);
// DER VERGLEICH mit dem Zielbild (Feld i gegen das Bild unter neben, gleiche Größe): mittlere Abweichung je Kanal in 1/255, der Anteil
// der Pixel mit mehr als 8/255 und mehr als 24/255 im größten Kanal, die mittlere Helligkeit beider — ganz und je Bilddrittel (Himmel ·
// Tal · Wiese von oben nach unten)
window.talVergleich = async function (i, neben) {
  const a = await createImageBitmap(window.__talFelder[i].blob), b = await createImageBitmap(await (await fetch(neben)).blob());
  const w = b.width, h = b.height, lies = (bm) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(bm, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const A = lies(a), Bd = lies(b);
  const teil = (y0, y1) => { let s = [0, 0, 0], u8 = 0, u24 = 0, hA = 0, hB = 0, n = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; let m = 0; for (let c = 0; c < 3; c++) { const d = Math.abs(A[k + c] - Bd[k + c]); s[c] += d; if (d > m) m = d; } if (m > 8) u8++; if (m > 24) u24++; hA += A[k] + A[k + 1] + A[k + 2]; hB += Bd[k] + Bd[k + 1] + Bd[k + 2]; n++; }
    return { mittel: [+(s[0] / n).toFixed(2), +(s[1] / n).toFixed(2), +(s[2] / n).toFixed(2)], ueber8: +(100 * u8 / n).toFixed(2), ueber24: +(100 * u24 / n).toFixed(2), hellStudio: +(hA / n / 3).toFixed(2), hellZiel: +(hB / n / 3).toFixed(2) }; };
  return { breite: w, hoehe: h, ganz: teil(0, h), oben: teil(0, Math.floor(h / 3)), mitte: teil(Math.floor(h / 3), Math.floor(2 * h / 3)), unten: teil(Math.floor(2 * h / 3), h) };
};
// DIE KOSTEN am Schirm: Dreiecke und Aufrufe des Bilds (Schattenpass eingeschlossen), ms je Bild bis die GPU fertig ist, je Schicht
// die Dreiecke und Instanzen — und was die Entfernung trägt (die Nähe-Bänder der Bäume, der nahe Keil der Halme und Blumen)
window.talKosten = async function (n = 20) {
  const info = R.info; info.autoReset = true; zeichne();
  const dreiecke = info.render.triangles, aufrufe = info.render.drawCalls ?? info.render.calls;
  const msJeBild = await messen(n);
  const tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
  const schichten = {};
  for (const o of scene.children) {
    if (!o.isMesh) continue;
    const k = o.userData.liste ? 'baum' : o === halmMesh ? 'halme' : o === blumMesh ? 'blumen' : o.geometry === gelGeo ? 'gelaende' : o.isInstancedMesh ? (o.geometry.attributes.aBlatt ? 'straeucher' : 'bloecke') : 'sonst';
    const z = schichten[k] || (schichten[k] = { dreiecke: 0, instanzen: 0, aufrufe: 0 });
    const ni = o.isInstancedMesh ? o.count : 1; z.dreiecke += tri(o.geometry) * ni; z.instanzen += o.isInstancedMesh ? ni : 0; z.aufrufe++;
  }
  const baeume = ['tanne', 'hemlock'].map((a) => S.baeume[a].map((l) => l.length));
  return { dreiecke, aufrufe, msJeBild: +msJeBild.toFixed(2), breite: renderer.domElement.width, hoehe: renderer.domElement.height, schichten,
    baumBaender: { tanne: baeume[0], hemlock: baeume[1], snag: S.baeume.snag.length, grenzenM: [[0, 115], [115, 800], [800, 3800]] },
    gelaende: { NT: Gl.NT, NR: Gl.NR, r1: 70000 }, halme: S.wiese.halme.length, wieseBisM: 42 };
};
if (url.has('tal')) window.talBuehne({});
