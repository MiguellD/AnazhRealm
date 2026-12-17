// deckung.js: Deckung von oben im Messfleck (inneres 8 × 8 m um 0,0) — nur Pflanzen sichtbar (Halme, Bündel, Körper, Sträucher),
// Rest schwarz; Anteil der Bildpunkte mit Pflanze, 2560×1440 gezeichnet. Gegen das Gesetz: deck2.x-Mittel (o[11]) + Strauch o[9].
window.deckung = async (h = 20, typ = 'savanne') => {
  const s = studio, W0 = 0, H0 = 0, innen = [-4, -4, 4, 4];
  s.setze({ typ, ev: 0, sonne: 40, azimut: 130 });
  const D = 4 + 1.3 * h; s.camera.fov = 50; s.camera.updateProjectionMatrix();
  const g = s.feld(s.zust.p, 0, 0).h; s.orbit.ziel.set(0, g, 0); s.orbit.abstand = Math.hypot(D, h); s.orbit.nick = Math.atan2(h, D); s.orbit.gier = 0.6; s.stelleKamera();
  await s.bauFertig(); await s.miss(0.4);
  const pfl = new Set(['gras', 'horst-koerper', 'strauch', 'strauch-fern']), aus = [];
  s.scene.traverse(o => { if (o.isMesh && o.visible && !(pfl.has(o.name) && o.parent === s.werk)) { o.visible = false; aus.push(o); } });
  const bg = s.scene.background; s.scene.background = null; s.renderer.setClearColor(0x000000, 1);
  s.renderer.render(s.scene, s.camera); const cv0 = document.createElement('canvas'); cv0.width = s.renderer.domElement.width; cv0.height = s.renderer.domElement.height; cv0.getContext('2d').drawImage(s.renderer.domElement, 0, 0); const url = cv0.toDataURL('image/png');
  aus.forEach(o => o.visible = true); s.scene.background = bg;
  const W = s.renderer.domElement.width, H = s.renderer.domElement.height; const cam = s.camera;
  const V = s.camera.position.constructor;
  const q = [[innen[0], innen[1]], [innen[2], innen[1]], [innen[2], innen[3]], [innen[0], innen[3]]].map(([a, b]) => { const v = new V(a, s.feld(s.zust.p, a, b).h, b).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; });
  const drin = (X, Y) => { let neg = 0, pos = 0; for (let k = 0; k < 4; k++) { const [ax, ay] = q[k], [bx, by] = q[(k + 1) % 4]; const cr = (bx - ax) * (Y - ay) - (by - ay) * (X - ax); if (cr < 0) neg++; else pos++; } return !neg || !pos; };
  const im = new Image(); im.src = url; await im.decode();
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const px = x.getImageData(0, 0, W, H).data; let n = 0, v = 0;
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { if (!drin(X + 0.5, Y + 0.5)) continue; n++; const i = (Y * W + X) * 4; if (px[i] + px[i + 1] + px[i + 2] > 24) v++; }
  let C = 0, m = 0; for (let a = -4; a <= 4; a += 0.5) for (let b = -4; b <= 4; b += 0.5) { const f = s.feld(s.zust.p, a, b); C += (f.gras || 0) + (f.strauch || 0); m++; }
  return { h, typ, deckung: +(v / n).toFixed(3), gesetz: +(C / m).toFixed(3), abw: +(100 * (v / n - C / m) / (C / m)).toFixed(1), n, url };
};
'ok'
