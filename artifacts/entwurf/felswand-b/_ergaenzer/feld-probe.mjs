import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const V = 'file:///C:/Users/micha/AnazhRealm-universum/vendor/'; globalThis.self = globalThis; const THREE = await import(V + 'three.webgpu.min.js'); const tsl = THREE.TSL || THREE;
const dir = path.dirname(fileURLToPath(import.meta.url)); const S = fs.readFileSync(path.join(dir, '..', 'index.html'), 'utf8');
const cut = (a, e) => S.slice(S.indexOf(a), S.indexOf(e) + e.length);
const { KERN: K, WELT: W } = new Function(cut('// KERN-ANFANG', '// KERN-ENDE') + '\n' + cut('// WELT-ANFANG', '// WELT-ENDE') + '\nreturn {KERN,WELT};')();
const g0 = {}; for (const g of W.GROESSEN) g0[g.name] = g.wert; const p = W.bindung(g0);
const bau = K.build(p, 400, true, null, null); const G = K.zeichne(bau, { THREE, tsl }); G.updateMatrixWorld(true);
const haut = G.getObjectByName('haut'); const P = haut.geometry.attributes.position.array; const v = new THREE.Vector3(); const aus = new Float64Array(5);
let n = 0, ueber = 0, unter = 0, s = 0;
for (let i = 0; i < P.length; i += 9) { if (!P[i] && !P[i + 1] && !P[i + 2]) continue; v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(haut.matrixWorld); const f = K.feld(p, v.x, v.z, aus)[0]; n++; const d = v.y - f; s += Math.abs(d); if (d > 5) ueber++; if (d < -5) unter++; }
console.log(`Haut gegen feld(aus) im Raum der Welt: ${n} Ecken · |Δ| im Mittel ${(s / n).toFixed(1)} m · über dem Feld > 5 m ${ueber} · unter dem Feld > 5 m ${unter}`);
{ let n = 0, s = 0, ab = 0; for (let i = 0; i < P.length; i += 9) { if (!P[i] && !P[i + 1] && !P[i + 2]) continue; const f = K.feld(p, P[i], P[i + 2]).hoehe; n++; s += Math.abs(P[i + 1] - f); if (Math.abs(P[i + 1] - f) > 5) ab++; }
  console.log(`Kern-Raum (ohne Drehung): |Δ| im Mittel ${(s / n).toFixed(1)} m · > 5 m ${ab} von ${n} · H ${p.hoehe}`); }
