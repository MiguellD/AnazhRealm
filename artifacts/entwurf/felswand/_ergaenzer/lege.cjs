// legt _ergaenzer/welt-block.js in die Seite: direkt nach der Zeile // KERN-ENDE (ein vorhandener Welt-Block fällt vorher).
// An die Marke // @@GETRAGEN@@ trägt es die Rümpfe aus dem Kern-Block (getragen.cjs: namen) und setzt dort je Gesetz EINE Zeile.
// node lege.cjs   — die Seite ausserhalb des Welt-Blocks bleibt byte-gleich (Muster: fluss/_ergaenzer/lege.cjs)
const fs = require("fs"), path = require("path");
const T = require("./getragen.cjs");
const seite = path.join(__dirname, "..", "index.html");
let s = fs.readFileSync(seite, "utf8");
const a = s.indexOf("// WELT-ANFANG"), e = s.indexOf("// WELT-ENDE");
if (a >= 0 && e > a) s = s.slice(0, a) + s.slice(s.indexOf("\n", e) + 1);
const nl = s.includes("\r\n") ? "\r\n" : "\n";
const kern = s.slice(s.indexOf("// KERN-ANFANG"), s.indexOf("// KERN-ENDE")).replace(/\r\n/g, "\n");
const rumpf = (n) => {
  const i = kern.indexOf("\nfunction " + n + "(");
  if (i < 0) throw new Error("Rumpf fehlt im Kern: " + n);
  const j = kern.indexOf("\n}", i + 1);
  return kern.slice(i + 1, j + 2);
};
const teile = T.namen.map((n) => {
  let r = rumpf(n);
  for (const z of T.setze.filter((z) => z.fn === n)) {
    const k = r.split(z.alt).length - 1;
    if (k !== 1) throw new Error(`Zeile ${k}× statt 1× in ${n}: ${z.alt.slice(0, 80)}`);
    r = r.replace(z.alt, () => z.neu);
  }
  const neu = (T.umbenennen || {})[n];
  if (neu) r = r.replace("function " + n + "(", "function " + neu + "(");
  return r;
});
const getragen = `  // getragen aus dem Kern-Block (lege.cjs · getragen.cjs): ${T.namen.join(" · ")} — gesetzt ist je Gesetz EINE Zeile:\n` +
  T.setze.map((z) => `  //   ${z.fn}: ${z.gesetz}`).join("\n") + "\n" + teile.join("\n");
let quelle = fs.readFileSync(path.join(__dirname, "welt-block.js"), "utf8").replace(/\r\n/g, "\n");
if (quelle.split("// @@GETRAGEN@@").length !== 2) throw new Error("Marke // @@GETRAGEN@@ fehlt im Welt-Block");
quelle = quelle.replace(/^.*\/\/ @@GETRAGEN@@.*$/m, () => getragen);
const k = s.indexOf("// KERN-ENDE"), j = s.indexOf("\n", k) + 1;
const block = quelle.replace(/\n/g, nl).replace(/\s*$/, "") + nl;
fs.writeFileSync(seite, s.slice(0, j) + block + s.slice(j));
console.log("Welt-Block gelegt: " + block.length + " Zeichen nach Zeile // KERN-ENDE · getragen " + T.namen.length + " Rümpfe, " + T.setze.length + " Zeilen gesetzt");
