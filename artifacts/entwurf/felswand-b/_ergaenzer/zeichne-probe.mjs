// zeichne(bau) in node mit three/webgpu: gibt der Bau der Welt ein Object3D, steht der Fuß nach der Drehung dort, wo der Rufer ihn sucht?
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const V = 'file:///C:/Users/micha/AnazhRealm-universum/vendor/'; globalThis.self = globalThis; const THREE = await import(V + 'three.webgpu.min.js'); const tsl = await import(V + 'three.tsl.min.js').catch(() => THREE.TSL || THREE);
const dir = path.dirname(fileURLToPath(import.meta.url));
const S = fs.readFileSync(path.join(dir, '..', 'index.html'), 'utf8');
const cut = (a, e) => S.slice(S.indexOf(a), S.indexOf(e) + e.length);
const { KERN: K, WELT: W } = new Function(cut('// KERN-ANFANG', '// KERN-ENDE') + '\n' + cut('// WELT-ANFANG', '// WELT-ENDE') + '\nreturn {KERN,WELT};')();
for (const h of [19, 73, 132]) {
  const p = W.bindung({ wandHoehe: h, gestein: 2 });
  const bau = structuredClone(K.build(p, 60, true, null, null));
  const G = K.zeichne(bau, { THREE, tsl, umwelt: null, cache: new Map() });
  const kx = K.gelaende(bau.p, bau.d).kueste(0);
  G.rotation.y = 0; G.updateMatrixWorld(true);
  const haut = G.getObjectByName('haut'); const P = haut.geometry.attributes.position.array; const v = new THREE.Vector3();
  let zo = -Infinity, zu = Infinity, zkopf = 0, nk = 0;
  for (let i = 0; i < P.length; i += 3) { if (P[i] === 0 && P[i + 1] === 0 && P[i + 2] === 0) continue; v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(haut.matrixWorld); if (Math.abs(v.x) > 20) continue; if (v.y > h * 0.9) { zkopf += v.z; nk++; } if (v.y < 1) { zu = Math.min(zu, v.z); zo = Math.max(zo, v.z); } }
  console.log(`Wand ${h} m: Object3D ${G.isObject3D} · Kinder ${G.children.map((m) => m.name + (m.isInstancedMesh ? '(' + m.count + ')' : '')).join(', ')} · Fuß kueste(0) ${kx.toFixed(1)} · Kopf der Haut im Mittel z ${(zkopf / nk).toFixed(1)} (hangauf = größer als der Fuß: ${zkopf / nk > kx})`);
}
