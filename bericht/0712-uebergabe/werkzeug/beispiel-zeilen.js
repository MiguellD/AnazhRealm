const fs = require("fs");
const N = process.argv[2];
const L = fs.readFileSync(N + "/plan-jetzt.md", "utf8").split("\n");
const ab = L.findIndex((z) => z.startsWith("## ALTLASTEN"));
const alt = (n) => {
    const z = L.find((x, k) => k > ab && x.startsWith("| " + n + " |")).replace(/\s*\|\s*$/, "");
    return z.slice(z.lastIndexOf("|") + 1).trim();
};
const neu = {
    4: "takt 25 beendet (02:39): A GELANDET fc33e9e9 — verdeckt wählt die Karte, im Spiel: am offenen Markt 59–72 Instanzen, 5 564–6 700 Dreiecke je Bild = 11,7 % der Arena-Dreiecke, aber nur 1,2 % des Bilds (471 590); die Bau-Sätze schneiden 26 %; der Tausch der Sicht leitet die Welt nicht mehr neu ab (Regel: nie den Text eines Zustands-Bauers ändern, der ein Netz hält) — die ANTWORT auf die Frage von 00:52: am Markt liegt der Faktor nicht im Verdeckten · B gebaut, NICHT gelandet (Zweig `takt25`, 7091b787): alle 32 Wahl-Arenen in EINER Aufnahme; der Vorversuch zeichnete SCHWARZ (Aufrufe 336 → 192), die Welt blieb 1–2 min schwarz · takt 27 (Radeon, Baum acker, seit 02:42): das stehende Bild wird abgespielt — den Grund des schwarzen Bilds am Vendor und im Studio, dann EIN Tausch an 4496 · takt 24: 38ff10d8 an der Linie (die Ansicht ist EINE Tafel an @group(0)), läuft weiter · takt 26: 5af9f5cd an der Linie (jeder volle Schatten-Zug nennt seinen Grund; volle Züge am Markt am Tag 6,0 je Sekunde, davon Sonne 5,3), läuft weiter",
    18: "GTX gelandet 8bb63caf: jede Existenz-Frage an einen Commit über EIN Glied `gitDa` (GIT_NO_LAZY_FETCH) — Stellen ohne Sperre 13 → 0, der Wächter am fremden Kopf ≥ 20 min / 72 822 Objekte → 0 · Radeon ist AUCH blob:none: 3 158 Packs, jeder git-Ruf 2,0–2,3 s; EIN `repack --geometric=2 -d --write-midx` läuft seit 02:44 mit Leerlauf-Priorität (`maintenance.auto` war schon false); 14 tmp_pack-Reste (3,67 GiB, 4.10.–24.11.) bleiben liegen, bis der Schöpfer sie freigibt · offen bei der GTX: `cat-file -e ref:pfad` holt ganze Blobs, `lande` nennt eine fremde index.lock „Konflikt“ (117240273b), der lande-Nerv · OMEN: Netz nimmt die Speicherlesung von fluss 49 aus dem gehaltenen Loop (jeder Akt trug 300–600 ms)",
};
let out = "";
for (const n of [4, 18]) {
    let a = alt(n);
    if (a.length > 1400) a = "… " + a.slice(-1400).replace(/^[^·]*· /, "");
    out += "halter(" + n + "," + JSON.stringify((a + " · " + neu[n]).replace(/\|/g, "/")) + ")\n";
}
fs.writeFileSync(N + "/plan-extra49.txt", out);
fs.writeFileSync(N + "/betreff49.txt", "plan: verdeckt wählt die Karte im Spiel (fc33e9e9; am Markt 1,2 % des Bilds), die Aufnahme zeichnete schwarz — takt 27 hält sie; GTX 8bb63caf (Existenz-Frage holt nie), Repack an der Radeon läuft");
console.log(out.length);
