// DIE BÜHNE DES ENTWURFS dichte — GESCHRIEBEN von `werkbank entwurf einbau dichte` aus artifacts/entwurf/dichte/index.html (BÜHNE nach
// KERN-ENDE, wortgleich); nie von Hand ändern, der nächste Einbau schreibt sie neu. Der Kern: phyto-wald.js DICHTE (wirt.kern).
// buehne({ renderer, kern, suche }) → das Fenster der Seite (ihre Oberfläche, z. B. fenster.DICHTE); die Seite zeichnet auf dem Renderer des Wirts.
import * as __THREE from 'three/webgpu';
import {
  Fn, float, vec2, vec3, vec4, uniform, attribute, positionWorld, normalWorld, cameraPosition, mix, smoothstep, clamp, exp, max, min, dot,
  normalize, mx_noise_float, mx_fractal_noise_float, uv, pass, screenUV, fog, positionView, sin, pow, abs, length, hash, step, fract, floor,
  dFdx, dFdy, cross, sign, transformNormalToView, varying, texture, cos, log
} from 'three/tsl';
export const KERN = {"entwurf":"dichte","datei":"phyto-wald.js","ns":"DICHTE","namen":["ARTEN","PARAMETER","standard","laubAnteil","derive","KLUMPEN","build"]};
// DER BAUER (die Art der Welt): die Seite auf einem stummen Renderer — was sie in ihre Szene legt (Gitter, Instanzen, Gruppen
// mit IHREN Stoffen), ohne Licht, Kamera und Linse; wirt.p setzt Parameter über die Vorgabe des Kerns (szene/standard)
export async function bauer(wirt) {
const __stumm = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => 0 : __stumm), apply: () => __stumm, construct: () => __stumm, set: () => true }); // prettier-ignore
const __szenen = [], Scene = class extends __THREE.Scene { constructor() { super(); __szenen.push(this); } };
const __kameras = [], PerspectiveCamera = class extends __THREE.PerspectiveCamera { constructor(...a) { super(...a); __kameras.push(this); } }; // prettier-ignore
// DIE NÄHE (Kosten je Nähe aus dem Kern): wirt.naehe (Pixel, die das Werk am Schirm des Wirts füllt) geht als Adresse `naehe` an die
// Seite; ohne sie misst die Seite an IHRER Kamera auf dem Schirm des Wirts — der stumme Renderer trägt dessen Maß, nie 0 (zerfall:
// naeheJetzt() las domElement.height = 0 → build(p, 0), die gröbste Stufe, 48 532 Dreiecke, der Streifen des Kleids zerfiel im Gitter)
const __schirm = { width: wirt.breite || globalThis.innerWidth || 1920, height: wirt.hoehe || globalThis.innerHeight || 1080, style: {}, toBlob: () => {} }; // prettier-ignore
const __r = new Proxy(__stumm, { get: (t, k) => (k === 'domElement' ? __schirm : __stumm[k]) });
if (wirt.naehe > 0) { const s = new URLSearchParams(wirt.suche || ''); s.set('naehe', String(wirt.naehe)); wirt = { ...wirt, suche: '?' + s }; } // prettier-ignore
const fenster = await seite(wirt, { WebGPURenderer: function () { return __r; }, RenderPipeline: function () { return __stumm; }, PostProcessing: function () { return __stumm; }, Scene, PerspectiveCamera }); // prettier-ignore
const gruppe = new __THREE.Group();
// das Werk ist die ERSTE Szene der Seite (die, die sie zeichnet) — spätere sind Werkzeug (zerfall: die Spiegel-Umwelt, eine Kugel r 10 m
// für PMREMGenerator.fromScene; sie im Werk blähte die Kiste auf 36 m, das Studio rahmte eine Kugel statt des Leichnams)
for (const s of __szenen.slice(0, 1)) for (const o of [...s.children]) if (o.isMesh || o.isPoints || o.isLine || (o.isGroup && o.children.length)) gruppe.add(o); // prettier-ignore
gruppe.userData.werk = { kind: 'entwurf', preset: KERN.entwurf, seed: (wirt.p && wirt.p.saat) || 0 };
// DIE SICHT DER ADRESSE: die Kamera der Seite (Ort, Blick, Öffnung), wie der Entwurf sich selbst zeigt — das Ziel ist der Punkt
// ihrer Achse, der dem Mittelpunkt des Werks am nächsten liegt; das Studio rahmt das Werk dort (studioSeiteDesWerks)
const __k0 = __kameras[__kameras.length - 1];
if (__k0) { __k0.updateMatrixWorld(true); const b = new __THREE.Box3().setFromObject(gruppe), c = b.isEmpty() ? new __THREE.Vector3() : b.getCenter(new __THREE.Vector3()), d = __k0.getWorldDirection(new __THREE.Vector3()), z = __k0.position.clone().addScaledVector(d, Math.max(0.01, c.clone().sub(__k0.position).dot(d))); gruppe.userData.sicht = { ort: __k0.position.toArray(), ziel: z.toArray(), fov: __k0.fov }; } // prettier-ignore
return { gruppe, fenster };
}
// DIE BÜHNE: die Seite auf dem Renderer des Wirts — ALLE ihre Lichter, ihre Umgebung, ihr Boden, ihre Tonkurve und Linse — → ihr
// Fenster (z. B. fenster.DICHTE); fenster.werk ist ihre erste Szene: sie trägt das Werk (userData.werk, .sicht) und zeichnet sich
// selbst in jeder Pose des Wirts (userData.zeichne(K): die Kamera der Seite an Ort, Blick und Öffnung von K durch die Kette der Seite)
// — der Wirt legt kein Licht, keinen Grund und keine Tonkurve daneben (Shingo 1985: Umrüsten ohne Nachstellen, < 10 min)
export async function buehne(wirt) {
const __r = wirt.renderer, __init = __r.init;
__r.init = async function () { __r.init = __init; return __r; }; // der Renderer des Wirts steht schon
const __szenen = [], Scene = class extends __THREE.Scene { constructor() { super(); __szenen.push(this); } };
const __kameras = [], PerspectiveCamera = class extends __THREE.PerspectiveCamera { constructor(...a) { super(...a); __kameras.push(this); } }; // prettier-ignore
const __ketten = [], RenderPipeline = __THREE.RenderPipeline && class extends __THREE.RenderPipeline { constructor(...a) { super(...a); __ketten.push(this); } }; // prettier-ignore
// der Zustand des Renderers gehört dem, der zeichnet: die Seite setzt ihre Tonkurve und Schatten, der Wirt behält Größe und seine — je Bild getauscht
const __zustand = () => ({ toneMapping: __r.toneMapping, toneMappingExposure: __r.toneMappingExposure, outputColorSpace: __r.outputColorSpace, schatten: __r.shadowMap.enabled, schattenArt: __r.shadowMap.type }); // prettier-ignore
const __setze = (z) => { __r.toneMapping = z.toneMapping; __r.toneMappingExposure = z.toneMappingExposure; __r.outputColorSpace = z.outputColorSpace; __r.shadowMap.enabled = z.schatten; __r.shadowMap.type = z.schattenArt; }; // prettier-ignore
const __wirtZ = __zustand(), __groesse = __r.getSize(new __THREE.Vector2()), __dichte = __r.getPixelRatio();
const fenster = await seite(wirt, { WebGPURenderer: function () { return __r; }, Scene, PerspectiveCamera, ...(RenderPipeline ? { RenderPipeline } : {}) }); // prettier-ignore
const __seiteZ = __zustand();
__setze(__wirtZ); __r.setPixelRatio(__dichte); __r.setSize(__groesse.x, __groesse.y, false);
const szene = __szenen[0], kamera = __kameras[__kameras.length - 1], kette = __ketten[0], oberflaeche = fenster[KERN.ns] || {}; // prettier-ignore
if (!szene || !kamera) throw new Error(`buehne ${KERN.entwurf}: die Seite legte ${__szenen.length} Szenen und ${__kameras.length} Kameras — keine Bühne zu tragen`); // prettier-ignore
szene.userData.werk = { kind: 'entwurf', preset: KERN.entwurf, seed: (wirt.p && wirt.p.saat) || 0 };
kamera.updateMatrixWorld(true);
{ const b = new __THREE.Box3().setFromObject(szene), c = b.isEmpty() ? new __THREE.Vector3() : b.getCenter(new __THREE.Vector3()), d = kamera.getWorldDirection(new __THREE.Vector3()), z = kamera.position.clone().addScaledVector(d, Math.max(0.01, c.clone().sub(kamera.position).dot(d))); szene.userData.sicht = { ort: kamera.position.toArray(), ziel: z.toArray(), fov: kamera.fov }; } // prettier-ignore
// DER GRUND IST NICHT DAS DING (Hartley & Zisserman 2004: verglichen wird nur dasselbe Objekt): was flach liegt (Höhe < 10 % seiner Breite)
// und ≥ 80 % der Breite der Bühne deckt — Boden, Krümel, Streu —, trägt userData.grund; das Studio misst Umriss und Farbe ohne ihn
// — nennt die Seite ihr Werk (userData.werk === true, wie die Maske es liest), ist Grund alles außerhalb davon
{ let w = null; szene.traverse((o) => { if (!w && o !== szene && o.userData && o.userData.werk === true) w = o; }); const v = new __THREE.Vector3(), s0 = new __THREE.Box3().setFromObject(szene).getSize(new __THREE.Vector3()), breit = Math.max(s0.x, s0.z); szene.traverse((o) => { if (!(o.isMesh || o.isPoints)) return; if (w) { let p = o; while (p && p !== w) p = p.parent; if (!p) o.userData.grund = true; return; } const s = new __THREE.Box3().setFromObject(o).getSize(v), b = Math.max(s.x, s.z); if (s.y < 0.1 * b && b >= 0.8 * breit) o.userData.grund = true; }); } // prettier-ignore
szene.userData.zeichne = (K) => {
  if (K) { kamera.position.copy(K.getWorldPosition(new __THREE.Vector3())); kamera.quaternion.copy(K.getWorldQuaternion(new __THREE.Quaternion())); kamera.fov = K.fov || kamera.fov; kamera.aspect = K.aspect || kamera.aspect; kamera.updateProjectionMatrix(); kamera.updateMatrixWorld(true); } // prettier-ignore
  const davor = __zustand(); __setze(__seiteZ);
  try { if (typeof oberflaeche.zeichnen === 'function') oberflaeche.zeichnen(); else if (kette) kette.render(); else __r.render(szene, kamera); } finally { __setze(davor); } // prettier-ignore
  return true;
};
fenster.werk = szene;
return fenster;
}
async function seite(wirt, tausch) {
const __k = wirt.p ? Object.assign({}, wirt.kern, ...['szene', 'standard'].filter((n) => typeof wirt.kern[n] === 'function').map((n) => ({ [n]: () => Object.assign(wirt.kern[n](), wirt.p) }))) : wirt.kern; // prettier-ignore
const { ARTEN, PARAMETER, standard, laubAnteil, derive, KLUMPEN, build } = __k;
const THREE = Object.assign({}, __THREE, tausch);
const __el = () => ({ value: '', textContent: '', style: {}, classList: { add() {}, remove() {} }, addEventListener() {}, appendChild() {} });
const document = { body: __el(), getElementById: __el, createElement: __el, querySelector: __el, title: '' };
const addEventListener = () => {}, location = { search: wirt.suche || '' }; // prettier-ignore
// das Fenster der Seite liest Getter und Methoden des echten Fensters an IHM (Object.create(globalThis) warf „Illegal invocation“ an devicePixelRatio, requestAnimationFrame) und schreibt in sein eigenes Fach
const window = (() => { const eigen = {}; return new Proxy(globalThis, { get: (o, k) => (k in eigen ? eigen[k] : ((v) => (typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(o) : v))(Reflect.get(o, k, o))), set: (o, k, v) => ((eigen[k] = v), true) }); })(); // prettier-ignore
const info = document.getElementById('info');
const BREIT = 1280, HOCH = 960;
const p = standard();
// Adresse: jeder PARAMETER-Wert überschreibt die Tabelle vor derive; Kamera über naehe.kamera (fov, pitch in Grad), dreh (Grad, zum Blick addiert),
// hoch (m über dem Auge — im Kern, damit die Nähe der Dreiecke vom wahren Standort aus gerechnet wird), weit (m)
const such = new URLSearchParams(location.search);
for (const e of PARAMETER) if (such.has(e.name)) p[e.name] = typeof e.wert === 'string' ? such.get(e.name) : parseFloat(such.get(e.name));
const kamAdr = {};
if (such.has('fov')) kamAdr.fovY = parseFloat(such.get('fov')) * Math.PI / 180;
if (such.has('pitch')) kamAdr.pitch = parseFloat(such.get('pitch')) * Math.PI / 180;
const naeheAdr = { breite: BREIT, hoehe: HOCH };
if (Object.keys(kamAdr).length) naeheAdr.kamera = kamAdr;
if (such.has('weit')) naeheAdr.weit = parseFloat(such.get('weit'));
if (such.has('hoch')) naeheAdr.hoch = parseFloat(such.get('hoch'));
if (such.has('abstand')) naeheAdr.abstand = parseFloat(such.get('abstand'));
if (such.has('neigung')) naeheAdr.neigung = parseFloat(such.get('neigung'));
if (such.has('dreh')) naeheAdr.dreh = parseFloat(such.get('dreh')) * Math.PI / 180;
const t0 = performance.now();
const W = build(p, naeheAdr);
const tBau = performance.now() - t0;
const D = W.d;

const renderer = new THREE.WebGPURenderer({ antialias: true });
await renderer.init();
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio * 2));
renderer.setSize(BREIT, HOCH);
renderer.toneMapping = THREE.NeutralToneMapping;
// Belichtung des Fotografen (Zonensystem): er misst das Licht, wo er steht. Belichtung ∝ (T_Szene / T_Kamera)^0,85,
// T = e^(−k·PAI·Anteil der Fläche über der Kamera). Für die Szene (Sababurg, Augenhöhe) genau 3,5.
const lichtBei = (dd, y) => Math.exp(-dd.art.kExt * dd.pai * Math.max(0, Math.min(1, (dd.kroneOben - y) / (dd.kroneOben - dd.kroneUnten))));
const D0 = derive(standard());
renderer.toneMappingExposure = 3.5 * Math.min(1.9, Math.max(0.15, Math.pow(lichtBei(D0, 1.62) / lichtBei(D, W.kam.pos[1] - W.H(W.kam.pos[0], W.kam.pos[2])), 0.8)));   // die Blende hat Grenzen: ein Fichtenforst bleibt dunkel
// Das Luftlicht ist Licht wie jedes andere: der Fotograf sieht den Dunst so hell wie in der Szene (Faktor 3,5/Belichtung, in der Szene 1)
const uLuft = uniform(3.5 / renderer.toneMappingExposure);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(W.kam.fovY * 180 / Math.PI, BREIT / HOCH, W.kam.nah || 0.1, W.kam.fern || 600);
camera.position.set(...W.kam.pos);
camera.rotation.order = 'YXZ';
camera.rotation.set(W.kam.pitch, -W.kam.yaw, 0);

// ---- Uniformen aus derive(p): dasselbe Gesetz im Kern und im Licht ----
const uLai = uniform(D.pai), uK = uniform(D.art.kExt), uOben = uniform(D.kroneOben), uUnten = uniform(D.kroneUnten);
const uBeta = uniform(D.beta), uSonne = uniform(new THREE.Vector3(...D.sonne)), uFleck = uniform(D.sonnenFleck), uDirekt = uniform(1 - p.bewoelkung);
const uDoy = uniform(p.doy);
// Farbe des Lichts im Wald (Endler 1993): gL = Anteil, der durch Blätter kommt (gelbgrün); der Rest kommt durch Lücken (Himmel, kühl)
const gL = D.gruenLicht;
const mischC = (k, w, f) => new THREE.Color(k[0] + (w[0] - k[0]) * f, k[1] + (w[1] - k[1]) * f, k[2] + (w[2] - k[2]) * f);
const uHimmel = uniform(mischC([0.80, 0.86, 0.95], [0.86, 0.93, 0.80], gL));
const uDachLicht = uniform(mischC([0.66, 0.72, 0.78], [0.74, 0.84, 0.56], gL));
const uHimmelHell = uniform(mischC([0.90, 0.93, 0.98], [0.95, 0.98, 0.93], gL));
// tiefe Sonne: der lange Weg durch die Luft nimmt das Blau (Rayleigh) – erst unter ~20°
const sinB = Math.sin(p.sonnenHoehe * Math.PI / 180), warm = Math.max(0, Math.min(1, (0.35 - sinB) / 0.35));
const uSonneF = uniform(mischC([1, 1, 1], [1.0, 0.70, 0.42], warm * warm * (3 - 2 * warm)));
// Schnee: Deckung auf Oberseiten (Krone) und am Boden (nach Interzeption)
const uSchnee = uniform(Math.min(1, p.schnee / 4)), uSchneeBoden = uniform(Math.min(1, D.schneeBoden / 3));
const schneeF = vec3(0.93, 0.95, 0.99);
// Höhe über dem Hang: Beer-Lambert, Kronentiefe und Sonnenflecken zählen vom Boden aus — dieselbe Formel wie hangRoh im Kern
const LD = W.land;
const weichT = (u, w) => max(u, 0).add(log(exp(abs(u).div(w).negate()).add(1)).mul(w));
const hangT = Fn(([x, z]) => {
  const auf = weichT(float(LD.tal).sub(z), LD.w), gg = weichT(z.sub(LD.tal), LD.w).mul(0.55 * LD.T / LD.R);
  const rin = sin(x.mul(0.0105).add(sin(z.mul(0.0041)).mul(0.8))).mul(0.6).add(sin(x.mul(0.023).add(z.mul(0.006)).add(2.1)).mul(0.4)).mul(LD.A).mul(auf.div(auf.add(150)));
  const th = float(1).sub(float(2).div(exp(gg.mul(2)).add(1)));
  const G = sin(x.mul(0.0011).add(0.7)).mul(0.22).add(sin(x.mul(0.0029).add(2.3)).mul(0.12)).add(1).mul(LD.G);
  const ga = auf.mul(LD.T).div(G), tg = float(1).sub(float(2).div(exp(ga.mul(2)).add(1)));
  return tg.mul(G).add(th.mul(LD.R)).add(rin).sub(LD.C0);
});
const yRel = LD.T ? Fn(([pw]) => pw.y.sub(hangT(pw.x, pw.z))) : Fn(([pw]) => pw.y);
// Steht die Kamera über dem Dach, geht der Blick durch offene Luft: das Luftlicht ist der Himmel, nicht das Licht unter dem Dach
const kamRel = W.kam.pos[1] - W.H(W.kam.pos[0], W.kam.pos[2]);
const uOffen = uniform(Math.max(0, Math.min(1, (kamRel - D.kroneUnten) / Math.max(1, D.kroneOben - D.kroneUnten))));

// Beer-Lambert im Bestand: Licht in Höhe y = exp(−k · PAI · Anteil der Fläche über y)
const lichtUnterDach = Fn(([y]) => {
  const ueber = clamp(uOben.sub(y).div(uOben.sub(uUnten)), 0, 1);
  return exp(uK.mul(uLai).mul(ueber).negate());
});
// Sonnenflecken: Lücken der Krone, entlang des Sonnenstrahls auf den Punkt projiziert; Anteil = P_gap (Nilson)
const sonnenFleck = Fn(([pw, tiefe]) => {
  const proj = pw.xz.sub(uSonne.xz.mul(yRel(pw).div(uSonne.y)));
  const n = mx_fractal_noise_float(vec3(proj.x.mul(0.35), proj.y.mul(0.35), 0.5), 3, 2.0, 0.55).mul(0.5).add(0.5);
  const schwelle = float(1).sub(uFleck.pow(tiefe).mul(2.2));
  return smoothstep(schwelle, schwelle.add(0.04), n);
});
const kronenTiefe = Fn(([y]) => clamp(uOben.sub(y).div(uOben.sub(uUnten)), 0, 1));
// Koschmieder-Dunst: Anteil des Luftlichts = 1 − e^(−β·r)
const dunst = Fn(() => float(1).sub(exp(uBeta.mul(length(positionWorld.sub(cameraPosition))).negate())));
// Luftlicht im Bestand: gestreut wird das Licht, das unter dem Dach ankommt (nicht der offene Himmel)
const luftLicht = Fn(() => lichtUnterDach(yRel(positionWorld)).max(uOffen))();
// offene Luft: Rayleigh-Himmel ohne das Grün des Blattlichts
const uHimmelOffen = uniform(new THREE.Color(0.74, 0.82, 0.96));
scene.fogNode = fog(mix(mix(uDachLicht, uHimmel, luftLicht).mul(luftLicht.mul(0.6).add(0.4)), uHimmelOffen, uOffen).mul(0.6).mul(uLuft), dunst());
scene.backgroundNode = Fn(() => {
  const dir = normalize(positionWorld.sub(cameraPosition));
  const ll = lichtUnterDach(float(4.0)).max(uOffen);
  const luft = mix(mix(uDachLicht, uHimmel, ll).mul(ll.mul(0.6).add(0.4)), uHimmelOffen, uOffen).mul(0.6).mul(uLuft);
  return mix(luft, mix(uHimmelHell, uHimmelOffen.mul(vec3(0.75, 0.85, 1.0)).mul(uLuft.mul(0.45)), uOffen), smoothstep(0.02, 0.45, dir.y));
})();

// Licht vom Boden: Schnee wirft zurück, was ihn erreicht – unter dichtem Dach wenig (Albedo 0,8 × Transmission)
const hemi = new THREE.HemisphereLight(mischC([0.80, 0.88, 1.0], [0.92, 1.0, 0.86], gL), new THREE.Color(0.30, 0.20, 0.10).lerp(new THREE.Color(0.55, 0.57, 0.62).multiplyScalar(Math.min(1, 3.5 * D.transmission)), Math.min(1, D.schneeBoden / 3)), 6.5);
scene.add(hemi);
// Schnee auf Oberseiten: Deckung wächst mit dem Neigungs-Cosinus, fleckig, wo er abrutscht (Hedstrom & Pomeroy 1998)
// Schnee liegt oben: von unten sieht man die dunkle Unterseite. Ohne Schnee: kein Rechnen.
const schneeAuf = p.schnee > 0 ? Fn(([n, pw, staerke]) => smoothstep(0.3, 0.8, n.y.add(mx_noise_float(pw.mul(3.1)).mul(0.25))).mul(staerke).mul(smoothstep(-0.15, 0.25, dot(n, normalize(cameraPosition.sub(pw)))))) : Fn(() => float(0));

// ---- Rinde je Art: die Gestalt ist Röhre, der Stoff kommt hier. uv.x = Umfang (0…1), uv.y = Weg entlang der Achse [m], holz.z = Radius ----
const holzA = attribute('holz', 'vec4');
function rindeMaterial(art) {
  const ri = art.rinde;
  const m = new THREE.MeshStandardNodeMaterial({ roughness: 0.82, metalness: 0 });
  const st = holzA.w.sub(float(ri * 10));
  const rindeFarbe = Fn(() => {
    const pw = positionWorld, n = normalWorld, rad = holzA.z;
    const fein = mx_fractal_noise_float(pw.mul(vec3(2.2, 0.7, 2.2)), 4, 2.1, 0.55);
    const grob = mx_noise_float(pw.mul(vec3(0.5, 0.15, 0.5)));
    const um = uv().x.mul(rad.mul(6.283)), lang = uv().y;   // Meter um den Stamm, Meter entlang
    const wetter = dot(n.xz, vec2(-0.85, 0.5)).mul(0.5).add(0.5);
    const yb = yRel(pw);
    let c;
    if (ri === 0) {   // Buche: glatt silbergrau, Grünalgen an der Wetterseite, Abflussrinnen
      const grau = mix(vec3(0.19, 0.20, 0.185), vec3(0.29, 0.30, 0.28), fein.mul(0.5).add(0.5));
      const algen = smoothstep(0.2, 0.7, wetter.mul(0.55).add(grob.mul(0.35)).add(0.42).sub(yb.mul(0.010)));
      c = mix(grau, mix(vec3(0.075, 0.115, 0.045), vec3(0.15, 0.20, 0.085), fein.mul(0.5).add(0.5)), algen.mul(0.9));
      const rinne = smoothstep(0.15, 0.55, mx_noise_float(vec3(pw.x.mul(7.0), pw.y.mul(0.25), pw.z.mul(7.0))));
      c = mix(c, vec3(0.05, 0.075, 0.035), rinne.mul(0.55));
    } else if (ri === 1) {   // Eiche: tiefe Längsrisse ab ~25 Jahren, Rippen graubraun, Risse fast schwarz, Flechten
      const riss = abs(mx_noise_float(vec3(um.mul(24.0), lang.mul(2.6), 3.0)));
      const rippe = smoothstep(0.03, 0.2, riss).mul(smoothstep(0.03, 0.08, rad));
      c = mix(vec3(0.085, 0.075, 0.065), mix(vec3(0.20, 0.18, 0.155), vec3(0.33, 0.31, 0.27), fein.mul(0.5).add(0.5)), rippe.add(smoothstep(0.06, 0.02, rad)).min(1));
      const flechte = smoothstep(0.35, 0.65, mx_noise_float(pw.mul(1.7)).add(wetter.mul(0.4)));
      c = mix(c, vec3(0.36, 0.40, 0.30), flechte.mul(rippe).mul(0.5));
    } else if (ri === 2) {   // Fichte: rotbraune, dünne, runde Schuppen; grau überlaufen; Harzflecken
      const schuppe = mx_noise_float(vec3(um.mul(28.0), lang.mul(22.0), 1.0)).mul(0.5).add(0.5);
      c = mix(vec3(0.085, 0.065, 0.05), vec3(0.19, 0.145, 0.11), schuppe);
      c = mix(c, vec3(0.17, 0.165, 0.155), smoothstep(-0.2, 0.45, fein.add(grob.mul(0.5))).mul(0.75));   // graue Flechten-/Algenhaut über der rotbraunen Schuppe
      c = mix(c, vec3(0.06, 0.04, 0.03), smoothstep(0.62, 0.8, schuppe).mul(0.5));
    } else if (ri === 3) {   // Kiefer: unten dicke graubraune Platten mit schwarzen Rissen, oben die Spiegelrinde — orange, wo die Borke dünn ist
      const platte = mx_noise_float(vec3(um.mul(13.0), lang.mul(3.2), 7.0));
      const riss = smoothstep(0.02, 0.16, abs(platte));
      const borke = mix(vec3(0.05, 0.04, 0.035), mix(vec3(0.24, 0.19, 0.16), vec3(0.36, 0.30, 0.25), fein.mul(0.5).add(0.5)), riss);
      const spiegel = mix(vec3(0.60, 0.30, 0.14), vec3(0.78, 0.48, 0.26), mx_noise_float(vec3(um.mul(12.0), lang.mul(4.0), 2.0)).mul(0.5).add(0.5));
      c = mix(borke, spiegel, smoothstep(0.14, 0.07, rad).max(smoothstep(0.45, 0.6, yb.div(uOben))));
    } else {   // Birke: weiß (Betulin), quer gestreifte schwarze Lentizellen, am dicken Fuß die schwarze rissige Borke
      const lenti = smoothstep(0.55, 0.75, mx_noise_float(vec3(um.mul(2.2), lang.mul(26.0), 5.0)));
      c = mix(vec3(0.80, 0.79, 0.75), vec3(0.88, 0.87, 0.83), fein.mul(0.5).add(0.5));
      c = mix(c, vec3(0.07, 0.06, 0.055), lenti.mul(0.85));
      const fussBorke = smoothstep(0.09, 0.16, rad).mul(smoothstep(3.5, 0.6, yb.sub(grob)));
      const riss = smoothstep(0.05, 0.25, abs(mx_noise_float(vec3(um.mul(10.0), lang.mul(1.6), 4.0))));
      c = mix(c, mix(vec3(0.05, 0.045, 0.04), vec3(0.55, 0.53, 0.5), riss.mul(0.5)), fussBorke);
      c = mix(c, vec3(0.30, 0.18, 0.12), smoothstep(0.012, 0.004, rad));   // Zweige rotbraun
    }
    // Moos: am Stammfuß (Spritzwasser, Streufeuchte) und auf Oberseiten liegender Stämme
    const fussMoos = smoothstep(1.4, 0.1, yb).mul(smoothstep(-0.2, 0.5, fein.add(wetter.mul(0.7)).add(grob.mul(0.4)))).mul(ri === 4 ? 0.4 : 1);
    const oberMoos = smoothstep(0.35, 0.85, n.y).mul(smoothstep(1.5, 2.2, st)).mul(smoothstep(-0.2, 0.3, fein));
    const moosF = mix(vec3(0.05, 0.085, 0.015), vec3(0.11, 0.16, 0.03), mx_noise_float(pw.mul(9.0)).mul(0.5).add(0.5));
    c = mix(c, moosF, clamp(max(fussMoos, oberMoos), 0, 1));
    // Totholz: stehend tot (1) bleich, Rinde in Platten ab · liegend (2–3) dunkel vermodert, Moos überzieht die Oberseite
    const steht = step(0.5, st).mul(step(st, 1.5)), liegt = step(1.5, st);
    const borkeWeg = smoothstep(-0.1, 0.2, fein.add(grob.mul(0.5))).mul(steht);
    const holzF = mix(vec3(0.30, 0.28, 0.23), vec3(0.50, 0.47, 0.40), mx_noise_float(pw.mul(vec3(1.5, 6.0, 1.5))).mul(0.5).add(0.5));
    c = mix(c, holzF, borkeWeg.mul(0.85));
    c = mix(c, holzF.mul(0.75), steht.mul(smoothstep(0.06, 0.03, rad)));   // dürre Äste: grau, ohne Rinde
    const moder = mix(vec3(0.10, 0.075, 0.05), vec3(0.17, 0.14, 0.10), fein.mul(0.5).add(0.5));
    c = mix(c, mix(moder, moosF, smoothstep(-0.2, 0.5, n.y.add(fein.mul(0.6)))), liegt.mul(0.9));
    // Schnee auf allem, was nach oben schaut; auf liegendem Holz die volle Decke
    return mix(c, schneeF, schneeAuf(n, pw, uSchnee).mul(smoothstep(0.45, 0.75, n.y).mul(0.75).add(liegt.mul(0.25))));
  });
  m.colorNode = rindeFarbe();
  // Relief: das Korn unter einem Pixel (Mikkelsen 2010: Oberflächengradient) – je Art die eigene Borke
  const relief = Fn(([pw]) => {
    const rad = holzA.z, um = uv().x.mul(rad.mul(6.283)), lang = uv().y;
    let h;
    if (ri === 0) h = mx_noise_float(pw.mul(vec3(3.0, 26.0, 3.0))).mul(0.35).add(mx_fractal_noise_float(pw.mul(vec3(9.0, 5.0, 9.0)), 3, 2.0, 0.5).mul(0.5)).add(smoothstep(0.55, 0.8, mx_noise_float(pw.mul(vec3(40.0, 120.0, 40.0)))).mul(0.25));
    else if (ri === 1) h = smoothstep(0.02, 0.25, abs(mx_noise_float(vec3(um.mul(24.0), lang.mul(2.6), 3.0)))).mul(4.0).add(mx_noise_float(pw.mul(14.0)).mul(0.4));
    else if (ri === 2) h = mx_noise_float(vec3(um.mul(28.0), lang.mul(22.0), 1.0)).mul(1.2);
    else if (ri === 3) h = smoothstep(0.02, 0.18, abs(mx_noise_float(vec3(um.mul(13.0), lang.mul(3.2), 7.0)))).mul(smoothstep(0.08, 0.15, rad)).mul(5.0).add(mx_noise_float(vec3(um.mul(14.0), lang.mul(5.0), 2.0)).mul(0.4));
    else h = smoothstep(0.55, 0.75, mx_noise_float(vec3(um.mul(2.2), lang.mul(26.0), 5.0))).mul(-0.6).add(smoothstep(0.09, 0.16, rad).mul(smoothstep(0.05, 0.25, abs(mx_noise_float(vec3(um.mul(10.0), lang.mul(1.6), 4.0))))).mul(3.0));
    const moder = step(1.5, holzA.w.sub(float(ri * 10))).mul(mx_fractal_noise_float(pw.mul(6.0), 3, 2.0, 0.6)).mul(1.5);
    return h.add(moder).mul(0.012);
  });
  m.normalNode = Fn(() => {
    const pw = positionWorld, n = normalWorld, h = relief(pw);
    const dpx = dFdx(pw), dpy = dFdy(pw), r1 = cross(dpy, n), r2 = cross(n, dpx), det = dot(dpx, r1);
    const grad = sign(det).mul(dFdx(h).mul(r1).add(dFdy(h).mul(r2)));
    return transformNormalToView(normalize(abs(det).mul(n).sub(grad)));
  })();
  m.roughnessNode = float(ri === 4 ? 0.6 : 0.85);
  m.aoNode = Fn(() => lichtUnterDach(yRel(positionWorld)).mul(smoothstep(-0.3, 0.6, yRel(positionWorld)).mul(0.5).add(0.5)))();
  m.emissiveNode = Fn(() => rindeFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(positionWorld, kronenTiefe(yRel(positionWorld)))).mul(uDirekt).mul(uSonneF).mul(5.0))();
  return m;
}
for (const name of W.arten) {
  const h = W.holz[name]; if (!h.idx.length) continue;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(h.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(h.nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(h.uv, 2));
  g.setAttribute('holz', new THREE.BufferAttribute(h.holz, 4));
  g.setIndex(new THREE.BufferAttribute(h.idx, 1));
  const mm = new THREE.Mesh(g, rindeMaterial(ARTEN[name])); mm.frustumCulled = false; scene.add(mm);
}

// ---- Boden je Waldtyp: Laubstreu (Buche/Eiche), Nadelstreu mit Moosdecke (Fichte), Sand mit Flechte und Heide (Kiefer), Gras (Birke) ----
const boden = new THREE.MeshStandardNodeMaterial({ roughness: 0.92, metalness: 0 });
const ri0 = D.art.rinde;
const bodenFarbe = Fn(() => {
  const pw = positionWorld;
  const a = mx_fractal_noise_float(vec3(pw.x.mul(0.9), pw.z.mul(0.9), 0.3), 4, 2.0, 0.55);
  const b = mx_noise_float(vec3(pw.x.mul(7.0), pw.z.mul(7.0), 1.7));
  const flecken = mx_fractal_noise_float(vec3(pw.x.mul(0.45), pw.z.mul(0.45), 9.0), 3, 2.0, 0.5).mul(0.5).add(0.5);
  let c;
  if (ri0 === 0 || ri0 === 1) {
    const c0 = ri0 ? vec3(0.24, 0.15, 0.07) : vec3(0.27, 0.13, 0.06), c1 = ri0 ? vec3(0.36, 0.25, 0.11) : vec3(0.40, 0.21, 0.09);
    c = mix(c0, c1, a.mul(0.5).add(0.5).add(b.mul(0.15)));
    c = mix(c, vec3(0.16, 0.08, 0.04), smoothstep(0.2, 0.55, mx_noise_float(vec3(pw.x.mul(0.18), pw.z.mul(0.18), 4.0))).mul(0.5));
    c = mix(c, vec3(0.06, 0.10, 0.02), smoothstep(0.55, 0.75, flecken).mul(0.85));
  } else if (ri0 === 2) {   // Fichte: Nadelstreu rotbraun, Moosteppich (Hylocomium, Pleurozium), Heidelbeere in Lücken
    c = mix(vec3(0.17, 0.09, 0.05), vec3(0.27, 0.15, 0.08), a.mul(0.5).add(0.5).add(b.mul(0.2)));
    c = mix(c, mix(vec3(0.07, 0.11, 0.025), vec3(0.15, 0.19, 0.04), b.mul(0.5).add(0.5)), smoothstep(0.38, 0.6, flecken));
    c = mix(c, vec3(0.04, 0.075, 0.03), smoothstep(0.72, 0.85, flecken).mul(0.8));
  } else if (ri0 === 3) {   // Kiefernforst: Nadelstreu ocker-grau, Drahtschmiele und Heidelbeere, Rentierflechte nur in Flecken, offener Sand selten
    c = mix(vec3(0.20, 0.14, 0.08), vec3(0.31, 0.23, 0.13), a.mul(0.5).add(0.5).add(b.mul(0.2)));
    c = mix(c, mix(vec3(0.16, 0.18, 0.06), vec3(0.27, 0.27, 0.10), b.mul(0.5).add(0.5)), smoothstep(0.4, 0.62, flecken));
    c = mix(c, vec3(0.50, 0.52, 0.44), smoothstep(0.78, 0.86, flecken).mul(0.7));
    c = mix(c, vec3(0.20, 0.13, 0.12), smoothstep(0.6, 0.8, mx_noise_float(vec3(pw.x.mul(0.3), pw.z.mul(0.3), 2.0))).mul(0.8));
  } else {   // Birken-Vorwald: Gräser (Calamagrostis), trocken-gelb und grün
    c = mix(vec3(0.30, 0.27, 0.12), vec3(0.44, 0.40, 0.20), a.mul(0.5).add(0.5).add(b.mul(0.3)));
    c = mix(c, vec3(0.14, 0.22, 0.05), smoothstep(0.45, 0.7, flecken));
  }
  // Schnee: die Tiefe kommt aus dem Kern (Baumscheiben unter den Kronen); unter 2 cm bricht die Streu durch
  const sd = smoothstep(0.004, 0.035, attribute('schnee', 'vec2').x.add(mx_noise_float(vec3(pw.x.mul(3.0), pw.z.mul(3.0), 2.0)).mul(0.012)));
  return mix(c, schneeF.mul(float(0.95).add(b.mul(0.05))), sd);
});
boden.colorNode = bodenFarbe();
boden.aoNode = Fn(() => lichtUnterDach(yRel(positionWorld).add(0.5)))();
boden.emissiveNode = Fn(() => bodenFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(positionWorld, float(1))).mul(uDirekt).mul(uSonneF).mul(5.0))();
const gBoden = new THREE.BufferGeometry();
gBoden.setAttribute('position', new THREE.BufferAttribute(W.boden.pos, 3));
gBoden.setAttribute('normal', new THREE.BufferAttribute(W.boden.nor, 3));
gBoden.setAttribute('schnee', new THREE.BufferAttribute(W.boden.sch, 2));
gBoden.setIndex(new THREE.BufferAttribute(W.boden.idx, 1));
const mBoden = new THREE.Mesh(gBoden, boden); mBoden.frustumCulled = false; scene.add(mBoden);

// ---- Laub und Nadel je Art: Seneszenz (Chlorophyll bricht ab, Carotinoide bleiben, Gerbstoffe bräunen), Austrieb, Nadeljahrgänge, Durchlicht ----
const FARBE = {   // [grün dunkel, grün hell, gelb, braun, Austrieb]
  buche: [[0.09, 0.20, 0.02], [0.16, 0.29, 0.035], [0.42, 0.33, 0.03], [0.30, 0.11, 0.025], [0.34, 0.50, 0.07]],
  eiche: [[0.08, 0.16, 0.025], [0.14, 0.23, 0.04], [0.36, 0.30, 0.06], [0.26, 0.15, 0.05], [0.36, 0.40, 0.08]],
  birke: [[0.12, 0.22, 0.03], [0.20, 0.31, 0.05], [0.55, 0.42, 0.02], [0.36, 0.22, 0.04], [0.46, 0.64, 0.10]],   // Birkenaustrieb: das hellste Grün des Waldes
  fichte: [[0.025, 0.06, 0.025], [0.05, 0.10, 0.04], [0.05, 0.10, 0.04], [0.15, 0.10, 0.05], [0.30, 0.48, 0.10]],
  kiefer: [[0.06, 0.10, 0.06], [0.10, 0.15, 0.09], [0.12, 0.15, 0.06], [0.30, 0.20, 0.08], [0.32, 0.42, 0.18]]
};
const blattA = attribute('blatt', 'vec4');
const v3 = (c) => vec3(c[0], c[1], c[2]);
const jungAnteil = (art) => Math.max(0, Math.min(1, 1 - (p.doy - art.austriebDoy) / 32)) * (p.doy >= art.austriebDoy - 4 ? 1 : 0);
function laubMaterial(art) {
  const F = FARBE[art.name];
  const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, roughness: art.nadel ? 0.7 : 0.6, metalness: 0 });
  const uVerf = uniform(p.doy - art.verfaerbDoy), uJung = uniform(jungAnteil(art));
  const laubFarbe = Fn(() => {
    const gruen = mix(v3(F[0]), v3(F[1]), blattA.z);
    let c;
    if (art.nadel) {   // Nadeljahrgänge: die jüngsten an der Zweigspitze; im Mai/Juni der Maitrieb hellgrün, sonst dunkel
      const spitze = smoothstep(1 - 1.3 / art.nadelJahre, 1 - 0.6 / art.nadelJahre, uv().y);
      c = mix(gruen, v3(F[4]), spitze.mul(uJung));
      c = mix(c, v3(F[3]), smoothstep(0.25, 0.0, uv().y).mul(0.35));   // die ältesten Nadeln innen gelblich-braun
    } else {
      const s = clamp(uVerf.sub(blattA.x).div(7.0).add(0.6), 0, 2.2);   // 0 grün … 1 gelb … 2 braun
      c = mix(mix(gruen, v3(F[2]), smoothstep(0.0, 1.0, s)), v3(F[3]), smoothstep(1.0, 2.0, s));
      c = mix(c, v3(F[4]), uJung.mul(0.85));
    }
    // Nadeln: der Schnee liegt auf jeder fast waagrechten Zweigfläche, gleich von welcher Seite die Kamera sie sieht (Hedstrom & Pomeroy 1998: Interzeption bis 60 % des Neuschnees)
    const aufNadel = art.nadel ? smoothstep(0.35, 0.7, abs(normalWorld.y).add(mx_noise_float(positionWorld.mul(2.3)).mul(0.3))).mul(uSchnee).mul(0.85) : null;
    return mix(c, schneeF, art.nadel ? aufNadel : schneeAuf(normalWorld, positionWorld, uSchnee).mul(0.5));
  });
  const farbe = laubFarbe();   // ein Knoten, einmal gerechnet, in Farbe und Leuchten benutzt
  m.colorNode = farbe;
  // Tiefe in der Krone: inneres Laub im Schatten des äußeren (Beer-Lambert in der Einzelkrone, L_Krone ≈ 3)
  const licht = Fn(() => lichtUnterDach(yRel(positionWorld)).mul(exp(float(1).sub(blattA.y).mul(-1.6))));
  const lichtN = licht();
  m.aoNode = lichtN;
  // Durchlicht: Laub transmittiert 10–20 % im Grün-Gelb, Nadeln 2–4 % (Gates 1965); gegen den Himmel gesehen leuchtet es
  const tau = art.tauBlatt / 0.15;
  m.emissiveNode = Fn(() => {
    const v = normalize(positionWorld.sub(cameraPosition));
    const gegen = smoothstep(-0.05, 0.7, v.y);
    const durch = farbe.mul(vec3(1.6, 1.9, 0.9)).mul(tau);
    const fleck = sonnenFleck(positionWorld, kronenTiefe(yRel(positionWorld))).mul(uDirekt);
    const sonne = max(dot(v, uSonne), 0).pow(3).mul(fleck);
    const grund = durch.mul(gegen.mul(3.2).add(sonne.mul(6.0))).mul(lichtN);
    // Nadeln: kaum Durchlicht, dafür Auflicht der tiefen Sonne auf den Außenseiten der Krone
    return art.nadel ? grund.add(farbe.mul(max(dot(normalWorld, uSonne), 0).add(0.15)).mul(fleck).mul(uSonneF).mul(lichtN).mul(2.5)) : grund;
  })();
  return m;
}
// Kahle Triebe: Holzfarbe der feinsten Zweige (Buche grau-violett, Birke rotbraun, Eiche graubraun), Knospen
function kahlMaterial(art) {
  const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, roughness: 0.8, metalness: 0 });
  const c0 = { buche: [0.20, 0.16, 0.15], eiche: [0.19, 0.16, 0.12], birke: [0.24, 0.12, 0.08] }[art.name] || [0.2, 0.16, 0.13];
  const farbe = Fn(() => mix(mix(v3(c0), v3(c0).mul(1.5), blattA.z), schneeF, schneeAuf(normalWorld, positionWorld, uSchnee).mul(0.7)));
  m.colorNode = farbe();
  m.aoNode = Fn(() => lichtUnterDach(yRel(positionWorld)))();
  m.emissiveNode = Fn(() => farbe().mul(max(dot(normalWorld, uSonne), 0).add(0.25)).mul(uDirekt).mul(uSonneF).mul(sonnenFleck(positionWorld, kronenTiefe(yRel(positionWorld)))).mul(3.0))();
  return m;
}
function instanzen(geo, set, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(geo.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(geo.nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(geo.uv, 2));
  g.setIndex(new THREE.BufferAttribute(geo.idx, 1));
  g.setAttribute('blatt', new THREE.InstancedBufferAttribute(set.info, 4));
  const m = new THREE.InstancedMesh(g, mat, Math.max(1, set.n));
  m.instanceMatrix = new THREE.InstancedBufferAttribute(set.m.length ? set.m : new Float32Array(16), 16);
  m.count = set.n; m.frustumCulled = false; scene.add(m); return m;
}
for (const name of W.arten) {
  const art = ARTEN[name], E = W.einheit[name], Lb = W.laub[name], lm = laubMaterial(art);
  for (const t of ['nah', 'mittel', 'fern']) if (Lb[t].n) instanzen(E[t], Lb[t], lm);
  if (E.kahl && Lb.kahl.n) instanzen(E.kahl, Lb.kahl, kahlMaterial(art));
}


// ---- Der Wald als Funktion: Kronen-Körper. Die Gestalt entsteht im Vertex aus Kronenradius, Ansatz und Höhe; die Farbe nach demselben Jahreslauf wie das Blatt ----
const kI = attribute('kI', 'vec4'), kM = attribute('kM', 'vec4'), kZ = attribute('kZ', 'vec4'), kK = attribute('k', 'vec4');
const ZWEIG = { buche: [0.20, 0.16, 0.15], eiche: [0.19, 0.16, 0.12], birke: [0.24, 0.12, 0.08], fichte: [0.2, 0.16, 0.13], kiefer: [0.2, 0.16, 0.13] };
const STAMM = { buche: [0.30, 0.30, 0.28], eiche: [0.20, 0.18, 0.15], birke: [0.70, 0.69, 0.65], fichte: [0.17, 0.12, 0.09], kiefer: [0.36, 0.20, 0.11] };
// Die Farbe EINER Krone: Verfärbung s wie am Blatt (verschub = Tage, um die der Baum dem Bestand vorausläuft), Austrieb, Maitrieb, kahl = Zweigfarbe
function kronenFarbe(art, verschub, belaubt, ton) {
  const F = FARBE[art.name], jung = float(jungAnteil(art));
  const gruen = mix(v3(F[0]), v3(F[1]), ton);
  let c;
  if (art.nadel) c = mix(gruen, v3(F[4]), jung.mul(0.35));   // der Maitrieb sitzt außen: ein Drittel der sichtbaren Fläche
  else {
    const s = clamp(float(p.doy - art.verfaerbDoy).add(verschub).div(7.0).add(0.6), 0, 2.2);
    c = mix(mix(gruen, v3(F[2]), smoothstep(0.0, 1.0, s)), v3(F[3]), smoothstep(1.0, 2.0, s));
    c = mix(c, v3(F[4]), jung.mul(0.85));
  }
  return mix(v3(ZWEIG[art.name]), c, belaubt);
}
function koerperMaterial(art) {
  const m = new THREE.MeshStandardNodeMaterial({ roughness: 0.85, metalness: 0 });
  const amp = KLUMPEN[art.name], P = attribute('position', 'vec3');
  const co = cos(kI.w), si = sin(kI.w);
  const ux = P.x.mul(co).sub(P.z.mul(si)), uz = P.x.mul(si).add(P.z.mul(co));
  const L = kM.z.sub(kM.y).max(0.1), kr = kK.x;
  // Rauheit: die Krone ist ein Haufen von Ast-Kuppeln (Buche, Eiche, Kiefer) oder ein glatter Kegel (Fichte)
  const kl = mx_noise_float(vec3(ux.mul(1.9).add(kZ.z.mul(53.0)), kK.y.mul(L).div(kM.x.max(0.4)).mul(1.1), uz.mul(1.9))).mul(amp).mul(kK.z.add(0.25)).mul(kr);
  const R = mix(kM.w, kM.x.mul(kK.z.add(kl)), kr);
  const y = mix(kK.y.mul(kM.y).mul(1.02), kM.y.add(kK.y.mul(L)), kr);
  m.positionNode = vec3(kI.x.add(ux.mul(R)), kI.y.add(y), kI.z.add(uz.mul(R)));
  const nV = varying(normalize(mix(vec3(ux, 0, uz), vec3(ux, kM.x.mul(kK.w).negate().div(L), uz), kr)));
  m.normalNode = transformNormalToView(normalize(nV));
  // Licht der Krone: die Oberseite sieht den Himmel (Kuppel-Selbstschatten nach t), die Unterseite steht im Licht unter dem Dach (Beer-Lambert)
  const ao = Fn(() => mix(lichtUnterDach(yRel(positionWorld)).max(kZ.w.mul(0.6)), mix(lichtUnterDach(yRel(positionWorld)).max(kZ.w), mix(float(0.35), float(1), pow(kK.y, 0.8)), smoothstep(-0.2, 0.6, nV.y)), kr))();
  const farbe = Fn(() => {
    let c = kronenFarbe(art, kZ.y, kZ.x, kZ.z);
    const klump = mx_fractal_noise_float(positionWorld.mul(art.nadel ? 1.4 : 0.7), 2, 2.0, 0.5).mul(0.5).add(0.5);
    c = c.mul(smoothstep(0.2, 0.8, klump).mul(0.55).add(0.45));
    // Schnee auf dem Kegel: jede Zweig-Etage trägt ihn, auch an steilen Flanken (die Etagen sind waagrecht, nicht der Mantel)
    const sch = art.nadel ? smoothstep(-0.05, 0.55, nV.y.add(mx_noise_float(positionWorld.mul(1.3)).mul(0.4))).mul(uSchnee).mul(0.8) : smoothstep(0.35, 0.8, nV.y.add(mx_noise_float(positionWorld.mul(0.9)).mul(0.3))).mul(uSchnee).mul(float(0.6).sub(kZ.x.mul(0.35)));
    return mix(v3(STAMM[art.name]), mix(c, schneeF, sch), kr);
  })();
  m.colorNode = farbe;
  m.aoNode = ao;
  m.emissiveNode = farbe.mul(max(dot(nV, uSonne), 0)).mul(uDirekt).mul(uSonneF).mul(ao).mul(2.5);
  if (!art.nadel) { m.alphaHash = true; m.opacityNode = mix(float(0.5), float(1), kZ.x).max(float(1).sub(kr)); }   // kahle Krone: man sieht durch das Astwerk
  return m;
}
const KO = W.koerper;
for (const name of W.arten) {
  const art = ARTEN[name], mat = koerperMaterial(art);
  KO.geo[name].forEach((geo, k) => {
    const set = KO.sets[name][k]; if (!set.n) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(geo.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(geo.pos, 3));
    g.setAttribute('k', new THREE.BufferAttribute(geo.k, 4));
    g.setIndex(new THREE.BufferAttribute(geo.idx, 1));
    g.setAttribute('kI', new THREE.InstancedBufferAttribute(set.I, 4));
    g.setAttribute('kM', new THREE.InstancedBufferAttribute(set.M, 4));
    g.setAttribute('kZ', new THREE.InstancedBufferAttribute(set.Z, 4));
    const mesh = new THREE.InstancedMesh(g, mat, set.n); mesh.frustumCulled = false; scene.add(mesh);
  });
}
// ---- Der Boden trägt das Dach, wo die Krone unter 2 px fällt: dieselbe Kronenfarbe, dieselbe Mischung und dieselben Lücken (Karte des Kerns);
//      außerhalb des Waldes die Wiese. Übergang: die Körper wachsen zwischen 2 und 3,5 px aus dem Punkt, der Boden gibt das Dach im selben Band ab ----
if (W.karte) {
  const KA = W.karte;
  const dachTex = new THREE.DataTexture(KA.daten, KA.N, KA.N, THREE.RGBAFormat);
  dachTex.magFilter = THREE.LinearFilter; dachTex.minFilter = THREE.LinearFilter; dachTex.needsUpdate = true;
  const uPxM = uniform(W.kam.pxProMeter), uFK = uniform(KO.f), uRk = uniform(KO.rk);
  const kNode = texture(dachTex, vec2(positionWorld.x.sub(KA.x0).div(KA.x1 - KA.x0), positionWorld.z.sub(KA.z0).div(KA.z1 - KA.z0)));
  const uvK = vec2(positionWorld.x.sub(KA.x0).div(KA.x1 - KA.x0), positionWorld.z.sub(KA.z0).div(KA.z1 - KA.z0));
  const maske = kNode.x.mul(step(0.0, uvK.x)).mul(step(uvK.x, 1.0)).mul(step(0.0, uvK.y)).mul(step(uvK.y, 1.0));   // außerhalb der Karte kein Wald
  const wF = Fn(() => float(1).sub(smoothstep(2.0, 3.5, uRk.mul(2).mul(uPxM).div(length(positionWorld.sub(cameraPosition))).div(uFK))))();
  const a1 = D.art, a2 = D.art2 || D.art, b1 = laubAnteil(p.doy, a1), b2 = laubAnteil(p.doy, a2);
  const cDach = Fn(() => {
    let c = mix(kronenFarbe(a1, float(0), float(b1), float(0.5)), kronenFarbe(a2, float(0), float(b2), float(0.5)), kNode.y);
    const n = mx_noise_float(vec3(positionWorld.x.div(KO.c), positionWorld.z.div(KO.c), 5.0)).mul(0.5).add(0.5);
    c = c.mul(n.mul(0.3).add(0.6));                                     // Mittel aus Licht und Schatten der Kuppeln
    c = mix(c, vec3(0.02, 0.025, 0.015), kNode.z.mul(0.6));             // Gruppen-Lücken liegen im Schatten
    // Schnee: ein Nadeldach trägt ihn zur Hälfte, ein kahles Laubdach zeigt den Schnee am Boden durch das Astwerk
    const s1 = a1.nadel ? 0.5 : 0.5 * (1 - b1), s2 = a2.nadel ? 0.5 : 0.5 * (1 - b2);
    return mix(c, schneeF, mix(float(s1), float(s2), kNode.y).mul(uSchnee));
  })();
  const gruenW = p.doy > 115 && p.doy < 300 ? [0.16, 0.26, 0.06] : [0.30, 0.27, 0.15];
  const cWiese = p.schnee > 0 ? schneeF.mul(0.97) : Fn(() => v3(gruenW).mul(mx_noise_float(vec3(positionWorld.x.mul(0.05), positionWorld.z.mul(0.05), 3.0)).mul(0.25).add(0.9)))();
  const cBoden = bodenFarbe();
  boden.colorNode = mix(cWiese, mix(cBoden, cDach, wF), maske);
  boden.aoNode = mix(float(1), mix(lichtUnterDach(yRel(positionWorld).add(0.5)), float(0.8), wF), maske);
  const sonneB = max(dot(normalWorld, uSonne), 0).mul(uDirekt).mul(uSonneF);
  boden.emissiveNode = sonneB.mul(mix(cWiese.mul(5.0), mix(cBoden.mul(sonnenFleck(positionWorld, float(1))).mul(5.0), cDach.mul(2.0), wF), maske));
}

// ---- Streu-Blätter (trocken, eingerollt) oder Zapfen ----
const streuM = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, roughness: 0.75, metalness: 0 });
const zapfen = !!W.streuBlatt.zapfen;
const uFrisch = uniform(Math.max(0, Math.min(1, (p.doy - D.art.verfaerbDoy - D.art.fallVerzug + 10) / 25)) * (p.doy < 360 ? 1 : 0));
const streuFarbe = Fn(() => {
  const z = blattA.x, z2 = blattA.y;
  if (zapfen) {   // Zapfen: Schuppenringe, Spitzen heller, Grund dunkel
    const ring = fract(uv().y.mul(7.0).add(uv().x.mul(2.0)));
    return mix(vec3(0.16, 0.09, 0.05), vec3(0.42, 0.27, 0.15), smoothstep(0.2, 0.8, ring).mul(z.mul(0.4).add(0.6)));
  }
  const c = ri0 === 4 ? mix(vec3(0.42, 0.30, 0.05), vec3(0.62, 0.48, 0.08), z) : ri0 === 1 ? mix(vec3(0.25, 0.15, 0.07), vec3(0.40, 0.27, 0.11), z) : mix(vec3(0.28, 0.13, 0.055), vec3(0.50, 0.26, 0.10), z);   // Birke goldgelb, Eiche lederbraun
  const frisch = mix(c, vec3(0.58, 0.30, 0.08), uFrisch.mul(step(z2, 0.7)));   // frisch gefallenes Laub leuchtet orange
  const alt = mix(frisch, vec3(0.13, 0.07, 0.035), smoothstep(0.75, 1.0, z2));   // Vorjahreslaub, dunkler
  const rand = smoothstep(0.35, 0.5, abs(uv().x.sub(0.5)));
  return mix(alt, alt.mul(0.7), rand);
});
streuM.colorNode = streuFarbe();
streuM.aoNode = Fn(() => lichtUnterDach(yRel(positionWorld).add(0.5)))();
streuM.emissiveNode = Fn(() => streuFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(positionWorld, float(1))).mul(uDirekt).mul(uSonneF).mul(5.0))();
if (W.streu.n) instanzen(W.streuBlatt, W.streu, streuM);

// ---- Bild: Vignette und Korn eines Kleinbild-Sensors ----
let pipeline = null;
try {
  pipeline = new THREE.RenderPipeline(renderer);
  const sp = pass(scene, camera);
  pipeline.outputNode = Fn(() => {
    const c = sp.getTextureNode().toVar();
    const d = screenUV.sub(0.5).mul(vec2(1.0, 0.75)), v = float(1).sub(dot(d, d).mul(0.9));
    const korn = fract(sin(dot(floor(screenUV.mul(vec2(2560.0, 1920.0))), vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5).mul(0.02);
    return vec4(c.rgb.mul(v).add(korn), 1);
  })();
} catch (e) { pipeline = null; console.warn('Pipeline', e); }

function zeichne() { if (pipeline) pipeline.render(); else renderer.render(scene, camera); }
let ms = 0;
async function messe(n = 8) {
  const t = []; for (let i = 0; i < n; i++) { const a = performance.now(); zeichne(); await renderer.backend.device.queue.onSubmittedWorkDone(); t.push(performance.now() - a); }
  t.sort((x, y) => x - y); return t[Math.floor(n / 2)];
}
zeichne();
ms = await messe(6);
const K = W.kosten;
info.textContent = `Dichte · ${D.art.latein}${D.art2 ? ' + ' + D.art2.latein : ''} · ${p.alter > 0 ? p.alter + ' J.' : 'Plenter'} · Tag ${p.doy} · SDI ${D.sdiZiel.toFixed(0)} · N ${D.N.toFixed(0)}/ha · G ${D.G.toFixed(1)} m²/ha · PAI ${D.pai.toFixed(1)} · Licht am Boden ${(D.transmission * 100).toFixed(1)} %\n` +
  `${(K.gesamt / 1e6).toFixed(2)} M Dreiecke (Holz ${(K.holz / 1e6).toFixed(2)} · Laub ${(K.laub / 1e6).toFixed(2)} · Streu ${(K.streu / 1e6).toFixed(2)}) · ${K.aufrufe} Aufrufe · σ ${K.sigma} px · ${W.nBaum} Bäume · Körper ${((K.koerper || 0) / 1e6).toFixed(2)} M · Bau ${tBau.toFixed(0)} ms · Bild ${ms.toFixed(1)} ms`;
window.__stand = { dreiecke: W.dreiecke, kosten: K, baeume: W.nBaum, bau: tBau, ms, calls: renderer.info.render.drawCalls, belichtung: renderer.toneMappingExposure };
window.__schnapp = async (datei = 'bild.jpg', ohneInfo = true) => {
  if (ohneInfo) info.style.display = 'none';
  zeichne();
  const src = renderer.domElement, c = document.createElement('canvas'); c.width = BREIT; c.height = HOCH;
  const bmp = await createImageBitmap(src);
  c.getContext('2d').drawImage(bmp, 0, 0, BREIT, HOCH);
  const url = c.toDataURL('image/jpeg', 0.93);
  const r = await fetch('/speichern?datei=' + datei, { method: 'POST', body: url });
  info.style.display = '';
  return await r.text();
};
window.__dbg = { scene, renderer, camera, uBeta, uLai, uDirekt, hemi, zeichne, THREE };
window.__fertig = true;
return window;
}
