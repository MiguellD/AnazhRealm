// Stecker BODEN — der Kern von artifacts/entwurf/jahreslauf unverändert: Gelände d.hoehe, Ortsgesetz d.ortAus, Schnee und Phänologie.
// Rolle „boden“: der Sockel fragt ihn nach Höhe und Ort; seine Gestalt ist der Keil um das Auge (Ringabstand ∝ Entfernung).
(function (w, f) { const s = f(); if (typeof module === 'object' && module.exports) module.exports = s; else (w.STECKER = w.STECKER || {}).boden = s; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const KLIMA_ZAHLEN = ['tJahr', 'tAmplitude', 'niederschlag', 'nsSaison'];
  return {
    name: 'boden', rolle: 'boden', quelle: '../jahreslauf/index.html',
    exporte: ['werte', 'derive', 'temperatur', 'phaenologie'],
    haengt: ['breite', 'klima', 'tagImJahr', 'stunde', 'wetter', 'saat'],
    kachel: 12, reichweite: 70000, gewicht: 0.03, aufrufeFest: 1,
    vorkommen: () => 1,
    eingang(K, adr) {
      const kl = (typeof BAUTEIL !== 'undefined' ? BAUTEIL : require('../bauteil.js')).KLIMA[adr.klima] || {}, ueber = { breite: adr.breite, tag: adr.tagImJahr, stunde: adr.stunde, saat: adr.saat, blickAz: 20 };
      for (const k of KLIMA_ZAHLEN) if (kl[k] != null) ueber[k] = kl[k];
      ueber.sichtweite = Math.max(10, 85 * Math.pow(1 - 0.85 * adr.wetter, 2)); // Koschmieder: Dunst nimmt mit Bewölkung/Feuchte zu
      return K.werte(ueber);
    },
    stufeFuer: () => 0,
    kosten: (stufe) => ({ dreiecke: [340, 240, 160][stufe] ** 2 * 2, aufrufe: 1, msBau: 0 }),
    // k = { auge:[x,y,z], gier, halb } — Polar-Keil; Zeilen sind Scheiben
    *bau(K, p, k, stufe, W) {
      const d = W.d, NT = [340, 240, 160][stufe], NR = [340, 240, 160][stufe], r0 = 0.25, r1 = 60000, halb = k.halb;
      const nv = NT * NR, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), lage = new Float32Array(nv * 4), phae = new Float32Array(nv * 4);
      const dT = (2 * halb) / (NT - 1);
      for (let i = 0; i < NR; i++) {
        const r = r0 * Math.pow(r1 / r0, i / (NR - 1)), s = Math.max(r * dT, 0.02);
        for (let j = 0; j < NT; j++) { const th = k.gier - halb + j * dT, x = k.auge[0] + r * Math.sin(th), z = k.auge[2] - r * Math.cos(th), q = (i * NT + j) * 3; pos[q] = x; pos[q + 1] = d.hoehe(x, z, s); pos[q + 2] = z; }
        if (i % 24 === 23) yield;
      }
      for (let i = 0; i < NR; i++) {
        for (let j = 0; j < NT; j++) {
          const q = i * NT + j, a = i * NT + Math.max(j - 1, 0), b = i * NT + Math.min(j + 1, NT - 1), c = Math.max(i - 1, 0) * NT + j, e = Math.min(i + 1, NR - 1) * NT + j;
          const ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2];
          const vx = pos[e * 3] - pos[c * 3], vy = pos[e * 3 + 1] - pos[c * 3 + 1], vz = pos[e * 3 + 2] - pos[c * 3 + 2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; } const l = Math.hypot(nx, ny, nz) || 1;
          nx /= l; ny /= l; nz /= l; nor[q * 3] = nx; nor[q * 3 + 1] = ny; nor[q * 3 + 2] = nz;
          const h = pos[q * 3 + 1], o = d.ortAus(pos[q * 3], pos[q * 3 + 2], h, nx, ny, nz);
          const ph = K.phaenologie(p, p.tag, { z: h, aus: o.aus, ein: o.ein, g21: d.g21An(h) }, d);
          lage[q * 4] = o.wald; lage[q * 4 + 1] = o.fels; lage[q * 4 + 2] = W.warm(h); lage[q * 4 + 3] = o.lawine;
          phae[q * 4] = ph.schnee * (1 - o.fels * 0.55); phae[q * 4 + 1] = ph.gruen; phae[q * 4 + 2] = ph.welk; phae[q * 4 + 3] = ph.rot;
        }
        if (i % 12 === 11) yield;
      }
      const idx = new Uint32Array((NR - 1) * (NT - 1) * 6); let n = 0;
      for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NT - 1; j++) { const a = i * NT + j, b = a + 1, c = a + NT, e = c + 1; idx[n++] = a; idx[n++] = b; idx[n++] = c; idx[n++] = b; idx[n++] = e; idx[n++] = c; }
      yield { art: 'netz', stoff: 'boden', pos, nor, idx, attr: { lage: [lage, 4], phae: [phae, 4] } };
    },
    // Stoff des Bodens: Wiese (Grün→Stroh), Heidelbeer-Rot, Fels, Schnee, Waldboden (Buchenstreu unter Laub, Nadelstreu unter Tanne),
    // ferner Wald als Fläche (Kronendach), wo keine Baum-Kachel mehr steht. Licht: Sonne · Himmel, unter dem Dach Beer-Lambert.
    stoff(THREE, T, W, p0, K, U) {
      const { attribute, vec3, float, mix, smoothstep, max, dot, normalWorld, positionWorld, mx_noise_float, length, clamp } = T;
      const lage = attribute('lage', 'vec4'), phae = attribute('phae', 'vec4'), pw = positionWorld;
      const n1 = mx_noise_float(pw.xz.mul(0.35)).mul(0.5).add(0.5), n2 = mx_noise_float(pw.xz.mul(3.1)).mul(0.5).add(0.5);
      const wiese = mix(mix(vec3(0.05, 0.10, 0.025), vec3(0.085, 0.13, 0.035), n1), vec3(0.30, 0.25, 0.13), phae.z.mul(0.85));
      const wieseR = mix(mix(wiese, vec3(0.10, 0.09, 0.07), float(1).sub(phae.y).mul(0.6)), vec3(0.30, 0.04, 0.035), phae.w.mul(0.5));
      const fels = mix(vec3(0.17, 0.165, 0.16), vec3(0.30, 0.29, 0.27), n2);
      const streuLaub = mix(vec3(0.20, 0.095, 0.04), vec3(0.34, 0.17, 0.07), n2.mul(0.7).add(n1.mul(0.3)));
      const streuNadel = mix(vec3(0.07, 0.05, 0.03), vec3(0.12, 0.09, 0.05), n2);
      const waldBoden = mix(streuNadel, streuLaub, lage.z);
      const dist = length(pw.sub(U.uAuge));
      const weit = mix(U.uTalWeit, U.uBaumWeit, lage.z), nah = smoothstep(weit.mul(0.92), weit.mul(0.7), dist); // Baum-Kacheln stehen nur bis zur Reichweite; jenseits ist der Wald Fläche
      const krone = mix(vec3(0.022, 0.045, 0.03), mix(vec3(0.07, 0.10, 0.03), vec3(0.30, 0.17, 0.04), U.uVerf), lage.z);
      const wald = smoothstep(0.25, 0.65, lage.x);
      let c = mix(wieseR, fels, smoothstep(0.35, 0.75, lage.y));
      c = mix(c, mix(krone, waldBoden, nah), wald);
      c = mix(c, vec3(0.82, 0.85, 0.9), smoothstep(0.3, 0.7, phae.x));
      const dach = mix(float(1), U.uWaldT, wald.mul(nah)); // Licht am Waldboden (Beer-Lambert aus dem Wald-Gesetz)
      const fleck = smoothstep(0.72, 0.75, mx_noise_float(pw.xz.mul(7.0)).mul(0.5).add(0.5)).mul(wald.mul(nah)).mul(0.28); // Sonnentaler unter Buchen: Lochkamera-Bilder der Sonne, dm-groß
      const m = new THREE.MeshBasicNodeMaterial();
      m.colorNode = U.licht(c, normalWorld, max(dach, fleck), mix(float(1), dach.mul(2.0).add(0.15).min(1), wald.mul(nah)));
      // wo der Hain seinen eigenen Boden trägt (Keil des Kerns bis 258 m), schweigt dieser — EIN Boden je Punkt
      const H = U.uHain, rel = pw.xz.sub(H.xy), dw = T.atan(rel.x, rel.y.negate()).sub(H.z), dwn = T.abs(T.atan(T.sin(dw), T.cos(dw)));
      const zerfallFrei = U.ausserInsel(pw, float(0.97));
      m.maskNode = T.step(H.w, dwn).add(T.step(258.0, length(rel))).add(T.step(H.w, float(0))).greaterThan(0.5).and(zerfallFrei);
      return { stoffe: { boden: m } };
    },
  };
});
