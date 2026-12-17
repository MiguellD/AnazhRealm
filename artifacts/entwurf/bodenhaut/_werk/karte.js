// karte.js: die Graukarte (0,18) im fertigen Bild — sRGB-Mittel der inneren Kartenfläche, je Sonnenhöhe
window.karteMiss = async (sonnen = [25, 40, 55], h = 20, az = 130) => {
  const s = studio, W = 1280, H = 720, out = [];
  for (const so of sonnen) {
    s.setze({ typ: s.zust.typ || 'savanne', ev: 0, sonne: so, azimut: az });
    await s.miss(0.4);
    const k = s.karte(true, 6.5, 0); k.scale.set(2, 1, 2);
    const D = 4 + 1.3 * h; s.camera.fov = 50; s.camera.aspect = W / H; s.camera.updateProjectionMatrix();
    const g = s.feld(s.zust.p, 0, 0).h; s.orbit.ziel.set(0, g, 0); s.orbit.abstand = Math.hypot(D, h); s.orbit.nick = Math.atan2(h, D); s.orbit.gier = 0.6; s.stelleKamera();
    await s.bauFertig();
    const url = await s.blick(W, H);
    const cam = s.camera.clone(); cam.aspect = W / H; cam.updateProjectionMatrix();
    const v = k.position.clone().project(cam), X = Math.round((v.x + 1) / 2 * W), Y = Math.round((1 - v.y) / 2 * H);
    const im = new Image(); im.src = url; await im.decode();
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(X - 6, Y - 3, 13, 7).data; let n = d.length / 4, r = 0, gg = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
    out.push({ sonne: so, karte: [r / n, gg / n, b / n].map(v => +v.toFixed(1)), k: +s.licht().k.toExponential(3), url });
  }
  return out;
};
'ok'
