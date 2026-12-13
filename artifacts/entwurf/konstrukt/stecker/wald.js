// Stecker WALD — der Kern von artifacts/entwurf/dichte unverändert: derive · bestand (de Liocourt, Reineke, Standraum) · baum (Röhrenmodell,
// Blattfläche ∝ Kronenschirm). Die Kachel ist ein Bestand der Seite `kachel` mit eigener Saat; die Nähe kommt als Pixel je Meter.
(function (w, f) { const s = f(); if (typeof module === 'object' && module.exports) module.exports = s; else (w.STECKER = w.STECKER || {}).wald = s; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const ARTEN = ['buche', 'eiche', 'fichte', 'kiefer'], DREP = [1.6, -40, 160], PXF = [0.5, 0.6, 1],
    // Dreiecke je Baum und Stufe, gemessen (kalib, 0,25 ha, Tag 287): das Blattflächen-Gesetz des Kerns setzt den Boden — bei der Fichte 0,93 M Trieb-Instanzen je Kachel
    TRI_ART = { buche: [25500, 9000, 6100], eiche: [34200, 5800, 4500], kiefer: [87200, 19700, 17700], fichte: [265000, 61000, 54000] }, TRI = TRI_ART.buche // Dreiecke je Baum, gemessen (node, Buche sdiRel 0,72): Holz + Laub bei virtueller N�he DREP;
  const B = () => (typeof BAUTEIL !== 'undefined' ? BAUTEIL : require('../bauteil.js'));
  const vorkommen = (o) => o.wald * o.warm;
  return {
    name: 'wald', quelle: '../dichte/index.html',
    exporte: ['standard', 'derive', 'bestand', 'baum', 'triebGeometrie', 'Puffer', 'hash2'],
    haengt: ['art', 'zahl', 'tagImJahr', 'stunde', 'breite', 'wetter', 'saat', 'sockel.sonne', 'sockel.boden'],
    kachel: 50, reichweite: 150, gewicht: 0.62, aufrufeFest: 2,
    vorkommen,
    eingang(K, adr, W, k) {
      const p = K.standard();
      p.art = ARTEN.includes(adr.art) ? adr.art : 'buche'; p.sdiRel = adr.zahl; p.doy = adr.tagImJahr;
      p.sonnenHoehe = Math.max(1, W.sonne.el * 180 / Math.PI); p.sonnenAzimut = (W.sonne.az * 180 / Math.PI) % 360;
      p.bewoelkung = Math.min(1, 0.3 + 0.85 * adr.wetter); // sichtweite bleibt die des Kerns: Luft IM Bestand ist Wald-Gesetz (Herbstdunst 0,55 km)
      if (!k) return p;
      // nur Kacheln, in denen das Ortsgesetz Laubwald trägt (Mitte + 4 Ecken)
      let v = 0; for (const [a, b] of [[0, 0], [-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) v = Math.max(v, vorkommen(W.boden.ort(k.cx + a * k.groesse, k.cz + b * k.groesse)));
      if (v < 0.06) return null;
      p.seite = k.groesse; p.saat = B().kachelSaat(adr.saat, k.i, k.j, 'wald'); p.kx = k.cx; p.kz = k.cz; p.vork = Math.round(v * 100) / 100;
      return p;
    },
    stufeFuer: (dist) => (dist < 30 ? 0 : dist < 75 ? 1 : 2),
    kosten(stufe, p, K) { const d = K.derive(p); const n = d.N * d.ha * (p.vork || 1); return { dreiecke: n * (TRI_ART[p.art] || TRI)[stufe], aufrufe: 1, msBau: n * [6, 2, 0.8][stufe] }; },
    *bau(K, p, k, stufe, W) {
      const d = K.derive(p), a = d.art, st = K.bestand(p, d); yield;
      const kam = { pos: [k.cx, DREP[stufe], k.cz], pxProMeter: W.pxProMeter * PXF[stufe] }; // Fuß-Rahmen: die Nähe ist eine Funktion der Stufe, nie des Auges
      let su = 0; for (const b of st.baeume) if (!b.tot) su += b.rk * b.rk;
      const G = { pos: new K.Puffer(Float32Array, 1 << 16), nor: new K.Puffer(Float32Array, 1 << 16), uv: new K.Puffer(Float32Array, 1 << 15), holz: new K.Puffer(Float32Array, 1 << 16), idx: new K.Puffer(Uint32Array, 1 << 17), dreiecke: 0 };
      const L = { nah: { m: new K.Puffer(Float32Array, 1 << 14), info: new K.Puffer(Float32Array, 1 << 12) }, fern: { m: new K.Puffer(Float32Array, 1 << 16), info: new K.Puffer(Float32Array, 1 << 14) }, sprossA: d.sprossFlaeche, flaeche: 0, soll: 0 };
      const hb = new K.Puffer(Float32Array, 1 << 14), bN = new K.Puffer(Float32Array, 1 << 12), bF = new K.Puffer(Float32Array, 1 << 14);
      let i = 0;
      for (const b of st.baeume) {
        const x = b.x + k.cx, z = b.z + k.cz, o = W.boden.ort(x, z);
        if (K.hash2(b.saat, 17, 3) > vorkommen(o)) continue; // das Ortsgesetz des Bodens lichtet den Bestand
        // der Kern rechnet Höhen bodenbezogen (b.h, b.hcb sind Längen über dem Fuß): Baum im Fuß-Rahmen bauen, dann auf den Sockel-Boden heben
        b.x = x; b.z = z; b.boden = 0; b.blattflaeche = b.tot ? 0 : d.lai * p.seite * p.seite * b.rk * b.rk / su;
        const fuss = W.hoehe(x, z, 0.1), v0 = G.pos.n / 3, n0 = L.nah.m.n / 16, f0 = L.fern.m.n / 16;
        K.baum(b, a, kam, G, L, null);
        for (let v = v0; v < G.pos.n / 3; v++) { hb.p2(G.pos.a[v * 3 + 1], b.tot ? 1 : 0); G.pos.a[v * 3 + 1] += fuss; }
        for (let v = n0; v < L.nah.m.n / 16; v++) { bN.p2(fuss, b.h); L.nah.m.a[v * 16 + 13] += fuss; }
        for (let v = f0; v < L.fern.m.n / 16; v++) { bF.p2(fuss, b.h); L.fern.m.a[v * 16 + 13] += fuss; }
        if (++i % (stufe === 0 ? 1 : 4) === 0) yield;
      }
      const teile = [{ art: 'netz', stoff: 'rinde', pos: G.pos.fertig(), nor: G.nor.fertig(), idx: G.idx.fertig(), attr: { holz: [G.holz.fertig(), 4], hb: [hb.fertig(), 2] } }];
      const tn = L.nah.m.n / 16, tf = L.fern.m.n / 16;
      if (tn) teile.push({ art: 'instanzen', stoff: 'laub', sammel: 'wald-laub-nah-' + p.art, vorlage: K.triebGeometrie(a, true), matrizen: L.nah.m.fertig(), n: tn, inst: { blatt: [L.nah.info.fertig(), 4], basis: [bN.fertig(), 2] } });
      if (tf) teile.push({ art: 'instanzen', stoff: 'laub', sammel: 'wald-laub-fern-' + p.art, vorlage: K.triebGeometrie(a, false), matrizen: L.fern.m.fertig(), n: tf, inst: { blatt: [L.fern.info.fertig(), 4], basis: [bF.fertig(), 2] } });
      yield teile;
    },
    deckt(p, K) { const d = K.derive(p); return { transmission: d.transmission, verfaerbt: d.verfaerbt, beta: d.beta }; },
    // Stoff aus dem Entwurf (rindeFarbe, laubFarbe, lichtUnterDach) — die Höhe y ist hier die Höhe über dem Boden (hb, basis)
    stoff(THREE, T, W, p0, K, U) {
      const { Fn, attribute, uniform, vec2, vec3, float, mix, smoothstep, clamp, exp, max, dot, normalWorld, positionWorld, cameraPosition, normalize, mx_noise_float, mx_fractal_noise_float, step } = T;
      const D = K.derive(p0);
      const uLai = uniform(D.lai), uK = uniform(D.art.kExt), uOben = uniform(D.kroneOben), uUnten = uniform(D.kroneUnten), uVerf = uniform(p0.doy - D.art.verfaerbDoy);
      const licht = (y) => exp(uK.mul(uLai).mul(clamp(uOben.sub(y).div(uOben.sub(uUnten)), 0, 1)).negate());
      const fleck = (pw, y) => smoothstep(0.66, 0.7, mx_noise_float(vec3(pw.x.mul(0.35), y.mul(0.2), pw.z.mul(0.35))).mul(0.5).add(0.5));
      const hb = attribute('hb', 'vec2'), pw = positionWorld, n = normalWorld, y = hb.x;
      const fein = mx_fractal_noise_float(pw.mul(vec3(2.2, 0.7, 2.2)), 3, 2.1, 0.55), grob = mx_noise_float(pw.mul(vec3(0.5, 0.15, 0.5)));
      const grau = mix(vec3(0.19, 0.20, 0.185), vec3(0.29, 0.30, 0.28), fein.mul(0.5).add(0.5));
      const wetter = dot(n.xz, vec2(-0.85, 0.5)).mul(0.5).add(0.5);
      const algen = smoothstep(0.2, 0.7, wetter.mul(0.55).add(grob.mul(0.35)).add(0.42).sub(y.mul(0.010)));
      let c = mix(grau, mix(vec3(0.075, 0.115, 0.045), vec3(0.15, 0.20, 0.085), fein.mul(0.5).add(0.5)), algen.mul(0.9));
      c = mix(c, vec3(0.05, 0.075, 0.035), smoothstep(0.15, 0.55, mx_noise_float(vec3(pw.x.mul(7.0), pw.y.mul(0.25), pw.z.mul(7.0)))).mul(0.55));
      const moos = smoothstep(1.4, 0.1, y).mul(smoothstep(-0.2, 0.5, fein.add(wetter.mul(0.7)).add(grob.mul(0.4))));
      c = mix(c, mix(vec3(0.05, 0.085, 0.015), vec3(0.11, 0.16, 0.03), mx_noise_float(pw.mul(9.0)).mul(0.5).add(0.5)), clamp(moos, 0, 1));
      c = mix(c, mix(vec3(0.30, 0.28, 0.23), vec3(0.50, 0.47, 0.40), grob.mul(0.5).add(0.5)), smoothstep(-0.1, 0.2, fein.add(grob.mul(0.5))).mul(hb.y).mul(0.85));
      const rinde = new THREE.MeshBasicNodeMaterial();
      const tY = licht(y);
      rinde.colorNode = U.licht(c, n, tY.max(fleck(pw, y).mul(0.8)), tY.mul(0.8).add(0.2).mul(smoothstep(-0.3, 0.6, y).mul(0.5).add(0.5)));
      // Laub: Seneszenz (Chlorophyll bricht ab, Carotinoide bleiben, Gerbstoffe bräunen) + Durchlicht gegen den Himmel (Gates 1965)
      const blatt = attribute('blatt', 'vec4'), basis = attribute('basis', 'vec2');
      const s = clamp(uVerf.sub(blatt.x).div(7.0).add(0.6), 0, 2.2);
      const lf = mix(mix(mix(vec3(0.09, 0.20, 0.02), vec3(0.16, 0.29, 0.035), blatt.z), vec3(0.42, 0.33, 0.03), smoothstep(0.0, 1.0, s)), vec3(0.30, 0.11, 0.025), smoothstep(1.0, 2.0, s));
      const yl = pw.y.sub(basis.x), innen = exp(float(1).sub(blatt.y).mul(-1.6)), tl = licht(yl).mul(innen);
      const v = normalize(pw.sub(cameraPosition)), gegen = smoothstep(-0.05, 0.7, v.y);
      const laub = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
      laub.colorNode = U.licht(lf, n, tl.max(fleck(pw, yl)).mul(innen), tl.mul(0.85).add(0.15)).add(lf.mul(vec3(1.6, 1.9, 0.9)).mul(gegen.mul(1.5).add(0.25)).mul(tl.add(0.08)).mul(U.uHell));
      return { stoffe: { rinde, laub }, stimme(p1) { const d1 = K.derive(p1); uVerf.value = p1.doy - d1.art.verfaerbDoy; } };
    },
  };
});
