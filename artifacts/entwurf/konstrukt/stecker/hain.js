// Stecker HAIN — der Kern von artifacts/entwurf/dichte unverändert und GANZ: build(p, naehe) baut Bestand, Gelände, Totholz, Reisig,
// Streu und Boden für EIN Auge, so wie der Entwurf es tut. Der Hain ist die Nähe des Laubwalds: das Raster der Haine (240 m = Seite des
// Kerns) liegt fest in der Welt, jeder Hain trägt seine Saat (saat der Adresse ⊕ Raster), gebaut wird er für das Auge des Sockels.
// Der Kern rechnet im eigenen Rahmen (Boden ≈ 0); der Sockel hebt jede Ecke auf SEINEN Boden und gibt dem Stoff die Höhe darüber.
(function (w, f) { const s = f(); if (typeof module === 'object' && module.exports) module.exports = s; else (w.STECKER = w.STECKER || {}).hain = s; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const SEITE = 240, ARTEN = ['buche', 'eiche']; // Fichte/Kiefer: das Blattflächen-Gesetz sprengt jedes Budget (zahlen.md)
  const rasterSaat = (I, J) => (Math.imul(I | 0, 374761393) ^ Math.imul(J | 0, 668265263)) >>> 0;
  const vorkommen = (o) => o.wald * o.warm;
  const mitte = (a) => { const I = Math.round(a.x / SEITE), J = Math.round(a.z / SEITE); return { I, J, cx: I * SEITE, cz: J * SEITE }; };
  return {
    name: 'hain', quelle: '../dichte/index.html', punkt: true,
    exporte: ['standard', 'derive', 'build'],
    haengt: ['art', 'zahl', 'tagImJahr', 'wetter', 'saat', 'sockel.sonne', 'sockel.auge', 'sockel.boden'],
    kachel: SEITE, reichweite: 125, gewicht: 3.2, aufrufeFest: 6,
    vorkommen, mitte, rasterSaat,
    punkte(W) { // die Kachel des Hains ist der Hain unter dem Auge — mit dem Auge selbst, denn die Nähe des Kerns hängt an ihm
      const a = W.auge, m = mitte(a);
      if (vorkommen(W.boden.ort(a.x, a.z)) < 0.5) return [];
      const r = (v, n) => Math.round(v * n) / n;
      // Gedächtnis: der Hain für Auge E gilt für jedes Auge im Umkreis (4 m, 0,2 rad) — gebaut wird beim Verlassen, nicht je Schritt.
      // Die Welt W ist je Adresse neu: nach einem Sprung steht der Hain genau für das Auge der Adresse (wie kalt geladen).
      const h = W.__hain;
      if (h && h.I === m.I && h.J === m.J && Math.hypot(a.x - h.x, a.z - h.z) < 4 && Math.abs(a.yaw - h.yaw) < 0.2 && Math.abs(a.nick - h.nick) < 0.15 && h.fovY === r(W.fovY, 1e5)) return [h.kachel];
      const kachel = { i: m.I, j: m.J, cx: m.cx, cz: m.cz, groesse: SEITE, dist: 0,
        kamera: { pos: [r(a.x - m.cx, 1e3), r(a.y - W.hoehe(a.x, a.z, 0.05), 1e3), r(a.z - m.cz, 1e3)], yaw: r(a.yaw, 1e4), pitch: r(a.nick, 1e4), fovY: r(W.fovY, 1e5) } };
      W.__hain = { I: m.I, J: m.J, x: a.x, z: a.z, yaw: a.yaw, nick: a.nick, fovY: kachel.kamera.fovY, kachel };
      return [kachel];
    },
    eingang(K, adr, W, k) {
      const p = K.standard();
      p.art = ARTEN.includes(adr.art) ? adr.art : 'buche'; p.sdiRel = adr.zahl; p.doy = adr.tagImJahr;
      p.sonnenHoehe = Math.round(Math.max(1, W.sonne.el * 180 / Math.PI) * 10) / 10;
      p.sonnenAzimut = Math.round((((W.sonne.az * 180 / Math.PI) % 360) + 360) % 360 * 10) / 10;
      p.bewoelkung = Math.round(Math.min(1, 0.3 + 0.85 * adr.wetter) * 100) / 100;
      if (!k) return p;
      if (!ARTEN.includes(adr.art)) return null;
      p.saat = (adr.saat ^ rasterSaat(k.i, k.j)) >>> 0; p.kamera = k.kamera;
      return p;
    },
    stufeFuer: () => 0,
    kosten: () => ({ dreiecke: 8.7e6, aufrufe: 4, msBau: 3000 }),
    *bau(K, p, k, stufe, W) {
      const kam = p.kamera, w = K.build(p, { breite: 1280, hoehe: 960, kamera: { pos: kam.pos.slice(), yaw: kam.yaw, pitch: kam.pitch, fovY: kam.fovY }, weit: 125 }); yield;
      // der Boden des Sockels unter dem Hain: ein 4-m-Raster um das Auge, bilinear — jede Ecke steht auf derselben Welt
      const R = 264, S = 4, N = Math.ceil(2 * R / S) + 1, gx0 = k.cx + kam.pos[0] - R, gz0 = k.cz + kam.pos[2] - R, G = new Float32Array(N * N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) G[j * N + i] = W.hoehe(gx0 + i * S, gz0 + j * S);
      const heb = (x, z) => {
        const u = Math.min(N - 1.001, Math.max(0, (x + k.cx - gx0) / S)), v = Math.min(N - 1.001, Math.max(0, (z + k.cz - gz0) / S)), i = u | 0, j = v | 0, fu = u - i, fv = v - j;
        const a = G[j * N + i], b = G[j * N + i + 1], c = G[(j + 1) * N + i], d = G[(j + 1) * N + i + 1]; return a +(b - a) * fu + (c - a) * fv + (a - b - c + d) * fu * fv;
      };
      const hebe = (pos) => { const rel = new Float32Array(pos.length / 3); for (let v = 0; v < rel.length; v++) { rel[v] = pos[v * 3 + 1]; pos[v * 3 + 1] += heb(pos[v * 3], pos[v * 3 + 2]); } return rel; };
      const hebeM = (m, n) => { const b = new Float32Array(n); for (let q = 0; q < n; q++) { const o = q * 16, h = heb(m[o + 12], m[o + 14]); b[q] = h; m[o + 13] += h; } return b; };
      yield;
      const ort = [k.cx, 0, k.cz, 0], vl = (g) => ({ pos: g.pos, nor: g.nor, idx: g.idx, attr: { uv: [g.uv, 2] } });
      const teile = [
        { art: 'netz', stoff: 'hainHolz', ort, pos: w.holz.pos, nor: w.holz.nor, idx: w.holz.idx, attr: { uv: [w.holz.uv, 2], holz: [w.holz.holz, 4], hrel: [hebe(w.holz.pos), 1] } },
        { art: 'netz', stoff: 'hainBoden', ort, pos: w.boden.pos, nor: w.boden.nor, idx: w.boden.idx, attr: { hrel: [hebe(w.boden.pos), 1] } },
      ];
      for (const [set, g] of [[w.laub.nah, w.trieb.nah], [w.laub.fern, w.trieb.fern]]) if (set.n) teile.push({ art: 'instanzen', stoff: 'hainLaub', ort, vorlage: vl(g), matrizen: set.m, n: set.n, inst: { blatt: [set.info, 4], hheb: [hebeM(set.m, set.n), 1] } });
      if (w.streu.n) teile.push({ art: 'instanzen', stoff: 'hainStreu', ort, vorlage: vl(w.streuBlatt), matrizen: w.streu.m, n: w.streu.n, inst: { blatt: [w.streu.info, 4], hheb: [hebeM(w.streu.m, w.streu.n), 1] } });
      yield teile;
    },
    // Stoffe, Licht und Luft des Entwurfs — WORTGLEICH, nur auf den Rahmen des Kerns bezogen: pl = Weltpunkt − Mitte des Hains − Boden
    stoff(THREE, T, W, p0, K, U) {
      const { Fn, float, vec2, vec3, uniform, attribute, positionWorld, normalWorld, cameraPosition, mix, smoothstep, clamp, exp, max, dot, normalize, mx_noise_float, mx_fractal_noise_float, uv, abs, step, dFdx, dFdy, cross, sign, transformNormalToView } = T;
      const D = K.derive(p0);
      const uLai = uniform(D.lai), uK = uniform(D.art.kExt), uOben = uniform(D.kroneOben), uUnten = uniform(D.kroneUnten);
      const uSonne = uniform(new THREE.Vector3(...D.sonne)), uFleck = uniform(D.sonnenFleck), uDirekt = uniform(1 - p0.bewoelkung), uVerf = uniform(p0.doy - D.art.verfaerbDoy);
      const uHimmel = uniform(new THREE.Color(0.86, 0.93, 0.80)), uDachLicht = uniform(new THREE.Color(0.74, 0.84, 0.56)), M = U.uHainMitte;
      const lichtUnterDach = (y) => exp(uK.mul(uLai).mul(clamp(uOben.sub(y).div(uOben.sub(uUnten)), 0, 1)).negate());
      const sonnenFleck = (pw, tiefe) => {
        const proj = pw.xz.sub(uSonne.xz.mul(pw.y.div(uSonne.y)));
        const n = mx_fractal_noise_float(vec3(proj.x.mul(0.35), proj.y.mul(0.35), 0.5), 3, 2.0, 0.55).mul(0.5).add(0.5);
        const schwelle = float(1).sub(uFleck.pow(tiefe).mul(2.2));
        return smoothstep(schwelle, schwelle.add(0.04), n);
      };
      const tiefeIn = (y) => clamp(uOben.sub(y).div(uOben.sub(uUnten)), 0, 1);
      const lokal = (y) => vec3(positionWorld.x.sub(M.x), y, positionWorld.z.sub(M.y));
      // Rinde
      const holzA = attribute('holz', 'vec4'), hrel = attribute('hrel', 'float'), plH = lokal(hrel);
      const rindeFarbe = Fn(() => {
        const pw = plH, n = normalWorld, st = holzA.w;
        const fein = mx_fractal_noise_float(pw.mul(vec3(2.2, 0.7, 2.2)), 4, 2.1, 0.55), grob = mx_noise_float(pw.mul(vec3(0.5, 0.15, 0.5)));
        const grau = mix(vec3(0.19, 0.20, 0.185), vec3(0.29, 0.30, 0.28), fein.mul(0.5).add(0.5));
        const wetter = dot(n.xz, vec2(-0.85, 0.5)).mul(0.5).add(0.5), yb = pw.y;
        const algen = smoothstep(0.2, 0.7, wetter.mul(0.55).add(grob.mul(0.35)).add(0.42).sub(yb.mul(0.010)));
        let c = mix(grau, mix(vec3(0.075, 0.115, 0.045), vec3(0.15, 0.20, 0.085), fein.mul(0.5).add(0.5)), algen.mul(0.9));
        c = mix(c, vec3(0.05, 0.075, 0.035), smoothstep(0.15, 0.55, mx_noise_float(vec3(pw.x.mul(7.0), pw.y.mul(0.25), pw.z.mul(7.0)))).mul(0.55));
        const fussMoos = smoothstep(1.4, 0.1, yb).mul(smoothstep(-0.2, 0.5, fein.add(wetter.mul(0.7)).add(grob.mul(0.4))));
        const oberMoos = smoothstep(0.35, 0.85, n.y).mul(smoothstep(1.5, 2.2, st)).mul(smoothstep(-0.2, 0.3, fein));
        const moosF = mix(vec3(0.05, 0.085, 0.015), vec3(0.11, 0.16, 0.03), mx_noise_float(pw.mul(9.0)).mul(0.5).add(0.5));
        c = mix(c, moosF, clamp(max(fussMoos, oberMoos), 0, 1));
        const steht = step(0.5, st).mul(step(st, 1.5)), liegt = step(1.5, st);
        const holzF = mix(vec3(0.30, 0.28, 0.23), vec3(0.50, 0.47, 0.40), mx_noise_float(pw.mul(vec3(1.5, 6.0, 1.5))).mul(0.5).add(0.5));
        c = mix(c, holzF, smoothstep(-0.1, 0.2, fein.add(grob.mul(0.5))).mul(steht).mul(0.85));
        const moder = mix(vec3(0.10, 0.075, 0.05), vec3(0.17, 0.14, 0.10), fein.mul(0.5).add(0.5));
        return mix(c, mix(moder, moosF, smoothstep(-0.2, 0.5, n.y.add(fein.mul(0.6)))), liegt.mul(0.9));
      });
      const relief = (pw) => {
        const quer = mx_noise_float(pw.mul(vec3(3.0, 26.0, 3.0))).mul(0.35), fleck = mx_fractal_noise_float(pw.mul(vec3(9.0, 5.0, 9.0)), 3, 2.0, 0.5).mul(0.5);
        const lenti = smoothstep(0.55, 0.8, mx_noise_float(pw.mul(vec3(40.0, 120.0, 40.0)))).mul(0.25);
        const moder = step(1.5, holzA.w).mul(mx_fractal_noise_float(pw.mul(6.0), 3, 2.0, 0.6)).mul(1.5);
        return quer.add(fleck).add(lenti).add(moder).mul(0.012);
      };
      const hainHolz = new THREE.MeshStandardNodeMaterial({ roughness: 0.82, metalness: 0 });
      hainHolz.colorNode = rindeFarbe();
      hainHolz.normalNode = Fn(() => {
        const pw = positionWorld, n = normalWorld, h = relief(plH);
        const dpx = dFdx(pw), dpy = dFdy(pw), r1 = cross(dpy, n), r2 = cross(n, dpx), det = dot(dpx, r1);
        const grad = sign(det).mul(dFdx(h).mul(r1).add(dFdy(h).mul(r2)));
        return transformNormalToView(normalize(abs(det).mul(n).sub(grad)));
      })();
      hainHolz.roughnessNode = float(0.85);
      hainHolz.aoNode = lichtUnterDach(hrel).mul(smoothstep(-0.3, 0.6, hrel).mul(0.5).add(0.5));
      hainHolz.emissiveNode = rindeFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(plH, tiefeIn(hrel))).mul(uDirekt).mul(5.0);
      // Boden
      const plB = lokal(hrel);
      const bodenFarbe = Fn(() => {
        const pw = plB;
        const a = mx_fractal_noise_float(vec3(pw.x.mul(0.9), pw.z.mul(0.9), 0.3), 4, 2.0, 0.55), b = mx_noise_float(vec3(pw.x.mul(7.0), pw.z.mul(7.0), 1.7));
        let c = mix(vec3(0.27, 0.13, 0.06), vec3(0.40, 0.21, 0.09), a.mul(0.5).add(0.5).add(b.mul(0.15)));
        c = mix(c, vec3(0.16, 0.08, 0.04), smoothstep(0.2, 0.55, mx_noise_float(vec3(pw.x.mul(0.18), pw.z.mul(0.18), 4.0))).mul(0.5));
        const moos = smoothstep(0.55, 0.75, mx_fractal_noise_float(vec3(pw.x.mul(0.45), pw.z.mul(0.45), 9.0), 3, 2.0, 0.5).mul(0.5).add(0.5));
        return mix(c, vec3(0.06, 0.10, 0.02), moos.mul(0.85));
      });
      const hainBoden = new THREE.MeshStandardNodeMaterial({ roughness: 0.92, metalness: 0 });
      hainBoden.colorNode = bodenFarbe(); hainBoden.aoNode = lichtUnterDach(hrel.add(0.5));
      hainBoden.emissiveNode = bodenFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(plB, float(1))).mul(uDirekt).mul(5.0);
      // Laub
      const blattA = attribute('blatt', 'vec4'), hheb = attribute('hheb', 'float'), yI = positionWorld.y.sub(hheb), plI = lokal(yI);
      const laubFarbe = Fn(() => {
        const s = clamp(uVerf.sub(blattA.x).div(7.0).add(0.6), 0, 2.2);
        const c = mix(mix(vec3(0.09, 0.20, 0.02), vec3(0.16, 0.29, 0.035), blattA.z), vec3(0.42, 0.33, 0.03), smoothstep(0.0, 1.0, s));
        return mix(c, vec3(0.30, 0.11, 0.025), smoothstep(1.0, 2.0, s));
      });
      const hainLaub = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, roughness: 0.6, metalness: 0 });
      hainLaub.colorNode = laubFarbe();
      const lichtL = lichtUnterDach(yI).mul(exp(float(1).sub(blattA.y).mul(-1.6)));
      hainLaub.aoNode = lichtL;
      hainLaub.emissiveNode = Fn(() => {
        const v = normalize(positionWorld.sub(cameraPosition)), gegen = smoothstep(-0.05, 0.7, v.y);
        const sonne = max(dot(v, uSonne), 0).pow(3).mul(uDirekt).mul(sonnenFleck(plI, tiefeIn(yI)));
        return laubFarbe().mul(vec3(1.6, 1.9, 0.9)).mul(gegen.mul(3.2).add(sonne.mul(6.0))).mul(lichtL);
      })();
      // Streu
      const streuFarbe = Fn(() => {
        const c = mix(vec3(0.28, 0.13, 0.055), vec3(0.50, 0.26, 0.10), blattA.x);
        const alt = mix(c, vec3(0.13, 0.07, 0.035), smoothstep(0.75, 1.0, blattA.y));
        return mix(alt, alt.mul(0.7), smoothstep(0.35, 0.5, abs(uv().x.sub(0.5))));
      });
      const hainStreu = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, roughness: 0.75, metalness: 0 });
      hainStreu.colorNode = streuFarbe(); hainStreu.aoNode = lichtUnterDach(yI.add(0.5));
      hainStreu.emissiveNode = streuFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(plI, float(1))).mul(uDirekt).mul(5.0);
      // Licht: der Himmel des Sockels (die Halbkugel des Entwurfs) — die Sonne trägt der Stoff als Flecken, darum nur der Himmel
      const nurHimmel = T.lights([U.LICHT.himmel]);
      for (const m of [hainHolz, hainBoden, hainLaub, hainStreu]) m.lightsNode = nurHimmel;
      // wo der Zerfall seinen Krümelboden trägt, schweigen Boden und Streu des Hains — EIN Boden je Punkt
      // die Streu liegt auch auf der Insel (nach 34 h ist das Laub noch da) und weicht nur unter dem Leib (0,45). Der Boden des Hains bleibt:
      // sein Gelände (gelaende() des Kerns, ±0,7 m) liegt über W.hoehe — die Insel taucht dort auf, wo sie über ihm liegt (offen: EIN Gelände)
      hainStreu.maskNode = U.ausserInsel(positionWorld, float(0.45));
      // Luft des Bestands: Luftlicht = das unter dem Dach ankommende Licht, Koschmieder mit V des Kerns
      const uBeta = uniform(D.beta), yF = positionWorld.y.sub(U.uFussY);
      const luftBei = (y) => mix(uDachLicht, uHimmel, lichtUnterDach(y)).mul(lichtUnterDach(y).mul(0.6).add(0.4)).mul(0.6);
      const luft = {
        farbe: luftBei(yF), anteil: float(1).sub(exp(uBeta.mul(positionWorld.sub(cameraPosition).length()).negate())),
        himmel: (dir) => mix(luftBei(float(4.0)), vec3(0.95, 0.98, 0.93), smoothstep(0.02, 0.45, dir.y)),
      };
      const stimme = (p1) => {
        const d1 = K.derive(p1); uSonne.value.set(...d1.sonne); uFleck.value = d1.sonnenFleck; uDirekt.value = 1 - p1.bewoelkung;
        U.dachHain = { himmel: Math.exp(-d1.art.kExt * d1.lai), sonne: d1.transmission };
        uVerf.value = p1.doy - d1.art.verfaerbDoy; uLai.value = d1.lai; uK.value = d1.art.kExt; uOben.value = d1.kroneOben; uUnten.value = d1.kroneUnten; uBeta.value = d1.beta;
      };
      return { stoffe: { hainHolz, hainBoden, hainLaub, hainStreu }, luft, stimme };
    },
  };
});
