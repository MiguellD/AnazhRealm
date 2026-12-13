// Stecker ZERFALL — der Kern von artifacts/entwurf/zerfall unverändert: derive (Megyesi, Henssge, Gelege) · baueLeib · baueHaare ·
// baueEier · baueMaden · baueFliegen. Er ist ein GESCHICHTS-Gesetz: er steht nur, wo die Geschichte einen Tod trägt,
// und rechnet seinen Zustand aus der Uhr: stunden = t − t_Tod, Temperatur = Klima am Ort zur Stunde.
(function (w, f) { const s = f(); if (typeof module === 'object' && module.exports) module.exports = s; else (w.STECKER = w.STECKER || {}).zerfall = s; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const Q = [1.0, 0.3, 0.08], TRI = [3.0e6, 0.35e6, 0.1e6];
  const netz = (a, attr) => ({ art: 'netz', pos: a.position, nor: a.normal, idx: a.index, attr: attr || {} });
  const vorlage = (v, attr) => ({ pos: v.position, nor: v.normal, idx: v.index, attr: Object.assign(v.uv ? { uv: [v.uv, 2] } : {}, attr || {}) });
  return {
    name: 'zerfall', quelle: '../zerfall/index.html', punkt: true,
    exporte: ['szene', 'derive', 'build', 'baueLeib', 'baueHaare', 'baueEier', 'baueMaden', 'baueFliegen', 'haarVorlage', 'eiVorlage', 'madenVorlage', 'fliegenVorlage', 'fluegelVorlage', 'zufall'],
    haengt: ['stunde', 'saat', 'sockel.geschichte', 'sockel.klima'],
    kachel: 1, reichweite: 60, gewicht: 0.15, aufrufeFest: 7,
    vorkommen: () => 1,
    punkte(W) { // die Kacheln eines Geschichts-Gesetzes sind seine Ereignisse
      const a = W.auge;
      return W.geschichte.bis(W.t, 'tod').map(e => ({ i: e.id, j: 0, cx: e.ort[0], cz: e.ort[1], groesse: 1, dist: Math.hypot(e.ort[0] - a.x, e.ort[1] - a.z), ereignis: e }));
    },
    eingang(K, adr, W, k) {
      const p = K.szene();
      if (!k) return p;
      p.stunden = Math.round((W.t - k.ereignis.t) * 4) / 4; if (p.stunden < 0) return null;
      p.temperatur = Math.round(W.temperatur(k.cx, k.cz) * 2) / 2; p.tageszeit = Math.round(adr.stunde * 10) / 10; p.saat = k.ereignis.daten.saat;
      return p;
    },
    stufeFuer: (dist) => (dist < 3 ? 0 : dist < 14 ? 1 : 2),
    // Nähe: der ganze Kern skaliert mit q² (Boden-Netz und Krümel folgen den Pixeln, die der Leib füllt; q = naehe/1000 wie build())
    kosten: (stufe, p, K, k) => {
      if (stufe || !k) return { dreiecke: TRI[stufe], aufrufe: 0, msBau: [900, 250, 60][stufe] };
      const q = Math.min(1.5, Math.max(0.04, 0.35 * 1320 / Math.max(0.3, k.dist + 0.8) / 1000));
      return { dreiecke: TRI[0] * q * q + 0.3e6, aufrufe: 9, msBau: 900 * q };
    },
    *bau(K, p, k, stufe, W) {
      if (stufe === 0) { // in der Nähe: der Kern GANZ — build(p, naehe) mit Krümelboden, Streu und allen Schichten, wie der Entwurf
        const d0 = K.derive(p), h0 = W.hoehe(k.cx, k.cz), /* dieselbe Höhe wie der Boden des Hains (ohne Fein-Oktaven) */ ort = [k.cx, h0, k.cz, (p.saat % 628) / 100];
        const naehe = d0.L * W.pxProMeter / Math.max(0.3, Math.hypot(k.dist, W.auge.y - h0)); yield;
        const b = K.build(p, naehe), S = b.schichten, V = b.vorlagen; yield;
        // der Krümelboden liegt auf dem Boden der Welt: jede Ecke folgt W.hoehe (der Leib bleibt starr auf h0)
        const c = Math.cos(ort[3]), s = Math.sin(ort[3]), dh = (x, z) => W.hoehe(k.cx + x * c + z * s, k.cz - x * s + z * c) - h0;
        for (const pos of [S.boden.position, S.streu.position]) for (let v = 0; v < pos.length; v += 3) pos[v + 1] += dh(pos[v], pos[v + 2]);
        for (let q = 0; q < S.kruemel.n; q++) { const o = q * 16; S.kruemel.matrizen[o + 13] += dh(S.kruemel.matrizen[o + 12], S.kruemel.matrizen[o + 14]); }
        yield;
        const fl = V.fliege;
        yield [
          Object.assign(netz(S.boden, { ao: [S.boden.ao, 1], abst: [S.boden.abst, 1] }), { stoff: 'zBoden', ort, schatten: true }),
          { art: 'instanzen', stoff: 'zKruemel', ort, schatten: true, vorlage: vorlage(V.kruemel), matrizen: S.kruemel.matrizen, n: S.kruemel.n, inst: { ton: [S.kruemel.ton, 1], kao: [S.kruemel.ao, 1] } },
          Object.assign(netz(S.streu, { ton: [S.streu.ton, 1], stoff: [S.streu.stoff, 1] }), { stoff: 'zStreu', ort, schatten: true }),
          Object.assign(netz(S.leib, { ton: [S.leib.ton, 1], stoff: [S.leib.stoff, 1], ao: [S.leib.ao, 1], luv: [S.leib.uv, 2] }), { stoff: 'leib', ort, schatten: true }),
          { art: 'instanzen', stoff: 'haar', ort, schatten: 'nur-empfangen', vorlage: vorlage(V.haar), matrizen: S.haare.matrizen, n: S.haare.n, inst: { ton: [S.haare.ton, 1] } },
          { art: 'instanzen', stoff: 'ei', ort, schatten: true, vorlage: vorlage(V.ei), matrizen: S.eier.matrizen, n: S.eier.n, inst: { leer: [S.eier.leer, 1] } },
          { art: 'instanzen', stoff: 'made', ort, schatten: true, vorlage: vorlage(V.made), matrizen: S.maden.matrizen, n: S.maden.n, inst: {} },
          { art: 'instanzen', stoff: 'fliege', ort, schatten: true, vorlage: vorlage(fl, { stoff: [fl.stoff, 1] }), matrizen: S.fliegen.matrizen, n: S.fliegen.n, inst: {} },
          { art: 'instanzen', stoff: 'fluegel', ort, schatten: 'nur-empfangen', vorlage: vorlage(V.fluegel), matrizen: S.fliegen.matrizen, n: S.fliegen.n, inst: {} },
        ].filter(t => t.art === 'netz' || t.n > 0);
        return;
      }
      const d = K.derive(p), q = Q[stufe], R = K.zufall(p.saat); yield;            // dieselbe Reihenfolge wie build(): R läuft gleich
      const leib = K.baueLeib(d, q); yield;
      const haare = K.baueHaare(d, leib, q, R); yield;
      const eier = K.baueEier(d, q, R), maden = K.baueMaden(d, q, R), fliegen = K.baueFliegen(d, q, R); yield;
      const ort = [k.cx, W.hoehe(k.cx, k.cz, 0.02), k.cz, (p.saat % 628) / 100], ao = leib.ao || new Float32Array(leib.position.length / 3).fill(1);
      const fl = K.fliegenVorlage();
      yield [
        Object.assign(netz(leib, { ton: [leib.ton, 1], stoff: [leib.stoff, 1], ao: [ao, 1], luv: [leib.uv, 2] }), { stoff: 'leib', ort }),
        { art: 'instanzen', stoff: 'haar', ort, vorlage: vorlage(K.haarVorlage()), matrizen: haare.matrizen, n: haare.n, inst: { ton: [haare.ton, 1] } },
        { art: 'instanzen', stoff: 'ei', ort, vorlage: vorlage(K.eiVorlage()), matrizen: eier.matrizen, n: eier.n, inst: { leer: [eier.leer, 1] } },
        { art: 'instanzen', stoff: 'made', ort, vorlage: vorlage(K.madenVorlage()), matrizen: maden.matrizen, n: maden.n, inst: {} },
        { art: 'instanzen', stoff: 'fliege', ort, vorlage: vorlage(fl, { stoff: [fl.stoff, 1] }), matrizen: fliegen.matrizen, n: fliegen.n, inst: {} },
        { art: 'instanzen', stoff: 'fluegel', ort, vorlage: vorlage(K.fluegelVorlage()), matrizen: fliegen.matrizen, n: fliegen.n, inst: {} },
      ].filter(t => t.art === 'netz' || t.n > 0);
    },
    // Stoffe aus dem Entwurf (fellFarbe, verwesung, haarStoff, eiStoff, madenStoff, fliegenStoff, fluegelStoff) — Licht gibt der Sockel
    stoff(THREE, T, W, p0, K, U) {
      const { attribute, uniform, float, vec2, vec3, mix, smoothstep, abs, exp, pow, uv, mx_noise_float, instancedBufferAttribute, normalWorld, max, dot } = T;
      const uG = uniform(0), uM = uniform(0), uD = uniform(0);
      const fell = (t) => mix(mix(vec3(0.024, 0.018, 0.014), vec3(0.15, 0.115, 0.082), smoothstep(0.0, 0.45, t)), vec3(0.56, 0.49, 0.39), smoothstep(0.42, 0.95, t));
      const verw = (c0, luv) => {
        const du = luv.x.sub(0.4).div(0.2), bauch = smoothstep(0.45, 0.85, luv.y).mul(exp(du.mul(du).negate()));
        const venen = smoothstep(0.42, 0.5, abs(mx_noise_float(vec3(luv.mul(vec2(40.0, 26.0)), 1.3)))).oneMinus();
        let c = mix(c0, vec3(0.13, 0.15, 0.07), uG.mul(bauch).mul(0.7)); c = mix(c, vec3(0.05, 0.06, 0.04), uM.mul(venen).mul(0.5));
        return mix(c, c.mul(vec3(0.42, 0.36, 0.3)), uD);
      };
      // Stoffe WORTGLEICH aus dem Entwurf (leibStoff · haarStoff · bodenStoff · kruemelStoff · streuStoff · eiStoff · madenStoff ·
      // fliegenStoff · fluegelStoff); Licht ist das EINE des Sockels. positionWorld des Entwurfs = positionLocal hier (der Kern-Rahmen).
      const { positionLocal, saturate, oneMinus } = T, uInsel = uniform(0), uInselR = uniform(0.05);
      const s = attribute('stoff', 'float'), haut = verw(fell(attribute('ton', 'float')).mul(0.7), attribute('luv', 'vec2'));
      const leib = new THREE.MeshPhysicalNodeMaterial();
      leib.colorNode = s.lessThan(0.5).select(haut, s.lessThan(1.5).select(vec3(0.075, 0.062, 0.055), s.lessThan(2.5).select(vec3(0.1, 0.07, 0.066), s.lessThan(3.5).select(vec3(0.3, 0.25, 0.23), s.lessThan(4.5).select(vec3(0.018, 0.014, 0.012), s.lessThan(5.5).select(vec3(0.07, 0.05, 0.045), haut))))));
      leib.roughnessNode = s.lessThan(0.5).select(float(0.62), s.lessThan(1.5).select(float(0.4), s.lessThan(2.5).select(float(0.3), s.lessThan(3.5).select(float(0.5), s.lessThan(4.5).select(float(0.12), s.lessThan(5.5).select(float(0.3), float(0.6)))))));
      leib.aoNode = attribute('ao', 'float');
      const haar = new THREE.MeshPhysicalNodeMaterial({ side: THREE.DoubleSide }), v = uv().y;
      haar.colorNode = verw(fell(attribute('ton', 'float')).mul(mix(float(0.85), float(1.25), smoothstep(0.45, 1.0, v))), vec2(0.4, 0.3));
      haar.roughness = 0.48; haar.anisotropy = 0.8; haar.metalness = 0.0; haar.aoNode = mix(float(0.22), float(1.0), pow(v, 0.55));
      const pl = positionLocal;
      const bodenFarbe = (abst, feinTon) => {
        const n1 = mx_noise_float(pl.mul(31.0)), n2 = mx_noise_float(pl.mul(230.0)), n3 = mx_noise_float(pl.mul(1300.0));
        const trocken = smoothstep(0.1, 0.6, T.mx_fractal_noise_float(pl.mul(14.0), 3, 2.0, 0.5)).mul(0.35);
        let c = vec3(0.052, 0.042, 0.035).mul(float(0.8).add(n1.mul(0.2)).add(n2.mul(0.14)).add(n3.mul(0.1)).add(feinTon.mul(0.25)));
        c = mix(c, c.mul(vec3(1.7, 1.6, 1.5)), trocken);
        c = mix(c, vec3(0.42, 0.38, 0.33), smoothstep(0.83, 0.9, mx_noise_float(pl.mul(1700.0)).mul(0.5).add(0.5)).mul(0.5));
        return mix(c, vec3(0.016, 0.012, 0.009), uInsel.mul(oneMinus(smoothstep(0.0, uInselR, abst))).mul(0.85));
      };
      const zBoden = new THREE.MeshStandardNodeMaterial(), abst = attribute('abst', 'float');
      zBoden.colorNode = bodenFarbe(abst, float(0));
      zBoden.roughnessNode = mix(float(0.88).sub(mx_noise_float(pl.mul(300.0)).mul(0.08)), float(0.32), uInsel.mul(oneMinus(smoothstep(0.0, uInselR, abst))));
      zBoden.aoNode = attribute('ao', 'float');
      const kTon = attribute('ton', 'float'), zKruemel = new THREE.MeshStandardNodeMaterial(), mineral = smoothstep(0.985, 0.995, kTon);
      zKruemel.colorNode = mix(bodenFarbe(float(1), kTon.sub(0.5)).mul(1.08), vec3(0.24, 0.21, 0.18), mineral);
      zKruemel.roughnessNode = mix(float(0.9), float(0.45), mineral);
      zKruemel.aoNode = attribute('kao', 'float').mul(mix(float(0.55), float(1.0), saturate(normalWorld.y.add(0.4))));
      const zStreu = new THREE.MeshStandardNodeMaterial(), st = attribute('ton', 'float'), fasern = mx_noise_float(pl.mul(vec3(400, 60, 400)));
      zStreu.colorNode = s.lessThan(0.5).select(vec3(0.075, 0.055, 0.04).mul(float(0.8).add(fasern.mul(0.3))), s.lessThan(1.5).select(vec3(0.52, 0.44, 0.29).mul(float(0.85).add(fasern.mul(0.2))), s.lessThan(2.5).select(vec3(0.17, 0.12, 0.08), vec3(0.13, 0.075, 0.04).mul(st.add(0.6)))));
      zStreu.roughness = 0.8;
      const ei = new THREE.MeshPhysicalNodeMaterial(); ei.colorNode = mix(vec3(0.5, 0.44, 0.31), vec3(0.7, 0.68, 0.62), attribute('leer', 'float')); ei.roughness = 0.38;
      const made = new THREE.MeshPhysicalNodeMaterial(); made.colorNode = vec3(0.86, 0.8, 0.67).mul(float(0.92).add(smoothstep(0.85, 1.0, uv().x).mul(-0.6)));
      made.roughness = 0.3; made.clearcoat = 0.6; made.clearcoatRoughness = 0.2;
      const fs = attribute('stoff', 'float'), fliege = new THREE.MeshPhysicalNodeMaterial();
      fliege.colorNode = fs.lessThan(0.5).select(vec3(0.05, 0.22, 0.16), fs.lessThan(1.5).select(vec3(0.33, 0.06, 0.035), vec3(0.012, 0.011, 0.01)));
      fliege.metalnessNode = fs.lessThan(0.5).select(float(0.85), float(0.05));
      fliege.roughnessNode = fs.lessThan(0.5).select(float(0.26), fs.lessThan(1.5).select(float(0.3), float(0.55)));
      fliege.iridescence = 1.0; fliege.iridescenceIOR = 1.55; fliege.iridescenceThicknessRange = [260, 520];
      const fluegel = new THREE.MeshPhysicalNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false }), ft = uv().x, fv = uv().y;
      const ader = max(max(smoothstep(0.035, 0.0, abs(fv.sub(0.18).sub(ft.mul(0.1)))), smoothstep(0.03, 0.0, abs(fv.sub(0.45).sub(ft.mul(0.05))))), max(smoothstep(0.03, 0.0, abs(fv.sub(0.72).add(ft.mul(0.1)))), smoothstep(0.03, 0.0, abs(ft.sub(0.55).sub(fv.mul(0.12))))));
      fluegel.colorNode = mix(vec3(0.6, 0.6, 0.6), vec3(0.06, 0.05, 0.04), ader); fluegel.opacityNode = mix(float(0.16), float(0.85), ader);
      fluegel.roughness = 0.12; fluegel.iridescence = 1.0; fluegel.iridescenceIOR = 1.56; fluegel.iridescenceThicknessRange = [150, 900];
      // unter einem Dach kommt nur exp(−k·LAI) des Himmelslichts an (U.uDach, das Gesetz des Hains) — derselbe Himmel, dieselbe Dämpfung
      // der Krümelboden ist die Insel des Zerfalls im Boden der Welt: außerhalb trägt der Boden des Orts (Hain oder Sockel)
      const imInsel = U.insel(pl.xz).lessThan(1.0).and(U.uInselAn.greaterThan(0.5)); zBoden.maskNode = imInsel; zKruemel.maskNode = imInsel; zStreu.maskNode = imInsel;
      // im Laubwald: die Sonne kommt als Kronenlücken-Fleck des Hains (dasselbe Gesetz wie auf Rinde, Laub und Streu), nicht als glatte Transmission
      if (U.hainLicht) { const H = U.hainLicht, pw = T.positionWorld; for (const m of [leib, haar, ei, made, fliege]) { const f = m.colorNode.mul(max(T.dot(normalWorld, H.sonne), 0)).mul(H.fleck(pw, pw.y.sub(U.uFussY))).mul(H.direkt).mul(5.0).mul(U.uFleckAn); m.emissiveNode = m.emissiveNode ? m.emissiveNode.add(f) : f; } }
      for (const m of [leib, haar, zBoden, zKruemel, zStreu, ei, made, fliege, fluegel]) m.aoNode = m.aoNode ? m.aoNode.mul(U.uDach) : U.uDach;
      const stimme = (p1) => { const d = K.derive(p1); uG.value = d.gruen; uM.value = d.marmor; uD.value = d.dunkel; uInsel.value = d.insel; uInselR.value = 0.02 + 0.12 * d.insel * Math.sqrt(p1.masse / 2.4); };
      stimme(p0);
      return { stoffe: { leib, haar, ei, made, fliege, fluegel, zBoden, zKruemel, zStreu }, stimme };
    },
  };
});
