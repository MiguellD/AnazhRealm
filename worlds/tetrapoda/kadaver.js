// DIE BÜHNE DES ZERFALLS (einbauer2 13.12., D4/Leib) — der freie Entwurf artifacts/entwurf/zerfall wird das Tier-Studio: das
// Gesetzbuch zahlengleich im Kern (tetrapoda-core.js ZERFALL: Leib, Fell, Verwesung, Eier, Maden, Fliegen, Boden, Krümel, Streu),
// hier seine Bühne WORTGLEICH aus dem Entwurf (index.html, BÜHNE): die Stoffe als TSL-Knoten (fellFarbe, verwesung, durchscheinen,
// leibStoff, haarStoff, bodenFarbe, bodenStoff, kruemelStoff, streuStoff, eiStoff, madenStoff, fliegenStoff, fluegelStoff), das Licht
// (Abendsonne durch Kronenlücken: kronenLuecken als Lochkamera-Gesetz, Himmel, Umgebung des Kronendachs) und die Kamera (duenneLinse,
// filmKorn) auf dem Renderer des Studios. Die Töne der Verwesung liest der Stoff aus dem Kern (KADAVER_TON — derselbe Satz wie der
// Stempel der Welt kadaverFarbe). Die Eingänge sind die Namen der Welt (ZERFALL.PARAMETER, kadaverParameter).
// Griffe: kadaverBuehne(p) · kadaverBuehne({aus: true}) · kadaverBild(o) · kadaverMessen(n) · kadaverStueck(i, n)
import * as THREE from 'three/webgpu';
import { Fn, attribute, uniform, float, vec2, vec3, vec4, mix, smoothstep, clamp, saturate, abs, max, pow, exp, dot, normalize, length, fract,
  positionWorld, normalWorld, cameraPosition, uv, instancedBufferAttribute, mx_noise_float, mx_fractal_noise_float, mx_worley_noise_float,
  pass, screenUV, screenSize, perspectiveDepthToViewZ, hash, oneMinus, sin } from 'three/tsl';

const warte = () => new Promise((r) => { const t = () => (window.STUDIO && window.renderer && window.__tetrapodaCore ? r() : setTimeout(t, 100)); t(); });
await warte();
await window.STUDIO.steht;
const Z = window.__tetrapodaCore.ZERFALL, KT = window.__tetrapodaCore.KADAVER_TON;
const derive = Z.derive, build = Z.build, PARAMETER = Z.PARAMETER;
const renderer = window.renderer;
const such = new URLSearchParams(location.search);
let P = Z.szene();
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
};
// Gesetz: Sonnenflecken sind Lochkamera-Bilder der Sonnenscheibe (0.53°) — Rand-Halbschatten = H·tan(0.53°)
const kronenLuecken = Fn(([lc]) => {
  const p = lc.xy.sub(0.5).mul(U.fleckSkala);
  const lichtung = oneMinus(smoothstep(float(0.17).sub(U.halbschatten.mul(0.5)), float(0.17).add(U.halbschatten.mul(0.5)), length(p.sub(vec2(0.0, -0.01)).mul(vec2(1.0, 1.1)))));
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
  const dunkel = vec3(0.024, 0.018, 0.014), mittel = vec3(0.15, 0.115, 0.082), hell = vec3(0.56, 0.49, 0.39);
  return mix(mix(dunkel, mittel, smoothstep(0.0, 0.45, t)), hell, smoothstep(0.42, 0.95, t));
}
// Gesetz: Verwesungsfarbe — Sulfhämoglobin färbt den Bauch grün, Marmorierung entlang der Venen, dann Nachdunkeln
function verwesung(farbe, luv) {
  const du = luv.x.sub(0.4).div(0.2); // kein pow() mit negativer Basis: in WGSL NaN
  const bauch = smoothstep(0.45, 0.85, luv.y).mul(exp(du.mul(du).negate()));
  const gruenTon = vec3(...KT.gruen);
  const venen = smoothstep(0.42, 0.5, abs(mx_noise_float(vec3(luv.mul(vec2(40.0, 26.0)), 1.3)))).oneMinus();
  let c = mix(farbe, gruenTon, U.gruen.mul(bauch).mul(0.7));
  c = mix(c, vec3(...KT.marmor), U.marmor.mul(venen).mul(0.5));
  return mix(c, c.mul(vec3(...KT.dunkel)), U.dunkel);
}
// Gesetz: Licht durch dünnen Knorpel (Ohr) — Rückstreuung, gerötet durch Hämoglobin
function durchscheinen(n) {
  const hinter = saturate(dot(n, U.sonneRichtung).negate().add(0.25));
  return vec3(0.85, 0.32, 0.18).mul(hinter).mul(U.sonneStaerke).mul(0.03);
}
function leibStoff() {
  const ton = attribute('ton', 'float'), stoff = attribute('stoff', 'float'), luv = attribute('luv', 'vec2'), ao = attribute('ao', 'float');
  const m = new THREE.MeshPhysicalNodeMaterial();
  const haut = verwesung(fellFarbe(ton).mul(0.7), luv);
  const s = stoff;
  m.colorNode = s.lessThan(0.5).select(haut, s.lessThan(1.5).select(vec3(0.075, 0.062, 0.055), s.lessThan(2.5).select(vec3(0.1, 0.07, 0.066),
    s.lessThan(3.5).select(vec3(0.3, 0.25, 0.23), s.lessThan(4.5).select(vec3(0.018, 0.014, 0.012), s.lessThan(5.5).select(vec3(0.07, 0.05, 0.045), haut))))));
  m.roughnessNode = s.lessThan(0.5).select(float(0.62), s.lessThan(1.5).select(float(0.4), s.lessThan(2.5).select(float(0.3), s.lessThan(3.5).select(float(0.5), s.lessThan(4.5).select(float(0.12), s.lessThan(5.5).select(float(0.3), float(0.6)))))));
  m.aoNode = ao;
  // Maske statt select: ein Fn-Ergebnis im select-Zweig färbte die ganze Haut schwarz
  const knorpel = smoothstep(2.5, 2.6, s).mul(oneMinus(smoothstep(3.4, 3.5, s))).add(smoothstep(5.5, 5.6, s));
  m.emissiveNode = durchscheinen(normalWorld).mul(knorpel);
  return m;
}
// Gesetz: Haarglanz — anisotrope Spiegelung längs des Schafts (Kajiya-Kay über GGX-Anisotropie), Wurzel verdeckt, Spitzen ausgebleicht
function haarStoff(tonArr) {
  const ton = instancedBufferAttribute(new THREE.InstancedBufferAttribute(tonArr, 1));
  const m = new THREE.MeshPhysicalNodeMaterial({ side: THREE.DoubleSide });
  const v = uv().y;
  m.colorNode = verwesung(fellFarbe(ton).mul(mix(float(0.85), float(1.25), smoothstep(0.45, 1.0, v))), vec2(0.4, 0.3));
  m.roughness = 0.48; m.anisotropy = 0.8; m.metalness = 0.0;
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
  return mix(c, vec3(0.016, 0.012, 0.009), insel.mul(0.85));
}
function bodenStoff() {
  const m = new THREE.MeshStandardNodeMaterial();
  const abst = attribute('abst', 'float');
  m.colorNode = bodenFarbe(abst, float(0));
  const insel = U.insel.mul(oneMinus(smoothstep(0.0, U.inselR, abst)));
  m.roughnessNode = mix(float(0.88).sub(mx_noise_float(positionWorld.mul(300.0)).mul(0.08)), float(0.32), insel);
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
function madenStoff() {
  const m = new THREE.MeshPhysicalNodeMaterial();
  m.colorNode = vec3(0.86, 0.8, 0.67).mul(float(0.92).add(smoothstep(0.85, 1.0, uv().x).mul(-0.6)));
  m.roughness = 0.3; m.clearcoat = 0.6; m.clearcoatRoughness = 0.2;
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
  const naehe = parseFloat(such.get('naehe') || '0') || naeheJetzt(dVor.L);
  const B = build(P, naehe), S = B.schichten, V = B.vorlagen, d = B.d;
  const g = new THREE.Group();
  const boden = new THREE.Mesh(geo(S.boden, { ao: [S.boden.ao, 1], abst: [S.boden.abst, 1] }), bodenStoff());
  boden.receiveShadow = true; boden.castShadow = true; g.add(boden);
  const kr = geo(V.kruemel); g.add(instanzen(kr, kruemelStoff(S.kruemel.ton, S.kruemel.ao), S.kruemel.matrizen, S.kruemel.n));
  const st = new THREE.Mesh(geo(S.streu, { ton: [S.streu.ton, 1], stoff: [S.streu.stoff, 1] }), streuStoff()); st.castShadow = st.receiveShadow = true; g.add(st);
  const luv = S.leib.uv;
  const leib = new THREE.Mesh(geo({ ...S.leib, uv: null }, { ton: [S.leib.ton, 1], stoff: [S.leib.stoff, 1], ao: [S.leib.ao, 1], luv: [luv, 2] }), leibStoff());
  leib.castShadow = leib.receiveShadow = true; g.add(leib);
  g.add(instanzen(geo(V.haar), haarStoff(S.haare.ton), S.haare.matrizen, S.haare.n, false)); // Fell-Eigenschatten trägt die Wurzel-Verdeckung, nicht die Schattenkarte
  g.add(instanzen(geo(V.ei), eiStoff(S.eier.leer), S.eier.matrizen, S.eier.n));
  g.add(instanzen(geo(V.made), madenStoff(), S.maden.matrizen, S.maden.n));
  const fl = geo(V.fliege, { stoff: [V.fliege.stoff, 1] });
  g.add(instanzen(fl, fliegenStoff(), S.fliegen.matrizen, S.fliegen.n));
  g.add(instanzen(geo(V.fluegel), fluegelStoff(), S.fliegen.matrizen, S.fliegen.n, false));
  scene.add(g);
  U.gruen.value = d.gruen; U.marmor.value = d.marmor; U.dunkel.value = d.dunkel; U.insel.value = d.insel;
  U.inselR.value = 0.02 + 0.12 * d.insel * Math.sqrt(P.masse / 2.4);
  U.halbschatten.value = d.halbschatten;
  welt = { gruppe: g, B, ms: performance.now() - t0, naehe };
  // das Werk der Reihe (studio tetrapoda reihe --nach 'await kadaverBuehne({...})'): die Gruppe der Bühne mit ihrem Namen
  g.userData.werk = { kind: 'kadaver', preset: d.gattung, seed: d.saat, add: +d.ADD.toFixed(1), stufe: d.stufeName };
  window.__g = g;
  tafel();
  return welt;
}

// ---- Bild: Linse und Korn ----
const pipeline = new THREE.RenderPipeline(renderer);
// der Szenen-Pass mit 4 Abtastungen: der Entwurf erbte sie vom Renderer (antialias: true → renderer.samples 4), der Renderer des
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
// die Ausgabe des Entwurfs (ACES, Belichtung 1, sRGB) als eigener Knoten: der Renderer des Studios trägt die Tonkurve und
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
  el.textContent = d.gattung + ' · ' + d.stufeName + ' · ' + d.ADD.toFixed(0) + ' ADD · Gelege ' + d.gelege.length + ' · Eier ' + S.eier.gesamt + ' · Maden ' + S.maden.n + ' · Fliegen ' + S.fliegen.n + ' · Haare ' + S.haare.n;
}
// DIE BÜHNE FÜR DEN ABZUG DES STUDIOS (STUDIO_POSE, werkbank-studio-ruhe.cjs): solange der Zerfall zeichnet, steht er vorn in
// __studio.buehnen — die Sicht (ort, ziel, fov) des Halters zeichnet durch Linse, Korn und Tonkurve der Bühne, nie die Szene der Brücke
const buehne = { renderer, szene: scene, bild(K) {
  if (!welt) return false;
  camera.position.copy(K.position); camera.quaternion.copy(K.quaternion); camera.fov = K.fov; camera.updateProjectionMatrix();
  zeichnen(); return true;
} };
function anschalten() {
  const SB = window.__studio && window.__studio.buehnen;
  if (SB && SB[0] !== buehne) { const i = SB.indexOf(buehne); if (i >= 0) SB.splice(i, 1); SB.unshift(buehne); }
  if (alt) return;
  alt = { tm: renderer.toneMapping, tb: renderer.toneMappingExposure, sm: renderer.shadowMap.enabled, st: renderer.shadowMap.type, pr: renderer.getPixelRatio(), cs: renderer.outputColorSpace };
  renderer.setAnimationLoop(null);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(1);
  const ui = document.getElementById('ui'); if (ui) ui.style.opacity = '0.9';
}
function abschalten() {
  const SB = window.__studio && window.__studio.buehnen, i = SB ? SB.indexOf(buehne) : -1;
  if (i >= 0) SB.splice(i, 1);
  if (!alt) return;
  if (welt) { welt.gruppe.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); scene.remove(welt.gruppe); welt = null; }
  renderer.toneMapping = alt.tm; renderer.toneMappingExposure = alt.tb; renderer.shadowMap.enabled = alt.sm; renderer.shadowMap.type = alt.st;
  renderer.outputColorSpace = alt.cs; renderer.setPixelRatio(alt.pr); renderer.setSize(innerWidth, innerHeight);
  alt = null;
  renderer.setAnimationLoop(() => window.STUDIO.schritt && window.STUDIO.schritt(1 / 60));
}
function groesse(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
function zeichnen() { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; if (renderer.getPixelRatio() !== 1) renderer.setPixelRatio(1); linse(); pipeline.render(); }
// die Parameter: jeder Name aus ZERFALL.PARAMETER (gattung, stunden, temperatur, feuchte, masse, alterWochen, haarDichte, tageszeit,
// kornBoden, kronenHoehe, saat) oder add (Grad-Tage: stunden = add·24/temperatur) — oder welt: die Eingänge der Welt (kadaverParameter)
function setzen(o) {
  P = o.welt ? Z.kadaverParameter(o.welt) : Object.assign(Z.szene(), o.basis || {});
  for (const e of PARAMETER) if (o[e.name] != null) P[e.name] = o[e.name];
  if (o.add != null) P.stunden = o.add * 24 / Math.max(1e-6, P.temperatur);
  // die Kamera des Entwurfs (KAM0); kamera: 'leib' rückt sie mit der Länge des Leibs gegen die der Szene, {pos, ziel} setzt sie
  KAM.pos.copy(KAM0.pos); KAM.ziel.copy(KAM0.ziel);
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
  return { gattung: d.gattung, stufe: d.stufeName, ADD: +d.ADD.toFixed(1), L: +d.L.toFixed(3), k: +d.k.toFixed(3), gelege: d.gelege.length, eier: S.eier.n, maden: S.maden.n, fliegen: S.fliegen.n, haare: S.haare.n, kruemel: S.kruemel.n, naehe: Math.round(welt.naehe), aufbauMs: Math.round(welt.ms) };
};
// EIN Feld der Bühne (w × h, wie der Entwurf speichert: 1920 × 1080, naehe aus dem Schirm) — es liegt als Bild unter seinem Platz i
window.__kadaverFelder = [];
window.kadaverFeld = async function (i, o = {}, w = 1920, h = 1080) {
  anschalten(); setzen(o); groesse(w, h);
  aufbauen(); await renderer.compileAsync(scene, camera);
  zeichnen(); await new Promise((r) => setTimeout(r, 60)); zeichnen();
  const blob = await new Promise((r) => renderer.domElement.toBlob(r, 'image/png'));
  const d = welt.B.d, S = welt.B.schichten;
  window.__kadaverFelder[i] = { blob, text: (o.titel ? o.titel + ' · ' : '') + d.gattung + ' · ' + d.ADD.toFixed(0) + ' ADD · ' + d.stufeName + ' · Saat ' + d.saat + ' · Feuchte ' + d.p.feuchte + ' · ' + d.p.masse + ' kg · Eier ' + S.eier.n + ' · Maden ' + S.maden.n + ' · Fliegen ' + S.fliegen.n };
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
    schichten: { leib: S.leib.dreiecke, boden: S.boden.dreiecke, streu: S.streu.dreiecke, haare: S.haare.n, eier: S.eier.n, maden: S.maden.n, fliegen: S.fliegen.n, kruemel: S.kruemel.n },
    vorlagen: { haar: vt(welt.B.vorlagen.haar), ei: vt(welt.B.vorlagen.ei), made: vt(welt.B.vorlagen.made), fliege: vt(welt.B.vorlagen.fliege), fluegel: vt(welt.B.vorlagen.fluegel), kruemel: vt(welt.B.vorlagen.kruemel) } };
};
