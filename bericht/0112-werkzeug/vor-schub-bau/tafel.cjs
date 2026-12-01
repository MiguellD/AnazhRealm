// baut vor-schub.json aus koepfe.json und prüft sie mit DERSELBEN plan()-Funktion, die die Bahn ruft
// node tafel.cjs [<trenn-zeit>] — mit Trenn-Zeit: Tafel nur aus Köpfen davor, Fang an Köpfen danach (die ehrliche Probe)
const fs = require("fs");
const { plan } = require(fs.existsSync(__dirname + "/vor-schub.cjs") ? "./vor-schub.cjs" : "../../../cloud-post/vor-schub.cjs");
const K = require("./koepfe.json"), ZEIT = require("./zeit.json"), INFO = require("./schritt-info.json"), WUE = require("./wuerfel.json");
const KL = require("./klassen.json");
const LEER = new Set(["post-vision", "docs"]); // an diesen Pfaden fiel in 7 Tagen kein eigenes Rot (Zahl im Bericht)
const NICHT_CODE = /^(cloud-post|vision|bericht|koordination|referenz|docs)\/|^CLAUDE\.md$|^\.claude\//;
const ab = process.argv[2] || null;
const eigen = (k) => Object.entries(k.art).filter(([, a]) => a === "eigen").map(([n]) => n);
const sek = (n) => ZEIT[n] ?? 300;
function gierig(koepfe, { deckel = Infinity, ziel = 1 } = {}) {
  const rot = koepfe.filter((k) => eigen(k).length); const z = Math.ceil(ziel * rot.length);
  const wahl = []; let offen = [...rot], t = 0;
  while (rot.length - offen.length < z) {
    const kand = {}; for (const k of offen) for (const s of eigen(k)) if (!wahl.includes(s)) kand[s] = (kand[s] || 0) + 1;
    const best = Object.entries(kand).filter(([s]) => t + sek(s) <= deckel).sort((a, b) => b[1] / Math.max(sek(b[0]), 10) - a[1] / Math.max(sek(a[0]), 10))[0];
    if (!best) break; wahl.push(best[0]); t += sek(best[0]); offen = offen.filter((k) => !eigen(k).includes(best[0]));
  }
  const zaehl = {}; for (const k of rot) for (const s of eigen(k)) zaehl[s] = (zaehl[s] || 0) + 1;
  return { wahl, rot: rot.length, gefangen: rot.length - offen.length, zaehl, an: koepfe.length };
}
const schritt = (s, g) => ({ schritt: s, n: g.zaehl[s], m: g.rot, an: g.an, sek: sek(s), befehl: INFO[s] ? INFO[s].befehl : null, job: INFO[s] ? INFO[s].job : null, browser: INFO[s] ? !!INFO[s].browser : null });
function bau(koepfe) {
  const klassen = [];
  for (const [n, r] of KL) {
    const re = new RegExp(r); const in_ = koepfe.filter((k) => k.dateien.some((p) => re.test(p)));
    const g = gierig(in_, { ziel: 0.8 });
    klassen.push({ name: n, regex: r, koepfe: in_.length, mitEigenRot: g.rot, gefangen80: g.gefangen, schritte: LEER.has(n) ? [] : g.wahl.filter((s) => g.zaehl[s] >= 3).map((s) => schritt(s, g)), selten: LEER.has(n) ? [] : g.wahl.filter((s) => g.zaehl[s] < 3).map((s) => schritt(s, g)) });
  }
  // eine Klassen-Linse trägt die Tafel erst ab 3 eigenen Roten in der Klasse (Zeit-Probe: mit 1–2 fiel der Fang ab 28.11. von 32 auf 27 %)
  // der Grund: für JEDEN Code-Diff die global ergiebigsten Linsen bis 20 min (fängt, was die Klasse nicht kennt)
  const code = koepfe.filter((k) => k.dateien.some((p) => !NICHT_CODE.test(p)));
  const g = gierig(code, { deckel: 1200 });
  klassen.push({ name: "grund-code", regex: "^(?!cloud-post/|vision/|bericht/|koordination/|referenz/|docs/|CLAUDE\\.md$|\\.claude/)", koepfe: code.length, mitEigenRot: g.rot, gefangen80: g.gefangen, schritte: g.wahl.map((s) => schritt(s, g)) });
  return { stand: new Date().toISOString().slice(0, 16), deckelSek: 1200, klassen };
}
function fang(T, koepfe) {
  let rot = 0, gef = 0, gefAlle = 0, min = 0, minGef = 0; const sum = [];
  for (const k of koepfe) { const e = eigen(k); if (!e.length) continue; rot++; min += k.min;
    const p = plan(T, k.dateien, 1200); const l = p.lauf.map((s) => s.schritt); sum.push(p.sek);
    if (l.some((s) => e.includes(s))) { gef++; minGef += k.min; } if (e.every((s) => l.includes(s))) gefAlle++; }
  sum.sort((a, b) => a - b);
  return { rot, gef, gefAlle, anteil: rot ? +(gef / rot).toFixed(3) : 0, minRot: Math.round(min), minGef: Math.round(minGef), medianLokalSek: sum[sum.length >> 1] };
}
const train = ab ? K.filter((k) => k.t < ab) : K, test = ab ? K.filter((k) => k.t >= ab) : K;
const T = bau(train);
console.log((ab ? "PROBE ab " + ab : "IN-SAMPLE") + " " + JSON.stringify(fang(T, test)));
if (!ab) fs.writeFileSync(__dirname + "/vor-schub.json", JSON.stringify(T, null, 1));
