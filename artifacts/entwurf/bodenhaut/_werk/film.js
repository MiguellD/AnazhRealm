window.filmen = async (sek = 14) => {
  const s = studio, J = 31557600, cv = s.renderer.domElement;
  s.setze({ typ: 'savanne', ansicht: 'stehend', sonne: 9, azimut: -17.6, ev: -1, schnitt: false });
  const t0 = Math.log(3600), t1 = Math.log(42.97 * J);
  s.zust.p.t = 3600; s.setze({}); await s.bauFertig();
  const strom = cv.captureStream(30);
  const rec = new MediaRecorder(strom, { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 12e6 });
  const teile = []; rec.ondataavailable = e => e.data.size && teile.push(e.data);
  rec.start(500);
  const start = performance.now();
  await new Promise(fertig => {
    const schritt = () => {
      const f = Math.min(1, (performance.now() - start) / (sek * 1000));
      s.zust.p.t = Math.exp(t0 + (t1 - t0) * f);
      // die Kamera senkt sich langsam vom Stehen ins Knien
      s.orbit.abstand = 3.2 - 1.6 * f; s.orbit.nick = 0.35 - 0.15 * f; s.orbit.gier += 0.0015; s.stelleKamera();
      s.setze({});
      if (f < 1) setTimeout(schritt, 33); else fertig();
    };
    schritt();
    s.miss(sek + 1);
  });
  rec.stop(); await new Promise(r => rec.onstop = r);
  const blob = new Blob(teile, { type: 'video/webm' });
  const url = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
  return await s.speichere('film/film.webm', url) + ' ' + blob.size;
};
return 'ok';
