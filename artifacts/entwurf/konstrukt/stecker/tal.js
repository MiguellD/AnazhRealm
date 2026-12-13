// Stecker TAL — der Kern von artifacts/entwurf/jahreslauf unverändert: baum (Quirl → Ast → Büschel, drei Nähen), duerrling, neuTrieb,
// das Waldgesetz am Ort (über den Boden: d.ortInfo). Der Kern setzt Bäume nur polar um SEINE Kamera (build Schicht 2);
// die Setzung je Kachel steht hier — dieselben Zeilen des Kerns, nur auf ein Raster der Welt statt auf Ringe um das Auge.
(function (w, f) { const s = f(); if (typeof module === 'object' && module.exports) module.exports = s; else (w.STECKER = w.STECKER || {}).tal = s; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const TRI = [18800, 200, 18];
  const B = () => (typeof BAUTEIL !== 'undefined' ? BAUTEIL : require('../bauteil.js'));
  const vorkommen = (o) => o.wald * (1 - o.warm);
  return {
    name: 'tal', quelle: '../jahreslauf/index.html',
    exporte: ['baum', 'duerrling', 'zufall', 'fbm', 'glatt', 'klemm'],
    haengt: ['breite', 'klima', 'tagImJahr', 'saat', 'sockel.boden'],
    kachel: 80, reichweite: 1500, gewicht: 0.2, aufrufeFest: 7,
    vorkommen,
    eingang(K, adr, W, k) {
      if (!k) return { tag: W.p.tag, saat: W.p.saat };
      // Gedächtnis der Funktion vorkommen(Kachel) an der Welt W (Schlüssel: W + i,j) — der Planer fragt 449 Kacheln je 4 m Gehen (23 ms → 0)
      const M = W.__talV || (W.__talV = new Map()), mk = k.i + ',' + k.j; let v = M.get(mk), n = 5;
      if (v === undefined) { v = 0; for (const [a, b] of [[0, 0], [-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) v += vorkommen(W.boden.ort(k.cx + a * k.groesse, k.cz + b * k.groesse)); M.set(mk, v); }
      if (v / n < 0.02) return null;
      const P = W.p;
      return { saat: P.saat, kSaat: B().kachelSaat(adr.saat, k.i, k.j, 'tal'), baumDichte: P.baumDichte, baumHoehe: P.baumHoehe, anteilHemlock: P.anteilHemlock,
        saisonMin: P.saisonMin, saisonVoll: P.saisonVoll, klima: adr.klima, breite: P.breite, kx: k.cx, kz: k.cz, wald: Math.round(v / n * 100) / 100 };
    },
    stufeFuer: (dist) => (dist < 110 ? 0 : dist < 700 ? 1 : 2),
    kosten(stufe, p, K, k) { const n = k.groesse * k.groesse * p.baumDichte / 1e4 * p.wald; return { dreiecke: n * TRI[stufe], aufrufe: 0, msBau: n * 0.02 }; },
    *bau(K, p, k, stufe, W) {
      const d = W.d, R = K.zufall(p.kSaat), zelle = Math.sqrt(1e4 / p.baumDichte), out = { tanne: [], hemlock: [], snag: [] };
      const x0 = k.cx - k.groesse / 2, z0 = k.cz - k.groesse / 2, nZ = Math.round(k.groesse / zelle);
      for (let a = 0; a < nZ; a++) {
        for (let b = 0; b < nZ; b++) {
          const x = x0 + (a + R()) * zelle, z = z0 + (b + R()) * zelle, o = W.boden.ort(x, z);
          if (R() > vorkommen(o)) continue;
          // build() Schicht 2 des Kerns, Zeile für Zeile: Wuchs zur Baumgrenze, Bestandesalter-Flecken, Hemlock-Anteil nach Schnee
          const saisonF = K.glatt(p.saisonMin - 5, p.saisonVoll + 40, o.saison);
          const bestand = 0.6 + 0.55 * K.glatt(-0.35, 0.35, K.fbm(x / 380, z / 380, 3, p.saat + 61));
          const H = p.baumHoehe * bestand * (0.3 + 0.75 * Math.pow(R(), 0.6)) * (0.35 + 0.65 * saisonF);
          const hemP = K.klemm(p.anteilHemlock + (o.aus - d.ausStation) / 90);
          const art = R() < hemP ? 'hemlock' : 'tanne', breit = 0.85 + 0.35 * R(), rot = R() * 6.283, ton = [0.85 + 0.3 * R(), 0.85 + 0.3 * R(), 0.85 + 0.35 * R()];
          const e = [x, o.h - 0.15, z, H, breit, rot, ton, o.aus];
          if (R() < 0.03 && stufe < 2) out.snag.push(e); else out[art].push(e);
        }
        if (a % 6 === 5) yield;
      }
      const teile = [];
      for (const art of ['tanne', 'hemlock', 'snag']) {
        const L = out[art]; if (!L.length) continue;
        const m = new Float32Array(L.length * 16), ton = new Float32Array(L.length * 4);
        L.forEach((e, i) => {
          const [x, y, z, H, br, rot] = e, c = Math.cos(rot), s = Math.sin(rot), sx = H * br, o = i * 16;
          m[o] = c * sx; m[o + 2] = -s * sx; m[o + 5] = H; m[o + 8] = s * sx; m[o + 10] = c * sx; m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
          ton[i * 4] = e[6][0]; ton[i * 4 + 1] = e[6][1]; ton[i * 4 + 2] = e[6][2]; ton[i * 4 + 3] = e[7];
        });
        const lod = art === 'snag' ? 0 : stufe, v = art === 'snag' ? K.duerrling(p.saat * 37) : K.baum(art, lod, p.saat * 31 + lod + (art === 'hemlock' ? 99 : 0));
        teile.push({ art: 'instanzen', stoff: art === 'snag' ? 'duerr' : 'nadel', sammel: 'tal-' + art + '-' + lod, vorlage: { pos: v.pos, nor: v.nor, idx: v.idx, attr: { ao: [v.ao, 1], trieb: [v.trieb, 1] } }, matrizen: m, n: L.length, inst: { ton: [ton, 4] } });
      }
      yield teile;
    },
    // Stoff aus BAUMARTEN.farbe des Kerns, ao aus der Krone (tiefe Büschel dunkel), Maitrieb (neuTrieb: hellgrüne Spitzen nach der Ausaperung)
    stoff(THREE, T, W, p0, K, U) {
      const { attribute, uniform, vec3, float, mix, smoothstep, normalWorld, clamp } = T;
      const uTag = uniform(W.p.tag), ao = attribute('ao', 'float'), trieb = attribute('trieb', 'float'), ton = attribute('ton', 'vec4');
      const seit = uTag.sub(ton.w), neu = smoothstep(8, 24, seit).mul(float(1).sub(smoothstep(40, 95, seit))).mul(clamp(trieb, 0, 1));
      const grund = mix(vec3(0.026, 0.05, 0.045), vec3(0.024, 0.047, 0.044), 0.5).mul(ton.xyz).mul(1.6);
      const farbe = mix(grund, vec3(0.13, 0.22, 0.06), neu.mul(0.55));
      const nadel = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
      nadel.colorNode = U.licht(farbe, normalWorld, ao.mul(0.85).add(0.15), ao.mul(0.75).add(0.25));
      const duerr = new THREE.MeshBasicNodeMaterial();
      duerr.colorNode = U.licht(vec3(0.42, 0.40, 0.37), normalWorld, float(1), float(0.8));
      return { stoffe: { nadel, duerr }, stimme(p1, W1) { uTag.value = W1.p.tag; } };
    },
  };
});
