const K = "__KAM__".split(" ").map(Number), W = 1920, H = 1080, PX = 400, PY = 500;
const cam = r.state.camera.clone(); cam.aspect = W / H; cam.position.set(K[0], K[1], K[2]); cam.lookAt(K[3], K[4], K[5]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
const ndc = new T.Vector2((PX + 0.5) / W * 2 - 1, -((PY + 0.5) / H * 2 - 1));
const rc = new T.Raycaster(); rc.setFromCamera(ndc, cam);
const kette = (o) => { const n = []; for (let p = o; p && n.length < 6; p = p.parent) n.push((p.name || p.type) + (p.userData && p.userData.kind ? "{" + p.userData.kind + "}" : "")); return n.join(" < "); };
const kl = (o) => { try { return r._taeterKlasse(o); } catch (e) { return "?"; } };
const mat = (o) => { const m = Array.isArray(o.material) ? o.material[0] : o.material; return m ? (m.name || m.type) + (m.transparent ? " transp" : "") + " op" + (m.opacity != null ? m.opacity.toFixed(2) : "?") : "-"; };
const sicht = []; r.state.scene.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) { let v = true; for (let p = o; p; p = p.parent) if (!p.visible) { v = false; break; } if (v) sicht.push(o); } });
let treffer = [];
try { treffer = rc.intersectObjects(sicht, false).slice(0, 8).map((h) => ({ d: +h.distance.toFixed(1), name: h.object.name, typ: h.object.type, klasse: kl(h.object), kette: kette(h.object), mat: mat(h.object), inst: h.instanceId, p: [h.point.x, h.point.y, h.point.z].map((x) => +x.toFixed(1)) })); } catch (e) { treffer = ["Strahl-Fehler " + e.message]; }
// Kasten-Probe: jede sichtbare Senke, deren Welt-Kasten auf den Pixel fällt (fängt GPU-gesetzte Ecken, die der Strahl nicht kennt)
const box = new T.Box3(), ec = [], v = new T.Vector3(), kasten = [];
for (const o of sicht) {
  const g = o.geometry; if (!g) continue; if (!g.boundingBox) try { g.computeBoundingBox(); } catch (e) { continue; } if (!g.boundingBox) continue;
  box.copy(g.boundingBox).applyMatrix4(o.matrixWorld); if (box.isEmpty() || !isFinite(box.min.x)) continue;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, vorn = 0;
  for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(cam.matrixWorldInverse); if (v.z < 0) vorn++; v.applyMatrix4(cam.projectionMatrix); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
  if (!vorn) continue; if (vorn === 8 && (ndc.x < x0 || ndc.x > x1 || ndc.y < y0 || ndc.y > y1)) continue;
  const groesse = box.getSize(new T.Vector3());
  kasten.push({ name: o.name, typ: o.type, klasse: kl(o), kette: kette(o), mat: mat(o), d: +box.distanceToPoint(cam.position).toFixed(1), kastenM: [groesse.x, groesse.y, groesse.z].map((x) => +x.toFixed(0)), n: o.count || 1 });
}
kasten.sort((a, b) => a.d - b.d);
return JSON.stringify({ kamera: K, ndc: [ndc.x, ndc.y], treffer, kasten: kasten.slice(0, 25), kastenN: kasten.length, uhr: r.state.timeOfDay ?? r.state.uhr ?? null });
