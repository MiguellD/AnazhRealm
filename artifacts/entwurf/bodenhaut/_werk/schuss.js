window.schuss = async (name, o = {}, w = 1280, h = 720) => {
  const s = studio;
  s.setze(Object.assign({ ev: 0, sonne: 7, azimut: -17.6 }, o));
  await s.bauFertig(); const mm = await s.miss(2.5);
  const ms = mm.ms, gpu = mm.gpu;
  const st = s.stempel();
  const url = await s.blick(w, h);
  const im = new Image(); im.src = url; await im.decode();
  const c = document.createElement('canvas'); c.width = w; c.height = h + 46;
  const x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0);
  x.fillStyle = '#ddd'; x.font = '15px monospace';
  x.fillText(`${name} · typ=${st.typ} ${st.geaendert} · saat=${st.saat} · Sonne ${st.sonne}°`, 8, h + 18);
  x.fillText(`${st.t} · Auge ${st.auge} · ${(st.dreiecke / 1e6).toFixed(2)} M Dreiecke · ${ms.toFixed(1)} ms/Bild (GPU ${(gpu || 0).toFixed(1)})`, 8, h + 38);
  const r = await s.speichere('reihe/' + name + '.jpg', c.toDataURL('image/jpeg', 0.9));
  return { name, r, ms: +ms.toFixed(1), gpu: +(gpu || 0).toFixed(1), tris: st.dreiecke, t: st.t, typ: st.typ };
};
return 'ok';
