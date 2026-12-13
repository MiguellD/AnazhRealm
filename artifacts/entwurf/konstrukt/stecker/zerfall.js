// Stecker ZERFALL â€” der Kern von artifacts/entwurf/zerfall unverÃ¤ndert: derive (Megyesi, Henssge, Gelege) Â· baueLeib Â· baueHaare Â·
// baueEier Â· baueMaden Â· baueFliegen. Er ist ein GESCHICHTS-Gesetz: er steht nur, wo die Geschichte einen Tod trÃ¤gt,
// und rechnet seinen Zustand aus der Uhr: stunden = t âˆ’ t_Tod, Temperatur = Klima am Ort zur Stunde.
(function (w, f) { const s = f(); if (typeof module === 'object' && module.exports) module.exports = s; else (w.STECKER = w.STECKER || {}).zerfall = s; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const Q = [1.0, 0.3, 0.08], TRI = [1.3e6, 0.35e6, 0.1e6];
  const netz = (a, attr) => ({ art: 'netz', pos: a.position, nor: a.normal, idx: a.index, attr: attr || {} });
  const vorlage = (v, attr) => ({ pos: v.position, nor: v.normal, idx: v.index, attr: Object.assign(v.uv ? { uv: [v.uv, 2] } : {}, attr || {}) });
  return {
    name: 'zerfall', quelle: '../zerfall/index.html', punkt: true,
    exporte: ['szene', 'derive', 'baueLeib', 'baueHaare', 'baueEier', 'baueMaden', 'baueFliegen', 'haarVorlage', 'eiVorlage', 'madenVorlage', 'fliegenVorlage', 'fluegelVorlage', 'zufall'],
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
    kosten: (stufe) => ({ dreiecke: TRI[stufe], aufrufe: 0, msBau: [900, 250, 60][stufe] }),
    *bau(K, p, k, stufe, W) {
      const d = K.derive(p), q = Q[stufe], R = K.zufall(p.saat); yield;            // dieselbe Reihenfolge wie build(): R lÃ¤uft gleich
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
    // Stoffe aus dem Entwurf (fellFarbe, verwesung, haarStoff, eiStoff, madenStoff, fliegenStoff, fluegelStoff) â€” Licht gibt der Sockel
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
      const L = (c, ao) => U.licht(c, normalWorld, U.uSchattenZiel, ao);
      const leib = new THREE.MeshBasicNodeMaterial();
      const s = attribute('stoff', 'float'), haut = verw(fell(attribute('ton', 'float')).mul(0.7), attribute('luv', 'vec2'));
      const c = s.lessThan(0.5).select(haut, s.lessThan(1.5).select(vec3(0.075, 0.062, 0.055), s.lessThan(2.5).select(vec3(0.1, 0.07, 0.066), s.lessThan(3.5).select(vec3(0.3, 0.25, 0.23), s.lessThan(4.5).select(vec3(0.018, 0.014, 0.012), s.lessThan(5.5).select(vec3(0.07, 0.05, 0.045), haut))))));
      leib.colorNode = L(c, attribute('ao', 'float'));
      const haar = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }), v = uv().y;
      haar.colorNode = L(verw(fell(attribute('ton', 'float')).mul(mix(float(0.85), float(1.25), smoothstep(0.45, 1.0, v))), vec2(0.4, 0.3)), mix(float(0.22), float(1.0), pow(v, 0.55)));
      const ei = new THREE.MeshBasicNodeMaterial(); ei.colorNode = L(mix(vec3(0.5, 0.44, 0.31), vec3(0.7, 0.68, 0.62), attribute('leer', 'float')), float(1));
      const made = new THREE.MeshBasicNodeMaterial(); made.colorNode = L(vec3(0.86, 0.8, 0.67).mul(float(0.92).add(smoothstep(0.85, 1.0, uv().x).mul(-0.6))), float(1));
      const fs = attribute('stoff', 'float'), fliege = new THREE.MeshPhysicalNodeMaterial();
      fliege.colorNode = fs.lessThan(0.5).select(vec3(0.05, 0.22, 0.16), fs.lessThan(1.5).select(vec3(0.33, 0.06, 0.035), vec3(0.012, 0.011, 0.01)));
      fliege.metalnessNode = fs.lessThan(0.5).select(float(0.85), float(0.05)); fliege.roughness = 0.3; fliege.iridescence = 1.0; fliege.iridescenceIOR = 1.55; fliege.iridescenceThicknessRange = [260, 520];
      const fluegel = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false });
      fluegel.colorNode = vec3(0.6, 0.6, 0.6).mul(U.uHell); fluegel.opacityNode = float(0.18);
      const stimme = (p1) => { const d = K.derive(p1); uG.value = d.gruen; uM.value = d.marmor; uD.value = d.dunkel; };
      stimme(p0);
      return { stoffe: { leib, haar, ei, made, fliege, fluegel }, stimme };
    },
  };
});
