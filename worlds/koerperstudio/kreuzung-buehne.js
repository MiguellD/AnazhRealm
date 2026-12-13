// DIE BÜHNE DER KREUZUNG (einbauer5 13.12., Meisterkarte 2 mensch.menge) — der freie Entwurf artifacts/entwurf/groesse („die Menge an
// der Kreuzung“, Scramble, Spätnachmittag, Gegenlicht) zeichnet im Körperstudio: das Gesetzbuch WORTGLEICH im Kern (menge-core
// GROESSE.szene: Statur, Leib, Gang, Gedränge, Kulisse, Sicht, Sonne — zahlengleich.cjs), hier das GL des Entwurfs Zeile für Zeile als
// TSL auf dem Renderer des Studios: COMMON (h21 · h31 · vn · vn3 · fbm), FCOMMON (shadowAt 3×3 PCF auf 4 096², sky, shade GGX+Lambert,
// fogit, aaStep · bars · boxM), VS_PERSON (das Skelett je Ecke, Drillis-Contini, der Gang), FS_PERSON · FS_GROUND · FS_BLD (glassC) ·
// FS_PROP · FS_BLOB · FS_SKY, die Kette des Bilds (HDR 16 bit, 4-fache Kantenglättung, FS_BRIGHT → FS_BLUR ×2 auf ¼, FS_COMP: Farbsaum,
// Bloom 0,35, Vignette, ACES·0,82, Sättigung, Tönung, Gamma 2,2, S-Kurve, Korn). Die Werte des Renderers (Kurve, Blende, Farbraum,
// Pixelverhältnis) legt die Bühne an, solange sie steht, und gibt sie beim Abschalten zurück.
// Griffe: kreuzungBuehne(o) · kreuzungBuehne({ aus: true }) · kreuzungFeld(o) · kreuzungVergleich(neben) · kreuzungSuche(liste, neben)
//         · kreuzungBild(o) · kreuzungStueck(i, n) · kreuzungKosten(n) · kreuzungPaarSchirm(o) (das Paar auf der Leinwand für den
//         Bild-Griff; artifacts/entwurf/groesse/paar-feld.js treibt den Entwurf live mit denselben Bild-Zeiten daneben)
// o: die Adresse des Entwurfs (pop · n · seed · g · zoom · yaw · pitch · exp) und die Uhr: schritte (Bilder) × dt (s) ab t = 0.
import * as THREE from 'three/webgpu';
import { Fn, If, Discard, attribute, uniform, varying, varyingProperty, float, vec2, vec3, vec4, mix, step, clamp, fract, floor, abs, sin, cos, pow, exp, max, min,
  dot, cross, normalize, length, reflect, atan, fwidth, dFdx, dFdy, select, texture, uv, cameraProjectionMatrix, cameraViewMatrix, cameraPosition,
  positionWorldDirection } from 'three/tsl';

const warte = () => new Promise((r) => { const t = () => (typeof STUDIO !== 'undefined' && window.__mengeCore && window.__mengeCore.GROESSE ? r() : setTimeout(t, 100)); t(); });
await warte();
await STUDIO.steht;
const GR = window.__mengeCore.GROESSE;
const R = STUDIO.buehne.renderer;
const WEBGPU = !!(R.backend && R.backend.isWebGPUBackend);

// ================================================================ COMMON (GLSL des Entwurfs → TSL, dieselben Zahlen)
const ss = (e0, e1, x) => { const t = clamp(x.sub(e0).div(float(e1).sub(e0)), 0, 1); return t.mul(t).mul(float(3).sub(t.mul(2))); }; // GLSL smoothstep, auch e0 > e1
const gmod = (x, y) => x.sub(float(y).mul(floor(x.div(y)))); // GLSL mod
const h21 = Fn(([p]) => { const a = fract(p.mul(vec2(123.34, 456.21))); const b = a.add(dot(a, a.add(45.32))); return fract(b.x.mul(b.y)); }).setLayout({ name: 'h21', type: 'float', inputs: [{ name: 'p', type: 'vec2' }] });
const h31 = Fn(([p]) => { const a = fract(p.mul(vec3(0.1031, 0.103, 0.0973))); const b = a.add(dot(a, a.yxz.add(33.33))); return fract(b.x.add(b.y).mul(b.z)); }).setLayout({ name: 'h31', type: 'float', inputs: [{ name: 'p', type: 'vec3' }] });
const vn = Fn(([p]) => { const i = floor(p), f0 = fract(p), f = f0.mul(f0).mul(vec2(3).sub(f0.mul(2)));
  return mix(mix(h21(i), h21(i.add(vec2(1, 0))), f.x), mix(h21(i.add(vec2(0, 1))), h21(i.add(vec2(1, 1))), f.x), f.y); }).setLayout({ name: 'vn', type: 'float', inputs: [{ name: 'p', type: 'vec2' }] });
const vn3 = Fn(([p]) => { const i = floor(p), f0 = fract(p), f = f0.mul(f0).mul(vec3(3).sub(f0.mul(2)));
  return mix(mix(mix(h31(i), h31(i.add(vec3(1, 0, 0))), f.x), mix(h31(i.add(vec3(0, 1, 0))), h31(i.add(vec3(1, 1, 0))), f.x), f.y),
    mix(mix(h31(i.add(vec3(0, 0, 1))), h31(i.add(vec3(1, 0, 1))), f.x), mix(h31(i.add(vec3(0, 1, 1))), h31(i.add(vec3(1, 1, 1))), f.x), f.y), f.z); }).setLayout({ name: 'vn3', type: 'float', inputs: [{ name: 'p', type: 'vec3' }] });
const fbm = Fn(([p0]) => { let s = float(0), a = 0.5, p = p0; for (let i = 0; i < 5; i++) { s = s.add(vn(p).mul(a)); p = p.mul(2.03).add(vec2(1.7, 9.2)); a *= 0.5; } return s; }).setLayout({ name: 'fbm', type: 'float', inputs: [{ name: 'p', type: 'vec2' }] });

// ================================================================ die Uniforms des Entwurfs (setCommon)
const SUNV = new THREE.Vector3(), uSun = uniform(SUNV);
const uSunCol = vec3(4.4, 3.35, 2.25), uSkyA = vec3(0.25, 0.32, 0.47), uGndA = vec3(0.36, 0.31, 0.26), uFog = vec3(0.55, 0.6, 0.66), uFogK = float(0.0026);
const uTime = uniform(0), uShTex = uniform(1 / 4096), uLVP = uniform(new THREE.Matrix4()), uCam = cameraPosition;
const uVP = cameraProjectionMatrix.mul(cameraViewMatrix);

// ================================================================ FCOMMON
const SHS = 4096;
const shRT = new THREE.RenderTarget(SHS, SHS, { depthBuffer: true });
shRT.depthTexture = new THREE.DepthTexture(SHS, SHS);
shRT.depthTexture.compareFunction = THREE.LessEqualCompare;
shRT.depthTexture.minFilter = shRT.depthTexture.magFilter = THREE.LinearFilter;
function shadowAt(P, N) {
  const l = uLVP.mul(vec4(P.add(N.mul(0.03)), 1)), q = l.xyz.div(l.w);
  // (WebGPU legt die Tiefen-Textur mit v nach unten ab — ohne die Spiegelung fiel jeder Schatten seitenverkehrt)
  const px = q.x.mul(0.5).add(0.5), py = WEBGPU ? float(0.5).sub(q.y.mul(0.5)) : q.y.mul(0.5).add(0.5), pz = WEBGPU ? q.z : q.z.mul(0.5).add(0.5);
  let s = float(0);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) s = s.add(texture(shRT.depthTexture, vec2(px.add(uShTex.mul(i * 1.2)), py.add(uShTex.mul(j * 1.2)))).compare(pz.sub(0.00012)));
  const aus = px.lessThan(0).or(py.lessThan(0)).or(px.greaterThan(1)).or(py.greaterThan(1)).or(pz.greaterThan(1));
  return select(aus, float(1), s.div(9));
}
const sky = (d) => { const h = max(d.y, 0); let c = mix(vec3(0.62, 0.66, 0.7), vec3(0.1, 0.24, 0.62), pow(h, 0.5)); const s = max(dot(d, uSun), 0);
  c = c.add(vec3(1, 0.62, 0.32).mul(pow(s, 5).mul(0.55))); c = mix(c, vec3(0.22, 0.21, 0.2), ss(0, -0.12, d.y)); return c.mul(1.5); };
const shade = (alb, N, P, rough, f0, ao, sh) => {
  const V = normalize(uCam.sub(P)), L = uSun, ndl = max(dot(N, L), 0), H = normalize(L.add(V));
  const ndh = max(dot(N, H), 0), ndv = max(dot(N, V), 1e-3), a = rough.mul(rough), a2 = a.mul(a), d = ndh.mul(ndh).mul(a2.sub(1)).add(1), D = a2.div(d.mul(d).mul(3.14159));
  const k = rough.add(1).mul(rough.add(1)).div(8), Gs = ndl.div(ndl.mul(float(1).sub(k)).add(k)).mul(ndv.div(ndv.mul(float(1).sub(k)).add(k)));
  const F = f0.add(float(1).sub(f0).mul(pow(float(1).sub(max(dot(H, V), 0)), 5)));
  const spec = uSunCol.mul(D.mul(Gs).mul(F).div(ndl.mul(ndv).mul(4).add(1e-3))).mul(ndl).mul(sh);
  const amb = mix(uGndA, uSkyA, N.y.mul(0.5).add(0.5)).mul(ao);
  const Fa = f0.add(float(1).sub(f0).mul(pow(float(1).sub(ndv), 5))).mul(float(1).sub(rough.mul(0.8)));
  return alb.mul(uSunCol.mul(ndl.mul(sh)).add(amb)).add(spec).add(sky(reflect(V.negate(), N)).mul(Fa.mul(ao).mul(0.5)));
};
const fogit = (c, P) => { const d = P.sub(uCam), L = length(d), f = float(1).sub(exp(L.mul(uFogK).negate())), s = pow(max(dot(d.div(L), uSun), 0), 6);
  return mix(c, uFog.add(uSunCol.mul(s.mul(0.05))), f); };
const aaStep = (d) => { const w = fwidth(d).mul(0.75); return clamp(float(0.5).sub(d.div(max(w, 1e-5))), 0, 1); };
const bars = (x, per, duty) => { const f = fract(x.div(per)); return aaStep(abs(f.sub(0.5)).sub(duty * 0.5).mul(per)); };
const boxM = (p, a, b) => { const c = vec2((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), h = vec2((b[0] - a[0]) / 2, (b[1] - a[1]) / 2); const d = abs(p.sub(c)).sub(h); return aaStep(max(d.x, d.y)); };
const sel = (faelle, sonst) => faelle.reduceRight((acc, [b, v]) => select(b, v, acc), sonst);
function lin1(x) { return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }
const lin3 = (a, b, c) => vec3(lin1(a), lin1(b), lin1(c));

// ================================================================ VS_PERSON / FS_PERSON
const rA = (v, a) => { const c = cos(a), s = sin(a); return vec3(v.x, v.y.mul(c).add(v.z.mul(s)), v.y.negate().mul(s).add(v.z.mul(c))); };
const rB = (v, b) => { const c = cos(b), s = sin(b); return vec3(v.x.mul(c).sub(v.y.mul(s)), v.x.mul(s).add(v.y.mul(c)), v.z); };
const ld = (a, b) => rB(rA(vec3(0, -1, 0), a), b);
function personRechnung() {
  const aLocal = attribute('aLocal', 'vec4'), aN4 = attribute('aNormal', 'vec4'), aNormal = aN4.xyz, aPart = aN4.w; // (Normale und Teil in EINEM vec4: ein einzelnes float auf Versatz 7 las WebGPU falsch)
  const iPos = attribute('iPos', 'vec4'), iBody = attribute('iBody', 'vec4'), iGait = attribute('iGait', 'vec4'), iEx = attribute('iEx', 'vec4');
  const iTop = attribute('iTop', 'vec4'), iBot = attribute('iBot', 'vec4'), iSkin = attribute('iSkin', 'vec4');
  const H = iBody.x, fem = iBody.y, hf = iBody.z, gi = iBody.w, amp = iGait.x, skirt = iGait.y, sleeve = iGait.z, bag = iGait.w;
  const hipF = iEx.x, hairLen = iEx.y, hairBr = iEx.z, stoop = iEx.w, ph = iPos.w, part = floor(aPart.add(0.5));
  const P = (k) => part.equal(k);
  const headH = hf.mul(H), child = clamp(hf.sub(0.135).div(0.05), 0, 1);
  const hipY0 = hipF.mul(H), ankH = H.mul(0.039), legL = hipY0.sub(ankH), thL = legL.mul(0.52), shL = legL.mul(0.48);
  const neckL = H.mul(0.052).mul(float(1).sub(child.mul(0.45))), shY0 = H.sub(headH).sub(neckL);
  const shW = float(0.259).sub(fem.mul(0.03)).mul(H).mul(mix(1, 0.86, child)).mul(mix(1, gi, 0.5)), hipW = float(0.191).add(fem.mul(0.014)).mul(H).mul(gi);
  const sL = sin(ph), sR = sL.negate(), hL = amp.mul(sL.mul(0.3).add(0.05)), hR = amp.mul(sR.mul(0.3).add(0.05));
  const kL = amp.mul(0.95).mul(pow(max(cos(ph.add(0.35)), 0), 2)).add(0.05), kR = amp.mul(0.95).mul(pow(max(cos(ph.add(0.35)).negate(), 0), 2)).add(0.05);
  const aL = hL.sub(kL), aR = hR.sub(kR), yL = thL.mul(cos(hL)).add(shL.mul(cos(aL))), yR = thL.mul(cos(hR)).add(shL.mul(cos(aR)));
  const hipY = max(yL, yR).add(ankH), lean = amp.mul(0.05).add(stoop), hipC = vec3(0, hipY, 0);
  const UP = (v) => hipC.add(rA(v, lean.negate()));
  const Sc = UP(vec3(0, shY0.sub(hipY0), 0));
  const skin = iSkin.rgb, top = iTop.rgb, bot = iBot.rgb, shoe = vec3(iTop.w);
  let hair = mix(vec3(0.01, 0.009, 0.008), vec3(0.085, 0.048, 0.024), min(hairBr, 1)); hair = mix(hair, vec3(0.2, 0.195, 0.19), step(1.5, hairBr));
  const ly = aLocal.y, phone = iBot.w, headA = lean.mul(0.6).add(phone.mul(0.5)).negate();
  const Hc = UP(vec3(0, shY0.sub(hipY0).add(neckL).add(headH.mul(0.47)), H.mul(0.012)));
  const vHairB = mix(-0.08, -0.95, hairLen);
  const hairOff = vec3(0, headH.mul(0.06).sub(hairLen.mul(0.22).mul(headH)), headH.mul(-0.06));
  // Beine 5–10
  const links = part.lessThan(8), sB = select(links, float(-1), float(1)), hh = select(links, hL, hR), aa = select(links, aL, aR);
  const hip = vec3(sB.mul(0.052).mul(H), hipY, 0), knee = hip.add(ld(hh, sB.mul(0.02)).mul(thL)), ank = knee.add(ld(aa, sB.mul(0.01)).mul(shL));
  const ober = P(5).or(P(8)), unter = P(6).or(P(9)), fuss = P(7).or(P(10)), bein = part.greaterThanEqual(5).and(part.lessThanEqual(10));
  // Arme 11–14
  const armL = part.lessThan(13), sA = select(armL, float(-1), float(1)), sw = select(armL, sR, sL).mul(0.3).mul(amp), ph2 = select(armL, float(0), phone);
  const Sj = UP(vec3(sA.mul(shW.mul(0.5).sub(H.mul(0.026))), shY0.sub(hipY0).sub(H.mul(0.026)), 0));
  const ua = sw.add(ph2.mul(0.3)), ub = sA.mul(gi.mul(0.04).add(0.08)), fa = ua.add(0.2).add(amp.mul(0.15)).add(ph2.mul(1.2));
  const oarm = P(11).or(P(13)), arm = part.greaterThanEqual(11).and(part.lessThanEqual(14));
  // Tasche 16
  const tRuck = bag.greaterThan(1.5), tHand = bag.greaterThan(0.5);
  const nl = lean.negate(), z3 = vec3(0);
  const O = sel([
    [P(0), UP(vec3(0, H.mul(0.035), 0))], [P(1), Sc.add(rA(vec3(0, H.mul(0.012), 0), nl))], [P(2), UP(vec3(0, shY0.sub(hipY0).add(neckL).add(H.mul(0.012)), H.mul(0.004)))],
    [P(3), Hc], [P(4), Hc.add(rA(hairOff, headA))],
    [bein, sel([[ober, hip], [unter, knee]], ank.add(vec3(0, H.mul(-0.015), H.mul(-0.03))))],
    [arm, select(oarm, Sj, Sj.add(ld(ua, ub).mul(H.mul(0.186))))],
    [P(15), UP(vec3(0, H.mul(0.06), 0))],
  ], select(tRuck, Sc.add(rA(vec3(0, H.mul(-0.03), H.mul(0.064).mul(gi).add(H.mul(0.045)).negate()), nl)), select(tHand, vec3(hipW.mul(0.5).add(H.mul(0.03)), hipY.add(H.mul(0.09)), H.mul(0.01)), z3)));
  const a = sel([[part.lessThanEqual(2), nl], [P(3).or(P(4)), headA], [bein, sel([[ober, hh], [unter, aa]], float(1.5708).add(min(aa.add(0.1), 0).mul(0.9)))],
    [arm, select(oarm, ua, fa)], [P(15), nl]], select(tRuck, nl, float(0)));
  const b = sel([[bein, sel([[ober, sB.mul(0.02)], [unter, sB.mul(0.01)]], float(0))], [arm, select(oarm, ub, ub.mul(0.5))]], float(0));
  const on = step(0.5, skirt);
  const dm = sel([
    [P(0), vec3(hipW.mul(0.5), H.mul(0.075), H.mul(0.07).mul(gi))], [P(1), vec3(shW.mul(0.44), shY0.sub(hipY0).sub(H.mul(0.03)), H.mul(0.064).mul(gi).mul(fem.mul(0.08).add(1)))],
    [P(2), vec3(H.mul(0.026), neckL.add(H.mul(0.03)), H.mul(0.029))], [P(3), vec3(headH.mul(0.36), headH.mul(0.5), headH.mul(0.43))],
    [P(4), vec3(headH.mul(0.395), hairLen.mul(0.25).add(0.53).mul(headH), headH.mul(0.475))],
    [bein, sel([[ober, vec3(H.mul(0.055).mul(gi), thL, H.mul(0.057).mul(gi))], [unter, vec3(H.mul(0.037).mul(gi), shL, H.mul(0.04).mul(gi))]], vec3(H.mul(0.03), H.mul(0.105), H.mul(0.024)))],
    [arm, select(oarm, vec3(H.mul(0.031).mul(gi), H.mul(0.186), H.mul(0.033).mul(gi)), vec3(H.mul(0.025).mul(gi), H.mul(0.205), H.mul(0.026).mul(gi)))],
    [P(15), vec3(hipW.mul(0.56), H.mul(0.235), H.mul(0.078).mul(gi).mul(1.15)).mul(on)],
  ], select(tRuck, vec3(H.mul(0.12), H.mul(0.24), H.mul(0.05)), select(tHand, vec3(H.mul(0.028), H.mul(0.15), H.mul(0.1)), z3)));
  const ell = P(0).or(P(3)).or(P(4));
  const col = sel([[P(0), bot], [P(1), top], [P(2).or(P(3)), skin], [P(4), hair],
    [bein, sel([[ober, bot], [unter, select(skirt.greaterThan(0.5), skin.mul(0.8), bot)]], shoe)],
    [arm, select(oarm, select(sleeve.greaterThan(0.5).or(ly.greaterThan(-0.42)), top, skin), select(ly.lessThan(-0.72), skin, select(sleeve.greaterThan(0.5), top, skin)))],
    [P(15), bot]], vec3(iSkin.w));
  const rough = sel([[P(3), float(0.5)], [P(4), float(0.42)], [fuss, float(0.45)], [P(15), float(0.8)], [P(16), float(0.5)]], float(0.85));
  const q = vec3(aLocal.x.mul(dm.x), aLocal.y.mul(dm.y).add(aLocal.w.mul(dm.x)), aLocal.z.mul(dm.z));
  const vHead = select(P(4), hairOff.add(q).div(headH), vec3(0));
  const ns = vec3(dm.x, select(ell, dm.y, dm.x), dm.z);
  const n0 = normalize(aNormal.div(max(ns, vec3(1e-4))));
  const p = O.add(rB(rA(q, a), b)), n = rB(rA(n0, a), b);
  const c = cos(iPos.z), sn = sin(iPos.z);
  const w = vec3(p.x.mul(c).add(p.z.mul(sn)), p.y, p.x.negate().mul(sn).add(p.z.mul(c))).add(vec3(iPos.x, 0, iPos.y));
  const vN = vec3(n.x.mul(c).add(n.z.mul(sn)), n.y, n.x.negate().mul(sn).add(n.z.mul(c)));
  const vAO = mix(0.42, 1, ss(0, 1.1, p.y)).mul(select(P(1).or(P(0)), float(0.95), float(1)));
  return { w, vN, col, rough, vAO, vHead, part, vHairB };
}
// Die Übergaben werden IN der Ecken-Funktion zugewiesen: als lose varying() las TSL Zwischenwerte (select-Variablen), bevor der
// Positions-Fluss sie rechnete — der Haar-Schnitt sah Unsinn und warf jeden Leib weg.
function personVertex() {
  const V = { vW: varyingProperty('vec3', 'kW'), vN: varyingProperty('vec3', 'kN'), vCol: varyingProperty('vec3', 'kCol'), vRough: varyingProperty('float', 'kRough'),
    vAO: varyingProperty('float', 'kAO'), vHead: varyingProperty('vec3', 'kHead'), vPart: varyingProperty('float', 'kPart'), vHairB: varyingProperty('float', 'kHairB') };
  V.pos = Fn(() => {
    const r = personRechnung();
    V.vW.assign(r.w); V.vN.assign(r.vN); V.vCol.assign(r.col); V.vRough.assign(r.rough); V.vAO.assign(r.vAO); V.vHead.assign(r.vHead); V.vPart.assign(r.part); V.vHairB.assign(r.vHairB);
    return uVP.mul(vec4(r.w, 1));
  })();
  return V;
}
function personStoff(tiefe) {
  const V = personVertex(), m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  m.vertexNode = V.pos;
  m.fragmentNode = Fn(() => {
    // (geschachtelt: TSL klammert a && (b || c) im WGSL nicht — die Haar-Lücke fraß sonst jeden Leib)
    If(V.vPart.greaterThan(3.5).and(V.vPart.lessThan(4.5)), () => { If(V.vHead.z.greaterThan(0.08).and(V.vHead.y.lessThan(0.3)), () => { Discard(); }); If(V.vHead.y.lessThan(V.vHairB), () => { Discard(); }); });
    if (tiefe) return vec4(1);
    const vW = V.vW, Nn = normalize(V.vN), Vv = normalize(uCam.sub(vW)), N = select(dot(Nn, Vv).lessThan(0), Nn.negate(), Nn);
    const nz = vn3(vW.mul(38)), alb = V.vCol.mul(nz.mul(0.24).add(0.88));
    const sh = shadowAt(vW, N);
    let c = shade(alb, N, vW, V.vRough, float(0.04), V.vAO, sh);
    c = c.add(alb.mul(uSkyA).mul(0.35).mul(pow(float(1).sub(max(dot(N, Vv), 0)), 3)).mul(V.vAO));
    c = c.add(select(V.vPart.greaterThan(2.5).and(V.vPart.lessThan(3.5)), V.vCol.mul(uSunCol).mul(0.12).mul(pow(max(dot(N.negate(), uSun).add(0.4), 0), 2)).mul(sh), vec3(0)));
    return vec4(fogit(c, vW), 1);
  })();
  return m;
}

// ================================================================ VS_GROUND / FS_GROUND
function bodenStoff() {
  const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  const aP = attribute('position', 'vec3'), vW = varying(vec3(aP.x, 0, aP.z));
  m.vertexNode = uVP.mul(vec4(aP.x, 0, aP.z, 1));
  m.fragmentNode = Fn(() => {
    const p = vW.xz;
    const onR1 = p.y.greaterThan(-16).and(p.y.lessThan(8)), onR2 = p.x.greaterThan(-12).and(p.x.lessThan(10)).and(p.y.lessThan(40)), road = onR1.or(onR2);
    const r2n1 = select(onR2.and(onR1.not()), float(1), float(0)), r1n2 = onR1.and(onR2.not());
    const big = fbm(p.mul(0.07)), mid = fbm(p.mul(0.6).add(3)), fine = vn(p.mul(55));
    let asph = vec3(0.078, 0.078, 0.083).mul(big.mul(0.45).add(0.78)).mul(mid.mul(0.28).add(0.86));
    asph = asph.add(vec3(0.06).mul(ss(0.82, 0.98, fine)));
    const rep = step(0.73, vn(floor(p.div(vec2(3, 2.2))).mul(0.37).add(7))); asph = asph.mul(mix(1, 0.8, rep.mul(step(0.6, vn(p.mul(0.15))))));
    const tr0 = fract(p.x.add(1).div(5.5)).sub(0.5), track = exp(tr0.mul(tr0).mul(-60)); asph = asph.mul(float(1).sub(track.mul(0.07).mul(r2n1)));
    const crack = ss(0.02, 0, abs(fbm(p.mul(0.9).add(11)).sub(0.5))).mul(0.4); asph = asph.mul(float(1).sub(crack.mul(step(0.55, vn(p.mul(0.3))))));
    let pm = bars(p.x, 0.9, 0.5).mul(boxM(p, [-12, -21], [10, -16.3])).add(bars(p.x, 0.9, 0.5).mul(boxM(p, [-12, 8.3], [10, 13])))
      .add(bars(p.y, 0.9, 0.5).mul(boxM(p, [-17, -16], [-12.3, 8]))).add(bars(p.y, 0.9, 0.5).mul(boxM(p, [10.3, -16], [15, 8])));
    for (let k = 0; k < 2; k++) { const dx = k === 0 ? 22 : -22, L = Math.hypot(dx, 24), d = vec2(dx / L, 24 / L), n = vec2(-24 / L, dx / L), pc = p.sub(vec2(-1, -4));
      const al = dot(pc, d), ac = dot(pc, n); pm = pm.add(bars(al, 0.9, 0.5).mul(aaStep(abs(ac).sub(2.4))).mul(aaStep(abs(al).sub(13)))); }
    pm = pm.add(boxM(p, [-12, -22.9], [-1, -22.45])).add(boxM(p, [-1, 14.4], [10, 14.85])).add(boxM(p, [-18.9, -16], [-18.45, -4])).add(boxM(p, [16.4, -4], [16.85, 8]));
    const px0 = vec2(p.x, 0), p0y = vec2(0, p.y);
    const ln1 = boxM(px0, [-1.08, -1], [-0.92, 1]).add(bars(p.y, 10, 0.5).mul(boxM(px0, [-6.6, -1], [-6.4, 1]).add(boxM(px0, [4.4, -1], [4.6, 1]))));
    const ln2 = boxM(p0y, [-1, -4.08], [1, -3.92]).add(bars(p.x, 10, 0.5).mul(boxM(p0y, [-1, -10.1], [1, -9.9]).add(boxM(p0y, [-1, 1.9], [1, 2.1]))));
    let ln = select(onR2.and(onR1.not()).and(p.y.lessThan(-23).or(p.y.greaterThan(15))), ln1, float(0)).add(select(r1n2.and(p.x.lessThan(-19).or(p.x.greaterThan(17))), ln2, float(0)));
    const wear = ss(0.28, 0.62, fbm(p.mul(2.3).add(5)).add(vn(p.mul(14)).mul(0.25)));
    pm = clamp(pm, 0, 1).mul(mix(0.35, 1, wear)); ln = clamp(ln, 0, 1).mul(mix(0.5, 1, wear));
    const paint = vec3(0.66, 0.66, 0.64).mul(vn(p.mul(9)).mul(0.15).add(0.85));
    const gelbM = step(abs(p.x.add(1)), 0.2).mul(r2n1);
    let alb = mix(asph, paint, pm); alb = mix(alb, vec3(0.6, 0.42, 0.06), ln.mul(gelbM)); alb = mix(alb, paint, ln.mul(float(1).sub(gelbM)));
    let rough = mix(0.86, 0.55, max(pm, ln)), hgt = fine.mul(0.0035).add(mid.mul(0.01));
    // Gehweg
    const b0 = p.div(vec2(0.2, 0.1)), b = vec2(b0.x.add(gmod(floor(b0.y), 2).mul(0.5)), b0.y), id = floor(b), f = fract(b);
    const r = h21(id); let bc = mix(lin3(0.36, 0.27, 0.24), lin3(0.52, 0.47, 0.43), r); bc = mix(bc, lin3(0.3, 0.18, 0.15), step(0.82, h21(id.add(3))));
    const j = aaStep(float(0.05).sub(min(min(f.x, float(1).sub(f.x)).mul(0.2), min(f.y, float(1).sub(f.y)).mul(0.1)).mul(1)));
    bc = bc.mul(vn(p.mul(1.3)).mul(0.35).add(0.8)).mul(float(1).sub(j.mul(0.5))); bc = bc.mul(fine.mul(0.15).add(0.85));
    const dc = min(min(abs(p.y.add(16)), abs(p.y.sub(8))), min(abs(p.x.add(12)), abs(p.x.sub(10))));
    const curb = aaStep(dc.sub(0.2)); let walk = mix(bc, vec3(0.33, 0.33, 0.32).mul(vn(p.mul(4)).mul(0.4).add(0.8)), curb);
    let tac = boxM(p, [-13, -21], [-12.6, -16.3]).add(boxM(p, [10.6, -21], [11, -16.3])).add(boxM(p, [-13, 8.3], [-12.6, 13])).add(boxM(p, [10.6, 8.3], [11, 13]))
      .add(boxM(p, [-17, -16.8], [-12.3, -16.4])).add(boxM(p, [-17, 8.4], [-12.3, 8.8])).add(boxM(p, [10.3, -16.8], [15, -16.4])).add(boxM(p, [10.3, 8.4], [15, 8.8]));
    tac = clamp(tac, 0, 1); const dd = fract(p.div(0.075)).sub(0.5), dot_ = ss(0.3, 0.22, length(dd));
    walk = mix(walk, vec3(0.62, 0.42, 0.03).mul(dot_.mul(0.15).add(0.85)), tac);
    const hgtW = j.mul(-0.004).add(tac.mul(dot_).mul(0.004));
    alb = select(road, alb, walk); rough = select(road, rough, float(0.8)); hgt = select(road, hgt, hgtW);
    // Gullydeckel
    for (const cc of [[-6, 4], [5, -12], [-15, -9]]) { const pc = p.sub(vec2(cc[0], cc[1])), d = length(pc), mm = aaStep(d.sub(0.32)), g = step(0.5, fract(dot(pc, vec2(0.7, 0.7)).mul(12)));
      alb = mix(alb, vec3(0.05, 0.045, 0.04).mul(g.mul(0.5).add(1)), mm); rough = mix(rough, 0.5, mm); }
    const Pw = vW.add(vec3(0, hgt, 0)); const N0 = normalize(cross(dFdy(Pw), dFdx(Pw))), N1 = select(N0.y.lessThan(0), N0.negate(), N0), N = normalize(mix(vec3(0, 1, 0), N1, 0.6));
    const sh = shadowAt(vW, vec3(0, 1, 0));
    return vec4(fogit(shade(alb, N, vW, rough, float(0.04), float(1), sh), vW), 1);
  })();
  return m;
}

// ================================================================ VS_BLD / FS_BLD
const glassC = (N, V, inter, tint) => { const r = reflect(V.negate(), N); let env = sky(r); const az = atan(r.x, r.z);
  const sky_ = ss(0.02, 0.16, r.y.sub(vn(vec2(az.mul(9), 1)).mul(0.12)).sub(step(0.6, vn(vec2(az.mul(30), 2))).mul(0.06)));
  env = mix(vec3(0.13, 0.135, 0.14).mul(vn(vec2(az.mul(40), r.y.mul(30))).mul(0.8).add(0.6)), env, sky_);
  let F = pow(float(1).sub(max(dot(N, V), 0)), 5).mul(0.96).add(0.04); F = mix(F, F.mul(0.7).add(0.3), tint); return mix(inter, env, F); };
function hausStoff(tiefe) {
  const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  const aP = attribute('position', 'vec3'), vW = varying(aP), vN = varying(attribute('aN', 'vec3')), vUV = varying(attribute('aUV', 'vec2')), vSt = varying(attribute('aSt', 'vec2'));
  m.vertexNode = uVP.mul(vec4(aP, 1));
  if (tiefe) { m.fragmentNode = vec4(1); return m; }
  m.fragmentNode = Fn(() => {
    const N = normalize(vN), V = normalize(uCam.sub(vW)), st = floor(vSt.x.add(0.5)), sd = vSt.y, uvv = vUV;
    const sh = shadowAt(vW, N);
    // A Dach
    const albA = vec3(0.27, 0.26, 0.25).mul(vn(uvv.mul(0.7).add(sd)).mul(0.4).add(0.75));
    // B Leuchtwand
    const bb = uvv.mul(vec2(0.07, 0.1)).add(sd), n1 = vn(bb.mul(1.3)), n2 = vn(bb.mul(2.7).add(4)), n3 = vn(bb.mul(6).add(9));
    let e = mix(vec3(0.95, 0.45, 0.12), vec3(0.08, 0.35, 0.95), ss(0.3, 0.7, n1)); e = mix(e, vec3(0.95, 0.92, 0.88), ss(0.55, 0.8, n2)); e = mix(e, vec3(0.9, 0.1, 0.35), ss(0.7, 0.85, n3));
    const pxB = step(0.25, fract(uvv.x.mul(40))).mul(step(0.25, fract(uvv.y.mul(40)))), addB = e.mul(pxB.mul(0.4).add(2));
    // C Sockel (uv.y < 4,4): C1 Schilder, C2 Rahmen, C3 Laden-Glas
    const idC = floor(uvv.x.div(6.4)), hsC = h21(vec2(idC, sd)), scC = select(hsC.lessThan(0.3), vec3(0.95, 0.2, 0.12), select(hsC.lessThan(0.65), vec3(0.95, 0.85, 0.6), vec3(0.15, 0.45, 0.95)));
    const fxC = fract(uvv.x.div(6.4)), inS = step(0.12, fxC).mul(step(fxC, 0.78)).mul(step(3.62, uvv.y)).mul(step(uvv.y, 4.28)), addC1 = scC.mul(1.4).mul(inS).mul(step(0.3, hsC));
    const c2 = bars(uvv.x, 3.2, 0.06).greaterThan(0.5).or(uvv.y.lessThan(0.3));
    const hs3 = h21(vec2(floor(uvv.x.div(3.2)), sd.add(1))), inter3 = vec3(1, 0.78, 0.55).mul(hs3.mul(0.3).add(0.08)).mul(vn(uvv.mul(vec2(3, 2)).add(sd)).mul(0.6).add(0.4)).add(0.02), gc3 = glassC(N, V, inter3, 0.35);
    // D st 0: weißes Raster
    const gD = uvv.div(1.2), fD = fract(gD), idD = floor(gD), eD = min(fD, vec2(1).sub(fD)).mul(1.2), inW = step(0.11, eD.x).mul(step(0.11, eD.y));
    const slab = step(fract(uvv.y.div(3.6)), 0.09).add(step(gmod(idD.x.add(floor(sd.mul(3))), 7), 0.5));
    const d1 = inW.lessThan(0.5).or(slab.greaterThan(0.5));
    let albD = vec3(0.68, 0.68, 0.66).mul(vn(uvv.mul(3)).mul(0.12).add(0.9).add(vn(uvv.mul(0.3).add(sd)).mul(0.06)));
    albD = albD.mul(float(1).sub(fbm(vec2(uvv.x.mul(2.5), uvv.y.mul(0.15))).mul(0.18).mul(ss(0.6, 0, fD.y)))); albD = albD.mul(mix(0.82, 1, ss(0, 0.06, min(eD.x, eD.y))));
    const rD = h21(idD.add(sd)), r2D = h21(idD.yx.add(sd.mul(3)));
    let interD = vec3(0.06, 0.065, 0.07).mul(r2D.mul(0.3).add(0.85));
    interD = select(rD.lessThan(0.05), vec3(1, 0.85, 0.65).mul(0.45), select(rD.lessThan(0.3), mix(interD, vec3(0.5, 0.5, 0.48).mul(0.5), step(float(1).sub(fract(rD.mul(7)).mul(0.6)), fD.y)), interD));
    const gcD = glassC(N, V, interD, 0.45).mul(mix(0.55, 1, ss(0, 0.07, min(eD.x, eD.y).sub(0.11))));
    // E st 1: Glas-Bahnhof
    const fy = fract(uvv.y.div(4)).mul(4), mu = bars(uvv.x, 1.5, 0.06);
    const rE = h21(vec2(floor(uvv.x.div(1.5)), floor(uvv.y.div(4))).add(sd)), interE = vec3(0.02, 0.025, 0.03).add(vec3(0.9, 0.95, 1).mul(0.4).mul(step(0.5, rE)).mul(ss(3.55, 3.8, fy)));
    const gcE = glassC(N, V, interE, 0.55).mul(vec3(0.82, 0.93, 1));
    // F sonst: Stein
    const fF = fract(uvv.div(vec2(3, 3.6))), idF = floor(uvv.div(vec2(3, 3.6))), inWF = step(0.3, fF.x).mul(step(fF.x, 0.7)).mul(step(0.25, fF.y)).mul(step(fF.y, 0.75));
    const albF = vec3(0.15, 0.14, 0.13).mul(vn(uvv.mul(1.5).add(sd)).mul(0.4).add(0.8)), rF = h21(idF.add(sd));
    const gcF = glassC(N, V, select(rF.lessThan(0.15), vec3(1, 0.8, 0.55).mul(0.5), vec3(0.06, 0.065, 0.07).mul(h21(idF.mul(1.7).add(sd)).mul(0.8).add(0.6))), 0.4).mul(mix(0.6, 1, ss(0.3, 0.34, fF.x).mul(ss(0.75, 0.7, fF.y))));
    // die Wahl in der Reihe des Entwurfs
    const A = N.y.greaterThan(0.5), B = st.equal(3), C = uvv.y.lessThan(4.4), C1 = uvv.y.greaterThan(3.5), D = st.equal(0), E = st.equal(1), E1 = fy.lessThan(0.85), E2 = mu.greaterThan(0.5);
    const v3 = (x) => vec3(x);
    const alb = sel([[A, albA], [B, v3(0.01)], [C, sel([[C1, v3(0.05)], [c2, v3(0.09)]], v3(0.5))], [D, select(d1, albD, v3(0.5))], [E, sel([[E1, vec3(0.07, 0.08, 0.09)], [E2, vec3(0.2, 0.21, 0.22)]], v3(0.5))]], select(inWF.lessThan(0.5), albF, v3(0.5)));
    const rough = sel([[A, float(0.85)], [B, float(0.85)], [C, sel([[C1, float(0.85)], [c2, float(0.4)]], float(0.85))], [D, select(d1, float(0.7), float(0.85))], [E, sel([[E1, float(0.3)], [E2, float(0.35)]], float(0.85))]], select(inWF.lessThan(0.5), float(0.55), float(0.85)));
    const f0 = sel([[A, float(0.04)], [B, float(0.04)], [C, float(0.04)], [D, float(0.04)], [E, sel([[E1, float(0.08)], [E2, float(0.5)]], float(0.04))]], float(0.04));
    const isG = sel([[A, float(0)], [B, float(0)], [C, select(C1.or(c2), float(0), float(1))], [D, select(d1, float(0), float(1))], [E, select(E1.or(E2), float(0), float(1))]], select(inWF.lessThan(0.5), float(0), float(1)));
    const gc = sel([[A, v3(0)], [B, v3(0)], [C, select(C1.or(c2), v3(0), gc3)], [D, select(d1, v3(0), gcD)], [E, select(E1.or(E2), v3(0), gcE)]], select(inWF.lessThan(0.5), v3(0), gcF));
    const add = sel([[A, v3(0)], [B, addB], [C, select(C1, addC1, v3(0))]], v3(0));
    const Hh = normalize(uSun.add(V));
    const cG = gc.add(uSunCol.mul(pow(max(dot(N, Hh), 0), 500).mul(5).mul(sh))).mul(mix(0.85, 1, sh));
    let c = select(isG.greaterThan(0.5), cG, shade(alb, N, vW, rough, f0, float(1), sh));
    c = c.add(add).mul(mix(0.55, 1, ss(0, 2, vW.y)));
    return vec4(fogit(c, vW), 1);
  })();
  return m;
}

// ================================================================ VS_PROP / FS_PROP
function dingStoff(tiefe) {
  const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  const aP = attribute('position', 'vec3'), vW = varying(aP), vN = varying(attribute('aN', 'vec3')), vC = varying(attribute('aC', 'vec3')), vM = varying(attribute('aM', 'vec2'));
  m.vertexNode = uVP.mul(vec4(aP, 1));
  m.fragmentNode = Fn(() => {
    const mm = floor(vM.x.add(0.5));
    If(mm.equal(1).and(vn3(vW.mul(4.3)).add(vn3(vW.mul(11)).mul(0.5)).lessThan(0.42)), () => { Discard(); });
    if (tiefe) return vec4(1);
    const V = normalize(uCam.sub(vW)), ao = vM.y, M1 = mm.equal(1);
    const q = vW.mul(6.5), pn = vec3(vn3(q), vn3(q.add(17.1)), vn3(q.add(33.7))).sub(0.5);
    const N = select(M1, normalize(normalize(vN).add(pn.mul(1.8))), normalize(vN));
    const lv = vn3(vW.mul(13));
    const alb = sel([[M1, vC.mul(lv.mul(0.8).add(0.6))], [mm.equal(3), vec3(0.02)], [mm.equal(5), vC.mul(0.5)]], vC);
    const rough = sel([[M1, float(0.9)], [mm.equal(4), float(0.28)], [mm.equal(5), float(0.4)]], float(0.6));
    const f0 = sel([[M1, float(0.02)], [mm.equal(4), float(0.05)], [mm.equal(5), float(0.5)]], float(0.04));
    const add = select(mm.equal(3), vC.mul(2.5), vec3(0));
    const sh = shadowAt(vW, N);
    let c = shade(alb, N, vW, rough, f0, ao, sh);
    c = c.add(select(M1, alb.mul(uSunCol).mul(0.45).mul(pow(max(dot(V, uSun.negate()).mul(0.5).add(0.5), 0), 3)).mul(sh).mul(ao), vec3(0))).add(add);
    const F2 = pow(float(1).sub(max(dot(N, V), 0)), 5).mul(0.96).add(0.04), c2 = mix(vec3(0.012), sky(reflect(V.negate(), N)), max(F2, 0.12));
    return vec4(fogit(select(mm.equal(2), c2, c), vW), 1);
  })();
  return m;
}

// ================================================================ VS_BLOB / FS_BLOB (Vielfaches: dst · (1 − a))
function fleckStoff() {
  const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false });
  m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.DstColorFactor; m.blendDst = THREE.ZeroFactor;
  m.blendSrcAlpha = THREE.DstColorFactor; m.blendDstAlpha = THREE.ZeroFactor;
  const aC = attribute('aC', 'vec2'), iPos = attribute('iPos', 'vec4'), iBody = attribute('iBody', 'vec4'), vC = varying(aC);
  const r = iBody.x.mul(0.36);
  m.vertexNode = uVP.mul(vec4(iPos.x.add(aC.x.mul(r)), 0.012, iPos.y.add(aC.y.mul(r)), 1));
  m.fragmentNode = Fn(() => { const d = dot(vC, vC); If(d.greaterThan(1), () => { Discard(); }); const a = exp(d.mul(-3.2)).mul(0.62).mul(float(1).sub(d)); return vec4(vec3(float(1).sub(a)), 1); })();
  return m;
}

// ================================================================ FS_SKY (der Himmel hinter allem) · FS_BRIGHT · FS_BLUR · FS_COMP
const himmel = (() => { const d = normalize(positionWorldDirection); let c = sky(d);
  const cl = fbm(d.xz.div(max(d.y, 0.05)).mul(1.2).add(vec2(uTime.mul(0.002), 0)));
  c = mix(c, vec3(1, 0.93, 0.85).mul(1.6), ss(0.55, 0.85, cl).mul(0.35).mul(ss(0, 0.2, d.y))); return c; })();
const SLOT = { scene: [], b1: [], blur: [] }, LEER = new THREE.Texture();
const tx = (slot, u) => { const t = texture(LEER, u); SLOT[slot].push(t); return t; };
const setz = (slot, tex) => { for (const t of SLOT[slot]) t.value = tex; };
const uDir = uniform(new THREE.Vector2()), uRes = uniform(new THREE.Vector2()), uExp = uniform(1);
const quadHell = new THREE.QuadMesh(new THREE.MeshBasicNodeMaterial());
quadHell.material.fragmentNode = (() => { const c = tx('scene', uv()).rgb, l = max(max(c.r, c.g), c.b); return vec4(c.mul(max(l.sub(1.4), 0)).div(max(l, 1e-3)), 1); })();
const quadBlur = new THREE.QuadMesh(new THREE.MeshBasicNodeMaterial());
quadBlur.material.fragmentNode = (() => { const W = [0.227, 0.1945, 0.1216, 0.054, 0.0162]; let s = tx('blur', uv()).rgb.mul(W[0]);
  for (let i = 1; i < 5; i++) s = s.add(tx('blur', uv().add(uDir.mul(i))).rgb.mul(W[i])).add(tx('blur', uv().sub(uDir.mul(i))).rgb.mul(W[i])); return vec4(s, 1); })();
const aces = (x) => clamp(x.mul(x.mul(2.51).add(0.03)).div(x.mul(x.mul(2.43).add(0.59)).add(0.14)), 0, 1);
const quadComp = new THREE.QuadMesh(new THREE.MeshBasicNodeMaterial());
// (ohne Fn: als Fn-Leib rechnete dieselbe Kette aus 0,3 den Wert 184 statt 164 — der helle Schleier des ersten Paars)
quadComp.material.fragmentNode = (() => {
  const vUV = uv(), d = vUV.sub(0.5), r2 = dot(d, d);
  let c = vec3(tx('scene', vUV.sub(d.mul(0.0016))).r, tx('scene', vUV).g, tx('scene', vUV.add(d.mul(0.0016))).b);
  c = c.add(tx('b1', vUV).rgb.mul(0.35));
  c = c.mul(uExp.mul(float(1).sub(r2.mul(r2).mul(4).mul(0.42))));
  c = aces(c.mul(0.82));
  const lu = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(c, vec3(lu), -0.06); c = c.mul(mix(vec3(0.97, 1, 1.04), vec3(1.03, 1, 0.96), ss(0.05, 0.6, lu)));
  c = pow(c, vec3(1 / 2.2));
  c = mix(c, c.mul(c).mul(vec3(3).sub(c.mul(2))), 0.12);
  const gr = h21(vUV.mul(uRes).add(fract(uTime).mul(91))).sub(0.5); c = c.add(gr.mul(0.022));
  return vec4(c, 1);
})();
quadComp.material.toneMapped = false;

// ================================================================ der Bau: Geometrie aus dem Kern, Stoffe von oben
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.5, 900);
const shCam = new THREE.OrthographicCamera(-50, 50, 50, -50, 20, 280);
let S = null, Q = null, N = 0, PM = null, simT = 0, w0 = 2560, h0 = 1440, RT = null, B1 = null, B2 = null, nBld = 0, NEARB = 0;
const M = {}; // die Meshes: boden, haus, ding, mensch, fleck (je { mesh, voll, tief })
function attr(G, name, arr, n, inst) { const a = inst ? new THREE.InstancedBufferAttribute(arr, n) : new THREE.BufferAttribute(arr, n); G.setAttribute(name, a); return a; }
function spalte(src, stride, off, n, anzahl) { const o = new Float32Array(anzahl * n); for (let i = 0; i < anzahl; i++) for (let k = 0; k < n; k++) o[i * n + k] = src[i * stride + off + k]; return o; }
let iPosA = null, iBodyA = null;
function bauen(adresse) {
  abraeumen();
  Q = new URLSearchParams(adresse || '');
  S = GR.szene(Q); N = S.N; PM = S.buildPerson(); simT = S.P.t0;
  const v = S.SUN; SUNV.set(v[0], v[1], v[2]);
  // Boden (GR = 400)
  const gG = new THREE.BufferGeometry(); const g = 400; attr(gG, 'position', new Float32Array([-g, 0, -g, g, 0, -g, g, 0, g, -g, 0, -g, g, 0, g, -g, 0, g]), 3);
  M.boden = { mesh: new THREE.Mesh(gG, bodenStoff()), schatten: false };
  // Häuser: pos3 nrm3 uv2 sty2
  const BLD = new Float32Array(S.BLD); nBld = BLD.length / 10; NEARB = S.NEARB;
  const hG = new THREE.BufferGeometry(); attr(hG, 'position', spalte(BLD, 10, 0, 3, nBld), 3); attr(hG, 'aN', spalte(BLD, 10, 3, 3, nBld), 3); attr(hG, 'aUV', spalte(BLD, 10, 6, 2, nBld), 2); attr(hG, 'aSt', spalte(BLD, 10, 8, 2, nBld), 2);
  M.haus = { mesh: new THREE.Mesh(hG, hausStoff(false)), tief: hausStoff(true), schatten: true };
  // Dinge: pos3 nrm3 col3 mat ao
  const PR = S.PR, nP = PR.length / 11, PRf = new Float32Array(PR);
  const pG = new THREE.BufferGeometry(); attr(pG, 'position', spalte(PRf, 11, 0, 3, nP), 3); attr(pG, 'aN', spalte(PRf, 11, 3, 3, nP), 3); attr(pG, 'aC', spalte(PRf, 11, 6, 3, nP), 3); attr(pG, 'aM', spalte(PRf, 11, 9, 2, nP), 2);
  M.ding = { mesh: new THREE.Mesh(pG, dingStoff(false)), tief: dingStoff(true), schatten: true };
  // Menschen: aLocal4 aNormal3 aPart1 je Ecke; je Instanz iPos (Gedränge) iBody iGait iEx iTop iBot iSkin
  // (drei Puffer wie der Entwurf: die Ecke verschränkt 8, die Instanz verschränkt 24, das Gedränge 4 — WebGPU trägt höchstens 8)
  const mG = new THREE.InstancedBufferGeometry(), ib = new THREE.InterleavedBuffer(new Float32Array(PM.A), 8);
  mG.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); mG.setAttribute('aLocal', new THREE.InterleavedBufferAttribute(ib, 4, 0));
  mG.setAttribute('aNormal', new THREE.InterleavedBufferAttribute(ib, 4, 4));
  mG.setIndex(new THREE.BufferAttribute(PM.I, 1));
  iPosA = new THREE.InstancedBufferAttribute(new Float32Array(S.DY), 4); iPosA.setUsage(THREE.DynamicDrawUsage); mG.setAttribute('iPos', iPosA);
  const ist = new THREE.InstancedInterleavedBuffer(new Float32Array(S.ST), 24);
  ['iBody', 'iGait', 'iEx', 'iTop', 'iBot', 'iSkin'].forEach((nm, k) => { const a = new THREE.InterleavedBufferAttribute(ist, 4, k * 4); mG.setAttribute(nm, a); if (nm === 'iBody') iBodyA = a; });
  mG.instanceCount = N;
  const mensch = new THREE.Mesh(mG, personStoff(false));
  M.mensch = { mesh: mensch, tief: personStoff(true), schatten: true };
  // DIE FERNE: die Menschen lesen ihre Instanzen aus eigenen Puffern, je Bild nach Bildhöhe geteilt (`teile`) — der nahe Leib ist PM, der
  // ferne `fernLeib(PM)`; die Flecken lesen weiter alle N aus iPosA/ist
  ST0 = new Float32Array(S.ST);
  const leib = (P, o) => {
    const G = new THREE.InstancedBufferGeometry(), vb = new THREE.InterleavedBuffer(P.A, 8);
    G.setAttribute('position', new THREE.InterleavedBufferAttribute(vb, 3, 0)); G.setAttribute('aLocal', new THREE.InterleavedBufferAttribute(vb, 4, 0));
    G.setAttribute('aNormal', new THREE.InterleavedBufferAttribute(vb, 4, 4)); G.setIndex(new THREE.BufferAttribute(P.I, 1));
    const pos = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); pos.setUsage(THREE.DynamicDrawUsage); G.setAttribute('iPos', pos);
    const st = new THREE.InstancedInterleavedBuffer(new Float32Array(N * 24), 24); st.setUsage(THREE.DynamicDrawUsage);
    ['iBody', 'iGait', 'iEx', 'iTop', 'iBot', 'iSkin'].forEach((nm, k) => G.setAttribute(nm, new THREE.InterleavedBufferAttribute(st, 4, k * 4)));
    G.instanceCount = o ? N : 0; return { G, pos, st };
  };
  const PF = fernLeib(PM);
  NAH = leib(PM, true); FERN = leib(PF, false);
  // der Schatten-Leib: alle N in der Reihenfolge des Entwurfs (iPosA/ist wie die Flecken) mit dem fernen Leib — nur im Schatten-Durchgang,
  // wenn `SCHNITT.schattenFern` (eine Figur deckt in der Schatten-Karte nur wenige Texel)
  const sG = new THREE.InstancedBufferGeometry(), svb = new THREE.InterleavedBuffer(PF.A, 8);
  sG.setAttribute('position', new THREE.InterleavedBufferAttribute(svb, 3, 0)); sG.setAttribute('aLocal', new THREE.InterleavedBufferAttribute(svb, 4, 0));
  sG.setAttribute('aNormal', new THREE.InterleavedBufferAttribute(svb, 4, 4)); sG.setIndex(new THREE.BufferAttribute(PF.I, 1));
  ['iPos', 'iBody', 'iGait', 'iEx', 'iTop', 'iBot', 'iSkin'].forEach((nm) => sG.setAttribute(nm, mG.getAttribute(nm)));
  sG.instanceCount = N;
  mensch.geometry = NAH.G;
  const fernMesh = new THREE.Mesh(FERN.G, M.mensch.mesh.material);
  M.fern = { mesh: fernMesh, tief: M.mensch.tief, schatten: true, geteilt: true };
  M.schattenLeib = { mesh: new THREE.Mesh(sG, M.mensch.tief), tief: M.mensch.tief, schatten: true, geteilt: true };
  const fG = new THREE.InstancedBufferGeometry(); const qd = [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1];
  attr(fG, 'position', new Float32Array([0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1]), 3); attr(fG, 'aC', new Float32Array(qd), 2);
  fG.setAttribute('iPos', iPosA); fG.setAttribute('iBody', iBodyA); fG.instanceCount = N;
  const fleck = new THREE.Mesh(fG, fleckStoff());
  M.fleck = { mesh: fleck, schatten: false };
  for (const k in M) { const o = M[k]; o.voll = o.mesh.material; o.mesh.frustumCulled = false; o.mesh.matrixAutoUpdate = false; scene.add(o.mesh); }
  scene.backgroundNode = himmel;
}
function abraeumen() { for (const k in M) { const o = M[k]; scene.remove(o.mesh); o.mesh.geometry.dispose(); if (!o.geteilt) { o.voll && o.voll.dispose(); o.tief && o.tief.dispose(); } delete M[k]; } }
// DER FERNE LEIB (rein, aus dem nahen abgeleitet — keine zweite Gestalt): jeder Teil von buildPerson ist eine Folge von Ringen zu `seg`
// Ecken; jede zweite Ecke eines Rings (ab 6) fällt auf ihre Vorgängerin, bei Teilen mit ≥ 8 Ringen auch jeder zweite Ring (der letzte
// bleibt); entartete Dreiecke fallen, die Ecken werden dicht neu gezählt → { A, I, tris }
function fernLeib(P) {
  const A = P.A, n = A.length / 8, ziel = new Int32Array(n);
  const winkel = (k) => Math.atan2(A[k * 8 + 2], A[k * 8]);
  for (let a = 0; a < n; ) {
    let e = a; while (e < n && A[e * 8 + 7] === A[a * 8 + 7]) e++;
    const w0 = winkel(a); let seg = 1;
    while (a + seg < e && Math.abs(Math.atan2(Math.sin(winkel(a + seg) - w0), Math.cos(winkel(a + seg) - w0))) > 1e-4) seg++;
    const ringe = Math.round((e - a) / seg);
    for (let k = a; k < e; k++) {
      const r = Math.floor((k - a) / seg), s = (k - a) % seg;
      const s2 = seg >= 6 ? s - (s % 2) : s, r2 = ringe >= 8 && r < ringe - 1 ? r - (r % 2) : r;
      ziel[k] = a + r2 * seg + s2;
    }
    a = e;
  }
  const neu = new Int32Array(n).fill(-1), A2 = [], I2 = [];
  for (let t = 0; t < P.I.length; t += 3) {
    const i = ziel[P.I[t]], j = ziel[P.I[t + 1]], k = ziel[P.I[t + 2]];
    if (i === j || j === k || i === k) continue;
    for (const v of [i, j, k]) { if (neu[v] < 0) { neu[v] = A2.length / 8; for (let q = 0; q < 8; q++) A2.push(A[v * 8 + q]); } I2.push(neu[v]); }
  }
  return { A: new Float32Array(A2), I: new Uint16Array(I2), tris: I2.length / 3 };
}
// DIE TEILUNG je Bild: Bildhöhe einer Figur von 1,7 m in Pixeln (Tiefe entlang der Blickachse); darunter `SCHNITT.fern` trägt sie den
// fernen Leib. Bei fern = 0 tragen alle in der Reihenfolge des Entwurfs den nahen — dasselbe Bild wie ohne Teilung
let ST0 = null, NAH = null, FERN = null;
function teile() {
  const DY = S.DY, e = camera.matrixWorldInverse.elements, f = h0 / (2 * Math.tan((camera.fov * Math.PI) / 360)), g = SCHNITT.fern;
  const nP = NAH.pos.array, nS = NAH.st.array, fP = FERN.pos.array, fS = FERN.st.array;
  let a = 0, b = 0;
  for (let i = 0; i < N; i++) {
    const x = DY[i * 4], z = DY[i * 4 + 1], tiefe = -(e[2] * x + e[6] * 0.9 + e[10] * z + e[14]);
    const fern = g > 0 && (1.7 * f) / Math.max(tiefe, 0.1) < g;
    const P = fern ? fP : nP, Sx = fern ? fS : nS, j = fern ? b++ : a++;
    for (let q = 0; q < 4; q++) P[j * 4 + q] = DY[i * 4 + q];
    for (let q = 0; q < 24; q++) Sx[j * 24 + q] = ST0[i * 24 + q];
  }
  NAH.G.instanceCount = a; FERN.G.instanceCount = b;
  NAH.pos.needsUpdate = FERN.pos.needsUpdate = true; NAH.st.needsUpdate = FERN.st.needsUpdate = true;
  M.fern.mesh.visible = b > 0;
}
function blick() {
  const c = S.camPos(); camera.position.set(c[0], c[1], c[2]); camera.up.set(0, 1, 0); camera.lookAt(S.TGT[0], S.TGT[1], S.TGT[2]);
  camera.aspect = w0 / h0; camera.coordinateSystem = R.coordinateSystem; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  const shC = S.shC, sv = S.SUN; shCam.position.set(shC[0] + sv[0] * 140, shC[1] + sv[1] * 140, shC[2] + sv[2] * 140); shCam.up.set(0, 1, 0); shCam.lookAt(shC[0], shC[1], shC[2]);
  shCam.coordinateSystem = R.coordinateSystem; shCam.updateProjectionMatrix(); shCam.updateMatrixWorld(true);
  uLVP.value.multiplyMatrices(shCam.projectionMatrix, shCam.matrixWorldInverse);
}
// DIE SCHNITTE DER KOSTEN (je mit Zahl am Bild): Schatten-Kante in Texeln, Abtastung des Hauptbilds, die Ferne (Bildhöhe in Pixeln,
// unter der eine Figur den fernen Leib trägt; 0 = jede den vollen)
// Gemessen 13.12. (Radeon RDNA3, 2560×1440, GPU-Zeitstempel der Durchgänge, Paar gegen den Entwurf live): voll 16,2 ms · 2,35/2,39/2,20 —
// Schatten-Leib fern −0,7 ms · +0,27 · Schatten 2048 mit Kern in Welt-Maß −1,7 ms · 2,99 · Abtastung 1 −2,1 ms · 2,95, Kanten > 24 ×4 (fällt
// nicht: die Kanten der Menge flimmern) · fern 60 px: 110 Figuren, kein messbarer Gewinn (in diesem Blick ist keine Figur 20 px hoch)
const SCHNITT = { schatten: 2048, abtast: 4, fern: 0, kern: 4096, schattenFern: true };
window.kreuzungSchnitt = function (o = {}) {
  Object.assign(SCHNITT, o);
  if (shRT.width !== SCHNITT.schatten) shRT.setSize(SCHNITT.schatten, SCHNITT.schatten);
  // (der Kern der weichen Kante bleibt in Welt-Maß, wenn `kern` die Texel des Entwurfs nennt: 1,2 Texel von 4096)
  uShTex.value = 1 / (SCHNITT.kern || SCHNITT.schatten);
  if (RT && RT.samples !== SCHNITT.abtast) { const w = RT.width, h = RT.height; RT.dispose(); RT = null; ziele(w, h); }
  return { ...SCHNITT };
};
window.kreuzungSchnitt(); // (die Schatten-Karte und ihr Kern nach SCHNITT, schon vor dem ersten Bild)
function ziele(w, h) {
  if (RT && RT.width === w && RT.height === h) return;
  [RT, B1, B2].forEach((t) => t && t.dispose());
  RT = new THREE.RenderTarget(w, h, { type: THREE.HalfFloatType, samples: SCHNITT.abtast, depthBuffer: true });
  B1 = new THREE.RenderTarget(w >> 2, h >> 2, { type: THREE.HalfFloatType, depthBuffer: false });
  B2 = new THREE.RenderTarget(w >> 2, h >> 2, { type: THREE.HalfFloatType, depthBuffer: false });
  for (const t of [RT, B1, B2]) { t.texture.minFilter = t.texture.magFilter = THREE.LinearFilter; t.texture.generateMipmaps = false; }
}
// der Takt des Entwurfs (render): simT += dt, stepCrowd(dt, simT) — hier je Schritt dieselbe Zeile
function schritt(dt) { simT += dt; S.stepCrowd(dt, simT); }
// das Bild des Entwurfs: Schatten → Hauptbild (HDR, MSAA 4) → Bloom → Komposit auf den Schirm
let zeichenAufrufe = 0, dreiecke = 0;
function zeichne() {
  iPosA.array.set(S.DY); iPosA.needsUpdate = true; uTime.value = simT; teile();
  const info = R.info; info.autoReset = false; info.reset();
  // Schatten: Häuser (nur die nahen NEARB), Dinge, Menschen — beidseitig, Versatz 1,5 / 3
  scene.backgroundNode = null; M.boden.mesh.visible = false; M.fleck.mesh.visible = false;
  for (const k of ['haus', 'ding', 'mensch', 'fern', 'schattenLeib']) { const o = M[k]; o.mesh.material = o.tief; o.tief.polygonOffset = true; o.tief.polygonOffsetFactor = 1.5; o.tief.polygonOffsetUnits = 3; }
  M.haus.mesh.geometry.setDrawRange(0, NEARB);
  const sf = !!SCHNITT.schattenFern, fernSicht = M.fern.mesh.visible;
  M.schattenLeib.mesh.visible = sf; if (sf) M.mensch.mesh.visible = M.fern.mesh.visible = false;
  R.setRenderTarget(shRT); R.setClearColor(0x000000, 1); R.clear(); R.render(scene, shCam);
  M.haus.mesh.geometry.setDrawRange(0, Infinity);
  M.schattenLeib.mesh.visible = false; M.mensch.mesh.visible = true; M.fern.mesh.visible = fernSicht;
  for (const k of ['haus', 'ding', 'mensch', 'fern']) M[k].mesh.material = M[k].voll;
  M.boden.mesh.visible = true; M.fleck.mesh.visible = true; scene.backgroundNode = himmel;
  // Hauptbild
  R.setRenderTarget(RT); R.clear(); R.render(scene, camera);
  // Bloom auf einem Viertel
  setz('scene', RT.texture); R.setRenderTarget(B1); quadHell.render(R);
  setz('blur', B1.texture); uDir.value.set(1.5 / B1.width, 0); R.setRenderTarget(B2); quadBlur.render(R);
  setz('blur', B2.texture); uDir.value.set(0, 1.5 / B1.height); R.setRenderTarget(B1); quadBlur.render(R);
  // Komposit auf den Schirm
  setz('b1', B1.texture); uRes.value.set(RT.width, RT.height); uExp.value = +(Q.get('exp') || 1);
  R.setRenderTarget(null); quadComp.render(R);
  zeichenAufrufe = info.render.drawCalls ?? info.render.calls; dreiecke = info.render.triangles;
  info.autoReset = true;
}

// ================================================================ die Bühne im Studio (anschalten / abschalten wie tal.js)
let alt = null;
function anschalten() {
  if (alt) return;
  const ui = document.getElementById('ui');
  alt = { tm: R.toneMapping, te: R.toneMappingExposure, cs: R.outputColorSpace, pr: R.getPixelRatio(), ui, uiD: ui ? ui.style.display : '' };
  R.setAnimationLoop(null);
  if (ui) ui.style.display = 'none';
  R.toneMapping = THREE.NoToneMapping; R.toneMappingExposure = 1; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.setPixelRatio(1);
}
function abschalten() {
  if (!alt) return;
  abraeumen(); scene.backgroundNode = null;
  for (const b of (window.__studio && window.__studio.buehnen) || []) if (b && b.__kreuzungAlt) { b.bild = b.__kreuzungAlt; delete b.__kreuzungAlt; }
  R.toneMapping = alt.tm; R.toneMappingExposure = alt.te; R.outputColorSpace = alt.cs; R.setPixelRatio(alt.pr); R.setSize(innerWidth, innerHeight);
  if (alt.ui) alt.ui.style.display = alt.uiD;
  alt = null;
  R.setAnimationLoop(() => STUDIO.schritt && STUDIO.schritt(1 / 60));
}
let gebaut = null;
async function stellen(o) {
  const adr = new URLSearchParams(); for (const k of ['pop', 'n', 'seed', 'g', 'zoom', 'yaw', 'pitch', 'exp', 't']) if (o[k] != null) adr.set(k, String(o[k]));
  const s = adr.toString();
  if (s !== gebaut || o.neu || !S) { bauen(s); gebaut = s; } else { const s2 = GR.szene(new URLSearchParams(s)); S = s2; simT = S.P.t0; }
  w0 = o.w || 2560; h0 = o.h || 1440; R.setSize(w0, h0, false); ziele(w0, h0); blick();
  const n = o.schritte != null ? o.schritte : 12, dt = o.dt != null ? o.dt : 1 / 30; for (let i = 0; i < n; i++) schritt(Array.isArray(dt) ? dt[i % dt.length] : dt);
  if (!stellen.kompiliert) { await R.compileAsync(scene, camera); stellen.kompiliert = true; }
}
window.kreuzungBuehne = async function (o = {}) { if (o.aus) { abschalten(); return 'aus'; } anschalten(); await stellen(o); zeichne(); return stand(); };
function stand() { return { menschen: N, simT: +simT.toFixed(4), breite: w0, hoehe: h0, dreiecke, zeichenAufrufe, backend: WEBGPU ? 'webgpu' : 'webgl2', kamera: camera.position.toArray().map((v) => +v.toFixed(3)) }; }
// EIN Feld: das Bild der Bühne als Blob (nach dem Zeichnen im selben Takt gelesen)
async function feldBlob() { zeichne(); await new Promise((r) => setTimeout(r, 30)); zeichne(); return await new Promise((r) => R.domElement.toBlob(r, 'image/png')); }
window.__kreuzungIntern = { R, get RT() { return RT; }, get B1() { return B1; }, shRT, scene, camera, shCam, M, zeichne, personVertex, personStoff, quadComp, quadHell, quadBlur, uExp, uRes, uTime, tx, setz, aces, ss };
window.kreuzungFeld = async function (o = {}) { anschalten(); await stellen(o); window.__kreuzungFeld = await feldBlob(); return Object.assign({ laenge: window.__kreuzungFeld.size }, stand()); };
async function pixel(blob, w, h, x0 = 0, y0 = 0, x1 = 1, y1 = 1) { const bm = await createImageBitmap(blob); const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(bm, 0, 0, w, h); return g.getImageData(Math.round(x0 * w), Math.round(y0 * h), Math.round((x1 - x0) * w), Math.round((y1 - y0) * h)).data; }
function abw(A, Bd) { let s = [0, 0, 0], u8 = 0, u24 = 0, hA = 0, hB = 0, n = 0; for (let k = 0; k < A.length; k += 4) { let m = 0; for (let c = 0; c < 3; c++) { const d = Math.abs(A[k + c] - Bd[k + c]); s[c] += d; if (d > m) m = d; } if (m > 8) u8++; if (m > 24) u24++; hA += A[k] + A[k + 1] + A[k + 2]; hB += Bd[k] + Bd[k + 1] + Bd[k + 2]; n++; }
  return { mittel: s.map((v) => +(v / n).toFixed(2)), ueber8: +(100 * u8 / n).toFixed(2), ueber24: +(100 * u24 / n).toFixed(2), hellStudio: +(hA / n / 3).toFixed(1), hellZiel: +(hB / n / 3).toFixed(1) }; }
const ZIEL = '../../artifacts/entwurf/groesse/bild.jpg';
let zielBlob = null; async function ziel(neben) { if (!zielBlob || neben) zielBlob = await (await fetch(neben || ZIEL)).blob(); return zielBlob; }
// DER VERGLEICH: Feld gegen bild.jpg (gleiche Größe) — ganz und je Drittel (oben · Mitte · unten)
window.kreuzungVergleich = async function (neben) {
  const zb = await ziel(neben), a = window.__kreuzungFeld, w = w0, h = h0, r = {};
  for (const [k, y0, y1] of [['ganz', 0, 1], ['oben', 0, 1 / 3], ['mitte', 1 / 3, 2 / 3], ['unten', 2 / 3, 1]]) r[k] = abw(await pixel(a, w, h, 0, y0, 1, y1), await pixel(zb, w, h, 0, y0, 1, y1));
  return r;
};
// DIE SUCHE der Uhr des Zielbilds: je Kandidat { schritte, dt } das Feld und seine Abweichung in der Menge (unteres Bild, ¼ Auflösung)
window.kreuzungSuche = async function (liste, o = {}) {
  anschalten(); const zb = await ziel(o.neben), aus = [];
  const Z = await pixel(zb, 640, 360, 0, 0.38, 1, 1);
  for (const k of liste) { await stellen(Object.assign({}, o, k)); const b = await feldBlob(); const A = await pixel(b, 640, 360, 0, 0.38, 1, 1); const v = abw(A, Z); aus.push(Object.assign({}, k, { mittel: v.mittel, ueber24: v.ueber24 })); }
  return aus;
};
// DAS BLATT: Studio links, Zielbild rechts, je fw × fh, als JPEG-Daten-URL in Stücken (kreuzungStueck)
window.kreuzungBild = async function (o = {}) {
  const fw = o.fw || 1280, fh = o.fh || 720, felder = [window.__kreuzungFeld, await ziel(o.neben)];
  const c = document.createElement('canvas'); c.width = fw * 2; c.height = fh; const g = c.getContext('2d');
  for (let i = 0; i < 2; i++) g.drawImage(await createImageBitmap(felder[i]), i * fw, 0, fw, fh);
  const bl = await new Promise((r) => c.toBlob(r, 'image/jpeg', o.q || 0.93));
  window.__kreuzungBlatt = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(bl); });
  return { laenge: window.__kreuzungBlatt.length, breite: c.width, hoehe: c.height };
};
// DAS PAAR AUF DEM SCHIRM (für den Bild-Griff der Werkbank, der die Leinwand abzieht): links das Feld, rechts das Ziel, je w × h.
// Das Komposit schreibt in eine 8-Bit-Fläche (wie die Leinwand), das Paar-Viereck legt sie neben das Zielbild — Pixel für Pixel.
let FELD = null, ZTEX = null, quadPaar = null;
window.kreuzungPaarSchirm = async function (o = {}) {
  anschalten(); await stellen(o);
  if (!FELD || FELD.width !== w0 || FELD.height !== h0) { FELD && FELD.dispose(); FELD = new THREE.RenderTarget(w0, h0, { depthBuffer: false }); }
  const bm = await createImageBitmap(o.nebenBlob || await ziel(o.neben));
  ZTEX && ZTEX.dispose(); ZTEX = new THREE.Texture(bm); ZTEX.colorSpace = THREE.NoColorSpace; ZTEX.flipY = false; ZTEX.generateMipmaps = false; ZTEX.minFilter = ZTEX.magFilter = THREE.NearestFilter; ZTEX.needsUpdate = true;
  FELD.texture.minFilter = FELD.texture.magFilter = THREE.NearestFilter;
  const u = uv(), links = u.x.lessThan(0.5), ul = vec2(u.x.mul(2), u.y), ur = vec2(u.x.mul(2).sub(1), u.y);
  quadPaar = new THREE.QuadMesh(new THREE.MeshBasicNodeMaterial());
  quadPaar.material.fragmentNode = vec4(select(links, texture(FELD.texture, ul).rgb, texture(ZTEX, ur).rgb), 1);
  // die Kurve der Kreuzung gilt nur in ihren eigenen Zeichen-Aufrufen: danach trägt der Renderer wieder die Belichtung der Welt (das
  // Licht der Welt prüft sie in jedem Bild — welt-licht.js „zeichnet unter dem Licht der Welt allein“)
  const paarZeichnen = () => {
    const w = { tm: R.toneMapping, te: R.toneMappingExposure, cs: R.outputColorSpace };
    R.toneMapping = THREE.NoToneMapping; R.toneMappingExposure = 1; R.outputColorSpace = THREE.LinearSRGBColorSpace;
    R.setSize(w0, h0, false); zeichne(); R.setRenderTarget(FELD); quadComp.render(R); R.setSize(w0 * 2, h0, false); R.setRenderTarget(null); quadPaar.render(R);
    if (alt) { R.toneMapping = alt.tm; R.toneMappingExposure = alt.te; R.outputColorSpace = alt.cs; } else Object.assign(R, { toneMapping: w.tm, toneMappingExposure: w.te, outputColorSpace: w.cs });
    return true;
  };
  paarZeichnen();
  // der Bild-Griff der Werkbank lässt die Bühne der Seite ihr Bild zeichnen (`B.bild`, im selben Schritt kopiert): solange das Paar
  // steht, zeichnet sie das Paar; abschalten gibt ihr das eigene Bild zurück
  for (const b of (window.__studio && window.__studio.buehnen) || []) if (b && b.renderer === R && !b.__kreuzungAlt) { b.__kreuzungAlt = b.bild; b.bild = paarZeichnen; }
  return { breite: w0 * 2, hoehe: h0, simT: +simT.toFixed(4) };
};
window.kreuzungStueck = (i, n) => window.__kreuzungBlatt.slice(i * n, (i + 1) * n);
// DIE KOSTEN: Dreiecke und Aufrufe je Bild (Schatten eingeschlossen), ms je Bild bis die GPU fertig ist
// DER TAKT (wie ein Spiel ihn erlebt): n Bilder im Bild-Takt der Seite, je Schritt + Zeichnen — der Abstand der Bilder (p50/p95), die
// Zeit der Menge auf der CPU und die Zeit der Bühne auf der GPU (Zeitstempel der Durchgänge, ohne fremde Last)
window.kreuzungTakt = async function (n = 120) {
  const ab = [], cpu = [], gpu = []; let vor = 0;
  await R.resolveTimestampsAsync('render');
  for (let i = 0; i < n + 5; i++) {
    const t = await new Promise(requestAnimationFrame);
    if (i >= 5) ab.push(t - vor); vor = t;
    const a = performance.now(); schritt(1 / 60); const b = performance.now(); zeichne();
    if (i >= 5) cpu.push(b - a);
    // (der Zeitstempel wird nicht abgewartet: ein Spiel wartet nie auf die GPU, es reicht das nächste Bild ein)
    if (i >= 6 && i % 4 === 0) R.resolveTimestampsAsync('render').then((g) => g && gpu.push(g / 4));
  }
  await R.backend.device.queue.onSubmittedWorkDone();
  const q = (z, p) => { z.sort((x, y) => x - y); return +z[Math.min(z.length - 1, Math.floor(z.length * p))].toFixed(1); };
  return { bildP50: q(ab, 0.5), bildP95: q(ab, 0.95), mengeCpuP50: q(cpu, 0.5), mengeCpuP95: q(cpu, 0.95), gpuP50: q(gpu, 0.5), gpuP95: q(gpu, 0.95), dreiecke, zeichenAufrufe, schnitt: { ...SCHNITT } };
};
window.kreuzungKosten = async function (n = 30) {
  zeichne(); const d = dreiecke, z = zeichenAufrufe, dev = R.backend.device, ms = [];
  for (let i = 0; i < n; i++) { const a = performance.now(); schritt(1 / 60); zeichne(); if (dev) await dev.queue.onSubmittedWorkDone(); else await new Promise(requestAnimationFrame); ms.push(performance.now() - a); }
  ms.sort((a, b) => a - b);
  return { dreiecke: d, zeichenAufrufe: z, msP50: +ms[n >> 1].toFixed(2), msP95: +ms[Math.floor(n * 0.95)].toFixed(2), breite: w0, hoehe: h0, menschen: N, dreieckeJeMensch: PM.tris };
};
