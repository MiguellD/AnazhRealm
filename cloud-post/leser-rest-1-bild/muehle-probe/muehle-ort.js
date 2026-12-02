const st = r.state, p0 = (globalThis.__muehleP0 = globalThis.__muehleP0 || { x: st.playerMesh.position.x, y: st.playerMesh.position.y, z: st.playerMesh.position.z }), radM = globalThis.__fachwerkCore.MUEHLE_GESETZ.wasser.radLageM ?? 4.3; // main: das Rad der Form steht bei 4,3 m (Literal)
const N = Number(globalThis.__muehleN || 0);
// der N-te Ufer-Platz (Raster 24 m, ±900 m): Land, das Rad an der Rad-Lage im Strom; der Ort 60 m landeinwärts
let fund = null, n = 0;
for (let x = p0.x - 900; x <= p0.x + 900 && !fund; x += 24)
  for (let z = p0.z - 900; z <= p0.z + 900 && !fund; z += 24) {
    if (!r._landAt(x, z, 0.2)) continue;
    for (let k = 0; k < 8; k++) {
      const [ux, uz] = [Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4)];
      if (!r._hydroRiverAt(x + radM * ux, z + radM * uz)) continue;
      const [ox, oz] = [x - 60 * ux, z - 60 * uz];
      if (r._landAt(ox, oz, 0.2) && !r._hydroRiverAt(ox, oz) && n++ === N) fund = { x, z, ox, oz };
      break;
    }
  }
if (!fund) return { fehler: "kein Ufer-Platz" };
st.playerMesh.position.set(fund.ox, r._terrainHeightAt ? r._terrainHeightAt(fund.ox, fund.oz) + 2 : p0.y, fund.oz);
const spur = { imWasser: [], bauFrei: 0, tat: 0 };
const [wiw, bf] = [r._werkImWasser, r._bauFrei];
r._werkImWasser = function (typ, p, o) { const v = wiw.call(this, typ, p, o); if (typ === "muehle_wasser") spur.imWasser.push(v); return v; };
const sa = r.spawnArchitecture; spur.spawn = [];
r.spawnArchitecture = function (typ, pos, o, ...rest) { const e = sa.call(this, typ, pos, o, ...rest); if (/^muehle_/.test(typ)) spur.spawn.push([typ, !!e, e && e.type]); return e; };
const vor = new Set(st.architectures.filter((e) => e && e.type === "muehle_wasser"));
const t0 = performance.now();
await r.spawnSettlement({ position: { x: fund.ox, y: 0, z: fund.oz }, seed: 5000 + N, nHAusGesetz: true });
let offen = 1;
while (performance.now() - t0 < 240000) { await __takte(20, 10); offen = r._dorfOffen(); if (!offen) break; }
r._werkImWasser = wiw; r.spawnArchitecture = sa;
const Sneu = [...r._bewohnerSiedlungen.values()].find((q) => String(q.key).startsWith(`d:${5000 + N}@`)) || [...r._bewohnerSiedlungen.values()].filter((q) => Math.hypot(q.ox - fund.ox, q.oz - fund.oz) < 200).sort((a, b) => Math.hypot(a.ox - fund.ox, a.oz - fund.oz) - Math.hypot(b.ox - fund.ox, b.oz - fund.oz))[0];
const neu = ((Sneu && Sneu.muehlen) || []).filter((e) => e.type === "muehle_wasser");
const alle = st.architectures.filter((e) => e && /^muehle_/.test(e.type) && !vor.has(e));
await __takte(200, 10);
const urteil = neu.map((e) => { const ry = e.rotationY != null ? e.rotationY : e.rotation ? e.rotation.y : 0; const [wx, wz] = [e.position.x + Math.cos(ry) * radM, e.position.z - Math.sin(ry) * radM];
  return { x: +e.position.x.toFixed(1), z: +e.position.z.toFixed(1), ry: +ry.toFixed(3), radImStrom: !!r._hydroRiverAt(wx, wz), steht: st.architectures.includes(e), sechsImStrom: !!r._hydroRiverAt(e.position.x + Math.cos(ry) * 6, e.position.z - Math.sin(ry) * 6) }; });
const ws = (r._bewohnerSiedlungen ? [...r._bewohnerSiedlungen.values()] : []).filter((q) => Math.hypot(q.ox - fund.ox, q.oz - fund.oz) < 200).map((q) => ({ key: q.key, ox: +q.ox.toFixed(1), oz: +q.oz.toFixed(1), m: (q.muehlen || []).map((e) => e.type + (e.position ? '@' + e.position.x.toFixed(0) + ',' + e.position.z.toFixed(0) : '') + (e._entfernt || e.removed ? ' weg' : '')) }));
return { siedlungen: ws, spur: { imWasser: spur.imWasser.length, wahr: spur.imWasser.filter(Boolean).length, spawn: spur.spawn }, fund, ms: Math.round(performance.now() - t0), offen, muehlen: alle.map((e) => e.type), wasser: urteil };
