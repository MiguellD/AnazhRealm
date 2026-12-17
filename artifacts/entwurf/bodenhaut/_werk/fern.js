// fern.js: dieselbe Stelle aus fünf Augenhöhen (1,7 · 6 · 20 · 60 · 300 m), je Bild ms und Dreiecke
window.fern = async (pref, typ = 'savanne', hs = [1.7, 6, 20, 60, 300], sonne = 25, jahre) => {
  const s = studio, out = [];
  s.setze({ typ, ev: 0, sonne, azimut: 130 }); if (jahre) s.setze({ jahre, typLassen: true }); s.setze({ p: { messModus: 0, messFleck: null }, typLassen: true });
  for (const h of hs) {
    const D = 4 + 1.3 * h;
    s.camera.fov = 50; s.camera.updateProjectionMatrix();
    const g = s.feld(s.zust.p, 0, 0).h;
    s.orbit.ziel.set(0, g, 0); s.orbit.abstand = Math.hypot(D, h); s.orbit.nick = Math.atan2(h, D); s.orbit.gier = 0.6;
    s.stelleKamera();
    await s.bauFertig(); await new Promise(r => setTimeout(r, 400)); await s.bauFertig();
    const mm = await s.miss(2);
    const st = s.stempel();
    const url = await s.blick(960, 540);
    const name = `${pref}-${String(h).replace('.', ',')}m`;
    const im = new Image(); im.src = url; await im.decode();
    const c = document.createElement('canvas'); c.width = 960; c.height = 540 + 26;
    const x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0);
    x.fillStyle = '#ddd'; x.font = '14px monospace';
    x.fillText(`${typ} · Sonne ${sonne}° · Auge ${h} m · ${(st.dreiecke / 1e6).toFixed(2)} M Dreiecke · ${mm.ms} ms/Bild (GPU ${(mm.gpu || 0).toFixed(1)})`, 8, 540 + 18);
    await s.speichere('reihe/' + name + '.jpg', c.toDataURL('image/jpeg', 0.88));
    out.push({ h, ms: mm.ms, gpu: mm.gpu, tris: st.dreiecke });
  }
  return out;
};
'ok'
