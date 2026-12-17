window.folge = async (art) => {
  const s = studio, J = 31557600, W = 480, H = 270, cv = document.createElement('canvas');
  cv.width = W * 4; cv.height = (H + 22) * 3; const x = cv.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, cv.width, cv.height); x.font = '13px monospace';
  const t0 = Math.log(3600), t1 = Math.log(42.97 * J);
  const flugA = [60, 45, 80], flugZ = [-0.42, 0.085, -0.78], zielA = [0, 0, 0], zielZ = [-0.47, 0, -0.98];
  for (let i = 0; i < 12; i++) {
    const f = i / 11; let text;
    if (art === 'film') {
      s.setze({ typ: 'savanne', ansicht: 'stehend', sonne: 9, ev: -1, schnitt: false });
      s.zust.p.t = Math.exp(t0 + (t1 - t0) * f);
      s.orbit.abstand = 3.2 - 1.6 * f; s.orbit.nick = 0.35 - 0.15 * f; s.orbit.gier += 0.0015 * 30 * 14 * f; s.stelleKamera(); s.setze({});
      const t = s.zust.p.t; text = 't = ' + (t < 2 * 86400 ? (t / 3600).toFixed(1) + ' h' : t < J ? (t / 86400).toFixed(0) + ' Tage' : (t / J).toFixed(2) + ' Jahre');
    } else {
      // Flug: Abstand logarithmisch vom Ganzen (100 m) bis zum Korn (0,2 m)
      const g = (Math.log(Math.hypot(...flugA)) * (1 - f) + Math.log(0.22) * f);
      const r = Math.exp(g), a = [flugA[0] / Math.hypot(...flugA), flugA[1] / Math.hypot(...flugA), flugA[2] / Math.hypot(...flugA)];
      const z = zielA.map((v, k) => v + (zielZ[k] - v) * Math.pow(f, 0.5));
      const auge = [z[0] + a[0] * r * (1 - f) + (flugZ[0] - zielZ[0]) * f, z[1] + Math.max(0.08, a[1] * r * (1 - f) + 0.085 * f), z[2] + a[2] * r * (1 - f) + (flugZ[2] - zielZ[2]) * f];
      s.setze({ typ: 'savanne', jahre: 42.97, sonne: 20, ev: -1, schnitt: false, auge, ziel: z, fov: 45 });
      text = 'Abstand ' + (r > 1 ? r.toFixed(1) + ' m' : (r * 100).toFixed(0) + ' cm');
    }
    const url = await s.blick(W * 2, H * 2);
    const im = new Image(); im.src = url; await im.decode();
    const X = (i % 4) * W, Y = Math.floor(i / 4) * (H + 22);
    x.drawImage(im, X, Y, W, H); x.fillStyle = '#ddd'; x.fillText((i + 1) + ' · ' + text, X + 6, Y + H + 15);
  }
  return await s.speichere(art === 'film' ? 'film/film.jpg' : 'film/flug.jpg', cv.toDataURL('image/jpeg', 0.88));
};
return 'ok';
