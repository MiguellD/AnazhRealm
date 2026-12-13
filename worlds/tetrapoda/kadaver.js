// DIE BÜHNE DES ZERFALLS (einbau6 13.12., D4/Leib) — der freie Entwurf artifacts/entwurf/zerfall ist das Tier-Studio: das Gesetzbuch
// GEZOGEN im Kern (tetrapoda-core.js ZERFALL zwischen den Marken des Saugers: Leib, Fell, Megyesi je Region, Madenmasse, Käfer,
// Gerippe, Boden, Krümel, Streu), hier seine Bühne WORTGLEICH aus dem Entwurf (index.html nach KERN-ENDE: Licht, Stoffe, Aufbau,
// Linse) auf dem Renderer des Studios — geändert nur der Rahmen: der Renderer und die Szene gehören dem Studio, die Tonkurve und
// Belichtung des Entwurfs (ACES, sRGB) trägt der Ausgabe-Knoten, die Adresse kommt über setzen() statt über location.search.
// Erzeugt aus dem Entwurf (die Bühne ist sein Text: ein neuer Wurf zieht sie neu), Rahmen und Griffe unten.
// Griffe: kadaverBuehne(p) · kadaverBuehne({aus: true}) · kadaverFeld(i, p, w, h) · kadaverBild(o) · kadaverVergleich(i, neben) · kadaverMessen(n) · kadaverStueck(i, n)
import * as THREE from 'three/webgpu';
import { Fn, attribute, uniform, float, vec2, vec3, vec4, mix, smoothstep, clamp, saturate, abs, max, pow, exp, dot, normalize, length, fract,
  positionWorld, normalWorld, cameraPosition, uv, instancedBufferAttribute, mx_noise_float, mx_fractal_noise_float, mx_worley_noise_float,
  pass, screenUV, screenSize, perspectiveDepthToViewZ, hash, oneMinus, sin, frontFacing, cross, cameraViewMatrix, mx_worley_noise_vec2 } from 'three/tsl';

const warte = () => new Promise((r) => { const t = () => (window.STUDIO && window.renderer && window.__tetrapodaCore ? r() : setTimeout(t, 100)); t(); });
await warte();
await window.STUDIO.steht;
const Z = window.__tetrapodaCore.ZERFALL;
const { derive, build, PARAMETER, leibPunkt, glatt, mischen } = Z;
const renderer = window.renderer;
const such = new URLSearchParams(location.search);
let P = Z.szene(), NAEHE = 0;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
const camera = new THREE.PerspectiveCamera(27, 16 / 9, 0.05, 20);
const KAM0 = { pos: new THREE.Vector3(0.05, 0.66, 0.31), ziel: new THREE.Vector3(0.01, 0.02, 0.01) }, KAM = { pos: KAM0.pos.clone(), ziel: KAM0.ziel.clone() };
camera.position.copy(KAM.pos); camera.lookAt(KAM.ziel);
// ---- Licht: tiefe Abendsonne durch Unterwuchs (Sonnenflecken), Himmel durch das Kronendach ----
const SONNE = new THREE.Vector3(-2.2, 1.25, 0.55).normalize(); // ~29° Höhe, von links, streifend
const sonne = new THREE.SpotLight(new THREE.Color(1.0, 0.8, 0.6), 7.5, 0, 0.19, 0.0, 0);
sonne.position.copy(SONNE.clone().multiplyScalar(3.2)).add(new THREE.Vector3(0.0, 0, 0));
sonne.target.position.set(0, 0, 0);
sonne.castShadow = true;
sonne.shadow.mapSize.set(4096, 4096);
sonne.shadow.camera.near = 2.0; sonne.shadow.camera.far = 4.6;
sonne.shadow.bias = -0.00004; sonne.shadow.normalBias = 0.0004; sonne.shadow.radius = 2.5;
scene.add(sonne, sonne.target);
const U = {
  fleckSkala: uniform(2 * 3.2 * Math.tan(0.19)), halbschatten: uniform(0.06),
  gruen: uniform(0), marmor: uniform(0), dunkel: uniform(0), insel: uniform(0), inselR: uniform(0.05),
  sonneRichtung: uniform(SONNE.clone()), sonneFarbe: uniform(new THREE.Color(1.0, 0.8, 0.6)), sonneStaerke: uniform(7.5),
  fokus: uniform(0.7), belichtung: uniform(parseFloat(such.get('belichtung') || '1.0')), cocSkala: uniform(1), near: uniform(camera.near), far: uniform(camera.far),
  lichtR: uniform(0.17), fellRot: uniform(0), fellGrau: uniform(0), nass: uniform(0), purge: uniform(0), purgeP: uniform(new THREE.Vector3()), purgeR: uniform(0.02),
};
// Gesetz: Sonnenflecken sind Lochkamera-Bilder der Sonnenscheibe (0.53°) — Rand-Halbschatten = H·tan(0.53°)
const kronenLuecken = Fn(([lc]) => {
  const p = lc.xy.sub(0.5).mul(U.fleckSkala);
  // die Kronenlücke ist so groß wie der Baumabstand es will — gewählt passend zum Tier (Bildausschnitt), Rand weich (Kronen sind nicht scharf)
  const weich = U.lichtR.sub(0.17).mul(0.3);
  const lichtung = oneMinus(smoothstep(U.lichtR.sub(U.halbschatten.mul(0.5)).sub(weich), U.lichtR.add(U.halbschatten.mul(0.5)).add(weich), length(p.sub(vec2(0.0, -0.01)).mul(vec2(1.0, 1.1)))));
  const z1 = mx_worley_noise_float(p.mul(9.0).add(vec2(3.1, 1.7)));
  const z2 = mx_worley_noise_float(p.mul(17.0).add(vec2(8.3, 4.2)));
  const f1 = oneMinus(smoothstep(float(0.18), float(0.18).add(U.halbschatten.mul(9.0)), z1)).mul(0.55);
  const f2 = oneMinus(smoothstep(float(0.16), float(0.16).add(U.halbschatten.mul(17.0)), z2)).mul(0.3);
  const s = max(lichtung, max(f1, f2));
  return mix(vec3(0.045, 0.06, 0.035), vec3(1.0), s);
});
sonne.colorNode = kronenLuecken;
const himmel = new THREE.HemisphereLight(new THREE.Color(0.5, 0.62, 0.72), new THREE.Color(0.1, 0.075, 0.05), 0.8);
scene.add(himmel);

// Umgebung fürs Spiegeln: Kronendach mit Lücken über, Stämme am Horizont
{
  const umwelt = new THREE.Scene();
  const mat = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide });
  mat.colorNode = Fn(() => {
    const d = normalize(positionWorld);
    const laub = mx_fractal_noise_float(d.mul(7.0), 4, 2.0, 0.5);
    const luecke = smoothstep(0.08, 0.3, laub).mul(smoothstep(0.1, 0.6, d.y));
    const himmelF = vec3(0.75, 0.85, 1.0).mul(1.6);
    const blatt = vec3(0.025, 0.05, 0.02);
    const stamm = vec3(0.03, 0.026, 0.022);
    const oben = mix(blatt, himmelF, luecke);
    const c = mix(stamm, oben, smoothstep(-0.05, 0.25, d.y));
    const sonnenScheibe = smoothstep(0.995, 0.999, dot(d, U.sonneRichtung)).mul(40.0);
    return c.add(vec3(1.0, 0.75, 0.5).mul(sonnenScheibe));
  })();
  umwelt.add(new THREE.Mesh(new THREE.SphereGeometry(10, 64, 32), mat));
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(umwelt, 0.0).texture;
  scene.environmentIntensity = 0.45;
}

// ---- Stoffe ----
// Gesetz: Melanin — Eumelanin (dunkel) ↔ Phäomelanin (hell-gelblich) entlang des Fell-Tons
function fellFarbe(t) { // reine Knoten-Funktion: ein Fn ohne Layout, von zwei Stoffen mit verschiedenen Eingängen gerufen, lieferte Schwarz
  // drei Kleider des Wildschweins: Frischling gestreift · Überläufer rotbraun (Phäomelanin) · Adult schwarzgrau (Eumelanin, Grannen mit hellen Spitzen)
  const dunkel = mix(mix(vec3(0.024, 0.018, 0.014), vec3(0.03, 0.016, 0.009), U.fellRot), vec3(0.014, 0.012, 0.011), U.fellGrau);
  // Überläufer: das Jugendkleid ist rotbraun bis kastanienbraun, nicht orange (Phäomelanin gemischt mit Eumelanin, Briedermann 1990)
  const mittel = mix(mix(vec3(0.15, 0.115, 0.082), vec3(0.1, 0.062, 0.038), U.fellRot), vec3(0.052, 0.046, 0.04), U.fellGrau);
  const hell = mix(mix(vec3(0.56, 0.49, 0.39), vec3(0.26, 0.165, 0.1), U.fellRot), vec3(0.2, 0.185, 0.165), U.fellGrau);
  return mix(mix(dunkel, mittel, smoothstep(0.0, 0.45, t)), hell, smoothstep(0.42, 0.95, t));
}
// Gesetz: Verwesungsfarbe — Sulfhämoglobin färbt den Bauch grün, Marmorierung entlang der Venen, dann Nachdunkeln
function verwesung(farbe, luv) {
  const du = luv.x.sub(0.4).div(0.2); // kein pow() mit negativer Basis: in WGSL NaN
  const bauch = smoothstep(0.45, 0.85, luv.y).mul(exp(du.mul(du).negate()));
  const gruenTon = vec3(0.13, 0.15, 0.07);
  const venen = smoothstep(0.42, 0.5, abs(mx_noise_float(vec3(luv.mul(vec2(40.0, 26.0)), 1.3)))).oneMinus();
  let c = mix(farbe, gruenTon, U.gruen.mul(bauch).mul(0.7));
  c = mix(c, vec3(0.05, 0.06, 0.04), U.marmor.mul(venen).mul(0.5));
  return mix(c, c.mul(vec3(0.42, 0.36, 0.3)), U.dunkel);
}
// Gesetz: Licht durch dünnen Knorpel (Ohr) — Rückstreuung, gerötet durch Hämoglobin
function durchscheinen(n) {
  const hinter = saturate(dot(n, U.sonneRichtung).negate().add(0.25));
  return vec3(0.85, 0.32, 0.18).mul(hinter).mul(U.sonneStaerke).mul(0.03);
}
// Gesetz: Suhlschlamm — Lehm trocknet hell und matt (Kruste mit Schwundrissen), wo er noch feucht ist, dunkel
function schlammFarbe() {
  const p = positionWorld;
  const feucht = smoothstep(0.15, 0.6, mx_fractal_noise_float(p.mul(22.0), 3, 2.0, 0.5).mul(0.5).add(0.5));
  const riss = smoothstep(0.02, 0.07, mx_worley_noise_float(p.mul(160.0)));
  const korn = mx_noise_float(p.mul(900.0)).mul(0.12).add(1.0);
  return mix(vec3(0.105, 0.088, 0.066), vec3(0.045, 0.035, 0.025), feucht).mul(mix(float(0.45), float(1.0), riss)).mul(korn);
}
function leibStoff(offen, doppel) {
  const ton = attribute('ton', 'float'), stoff = attribute('stoff', 'float'), luv = attribute('luv', 'vec2'), ao = attribute('ao', 'float'), schl = attribute('schlamm', 'float');
  const m = new THREE.MeshPhysicalNodeMaterial(doppel ? { side: THREE.DoubleSide } : {});
  // Unterwolle des Adulten: fein, kraus, graubraun — zwischen den Borsten sieht man sie, nicht die Haut
  const wolle = mix(vec3(0.022, 0.019, 0.016), vec3(0.08, 0.066, 0.053), smoothstep(0.12, 0.42, ton)).mul(mx_noise_float(positionWorld.mul(700.0)).mul(0.25).add(0.85));
  const haut = verwesung(mix(fellFarbe(ton).mul(0.7), wolle, U.fellGrau.mul(0.85)), luv);
  const s = stoff;
  let basis = s.lessThan(0.5).select(haut, s.lessThan(1.5).select(vec3(0.075, 0.062, 0.055), s.lessThan(2.5).select(vec3(0.1, 0.07, 0.066),
    s.lessThan(3.5).select(vec3(0.3, 0.25, 0.23), s.lessThan(4.5).select(vec3(0.018, 0.014, 0.012), s.lessThan(5.5).select(vec3(0.07, 0.05, 0.045), haut))))));
  const schlS = schl.mul(oneMinus(smoothstep(2.5, 2.6, s)));
  basis = mix(basis, verwesung(schlammFarbe(), luv), schlS);
  let rauBasis = s.lessThan(0.5).select(float(0.62), s.lessThan(1.5).select(float(0.4), s.lessThan(2.5).select(float(0.3), s.lessThan(3.5).select(float(0.5), s.lessThan(4.5).select(float(0.12), s.lessThan(5.5).select(float(0.3), float(0.6)))))));
  rauBasis = mix(rauBasis, float(0.92), schlS);
  if (!offen) { m.colorNode = basis; m.roughnessNode = rauBasis; }
  else {
    // Gesetz: Zustand der Haut je Ecke (Kern): x Hautschlupf → Lederhaut liegt frei · y Vertrocknung → Leder/Pergament · z Nässe (Masse, Ausfluss) · w Fraßrand
    const zf = attribute('zerf', 'vec4');
    const fleck = mx_noise_float(positionWorld.mul(180.0)).mul(0.5).add(0.5), grob = mx_noise_float(positionWorld.mul(34.0)).mul(0.5).add(0.5);
    const dermis = verwesung(mix(vec3(0.3, 0.23, 0.2), vec3(0.2, 0.15, 0.12), fleck), luv);
    let c = mix(basis, dermis, zf.x);
    c = mix(c, mix(vec3(0.075, 0.032, 0.02), vec3(0.03, 0.018, 0.012), grob), zf.z.mul(0.85));
    const leder = mix(vec3(0.052, 0.036, 0.024), vec3(0.11, 0.075, 0.045), fleck.mul(grob));
    c = mix(c, mix(leder, c.mul(0.55), smoothstep(0.62, 0.9, ton).mul(0.35)), zf.y.mul(0.92));
    c = mix(c, vec3(0.045, 0.02, 0.012), smoothstep(0.25, 0.85, zf.w).mul(0.9));
    const innen = mix(vec3(0.022, 0.009, 0.006), vec3(0.016, 0.012, 0.009), zf.y).mul(float(0.6).add(fleck.mul(0.6)));
    const zahn = mix(vec3(0.64, 0.58, 0.46), vec3(0.3, 0.24, 0.16), smoothstep(0.0, 0.25, ton.oneMinus().sub(0.6)));
    m.colorNode = s.greaterThan(7.5).select(zahn, frontFacing.select(c, innen));
    let r = mix(rauBasis, float(0.48), zf.x.mul(0.6));
    r = mix(r, float(0.2), zf.z); r = mix(r, float(0.5), zf.y.mul(0.8));
    m.roughnessNode = s.greaterThan(7.5).select(float(0.32), frontFacing.select(r, float(0.3)));
  }
  m.aoNode = ao;
  // Maske statt select: ein Fn-Ergebnis im select-Zweig färbte die ganze Haut schwarz
  // Ohrknorpel scheint durch, solange er dünn ist — das behaarte, dicke Ohr des Adulten (Teller) kaum noch
  const knorpel = smoothstep(2.5, 2.6, s).mul(oneMinus(smoothstep(3.4, 3.5, s))).add(smoothstep(5.5, 5.6, s)).mul(oneMinus(U.fellGrau.mul(0.85)));
  m.emissiveNode = durchscheinen(normalWorld).mul(knorpel);
  return m;
}
// Gesetz: Haarglanz — anisotrope Spiegelung längs des Schafts (Kajiya-Kay über GGX-Anisotropie), Wurzel verdeckt, Spitzen ausgebleicht
function haarStoff(tonArr, spArr, scArr) {
  const ton = instancedBufferAttribute(new THREE.InstancedBufferAttribute(tonArr, 1));
  const sp = instancedBufferAttribute(new THREE.InstancedBufferAttribute(spArr, 1)), sc = instancedBufferAttribute(new THREE.InstancedBufferAttribute(scArr, 1));
  const m = new THREE.MeshPhysicalNodeMaterial({ side: THREE.DoubleSide });
  const v = uv().y;
  // Granne des Adulten: Eumelanin-Basis, die Spitze verliert das Pigment und spaltet sich (Federn) — hell, silbrig-graubraun
  let c = mix(fellFarbe(ton).mul(mix(float(0.85), float(1.25), smoothstep(0.45, 1.0, v))), vec3(0.23, 0.215, 0.19), smoothstep(0.5, 0.93, v).mul(sp));
  // Schlamm deckt die Borste von der Wurzel her, die Spitze ragt aus der Kruste
  const schlammAnteil = sc.mul(oneMinus(smoothstep(0.45, 0.95, v).mul(0.65)));
  c = mix(c, schlammFarbe(), schlammAnteil);
  m.colorNode = verwesung(c, vec2(0.4, 0.3));
  m.roughnessNode = mix(float(0.48), float(0.9), schlammAnteil); m.anisotropy = 0.8; m.metalness = 0.0;
  m.aoNode = mix(float(0.22), float(1.0), pow(v, 0.55));
  return m;
}
// Gesetz: Humus — Albedo aus Huminstoffen, Mineralkörner, Feuchte; die Zersetzungsinsel dunkelt und glänzt
function bodenFarbe(abst, feinTon) {
  const p = positionWorld;
  const n1 = mx_noise_float(p.mul(31.0)), n2 = mx_noise_float(p.mul(230.0)), n3 = mx_noise_float(p.mul(1300.0));
  const humus = vec3(0.052, 0.042, 0.035);
  const trocken = smoothstep(0.1, 0.6, mx_fractal_noise_float(p.mul(14.0), 3, 2.0, 0.5)).mul(0.35);
  let c = humus.mul(float(0.8).add(n1.mul(0.2)).add(n2.mul(0.14)).add(n3.mul(0.1)).add(feinTon.mul(0.25)));
  c = mix(c, c.mul(vec3(1.7, 1.6, 1.5)), trocken);
  const korn = smoothstep(0.83, 0.9, mx_noise_float(p.mul(1700.0)).mul(0.5).add(0.5));
  c = mix(c, vec3(0.42, 0.38, 0.33), korn.mul(0.5));
  const insel = U.insel.mul(oneMinus(smoothstep(0.0, U.inselR, abst)));
  // Ausfluss aus Maul und Nase: rotbraune Lache, sickert ein (Purge)
  const lache = U.purge.mul(oneMinus(smoothstep(U.purgeR.mul(0.4), U.purgeR, length(p.xz.sub(U.purgeP.xz)).add(n1.mul(U.purgeR).mul(0.3)))));
  return mix(mix(c, vec3(0.016, 0.012, 0.009), insel.mul(0.85)), vec3(0.03, 0.011, 0.006), lache.mul(0.9));
}
function bodenStoff() {
  const m = new THREE.MeshStandardNodeMaterial();
  const abst = attribute('abst', 'float');
  m.colorNode = bodenFarbe(abst, float(0));
  const insel = U.insel.mul(oneMinus(smoothstep(0.0, U.inselR, abst)));
  const nass = U.nass.mul(oneMinus(smoothstep(0.0, U.inselR.mul(0.7), abst))).max(U.purge.mul(oneMinus(smoothstep(U.purgeR.mul(0.4), U.purgeR, length(positionWorld.xz.sub(U.purgeP.xz))))));
  m.roughnessNode = mix(mix(float(0.88).sub(mx_noise_float(positionWorld.mul(300.0)).mul(0.08)), float(0.32), insel), float(0.14), nass);
  m.aoNode = attribute('ao', 'float');
  return m;
}
function kruemelStoff(tonArr, aoArr) {
  const ton = instancedBufferAttribute(new THREE.InstancedBufferAttribute(tonArr, 1));
  const ao = instancedBufferAttribute(new THREE.InstancedBufferAttribute(aoArr, 1));
  const m = new THREE.MeshStandardNodeMaterial();
  const mineral = smoothstep(0.985, 0.995, ton);
  m.colorNode = mix(bodenFarbe(float(1), ton.sub(0.5)).mul(1.08), vec3(0.24, 0.21, 0.18), mineral);
  m.roughnessNode = mix(float(0.9), float(0.45), mineral);
  m.aoNode = ao.mul(mix(float(0.55), float(1.0), saturate(normalWorld.y.add(0.4))));
  return m;
}
function streuStoff() {
  const m = new THREE.MeshStandardNodeMaterial();
  const s = attribute('stoff', 'float'), t = attribute('ton', 'float'), fasern = mx_noise_float(positionWorld.mul(vec3(400, 60, 400)));
  m.colorNode = s.lessThan(0.5).select(vec3(0.075, 0.055, 0.04).mul(float(0.8).add(fasern.mul(0.3))),
    s.lessThan(1.5).select(vec3(0.52, 0.44, 0.29).mul(float(0.85).add(fasern.mul(0.2))),
      s.lessThan(2.5).select(vec3(0.17, 0.12, 0.08), vec3(0.13, 0.075, 0.04).mul(t.add(0.6)))));
  m.roughness = 0.8;
  return m;
}
// Gesetz: Chorion — Eihülle cremeweiß, leere Hüllen nach dem Schlupf glasig-weiß und kollabiert
function eiStoff(leerArr) {
  const leer = instancedBufferAttribute(new THREE.InstancedBufferAttribute(leerArr, 1));
  const m = new THREE.MeshPhysicalNodeMaterial();
  m.colorNode = mix(vec3(0.5, 0.44, 0.31), vec3(0.7, 0.68, 0.62), leer);
  m.roughness = 0.38;
  return m;
}
// Gesetz: Larvenhaut — durchscheinend cremeweiß, nass glänzend (Masse aus Ausfluss), Mundhaken vorn dunkel, Stigmenplatte hinten braun;
// der volle Kropf schimmert dunkel durch. Wandernde Larven: Kropf leer, opak gelblich. Puparium: Kutikula gegerbt rotbraun → leer heller.
// Gesetz: Larvenhaut — durchscheinend cremegelb (Fettkörper), der gefüllte Darm schimmert grau durch, der Kopf steckt im Saft
// Gesetz: die Madenmasse ist EIN nasser Körper — Leiber dicht an dicht, gleichgerichtet im Strom (Zellen im Strömungsraum, Länge × 0.23
// Länge), dazwischen Saft; ein Flüssigkeitsfilm glänzt über allem (Klarlack), die Wülste der Leiber tragen die Glanzlichter
function masseStoff() {
  const m = new THREE.MeshPhysicalNodeMaterial();
  const fl = attribute('fl', 'vec3'), hl = attribute('ton', 'float'), luv = attribute('luv', 'vec2');
  const nW = normalize(normalWorld), t = normalize(fl.sub(nW.mul(dot(fl, nW)))), b = normalize(cross(nW, t));
  const q = luv; // Strömungsraum aus dem Kern: x in Leiblängen längs, y in Durchmessern quer
  // Leib = Worley-Zelle im Strömungsraum: Höhe aus dem Abstand zur Zellgrenze (F2 − F1), die Grenze ist die Saftfuge
  // runde Enden (Abstand zur Zellmitte), Segmentringe quer zum Leib (12 Segmente je Länge)
  const hoehe = (qq) => { const w = mx_worley_noise_vec2(qq); return smoothstep(0.0, 0.3, w.y.sub(w.x)).mul(oneMinus(smoothstep(0.3, 0.75, w.x))).mul(sin(qq.x.mul(6.2832 * 12.0)).mul(0.06).add(0.94)); };
  const h0 = hoehe(q), e = 0.05;
  const gx = hoehe(q.add(vec2(e, 0))).sub(h0).div(e), gy = hoehe(q.add(vec2(0, e))).sub(h0).div(e);
  // Hangneigung in Metern: Höhe der Wülste ~0.35 Durchmesser
  const nNeu = normalize(nW.sub(t.mul(gx.mul(0.35 * 0.23))).sub(b.mul(gy.mul(0.35))));
  m.normalNode = normalize(cameraViewMatrix.mul(vec4(nNeu, 0.0)).xyz);
  const larve = vec3(0.5, 0.43, 0.29).mul(mx_noise_float(vec3(q.mul(0.7), 2.0)).mul(0.15).add(0.92));
  m.colorNode = mix(vec3(0.04, 0.019, 0.011), larve, smoothstep(0.05, 0.5, h0)).mul(hl);
  m.roughnessNode = mix(float(0.15), float(0.32), h0);
  m.clearcoat = 1.0; m.clearcoatRoughness = 0.1;
  return m;
}
function madenStoff(artArr, hellArr) {
  const art = instancedBufferAttribute(new THREE.InstancedBufferAttribute(artArr.length ? artArr : new Float32Array(1), 1));
  const hl = instancedBufferAttribute(new THREE.InstancedBufferAttribute(hellArr && hellArr.length ? hellArr : new Float32Array(1).fill(1), 1));
  const m = new THREE.MeshPhysicalNodeMaterial();
  const a = uv().x, b = uv().y;
  const kropf = smoothstep(0.35, 0.0, abs(b.sub(0.25))).mul(smoothstep(0.35, 0.55, a)).mul(smoothstep(0.85, 0.65, a));
  const darm = smoothstep(0.16, 0.0, abs(b.sub(0.25))).mul(smoothstep(0.1, 0.3, a)).mul(smoothstep(0.9, 0.7, a));
  const saft = smoothstep(0.75, 1.0, a); // vorderes Ende (Mundhaken) steckt im Gewebe: rotbraun benetzt
  let larve = vec3(0.56, 0.48, 0.33).mul(float(0.95).sub(smoothstep(0.06, 0.0, a).mul(0.5)).sub(kropf.mul(0.15)).sub(darm.mul(0.3)));
  larve = mix(larve, vec3(0.12, 0.06, 0.035), saft.mul(0.75)).mul(hl);
  const satt = vec3(0.7, 0.6, 0.4).mul(float(0.95).sub(smoothstep(0.06, 0.0, a).mul(0.5))).mul(hl);
  const puppe = mix(vec3(0.2, 0.075, 0.03), vec3(0.11, 0.04, 0.02), smoothstep(0.3, 0.7, mx_noise_float(positionWorld.mul(900.0)).mul(0.5).add(0.5)));
  const leer = vec3(0.12, 0.06, 0.03);
  m.colorNode = art.lessThan(0.5).select(larve, art.lessThan(1.5).select(satt, art.lessThan(2.5).select(puppe, leer)));
  m.roughnessNode = art.lessThan(0.5).select(float(0.28), art.lessThan(1.5).select(float(0.45), art.lessThan(2.5).select(float(0.3), float(0.7))));
  m.clearcoatNode = art.lessThan(0.5).select(float(0.8), float(0.25)); m.clearcoatRoughness = 0.15;
  m.sheen = 0.4; m.sheenColor = new THREE.Color(1.0, 0.95, 0.85); m.sheenRoughness = 0.4;
  return m;
}
// Gesetz: Knochen — fettig-elfenbein frisch, durch UV gebleicht (Behrensmeyer 1978), bodenseitig gebräunt, Gewebe-Reste rotbraun bis schwarz,
// Fett glänzt; Rippenknorpel bläulich-weiß; Zahnschmelz; Moos auf der Oberseite nach Jahren
function knochenStoff() {
  const zf = attribute('zerf', 'vec4'), hohl = attribute('ton', 'float'), s = attribute('stoff', 'float'), ao = attribute('ao', 'float');
  const m = new THREE.MeshPhysicalNodeMaterial({ side: THREE.DoubleSide });
  const n1 = mx_noise_float(positionWorld.mul(240.0)).mul(0.5).add(0.5), n2 = mx_noise_float(positionWorld.mul(38.0)).mul(0.5).add(0.5);
  // frischer Knochen ist fettgetränkt gelbbraun (Albedo ~0.15–0.2), erst UV über Jahre bleicht ihn (~0.6)
  let c = mix(vec3(0.17, 0.125, 0.075), vec3(0.62, 0.6, 0.55), zf.y).mul(float(0.75).add(n1.mul(0.35)).mul(float(0.85).add(n2.mul(0.3))));
  c = mix(c, vec3(0.22, 0.15, 0.09), saturate(normalWorld.y.negate().add(0.3)).mul(oneMinus(zf.y.mul(0.5))).mul(0.8));
  c = mix(c, mix(vec3(0.13, 0.05, 0.028), vec3(0.05, 0.03, 0.02), n2), smoothstep(0.4, 0.75, zf.x.add(n2.sub(0.5).mul(0.7))));
  c = mix(c, vec3(0.06, 0.1, 0.025), zf.w.mul(smoothstep(0.15, 0.7, normalWorld.y.add(n2.sub(0.5).mul(0.8)))));
  const knorpel = mix(vec3(0.5, 0.52, 0.5), vec3(0.3, 0.22, 0.14), zf.y.max(zf.x.mul(0.6)));
  const zahn = vec3(0.66, 0.6, 0.47).mul(float(0.9).add(n1.mul(0.15)));
  c = s.greaterThan(8.5).select(knorpel, s.greaterThan(7.5).select(zahn, c));
  m.colorNode = c.mul(oneMinus(hohl.mul(0.88)));
  m.roughnessNode = mix(float(0.6), float(0.22), zf.z).add(zf.y.mul(0.15));
  m.aoNode = ao;
  return m;
}
// Gesetz: Käfer — Kutikula je Art: Histeridae schwarz spiegelnd · Creophilus schwarz mit grauen Haarbinden · Silphidae mattschwarz ·
// Dermestes graubraun behaart · Necrobia metallisch blau mit roten Beinen
function kaeferStoff(artArr) {
  const art = instancedBufferAttribute(new THREE.InstancedBufferAttribute(artArr.length ? artArr : new Float32Array(1), 1));
  const s = attribute('stoff', 'float');
  const m = new THREE.MeshPhysicalNodeMaterial();
  const band = smoothstep(0.3, 0.7, sin(positionWorld.x.mul(2600.0)).mul(0.5).add(0.5));
  const farben = [vec3(0.012, 0.011, 0.011), mix(vec3(0.02, 0.02, 0.02), vec3(0.16, 0.15, 0.14), band.mul(0.6)), vec3(0.015, 0.013, 0.012), vec3(0.014, 0.012, 0.011),
    vec3(0.02, 0.018, 0.016), vec3(0.08, 0.06, 0.048), vec3(0.17, 0.1, 0.055), vec3(0.04, 0.09, 0.15)];
  const rau = [0.12, 0.55, 0.45, 0.25, 0.7, 0.8, 0.9, 0.22];
  let c = farben[7], r = float(rau[7]);
  for (let i = 6; i >= 0; i--) { c = art.lessThan(i + 0.5).select(farben[i], c); r = art.lessThan(i + 0.5).select(float(rau[i]), r); }
  c = s.greaterThan(1.5).and(s.lessThan(2.5)).select(art.greaterThan(6.5).select(vec3(0.35, 0.06, 0.03), c.mul(0.8)), c);
  m.colorNode = c; m.roughnessNode = r;
  m.metalnessNode = art.lessThan(0.5).select(float(0.35), art.greaterThan(6.5).select(float(0.6), float(0.05)));
  m.clearcoat = 0.3;
  return m;
}
// Gesetz: Strukturfarbe — Dünnschicht-Interferenz der Kutikula (Calliphoridae: metallisch grün/blau)
function fliegenStoff() {
  const s = attribute('stoff', 'float');
  const m = new THREE.MeshPhysicalNodeMaterial();
  m.colorNode = s.lessThan(0.5).select(vec3(0.05, 0.22, 0.16), s.lessThan(1.5).select(vec3(0.33, 0.06, 0.035), vec3(0.012, 0.011, 0.01)));
  m.metalnessNode = s.lessThan(0.5).select(float(0.85), float(0.05));
  m.roughnessNode = s.lessThan(0.5).select(float(0.26), s.lessThan(1.5).select(float(0.3), float(0.55)));
  m.iridescence = 1.0; m.iridescenceIOR = 1.55; m.iridescenceThicknessRange = [260, 520];
  return m;
}
// Gesetz: Flügelmembran — dünne Chitinhaut, Interferenzmuster (Shevtsova et al. 2011), Adern
function fluegelStoff() {
  const m = new THREE.MeshPhysicalNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const t = uv().x, v = uv().y;
  const ader = max(max(smoothstep(0.035, 0.0, abs(v.sub(0.18).sub(t.mul(0.1)))), smoothstep(0.03, 0.0, abs(v.sub(0.45).sub(t.mul(0.05))))),
    max(smoothstep(0.03, 0.0, abs(v.sub(0.72).add(t.mul(0.1)))), smoothstep(0.03, 0.0, abs(t.sub(0.55).sub(v.mul(0.12))))));
  m.colorNode = mix(vec3(0.6, 0.6, 0.6), vec3(0.06, 0.05, 0.04), ader);
  m.opacityNode = mix(float(0.16), float(0.85), ader);
  m.roughness = 0.12; m.iridescence = 1.0; m.iridescenceIOR = 1.56; m.iridescenceThicknessRange = [150, 900];
  return m;
}

// ---- Aufbau aus dem Kern ----
let welt = null;
function geo(a, extra = {}) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(a.position, 3));
  if (a.normal) g.setAttribute('normal', new THREE.BufferAttribute(a.normal, 3));
  if (a.uv) g.setAttribute('uv', new THREE.BufferAttribute(a.uv, 2));
  if (a.tangent) g.setAttribute('tangent', new THREE.BufferAttribute(a.tangent, 4));
  for (const [k, [arr, n]] of Object.entries(extra)) g.setAttribute(k, new THREE.BufferAttribute(arr, n));
  g.setIndex(new THREE.BufferAttribute(a.index, 1));
  return g;
}
function instanzen(vorlage, mat, matrizen, n, schatten = true) {
  const im = new THREE.InstancedMesh(vorlage, mat, Math.max(1, n));
  im.instanceMatrix = new THREE.InstancedBufferAttribute(n ? matrizen : new Float32Array(16), 16);
  im.count = n; im.frustumCulled = false; im.castShadow = schatten; im.receiveShadow = true;
  if (!n) im.visible = false;
  return im;
}
function naeheJetzt(L) { // Pixel, die der Leib füllt
  const dist = camera.position.distanceTo(KAM.ziel);
  return L / (2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) * renderer.domElement.height;
}
function aufbauen() {
  const t0 = performance.now();
  if (welt) { welt.gruppe.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); scene.remove(welt.gruppe); }
  const dVor = derive(P);
  const naehe = NAEHE || naeheJetzt(dVor.L); // die Adresse naehe des Entwurfs: setzen({ naehe })
  // Feld: der Boden reicht so weit, wie der Schirm sieht — Strahlen durch die Bildecken auf y = 0 (die Welt hat keinen Rand)
  camera.updateMatrixWorld(); let fx = 0, fz = 0;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const r = new THREE.Vector3(sx, sy, 0.5).unproject(camera).sub(camera.position).normalize();
    const t = r.y < -0.02 ? -camera.position.y / r.y : 8; fx = Math.max(fx, Math.abs(camera.position.x + r.x * t)); fz = Math.max(fz, Math.abs(camera.position.z + r.z * t - 0.05));
  }
  const feld = Math.min(12, Math.max(1, Math.max(fx / 1.0, fz / 0.8) * 1.08));
  const B = build(P, naehe, feld), S = B.schichten, V = B.vorlagen, d = B.d;
  // Der Sonnenfleck-Kegel deckt das ganze Feld; das Muster bleibt in Metern (fleckSkala folgt dem Winkel)
  sonne.angle = feld === 1 ? 0.19 : Math.min(1.3, Math.atan(Math.tan(0.19) * feld * 1.8)); // Kegel ≥ Boden: Radius 3.2·tan(α) ≥ feld m U.fleckSkala.value = 2 * 3.2 * Math.tan(sonne.angle);
  U.lichtR.value = P.masse === 2.4 ? 0.17 : 0.17 * Math.cbrt(P.masse / 2.4) * mischen(1, 1.3, glatt(2.4, 20, P.masse)); // die Lichtung fasst auch den Kopf des Adulten
  const g = new THREE.Group();
  const boden = new THREE.Mesh(geo(S.boden, { ao: [S.boden.ao, 1], abst: [S.boden.abst, 1] }), bodenStoff());
  boden.receiveShadow = true; boden.castShadow = true; g.add(boden);
  const kr = geo(V.kruemel); g.add(instanzen(kr, kruemelStoff(S.kruemel.ton, S.kruemel.ao), S.kruemel.matrizen, S.kruemel.n));
  const st = new THREE.Mesh(geo(S.streu, { ton: [S.streu.ton, 1], stoff: [S.streu.stoff, 1] }), streuStoff()); st.castShadow = st.receiveShadow = true; g.add(st);
  const luv = S.leib.uv;
  const zAktiv = S.leib.zerf.some((v) => v > 0.001) || d.gewaff > 0.004 || d.offenMax > 0.002;
  const leib = new THREE.Mesh(geo({ ...S.leib, uv: null }, { ton: [S.leib.ton, 1], stoff: [S.leib.stoff, 1], ao: [S.leib.ao, 1], luv: [luv, 2], zerf: [S.leib.zerf, 4], schlamm: [S.leib.schlamm, 1] }), leibStoff(zAktiv, d.offenMax > 0.002));
  leib.castShadow = leib.receiveShadow = true; g.add(leib);
  if (S.gerippe) { const kn = new THREE.Mesh(geo(S.gerippe, { ton: [S.gerippe.ton, 1], stoff: [S.gerippe.stoff, 1], ao: [S.gerippe.ao, 1], zerf: [S.gerippe.zerf, 4] }), knochenStoff()); kn.castShadow = kn.receiveShadow = true; g.add(kn); }
  g.add(instanzen(geo(V.haar), haarStoff(S.haare.ton, S.haare.spitze, S.haare.schlamm), S.haare.matrizen, S.haare.n, false)); // Fell-Eigenschatten trägt die Wurzel-Verdeckung, nicht die Schattenkarte
  g.add(instanzen(geo(V.ei), eiStoff(S.eier.leer), S.eier.matrizen, S.eier.n));
  g.add(instanzen(geo(V.made), madenStoff(S.maden.art, S.maden.hell),S.maden.matrizen, S.maden.n));
  if (S.maden.masse) { const mz = new THREE.Mesh(geo({ ...S.maden.masse, uv: null }, { ton: [S.maden.masse.ton, 1], fl: [S.maden.masse.fl, 3], luv: [S.maden.masse.uv, 2] }), masseStoff()); mz.castShadow = mz.receiveShadow = true; g.add(mz); }
  g.add(instanzen(geo(V.kaefer, { stoff: [V.kaefer.stoff, 1] }), kaeferStoff(S.kaefer.art), S.kaefer.matrizen, S.kaefer.n));
  const fl = geo(V.fliege, { stoff: [V.fliege.stoff, 1] });
  g.add(instanzen(fl, fliegenStoff(), S.fliegen.matrizen, S.fliegen.n));
  g.add(instanzen(geo(V.fluegel), fluegelStoff(), S.fliegen.matrizen, S.fliegen.n, false));
  scene.add(g);
  U.gruen.value = d.gruen; U.marmor.value = d.marmor; U.dunkel.value = d.dunkel; U.insel.value = d.insel * (1 - 0.55 * glatt(1, 4, d.jahre));
  U.inselR.value = 0.02 + 0.12 * d.insel * Math.sqrt(P.masse / 2.4);
  U.halbschatten.value = d.halbschatten;
  U.fellRot.value = d.fellRot; U.fellGrau.value = d.fellGrau;
  U.nass.value = d.nass * glatt(60, 200, d.ADD) * (1 - glatt(600, 1600, d.ADD));
  { // Ausfluss-Lache unter Maul und Nase: Ort aus dem Kern (Rüsselspitze), Größe mit der Masse
    const o = {}; leibPunkt(0.97, 2.4, d, o);
    U.purgeP.value.set(o.x + 0.02 * d.L, 0, o.z + 0.03 * d.L); U.purgeR.value = 0.09 * d.L;
    U.purge.value = d.nass * glatt(30, 90, d.ADD) * (1 - glatt(500, 1500, d.ADD));
  }
  welt = { gruppe: g, B, ms: performance.now() - t0, naehe, feld };
  tafel();
  return welt;
}

// ---- Bild: Linse und Korn ----
const pipeline = new THREE.RenderPipeline(renderer);
// der Szenen-Pass mit 4 Abtastungen: der Entwurf erbt sie vom Renderer (antialias: true → renderer.samples 4), der Renderer des
// Studios zeichnet ohne (TRAA der Welt) — die Kanten des Fells brauchen sie
const szenePass = pass(scene, camera, { samples: 4 });
const bildT = szenePass.getTextureNode('output');
const tiefeT = szenePass.getTextureNode('depth');
const sichtZ = Fn(([q]) => perspectiveDepthToViewZ(tiefeT.sample(q).x, U.near, U.far).negate());
// Gesetz: dünne Linse — Zerstreuungskreis c = A·f·|z−z_f| / (z·(z_f−f)), Blende f/5.6, Vollformat
const duenneLinse = Fn(() => {
  const q0 = screenUV;
  const z = sichtZ(q0);
  const coc = abs(z.sub(U.fokus)).div(z).mul(U.cocSkala).min(14.0);
  const px = vec2(1.0).div(screenSize);
  const summe = bildT.sample(q0).rgb.toVar();
  const gew = float(1).toVar();
  for (let i = 0; i < 28; i++) {
    const r = Math.sqrt((i + 0.5) / 28), a = i * 2.399963;
    const off = vec2(Math.cos(a) * r, Math.sin(a) * r);
    const qi = q0.add(off.mul(coc).mul(px));
    const zi = sichtZ(qi);
    const ci = abs(zi.sub(U.fokus)).div(zi).mul(U.cocSkala).min(14.0);
    const w = saturate(ci.sub(coc.mul(r)).add(1.0)).mul(saturate(coc.sub(0.4)));
    summe.addAssign(bildT.sample(qi).rgb.mul(w));
    gew.addAssign(w);
  }
  return summe.div(gew);
});
const filmKorn = Fn(([c]) => {
  const pk = screenUV.mul(screenSize);
  const g = hash(pk.x.add(pk.y.mul(4096.0))).sub(0.5);
  const lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  const vign = oneMinus(pow(length(screenUV.sub(0.5).mul(vec2(1.0, 0.75))).mul(1.32), 2.4).mul(0.55));
  return c.mul(vign).mul(float(1.0).add(g.mul(0.09).mul(oneMinus(smoothstep(0.0, 0.6, lum)).add(0.25))));
});
// die Ausgabe des Entwurfs (ACES, Belichtung, sRGB) als eigener Knoten: der Renderer des Studios trägt die Tonkurve und
// Belichtung der Hülle (eigene Kurve, Belichtung 3,6), die Bühne des Zerfalls zeichnet unter ihrem eigenen Licht
const { toneMapping: tonKurve, workingToColorSpace: zumSchirm } = THREE.TSL;
if (typeof tonKurve !== "function" || typeof zumSchirm !== "function") throw new Error("kadaver.js: TSL toneMapping/workingToColorSpace fehlt (r184-Bundle?)");
pipeline.outputColorTransform = false;
pipeline.outputNode = vec4(zumSchirm(tonKurve(THREE.ACESFilmicToneMapping, U.belichtung, filmKorn(duenneLinse())), THREE.SRGBColorSpace).rgb, 1.0);

function linse() {
  const w = renderer.domElement.width, hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.aspect);
  const f = 18 / Math.tan(hfov / 2) / 1000, N = 5.6, A = f / N; // m
  const zf = camera.position.distanceTo(new THREE.Vector3(0.08, 0.05, 0.0));
  U.fokus.value = zf; U.cocSkala.value = (A * f / (zf - f)) / 0.036 * w;
}


// ---- Die Bühne im Studio: der Zerfall zeichnet auf dem Renderer des Studios, solange er steht (der Takt der Hülle ruht) ----
let alt = null;
function tafel() {
  const d = welt.B.d, S = welt.B.schichten;
  let el = document.getElementById('kadaverTafel');
  if (!el) { el = document.createElement('div'); el.id = 'kadaverTafel'; el.style.cssText = 'margin-top:6px;font-family:monospace;font-size:10px;color:#ccaa66'; (document.getElementById('ui') || document.body).appendChild(el); }
  el.textContent = (d.p.gattung || 'wildschwein') + ' · ' + d.stufeName + ' · ' + d.ADD.toFixed(0) + ' ADD · TBS ' + d.TBS.toFixed(1) + ' (Kopf ' + d.teile.kopf.toFixed(1) + ' · Rumpf ' + d.teile.rumpf.toFixed(1) + ' · Glied ' + d.teile.glied.toFixed(1) + ') · Gelege ' + d.gelege.length + ' · Eier ' + S.eier.gesamt + ' · Maden ' + S.maden.n + ' · Fliegen ' + S.fliegen.n + ' · Käfer ' + S.kaefer.n + ' · Haare ' + S.haare.n;
}
function anschalten() {
  if (alt) return;
  alt = { tm: renderer.toneMapping, tb: renderer.toneMappingExposure, sm: renderer.shadowMap.enabled, st: renderer.shadowMap.type, pr: renderer.getPixelRatio(), cs: renderer.outputColorSpace };
  renderer.setAnimationLoop(null);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(1);
  const ui = document.getElementById('ui'); if (ui) ui.style.opacity = '0.9';
}
function abschalten() {
  if (!alt) return;
  if (welt) { welt.gruppe.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); scene.remove(welt.gruppe); welt = null; }
  renderer.toneMapping = alt.tm; renderer.toneMappingExposure = alt.tb; renderer.shadowMap.enabled = alt.sm; renderer.shadowMap.type = alt.st;
  renderer.outputColorSpace = alt.cs; renderer.setPixelRatio(alt.pr); renderer.setSize(innerWidth, innerHeight);
  alt = null;
  renderer.setAnimationLoop(() => window.STUDIO.schritt && window.STUDIO.schritt(1 / 60));
}
function groesse(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
function zeichnen() { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; if (renderer.getPixelRatio() !== 1) renderer.setPixelRatio(1); linse(); pipeline.render(); }
// DIE ADRESSE (dieselbe wie die des Entwurfs `?name=wert&abstand=…&naehe=…&belichtung=…`): jeder Name aus ZERFALL.PARAMETER oder add
// (Grad-Tage: stunden = add·24/temperatur); gattung setzt bau, lauf, kleid aus GATTUNGEN (zerfallGattung, der Anschluss der Welt);
// welt: die Eingänge der Welt (kadaverParameter). Die Kamera des Entwurfs (KAM0), abstand als Faktor wie dort; kamera: 'leib' rückt
// sie mit der Länge des Leibs gegen die der Szene, {pos, ziel} setzt sie.
function setzen(o) {
  P = o.welt ? Z.kadaverParameter(o.welt) : Object.assign(Z.szene(), o.basis || {});
  if (o.gattung) Object.assign(P, Z.zerfallGattung(o.gattung), { gattung: o.gattung });
  for (const e of PARAMETER) if (o[e.name] != null) P[e.name] = +o[e.name];
  if (o.add != null) P.stunden = o.add * 24 / Math.max(1e-6, P.temperatur);
  NAEHE = +o.naehe || 0;
  U.belichtung.value = o.belichtung != null ? +o.belichtung : parseFloat(such.get('belichtung') || '1.0');
  KAM.pos.copy(KAM0.pos); KAM.ziel.copy(KAM0.ziel);
  if (o.abstand != null) KAM.pos.sub(KAM.ziel).multiplyScalar(+o.abstand).add(KAM.ziel);
  if (o.kamera === 'leib') { const s = derive(P).L / derive(Z.szene()).L; KAM.pos.multiplyScalar(s); KAM.ziel.multiplyScalar(s); }
  else if (o.kamera) { KAM.pos.fromArray(o.kamera.pos); KAM.ziel.fromArray(o.kamera.ziel); }
  camera.position.copy(KAM.pos); camera.lookAt(KAM.ziel);
}
window.kadaverBuehne = async function (o = {}) {
  if (o.aus) { abschalten(); return 'aus'; }
  anschalten(); setzen(o);
  groesse(o.w || innerWidth, o.h || innerHeight);
  aufbauen(); await renderer.compileAsync(scene, camera); zeichnen();
  const d = welt.B.d, S = welt.B.schichten;
  return { gattung: d.p.gattung || 'wildschwein', stufe: d.stufeName, ADD: +d.ADD.toFixed(1), L: +d.L.toFixed(3), k: +d.k.toFixed(3), gelege: d.gelege.length, eier: S.eier.n, maden: S.maden.n, fliegen: S.fliegen.n, haare: S.haare.n, kruemel: S.kruemel.n, naehe: Math.round(welt.naehe), aufbauMs: Math.round(welt.ms) };
};
// EIN Feld der Bühne (w × h, wie der Entwurf speichert: 1920 × 1080, naehe aus dem Schirm) — es liegt als Bild unter seinem Platz i
window.__kadaverFelder = [];
window.kadaverFeld = async function (i, o = {}, w = 1920, h = 1080) {
  anschalten(); setzen(o); groesse(w, h);
  aufbauen(); await renderer.compileAsync(scene, camera);
  zeichnen(); await new Promise((r) => setTimeout(r, 60)); zeichnen();
  const blob = await new Promise((r) => renderer.domElement.toBlob(r, 'image/png'));
  const d = welt.B.d, S = welt.B.schichten;
  window.__kadaverFelder[i] = { blob, text: (o.titel ? o.titel + ' · ' : '') + (d.p.gattung || 'wildschwein') + ' · ' + d.ADD.toFixed(0) + ' ADD · ' + d.stufeName + ' · Saat ' + d.saat + ' · Feuchte ' + d.p.feuchte + ' · ' + d.p.masse + ' kg · Eier ' + S.eier.n + ' · Maden ' + S.maden.n + ' · Fliegen ' + S.fliegen.n };
  return { i, laenge: blob.size, text: window.__kadaverFelder[i].text };
};
// DAS BLATT: die liegenden Felder 0 … n−1 und optional das Zielbild daneben, je Feld fw × fh, in Spalten; Beschriftung unten links
window.kadaverBild = async function (o) {
  const fw = o.fw || 960, fh = o.fh || 540, sp = o.spalten || 2, felder = window.__kadaverFelder.slice(0, o.n).map((f) => ({ blob: f.blob, text: f.text }));
  if (o.neben) felder.push({ blob: await (await fetch(o.neben)).blob(), text: 'Zielbild ' + o.neben.split('/').slice(-3).join('/') });
  for (const f of felder) f.img = await createImageBitmap(f.blob);
  const zeilen = Math.ceil(felder.length / sp), c = document.createElement('canvas'); c.width = fw * Math.min(sp, felder.length); c.height = fh * zeilen;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  felder.forEach((f, i) => { const x = (i % sp) * fw, y = Math.floor(i / sp) * fh; g.drawImage(f.img, x, y, fw, fh); g.font = Math.round(fh / 34) + 'px monospace'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, y + fh - fh / 22, fw, fh / 22); g.fillStyle = '#f0e6d0'; g.fillText(f.text, x + 8, y + fh - fh / 80); });
  const bl = await new Promise((r) => c.toBlob(r, 'image/png'));
  window.__kadaverBlatt = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(bl); });
  return { laenge: window.__kadaverBlatt.length, breite: c.width, hoehe: c.height };
};
// DER VERGLEICH mit dem Zielbild (Feld i gegen das Bild unter neben, gleiche Größe): mittlere Abweichung je Kanal in 1/255, der Anteil
// der Pixel mit mehr als 8/255 und mehr als 24/255 im größten Kanal, die mittlere Helligkeit beider
window.kadaverVergleich = async function (i, neben) {
  const a = await createImageBitmap(window.__kadaverFelder[i].blob), b = await createImageBitmap(await (await fetch(neben)).blob());
  const w = b.width, h = b.height, lies = (bm) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(bm, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const A = lies(a), B = lies(b); let s = [0, 0, 0], ueber8 = 0, ueber24 = 0, hA = 0, hB = 0; const n = w * h;
  for (let k = 0; k < A.length; k += 4) { let m = 0; for (let c = 0; c < 3; c++) { const d = Math.abs(A[k + c] - B[k + c]); s[c] += d; if (d > m) m = d; } if (m > 8) ueber8++; if (m > 24) ueber24++; hA += A[k] + A[k + 1] + A[k + 2]; hB += B[k] + B[k + 1] + B[k + 2]; }
  return { breite: w, hoehe: h, mittelR: +(s[0] / n).toFixed(2), mittelG: +(s[1] / n).toFixed(2), mittelB: +(s[2] / n).toFixed(2), ueber8: +(100 * ueber8 / n).toFixed(2) + ' %', ueber24: +(100 * ueber24 / n).toFixed(2) + ' %', hellStudio: +(hA / n / 3).toFixed(2), hellZiel: +(hB / n / 3).toFixed(2) };
};
window.kadaverStueck = (i, n) => window.__kadaverBlatt.slice(i * n, (i + 1) * n);
// DIE KOSTEN am Schirm: Dreiecke und Aufrufe des Bilds (Schattenpass eingeschlossen), ms je Bild bis die GPU fertig ist
window.kadaverMessen = async function (n = 20) {
  const info = renderer.info; info.autoReset = true; zeichnen();
  const dreiecke = info.render.triangles, aufrufe = info.render.drawCalls ?? info.render.calls;
  const dev = renderer.backend && renderer.backend.device, t0 = performance.now();
  for (let i = 0; i < n; i++) { zeichnen(); if (dev) await dev.queue.onSubmittedWorkDone(); }
  const S = welt.B.schichten, ms = (performance.now() - t0) / n;
  const vt = (a) => a.index.length / 3;
  return { dreiecke, aufrufe, msJeBild: +ms.toFixed(2), breite: renderer.domElement.width, hoehe: renderer.domElement.height, naehe: Math.round(welt.naehe),
    schichten: { leib: S.leib.dreiecke, gerippe: S.gerippe ? S.gerippe.dreiecke : 0, kaefer: S.kaefer.n, boden: S.boden.dreiecke, streu: S.streu.dreiecke, haare: S.haare.n, eier: S.eier.n, maden: S.maden.n, fliegen: S.fliegen.n, kruemel: S.kruemel.n },
    vorlagen: { haar: vt(welt.B.vorlagen.haar), ei: vt(welt.B.vorlagen.ei), made: vt(welt.B.vorlagen.made), fliege: vt(welt.B.vorlagen.fliege), fluegel: vt(welt.B.vorlagen.fluegel), kruemel: vt(welt.B.vorlagen.kruemel) } };
};
