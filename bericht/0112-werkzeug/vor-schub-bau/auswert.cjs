const fs = require("fs");
const L = require("./laeufe.json");
const J = Object.assign({}, require("./jobs-basis.json"), ...[0,1,2,3,4,5,6,7].map((k) => { try { return require("./jobs-" + k + ".json"); } catch { return {}; } }));
const DF = require("./diffs2.json");
const INFO = require("./schritt-info.json");
const KL = require("./klassen.json").map(([n, r]) => [n, new RegExp(r)]);
const URTEIL = /^Urteil der Gruppe/;
const NICHT = new Set(["Set up job", "Complete job", "Post Run actions/checkout@v4", "Post Run actions/setup-node@v4"]);
const vor = (x) => /^Vorprüfung /.test(x.titel);
const dauer = (j) => (j.start && j.ende ? (new Date(j.ende) - new Date(j.start)) / 60000 : 0);
// Dauer je Schritt: Median der grünen Läufe
const zeiten = {};
for (const js of Object.values(J)) for (const j of js) for (const [n, c, d] of j.schritte) if (c === "success" && d != null) (zeiten[n] = zeiten[n] || []).push(d);
const med = (a) => { a = [...a].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : null; };
const ZEIT = {}; for (const [n, a] of Object.entries(zeiten)) ZEIT[n] = med(a);
// rote Schritte je Lauf und Versuch
function rot(js, v) { const s = new Set(); for (const j of js) if (j.versuch === v) for (const [n, c] of j.schritte) if (c === "failure" && !URTEIL.test(n)) s.add(n); return s; }
function gruen(js) { const s = new Set(); for (const j of js) for (const [n, c] of j.schritte) if (c === "success") s.add(n); return s; }
function urteil(js, v) {
  const a = js.filter((j) => j.versuch === v && j.schluss !== "skipped");
  const voll = a.some((j) => /^voll /.test(j.name));
  if (a.some((j) => j.schluss === "failure")) return { k: "rot", voll };
  if (a.some((j) => j.schluss === "cancelled")) return { k: "abgebrochen", voll };
  return { k: "gruen", voll };
}
// main-Läufe je sha und in der Zeit
const mains = L.filter((x) => x.zweig === "main" && J[x.id]).sort((a, b) => a.erstellt.localeCompare(b.erstellt));
function basisLauf(mb, t) { return mains.filter((x) => x.sha === mb).pop() || mains.filter((x) => x.erstellt <= t).pop(); }
// je sha: alle Läufe
const jeSha = {}; for (const x of L) if (J[x.id]) (jeSha[x.sha] = jeSha[x.sha] || []).push(x);
const V = L.filter((x) => vor(x) && J[x.id]).sort((a, b) => a.erstellt.localeCompare(b.erstellt));
const quote = { gruen: 0, rot: 0, abgebrochen: 0, ohneVoll: 0 }, minuten = { gruen: 0, rot: 0, abgebrochen: 0, ohneVoll: 0 };
const wuerfel = {}; // Schritt → [rot mit Neulauf, davon grün im Neulauf]
const koepfe = []; // je roter Erst-Batterie
for (const x of V) {
  const js = J[x.id]; const u = urteil(js, 1);
  const m = js.filter((j) => j.versuch === 1).reduce((s, j) => s + dauer(j), 0);
  const k = u.voll ? u.k : "ohneVoll"; quote[k]++; minuten[k] += m;
  // Würfel: rot in Versuch v, derselbe Schritt grün in einem späteren Versuch oder einem anderen Lauf am selben sha
  const maxV = Math.max(...js.map((j) => j.versuch));
  for (let v = 1; v <= maxV; v++) for (const n of rot(js, v)) {
    const spaeter = js.filter((j) => j.versuch > v);
    const andere = (jeSha[x.sha] || []).filter((y) => y.id !== x.id && y.erstellt > x.erstellt).flatMap((y) => J[y.id]);
    const pool = [...spaeter, ...andere];
    const lief = pool.some((j) => j.schritte.some(([a, c]) => a === n && (c === "success" || c === "failure")));
    if (!lief) continue;
    const w = (wuerfel[n] = wuerfel[n] || [0, 0]); w[0]++; if (gruen(pool).has(n)) w[1]++;
  }
  if (u.k !== "rot") continue;
  const d = DF[x.sha]; if (!d || d.fehler) continue;
  const rs = rot(js, 1);
  const b = basisLauf(d.mb, x.erstellt);
  const bjs = b ? J[b.id] : null;
  const bRot = bjs ? new Set([...rot(bjs, Math.max(...bjs.map((j) => j.versuch)))].concat([...rot(bjs, 1)])) : new Set();
  const spaeter = [...js.filter((j) => j.versuch > 1), ...(jeSha[x.sha] || []).filter((y) => y.id !== x.id && y.erstellt > x.erstellt).flatMap((y) => J[y.id])];
  const gs = gruen(spaeter);
  const art = {};
  for (const n of rs) art[n] = bRot.has(n) ? "geerbt" : gs.has(n) ? "wuerfel" : "eigen";
  koepfe.push({ id: x.id, sha: x.sha, zweig: x.zweig, t: x.erstellt, dateien: d.dateien, art, basis: b ? (b.sha === d.mb ? "genau" : "zeit") : "keine", min: m });
}
// Würfel-Schritt: >= 3 Neuläufe nach Rot, davon >= 2/3 grün — sein Rot ohne Neulauf zählt als Würfel-Verdacht, nie als eigen
const WS = new Set(Object.entries(wuerfel).filter(([, [a, b]]) => a >= 3 && b / a >= 2 / 3).map(([n]) => n));
for (const k of koepfe) for (const n of Object.keys(k.art)) if (k.art[n] === "eigen" && WS.has(n)) k.art[n] = "wuerfel-verdacht";
console.log("Würfel-Schritte", [...WS].map((n) => n.slice(0, 30) + " " + wuerfel[n].join("/")).join(" · "));
fs.writeFileSync(__dirname + "/koepfe.json", JSON.stringify(koepfe, null, 1));
fs.writeFileSync(__dirname + "/zeit.json", JSON.stringify(ZEIT, null, 1));
fs.writeFileSync(__dirname + "/wuerfel.json", JSON.stringify(wuerfel, null, 1));
console.log("Vorprüf-Läufe", V.length, "Erst-Versuch", quote, "Minuten", Object.fromEntries(Object.entries(minuten).map(([k, v]) => [k, Math.round(v)])));
const ar = {}; for (const k of koepfe) for (const a of Object.values(k.art)) ar[a] = (ar[a] || 0) + 1;
console.log("rote Erst-Batterien", koepfe.length, "Schritte je Art", ar, "Basis", koepfe.reduce((o, k) => ((o[k.basis] = (o[k.basis] || 0) + 1), o), {}));
console.log("mit eigenem Rot", koepfe.filter((k) => Object.values(k.art).includes("eigen")).length, "nur geerbt/würfel", koepfe.filter((k) => !Object.values(k.art).includes("eigen")).length);
