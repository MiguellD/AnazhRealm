// DIE BÜHNE DER DICHTE (einbauer3 13.12.) — der freie Entwurf artifacts/entwurf/dichte wird das Wald-Studio: das Gesetzbuch
// wortgleich im Kern (phyto-wald.js DICHTE: derive → bestand → gelaende → baum → build), hier seine Bühne WORTGLEICH aus dem Entwurf
// (index.html, das Modul nach KERN-ENDE): Licht unter dem Dach (Beer-Lambert), Sonnenflecken (Nilson), Koschmieder-Dunst, Rinde mit
// Algen, Stammabfluss, Moos und Totholz, Relief (Mikkelsen), Boden, Laub mit Seneszenz und Durchlicht, Streu, Vignette und Korn — auf
// dem Renderer des Studios. Die Ausgabe des Entwurfs reist mit: Neutral-Tonkurve, Belichtung 3,5, sRGB, 4× MSAA, 2× überabgetastet.
// Die Eingänge: die PARAMETER des Entwurfs (p) oder die Namen der Welt (welt → __phytoCore.dichteParameter, laut beim fehlenden Namen).
// Griffe: dichteBuehne(o) · dichteBuehne({aus: true}) · dichteFeld(i, o) · dichteBlatt(o) · dichteVergleich(i, neben) · dichteMessen(n)
// · dichteStueck(i, n). Adresse: ?dichte zeigt die Szene des Entwurfs beim Laden.
import * as THREE from 'three/webgpu';
import {
  Fn, float, vec2, vec3, vec4, uniform, attribute, positionWorld, normalWorld, cameraPosition, mix, smoothstep, clamp, exp, max, min, dot,
  normalize, mx_noise_float, mx_fractal_noise_float, uv, pass, screenUV, fog, positionView, sin, pow, abs, length, hash, step, fract, floor,
  dFdx, dFdy, cross, sign, transformNormalToView
} from 'three/tsl';

/* global renderer */
const warte = () => new Promise((r) => { const t = () => (window.__phytoCore && window.__phytoCore.DICHTE && typeof renderer !== 'undefined' && renderer && renderer.backend && renderer.backend.device ? r() : setTimeout(t, 100)); t(); });
await warte();
const R = renderer;
const kern = () => window.__phytoCore.DICHTE;

let welt = null, alt = null;

// EIN Aufbau = der Entwurf von `const W = build(...)` bis `zeichne()` — Wort für Wort, nur die Zeichenfläche ist die des Studios
function aufbauen(p, BREIT, HOCH) {
  const { build } = kern();
  const t0 = performance.now();
  const W = build(p, { breite: BREIT, hoehe: HOCH });
  const tBau = performance.now() - t0;
  const D = W.d;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(W.kam.fovY * 180 / Math.PI, BREIT / HOCH, 0.1, 600);
  camera.position.set(...W.kam.pos);
  camera.rotation.order = 'YXZ';
  camera.rotation.set(W.kam.pitch, -W.kam.yaw, 0);

  // ---- Uniformen aus derive(p): dasselbe Gesetz im Kern und im Licht ----
  const uLai = uniform(D.lai), uK = uniform(D.art.kExt), uOben = uniform(D.kroneOben), uUnten = uniform(D.kroneUnten);
  const uBeta = uniform(D.beta), uSonne = uniform(new THREE.Vector3(...D.sonne)), uFleck = uniform(D.sonnenFleck), uDirekt = uniform(1 - p.bewoelkung);
  const uVerf = uniform((p.doy - D.art.verfaerbDoy));
  const uHimmel = uniform(new THREE.Color(0.86, 0.93, 0.80));
  // Licht unter dem Dach ist grün-gelb gefiltert: Blätter transmittieren 500–600 nm, schlucken Rot und Blau (Gates 1965)
  const uDachLicht = uniform(new THREE.Color(0.74, 0.84, 0.56));

  // Beer-Lambert im Bestand: Licht in Höhe y = exp(−k · LAI · Anteil der Blattfläche über y)
  const lichtUnterDach = Fn(([y]) => {
    const ueber = clamp(uOben.sub(y).div(uOben.sub(uUnten)), 0, 1);
    return exp(uK.mul(uLai).mul(ueber).negate());
  });
  // Sonnenflecken: Lücken der Krone, entlang des Sonnenstrahls auf den Punkt projiziert; Anteil = P_gap (Nilson)
  const sonnenFleck = Fn(([pw, tiefe]) => {
    const proj = pw.xz.sub(uSonne.xz.mul(pw.y.div(uSonne.y)));
    const n = mx_fractal_noise_float(vec3(proj.x.mul(0.35), proj.y.mul(0.35), 0.5), 3, 2.0, 0.55).mul(0.5).add(0.5);
    const schwelle = float(1).sub(uFleck.pow(tiefe).mul(2.2));
    return smoothstep(schwelle, schwelle.add(0.04), n);
  });
  // Koschmieder-Dunst: Anteil des Luftlichts = 1 − e^(−β·r)
  const dunst = Fn(() => float(1).sub(exp(uBeta.mul(length(positionWorld.sub(cameraPosition))).negate())));
  // Luftlicht im Bestand: gestreut wird das Licht, das unter dem Dach ankommt (nicht der offene Himmel)
  scene.fogNode = fog(mix(uDachLicht, uHimmel, lichtUnterDach(positionWorld.y)).mul(lichtUnterDach(positionWorld.y).mul(0.6).add(0.4)).mul(0.6), dunst());

  // Hintergrund: unendlicher Weg = volles Luftlicht in Augenhöhe, darüber der Himmel durch die Lücken
  scene.backgroundNode = Fn(() => {
    const dir = normalize(positionWorld.sub(cameraPosition));
    const luft = mix(uDachLicht, uHimmel, lichtUnterDach(float(4.0))).mul(lichtUnterDach(float(4.0)).mul(0.6).add(0.4)).mul(0.6);
    return mix(luft, vec3(0.95, 0.98, 0.93), smoothstep(0.02, 0.45, dir.y));
  })();

  const hemi = new THREE.HemisphereLight(new THREE.Color(0.92, 1.0, 0.86), new THREE.Color(0.30, 0.20, 0.10), 6.5);
  scene.add(hemi);

  // ---- Rinde: Buche glatt-silbergrau, Grünalgen an der Wetterseite, Moos am Stammfuß ----
  const holzA = attribute('holz', 'vec4');
  const rinde = new THREE.MeshStandardNodeMaterial({ roughness: 0.82, metalness: 0 });
  const rindeFarbe = Fn(() => {
    const pw = positionWorld, n = normalWorld, st = holzA.w;
    const fein = mx_fractal_noise_float(pw.mul(vec3(2.2, 0.7, 2.2)), 4, 2.1, 0.55);
    const grob = mx_noise_float(pw.mul(vec3(0.5, 0.15, 0.5)));
    const grau = mix(vec3(0.19, 0.20, 0.185), vec3(0.29, 0.30, 0.28), fein.mul(0.5).add(0.5));
    // Wetterseite West/Südwest: Regen läuft ab, Pleurococcus/Desmococcus wächst (Grünalgenbelag)
    const wetter = dot(n.xz, vec2(-0.85, 0.5)).mul(0.5).add(0.5);
    const yb = pw.y;
    const algen = smoothstep(0.2, 0.7, wetter.mul(0.55).add(grob.mul(0.35)).add(0.42).sub(yb.mul(0.010)));
    const algenF = mix(vec3(0.075, 0.115, 0.045), vec3(0.15, 0.20, 0.085), fein.mul(0.5).add(0.5));
    let c = mix(grau, algenF, algen.mul(0.9));
    // Stammabfluss: Buche leitet 10–20 % des Niederschlags am Stamm ab (Lehre der glatten Rinde; Levia & Frost 2003);
    // in den Ablaufrinnen sitzen dunkle Algen-Streifen, senkrecht gezogen
    const rinne = smoothstep(0.15, 0.55, mx_noise_float(vec3(pw.x.mul(7.0), pw.y.mul(0.25), pw.z.mul(7.0))));
    c = mix(c, vec3(0.05, 0.075, 0.035), rinne.mul(0.55));
    // Moos: am Stammfuß (Spritzwasser, Streufeuchte) und auf Oberseiten liegender Stämme
    const fussMoos = smoothstep(1.4, 0.1, yb).mul(smoothstep(-0.2, 0.5, fein.add(wetter.mul(0.7)).add(grob.mul(0.4))));
    const oberMoos = smoothstep(0.35, 0.85, n.y).mul(smoothstep(1.5, 2.2, st)).mul(smoothstep(-0.2, 0.3, fein));
    const moos = max(fussMoos, oberMoos);
    const moosF = mix(vec3(0.05, 0.085, 0.015), vec3(0.11, 0.16, 0.03), mx_noise_float(pw.mul(9.0)).mul(0.5).add(0.5));
    c = mix(c, moosF, clamp(moos, 0, 1));
    // Totholz: Rinde fällt in Platten, darunter bleiches, zersetztes Holz mit dunklen Pilz-Zonen
    // stehend tot (1): bleich, Rinde in Platten ab · liegend (2–3): dunkel vermodert, Moos überzieht die Oberseite
    const steht = step(0.5, st).mul(step(st, 1.5)), liegt = step(1.5, st);
    const borkeWeg = smoothstep(-0.1, 0.2, fein.add(grob.mul(0.5))).mul(steht);
    const holzF = mix(vec3(0.30, 0.28, 0.23), vec3(0.50, 0.47, 0.40), mx_noise_float(pw.mul(vec3(1.5, 6.0, 1.5))).mul(0.5).add(0.5));
    c = mix(c, holzF, borkeWeg.mul(0.85));
    const moder = mix(vec3(0.10, 0.075, 0.05), vec3(0.17, 0.14, 0.10), fein.mul(0.5).add(0.5));
    c = mix(c, mix(moder, moosF, smoothstep(-0.2, 0.5, n.y.add(fein.mul(0.6)))), liegt.mul(0.9));
    return c;
  });
  rinde.colorNode = rindeFarbe();
  // Relief der Rinde: Buche glatt mit Querrunzeln (Elefantenhaut) und Lentizellen; Moos und Moder buckelig.
  // Gestalt bleibt Geometrie; dies ist das Korn unter einem Pixel (Mikkelsen 2010: Oberflächengradient)
  const relief = Fn(([pw]) => {
    const quer = mx_noise_float(pw.mul(vec3(3.0, 26.0, 3.0))).mul(0.35);
    const fleck = mx_fractal_noise_float(pw.mul(vec3(9.0, 5.0, 9.0)), 3, 2.0, 0.5).mul(0.5);
    const lenti = smoothstep(0.55, 0.8, mx_noise_float(pw.mul(vec3(40.0, 120.0, 40.0)))).mul(0.25);
    const st = holzA.w, moder = step(1.5, st).mul(mx_fractal_noise_float(pw.mul(6.0), 3, 2.0, 0.6)).mul(1.5);
    return quer.add(fleck).add(lenti).add(moder).mul(0.012);
  });
  rinde.normalNode = Fn(() => {
    const pw = positionWorld, n = normalWorld, h = relief(pw);
    const dpx = dFdx(pw), dpy = dFdy(pw), r1 = cross(dpy, n), r2 = cross(n, dpx), det = dot(dpx, r1);
    const grad = sign(det).mul(dFdx(h).mul(r1).add(dFdy(h).mul(r2)));
    return transformNormalToView(normalize(abs(det).mul(n).sub(grad)));
  })();
  rinde.roughnessNode = float(0.85);
  rinde.aoNode = Fn(() => lichtUnterDach(positionWorld.y).mul(smoothstep(-0.3, 0.6, positionWorld.y).mul(0.5).add(0.5)))();
  rinde.emissiveNode = Fn(() => {
    const L = uSonne, n = normalWorld;
    return rindeFarbe().mul(max(dot(n, L), 0)).mul(sonnenFleck(positionWorld, clamp(uOben.sub(positionWorld.y).div(uOben.sub(uUnten)), 0, 1))).mul(uDirekt).mul(5.0);
  })();

  const gHolz = new THREE.BufferGeometry();
  gHolz.setAttribute('position', new THREE.BufferAttribute(W.holz.pos, 3));
  gHolz.setAttribute('normal', new THREE.BufferAttribute(W.holz.nor, 3));
  gHolz.setAttribute('uv', new THREE.BufferAttribute(W.holz.uv, 2));
  gHolz.setAttribute('holz', new THREE.BufferAttribute(W.holz.holz, 4));
  gHolz.setIndex(new THREE.BufferAttribute(W.holz.idx, 1));
  const mHolz = new THREE.Mesh(gHolz, rinde); mHolz.frustumCulled = false; scene.add(mHolz);

  // ---- Boden: Buchenstreu, rotbraun; Feuchte-Flecken, Moos-Polster ----
  const boden = new THREE.MeshStandardNodeMaterial({ roughness: 0.92, metalness: 0 });
  const bodenFarbe = Fn(() => {
    const pw = positionWorld;
    const a = mx_fractal_noise_float(vec3(pw.x.mul(0.9), pw.z.mul(0.9), 0.3), 4, 2.0, 0.55);
    const b = mx_noise_float(vec3(pw.x.mul(7.0), pw.z.mul(7.0), 1.7));
    const c0 = vec3(0.27, 0.13, 0.06), c1 = vec3(0.40, 0.21, 0.09), feucht = vec3(0.16, 0.08, 0.04);
    let c = mix(c0, c1, a.mul(0.5).add(0.5).add(b.mul(0.15)));
    c = mix(c, feucht, smoothstep(0.2, 0.55, mx_noise_float(vec3(pw.x.mul(0.18), pw.z.mul(0.18), 4.0))).mul(0.5));
    const moos = smoothstep(0.55, 0.75, mx_fractal_noise_float(vec3(pw.x.mul(0.45), pw.z.mul(0.45), 9.0), 3, 2.0, 0.5).mul(0.5).add(0.5));
    return mix(c, vec3(0.06, 0.10, 0.02), moos.mul(0.85));
  });
  boden.colorNode = bodenFarbe();
  boden.aoNode = Fn(() => lichtUnterDach(positionWorld.y.add(0.5)))();
  boden.emissiveNode = Fn(() => bodenFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(positionWorld, float(1))).mul(uDirekt).mul(5.0))();
  const gBoden = new THREE.BufferGeometry();
  gBoden.setAttribute('position', new THREE.BufferAttribute(W.boden.pos, 3));
  gBoden.setAttribute('normal', new THREE.BufferAttribute(W.boden.nor, 3));
  gBoden.setIndex(new THREE.BufferAttribute(W.boden.idx, 1));
  const mBoden = new THREE.Mesh(gBoden, boden); mBoden.frustumCulled = false; scene.add(mBoden);

  // ---- Laub: Seneszenz (Chlorophyll bricht ab, Carotinoide bleiben, Gerbstoffe bräunen), Durchlicht ----
  const blattA = attribute('blatt', 'vec4');
  const laubFarbe = Fn(() => {
    // s: 0 grün … 1 gelb … 2 braun
    const s = clamp(uVerf.sub(blattA.x).div(7.0).add(0.6), 0, 2.2);
    const gruen = mix(vec3(0.09, 0.20, 0.02), vec3(0.16, 0.29, 0.035), blattA.z);
    const gelb = vec3(0.42, 0.33, 0.03), braun = vec3(0.30, 0.11, 0.025);
    const c = mix(gruen, gelb, smoothstep(0.0, 1.0, s));
    return mix(c, braun, smoothstep(1.0, 2.0, s));
  });
  function laubMaterial() {
    const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, roughness: 0.6, metalness: 0 });
    m.colorNode = laubFarbe();
    // Tiefe in der Krone: inneres Laub im Schatten des äußeren (Beer-Lambert in der Einzelkrone, L_Krone ≈ 3)
    const licht = Fn(() => lichtUnterDach(positionWorld.y).mul(exp(float(1).sub(blattA.y).mul(-1.6))));
    m.aoNode = licht();
    // Durchlicht: Blatt transmittiert ~ 15 % im Grün-Gelb (Gates 1965); gegen den Himmel gesehen leuchtet es
    m.emissiveNode = Fn(() => {
      const v = normalize(positionWorld.sub(cameraPosition));
      const gegen = smoothstep(-0.05, 0.7, v.y);
      const durch = laubFarbe().mul(vec3(1.6, 1.9, 0.9));
      const sonne = max(dot(v, uSonne), 0).pow(3).mul(uDirekt).mul(sonnenFleck(positionWorld, clamp(uOben.sub(positionWorld.y).div(uOben.sub(uUnten)), 0, 1)));
      return durch.mul(gegen.mul(3.2).add(sonne.mul(6.0))).mul(licht());
    })();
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
  const laubM = laubMaterial();
  if (W.laub.nah.n) instanzen(W.trieb.nah, W.laub.nah, laubM);
  instanzen(W.trieb.fern, W.laub.fern, laubM);

  // ---- Streu-Blätter (trocken, eingerollt) ----
  const streuM = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, roughness: 0.75, metalness: 0 });
  const streuFarbe = Fn(() => {
    const z = blattA.x, z2 = blattA.y;
    const c = mix(vec3(0.28, 0.13, 0.055), vec3(0.50, 0.26, 0.10), z);
    const alt = mix(c, vec3(0.13, 0.07, 0.035), smoothstep(0.75, 1.0, z2));          // Vorjahreslaub, dunkler
    const rand = smoothstep(0.35, 0.5, abs(uv().x.sub(0.5)));
    return mix(alt, alt.mul(0.7), rand);
  });
  streuM.colorNode = streuFarbe();
  streuM.aoNode = Fn(() => lichtUnterDach(positionWorld.y.add(0.5)))();
  streuM.emissiveNode = Fn(() => streuFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(positionWorld, float(1))).mul(uDirekt).mul(5.0))();
  instanzen(W.streuBlatt, W.streu, streuM);

  // ---- Bild: Vignette und Korn eines Kleinbild-Sensors ----
  // Die Ausgabe des Entwurfs (Neutral, Belichtung 3,5, sRGB — dort die Farb-Ausgabe des Renderers) steht hier im Knoten: der Renderer
  // des Studios trägt eigene Kurve und Belichtung, die Bühne der Dichte zeichnet unter der des Entwurfs. 4× MSAA wie antialias: true.
  const pipeline = new THREE.RenderPipeline(R);
  const sp = pass(scene, camera, { samples: 4 });
  const { toneMapping: tonKurve, workingToColorSpace: zumSchirm } = THREE.TSL;
  pipeline.outputColorTransform = false;
  pipeline.outputNode = Fn(() => {
    const c = sp.getTextureNode().toVar();
    const d = screenUV.sub(0.5).mul(vec2(1.0, 0.75)), v = float(1).sub(dot(d, d).mul(0.9));
    const korn = fract(sin(dot(floor(screenUV.mul(vec2(2560.0, 1920.0))), vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5).mul(0.02);
    return vec4(zumSchirm(tonKurve(THREE.NeutralToneMapping, float(3.5), vec4(c.rgb.mul(v).add(korn), 1)), THREE.SRGBColorSpace).rgb, 1);
  })();
  return { W, D, p, scene, camera, pipeline, tBau, BREIT, HOCH };
}

function anschalten() {
  if (alt) return;
  alt = { loop: R._animation ? R._animation._animationLoop : null, pr: R.getPixelRatio() };
  R.setAnimationLoop(null);
}
function wegraeumen() {
  if (!welt) return;
  welt.scene.traverse((o) => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose && o.material.dispose(); });
  welt.pipeline.dispose && welt.pipeline.dispose();
  welt = null;
}
function abschalten() {
  if (!alt) return;
  wegraeumen();
  R.setPixelRatio(alt.pr); R.setSize(innerWidth, innerHeight);
  R.setAnimationLoop(alt.loop);
  alt = null;
}
// der Entwurf: setPixelRatio(min(2, dpr·2)) — 2× überabgetastet auf jedem Schirm mit dpr ≥ 1
function zeichne() { if (R.getPixelRatio() !== 2) R.setPixelRatio(2); welt.pipeline.render(); }
// die Parameter: p (ganz, die PARAMETER des Entwurfs) · welt (die Namen der Welt → dichteParameter) · sonst die Szene + Überschreibungen
function parameter(o) {
  const K = kern();
  if (o.welt) return window.__phytoCore.dichteParameter(o.welt);
  const p = Object.assign(K.standard(), o.p || {});
  for (const e of K.PARAMETER) if (o[e.name] != null) p[e.name] = o[e.name];
  return p;
}
function stand() {
  const W = welt.W, D = welt.D;
  return { art: D.art.latein, saat: welt.p.saat, N: +D.N.toFixed(1), G: +D.G.toFixed(1), Dq: +D.Dq.toFixed(1), lai: +D.lai.toFixed(2), licht: +(D.transmission * 100).toFixed(1), doy: welt.p.doy, verfaerbt: +D.verfaerbt.toFixed(2),
    dreiecke: Math.round(W.dreiecke), holz: W.holz.dreiecke, laubNah: W.laub.nah.n, laubFern: W.laub.fern.n, streu: W.streu.n, boden: W.boden.dreiecke, baeume: W.nBaum, bauMs: Math.round(welt.tBau), kam: W.kam.pos.map((x) => +x.toFixed(2)) };
}
window.dichteBuehne = async function (o = {}) {
  if (o.aus) { abschalten(); return 'aus'; }
  anschalten(); wegraeumen();
  const B = o.breite || 1280, H = o.hoehe || 960;
  welt = aufbauen(parameter(o), B, H);
  R.setPixelRatio(2); R.setSize(B, H, false);
  await R.compileAsync(welt.scene, welt.camera);
  zeichne();
  return stand();
};
// EIN Feld: wie der Entwurf schnappt (`__schnapp`: zeichnen, die Zeichenfläche 2× auf BREIT × HOCH gezogen) — als PNG unter Platz i
window.__dichteFelder = [];
window.dichteFeld = async function (i, o = {}) {
  const s = await window.dichteBuehne(o);
  zeichne(); await new Promise((r) => setTimeout(r, 60));
  zeichne();
  const bmp = await createImageBitmap(R.domElement), c = document.createElement('canvas'); c.width = welt.BREIT; c.height = welt.HOCH;
  c.getContext('2d').drawImage(bmp, 0, 0, welt.BREIT, welt.HOCH);
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  window.__dichteFelder[i] = { blob, text: (o.titel ? o.titel + ' · ' : '') + 'Studio terrain · ' + s.art + ' · Saat ' + s.saat + ' · N ' + s.N.toFixed(0) + '/ha · LAI ' + s.lai + ' · Licht ' + s.licht + ' % · Tag ' + s.doy };
  return Object.assign({ i, laenge: blob.size }, s);
};
// DAS BLATT: Felder 0 … n−1 und optional das Zielbild daneben, je Feld fw × fh, Beschriftung unten
window.dichteBlatt = async function (o) {
  const fw = o.fw || 1280, fh = o.fh || 960, sp = o.spalten || 2, felder = window.__dichteFelder.slice(0, o.n).map((f) => ({ blob: f.blob, text: f.text }));
  if (o.neben) felder.push({ blob: await (await fetch(o.neben)).blob(), text: 'Zielbild ' + o.neben.split('/').slice(-3).join('/') });
  for (const f of felder) f.img = await createImageBitmap(f.blob);
  const zeilen = Math.ceil(felder.length / sp), c = document.createElement('canvas'); c.width = fw * Math.min(sp, felder.length); c.height = fh * zeilen;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  felder.forEach((f, i) => { const x = (i % sp) * fw, y = Math.floor(i / sp) * fh; g.drawImage(f.img, x, y, fw, fh); g.font = Math.round(fh / 40) + 'px monospace'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, y + fh - fh / 28, fw, fh / 28); g.fillStyle = '#f0e6d0'; g.fillText(f.text, x + 8, y + fh - fh / 110); });
  const bl = await new Promise((r) => c.toBlob(r, 'image/png'));
  window.__dichteBlattUrl = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(bl); });
  return { laenge: window.__dichteBlattUrl.length, breite: c.width, hoehe: c.height };
};
window.dichteStueck = (i, n) => window.__dichteBlattUrl.slice(i * n, (i + 1) * n);
// DER VERGLEICH mit dem Zielbild (Feld i gegen neben, gleiche Größe): mittlere Abweichung je Kanal in 1/255, Pixel über 8 und 24
window.dichteVergleich = async function (i, neben) {
  const a = await createImageBitmap(window.__dichteFelder[i].blob), b = await createImageBitmap(await (await fetch(neben)).blob());
  const w = b.width, h = b.height, lies = (bm) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(bm, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const A = lies(a), B = lies(b); const s = [0, 0, 0]; let ueber8 = 0, ueber24 = 0, hA = 0, hB = 0; const n = w * h;
  for (let k = 0; k < A.length; k += 4) { let m = 0; for (let c = 0; c < 3; c++) { const d = Math.abs(A[k + c] - B[k + c]); s[c] += d; if (d > m) m = d; } if (m > 8) ueber8++; if (m > 24) ueber24++; hA += A[k] + A[k + 1] + A[k + 2]; hB += B[k] + B[k + 1] + B[k + 2]; }
  return { breite: w, hoehe: h, mittelR: +(s[0] / n).toFixed(2), mittelG: +(s[1] / n).toFixed(2), mittelB: +(s[2] / n).toFixed(2), ueber8: +(100 * ueber8 / n).toFixed(2) + ' %', ueber24: +(100 * ueber24 / n).toFixed(2) + ' %', hellStudio: +(hA / n / 3).toFixed(2), hellZiel: +(hB / n / 3).toFixed(2) };
};
// DIE KOSTEN am Schirm (der Entwurf `messe`: Median aus n Bildern bis die GPU fertig ist), Dreiecke und Aufrufe des Bilds
window.dichteMessen = async function (n = 8) {
  const info = R.info; info.autoReset = true; zeichne();
  const dreiecke = info.render.triangles, aufrufe = info.render.drawCalls ?? info.render.calls;
  const t = []; for (let i = 0; i < n; i++) { const a = performance.now(); zeichne(); await R.backend.device.queue.onSubmittedWorkDone(); t.push(performance.now() - a); }
  t.sort((x, y) => x - y);
  return Object.assign({ msMedian: +t[Math.floor(n / 2)].toFixed(2), dreieckeGPU: dreiecke, aufrufe, breite: R.domElement.width, hoehe: R.domElement.height }, stand());
};
if (new URLSearchParams(location.search).has('dichte')) window.dichteBuehne({});
window.__dichteBereit = true;
