// mess.js: EIN Fleck (10 × 10 m um 0,0), gleiche Sonne, gleiches Auge (1280×720 Bildpunkte, fov 50):
//  nah  = volle Geometrie im Fleck (messModus 1, wahre Blattbreiten), S×S-fach überabgetastet in Kacheln (setViewOffset), linear gemittelt
//  fern = nur Fernstoff (messModus 2), 4×4-fach überabgetastet
// Maß: mittlere Farbe (sRGB 0–255) und Streuung der Helligkeit über die Bildpunkte im inneren 8 × 8 m
window.messe = async (sonne = 25, h = 20, S = 24, az = 130) => {
  const s = studio, W = 1280, H = 720, F = [-5, -5, 5, 5], innen = [-4, -4, 4, 4];
  const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const srgb = v => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  const LT = new Float32Array(256); for (let i = 0; i < 256; i++) LT[i] = lin(i);
  const stelle = () => {
    const D = 4 + 1.3 * h;
    s.camera.fov = 50; s.camera.aspect = W / H; s.camera.clearViewOffset(); s.camera.updateProjectionMatrix();
    const g = s.feld(s.zust.p, 0, 0).h;
    s.orbit.ziel.set(0, g, 0); s.orbit.abstand = Math.hypot(D, h); s.orbit.nick = Math.atan2(h, D); s.orbit.gier = 0.6;
    s.stelleKamera(); s.camera.updateMatrixWorld();
  };
  const erg = {};
  for (const [m, ss] of [[1, S], [2, 4]]) {
    s.setze({ typ: 'savanne', ev: 0, sonne, azimut: az });
    s.setze({ p: { messModus: m, messFleck: F }, typLassen: true });
    stelle();
    await s.bauFertig(); await new Promise(r => setTimeout(r, 300)); await s.bauFertig(); await s.miss(0.4);
    await s.blick(W, H); // stellt Schatten und Licht wie im Bild
    stelle();
    const V = s.camera.position.constructor;
    const q = [[innen[0], innen[1]], [innen[2], innen[1]], [innen[2], innen[3]], [innen[0], innen[3]]].map(([a, b]) => { const v = new V(a, s.feld(s.zust.p, a, b).h, b).project(s.camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; });
    const x0 = Math.floor(Math.min(...q.map(p => p[0]))), x1 = Math.ceil(Math.max(...q.map(p => p[0])));
    const y0 = Math.floor(Math.min(...q.map(p => p[1]))), y1 = Math.ceil(Math.max(...q.map(p => p[1])));
    const bw = x1 - x0, bh = y1 - y0, acc = new Float64Array(bw * bh * 3);
    const T = Math.max(1, Math.floor(1536 / ss)); // Bildpunkte (grob) je Kachelseite
    const r = s.renderer, cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    const altPR = r.getPixelRatio(); r.setPixelRatio(1);
    for (let ty = y0; ty < y1; ty += T) for (let tx = x0; tx < x1; tx += T) {
      const tw = Math.min(T, x1 - tx), th = Math.min(T, y1 - ty);
      r.setSize(tw * ss, th * ss, false); cv.width = tw * ss; cv.height = th * ss;
      s.camera.setViewOffset(W * ss, H * ss, tx * ss, ty * ss, tw * ss, th * ss); s.camera.updateProjectionMatrix();
      r.render(s.scene, s.camera);
      cx.drawImage(r.domElement, 0, 0);
      const px = cx.getImageData(0, 0, tw * ss, th * ss).data;
      for (let y = 0; y < th * ss; y++) for (let x = 0; x < tw * ss; x++) {
        const i = (y * tw * ss + x) * 4, k = ((ty - y0 + ((y / ss) | 0)) * bw + (tx - x0 + ((x / ss) | 0))) * 3;
        acc[k] += LT[px[i]]; acc[k + 1] += LT[px[i + 1]]; acc[k + 2] += LT[px[i + 2]];
      }
    }
    s.camera.clearViewOffset(); s.camera.updateProjectionMatrix(); r.setPixelRatio(altPR); window.dispatchEvent(new Event('resize'));
    const drin = (X, Y) => { let neg = 0, pos = 0; for (let k = 0; k < 4; k++) { const [ax, ay] = q[k], [bx, by] = q[(k + 1) % 4]; const cr = (bx - ax) * (Y - ay) - (by - ay) * (X - ax); if (cr < 0) neg++; else pos++; } return !neg || !pos; };
    let n = 0, R = 0, G = 0, B = 0; const L = [];
    const out = document.createElement('canvas'); out.width = bw; out.height = bh; const ox = out.getContext('2d'); const od = ox.createImageData(bw, bh);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const k = (y * bw + x) * 3, a = 1 / (ss * ss);
      const rr = srgb(acc[k] * a), gg = srgb(acc[k + 1] * a), bb = srgb(acc[k + 2] * a);
      const o = (y * bw + x) * 4; od.data[o] = rr; od.data[o + 1] = gg; od.data[o + 2] = bb; od.data[o + 3] = 255;
      if (!drin(x0 + x + 0.5, y0 + y + 0.5)) continue;
      R += rr; G += gg; B += bb; n++; L.push(0.2126 * rr + 0.7152 * gg + 0.0722 * bb);
    }
    ox.putImageData(od, 0, 0);
    R /= n; G /= n; B /= n; const mL = L.reduce((a, v) => a + v, 0) / n; const sd = Math.sqrt(L.reduce((a, v) => a + (v - mL) ** 2, 0) / n);
    erg[m === 1 ? 'nah' : 'fern'] = { rgb: [R, G, B].map(v => +v.toFixed(1)), hell: +mL.toFixed(1), streu: +sd.toFixed(1), n, bild: out };
  }
  s.setze({ p: { messModus: 0, messFleck: null }, typLassen: true });
  const a = erg.nah, f = erg.fern;
  const dF = Math.max(...a.rgb.map((v, i) => Math.abs(f.rgb[i] - v) / Math.max(v, 1)));
  // Bildpaar: nah | fern, je 3-fach vergrößert
  const pw = a.bild.width * 3, ph = a.bild.height * 3, c = document.createElement('canvas'); c.width = pw * 2 + 10; c.height = ph + 24;
  const x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false;
  x.drawImage(a.bild, 0, 0, pw, ph); x.drawImage(f.bild, pw + 10, 0, pw, ph);
  x.fillStyle = '#ddd'; x.font = '13px monospace';
  x.fillText(`Sonne ${sonne}° Auge ${h} m · nah ${a.rgb.join('/')} σ ${a.streu} · fern ${f.rgb.join('/')} σ ${f.streu}`, 6, ph + 17);
  window.messBild = c.toDataURL('image/jpeg', 0.9);
  return { sonne, h, nah: { rgb: a.rgb, hell: a.hell, streu: a.streu, n: a.n }, fern: { rgb: f.rgb, hell: f.hell, streu: f.streu }, farbeAbw: +(100 * dF).toFixed(1), streuAbw: +(100 * (f.streu - a.streu) / a.streu).toFixed(1) };
};
'ok'
