#!/usr/bin/env node
// DIE VOR-SCHUB-TAFEL — vor dem Schub eines Vorprüf-Kopfs: welche Linsen wurden an Köpfen mit DEINEN Pfaden eigen-rot,
// und welche Befehle fahren sie lokal (Dauer aus der CI-Geschichte). Ohne Abhängigkeiten.
//   node vor-schub.cjs                  druckt die Liste für `git diff --name-only <basis>...HEAD` (basis: origin/main)
//   node vor-schub.cjs --fahre          fährt sie der Reihe nach, Exit 1 beim ersten Rot
//   node vor-schub.cjs --basis <ref> --deckel <sek> --tafel <datei|url> --dateien a,b,c
//   node vor-schub.cjs --selbsttest     zwei gepflanzte Diffs (stamm/siedlung-bewohner.js · nur cloud-post/)
// Die Tafel: vor-schub.json neben diesem Skript, sonst die rohe Adresse. Fehlt sie: Exit 2 mit Grund (kein stiller Rückfall).
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process"), https = require("https");
const ROH = "https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/vor-schub.json";
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const hat = (n) => process.argv.includes(n);

function holUrl(u, tiefe = 0) {
  return new Promise((ok, nein) => {
    https.get(u, { headers: { "User-Agent": "vor-schub" } }, (r) => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location && tiefe < 3) return holUrl(r.headers.location, tiefe + 1).then(ok, nein);
      if (r.statusCode !== 200) return nein(new Error("HTTP " + r.statusCode + " an " + u));
      let b = ""; r.setEncoding("utf8"); r.on("data", (d) => (b += d)); r.on("end", () => ok(b));
    }).on("error", nein);
  });
}
async function ladeTafel() {
  const q = arg("--tafel", null);
  if (q && !/^https?:/.test(q)) return { tafel: JSON.parse(fs.readFileSync(q, "utf8")), von: q };
  const neben = path.join(__dirname, "vor-schub.json");
  if (!q && fs.existsSync(neben)) return { tafel: JSON.parse(fs.readFileSync(neben, "utf8")), von: neben };
  const u = q || ROH;
  return { tafel: JSON.parse(await holUrl(u)), von: u };
}
function diffDateien() {
  const d = arg("--dateien", null);
  if (d) return d.split(",").filter(Boolean);
  const basis = arg("--basis", "origin/main");
  const out = cp.execFileSync("git", ["diff", "--name-only", basis + "...HEAD"], { encoding: "utf8", maxBuffer: 64 << 20 });
  return out.split("\n").map((s) => s.trim()).filter(Boolean);
}
// die Liste für einen Diff: Vereinigung der Klassen-Listen, geordnet nach Treffer je Sekunde, geschnitten am Deckel
function plan(tafel, dateien, deckel) {
  const klassen = tafel.klassen.map((k) => ({ ...k, re: new RegExp(k.regex) }));
  const getroffen = klassen.filter((k) => dateien.some((p) => k.re.test(p)));
  const ohne = dateien.filter((p) => !klassen.some((k) => k.re.test(p)));
  const m = new Map();
  for (const k of getroffen) for (const s of k.schritte) {
    const q = s.n / Math.max(s.m, 1) / Math.max(s.sek, 10);
    if (!m.has(s.schritt) || m.get(s.schritt).q < q) m.set(s.schritt, { ...s, q, klasse: k.name });
  }
  const alle = [...m.values()].sort((a, b) => b.q - a.q);
  const lauf = [], drueber = []; let t = 0;
  for (const s of alle) { if (!s.befehl) { drueber.push({ ...s, grund: "kein Befehl im heutigen check.yml" }); continue; } if (t + s.sek <= deckel) { lauf.push(s); t += s.sek; } else drueber.push({ ...s, grund: "über dem Deckel" }); }
  const selten = [...new Map(getroffen.flatMap((k) => k.selten || []).filter((s) => !m.has(s.schritt)).map((s) => [s.schritt, s])).values()];
  return { getroffen: getroffen.map((k) => k.name), ohne, lauf, drueber, selten, sek: t };
}
const mm = (s) => (s >= 60 ? Math.floor(s / 60) + " min " + String(Math.round(s % 60)).padStart(2, "0") + " s" : Math.round(s) + " s");
function drucke(p, dateien, von) {
  console.log("VOR-SCHUB · Tafel " + von);
  console.log("Diff: " + dateien.length + " Dateien · Klassen: " + (p.getroffen.join(", ") || "keine"));
  if (p.ohne.length) console.log("ohne Klasse (keine Geschichte, die Batterie urteilt): " + p.ohne.slice(0, 8).join(", ") + (p.ohne.length > 8 ? " …" : ""));
  if (!p.lauf.length) console.log("KEIN lokaler Lauf nötig: an diesen Pfaden war in der Geschichte kein eigenes Rot.");
  for (const s of p.lauf) console.log("  " + mm(s.sek).padStart(10) + "  " + s.befehl + "   # " + s.schritt.slice(0, 60) + " · eigen-rot " + s.n + " von " + s.m + " [" + s.klasse + "]" + (s.browser ? " · Chromium headless" : ""));
  console.log("Summe " + mm(p.sek) + " (CI-Zeit; der Laptop braucht mehr)");
  if (p.selten.length) console.log("  selten (1–2 eigene Rote in der Klasse, nicht im Lauf): " + p.selten.map((s) => s.befehl || s.schritt.slice(0, 40)).join(" · "));
  for (const s of p.drueber) console.log("  nicht im Lauf (" + s.grund + "): " + s.schritt.slice(0, 60) + (s.befehl ? " · " + s.befehl + " · " + mm(s.sek) : ""));
}
function fahre(p) {
  for (const s of p.lauf) {
    const t0 = Date.now();
    console.log("\n>>> " + s.befehl);
    // wie die volle Batterie urteilt: CPU-Klasse, am Tor sperrt nur Bruch (check.yml, Job voll: env); bash trägt Pipe und tee
    const env = { CI_KLASSE: "cpu", TOR_KLASSE: "bruch", ...process.env };
    const r = cp.spawnSync(s.befehl, { shell: process.platform === "win32" ? "bash.exe" : "/bin/bash", stdio: "inherit", env });
    const d = Math.round((Date.now() - t0) / 1000);
    if (r.status !== 0) { console.log("ROT nach " + d + " s: " + s.schritt + " — kein Schub, erst heilen."); return 1; }
    console.log("grün nach " + d + " s: " + s.schritt.slice(0, 60));
  }
  console.log("\nVOR-SCHUB GRÜN: " + p.lauf.length + " Befehle.");
  return 0;
}
function selbsttest(tafel) {
  const deckel = tafel.deckelSek || 1200; let rot = 0;
  const a = plan(tafel, ["stamm/siedlung-bewohner.js"], deckel);
  const okA = a.getroffen.includes("siedlung") && a.lauf.length > 0 && a.sek <= deckel && a.lauf.every((s) => s.befehl);
  console.log((okA ? "grün" : "ROT ") + " · Diff stamm/siedlung-bewohner.js → Klassen " + a.getroffen.join(",") + " · " + a.lauf.length + " Befehle · " + mm(a.sek));
  if (!okA) rot++;
  const b = plan(tafel, ["cloud-post/vor-schub.md", "cloud-post/x-station"], deckel);
  const okB = b.lauf.length === 0 && b.ohne.length === 0;
  console.log((okB ? "grün" : "ROT ") + " · Diff nur cloud-post/ → " + b.lauf.length + " Befehle (Soll 0)");
  if (!okB) rot++;
  const c = plan({ klassen: [] }, ["stamm/siedlung-bewohner.js"], deckel);
  const okC = c.ohne.length === 1 && c.lauf.length === 0;
  console.log((okC ? "grün" : "ROT ") + " · leere Tafel nennt die Datei ohne Klasse (kein stilles Grün)");
  if (!okC) rot++;
  console.log(rot ? "SELBSTTEST ROT (" + rot + ")" : "SELBSTTEST GRÜN (3 von 3)");
  return rot ? 1 : 0;
}
if (require.main !== module) { module.exports = { plan }; return; }
(async () => {
  let T;
  try { T = await ladeTafel(); } catch (e) { console.log("FEHLT: die Tafel vor-schub.json ist nicht lesbar (" + e.message + ") — Exit 2, kein Lauf ohne Tafel."); process.exit(2); }
  if (!T.tafel || !Array.isArray(T.tafel.klassen)) { console.log("FEHLT: die Tafel trägt keine Klassen — Exit 2."); process.exit(2); }
  if (hat("--selbsttest")) process.exit(selbsttest(T.tafel));
  const dateien = diffDateien();
  const p = plan(T.tafel, dateien, +arg("--deckel", T.tafel.deckelSek || 1200));
  drucke(p, dateien, T.von);
  if (hat("--fahre")) process.exit(fahre(p));
})().catch((e) => { console.log("FEHLER " + e.message); process.exit(2); });
