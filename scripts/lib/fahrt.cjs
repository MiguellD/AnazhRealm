"use strict";
// DIE FAHRT (fahrt1 8.12.; Wort des Schöpfers: „teleportieren über raum und zeit, ferne objekte wie bäume, fahrzeuge und personen, und
// deren bewegungen (und fliessende übergänge beim bewegen, zoomen etc.) fotoserien … sowie prozedurale änderung und verschieben der regler
// zeigen wie gesetze in den übergängen fehlende metaregeln“): EINE Serie über EINE Achse — Achse → Schritte → je Schritt ein Bild und
// die gelesenen Zahlen → je Übergang das Maß der Änderung (ΔBild, ΔZahl) → der SPRUNG beim Namen: ein Übergang, der viel mehr ändert
// als seine Nachbarn, ist die fehlende Meta-Regel des Übergangs. Rein (node, Millisekunden); gelesen vom Studio-Griff (`reihe --fahrt`,
// die Kacheln des Bogens) und vom Welt-Griff (`fahrt`, `reise`). Profis: Houdini Wedge (ein Parameter über n Werte, die Bilder als
// Raster), Unity LOD Group Cross-Fade (Übergang über eine Breite statt Sprung, „popping“ als Fehler), Muybridge 1878 (die Bewegung als
// Serie, 12 Kameras). Der Sprung: Iglewicz & Hoaglin 1993 (NIST e-Handbook 1.3.5.17) — M_i = 0,6745 (x_i − Median) / MAD, |M_i| > 3,5
// ist ein Ausreißer; ein Median, der vom Ausreißer nicht wandert, trägt auch fünf Übergänge.
const zlib = require("zlib");

const FAHRT = Object.freeze({
    grenze: 3.5, // Iglewicz & Hoaglin 1993: |M_i| > 3,5
    k: 0.6745, // das 0,75-Quantil der Normalverteilung: M vergleichbar einem z
    fach: 2, // ein Sprung ändert mindestens das Doppelte dessen, was der Gang seiner Nachbarn an dieser Stelle ändert
    bodenBild: 2, // ΔBild unter 2 Luma (von 255, Mittel über 64 × 36) ist Rauschen der Leinwand, nie ein Sprung
    nMin: 3, // weniger als drei Übergänge tragen kein Urteil
    nMax: 12, // mehr Kacheln als zwölf zeigt kein Bogen lesbar (Muybridge: 12 Kameras)
    weltMax: 8, // in der geteilten Welt höchstens acht Schritte je Fahrt (der Koordinator 8.12.: „höchstens 8 Schritte, zusammen ≤ 30 s Tür“)
    schrittS: 10, // die Frist je Schritt (Nielsen 1993: 10 s Grenze der Aufmerksamkeit) — die Frist der Fahrt ist n · (schrittS + Schuss) (`fahrtFrist`)
    reserveS: 12, // so lange vor dem Ende des Akts endet die Fahrt (Antwort, Streifen, Rückgabe der Uhr) — BILD_FRIST_BAND.reserveMs
    schussBilder: 80, // so viele Bilder rechnet die Bühne von der Pose zum Schuss (Abnahme buehne.ankunft.bilder.abPose 80, Fluss 18.12.) — × gemessene Bildzeit
    klar: "sunny", // das Wort klarer Sicht (WOLKEN_SCHICHT.deckung klar 0,12 gegen Regen 0,9): nur darunter urteilt der Anteil der Welt den Boden
    blindSchwarz: 0.6, // ein Bild, dessen Anteil unter pix_th schwarz darüber liegt, zeigt nichts (schrittWarten: dasselbe Maß) — die Fahrt urteilt dort nicht
    feinBild: 0.8, // die Feinheit der Ferne ÷ die der Nähe im selben Bild (bildFeinheit): darunter ist es KANTE (Koordinator 18.12.: „eine Wiese ist Welt“)
    feinKacheln: 3, // so viele ganze Kacheln je Seite (innen · außen) braucht das Urteil — liegt alles im Fußabdruck, urteilt es nicht
    weltDaumen: [160, 90], // das Maß der Feinheit: die Luma auf 160 × 90 (ein Daumen-Pixel ≈ 0,4° bei 75° Sicht)
    weltRaster: [16, 9], // die Kacheln des Bilds: 16 × 9 zu je 10 × 10 Daumen-Pixeln
    daumen: [64, 36], // das Maß des Bilds: dasselbe wie „das Bild zeigt nichts“ (STUDIO_RUHE)
    kachelH: 180, // die Höhe einer Kachel im Streifen
});

// DIE ACHSE (rein): „<name>=<von>><bis>:<n>“ — `abstand` (die Kamera auf der Linie Ort → Ziel, n Schritte gleich im Logarithmus),
// `takt` (die Takt-Uhr des Studios in Sekunden: die Bewegung), `regler:<id>` (ein Regler der Hülle über seinen echten Weg), jeder andere
// Name verlangt `--stelle "<code mit x>"`. → { name, art, ziel, von, bis, n, log }
// (A241, Sockel S10) `zeit=<von>><bis>:<n>` mit Einheit (s · h · d · a · ka; fehlt sie am von, gilt die des bis) — die Welt-Uhr je
// Schritt über die Fahrt der Zeit (A174), am Ende steht sie im Jetzt; `hoehe=<von>><bis>:<n>` — das Auge senkrecht über `--auf`, gleich im
// Logarithmus wie der Abstand (vom Knien bis zur Karte). Beide geben den EINEN Streifen wie `abstand`
function achse(text) {
    // zwischen von und bis auch „..“, „→“ oder ein Leerzeichen (schnee3 8.12.: `jahr=0 1:8` — ein „>“ ohne Anführung leitet die Shell um)
    const m = /^\s*([\w:.-]+)\s*=\s*(-?\d+(?:\.\d+)?)(ka|[shda])?\s*(?:>|\.\.|→|\s)\s*(-?\d+(?:\.\d+)?)(ka|[shda])?\s*(?::\s*(\d+))?\s*$/.exec(String(text || "").replace(/,(?=\d)/g, ".")); // prettier-ignore
    if (!m) throw new Error(`fahrt: „${text}“ — erwartet <achse>=<von>><bis>:<n>, statt „>“ auch „..“ oder ein Leerzeichen — ein „>“ ohne Anführung leitet die Shell um (abstand=300>2:6 · takt=0>1:6 · zeit=0h>24h:6 · hoehe=2>9000:6 · regler:alter=0>1:6 · <name>=a>b:n mit --stelle)`); // prettier-ignore
    const [name, von, bis, n] = [m[1], Number(m[2]), Number(m[4]), m[6] == null ? 6 : Number(m[6])];
    if (!(n >= 2 && n <= FAHRT.nMax)) throw new Error(`fahrt ${name}: ${n} Schritte — 2 bis ${FAHRT.nMax}`);
    if (von === bis) throw new Error(`fahrt ${name}: von = bis (${von}) — eine Achse ohne Weg`);
    const art = name === "abstand" || name === "hoehe" ? name : name === "takt" ? "takt" : name === "zeit" ? "zeit" : /^regler:[\w-]+$/.test(name) ? "regler" : "stelle"; // prettier-ignore
    const einheit = m[5] || m[3] || null;
    if (art === "zeit" && !(m[5] && (!m[3] || m[3] === m[5]))) throw new Error(`fahrt zeit: ${m[2]}${m[3] || ""} → ${m[4]}${m[5] || ""} — EINE Einheit am bis (s · h · d · a · ka), am von dieselbe oder keine (zeit=0h>24h:6)`); // prettier-ignore
    if (art !== "zeit" && einheit) throw new Error(`fahrt ${name}: eine Einheit (${einheit}) trägt nur die Achse zeit`);
    if ((art === "abstand" || art === "hoehe") && !(von > 0 && bis > 0)) throw new Error(`fahrt ${art}: ${von} → ${bis} m — beide größer 0`);
    return { name, art, ziel: art === "regler" ? name.slice(7) : null, von, bis, n, log: art === "abstand" || art === "hoehe", ...(art === "zeit" ? { einheit } : {}) }; // prettier-ignore
}

// DIE TAGE DER WELT JE EINHEIT (rein, A241): s und h am Tag des Planeten (`tagStunden`), d der Tag, a das Jahr der Welt in ihrer
// Raffung (`jahrK` Kalender-Zeit ÷ `normS` je Tag — dasselbe Jahr, das `_kalender` jedem Leser gibt), ka tausend davon
function zeitTage(wert, einheit, K) {
    const jahr = K.jahrK / K.normS;
    const je = { s: 1 / (K.tagStunden * 3600), h: 1 / K.tagStunden, d: 1, a: jahr, ka: 1000 * jahr }[einheit];
    if (!(je > 0 && Number.isFinite(wert))) throw new Error(`zeitTage: ${wert} ${einheit} — Einheit s · h · d · a · ka am Kalender ${JSON.stringify(K)}`); // prettier-ignore
    return wert * je;
}
// DIE STUNDE DES SCHRITTS (rein, A241): die Bühne des Bilds zeigt ohne Wort Mittag (ausgabe-aufnahme `buehne`, `uhr` 0,5) — die Fahrt
// der Zeit gibt ihr die Stunde des Starts plus den Bruchteil der gefahrenen Tage (0..1, derselbe Tag, den `_fahrtUhr` der Welt gibt)
const zeitUhr = (stunde, dTage) => (((stunde / 24 + dTage) % 1) + 1) % 1;
// DIE STUNDE ÜBER JAHRE (rein, S11): wer Tage, Jahre, Jahrtausende fährt, vergleicht die Zeit eines Orts, nicht seine Stunde — das Licht
// bleibt die Stunde des Starts (der EINSTELLUNG); nur s und h fahren die Stunde mit. Bis hier trug ein Schritt 60 a = 40,0 Tage plus
// den Bruchteil des Tags: beide Bilder des Flusses standen in der Nacht (Koordinator 17.12. 20:31, `fahrt zeit=0a..300a:6`)
const zeitStunde = (stunde, einheit, dTage) => (einheit === "s" || einheit === "h" ? zeitUhr(stunde, dTage) : zeitUhr(stunde, 0));

// DIE FAHRT DER ZEIT ALS STATIONEN (rein, A241): je Schritt zwei Stationen am selben Tag (`halteS` Film-Sekunden: das Bild steht in
// einer Zeit, Fritsch-Carlson hält eine Strecke gleicher Werte flach), dazwischen `gehS` der Übergang — Auge, Blick und Öffnung
// bleiben. `s0[i]` ist der Anfang der Halte-Strecke des Schritts i (die Tür stellt die Film-Uhr dorthin, `_fahrtUhr` liest den Tag)
const ZEIT_FAHRT = Object.freeze({ halteS: 600, gehS: 1, inS: 0.5, warteMs: 4000, epsTag: 1e-6 });
function zeitStationen(auge, blick, fov, tage) {
    const Z = ZEIT_FAHRT;
    const stationen = [];
    const s0 = [];
    for (const [i, weltTag] of tage.entries()) {
        const s = i * (Z.halteS + Z.gehS);
        s0.push(s);
        for (const ds of [0, Z.halteS]) stationen.push({ s: s + ds, auge: auge.slice(), blick: blick.slice(), fov, weltTag });
    }
    return { fahrt: { stationen, dauer: stationen[stationen.length - 1].s }, s0 };
}

// WAS EIN BILD IN DER HÖHE BRAUCHT (rein, A241): eine Stufe der Ankunft hält das Bild nur, solange ihr Maß im Bild mindestens die
// Schwelle der Profis trägt — Cesium (CesiumJS 1.57, `Cesium3DTileset.maximumScreenSpaceError` 16 px für Dinge; der Boden
// verfeinert bis 2 px, `Globe.maximumScreenSpaceError`). Ein Pixel misst in der Höhe h bei senkrechtem Blick 2·h·tan(fov/2)/hPx.
// Die Maße: Boden 1 m (die Kachel der Nähe), Bauten 8 m (ein Haus), Auge 4 m (ein Baum als Karte), Leute 1,8 m; die Werke (ein
// Entwurf — der Vulkan, der Fluss) halten immer. Bis hier wartete das Bild aus 9 000 m auf die Ruhe der Nähe, die dort nie kommt
const HOEHE_BRAUCHT = Object.freeze({ boden: [1, 2], bauten: [8, 16], auge: [4, 16], leute: [1.8, 16] });
function hoeheBraucht(h, fovGrad, hPx) {
    const px = (2 * h * Math.tan((fovGrad * Math.PI) / 360)) / hPx;
    if (!(px > 0)) throw new Error(`hoeheBraucht: Höhe ${h} m · Öffnung ${fovGrad}° · ${hPx} px — kein Maß im Bild`);
    return ["werke", ...Object.entries(HOEHE_BRAUCHT).filter(([, [m, tau]]) => m / px >= tau).map(([k]) => k)];
}
// (platz51, Koordinator 18.12. 11:50: „ganz·augenblick schoss mit 5926 offenen Kacheln“) DAS BILD EINER ZEIT braucht den Boden in
// JEDER Höhe: der Boden verfeinert seine Kacheln mit dem Abstand (Cesium `Globe.maximumScreenSpaceError` 2 px gilt auf jeder Stufe der
// Kachel, nie nur in der Nähe) — die feste Kachel von 1 m oben ist nur das Maß der Nähe; Dinge (Bauten, Auge, Leute) folgen hoeheBraucht
function zeitBraucht(abstand, fovGrad, hPx) {
    const b = hoeheBraucht(abstand, fovGrad, hPx);
    return b.includes("boden") ? b : [b[0], "boden", ...b.slice(1)];
}
// (rein) der Ort des Auges je Raum im ABSTIEG (Koordinator 18.12. 11:50: „das Grobe zuerst, das Auge SINKT“): fern → nah, dieselbe EINE
// Ankunft trägt alle drei — der Kniende zuletzt, an seinem Auge steht der Spieler
const ABSTIEG = Object.freeze(["satellit", "ganz", "kniend"]);
function abstieg(raeume) {
    return ABSTIEG.filter((r) => (raeume || []).includes(r)).concat((raeume || []).filter((r) => !ABSTIEG.includes(r)));
}
// das Auge senkrecht über dem Ziel (rein): ein Tausendstel der Höhe nach Süden, sonst ist „oben“ des Blicks nicht bestimmt
function augeUeber(auf, h) {
    return [auf[0], +(auf[1] + h).toFixed(3), +(auf[2] + Math.max(0.01, h * 1e-3)).toFixed(3)];
}
// DIE FRIST DER FAHRT (rein, Koordinator 18.12.): n Schritte · 10 s je Schritt — bis hier schnitt ein fester Deckel von 30 s die
// Höhe nach 3 von 6 Schritten und der halbe Streifen ging mit exit 0 durch (`nicht gefahren` stand nur in der Zeile der Tür); `bildMs` ist
// die gemessene Bildzeit der Welt (st.perfSense.frameMs): je Schritt kommen schussBilder Bilder dazu — bei 160 ms schnitten feste 30 s
// zwei von drei Schritten (Koordinator 18.12.), jetzt 3 · (10 + 80 · 0,16) = 68,4 s
// DIE FRIST WÄCHST NIE ÜBER DIE DES AKTS (platz51, Koordinator 18.12. 08:46: 3 · (10 + 80 · 1,2) = 318 s gegen die 180 s, nach denen
// die Tür einen Umzug frisch lädt — die Meister-Welt lud neu, kein Bild): `restS` ist der Rest des Akts, die Fahrt endet `reserveS`
// davor ROT mit Täter und die Welt bleibt; `gewuenschtS` (der Rufer nennt `--deckel`) ersetzt nur die Rechnung. Gray & Cheriton 1989:
// eine Frist pflanzt sich in jeden inneren Ruf fort, sie wächst nie (die Reserve: BILD_FRIST_BAND.reserveMs 12 s, tuer-wege.cjs)
// (platz51, Koordinator 18.12. 11:22) KENNT DIE TÜR DEN REST DES AKTS, SCHNEIDET NUR ER: die Schätzung n · (10 s + Schuss) ist kein Deckel —
// am Fluss schnitt sie (3 · (10 + 80 · 0,09) = 51,7 s) nach dem ersten Schritt (39,4 s mit dem Boden der Ankunft) 2 a · 50 a, und jeder
// Rest-Ruf reiste neu (Schau hin und heim, 28 s Boden): kniend 3 Rufe, Bogen 476 s. Ein Schnitt kostet eine ganze Ankunft, das Fertigfahren
// im Akt nicht (Gray & Cheriton 1989: die Frist ist die des Rufers, sie pflanzt sich fort — keine zweite, engere erfunden)
const fahrtFrist = (n, bildMs, restS, gewuenschtS) => {
    const voll = Number(gewuenschtS) > 0 ? +gewuenschtS : +(Math.max(1, n | 0) * (FAHRT.schrittS + (FAHRT.schussBilder * Math.max(0, Number(bildMs) || 0)) / 1000)).toFixed(1); // prettier-ignore
    if (restS == null || !Number.isFinite(+restS)) return voll;
    return +Math.max(0, Math.min(Number(gewuenschtS) > 0 ? +gewuenschtS : Infinity, +restS - FAHRT.reserveS)).toFixed(1);
};
// DER SCHRITT PASST (rein): er beginnt nur, wenn er im Mittel der Schritte davor (der erste: schrittS) vor dem Deckel endet — bis hier
// prüfte die Fahrt erst den zweiten Schritt, der erste lief ohne Frage
const schrittPasst = (s, i, deckelS) => s + (i > 0 ? s / i : FAHRT.schrittS) <= deckelS;
// DIE FRIST DES SCHRITTS (rein; platz51, Koordinator 18.12. 09:13: der erste Schritt der Fahrt aß 154,1 s des Akts, 131,3 davon ohne Namen —
// die Ankunft im Blick wartete auf einen Boden, der Kachel um Kachel fiel (nie „steht“), bis an ihre Kappe = den Rest des AKTS − 12 s;
// 2 von 3 Schritten nicht gefahren): jeder Schritt bekommt seinen Teil des Rests der Fahrt als Frist (Zeitpunkt, ms seit Epoche), das
// Bild leitet Boden, Ankunft und Schuss daraus ab (bildFrist). gRPC Deadlines (grpc.io 2024): die Frist geht als Rest − verstrichene Zeit
// in jeden inneren Ruf (2 s Budget, 0,5 s verbraucht → 1,5 s); Gray & Cheriton 1989: eine Frist wächst nie → Zeitpunkt (ms)
const schrittBis = (t0Ms, deckelS, i, n, jetztMs) => Math.round(jetztMs + Math.max(0, t0Ms + deckelS * 1000 - jetztMs) / Math.max(1, (n | 0) - (i | 0))); // prettier-ignore
// DER NERV DER FRIST (rein, O(1) auf den Sekunden, die der Schritt ohnehin trägt): ein Schritt, der über seine Frist + Reserve lief, reißt —
// die Frist erreichte das Bild nicht (ein Ruf ohne `bisUm`, eine Tür, die sie nicht liest) → Text mit Ort, Wert und Schwelle, sonst null
const schrittFristRiss = (sS, bisUm, tsMs) => (Number.isFinite(bisUm) && Number.isFinite(sS) && sS > (bisUm - tsMs) / 1000 + FAHRT.reserveS ? `die Frist des Schritts riss: ${(+sS).toFixed(1)} s gegen ${((bisUm - tsMs) / 1000).toFixed(1)} s + Reserve ${FAHRT.reserveS} s — das Bild las \`bisUm\` nicht (werkbank-starte bildFrist, tuer-wege fahrt; Täter platz51)` : null); // prettier-ignore
// der Täter eines Deckels, den der Akt schnitt — die Zeile beim Rufer nennt ihn statt einer stummen Zahl
const deckelGrund = (voll, deckelS, restS) => (restS != null && Number.isFinite(+restS) && deckelS < voll ? `die Frist des Akts: Rest ${(+restS).toFixed(1)} s − Reserve ${FAHRT.reserveS} s < ${voll} s der Fahrt (werkbank-starte ZUG_HART_MS, Umzug)` : null); // prettier-ignore
// DER SCHRITT DER HÖHE (rein): das Auge x über dem Ziel, das Braucht aus der Höhe über dem GRUND unter dem Ziel — bis hier rechnete
// es mit dem Wert der Achse: „2 m“ stand 27,3 m über dem Grund (Ziel y 60, Grund 34,7), das Braucht forderte Leute (Cesium 16 px gilt
// bis ≈ 26 m) und Schritt 1 und 2 warteten je ≈ 5 s auf 1 131 Leute, die am fernen Ziel nie kommen
function hoeheSchritt(auf, x, grund, fovGrad, hPx) {
    if (!Number.isFinite(grund)) throw new Error(`hoeheSchritt: kein Grund unter dem Ziel ${auf.join(" ")} — ohne ihn kein Braucht`);
    const ort = augeUeber(auf, x);
    const ueberGrund = +Math.max(1, ort[1] - grund).toFixed(2);
    return { ort, ueberGrund, braucht: hoeheBraucht(ueberGrund, fovGrad, hPx) };
}
// DER ANTEIL DER WELT IM BILD (rein): der Rahmen senkrecht von oben deckt am Grund ±h·tan(fov/2) (hoch) und das Seitenmaß mal so
// breit; die Welt sind Boxen (der Ring der Kacheln, x0 x1 z0 z1 in m) und Scheiben (der ferne Ring, x z r). Der Anteil ist die Fläche
// des Rahmens in ihrer Vereinigung, gezählt auf 64 × 36 Punkten (das Gitter des Daumens) — bis hier hieß der Streifen „fließend“,
// während bei 9 000 m eine Scheibe von 8 km im Blau stand (FERN_RING aussen 8 000 m, gelaende-fern.js)
function weltAnteil(auf, ueberGrund, fovGrad, aspekt, welt) {
    const hz = ueberGrund * Math.tan((fovGrad * Math.PI) / 360), hx = hz * aspekt; // prettier-ignore
    const [W, H] = FAHRT.daumen, boxen = welt.boxen || [], scheiben = welt.scheiben || []; // prettier-ignore
    let n = 0;
    for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
            const x = auf[0] - hx + ((i + 0.5) * 2 * hx) / W, z = auf[2] - hz + ((j + 0.5) * 2 * hz) / H; // prettier-ignore
            if (boxen.some((b) => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1) || scheiben.some((s) => Math.hypot(x - s.x, z - s.z) <= s.r)) n++; // prettier-ignore
        }
    return +(n / (W * H)).toFixed(3);
}

// DIE NEUN FELDER (rein, S11 · kritiker.md): RAUM kniend · ganz · satellit × ZEIT Augenblick · Jahre · Jahrhunderte. KNIEND ist die
// EINSTELLUNG selbst; GANZ trägt das Werk mit seinem Umfeld (1,5 L im Bild, schräg von oben in `ganzGrad`); SATELLIT blickt senkrecht
// so hoch, dass 3 L im Bild stehen (die Definition des Kritikers). L ist die größte Länge des Werks: für einen Lauf die Wellenlänge
// seiner Schlingen, λ ≈ 11 w (Leopold & Wolman 1960, Band 10–14 w); ohne Maß im Buch das Zehnfache des Rahmens der EINSTELLUNG am
// Ziel. Die Zeiten: die Zahl der Seite (`<n>a` im Namen ihres Feldes), sonst 2 a (bordvoll kehrt alle 1,5–2 a wieder, Leopold 1964)
// und 300 a. Bis hier stieg die Fahrt der Höhe bis 9 000 m und stand ab 1,6 km im Nebel — die Felder brauchen am Fluss ≈ 700 m
const FELDER = Object.freeze({ raum: ["kniend", "ganz", "satellit"], zeit: ["augenblick", "jahre", "jahrhunderte"], ganzL: 1.5, satellitL: 3, ganzGrad: 35, lambdaW: 11, rahmenL: 10, jahreA: 2, jahrhunderteA: 300 }); // prettier-ignore
const halbTan = (fovGrad) => Math.tan((fovGrad * Math.PI) / 360);
// die größte Länge des Werks (m): Lauf mit Breite → λ = 11 w, sonst 10 Rahmen der EINSTELLUNG am Ziel
function feldLaenge(breite, von, auf, fovGrad) {
    if (breite > 0) return FELDER.lambdaW * breite;
    const d = Math.hypot(von[0] - auf[0], von[1] - auf[1], von[2] - auf[2]);
    return FELDER.rahmenL * 2 * d * halbTan(fovGrad);
}
// die drei Posen des Raums: kniend die EINSTELLUNG, ganz im Azimut der EINSTELLUNG schräg von oben, satellit senkrecht → { raum: { von, auf, d } }
function feldPosen(von, auf, L, fovGrad) {
    const t = halbTan(fovGrad);
    if (!(L > 0 && t > 0)) throw new Error(`feldPosen: Länge ${L} m · Öffnung ${fovGrad}° — kein Feld`);
    const dG = (FELDER.ganzL * L) / (2 * t), hS = (FELDER.satellitL * L) / (2 * t); // prettier-ignore
    const hx = von[0] - auf[0], hz = von[2] - auf[2], l = Math.hypot(hx, hz) || 1, e = (FELDER.ganzGrad * Math.PI) / 180; // prettier-ignore
    const r3 = (v) => v.map((x) => +x.toFixed(3));
    return {
        kniend: { von: r3(von), auf: r3(auf), d: +Math.hypot(von[0] - auf[0], von[1] - auf[1], von[2] - auf[2]).toFixed(2) },
        ganz: { von: r3([auf[0] + (hx / l) * dG * Math.cos(e), auf[1] + dG * Math.sin(e), auf[2] + (hz / l) * dG * Math.cos(e)]), auf: r3(auf), d: +dG.toFixed(1) }, // prettier-ignore
        satellit: { von: augeUeber(auf, +hS.toFixed(1)), auf: r3(auf), d: +hS.toFixed(1) },
    };
}
// DER FREIE STAND DES KNIENDEN (rein, platz51 A239; Fall 03:52: „Blickziel verdeckt von Natur baum_eiche in 50.25 m“ — das Auge der
// EINSTELLUNG stand hinter einer Eiche des Wald-Buchs): verdeckt die Welt das Blickziel, tritt der Fotograf zur Seite — das Auge dreht um
// das Lot durch das Ziel, Abstand und Blick aufs Ziel bleiben; im Band der Sonne ±14° (Koenderink et al. 2004, Ring 1 der EINSTELLUNG,
// entwurf-saug STAND_RINGE), je 7° von innen nach außen → [{ grad, von: [x, y, z] }] (y des Auges setzt die Welt über ihrer Fläche)
const KNIEND_BOGEN = Object.freeze([7, -7, 14, -14]);
function kniendBogen(von, auf, grade = KNIEND_BOGEN) {
    const hx = von[0] - auf[0], hz = von[2] - auf[2], r3 = (x) => +x.toFixed(3); // prettier-ignore
    return grade.map((g) => {
        const p = (g * Math.PI) / 180, c = Math.cos(p), s = Math.sin(p); // prettier-ignore
        return { grad: g, von: [r3(auf[0] + hx * c + hz * s), von[1], r3(auf[2] + hz * c - hx * s)] };
    });
}
// DIE GÜSSE DES KNIENDEN (rein, platz51 A239): die Stände der Fläche am Auge des Felds (studio-bruecke R.verlauf, je Legen) → EINE
// Zeile mit denselben vier Größen wie der Spiegel (worlds/huelle/skelett.js stand.gusse: D · Nähe · Budget · Blätter), dazu die
// Blättchen gelegt (Σ blaetter·n) und im Blick (Σ blaetter·sicht, ≥ 1 px im Kegel) und das nächste Werk (Abstand · Fuß unter dem Auge · Höhe)
function guesseZeile(GW) {
    if (!GW || GW.fehler) return `die Welt nannte keine Güsse (${(GW && GW.fehler) || "keine Antwort"})`;
    const aus = GW.aus || [];
    if (!aus.length) return "kein Legen der Fläche am Auge des Felds (0,25 m im Raum) — der Belag legte dort nie";
    const s = aus[aus.length - 1], G = s.gusse || []; // prettier-ignore
    if (!G.length) return `${s.g}: ${s.werke || 0} Werke, kein Guss gelegt`;
    const bl = (x, n) => (x.blaetter == null ? NaN : x.blaetter * n);
    const gelegt = G.reduce((a, x) => a + bl(x, x.n), 0), imBlick = G.reduce((a, x) => a + bl(x, x.sicht), 0); // prettier-ignore
    const je = G.slice().sort((x, y) => x.k - y.k).slice(0, 4).map((x) => `k${x.k} D ${x.D == null ? "—" : +(+x.D).toFixed(2)} · Nähe ${x.naehe} · Budget ${x.budget == null ? "keins" : JSON.stringify(x.budget).slice(0, 40)} · Blätter ${x.blaetter == null ? "—" : x.blaetter} × ${x.n} (${x.sicht} im Blick)`); // prettier-ignore
    const nah = s.nah && Number.isFinite(s.nah[0]) ? ` · nächstes Werk ${s.nah[0]} m, Fuß ${s.nah[1]} m unter dem Auge, Höhe ${s.nah[2]} m` : ""; // prettier-ignore
    return `${s.g} (${aus.length} Legen am Auge): Blättchen gelegt ${Number.isFinite(gelegt) ? gelegt : "— (der Guss nennt keine Blätter)"} · im Blick ${Number.isFinite(imBlick) ? imBlick : "—"} · ${G.length} Güsse: ${je.join(" | ")}${nah}`; // prettier-ignore
}
// DER BODEN DES KNIENDEN (rein, platz51 A239, Koordinator 18.12. 21:40 „ZWEI Böden“): die Pose liest den Boden aus DERSELBEN Funktion
// wie das Bild (`__augeBoden`, ausgabe-aufnahme A112) — bis hier las sie das Gelände (`__gelaendeCore.hoehe`, moos-b 42,18 m), das Bild
// die Fläche der Voxel (42,41 m): das Auge 3,4 cm über dem einen stand 0,2 m unter dem anderen und sah von innen in Voxel-Stufen.
// Band: über dem Boden heißt augeUeberBoden > 0 und nicht im Fels (die Nah-Ebene der Profis liegt 10 cm vor dem Auge, Unreal Engine 4
// `NearClipPlane` 10 uu — ein Auge unter der Fläche zeigt ihre Rückseite). Befund des Auges × gefahrene Felder → { ueber, n, zeile }
function kniendBoden(B, felder) {
    const n = Math.max(0, felder | 0);
    if (!B || B.fehler || !Number.isFinite(+B.boden)) return { ueber: 0, n, zeile: `das Bild nennt am Auge keinen Boden (${(B && B.fehler) || "keine Antwort"}) · 0 von ${n} Feldern über ihm` }; // prettier-ignore
    const ok = +B.augeUeberBoden > 0 && B.imFels !== true;
    return { ueber: ok ? n : 0, n, zeile: `Auge ${B.augeUeberBoden} m über dem Boden des Bilds (${B.boden} m, ${B.bodenQuelle})${B.imFels ? ", im Fels" : ""} · ${ok ? n : 0} von ${n} Feldern über ihm` }; // prettier-ignore
}
// das Feld der Seite (rein): aus den Namen in kritik/ das Bild `<raum>-<zeit>[-…].jpg` — mit Jahres-Zahl die Zeit der Welt dazu
// (die kleinste `<n>a`), sonst der kürzeste Name (kniend-augenblick.jpg vor kniend-augenblick-nah.jpg) → { datei, a } oder null
function seiteFeld(dateien, raum, zeit) {
    const re = new RegExp(`^${raum}-${zeit}(?:-([^.]*))?\\.jpe?g$`, "i");
    const da = dateien.filter((d) => re.test(d)).map((d) => ({ datei: d, a: +((/(?:^|-)(\d+(?:\.\d+)?)a$/.exec(re.exec(d)[1] || "") || [])[1] ?? NaN) })); // prettier-ignore
    if (!da.length) return null;
    const mitA = da.filter((x) => Number.isFinite(x.a)).sort((x, y) => x.a - y.a);
    if (mitA.length) return mitA[0];
    const w = da.sort((x, y) => x.datei.length - y.datei.length || (x.datei < y.datei ? -1 : 1))[0];
    return { datei: w.datei, a: zeit === "augenblick" ? 0 : zeit === "jahre" ? FELDER.jahreA : FELDER.jahrhunderteA };
}
// die Zeiten einer Seite (rein): je Zeit die Jahre der Welt — die Zahl ihres Feldes, über alle Räume die kleinste
function feldZeiten(dateien) {
    return FELDER.zeit.map((z) => {
        const a = FELDER.raum.map((r) => seiteFeld(dateien, r, z)).filter((x) => x).map((x) => x.a);
        return a.length ? Math.min(...a) : z === "augenblick" ? 0 : z === "jahre" ? FELDER.jahreA : FELDER.jahrhunderteA;
    });
}
// DER NERV DER FELDER (rein, S11): ein Feld zählt im Paar nur mit einem Bild der Seite, einem Bild der Welt AUS DIESEM LAUF (Zeit ab
// dem Start) und ohne ROT der Tür — sonst steht es rot beim Namen. → { n, von, rot: [Zeile], felder }
function felderUrteil(felder, t0) {
    const rot = [];
    for (const f of felder) {
        const wo = `${f.raum}·${f.zeit}`;
        if (!f.seite) rot.push(`${wo}: die Seite trägt kein Feld`);
        else if (f.seiteFehlt) rot.push(`${wo}: das Bild der Seite steht nicht im Bogen (${f.seiteFehlt})`);
        else if (!f.welt) rot.push(`${wo}: kein Bild der Welt${f.fehler ? ` (${f.fehler})` : ""}`);
        // (platz51 18.12.) ein Feld aus der Platte trägt im Schlüssel jede Eingabe (feldSchluessel mit dem Stand der Tür) — es ist das Feld;
        // passt der Schlüssel nicht, fährt der Bogen, nie steht ein altes Bild rot im Paar
        else if (!f.ausPlatte && !(f.um >= t0)) rot.push(`${wo}: das Bild der Welt ist älter als der Lauf (${f.um} < ${t0})`);
        else if (f.rot) rot.push(`${wo}: die Tür urteilt ROT [${f.rot}]`);
        else if (f.hell) rot.push(`${wo}: ${f.hell}`);
        else continue;
        f.imPaar = false;
    }
    for (const f of felder) if (f.imPaar !== false) f.imPaar = true;
    return { n: felder.filter((f) => f.imPaar).length, von: FELDER.raum.length * FELDER.zeit.length, rot, felder };
}
// DER EINE RAHMEN DES PAARS (rein; Koordinator 18.12. 10:42: „die Bilder der SEITE stehen in 7 von 9 Feldern hochkant mit schwarzen
// Balken … Seite und Welt müssen im selben Rahmen stehen, sonst ist es kein Paar“): die Kamera beider trägt den Öffnungswinkel
// VERTIKAL (three.js PerspectiveCamera.fov, Hartley & Zisserman 2003: die Bildbreite folgt dem Seitenverhältnis), ein schmaleres Bild
// ist also die MITTE des breiteren bei gleicher Höhe — das breitere wird mittig auf das Verhältnis des schmaleren geschnitten, kein
// Bild gestreckt. Bilder { W, H, u8 RGBA } → { iS, iW, schnitt: null | "Seite|Welt W×H → w×H" }
function rahmenGleich(iS, iW) {
    if (!iS || !iW || !(iS.W > 0 && iS.H > 0 && iW.W > 0 && iW.H > 0)) return { iS, iW, schnitt: null };
    const aS = iS.W / iS.H, aW = iW.W / iW.H; // prettier-ignore
    if (Math.abs(aS / aW - 1) < 0.01) return { iS, iW, schnitt: null };
    const schneide = (b, a) => {
        const w = Math.max(1, Math.round(b.H * a)), x0 = Math.floor((b.W - w) / 2), u8 = new Uint8Array(w * b.H * 4); // prettier-ignore
        for (let y = 0; y < b.H; y++) u8.set(b.u8.subarray((y * b.W + x0) * 4, (y * b.W + x0 + w) * 4), y * w * 4);
        return { W: w, H: b.H, u8 };
    };
    if (aS > aW) { const n = schneide(iS, aW); return { iS: n, iW, schnitt: `Seite ${iS.W}×${iS.H} → ${n.W}×${n.H}` }; } // prettier-ignore
    const n = schneide(iW, aS);
    return { iS, iW: n, schnitt: `Welt ${iW.W}×${iW.H} → ${n.W}×${n.H}` };
}
// DER RUFER DES RAHMENS (Koordinator 18.12. 11:22: „ein Selbsttest, der die Funktion ruft statt den Rufer, beweist den Rufer nicht“ —
// FE.rahmenGleich fehlte im Export, der Bogen brach nach 476 s): der Bogen ruft je Feld NUR dies, der Selbsttest ruft es über
// require wie der Bogen, mit zwei PNG von der Platte → f mit iS, iW im EINEN Rahmen und `rahmen` beim Schnitt
function feldRahmen(f, iS, iW) {
    const RG = rahmenGleich(iS, iW);
    (f.iS = RG.iS), (f.iW = RG.iW);
    if (RG.schnitt) f.rahmen = RG.schnitt;
    return f;
}
// DAS GEDÄCHTNIS DES FELDS (Satz 8: ein Gedächtnis trägt im Schlüssel jede Eingabe, ist wegwerfbar und nie falsch): der Kopf der Welt,
// die Seiten der Linie, die Seite, der Raum und die ganze Frage der Fahrt (Pose, Stunde, Öffnung, Jahreszeit, Zeiten, Auflösung) — ein
// Bild auf der Platte mit gleichem Schlüssel IST das Feld; ohne Kopf kein Schlüssel (dann fährt der Bogen)
// (platz51 18.12., Koordinator 12:50: „der Schlüssel trägt weder den Stand der Tür-Dateien noch die fremden Tausche“ — abstieg19 setzte
// unter seinem Tausch 9 Felder aus der Platte von 12:32 zusammen) dazu der STAND DER TÜR (`feldTuerStand`): ihr Kopf, der Stempel
// ihres Codes (werkzeugStempel: abnahme-urteil, ausgabe-aufnahme, kamera-nah …) und jeder lebende fremde Blob (Welt und Wege der Tür)
function feldSchluessel(kopf, linie, g, raum, frage, tuer = null) {
    return kopf ? JSON.stringify([String(kopf), linie || null, g, raum, frage, tuer]) : null;
}
// (rein) `/akt` und `/status` der Tür → [Kopf der Tür, Stempel ihres Codes, [datei@blob jedes Tauschs seit dem Laden der Welt und jedes
// fremden Texts ihrer Wege, sortiert]]; ohne Stempel null (dann trägt der Schlüssel keinen Stand und nichts kommt aus der Platte)
function feldTuerStand(akt, status) {
    const t = (akt && akt.tuer) || {};
    if (!t.code) return null;
    const welt = ((akt && akt.tausch) || []).map((x) => `${x.datei}@${x.blob || "nr" + x.nr}`);
    const wege = ((status && status.wege && status.wege.fremd) || []).map((x) => `${x.datei}@${x.sha}`);
    return [t.kopf || null, String(t.code), [...new Set([...welt, ...wege])].sort()];
}
// die Felder eines Raums aus der Platte (rein): `lies(j)` → { m: Gedächtnis | null, da: Bild vorhanden } je Zeit-Index; ganz oder nichts
// → [Schritt mit datei] | null
function feldAusPlatte(schluessel, zeiten, lies) {
    if (!schluessel || !zeiten.length) return null;
    const sR = zeiten.map((x, j) => {
        const L = lies(j) || {};
        return L.m && L.da && L.m.schluessel === schluessel && L.m.s && L.m.s.x === x ? Object.assign({}, L.m.s, { datei: L.datei, um: L.um, ausPlatte: true }) : null; // prettier-ignore
    });
    return sR.every(Boolean) ? sR : null;
}
// DIE HELLIGKEIT DER FELDER (rein; Koordinator 18.12. 03:20: „kniend·augenblick Luma 57,1 gegen 122,5 der Seite und gegen die hellen
// Geschwister … ein Ankunftsbild als grün gezählt“): ein Welt-Feld, das die Belichtung gegen seine Seite bricht (`belichtung(lumaS,
// lumaW)`, der EINE Nerv entwurf-saug belichtungZeile), oder das um mehr als eine Blendenstufe (Faktor 2, ISO 2720) vom Mittel seiner
// Geschwister im selben Raum abweicht, trägt `hell` mit beiden Zahlen — felderUrteil zählt es nicht. → felder
const BLENDE = 2;
function feldHelligkeit(felder, belichtung) {
    for (const f of felder) {
        f.hell = null;
        if (!Number.isFinite(f.lumaW)) continue;
        const gs = felder.filter((x) => x !== f && x.raum === f.raum && Number.isFinite(x.lumaW)).map((x) => x.lumaW);
        const m = gs.length ? Math.round((gs.reduce((a, b) => a + b, 0) / gs.length) * 10) / 10 : null;
        const z = [String(belichtung(f.lumaS, f.lumaW) || "").replace(/^ROT Belichtung: /, "").replace("bild.jpg", "seiner Seite")];
        if (m > 0 && (f.lumaW * BLENDE < m || f.lumaW > m * BLENDE)) z.push(`Luma ${f.lumaW} weicht um mehr als eine Blendenstufe vom Mittel seiner Geschwister ab (${m})`); // prettier-ignore
        f.hell = z.filter(Boolean).join(" · ") || null;
    }
    return felder;
}
// DER VORDERGRUND DER SEITE (rein; platz51 A239, Koordinator 18.12.: „der Vordergrund der Welt wird gegen den Vordergrund der SEITE
// an derselben Einstellung gemessen“): dasselbe Gesetz wie die Tür (kamera-nah __nahDeckung) — gw × gh Strahlen durch die Zellmitten
// (Seiten = Breite/Höhe des Bilds), Abstand ≤ r = max(2, min(8, |Ziel − Auge| / 2)), der Grund zählt nur über Auge − 1 m; der Grund
// ist das Gesetz der Seite im Rahmen der EINSTELLUNG (entwurf-saug grundDesLaufs / grundDerSeite) → { anteil, radius, zellen }
// Solomon, Morgan & Chubb 2011 (J. Vision 11(12):13): Weber 0,07–0,14 im Durchmesser für 84 % 2AFC → Fläche 2 × = 0,14–0,28; „deutlich mehr“ = 0,28
const VORDERGRUND = Object.freeze({ gw: 32, gh: 18, schritt: 0.05, unter: 1, weber: 0.28, soll: 0.25 });
function vordergrundSeite(grund, auge, ziel, fovGrad, seiten = 16 / 9) {
    const { gw, gh, schritt, unter } = VORDERGRUND;
    const A = auge.map(Number), f = [ziel[0] - A[0], ziel[1] - A[1], ziel[2] - A[2]], l = Math.hypot(...f), F = f.map((x) => x / l); // prettier-ignore
    const rl = Math.hypot(F[0], F[2]) || 1, R = [-F[2] / rl, 0, F[0] / rl]; // rechts = Blick × oben
    const U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
    const r = Math.max(2, Math.min(8, l / 2)), t = halbTan(fovGrad), boden = A[1] - unter; // prettier-ignore
    let n = 0;
    for (let cy = 0; cy < gh; cy++)
        for (let cx = 0; cx < gw; cx++) {
            const nx = ((cx + 0.5) / gw) * 2 - 1, ny = 1 - ((cy + 0.5) / gh) * 2; // prettier-ignore
            const d = [0, 1, 2].map((i) => F[i] + R[i] * nx * t * seiten + U[i] * ny * t), dl = Math.hypot(...d); // prettier-ignore
            for (let s = schritt; s <= r; s += schritt) {
                const x = A[0] + (d[0] / dl) * s, y = A[1] + (d[1] / dl) * s, z = A[2] + (d[2] / dl) * s, b = grund(x, z); // prettier-ignore
                if (b != null && y <= b) {
                    if (y >= boden) n++;
                    break;
                }
            }
        }
    return { anteil: Math.round((n / (gw * gh)) * 1000) / 1000, radius: r, zellen: n };
}
// DAS URTEIL DES VORDERGRUNDS (rein): aus dem ROT der Tür (Gründe mit „ · “) der Grund „Vordergrund x % näher als r m“; er bleibt
// nur, wenn die Welt deutlich mehr verdeckt als die Seite (x > max(Soll 25 %, Seite × 1,28)) und nennt dann die Seite mit; sonst fällt
// er und steht als Zeile → { rot: Rest | null, zeile, welt, seite, grenze, faellt }
function vordergrundUrteil(rot, seite) {
    const teile = String(rot || "").split(" · ").filter((x) => x);
    const i = teile.findIndex((x) => /Vordergrund \d+(?:\.\d+)? % näher als/.test(x));
    if (i < 0 || !Number.isFinite(seite)) return { rot: rot || null, zeile: null };
    const welt = +/Vordergrund (\d+(?:\.\d+)?) %/.exec(teile[i])[1] / 100;
    const grenze = Math.max(VORDERGRUND.soll, seite * (1 + VORDERGRUND.weber)), p = (x) => (x * 100).toFixed(1) + " %"; // prettier-ignore
    const faellt = welt <= grenze;
    if (faellt) teile.splice(i, 1);
    else teile[i] += ` — die Seite ${p(seite)} (rot über ${p(grenze)})`;
    return { rot: teile.join(" · ") || null, zeile: `Vordergrund ${faellt ? "wie" : "über"} die Seite: Welt ${p(welt)} · Seite ${p(seite)} · Grenze ${p(grenze)}`, welt, seite, grenze, faellt }; // prettier-ignore
}

// DAS WARTEN EINES SCHRITTS BEIM NAMEN (rein; Koordinator 18.12.: „nenne je Feld den TÄTER beim Namen, Buch und Funktion“; Nielsen
// 1993: über 10 s Warten braucht der Wartende den Grund): die Sekunden eines Schritts der Fahrt zerlegt in die Glieder, die /bild
// nacheinander geht — Zeit-Tür (`zeitStellen` ms) · Boden (`bodenAbwarten` wartS, werkbank-starte) · Ankunft im Blick (die Stufe,
// die zuletzt offen stand, `buehne.ankunft.s`, mit ihrem Halter `taeter`) · Rest (Kamera-Chunk, Himmel, Schuss, Urteil). Der Täter ist
// das längste benannte Glied → { zeitS, bodenS, stufe, stufeS, halter, grund, offenAmSchuss, restS, taeter, zeile }
const WARTEN_HALTER = Object.freeze({ zeit: "die Tür der Zeit (zeitStellen, tuer-wege)", boden: "der Neubau der Kacheln (_tickDirtyVoxelChunks, gelaende-chunks.js)", rest: "der Schuss (/bild: Kamera-Chunk, Himmel, Urteil; werkbank-starte)" }); // prettier-ignore
function schrittWarten(q) {
    const r1 = (x) => Math.round((+x || 0) * 10) / 10;
    const s = r1(q && q.s), zeitS = r1(q && q.zeit && q.zeit.ms / 1000), B = (q && q.boden) || {}, A = (q && q.ankunft) || {}; // prettier-ignore
    const bodenS = r1(B.wartS);
    const [stufe, stufeS] = Object.entries(A.s || {}).reduce((m, e) => (+e[1] > m[1] ? [e[0], +e[1]] : m), [null, 0]);
    const halter = stufe ? (A.taeter && A.taeter[stufe]) || `${stufe} ohne Term` : null;
    const offenAmSchuss = Object.entries(A.offen || {}).filter((e) => +e[1] > 0).map(([k, n]) => `${k} ${n}`); // prettier-ignore
    // die Frist des Schusses (`buehne.stroemte`, __erstRuhe in ausgabe-aufnahme): steht die Geschichte unter der Hälfte ihrer Bilder
    // oder blieb das Bild schwarz, rechnete die Welt den Schuss in wenigen langen Bildern — das Glied „bild“ mit den Sekunden der Welt
    const fr = String((q && q.frist) || ""), fz = (re) => ((fr.match(re) || [])[1] | 0); // prettier-ignore
    const erstOffen = fz(/Erst-Zeichnung offen (\d+)/), gesch = fz(/Geschichte (\d+) von/), geschN = fz(/Geschichte \d+ von (\d+)/); // prettier-ignore
    const bildS = fr && ((q && q.schwarz > 0.6) || erstOffen > 0 || (geschN && gesch < geschN / 2)) ? r1(fz(/rechnet (\d+) ms/) / 1000) : 0; // prettier-ignore
    const bildHalter = erstOffen ? `die Erst-Zeichnung: ${erstOffen} Stoffe ohne Pipeline an der Frist (__erstRuhe, ausgabe-aufnahme.cjs; _renderObjectDirect, stamm/bild-kosten.js)` : `ein Bild nach dem Sprung rechnet ${bildS} s, Geschichte ${gesch} von ${geschN} (__erstRuhe, ausgabe-aufnahme.cjs; der Neubau nach der Uhr)`; // prettier-ignore
    // der Stillstand des Bodens aus dem Urteil der Abnahme („der Boden im Blick hat nach 22.1 s noch 8 offene Kacheln (vorher 9, 0 Kacheln/s“)
    const st = String((q && (q.abnahme || q.rot)) || "").match(/Boden im Blick hat nach ([\d.]+) s noch (\d+) offene Kacheln \(vorher (\d+), (-?[\d.]+) Kacheln\/s/); // prettier-ignore
    const stillstand = st ? `Boden steht nach ${st[1]} s bei ${st[2]} Kacheln (vorher ${st[3]}, ${st[4]}/s)` : null;
    // Boden und Ankunft sind NACHEINANDER (werkbank-starte: `bodenAbwarten` vor `bild()`, die Ankunft zählt ab der Pose in `bild()`) — bis
    // hier strich der Stillstand die Ankunft des Bodens als „in sich getragen“, und ihre 127,9 s fielen ohne Namen in den Rest (131,3 s)
    const bodenG = stillstand ? Math.max(bodenS, r1(+st[1])) : bodenS, stufeG = r1(stufeS); // prettier-ignore
    const restS = r1(Math.max(0, s - zeitS - bodenG - stufeG - bildS));
    const glieder = [["zeit", zeitS, WARTEN_HALTER.zeit, "zeitStellen"], ["boden", bodenG, stillstand ? `${stillstand} — ${WARTEN_HALTER.boden}` : WARTEN_HALTER.boden, stillstand ? "Boden-Stillstand" : "_tickDirtyVoxelChunks"], [stufe ? `ankunft ${stufe}` : "ankunft", stufeG, halter || "nichts offen", String(halter || "").split(/[ (]/)[0]], ["bild", bildS, bildHalter, erstOffen ? "Erst-Zeichnung" : "Bild nach Sprung"], ["rest", restS, WARTEN_HALTER.rest, "/bild"]]; // prettier-ignore
    const t = glieder.reduce((m, g) => (g[1] > m[1] ? g : m));
    const taeter = `${t[0]} ${t[1]} s — ${t[2]}`;
    // die Inschrift im Bogen (zwei kurze Zeilen über der Welt-Kachel): das Glied mit Sekunden, darunter seine Funktion
    const kurz = `${t[0].replace(/^ankunft /, "")} ${t[1]} von ${s} s\n${String(t[3] || "").slice(0, 22)}`;
    const zeile = `${s} s = ${glieder.map((g) => `${g[0]} ${g[1]}`).join(" + ")}${B.offen0 ? ` · Kacheln ${B.offen0} → ${B.offen | 0}` : ""}${offenAmSchuss.length ? ` · am Schuss offen ${offenAmSchuss.join(", ")}${A.grund ? ` (${A.grund})` : ""}` : ""} · Täter ${taeter}`; // prettier-ignore
    return { s, zeitS, bodenS, stufe, stufeS: r1(stufeS), halter, grund: A.grund || null, offenAmSchuss, bildS, erstOffen, stillstand, restS, taeter, kurz, zeile }; // prettier-ignore
}
// DIE ANTWORT DER TÜR AUF EINEN RUF DER FAHRT (rein; Koordinator 18.12. „ES FÄHRT NICHT“: „kein Schritt“ / „nicht gefahren“ ohne die
// Antwort der Tür ist fail-soft; Nielsen 1993: über 10 s Warten braucht den Grund): was der Ruf n sagte — sein Fehler, je gebrochenem
// Schritt Zeit, Raum und Fehlertext, der Fehler der Schau und ihrer Heimkehr, die Zeiten, die der Deckel schnitt — für `raum` die
// Bilder, die ihn trafen; ohne jedes Wort der Tür die Zahl ihrer Schritte → "Ruf 1: …" (leer nur, wenn der Ruf den Raum ganz trug)
function tuerAntwort(b, n, raum) {
    const B = b || {}, Fa = B.fahrt || null, S = (Fa && Fa.schritte) || [], sc = B.schau || {}; // prettier-ignore
    const t = (v) => (typeof v === "string" ? v : JSON.stringify(v)).replace(/\s+/g, " ").slice(0, 200);
    const w = [];
    if (B.fehler) w.push(`Fehler ${t(B.fehler)}`);
    // ein gebrochener Schritt beendet die Fahrt: er ist der Grund jedes Raums, der nach ihm fehlt
    for (const s of S) if (s && s.fehler) w.push(`Schritt${s.x != null ? ` ${s.x} a` : ""}${s.raum ? ` ${s.raum}` : ""} brach: ${t(s.fehler)}`); // prettier-ignore
    if (sc.fehler) w.push(`Schau ${t(sc.fehler)}`);
    if (sc.zurueckRot) w.push(`Heimkehr ${t(sc.zurueckRot)}`);
    // mit mehreren Augen nennt der Deckel Zeit und Raum („50 a ganz“), sonst die Zeiten
    if (Fa && (Fa.nichtGefahren || []).length) w.push(`der Deckel ${Fa.deckelS} s${Fa.deckelGrund ? ` (${Fa.deckelGrund})` : ""} schnitt ${Fa.nichtGefahren.map((q) => (typeof q === "number" ? `${q} a` : String(q))).join(" · ")} nach ${Fa.s} s`); // prettier-ignore
    if (!Fa && !B.fehler) w.push(`keine Fahrt in der Antwort (${Object.keys(B).slice(0, 8).join(", ") || "leer"})`);
    const traf = raum ? S.filter((s) => s && s.raum === raum && s.datei).length : S.filter((s) => s && s.datei).length;
    if (!w.length && Fa && !(raum && traf)) w.push(`${S.length} Schritte, ${traf} mit Bild${raum ? ` für ${raum}` : ""}, kein Fehler`);
    return w.length ? `Ruf ${n}: ${w.join(" · ")}` : "";
}
// DAS FELD TRÄGT, WAS SEIN AUGENBLICK TRÄGT (rein; Koordinator 18.12. 01:30: „ein leereres Feld ist NICHT geladen … nie im Paar“):
// das Maß ist der RMS-Kontrast des Bilds, die Streuung der Luma (Peli 1990, JOSA A 7: σ der Luminanz trägt den Inhalt eines
// komplexen Bilds) — ein Feld der Jahre an derselben Pose gegen sein Geschwister im Augenblick. Band (:4496 18.12. 01:29, Fluss):
// die getragenen Felder 0,97–1,01 ihres Augenblicks, die leere grüne Fläche ohne Lauf und Flur 0,28 (σ 7,5 gegen 26,6) → Soll ≥ 0,6
// → { traegt, q, zeile } (ohne beide Maße: traegt null — kein Urteil, nie still „im Paar“: der Rufer nennt das fehlende Maß)
const FELD_TRAEGT = Object.freeze({ q: 0.6 });
function feldTraegt(geschwister, feld) {
    const a = geschwister && +geschwister.sigma, b = feld && +feld.sigma; // prettier-ignore
    if (!(a > 0) || !Number.isFinite(b)) return { traegt: null, q: null, zeile: `kein Maß (σ Augenblick ${a || "–"} · σ Feld ${Number.isFinite(b) ? b : "–"})` }; // prettier-ignore
    const q = Math.round((b / a) * 100) / 100;
    return { traegt: q >= FELD_TRAEGT.q, q, zeile: `σ ${b} gegen ${a} im Augenblick = ${q} (Soll ≥ ${FELD_TRAEGT.q}, RMS-Kontrast Peli 1990)` };
}
// DIE SCHRITTE (rein): n Werte von → bis, gleich im Logarithmus beim Abstand (300 → 2 m: 300 · 110 · 41 · 15 · 5,5 · 2 — jede
// Verdopplung des Abstands halbiert das Bild, wie die Stufen der Nähe sie schalten), sonst linear
function schritte(a) {
    return Array.from({ length: a.n }, (_, i) => {
        const t = i / (a.n - 1);
        const v = a.log ? Math.exp(Math.log(a.von) + t * (Math.log(a.bis) - Math.log(a.von))) : a.von + t * (a.bis - a.von);
        return a.log ? +v.toFixed(v >= 10 ? 1 : 2) : +v.toFixed(4);
    });
}

// der Ort der Kamera im Abstand d auf der Linie Ziel → Ort (rein): die Richtung der Sicht bleibt, nur die Strecke wandert
function ortImAbstand(ort, ziel, d) {
    const v = [0, 1, 2].map((i) => ort[i] - ziel[i]);
    const l = Math.hypot(...v) || 1;
    return v.map((x, i) => +(ziel[i] + (x / l) * d).toFixed(3));
}

// DIE ACHSE DER GEZEIT (A59, D6/Kamera): das Meer folgt der Welt-Uhr (`_gezeitStunde` = tagStunden × `_weltTag`), nie der
// Seh-Uhr — `fahrt uhr` stellt nur die Stunde des Lichts. Die Fahrt `gezeit=0>6.2:2` springt die Welt-Uhr VORWÄRTS (sie geht nie
// zurück) und hält die Seh-Stunde. NOAA CO-OPS 2023: M2 28,984104 °/h → 12,42 h, Hoch- gegen Niedrigwasser 6,21 h.
const GEZEIT_FAHRT = Object.freeze({ periodeH: 12.42, dh: 0.05, maxH: 25 });
// Kalender-Stunden der Gezeit → Sekunden der Welt-Uhr (rein): dStunde = tagStunden × dz / tagS (der Kalender ist linear im Gang)
function gezeitSprungS(stunden, K) {
    if (!(K && K.tagS > 0 && K.tagStunden > 0)) throw new Error(`gezeitSprungS: der Kalender fehlt (${JSON.stringify(K)})`);
    if (!(stunden >= 0)) throw new Error(`gezeitSprungS: ${stunden} h — die Welt-Uhr geht nur vorwärts`);
    return (stunden * K.tagS) / K.tagStunden;
}
// das nächste Hochwasser (rein): die Stufen k der Gezeit je `dh` Stunden ab jetzt über eine M2-Periode → die Stunde des ersten
// Maximums (Plateaus der 5-cm-Stufe nehmen ihre Mitte) — von dort steht das Paar Flut (0 h) gegen Ebbe (+6,21 h)
function gezeitHochH(k, dh = GEZEIT_FAHRT.dh) {
    if (!(Array.isArray(k) && k.length >= 3)) throw new Error("gezeitHochH: keine Stufen");
    const max = Math.max(...k);
    const i0 = k.indexOf(max);
    let i1 = i0;
    while (i1 + 1 < k.length && k[i1 + 1] === max) i1++;
    return +(((i0 + i1) / 2) * dh).toFixed(3);
}

// DAS MASS DES BILDS (rein): ein Bild (RGBA, W × H) → die Luma auf 64 × 36 (Kasten-Mittel), dasselbe Maß wie in der Seite
function daumen(u8, W, H, [w, h] = FAHRT.daumen) {
    const L = new Float32Array(w * h);
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
            const [x0, x1, y0, y1] = [Math.floor((x * W) / w), Math.max(Math.floor((x * W) / w) + 1, Math.floor(((x + 1) * W) / w)), Math.floor((y * H) / h), Math.max(Math.floor((y * H) / h) + 1, Math.floor(((y + 1) * H) / h))]; // prettier-ignore
            let s = 0;
            for (let yy = y0; yy < y1; yy++)
                for (let xx = x0; xx < x1; xx++) {
                    const i = 4 * (yy * W + xx);
                    s += 0.2126 * u8[i] + 0.7152 * u8[i + 1] + 0.0722 * u8[i + 2];
                }
            L[y * w + x] = s / ((x1 - x0) * (y1 - y0));
        }
    return L;
}
// DER KONTRAST JE KACHEL (rein; Peli E. 1990, JOSA A 7:2032 — lokaler Kontrast = Bandpass ÷ örtliches Mittel): ein Bild (RGBA, W × H) →
// je Kachel von FAHRT.weltRaster der Median von |∂x| + |∂y| der Luma auf FAHRT.weltDaumen, geteilt durch das Mittel der Kachel (mindestens 8)
function kachelKontrast(u8, W, H) {
    const [w, h] = FAHRT.weltDaumen, [tx, ty] = FAHRT.weltRaster; // prettier-ignore
    const L = daumen(u8, W, H, [w, h]);
    const c = [];
    for (let b = 0; b < ty; b++)
        for (let a = 0; a < tx; a++) {
            const [x0, x1, y0, y1] = [Math.floor((a * w) / tx), Math.floor(((a + 1) * w) / tx), Math.floor((b * h) / ty), Math.floor(((b + 1) * h) / ty)]; // prettier-ignore
            const g = [];
            let s = 0;
            for (let y = y0; y < y1; y++)
                for (let x = x0; x < x1; x++) {
                    const i = y * w + x;
                    s += L[i];
                    if (x < x1 - 1 && y < y1 - 1) g.push(Math.abs(L[i + 1] - L[i]) + Math.abs(L[i + w] - L[i]));
                }
            c.push(g.length ? median(g) / Math.max(8, s / ((x1 - x0) * (y1 - y0))) : 0);
        }
    return c;
}
// DER FUSSABDRUCK DER NÄHE IM BILD (rein): der Rahmen senkrecht von oben (wie weltAnteil; Bild-rechts = +x, Bild-oben = −z) und die Welt
// des Orts in der Form von weltAnteil (Boxen der Kacheln, Scheiben des fernen Rings) → je Kachel des Rasters 1 ganz drin, 0 ganz draußen,
// −1 auf der Kante (5 × 5 Proben je Kachel)
function nahKacheln(auf, ueberGrund, fovGrad, aspekt, welt) {
    const boxen = (welt && welt.boxen) || [], scheiben = (welt && welt.scheiben) || []; // prettier-ignore
    const [tx, ty] = FAHRT.weltRaster, hz = ueberGrund * halbTan(fovGrad), hx = hz * aspekt; // prettier-ignore
    const k = [];
    for (let b = 0; b < ty; b++)
        for (let a = 0; a < tx; a++) {
            let n = 0;
            for (let s = 0; s < 5; s++)
                for (let t = 0; t < 5; t++) {
                    const x = auf[0] - hx + ((a + s / 4) * 2 * hx) / tx, z = auf[2] - hz + ((b + t / 4) * 2 * hz) / ty; // prettier-ignore
                    if (boxen.some((q) => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1) || scheiben.some((q) => Math.hypot(x - q.x, z - q.z) <= q.r)) n++; // prettier-ignore
                }
            k.push(n === 25 ? 1 : n === 0 ? 0 : -1);
        }
    return k;
}
// DIE FEINHEIT DER FERNE GEGEN DIE NÄHE (rein, Koordinator 18.12.: „die Zahl muss das messen, was das Auge als Bruch sieht“): ein Bild und
// die Kacheln der Nähe (nahKacheln) → Median des Kontrasts der Kacheln draußen ÷ unteres Viertel der Kacheln drin (die Nähe trägt Dinge —
// Dach, Baum, Fluss —, ihr schlichtestes Viertel ist der Grund; eine Ferne, die ihn erreicht, ist Welt), oder null, wo eine Seite weniger
// als FAHRT.feinKacheln ganze Kacheln hat. Zeugen an :4496 (18.12.): 311 m Dorf, Äcker, Fluss 1,02 (Median ÷ Median 0,79 hätte gefeuert) ·
// 1 673 m scharfes Viereck im Brei 0,28. Wiese überall ≈ 1, ein scharfes Viereck im Brei weit darunter. Bis hier zählte bildWelt den
// Anteil der Kacheln über 5 % Kontrast und nannte bei 58 m eine Wiese mit Bäumen „19 % Welt“. Mehrere Masken (die Kacheln allein · Kacheln
// und Ring): jede Grenze einer schärferen Stufe ist eine mögliche Kante, es gilt die kleinste Zahl, die urteilt
function bildFeinheit(u8, W, H, maske) {
    if (!maske || !maske.length) return null;
    const c = kachelKontrast(u8, W, H);
    const je = (m) => {
        const fern = [], nah = []; // prettier-ignore
        c.forEach((q, i) => (m[i] === 1 ? nah.push(q) : m[i] === 0 ? fern.push(q) : 0));
        if (fern.length < FAHRT.feinKacheln || nah.length < FAHRT.feinKacheln) return null;
        const n = nah.sort((a, b) => a - b)[nah.length >> 2];
        return n > 0 ? +(median(fern) / n).toFixed(3) : null;
    };
    const q = (Array.isArray(maske[0]) ? maske : [maske]).map(je).filter((v) => v !== null);
    return q.length ? Math.min(...q) : null;
}
// ΔBILD (rein): das Mittel von |ΔLuma| zweier Daumen (0 … 255)
function bildDelta(a, b) {
    if (!a || !b || a.length !== b.length || !a.length) return null;
    let s = 0;
    for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
    return +(s / a.length).toFixed(2);
}

const median = (v) => {
    const s = [...v].sort((p, q) => p - q);
    return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
// DER SPRUNG (rein): ein Übergang springt, wenn er gegen den GANG seiner Nachbarn heraussticht — nie gegen ihr Mittel: ein Wachstum
// (Kitz → Hirsch, gemessen 8.12. Δlänge 0,632 · 0,269 · 0,11 · 0,064 · 0,027 je 0,2 Jahre) ändert anfangs viel und dann immer weniger,
// fließend. Darum im Logarithmus der Änderung (ε = boden, ein Tausendstel des größten) der Gang als Gerade nach Theil-Sen (der Median der
// paarweisen Steigungen, robust gegen den Ausreißer), je Übergang der Rest e_i; M_i = 0,6745 (e_i − Median e) / MAD (Iglewicz & Hoaglin
// 1993), ein Sprung ist M_i > 3,5 UND mindestens das FACHE (2×) seines Gangs UND über dem Gang um ≥ boden. Ist die MAD 0 (die Reihe
// steht und springt einmal), ist M = ∞. → { median, mad, m: [M_i], spruenge: [i], urteil }
function sprung(d, boden = 0) {
    const ok = d.map((x) => typeof x === "number" && Number.isFinite(x) && x >= 0);
    const v = d.filter((_, i) => ok[i]);
    if (v.length < FAHRT.nMin) return { median: null, mad: null, m: d.map(() => null), spruenge: [], urteil: `${v.length} Übergänge — unter ${FAHRT.nMin} kein Urteil` }; // prettier-ignore
    const eps = Math.max(boden, 1e-3 * Math.max(...v), 1e-9);
    const y = d.map((x, i) => (ok[i] ? Math.log(x + eps) : null));
    const idx = y.map((_, i) => i).filter((i) => ok[i]);
    const steig = [];
    for (let p = 0; p < idx.length; p++) for (let q = p + 1; q < idx.length; q++) steig.push((y[idx[q]] - y[idx[p]]) / (idx[q] - idx[p]));
    const b = median(steig), a = median(idx.map((i) => y[i] - b * i)); // prettier-ignore
    const e = y.map((x, i) => (ok[i] ? x - (a + b * i) : null));
    const me = median(idx.map((i) => e[i]));
    const mad = median(idx.map((i) => Math.abs(e[i] - me)));
    const m = e.map((x) => (x == null ? null : mad > 1e-9 ? +((FAHRT.k * (x - me)) / mad).toFixed(2) : x - me > 1e-9 ? Infinity : 0));
    const gang = (i) => Math.exp(a + b * i) - eps;
    const spruenge = m.map((x, i) => (x != null && x > FAHRT.grenze && e[i] - me >= Math.log(FAHRT.fach) && d[i] - gang(i) >= boden ? i : -1)).filter((i) => i >= 0); // prettier-ignore
    return { median: +median(v).toFixed(3), mad: +mad.toFixed(3), m, spruenge, urteil: spruenge.length ? `${spruenge.length} Sprung` : "fließend" };
}

// DIE FAHRT (rein): Achse, Werte, je Schritt ein Daumen (oder null) und die gelesenen Zahlen { name: zahl } → je Übergang ΔBild und
// ΔZahl, die Sprünge je Maß, die Zeile. → { achse, werte, dBild, sBild, dZahl: { k: [..] }, sZahl: { k: sprung }, spruenge, zeile }
// `mehr`: { nicht: [Werte, die die Frist schnitt], anteil: [Feinheit Ferne ÷ Nähe je Bild oder null] } — ein nicht gefahrener Schritt ist
// ROT (der halbe Streifen ist kein Urteil), ein Bild unter FAHRT.feinBild heißt KANTE mit seiner Zahl statt „fließend“
// DER BLINDE SCHRITT (rein): die Felder eines Schritts der Fahrt (rot der Abnahme, schwarz des Bilds) → der Grund, warum er nichts
// zeigt, oder null — die Abnahme der Tür urteilt „schwarz“ oder „sigma“, oder der Anteil unter pix_th liegt über FAHRT.blindSchwarz
function schrittBlind(q) {
    if (!q) return null;
    const rot = q.rot && /schwarz|sigma/i.test(String(q.rot)) ? `die Abnahme: ${String(q.rot).slice(0, 60)}` : "";
    const sw = Number.isFinite(q.schwarz) && q.schwarz > FAHRT.blindSchwarz ? `schwarz ${(q.schwarz * 100).toFixed(1)} %` : "";
    return rot || sw ? [sw, rot].filter(Boolean).join(", ") : null;
}

// `mehr.wetter` { welt, bild }: das Wort der Welt und das des Bilds — der Anteil der Welt gilt nur bei klarer Sicht (Koordinator 18.12.: im
// Regen las 46 · 2 · 0 % die Wolkendecke als fehlende Welt); `mehr.blind` [{ i, warum }]: ein Schritt, dessen Bild die Abnahme schwarz
// oder σ urteilt — die Fahrt nennt ihn statt „fließend“ (zwei Bilder zu 99,5 % schwarz hießen „fließend, kein Sprung“)
function fahrtMass(a, werte, daumen = [], zahlen = [], mehr = {}) {
    const nicht = mehr.nicht || [], anteil = mehr.anteil || [], blind = mehr.blind || [], wetter = mehr.wetter || null; // prettier-ignore
    // DAS WETTER JE BILD (Koordinator 18.12.: die Zeile sagte „→ Bild sunny“, das Bild war bedeckt — die Achse abstand bat um kein Wort und
    // die Bühne nahm das foggy der Welt): `wetter.bilder` trägt das Wort, das die Bühne je Schuss WIRKLICH stellte (Abnahme buehne.wetter),
    // nie das erbetene; nur unter klarem Wort urteilt der Anteil, und jedes Bild unter anderem Wort ist ROT mit Täter
    const bilder = wetter && Array.isArray(wetter.bilder) ? wetter.bilder : null;
    const klarI = (i) => !wetter || (bilder ? bilder[i] === FAHRT.klar : wetter.bild === FAHRT.klar);
    const klar = !wetter || wetter.bild === FAHRT.klar;
    const kante = anteil.map((q, i) => (klarI(i) && Number.isFinite(q) && q < FAHRT.feinBild ? i : -1)).filter((i) => i >= 0);
    const pz = (q) => `${Math.round(q * 100)} %`;
    const kanteW = kante.length ? `KANTE: die Ferne trägt ${kante.map((i) => `${pz(anteil[i])} der Feinheit der Nähe bei ${a.name} ${werte[i]}`).join(" · ")} (Soll ≥ ${pz(FAHRT.feinBild)}, Kontrast der Kacheln außerhalb ÷ innerhalb des Fußabdrucks)` : ""; // prettier-ignore
    const fremd = bilder && klar ? werte.map((_, i) => i).filter((i) => bilder[i] !== FAHRT.klar) : [];
    const gestellt = bilder ? werte.filter((_, i) => bilder[i] === FAHRT.klar).length : 0;
    const wetterW = !wetter ? "" : !klar ? `Wetter ${wetter.bild} (erbeten): unter Wolke urteilt der Anteil der Welt nicht` : !bilder ? `Wetter der Welt ${wetter.welt || "–"} → erbeten ${FAHRT.klar}, je Bild ungemessen` : fremd.length ? `ROT: ${fremd.length} von ${werte.length} Bildern ohne ${FAHRT.klar} (${fremd.map((i) => `${a.name} ${werte[i]} unter ${bilder[i] || "keinem Wort"}`).join(" · ")}) — Täter: die Bühne (ausgabe-aufnahme __wetterSetzen) oder die Bitte der Fahrt (tuer-wege wetterBild)` : `Wetter der Welt ${wetter.welt || "–"} → die Bühne stellte ${FAHRT.klar} in ${gestellt} von ${werte.length} Bildern`; // prettier-ignore
    const blindW = blind.length ? `BLIND: ${blind.map((q) => `Schritt ${q.i + 1} (${a.name} ${werte[q.i]}) ${q.warum}`).join(" · ")} — dort urteilt die Fahrt nicht` : ""; // prettier-ignore
    const nichtW = nicht.length ? `ROT: ${nicht.length} von ${werte.length + nicht.length} Schritten nicht gefahren (${nicht.join(" · ")}) — die Frist schnitt sie` : ""; // prettier-ignore
    const dBild = werte.slice(1).map((_, i) => bildDelta(daumen[i], daumen[i + 1]));
    const sBild = sprung(dBild, FAHRT.bodenBild);
    const namen = [...new Set(zahlen.flatMap((z) => Object.keys(z || {}).filter((k) => typeof (z || {})[k] === "number")))];
    const dZahl = Object.fromEntries(namen.map((k) => [k, werte.slice(1).map((_, i) => { const p = (zahlen[i] || {})[k], q = (zahlen[i + 1] || {})[k]; return typeof p === "number" && typeof q === "number" ? +Math.abs(q - p).toFixed(4) : null; })])); // prettier-ignore
    const sZahl = Object.fromEntries(namen.map((k) => [k, sprung(dZahl[k])]));
    const wo = (i) => `${a.name} ${werte[i]} → ${werte[i + 1]}`;
    const spruenge = [
        ...sBild.spruenge.map((i) => ({ i, mass: "ΔBild", d: dBild[i], m: sBild.m[i], wo: wo(i) })),
        ...namen.flatMap((k) => sZahl[k].spruenge.map((i) => ({ i, mass: `Δ${k}`, d: dZahl[k][i], m: sZahl[k].m[i], wo: wo(i) }))),
    ];
    const mz = (x) => (x === Infinity ? "∞" : x);
    // STUMM: die Achse ging, das Bild nicht — jeder Übergang unter dem Boden des Bilds; das Urteil „fließend“ wäre dort falsch (fahrt1 R2:
    // Tempo v̂ 0 → 3 am Wolf des Studios bei stehendem Takt, ΔBild 0,09–0,18; mit gangTempo(1) im --nach fährt takt 0 → 1,2 ΔBild 4,11 … 0,63)
    const gemessen = dBild.filter((x) => x != null);
    const stumm = gemessen.length > 0 && gemessen.every((x) => x < FAHRT.bodenBild) && !spruenge.length;
    const urteil = spruenge.length ? `${spruenge.length} SPRUNG: ${spruenge.map((s) => `${s.mass} ${s.d} bei ${s.wo} (M ${mz(s.m)} > ${FAHRT.grenze})`).join(" · ")} — die fehlende Meta-Regel des Übergangs` : stumm ? `STUMM: die Achse erreicht das Bild nicht (jedes ΔBild < ${FAHRT.bodenBild})${a.art === "regler" ? " — wirkt der Regler erst in der Bewegung (Gang, Wind), stelle ihn im --nach und fahre takt" : ""}` : sBild.median == null ? sBild.urteil : kanteW || blindW ? "" : "fließend, kein Sprung"; // prettier-ignore
    const welt = anteil.some(Number.isFinite) ? ` · Ferne ÷ Nähe ${anteil.map((q) => (Number.isFinite(q) ? pz(q) : "—")).join(" · ")}` : "";
    const zeile = `FAHRT ${a.name} ${a.von} → ${a.bis} · ${werte.length} Schritte${a.log ? " (log)" : ""} · ΔBild ${dBild.map((x) => (x == null ? "—" : x)).join(" · ")} (Median ${sBild.median ?? "—"})${welt} · ${[nichtW, blindW, urteil, kanteW, wetterW].filter(Boolean).join(" · ")}`; // prettier-ignore
    return { achse: a, werte, dBild, sBild, dZahl, sZahl, spruenge, stumm, kante, nicht, blind, wetterFremd: fremd, zeile };
}

// DER STREIFEN (rein, für die Welt ohne Seite): Bilder (RGBA) nebeneinander in gleicher Höhe, ein Sprung rot umrandet (die Kachel NACH
// dem Übergang) → PNG. Die Zahlen stehen in der Zeile und im Blatt daneben (`.json`), nie als Schrift im Bild
function streifen(bilder, rot = new Set(), h = FAHRT.kachelH) {
    const s = streifenRoh(bilder, rot, h);
    return pngRgb(s.u8, s.W, s.H);
}
// DIE SCHRIFT DES BOGENS (rein): 5×7 Punkte je Zeichen (Großbuchstaben, Ziffern, . - : / |), Umlaute als AE/OE/UE — damit ein Bogen
// ohne den, der ihn legte, gelesen wird (Koordinator 17.12. 21:0x: „Zeile und Spalte beschriftet (Raum · Zeit), sonst liest ihn niemand“)
const SCHRIFT = { A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31], M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17], Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31], 0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12], ".": [0, 0, 0, 0, 0, 12, 12], "-": [0, 0, 0, 31, 0, 0, 0], ":": [0, 12, 12, 0, 12, 12, 0], "/": [1, 1, 2, 4, 8, 16, 16], "|": [4, 4, 4, 4, 4, 4, 4] }; // prettier-ignore
const schriftText = (t) => String(t).toUpperCase().replace(/Ä/g, "AE").replace(/Ö/g, "OE").replace(/Ü/g, "UE").replace(/ß/g, "SS").replace(/·/g, "|"); // prettier-ignore
function schriftSetzen(u8, W, x0, y0, text, s, farbe = [235, 235, 235]) {
    const t = schriftText(text);
    for (let k = 0; k < t.length; k++) {
        const g = SCHRIFT[t[k]];
        if (!g) continue;
        for (let r = 0; r < 7; r++)
            for (let c = 0; c < 5; c++)
                if (g[r] & (16 >> c))
                    for (let dy = 0; dy < s; dy++)
                        for (let dx = 0; dx < s; dx++) {
                            const x = x0 + (6 * k + c) * s + dx, y = y0 + r * s + dy; // prettier-ignore
                            if (x >= 0 && x < W) u8.set(farbe, 3 * (y * W + x));
                        }
    }
}
// eine Kachel cw×ch: das Bild ganz darin, Seitenverhältnis gehalten (schwarzer Rand statt Zerrung), rot umrandet, fehlend = dunkelrot
function kachelSetzen(u8, W, x0, y0, cw, ch, b, rot) {
    const sk = b ? Math.min(cw / b.W, ch / b.H) : 1, bw = b ? Math.round(b.W * sk) : cw, bh = b ? Math.round(b.H * sk) : ch; // prettier-ignore
    const ox = (cw - bw) >> 1, oy = (ch - bh) >> 1; // prettier-ignore
    for (let y = 0; y < ch; y++)
        for (let x = 0; x < cw; x++) {
            const o = 3 * ((y0 + y) * W + x0 + x);
            if (rot && (x < 4 || y < 4 || x >= cw - 4 || y >= ch - 4)) u8.set([240, 60, 60], o);
            else if (!b) u8.set([90, 30, 30], o);
            else if (x < ox || y < oy || x >= ox + bw || y >= oy + bh) u8.set([0, 0, 0], o);
            else {
                const i = 4 * (Math.min(b.H - 1, Math.floor(((y - oy) * b.H) / bh)) * b.W + Math.min(b.W - 1, Math.floor(((x - ox) * b.W) / bw))); // prettier-ignore
                u8.set([b.u8[i], b.u8[i + 1], b.u8[i + 2]], o);
            }
        }
}
// DER BOGEN (rein, S11): je Raum eine Reihe, je Zeit ein Paar Seite | Welt — JEDE Kachel gleich groß (h × h·seiten), links die Zeile
// (`zeilen[k]`, bis zwei Textzeilen mit \n), oben die Spalte (`spalten[j]` über dem Paar, darunter `paar` je Hälfte); rot umrandet je
// Kachel `"<reihe>:<j>"` → PNG
function bogen(reihen, rot = new Set(), h = FAHRT.kachelH, o = {}) {
    const RAND = 6, cw = Math.round(h * (o.seiten || 16 / 9)), s = Math.max(1, Math.round(h / 80)), zh = 9 * s; // prettier-ignore
    const zeilen = o.zeilen || [], spalten = o.spalten || [], paar = o.paar || []; // prettier-ignore
    const nS = Math.max(...reihen.map((r) => r.length));
    const LW = Math.max(0, ...zeilen.flatMap((z) => String(z).split("\n").map((t) => schriftText(t).length * 6 * s))) + (zeilen.length ? 2 * RAND : 0); // prettier-ignore
    const KH = (spalten.length ? zh : 0) + (paar.length ? zh : 0) + (spalten.length || paar.length ? RAND : 0); // prettier-ignore
    // die Inschrift steht im RAND unter der Kachel, nie im Bild (Koordinator 18.12.: das untere Fünftel ist der Vordergrund, in dem die
    // Kiesbank stehen soll): je Reihe ein Band so hoch wie ihre längste Inschrift
    const IH = reihen.map((reihe, k) => Math.max(0, ...reihe.map((_, j) => (o.inschrift && o.inschrift[`${k}:${j}`] ? String(o.inschrift[`${k}:${j}`]).split("\n").length * zh + 4 : 0)))); // prettier-ignore
    const yA = IH.reduce((a, v, k) => (a.push(a[k] + h + RAND + v), a), [KH + RAND]);
    const W = LW + RAND + nS * (cw + RAND), H = yA[reihen.length]; // prettier-ignore
    const u8 = new Uint8Array(W * H * 3).fill(17);
    const xK = (j) => LW + RAND + j * (cw + RAND), yR = (k) => yA[k]; // prettier-ignore
    const n2 = paar.length || 1;
    spalten.forEach((t, j) => schriftSetzen(u8, W, xK(j * n2) + 4, RAND, t, s));
    for (let j = 0; j < nS; j++) if (paar.length) schriftSetzen(u8, W, xK(j) + 4, RAND + (spalten.length ? zh : 0), paar[j % paar.length], s, [170, 170, 170]); // prettier-ignore
    reihen.forEach((reihe, k) => {
        String(zeilen[k] || "").split("\n").forEach((t, z) => schriftSetzen(u8, W, RAND, yR(k) + 4 + z * zh, t, s)); // prettier-ignore
        reihe.forEach((b, j) => {
            kachelSetzen(u8, W, xK(j), yR(k), cw, h, b, rot.has(`${k}:${j}`));
            // die Inschrift der Kachel (`o.inschrift["k:j"]`, Zeilen mit \n) im Rand unter ihrem Fuß — der Täter des Felds, das Bild bleibt frei
            const ins = o.inschrift && o.inschrift[`${k}:${j}`];
            if (!ins) return;
            String(ins).split("\n").forEach((t, z) => schriftSetzen(u8, W, xK(j) + 4, yR(k) + h + 3 + z * zh, t, s, [255, 214, 120])); // prettier-ignore
        });
    });
    return pngRgb(u8, W, H);
}
function streifenRoh(bilder, rot, h) {
    const RAND = 6;
    const ws = bilder.map((b) => (b ? Math.max(1, Math.round((b.W * h) / b.H)) : Math.round(h * 1.78)));
    const W = ws.reduce((s, w) => s + w + RAND, RAND), H = h + 2 * RAND; // prettier-ignore
    const u8 = new Uint8Array(W * H * 3).fill(17);
    let x0 = RAND;
    bilder.forEach((b, j) => {
        const w = ws[j];
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const o = 3 * ((y + RAND) * W + x0 + x);
                const rand = rot.has(j) && (x < 4 || y < 4 || x >= w - 4 || y >= h - 4);
                if (rand) (u8[o] = 240), (u8[o + 1] = 60), (u8[o + 2] = 60);
                else if (b) {
                    const i = 4 * (Math.min(b.H - 1, Math.floor((y * b.H) / h)) * b.W + Math.min(b.W - 1, Math.floor((x * b.W) / w)));
                    (u8[o] = b.u8[i]), (u8[o + 1] = b.u8[i + 1]), (u8[o + 2] = b.u8[i + 2]);
                } else (u8[o] = 90), (u8[o + 1] = 30), (u8[o + 2] = 30);
            }
        x0 += w + RAND;
    });
    return { u8, W, H };
}
// PNG schreiben (rein, nur zlib): RGB 8 Bit, Filter 0
const CRC = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        t[n] = c >>> 0;
    }
    return t;
})();
function pngRgb(u8, W, H) {
    const crc = (b) => {
        let c = 0xffffffff;
        for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8);
        return (c ^ 0xffffffff) >>> 0;
    };
    const stueck = (art, d) => {
        const l = Buffer.alloc(4), k = Buffer.from(art, "ascii"), c = Buffer.alloc(4); // prettier-ignore
        l.writeUInt32BE(d.length);
        c.writeUInt32BE(crc(Buffer.concat([k, d])));
        return Buffer.concat([l, k, d, c]);
    };
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(W, 0);
    ihdr.writeUInt32BE(H, 4);
    ihdr[8] = 8;
    ihdr[9] = 2;
    const roh = Buffer.alloc(H * (3 * W + 1));
    for (let y = 0; y < H; y++) Buffer.from(u8.buffer, u8.byteOffset + y * 3 * W, 3 * W).copy(roh, y * (3 * W + 1) + 1);
    return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), stueck("IHDR", ihdr), stueck("IDAT", zlib.deflateSync(roh)), stueck("IEND", Buffer.alloc(0))]); // prettier-ignore
}

// DER BLICK ALS SERIE (platz7 9.12., Rot an 2f6b60ff; Schöpfer: „omen war genau im wechsel, wie im studio über zeit hätte geholfen, 3 fotos
// über 3 sekunden oder so“): ein Einzelbild lügt, wo die Welt wechselt oder etwas vor der Kamera steht — an der OMEN zeigte der Ich-Blick
// 17:21–17:34 eine gleichmäßige braune Fläche (σ des Daumens 0,65–2,02 Luma, gesunde Bilder ≥ 19,5), die gemeldet wurde als „Schleier
// der Blende“; bei Gier 0 stand dieselbe Fläche nur rechts, links die Nacht richtig belichtet. Bei Verdacht nimmt der Blick darum
// eine SERIE derselben Pose über ≥ `dauerS` und einen GEGEN-BLICK (Gier + π): das Licht trifft jede Richtung, ein Ding vor der Kamera
// nur eine. Band: FFmpeg Filters 7.1 — blackdetect (d 2,0 s, pic_th 0,98, pix_th 0,10: ein Bild ist schwarz, wenn 98 % der Pixel
// unter 10 % Luma liegen, und erst über 2 s ein Befund), freezedetect (d 2 s), scdet (Schwelle 10 % der größten Änderung, gut 8–14 %).
const BLICK_SERIE = Object.freeze({
    n: 3, // drei Bilder derselben Pose (der Schöpfer: „3 fotos über 3 sekunden“)
    dauerS: 2, // so lange spannt die Serie mindestens (blackdetect/freezedetect d = 2 s)
    flaecheSigma: 4, // σ der Luma des Daumens 64 × 36 darunter: eine Fläche ohne Gegenstand (OMEN 9.12.: 0,65–2,02 Fläche, ≥ 19,5 Welt)
    schwarzPix: 25.5, // pix_th 0,10 × 255: der Anteil darunter steht in der Zeile, urteilt aber nie — die Nacht ist dunkel und trotzdem Welt
    uebergang: 20.4, // ΔBild ab 8 % von 255 (scdet, das untere Ende des guten Bands): die Welt wechselt zwischen zwei Bildern
});
// DIE FLÄCHE (rein): ein Daumen (Luma 0 … 255) → { mittel, sigma, hell, dunkel, schwarz (Anteil unter pix_th), leer }
function flaeche(L) {
    if (!L || !L.length) return null;
    let s = 0, q = 0, hi = -Infinity, lo = Infinity, sw = 0; // prettier-ignore
    for (const x of L) [s, q, hi, lo, sw] = [s + x, q + x * x, Math.max(hi, x), Math.min(lo, x), sw + (x < BLICK_SERIE.schwarzPix ? 1 : 0)];
    const mittel = s / L.length, sigma = Math.sqrt(Math.max(0, q / L.length - mittel * mittel)), schwarz = sw / L.length; // prettier-ignore
    return { mittel: +mittel.toFixed(1), sigma: +sigma.toFixed(2), hell: +hi.toFixed(1), dunkel: +lo.toFixed(1), schwarz: +schwarz.toFixed(3), leer: sigma < BLICK_SERIE.flaecheSigma }; // prettier-ignore
}
// DAS URTEIL DER SERIE (rein): `serie` [Daumen] derselben Pose in der Zeit, `gegen` der Daumen der Gegenrichtung (oder null), `dauerS` die
// Spanne → { urteil: STEHT | IM ÜBERGANG | LEER | VERDECKT | ZU KURZ, dBild, flaechen, gegen, zeile }. IM ÜBERGANG: ein Übergang ≥ 8 %
// oder die Serie wechselt zwischen Fläche und Welt — das Einzelbild ist kein Befund. LEER: jede Richtung eine Fläche über die ganze Spanne
// — ein Bruch des Zeichnens oder des Lichts. VERDECKT: die Pose zeigt stehend eine Fläche, die Gegenrichtung die Welt — ein Ding vor der
// Kamera, nie das Licht. STEHT: die Welt steht und zeigt etwas
function blickSerie({ serie = [], gegen = null, dauerS = 0 } = {}) {
    const B = BLICK_SERIE;
    const fl = serie.map(flaeche);
    const dBild = serie.slice(1).map((L, i) => bildDelta(serie[i], L));
    const fg = gegen ? flaeche(gegen) : null;
    const sig = fl.map((f) => (f ? f.sigma : "?")).join(" · ");
    const dz = dBild.map((d) => (d == null ? "?" : d)).join(" · ");
    let urteil;
    if (serie.length < 2 || fl.some((f) => !f)) urteil = "ZU KURZ";
    else if (dBild.some((d) => d != null && d >= B.uebergang) || (fl.some((f) => f.leer) && fl.some((f) => !f.leer))) urteil = "IM ÜBERGANG";
    else if (!(dauerS >= B.dauerS) && fl.every((f) => f.leer)) urteil = "ZU KURZ";
    else if (fl.every((f) => f.leer)) urteil = fg && !fg.leer ? "VERDECKT" : "LEER";
    else urteil = "STEHT";
    const grund = {
        STEHT: "die Welt steht und zeigt etwas",
        "IM ÜBERGANG": `die Welt wechselt (ΔBild ≥ ${B.uebergang} oder Fläche ↔ Welt) — das Einzelbild ist kein Befund, erneut blicken`,
        LEER: `jede Richtung eine Fläche über ${dauerS.toFixed(1)} s — die Welt zeichnet nichts (Licht oder Bild)`,
        VERDECKT: `diese Richtung zeigt stehend eine Fläche (ein Ding vor dem Auge oder freier Himmel), die Gegenrichtung die Welt (σ ${fg ? fg.sigma : "?"}) — nie das Licht`,
        "ZU KURZ": `unter ${B.dauerS} s oder ohne Daumen kein Urteil`,
    }[urteil];
    return { urteil, dBild, flaechen: fl, gegen: fg, dauerS, zeile: `SERIE ${urteil} · ${serie.length} Bilder über ${dauerS.toFixed(1)} s · ΔBild ${dz || "—"} · σ ${sig}${fg ? ` · Gegen-Blick σ ${fg.sigma}` : ""} — ${grund}` }; // prettier-ignore
}

// (platz51 A239, Koordinator 18.12.: „Seite und Welt stehen in jeder Zeit-Spalte im selben Augenblick: derselbe Bruchteil des Jahrs“)
// DIE ZEIT IM PAAR — die SEITE führt das Jahr (ihre Bilder sind zu IHRER Jahreszeit gerechnet), die Welt-Uhr folgt. Die Phase in der
// Rechnung der Welt (0 = Frühlingspunkt, bild-himmel `_saisonPhaseZu`); der Frühlingspunkt ≈ 20. März 09 h = 78,4 d nach Neujahr,
// das tropische Jahr 365,2422 d (Meeus 1998, Astronomical Algorithms Kap. 27); Band: ein Kalendertag (|Δφ|·365,2422 ≤ 1)
const JAHR_PAAR = { jahrD: 365.2422, fruehlingD: 78.4, tolTage: 1 };
const phase01 = (x) => ((x % 1) + 1) % 1;
// (rein) der Jahres-Bruchteil der EINSTELLUNG `e` (e.p, e.t) aus der Rechnung der Seite: ihr `t` (s) im Jahr ihrer Länge (`jahr`, d) ·
// ihr Tag im Jahr (1…365) · ihre Größe der Jahreszeit (achse „Jahreszeit“, 0–1, Phase der Welt) — in dieser Folge, denn die ersten
// beiden zeichnet die Seite, die dritte ist nur ihr Regler → { phase, quelle } | null (die Seite nennt kein Jahr)
function jahrDerSeite(e, kern, groessen) {
    const p = (e && e.p) || {},
        L = [].concat(Array.isArray(kern) ? kern : [], Array.isArray(groessen) ? groessen : []).filter((q) => q && typeof q.name === "string");
    const bis = (q) => (Array.isArray(q.bereich) ? +q.bereich[1] : +q.max);
    const J = L.find((q) => q.name === "jahr" && /^d$|^Tag/.test(String(q.einheit || "")) && +p.jahr > 0);
    const t = Number(e && e.t != null ? e.t : p.t);
    if (J && Number.isFinite(t)) {
        const tage = phase01(t / 86400 / +p.jahr) * +p.jahr;
        return { phase: +phase01((tage - JAHR_PAAR.fruehlingD) / +p.jahr).toFixed(6), quelle: `t ${Math.round(t)} s im Jahr von ${+p.jahr} d (Tag ${tage.toFixed(1)})` }; // prettier-ignore
    }
    const N = L.find((q) => Number.isFinite(+p[q.name]) && !/^h$|Stunde/.test(String(q.einheit || "")) && (/Tag im Jahr|Tag d\. ?J/.test(String(q.einheit || "")) || (/^(doy|tagImJahr|tag)$/.test(q.name) && Math.abs(bis(q) - 365) < 2))); // prettier-ignore
    if (N) return { phase: +phase01((+p[N.name] - 0.5 - JAHR_PAAR.fruehlingD) / JAHR_PAAR.jahrD).toFixed(6), quelle: `${N.name} ${+p[N.name]}` }; // prettier-ignore
    // die Größe der Jahreszeit: ihr Wert an der EINSTELLUNG (p), sonst der Wert, mit dem die Seite sie nennt (bodenhaut 0,75 = ihr t)
    const S = L.find((q) => q.achse === "Jahreszeit" && (Number.isFinite(+p[q.name]) || Number.isFinite(+q.wert)) && (+q.max === 1 || +q.max === 0.999 || /0\s*(–|-|\.\.|…)\s*1|^1$/.test(String(q.einheit || "")))); // prettier-ignore
    if (S) return Number.isFinite(+p[S.name]) ? { phase: +phase01(+p[S.name]).toFixed(6), quelle: `${S.name} ${+p[S.name]}` } : { phase: +phase01(+S.wert).toFixed(6), quelle: `Größe ${S.name} ${+S.wert} (ihr Wert)` }; // prettier-ignore
    return null;
}
// (rein) der Versatz der Welt-Uhr in Tagen der Welt (Y = Tage der Welt je Jahr, jahrK/normS), der die Phase `phase0` der Welt jetzt
// auf die der Seite stellt — immer vorwärts, kleiner als ein Jahr; ganze Jahre (2 a · 50 a) danach halten den Bruchteil
function zeitImPaar(phaseSeite, phase0, Y) {
    if (!Number.isFinite(phaseSeite) || !Number.isFinite(phase0) || !(Y > 0)) return 0;
    return phase01(phaseSeite - phase0) * Y;
}
// (rein) die Phase des Jahrs, die ein Schritt der Zeit am Tag `tag` trägt: die Phase der Welt am Start + die Tage seither ÷ Tage je
// Jahr (Y) — die Bühne jedes Bilds stellt GENAU sie (bis hier stellte sie „sommer“ = 0,375: nach dem ersten Bild las jeder Schritt um
// ganze Jahre Sommer, die Seite zeigte Winter, Koordinator 18.12. 11:50)
function phaseImSchritt(phase0, tag0, tag, Y) {
    if (!Number.isFinite(phase0) || !Number.isFinite(tag0) || !Number.isFinite(tag) || !(Y > 0)) return null;
    return +phase01(phase0 + (tag - tag0) / Y).toFixed(6);
}
// DER NERV DER ZEIT IM PAAR (rein, O(1)): Seite und Welt einer Spalte stehen höchstens einen Kalendertag auseinander (Band oben) —
// still im Band, sonst { abTage, haelt: false } mit Ort, Wert und Schwelle; die Welt ohne Phase (kein Jahr gesetzt) reißt beim Namen
function jahrImPaar(seite, welt) {
    if (!Number.isFinite(seite)) return { seite: null, welt, abTage: null, haelt: true };
    if (!Number.isFinite(welt)) return { seite, welt: null, abTage: null, haelt: false, grund: "die Welt trägt keine Phase des Jahrs (seasonPhase)" };
    const d = Math.abs(phase01(welt - seite + 0.5) - 0.5) * JAHR_PAAR.jahrD;
    return { seite, welt: +welt.toFixed(6), abTage: +d.toFixed(2), haelt: d <= JAHR_PAAR.tolTage };
}
// (rein) wie viele Spalten der Zeit Seite und Welt im selben Bruchteil zeigen: eine Spalte hält, wenn jedes ihrer Felder hält
function jahrSpalten(felder, zeiten) {
    const sp = (zeiten || []).map((z) => (felder || []).filter((f) => f && f.x === z && f.jahr));
    return { halten: sp.filter((s) => s.length && s.every((f) => f.jahr.haelt)).length, von: sp.length };
}
function fahrtSelbsttest() {
    const f = [];
    // DIE GÜSSE DES KNIENDEN: zwei Güsse (12 Blätter × 3, davon 2 im Blick · 4 × 5, 0 im Blick) → gelegt 56, im Blick 24; ohne Legen benannt
    {
        const z = guesseZeile({ aus: [{ g: "moos-b", werke: 8, nah: [0.04, -0.03, 0.012], gusse: [{ k: 0, D: 0.25, naehe: 0.51, budget: null, blaetter: 12, n: 3, sicht: 2 }, { k: 2, D: 1, naehe: 0.2, budget: { tri: 9 }, blaetter: 4, n: 5, sicht: 0 }] }] }); // prettier-ignore
        if (!/gelegt 56 · im Blick 24/.test(z) || !/Budget keins/.test(z) || !/Fuß -0.03 m/.test(z)) f.push(`guesseZeile: ${z}`);
        if (!/legte dort nie/.test(guesseZeile({ aus: [] })) || !/keine Güsse/.test(guesseZeile({ fehler: "x" }))) f.push("guesseZeile: leer");
    }
    // DER BODEN DES KNIENDEN: die Pose über dem Gelände 42,18 + 0,034 gegen das Bild 42,41 (Mutante „zwei Böden“) → 0 von 3; EIN Boden → 3 von 3
    {
        const zwei = kniendBoden({ boden: 42.41, augeUeberBoden: -0.2, bodenQuelle: "gesetz", imFels: true }, 3);
        const ein = kniendBoden({ boden: 42.41, augeUeberBoden: 0.03, bodenQuelle: "gesetz", imFels: false }, 3);
        if (zwei.ueber !== 0 || ein.ueber !== 3 || !/3 von 3/.test(ein.zeile) || kniendBoden(null, 3).ueber !== 0) f.push(`kniendBoden: ${zwei.zeile} | ${ein.zeile}`); // prettier-ignore
    }
    // DIE ZEIT IM PAAR: der Fluss (t = 14. Juni 06:35 im Jahr von 365,25 d) · der Tag im Jahr (felswand 201) · die Phase (moos-b 0,25)
    {
    const fl = jahrDerSeite({ p: { t: 164.274 * 86400, jahr: 365.25, tag: 24 } }, [{ name: "jahr", einheit: "d" }, { name: "tag", einheit: "h" }], [{ name: "saison", achse: "Jahreszeit", einheit: "0–1", max: 1 }]); // prettier-ignore
    const fw = jahrDerSeite({ p: { tagImJahr: 201, saison: 0.55 } }, [{ name: "tagImJahr", bereich: [1, 365] }], [{ name: "saison", achse: "Jahreszeit", max: 1 }]); // prettier-ignore
    const mo = jahrDerSeite({ p: { saison: 0.25, tag: 7 } }, [{ name: "tag", einheit: "h", max: 24 }], [{ name: "saison", achse: "Jahreszeit", einheit: "0..1", max: 1 }]); // prettier-ignore
    if (!fl || Math.abs(fl.phase - 85.874 / 365.25) > 1e-3 || !fw || Math.abs(fw.phase - (200.5 - 78.4) / 365.2422) > 1e-4 || !mo || mo.phase !== 0.25 || jahrDerSeite({ p: { t: 5024 } }, [], []) !== null || jahrDerSeite({ p: {} }, [], [{ name: "saison", achse: "Jahreszeit", einheit: "1", max: 0.999, wert: 0.75 }]).phase !== 0.75) f.push(`jahrDerSeite: ${JSON.stringify([fl, fw, mo])}`); // prettier-ignore
    // drei Spalten 0 · 2 a · 50 a in einer Welt, deren Jahr 10 Tage dauert und die jetzt im Winter steht (0,8): vorher hält 1 von 3 nur,
    // wenn sie zufällig passt (hier 0), mit dem Versatz 3 von 3
    const Y = 10, ph0 = 0.8, tage = [0, 2, 50].map((a) => a * Y);
    const spalte = (dv) => tage.map((d, i) => ({ x: [0, 2, 50][i], jahr: jahrImPaar(mo.phase, phase01(ph0 + (d + dv) / Y)) }));
    const vorher = jahrSpalten(spalte(0), [0, 2, 50]),
        nachher = jahrSpalten(spalte(zeitImPaar(mo.phase, ph0, Y)), [0, 2, 50]);
    if (vorher.halten !== 0 || nachher.halten !== 3 || nachher.von !== 3) f.push(`zeitImPaar: vorher ${vorher.halten}, nachher ${nachher.halten} von ${nachher.von}`);
    // der Nerv: Winter neben Sommer feuert (Mutante „die Welt bleibt im Winter“), zwei Stunden daneben schweigt, die Welt ohne Phase reißt
    if (jahrImPaar(0.25, 0.75).haelt || !jahrImPaar(0.25, 0.25 + 2 / 24 / 365.2422).haelt || jahrImPaar(0.25, undefined).haelt || !jahrImPaar(0.999, 0.0005).haelt) f.push("jahrImPaarHaelt: feuert nicht oder falsch"); // prettier-ignore
    }
    const a = achse("abstand=300>2:6");
    const w = schritte(a);
    if (w[0] !== 300 || w[5] !== 2 || !(w[2] > 35 && w[2] < 45)) f.push(`schritte abstand log: ${w}`);
    if (schritte(achse("regler:alter=0>1:5")).join() !== "0,0.25,0.5,0.75,1") f.push("schritte linear");
    if (achse("regler:alter=0>1:5").ziel !== "alter" || achse("takt=0>2:4").art !== "takt" || achse("jahr=0>1").art !== "stelle") f.push("achse: Art falsch");
    for (const t of ["jahr=0 1:8", "jahr=0..1:8", "jahr=0→1:8", "jahr=0,5>1:8"]) if (achse(t).n !== 8 || achse(t).bis !== 1) f.push(`achse: „${t}“ liest sich nicht (der Trenner ohne Shell-Falle)`);
    // (A241) zeit mit Einheit, hoehe im Logarithmus: 0h>24h:6 → 0 · 4,8 · … · 24 h; 2 > 9000 m: 2 · 10,8 · 57,9 · 311,1 · 1 673 · 9 000
    const z = achse("zeit=0h>24h:6");
    if (z.art !== "zeit" || z.einheit !== "h" || schritte(z).join() !== "0,4.8,9.6,14.4,19.2,24" || achse("zeit=0>3ka:4").einheit !== "ka") f.push(`achse zeit: ${JSON.stringify(z)}`); // prettier-ignore
    const hh = schritte(achse("hoehe=2>9000:6"));
    if (!achse("hoehe=2>9000:6").log || hh[0] !== 2 || hh[5] !== 9000 || Math.abs(hh[3] - 311.1) > 0.2) f.push(`schritte hoehe: ${hh}`);
    const K = { tagStunden: 24, normS: 480, jahrK: 4.8 }; // ein Jahr = 0,01 Tage der Welt (die Raffung)
    if (zeitTage(12, "h", K) !== 0.5 || zeitTage(2, "d", K) !== 2 || Math.abs(zeitTage(3, "ka", K) - 30) > 1e-9 || Math.abs(zeitTage(3600, "s", K) - 1 / 24) > 1e-12) f.push("zeitTage: die Einheiten rechnen falsch"); // prettier-ignore
    if (Math.abs(zeitUhr(22, 0.2) - (22 / 24 + 0.2 - 1)) > 1e-12 || zeitUhr(6, 3) !== 0.25 || Math.abs(zeitUhr(12, -0.75) - 0.75) > 1e-12) f.push("zeitUhr: die Stunde des Schritts rechnet falsch"); // prettier-ignore
    const ZS = zeitStationen([0, 10, 0], [0, 0, 0], 50, [5, 5.25, 5.5]);
    if (ZS.fahrt.stationen.length !== 6 || ZS.s0[2] !== 2 * (ZEIT_FAHRT.halteS + ZEIT_FAHRT.gehS) || ZS.fahrt.stationen[3].weltTag !== 5.25 || ZS.fahrt.dauer !== ZS.s0[2] + ZEIT_FAHRT.halteS) f.push(`zeitStationen: ${JSON.stringify(ZS.s0)}`); // prettier-ignore
    // die Höhe braucht (Cesium 16 px / 2 px): kniend alles, aus 9 000 m nur die Werke; wer die Schwelle fallen lässt, wartet oben auf die Nähe
    if (hoeheBraucht(2, 60, 360).join() !== "werke,boden,bauten,auge,leute" || hoeheBraucht(9000, 60, 360).join() !== "werke") f.push(`hoeheBraucht: ${hoeheBraucht(2, 60, 360)} | ${hoeheBraucht(9000, 60, 360)}`); // prettier-ignore
    if (zeitBraucht(2, 60, 360).join() !== "werke,boden,bauten,auge,leute" || zeitBraucht(9000, 60, 360).join() !== "werke,boden" || zeitBraucht(300, 60, 360).join() !== "werke,boden" || zeitBraucht(100, 60, 360).join() !== "werke,boden,bauten") f.push(`zeitBraucht: ${zeitBraucht(9000, 60, 360)} | ${zeitBraucht(300, 60, 360)}`); // prettier-ignore
    if (abstieg(["kniend", "ganz", "satellit"]).join() !== "satellit,ganz,kniend" || abstieg(["kniend", "ganz"]).join() !== "ganz,kniend") f.push(`abstieg: ${abstieg(["kniend", "ganz", "satellit"])}`); // prettier-ignore
    // die Phase je Schritt: Start 0,235, Versatz 0, 2 Jahre à 2,5 Tage → 0,235 (der Bruchteil hält); ein halbes Jahr → 0,735
    if (phaseImSchritt(0.235, 100, 105, 2.5) !== 0.235 || phaseImSchritt(0.235, 100, 101.25, 2.5) !== 0.735 || phaseImSchritt(0.2, 0, 1, 0) !== null) f.push(`phaseImSchritt: ${phaseImSchritt(0.235, 100, 105, 2.5)} | ${phaseImSchritt(0.235, 100, 101.25, 2.5)}`); // prettier-ignore
    const au = augeUeber([10, 85, -5], 9000);
    if (au[0] !== 10 || au[1] !== 9085 || !(au[2] > -5 && au[2] - -5 < 10)) f.push(`augeUeber: ${au}`);
    // die Frist ist n · 10 s: 6 Schritte tragen 60 s (der feste Deckel 30 s schnitt die Höhe nach 3 von 6)
    if (fahrtFrist(6) !== 60 || fahrtFrist(8) !== 80 || fahrtFrist(0) !== 10) f.push(`fahrtFrist: ${fahrtFrist(6)}`);
    if (fahrtFrist(3, 160) !== 68.4 || fahrtFrist(3, "x") !== 30) f.push(`fahrtFrist Bildzeit: ${fahrtFrist(3, 160)}`); // 160 ms je Bild: 30 s schnitten 2 von 3
    // Bildzeit 1 200 ms → die Fahrt endet vor der Akt-Frist, die Welt bleibt (Koordinator 18.12. 08:46: 318 s gegen 180 s, die Welt lud neu).
    // Das Modell: jeder Schritt dauert 10 s + 80 Bilder · 1,2 s, sein Bild endet spätestens an der Frist, die die Tür ihm aus dem Rest des
    // Akts gibt (bildFrist: Rest − 12 s); ein Schritt beginnt nur, wenn er passt (`schrittPasst`)
    const AKT_S = 180;
    if (fahrtFrist(3, 1200) !== 318 || fahrtFrist(3, 1200, AKT_S) !== 168 || fahrtFrist(3, 1200, 5) !== 0 || fahrtFrist(3, 160, AKT_S) !== 168 || fahrtFrist(3, 0, AKT_S, 40) !== 40 || fahrtFrist(3, 0, AKT_S, 400) !== 168) f.push(`fahrtFrist am Akt: ${fahrtFrist(3, 1200, AKT_S)} | ${fahrtFrist(3, 0, AKT_S, 400)}`); // prettier-ignore
    const fahrtAmAkt = (bildMs, n, restS) => {
        const deckel = fahrtFrist(n, bildMs, restS);
        let s = 0, i = 0; // prettier-ignore
        for (; i < n && schrittPasst(s, i, deckel); i++) s += Math.min(FAHRT.schrittS + (FAHRT.schussBilder * bildMs) / 1000, Math.max(1, restS - s - FAHRT.reserveS)); // prettier-ignore
        return { s, gefahren: i, nicht: n - i, deckel, grund: deckelGrund(fahrtFrist(n, bildMs), deckel, restS) };
    };
    const FA = fahrtAmAkt(1200, 3, AKT_S);
    if (!(FA.s < AKT_S && FA.gefahren >= 1 && FA.nicht >= 1 && /ZUG_HART_MS/.test(FA.grund || ""))) f.push(`die Fahrt bei 1 200 ms je Bild lief über die Akt-Frist: ${JSON.stringify(FA)}`); // prettier-ignore
    if (schrittPasst(0, 0, 9) || !schrittPasst(0, 0, 10) || deckelGrund(68.4, 68.4, AKT_S) !== null) f.push("schrittPasst/deckelGrund: der erste Schritt ohne Frage oder ein Grund ohne Schnitt"); // prettier-ignore
    const FB = fahrtAmAkt(160, 3, AKT_S);
    if (FB.gefahren !== 3 || FB.grund !== null) f.push(`die Fahrt bei 160 ms schnitt ohne Not: ${JSON.stringify(FB)}`);
    // (Koordinator 18.12. 11:22) der Fluss kniend: Bildzeit 90 ms, Rest 140 s, der erste Schritt 39,4 s (Boden der Ankunft) — die Schätzung
    // 51,7 s schnitt 2 a · 50 a und kostete zwei neue Reisen; im Akt fährt der Ruf alle drei Zeiten
    const fl = fahrtFrist(3, 90, 140);
    if (!schrittPasst(39.4, 1, fl) || !schrittPasst(49.4, 2, fl)) f.push(`die Schätzung schnitt den Fluss kniend nach dem ersten Schritt: Deckel ${fl} s`);
    // der Fall des Koordinators: Ziel y 60, Grund 34,67, Achse 2 m → das Auge 27,33 m über dem Grund, ohne Leute (1,8 m < 16 px)
    const HS = hoeheSchritt([200, 60, 0], 2, 34.67, 75, 360);
    if (HS.ueberGrund !== 27.33 || HS.braucht.includes("leute") || !HS.braucht.includes("boden") || HS.ort[1] !== 62) f.push(`hoeheSchritt: ${JSON.stringify(HS)}`); // prettier-ignore
    if (!hoeheSchritt([0, 1, 0], 1, 0, 75, 360).braucht.includes("leute")) f.push("hoeheSchritt: kniend am Grund fehlen die Leute");
    let ohneGrund = false;
    try { hoeheSchritt([0, 1, 0], 1, null, 75, 360); } catch { ohneGrund = true; } // prettier-ignore
    if (!ohneGrund) f.push("hoeheSchritt: ohne Grund kein Braucht — still mit der Achse weiterzurechnen ist der Bruch");
    // der Anteil der Welt des Orts (gemessen 18.12. an :4496): Kacheln ±4 · 43,2 m um 0 0, die innere Schale des fernen Rings r 800 m,
    // Rahmen 16:9 bei fov 75 → 311 m ganz, 1 673 m ≈ 17 % (der Kern in braunem Dunst), 9 000 m ≈ 1 %; die Kacheln allein bei 1 673 m ≈ 1 %
    const NAH = { x0: -172.8, x1: 216, z0: -172.8, z1: 216 }, WR = { boxen: [NAH], scheiben: [{ x: 0, z: 0, r: 800 }] }; // prettier-ignore
    const WA = [311, 1673, 9000].map((h) => weltAnteil([200, 60, 0], h, 75, 16 / 9, WR));
    const WN = weltAnteil([200, 60, 0], 1673, 75, 16 / 9, { boxen: [NAH] });
    if (WA[0] !== 1 || !(WA[1] > 0.12 && WA[1] < 0.22) || !(WA[2] < 0.02) || !(WN > 0.005 && WN < 0.03)) f.push(`weltAnteil: ${WA} · Nähe ${WN}`); // prettier-ignore
    // die Feinheit Ferne ÷ Nähe: fov 90 bei 90 m über Grund, 16:9 → der Rahmen ±160 × ±90 m liegt 1:1 auf 320 × 180 Pixeln; die Box
    // ±80 × ±40 m deckt die Kacheln 4–11 × 3–5 ganz (24). Wiese überall ≈ 1 · scharfes Viereck im Brei weit unter 1 · alles drin → kein Urteil
    let sd = 7;
    const zuf = () => ((sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648);
    const bildAus = (fn) => { const u = new Uint8Array(4 * 320 * 180); for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { const v = fn(x, y), i = 4 * (y * 320 + x); u[i] = u[i + 1] = u[i + 2] = v; u[i + 3] = 255; } return u; }; // prettier-ignore
    const MK = nahKacheln([0, 0, 0], 90, 90, 16 / 9, { boxen: [{ x0: -80, x1: 80, z0: -40, z1: 40 }] });
    const innen = (x, y) => x >= 80 && x < 240 && y >= 50 && y < 130;
    const BU = [bildAus(() => 90 + 60 * zuf()), bildAus((x, y) => (innen(x, y) ? 90 + 60 * zuf() : 120 + 0.05 * x))];
    const BF = BU.map((u) => bildFeinheit(u, 320, 180, MK)), MA = nahKacheln([0, 0, 0], 90, 90, 16 / 9, { scheiben: [{ x: 0, z: 0, r: 999 }] }); // prettier-ignore
    const BA = bildFeinheit(BU[0], 320, 180, MA), BM = bildFeinheit(BU[1], 320, 180, [MA, MK]); // alles drin urteilt nicht · zwei Masken: die kleinste, die urteilt
    if (MK.filter((k) => k === 1).length !== 24 || MK[3 * 16 + 4] !== 1 || MK[0] !== 0) f.push(`nahKacheln: ${MK.filter((k) => k === 1).length} ganz drin`); // prettier-ignore
    if (!(BF[0] > 0.85 && BF[0] < 1.3) || !(BF[1] < 0.2) || BA !== null || BM !== BF[1]) f.push(`bildFeinheit: Wiese ${BF[0]} · Viereck ${BF[1]} · alles drin ${BA} · zwei Masken ${BM}`); // prettier-ignore
    // das Urteil sieht die Kante und den Schnitt der Frist: nie „fließend“, die Zahl steht in der Zeile
    const Lg = [100, 105, 110, 115].map((v) => daumen(new Uint8Array(4 * 8 * 8).fill(v), 8, 8, [4, 2])); // ein gleichmäßiger Gang, ΔBild 5
    const fk = fahrtMass(achse("hoehe=2>9000:4"), [2, 50, 1673, 9000], Lg, [], { anteil: [1, 1, WA[1], WA[2]] });
    if (/fließend/.test(fk.zeile) || !/KANTE: die Ferne trägt \d+ % der Feinheit der Nähe bei hoehe 1673/.test(fk.zeile) || fk.kante.join() !== "2,3") f.push(`fahrtMass Kante: ${fk.zeile}`); // prettier-ignore
    const fn = fahrtMass(achse("hoehe=2>9000:6"), [2, 10.8, 57.9], Lg.slice(0, 3), [], { nicht: [311.1, 1673.4, 9000] });
    if (!/ROT: 3 von 6 Schritten nicht gefahren \(311\.1 · 1673\.4 · 9000\)/.test(fn.zeile)) f.push(`fahrtMass nicht gefahren: ${fn.zeile}`);
    const fg = fahrtMass(achse("hoehe=2>9000:4"), [2, 50, 300, 900], Lg, [], { anteil: [1, 1, 1, 0.99] });
    if (!/fließend, kein Sprung/.test(fg.zeile) || /KANTE|ROT/.test(fg.zeile)) f.push(`fahrtMass ganz: ${fg.zeile}`);
    // das Wetter: unter Regen urteilt der Anteil nicht (keine KANTE), klar gestellt urteilt er und nennt das Wort der Welt
    const fw = fahrtMass(achse("hoehe=2>9000:4"), [2, 50, 1673, 9000], Lg, [], { anteil: [1, 0.46, 0.02, 0], wetter: { welt: "rainy", bild: "rainy" } }); // prettier-ignore
    const fwk = fahrtMass(achse("hoehe=2>9000:4"), [2, 50, 1673, 9000], Lg, [], { anteil: [1, 0.46, 0.02, 0], wetter: { welt: "rainy", bild: "sunny" } }); // prettier-ignore
    if (/KANTE/.test(fw.zeile) || !/unter Wolke urteilt der Anteil der Welt nicht/.test(fw.zeile)) f.push(`fahrtMass Wolke: ${fw.zeile}`);
    if (!/KANTE/.test(fwk.zeile) || !/erbeten sunny, je Bild ungemessen/.test(fwk.zeile)) f.push(`fahrtMass klar: ${fwk.zeile}`);
    // das Wort je Bild: die Bühne stellte sunny in 4 von 4 → grün; nahm sie zweimal das foggy der Welt → ROT mit Täter, dort keine KANTE
    const fws = fahrtMass(achse("hoehe=2>9000:4"), [2, 50, 1673, 9000], Lg, [], { anteil: [1, 0.46, 0.02, 0], wetter: { welt: "foggy", bild: "sunny", bilder: ["sunny", "sunny", "sunny", "sunny"] } }); // prettier-ignore
    const fwf = fahrtMass(achse("hoehe=2>9000:4"), [2, 50, 1673, 9000], Lg, [], { anteil: [1, 0.46, 0.02, 0], wetter: { welt: "foggy", bild: "sunny", bilder: ["sunny", "foggy", "sunny", "foggy"] } }); // prettier-ignore
    if (!/stellte sunny in 4 von 4 Bildern/.test(fws.zeile) || /ROT/.test(fws.zeile)) f.push(`fahrtMass Bühne klar: ${fws.zeile}`);
    if (!/ROT: 2 von 4 Bildern ohne sunny/.test(fwf.zeile) || !/Täter: die Bühne/.test(fwf.zeile) || /KANTE[^·]*bei hoehe (50|9000)\b/.test(fwf.zeile)) f.push(`fahrtMass Bühne fremd: ${fwf.zeile}`); // prettier-ignore
    // der blinde Schritt: zwei schwarze Bilder heißen nie „fließend“, die Fahrt nennt sie
    const bl = [{ schwarz: 0.1 }, { schwarz: 0.9946 }, { rot: "sigma 1.2 < 4" }, {}].map(schrittBlind);
    const fb = fahrtMass(achse("uhr=0>3:4"), [0, 1, 2, 3], Lg, [], { blind: bl.map((warum, i) => ({ i, warum })).filter((q) => q.warum) });
    if (/fließend/.test(fb.zeile) || !/BLIND: Schritt 2 \(uhr 1\) schwarz 99\.5 % · Schritt 3/.test(fb.zeile) || fb.blind.length !== 2) f.push(`fahrtMass blind: ${fb.zeile}`); // prettier-ignore
    // S11 die Stunde über Jahre bleibt die des Starts (60 a in der Raffung = 40,3 Tage stand in der Nacht), Stunden fahren sie mit
    if (Math.abs(zeitStunde(14, "a", 40.3) - 14 / 24) > 1e-12 || Math.abs(zeitStunde(14, "ka", 3.7) - 14 / 24) > 1e-12 || Math.abs(zeitStunde(14, "h", 0.25) - 20 / 24) > 1e-12) f.push(`zeitStunde: ${zeitStunde(14, "a", 40.3)}`); // prettier-ignore
    // S11 die Felder: der Lauf 20 m breit → λ 220 m; Satellit 3 λ bei 50° in ≈ 708 m (unter dem Nebel ab 1,6 km), Ganz 1,5 λ schräg 35°
    const FP = feldPosen([0, 1, -10], [0, 0, 0], feldLaenge(20, [0, 1, -10], [0, 0, 0], 50), 50);
    if (Math.abs(FP.satellit.d - 707.7) > 1 || FP.satellit.von[1] !== FP.satellit.d || Math.abs(FP.ganz.d - 353.8) > 1 || !(FP.ganz.von[2] < -250 && FP.ganz.von[1] > 200) || FP.kniend.von[1] !== 1) f.push(`feldPosen: ${JSON.stringify(FP)}`); // prettier-ignore
    // der Bogen des Knienden (Fall 03:52): Abstand zum Ziel bleibt, +7° dreht gegen den Uhrzeiger von oben (wie einstellungGedreht), Höhe bleibt
    const KB = kniendBogen([0, 1, -10], [0, 0, 0]);
    if (KB.length !== 4 || KB.some((k) => Math.abs(Math.hypot(k.von[0], k.von[2]) - 10) > 1e-3 || k.von[1] !== 1) || !(KB[0].von[0] < -1.2 && KB[1].von[0] > 1.2) || Math.abs(KB[2].von[0] + 10 * Math.sin((14 * Math.PI) / 180)) > 1e-3) f.push(`kniendBogen: ${JSON.stringify(KB)}`); // prettier-ignore
    if (Math.abs(feldLaenge(0, [0, 0, -10], [0, 0, 0], 90) - 200) > 1e-6) f.push(`feldLaenge ohne Breite: ${feldLaenge(0, [0, 0, -10], [0, 0, 0], 90)}`);
    const KR = ["kniend-augenblick-nah.jpg", "kniend-augenblick.jpg", "ganz-jahrhunderte-15000a.jpg", "ganz-jahrhunderte-50a.jpg", "satellit-jahre-hochwasser.jpg", "typ-maeander-saat4242-ganz.jpg"]; // prettier-ignore
    const sf = [seiteFeld(KR, "kniend", "augenblick"), seiteFeld(KR, "ganz", "jahrhunderte"), seiteFeld(KR, "satellit", "jahre"), seiteFeld(KR, "satellit", "augenblick")]; // prettier-ignore
    if (sf[0].datei !== "kniend-augenblick.jpg" || sf[1].a !== 50 || sf[2].a !== FELDER.jahreA || sf[3] !== null || feldZeiten(KR).join() !== "0,2,50") f.push(`seiteFeld: ${JSON.stringify(sf)} ${feldZeiten(KR)}`); // prettier-ignore
    // der eine Rahmen: die hochkante Seite 939×1063 neben der Welt 640×360 schneidet die Welt mittig auf 318×360 (ihre
    // erste Spalte ist die 161 der Welt), die breite Seite 1280×720 neben derselben Welt bleibt, eine breitere Seite wird geschnitten
    const bildV = (W, H) => { const u8 = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) u8[4 * i] = i % W; return { W, H, u8 }; }; // prettier-ignore
    const RG1 = rahmenGleich(bildV(939, 1063), bildV(640, 360)), RG2 = rahmenGleich(bildV(1280, 720), bildV(640, 360)), RG3 = rahmenGleich(bildV(800, 360), bildV(640, 360)); // prettier-ignore
    if (RG1.iW.W !== 318 || RG1.iW.H !== 360 || RG1.iW.u8[0] !== 161 || RG1.iW.u8[4 * 318] !== 161 || RG2.schnitt !== null || RG3.iS.W !== 640 || !/^Seite/.test(RG3.schnitt || "")) f.push(`rahmenGleich: ${RG1.schnitt} · ${RG2.schnitt} · ${RG3.schnitt} · Spalte ${RG1.iW.u8[0]}`); // prettier-ignore
    // DER WEG DES BOGENS, nicht die lokale Funktion (Koordinator 18.12. 11:22): über require wie werkbank.cjs, zwei PNG von der Platte
    // (das Welt-Feld kniend·augenblick und ein hochkantes Seitenbild des Flusses, 1800×1990, im Baum getragen) durch denselben pngLesen — fehlt die Platte (frischer Baum), gehen
    // zwei kodierte PNG verschiedenen Verhältnisses denselben Weg
    {
        const FX = require(__filename), fsx = require("fs"), px = require("path"), lesePng = require("./abnahme-urteil.cjs").pngLesen; // prettier-ignore
        const wurzel = px.join(__dirname, "..", ".."), dW = px.join(wurzel, "artifacts", "werkbank", "integriere-fluss-kniend-augenblick.png"), dS = px.join(wurzel, "artifacts", "entwurf", "fluss", "_ergaenzer", "bahn-tafel.png"); // prettier-ignore
        const platte = fsx.existsSync(dW) && fsx.existsSync(dS);
        const [bS, bW] = platte ? [dS, dW].map((d) => lesePng(fsx.readFileSync(d))) : [lesePng(streifen([bildV(9, 12)], new Set(), 1)), lesePng(streifen([bildV(32, 18)], new Set(), 1))]; // prettier-ignore
        const fR = ["rahmenGleich", "feldRahmen", "feldSchluessel", "feldAusPlatte", "felderUrteil", "feldHelligkeit", "jahrSpalten", "seiteFeld", "feldZeiten", "feldPosen", "feldLaenge", "kniendBogen", "vordergrundSeite", "vordergrundUrteil", "tuerAntwort"].filter((n) => typeof FX[n] !== "function"); // prettier-ignore
        if (fR.length) f.push(`der Bogen ruft über require, was fahrt.cjs nicht ausführt: ${fR.join(", ")}`);
        else {
            const fd = FX.feldRahmen({}, bS, bW), aS = fd.iS.W / fd.iS.H, aW = fd.iW.W / fd.iW.H; // prettier-ignore
            if (Math.abs(aS / aW - 1) > 0.01 || fd.iS.H !== bS.H || fd.iW.H !== bW.H || !/^Welt/.test(fd.rahmen || "")) f.push(`feldRahmen über require (${platte ? "Platte" : "kodiert"}): Seite ${bS.W}×${bS.H} · Welt ${bW.W}×${bW.H} → ${fd.iS.W}×${fd.iS.H} · ${fd.iW.W}×${fd.iW.H} · ${fd.rahmen}`); // prettier-ignore
        }
    }
    // das Gedächtnis des Felds: gleicher Schlüssel und Bild da → ganz aus der Platte; ein Feld fremder Pose oder ohne Bild → der Bogen fährt
    {
        const K = feldSchluessel("3a09da53b7", null, "fluss", "kniend", { von: "1,2,3" }), K2 = feldSchluessel("3a09da53b7", null, "fluss", "kniend", { von: "1,2,4" }); // prettier-ignore
        const lies = (sch, da) => (j) => ({ m: { schluessel: sch, s: { x: [0, 2, 50][j], s: 4 } }, da: da || j !== 1, datei: `f${j}.png`, um: 1 }); // prettier-ignore
        const ganz = feldAusPlatte(K, [0, 2, 50], lies(K, true)), fremd = feldAusPlatte(K, [0, 2, 50], lies(K2, true)), loch = feldAusPlatte(K, [0, 2, 50], lies(K)); // prettier-ignore
        if (!ganz || ganz.length !== 3 || ganz[2].datei !== "f2.png" || !ganz[0].ausPlatte || fremd || loch || feldSchluessel("", null, "fluss", "kniend", {}) !== null || K === K2) f.push(`feldAusPlatte: ganz ${ganz && ganz.length} · fremd ${!!fremd} · loch ${!!loch}`); // prettier-ignore
        // abstieg19 (12:50): derselbe Kopf und dieselbe Pose, aber ein fremder Tausch auf tuer-wege lebt — der Schlüssel ist ein anderer
        const akt = { tuer: { kopf: "1ac8c95655", code: "03f4efd6cacd" }, tausch: [] };
        const T0 = feldTuerStand(akt, {}), T1 = feldTuerStand(akt, { wege: { fremd: [{ datei: "scripts/lib/tuer-wege.cjs", sha: "ab12" }] } }), T2 = feldTuerStand({ tuer: { kopf: "1ac8c95655", code: "aa" } }, {}); // prettier-ignore
        const T3 = feldTuerStand(Object.assign({}, akt, { tausch: [{ nr: 7, datei: "samen-core.js", blob: "cd34" }] }), {});
        const KT = (t) => feldSchluessel("3a09da53b7", null, "fluss", "kniend", { von: "1,2,3" }, t);
        if (!T0 || new Set([T0, T1, T2, T3].map(KT)).size !== 4 || feldTuerStand({ tuer: {} }, {}) !== null || KT(T0) !== KT(feldTuerStand(akt, null))) f.push(`feldTuerStand: ${JSON.stringify([T0, T1, T2, T3])}`); // prettier-ignore
        // das Feld aus der Platte ist älter als der Lauf und zählt (sein Schlüssel trug jede Eingabe), das gefahrene alte nicht
        const FP = felderUrteil([{ raum: "kniend", zeit: "augenblick", seite: "a", welt: "b", um: 5, ausPlatte: true }, { raum: "ganz", zeit: "augenblick", seite: "a", welt: "b", um: 5 }], 9); // prettier-ignore
        if (FP.n !== 1 || FP.rot.length !== 1 || !/^ganz/.test(FP.rot[0])) f.push(`felderUrteil Platte: ${JSON.stringify(FP.rot)}`);
    }
    // der Nerv der Felder: ohne Seite, ohne Welt, älter als der Lauf oder ROT der Tür zählt nie — provoziert feuert er, sonst still
    const FU = felderUrteil([{ raum: "kniend", zeit: "augenblick", seite: "a", welt: "b", um: 10 }, { raum: "ganz", zeit: "jahre", seite: "a", welt: "b", um: 5 }, { raum: "satellit", zeit: "jahre", seite: null, welt: "b", um: 10 }, { raum: "ganz", zeit: "augenblick", seite: "a", welt: "b", um: 10, rot: "Blickziel verdeckt" }], 9); // prettier-ignore
    if (FU.n !== 1 || FU.rot.length !== 3 || !/älter als der Lauf/.test(FU.rot[0]) || FU.von !== 9) f.push(`felderUrteil: ${JSON.stringify(FU.rot)}`);
    // die zwei falschen Grünen des Bogens 03:20: das dunkle Ankunftsbild (Luma 57,1 gegen Seite 122,5 und Geschwister ≈ 129) und das
    // Feld ohne Bild der Seite — beide rot beim Namen, das helle Geschwister bleibt im Paar; ein Feld im Rahmen der Stufe bleibt still
    const bel = (s, w) => (s > 0 && w < 0.5 * s ? `ROT Belichtung: das Welt-Bild trägt Luma ${w}, unter der Hälfte von bild.jpg (${s})` : ""); // prettier-ignore
    const FH = feldHelligkeit([{ raum: "kniend", zeit: "augenblick", lumaW: 57.1, lumaS: 122.5 }, { raum: "kniend", zeit: "jahre", lumaW: 130, lumaS: null, seiteFehlt: "die Welt reicht es nicht (404)" }, { raum: "kniend", zeit: "jahrhunderte", lumaW: 128, lumaS: 120 }, { raum: "ganz", zeit: "augenblick", lumaW: 90, lumaS: 100 }, { raum: "ganz", zeit: "jahre", lumaW: 150, lumaS: 140 }].map((x) => Object.assign({ seite: "a", welt: "b", um: 10 }, x)), bel); // prettier-ignore
    const FHU = felderUrteil(FH, 9), FHr = FHU.rot.join(" | "); // prettier-ignore
    if (FHU.n !== 3 || FHU.rot.length !== 2 || !/kniend·augenblick: .*Luma 57\.1.*122\.5.*Geschwister ab \(129\)/.test(FHr) || !/kniend·jahre: das Bild der Seite steht nicht/.test(FHr)) f.push(`feldHelligkeit: ${FHU.n} im Paar · ${FHr}`); // prettier-ignore
    const bg = bogen([[{ W: 2, H: 2, u8: new Uint8Array(16).fill(200) }, null], [null]], new Set(["1:0"]), 10);
    if (bg.readUInt32BE(16) !== 6 + 2 * (18 + 6) || bg.readUInt32BE(20) !== 6 + 2 * (10 + 6)) f.push(`bogen: ${bg.readUInt32BE(16)}×${bg.readUInt32BE(20)}`); // prettier-ignore
    // beschriftet: Zeile „AB“ (2 Zeichen × 6 Punkte + 2 Ränder) links, Spalte und Paar oben (je 9 Punkte + Rand) — beide Hälften gleich breit
    const bgS = bogen([[null, { W: 4, H: 2, u8: new Uint8Array(32).fill(90) }]], new Set(), 80, { zeilen: ["AB"], spalten: ["X"], paar: ["S", "W"] }); // prettier-ignore
    if (bgS.readUInt32BE(16) !== 12 + 12 + 6 + 2 * (142 + 6) || bgS.readUInt32BE(20) !== 9 + 9 + 6 + 6 + 86) f.push(`bogen beschriftet: ${bgS.readUInt32BE(16)}×${bgS.readUInt32BE(20)}`); // prettier-ignore
    // die Inschrift (zwei Zeilen) steht im Rand unter der Kachel: die Reihe wächst um 2 × 9 + 4 Punkte, das Bild bleibt ganz
    const bgI = bogen([[{ W: 4, H: 2, u8: new Uint8Array(32).fill(90) }]], new Set(), 80, { inschrift: { "0:0": "a\nb" } }); // prettier-ignore
    if (bgI.readUInt32BE(20) !== 6 + 80 + 6 + 22) f.push(`bogen Inschrift im Rand: Höhe ${bgI.readUInt32BE(20)}`);
    for (const t of ["abstand=0>2:4", "x=1>1:4", "x=0>1:30", "x", "zeit=0>24:6", "zeit=0d>24h:6", "hoehe=0>9000:6", "abstand=2h>9:3"]) {
        try {
            achse(t);
            f.push(`achse „${t}“ nimmt an`);
        } catch {}
    }
    const o = ortImAbstand([0, 0, 10], [0, 0, 0], 2);
    if (o.join() !== "0,0,2") f.push(`ortImAbstand: ${o}`);
    // die Serie, die fließt, und die, die einmal springt (Kitz → Hirsch: der Leib wechselt die Stufe zwischen 0,4 und 0,6)
    if (sprung([1, 1.2, 0.9, 1.1, 1]).spruenge.length) f.push("sprung: die fließende Reihe springt");
    const s = sprung([1, 1.2, 14, 1.1, 0.9], FAHRT.bodenBild);
    if (s.spruenge.join() !== "2" || !(s.m[2] > 3.5)) f.push(`sprung: ${JSON.stringify(s)}`);
    if (sprung([0, 0, 0, 5, 0]).spruenge.join() !== "3") f.push("sprung bei MAD 0 verpasst");
    if (sprung([0.5, 0.5, 1.6, 0.5], FAHRT.bodenBild).spruenge.length) f.push("sprung unter dem Boden des Bilds");
    if (sprung([1, 2]).spruenge.length || sprung([1, 2]).median !== null) f.push("zwei Übergänge urteilen");
    // das Wachstum fließt (gemessen 8.12., Kitz → Hirsch je 0,2 Jahre): viel, dann immer weniger — kein Sprung
    const wuchs = [0.632, 0.269, 0.11, 0.064, 0.027];
    if (sprung(wuchs).spruenge.length) f.push(`sprung: das Wachstum springt (${JSON.stringify(sprung(wuchs).m)})`);
    if (sprung([2, 4, 8, 40, 32]).spruenge.join() !== "3") f.push(`sprung im Gang verpasst: ${JSON.stringify(sprung([2, 4, 8, 40, 32]))}`);
    // die MUTANTEN: das Mittel statt des Medians (der Ausreißer zieht das Maß, der Sprung verschwindet) und der Median ohne Gang (das
    // Wachstum springt) — der Test sieht beide
    const mut = (d) => { const mu = d.reduce((p, q) => p + q, 0) / d.length, sd = Math.sqrt(d.reduce((p, q) => p + (q - mu) ** 2, 0) / d.length); return d.map((x) => (x - mu) / sd).filter((z) => z > 3.5).length; }; // prettier-ignore
    if (mut([1, 1.2, 14, 1.1, 0.9]) !== 0) f.push("MUTANTE (Mittel und σ) sieht den Sprung — der Test prüft den Median nicht");
    const ohneGang = (d) => { const md = median(d), mad = median(d.map((x) => Math.abs(x - md))); return d.filter((x) => (FAHRT.k * (x - md)) / mad > FAHRT.grenze).length; }; // prettier-ignore
    if (!ohneGang(wuchs)) f.push("MUTANTE (Median ohne Gang) lässt das Wachstum fließen — der Fall prüft den Gang nicht");
    const L1 = daumen(new Uint8Array(4 * 8 * 8).fill(100), 8, 8, [4, 2]);
    const L2 = daumen(new Uint8Array(4 * 8 * 8).fill(110), 8, 8, [4, 2]);
    if (bildDelta(L1, L2) !== 10) f.push(`bildDelta: ${bildDelta(L1, L2)}`);
    const fm = fahrtMass(achse("regler:alter=0>1:6"), [0, 0.2, 0.4, 0.6, 0.8, 1], [L1, L1, L1, L2, L2, L2], [{ dreiecke: 10 }, { dreiecke: 10 }, { dreiecke: 10 }, { dreiecke: 900 }, { dreiecke: 900 }, { dreiecke: 900 }]); // prettier-ignore
    if (fm.spruenge.length !== 2 || !/SPRUNG/.test(fm.zeile) || !/0\.4 → 0\.6/.test(fm.zeile)) f.push(`fahrtMass: ${fm.zeile}`);
    // die stumme Achse (das Tempo am stehenden Wolf): jedes ΔBild unter dem Boden heißt STUMM, nie „fließend“
    const L3 = daumen(new Uint8Array(4 * 8 * 8).fill(101), 8, 8, [4, 2]);
    const st = fahrtMass(achse("regler:tempo=0>3:4"), [0, 1, 2, 3], [L1, L3, L1, L3]);
    if (!st.stumm || !/STUMM/.test(st.zeile) || /fließend/.test(st.zeile) || fm.stumm) f.push(`die stumme Achse: ${st.zeile}`);
    const p = streifen([{ W: 2, H: 2, u8: new Uint8Array(16).fill(200) }, null], new Set([0]), 10);
    const b = require("./abnahme-urteil.cjs").pngLesen(p);
    if (!(b.W > 20 && b.H === 22) || b.u8[4 * (6 * b.W + 6)] !== 240) f.push(`streifen: ${b.W}×${b.H}, Rand ${b.u8[4 * (6 * b.W + 6)]}`);
    // DER BLICK ALS SERIE (platz7 9.12.): die Fälle der OMEN — die braune Fläche stehend, Gegen-Blick Welt → VERDECKT; jede Richtung
    // Fläche → LEER; Fläche ↔ Welt → IM ÜBERGANG; die Welt → STEHT; schwarz zu 98 % (blackdetect) ist eine Fläche; unter 2 s kein Urteil
    const flach = (v, n = 64 * 36) => Float32Array.from({ length: n }, (_, i) => v + ((i * 7) % 5) * 0.5); // σ ≈ 0,7 wie an der OMEN
    const welt = (n = 64 * 36) => Float32Array.from({ length: n }, (_, i) => (i % 64 < 32 ? 10 : 120) + ((i * 13) % 17)); // σ ≈ 55
    const fall = (soll, a) => { const u = blickSerie(a); if (u.urteil !== soll) f.push(`blickSerie: ${soll} erwartet, ${u.zeile}`); }; // prettier-ignore
    fall("VERDECKT", { serie: [flach(27), flach(27), flach(27)], gegen: welt(), dauerS: 3 });
    fall("LEER", { serie: [flach(27), flach(27), flach(27)], gegen: flach(26), dauerS: 3 });
    fall("LEER", { serie: [flach(3), flach(3), flach(3)], gegen: null, dauerS: 3 });
    fall("IM ÜBERGANG", { serie: [flach(27), welt(), welt()], gegen: null, dauerS: 3 });
    fall("STEHT", { serie: [welt(), welt(), welt()], gegen: null, dauerS: 3 });
    fall("ZU KURZ", { serie: [flach(27), flach(27), flach(27)], gegen: welt(), dauerS: 0.5 });
    // die Nacht ist keine Fläche: Sterne auf 1,3 % der Pixel, 98,7 % unter pix_th (blackdetect nennte sie schwarz) — σ 22 trägt sie
    const sw = Float32Array.from({ length: 2304 }, (_, i) => (i < 30 ? 200 : 4));
    if (flaeche(sw).leer || flaeche(sw).schwarz < 0.98) f.push(`flaeche: die Sternennacht ist eine Fläche (${JSON.stringify(flaeche(sw))})`);
    if (!flaeche(new Float32Array(2304)).leer) f.push("flaeche: das schwarze Bild ist keine Fläche");
    if (flaeche(welt()).leer) f.push("flaeche: die Welt ist eine Fläche");
    // DIE GEZEIT (A59): am 8-min-Tag sind 6,21 h der Gezeit 124,2 s Welt-Uhr; das Hochwasser einer M2-Welle mit Hochwasser bei 3 h
    // liegt bei 3 h (5-cm-Stufen, 1,5 m Amplitude); rückwärts wirft; die MUTANTE „Index statt Stunde“ fällt
    const K8 = { tagS: 480, tagStunden: 24 };
    if (Math.abs(gezeitSprungS(6.21, K8) - 124.2) > 1e-9) f.push(`gezeitSprungS: ${gezeitSprungS(6.21, K8)} s statt 124,2`);
    try {
        gezeitSprungS(-1, K8);
        f.push("gezeitSprungS: rückwärts nimmt an");
    } catch {}
    const dh = GEZEIT_FAHRT.dh;
    const kM2 = Array.from({ length: Math.ceil(GEZEIT_FAHRT.periodeH / dh) }, (_, i) => Math.round((1.5 * Math.cos((2 * Math.PI * (i * dh - 3)) / GEZEIT_FAHRT.periodeH)) / 0.05)); // prettier-ignore
    const h = gezeitHochH(kM2);
    if (Math.abs(h - 3) > 0.1) f.push(`gezeitHochH: ${h} h statt 3`);
    const ebbe = kM2[Math.round((h + GEZEIT_FAHRT.periodeH / 2) / dh) % kM2.length];
    if (Math.abs(kM2[Math.round(h / dh)] - ebbe) * 0.05 < 2.9) f.push(`gezeit: Flut gegen Ebbe ${kM2[Math.round(h / dh)]} → ${ebbe} Stufen, unter 2 × 1,45 m`);
    if (Math.abs(kM2.indexOf(Math.max(...kM2)) - 3) < 0.1) f.push("MUTANTE Index statt Stunde fällt nicht");
    // DER VORDERGRUND DER SEITE: flacher Grund, Auge 0,85 m, Ziel 90 m → die unteren 7 von 18 Zeilen (≈ 39 %); tiefer Grund → 0
    const vF = vordergrundSeite(() => 0, [0, 0.85, 0], [90, 0.4, 0], 62).anteil, v0 = vordergrundSeite(() => -5, [0, 0.85, 0], [90, 0.4, 0], 62).anteil; // prettier-ignore
    if (!(vF > 0.33 && vF < 0.45)) f.push(`vordergrundSeite: flacher Grund ${vF} statt ≈ 0,39`);
    if (v0 !== 0) f.push(`vordergrundSeite: Grund unter Auge − 1 m zählt (${v0})`);
    const gr = "Vordergrund 40.6 % näher als 8 m (der halbe Ziel-Abstand): Gelände 40.6 % · Merkmale 2 von 6";
    const uR = vordergrundUrteil(gr, 0.215), uF = vordergrundUrteil(gr, 0.35); // prettier-ignore
    if (uR.faellt || !/die Seite 21\.5 %/.test(uR.rot)) f.push(`vordergrundUrteil: Welt 40,6 % gegen Seite 21,5 % fällt (${JSON.stringify(uR)})`); // prettier-ignore
    if (!uF.faellt || uF.rot !== "Merkmale 2 von 6") f.push(`vordergrundUrteil: Welt 40,6 % gegen Seite 35 % bleibt (${JSON.stringify(uF)})`); // prettier-ignore
    if (vordergrundUrteil("Vordergrund 43.0 % näher als 8 m: Gelände", 0.35).faellt !== true) f.push("MUTANTE ohne Weber-Band: Welt 43 % gegen Seite 35 % bleibt rot"); // prettier-ignore
    if (vordergrundUrteil("Merkmale 2 von 6", 0.1).rot !== "Merkmale 2 von 6") f.push("vordergrundUrteil: ein ROT ohne Vordergrund ändert sich"); // prettier-ignore
    // das Warten beim Namen: 23,7 s mit 15,2 s Boden und Bauten bis 4,1 s → Täter boden; ohne Boden die Stufe mit ihrem Halter
    const wB = schrittWarten({ s: 23.7, zeit: { ms: 900 }, boden: { wartS: 15.2, offen0: 40, offen: 15 }, ankunft: { s: { bauten: 4.1, auge: 1 }, taeter: { bauten: "siedlung" }, offen: { bauten: 2 }, grund: "still" } }); // prettier-ignore
    if (!/^boden 15\.2 s/.test(wB.taeter) || wB.restS !== 3.5 || !/Kacheln 40 → 15/.test(wB.zeile)) f.push(`schrittWarten: Boden 15,2 s ist nicht der Täter (${wB.zeile})`); // prettier-ignore
    const wA = schrittWarten({ s: 12, boden: { wartS: 0.4 }, ankunft: { s: { wald: 9.5 }, taeter: { wald: "pflanzung.gesetzt" } } }); // prettier-ignore
    if (wA.taeter !== "ankunft wald 9.5 s — pflanzung.gesetzt") f.push(`schrittWarten: der Wald hielt 9,5 s ohne Namen (${wA.taeter})`); // prettier-ignore
    if (!/^rest 4 s/.test(schrittWarten({ s: 4 }).taeter)) f.push("schrittWarten: ohne Ankunft fällt der Schritt nicht in den Rest");
    // das schwarze Feld (satellit·jahrhunderte 18.12.): die Frist mit Geschichte 1 von 32 und 12,7 s Welt-Rechnung ist der Täter, nie der Wald
    const wS = schrittWarten({ s: 25.3, schwarz: 1, frist: "an der Frist des Schusses: Erst-Zeichnung offen 0 · Geschichte 1 von 32 Bildern (die Welt rechnet 12693 ms für den Schuss)", ankunft: { s: { wald: 1.1 }, taeter: { wald: "Plan 400 Zellen" } } }); // prettier-ignore
    if (!/^bild 12\.7 s — ein Bild nach dem Sprung rechnet 12\.7 s, Geschichte 1 von 32/.test(wS.taeter)) f.push(`schrittWarten: das schwarze Feld nennt nicht die Frist (${wS.taeter})`); // prettier-ignore
    if (!/Erst-Zeichnung: 2 Stoffe/.test(schrittWarten({ s: 20, frist: "Erst-Zeichnung offen 2 · Geschichte 1 von 32 Bildern (die Welt rechnet 12859 ms für den Schuss)" }).taeter)) f.push("schrittWarten: offene Erst-Zeichnung ohne Namen"); // prettier-ignore
    if (schrittWarten({ s: 5, frist: "Erst-Zeichnung offen 0 · Geschichte 30 von 32 Bildern (die Welt rechnet 4000 ms für den Schuss)" }).bildS !== 0) f.push("MUTANTE: eine volle Geschichte wird zum Täter"); // prettier-ignore
    // die Antwort der Tür (:4496 18.12.: 0 von 9, „kein Schritt“ ohne Grund): der gebrochene Schritt, die Schau, der Deckel, das Schweigen
    const tA = tuerAntwort({ fahrt: { schritte: [{ x: 0, raum: "kniend", fehler: "F.schrittWarten is not a function" }], nichtGefahren: [], s: 9 }, amOrt: {} }, 1, "ganz"); // prettier-ignore
    if (!/^Ruf 1: Schritt 0 a kniend brach: F\.schrittWarten is not a function$/.test(tA)) f.push(`tuerAntwort: der gebrochene Schritt fehlt (${tA})`); // prettier-ignore
    if (!/Schau die Tür schwieg · Heimkehr/.test(tuerAntwort({ fahrt: { schritte: [] }, schau: { fehler: "die Tür schwieg", zurueckRot: { m: 3 } } }, 2, "satellit"))) f.push("tuerAntwort: die Schau steht ohne Wort"); // prettier-ignore
    if (!/der Deckel 180 s schnitt 50 a nach 171 s/.test(tuerAntwort({ fahrt: { schritte: [], nichtGefahren: [50], deckelS: 180, s: 171 } }, 1))) f.push("tuerAntwort: der Schnitt des Deckels fehlt");
    if (!/schnitt 50 a ganz · 50 a satellit nach/.test(tuerAntwort({ fahrt: { schritte: [], nichtGefahren: ["50 a ganz", "50 a satellit"], deckelS: 180, s: 171 } }, 1))) f.push("tuerAntwort: der Deckel nennt mit Augen Zeit und Raum"); // prettier-ignore
    // das leere Feld der Jahre (:4496 01:29, σ 7,5 gegen 26,6) trägt nicht, das volle (33,1 gegen 32,7) trägt; ohne Maß kein Urteil
    if (feldTraegt({ sigma: 26.6 }, { sigma: 7.5 }).traegt !== false) f.push("MUTANTE: das leere Feld der Jahre trägt");
    if (feldTraegt({ sigma: 32.7 }, { sigma: 33.1 }).traegt !== true) f.push("feldTraegt: das volle Feld trägt nicht");
    if (feldTraegt(null, { sigma: 7.5 }).traegt !== null) f.push("feldTraegt: ohne Augenblick ein Urteil");
    if (!/keine Fahrt in der Antwort \(amOrt\)/.test(tuerAntwort({ amOrt: {} }, 1))) f.push("tuerAntwort: eine Antwort ohne Fahrt schweigt");
    if (!/3 Schritte, 0 mit Bild für satellit, kein Fehler/.test(tuerAntwort({ fahrt: { schritte: [{ raum: "kniend", datei: "a" }, { raum: "ganz", datei: "b" }, { raum: "ganz", datei: "c" }] } }, 1, "satellit"))) f.push("tuerAntwort: ein leerer Raum ohne Fehler schweigt"); // prettier-ignore
    if (tuerAntwort({ fahrt: { schritte: [{ raum: "ganz", datei: "b" }] } }, 1, "ganz") !== "") f.push("MUTANTE: ein getragener Raum meldet einen Grund");
    // der Stillstand des Bodens (kniend·jahre): 22,1 s bei 8 Kacheln, DANACH die Ankunft boden 9,8 s — 32,3 s = 22,1 + 9,8 + 0,4
    const wT = schrittWarten({ s: 32.3, abnahme: "ABNAHME ROT [bild: der Boden im Blick hat nach 22.1 s noch 8 offene Kacheln (vorher 9, 0 Kacheln/s; 10 s ohne Fall", ankunft: { s: { boden: 9.8 } } }); // prettier-ignore
    if (!/^boden 22\.1 s — Boden steht nach 22\.1 s bei 8 Kacheln \(vorher 9, 0\/s\)/.test(wT.taeter) || wT.restS !== 0.4) f.push(`schrittWarten: der Boden-Stillstand fehlt (${wT.zeile})`); // prettier-ignore
    // der Fall des Koordinators (18.12. 09:13, :4496): 154,1 s = Boden 22,1 + Ankunft boden 127,9 + Rest — der Rest ≤ 5 s, Täter die Ankunft
    const wK = schrittWarten({ s: 154.1, boden: { wartS: 22.1 }, rot: "bild: der Boden im Blick hat nach 22.1 s noch 604 offene Kacheln (vorher 4097, 158.1 Kacheln/s; 10 s ohne Fall", ankunft: { s: { boden: 127.9, werke: 127.9 }, taeter: { boden: "Wege-Karte im Gang" }, offen: { boden: 240, werke: 1 }, grund: "grenze" } }); // prettier-ignore
    if (!(wK.restS <= 5) || !/^ankunft boden 127\.9 s — Wege-Karte/.test(wK.taeter)) f.push(`MUTANTE: der Stillstand strich die Ankunft, der Rest trug sie (${wK.zeile})`); // prettier-ignore
    // DIE FRIST DES SCHRITTS: der Boden fällt Kachel um Kachel (die Ankunft „steht“ nie), sie wartet bis an ihre Kappe = bildFrist(Rest)
    // − 12 s. Mit der Frist des Akts als Kappe aß der erste Schritt den Deckel (Mutante), mit `schrittBis` fahren alle drei
    const fahrtRiesel = (mitBis) => {
        const [deckel, n, boden, schuss] = [105.7, 3, 22.1, 0.7];
        let s = 0, i = 0; // prettier-ignore
        for (; i < n && schrittPasst(s, i, deckel); i++) {
            const bisS = mitBis ? (schrittBis(0, deckel, i, n, s * 1000) / 1000) - s : AKT_S - s; // prettier-ignore
            // wie tuer-wege bildFrist nach dem Boden: Kappe = min(Akt-Rest − 12 s Reserve, Frist des Schritts − 8 s Schuss)
            const kappe = Math.min(Math.max(1, AKT_S - s - boden - 12), mitBis ? Math.max(1, bisS - boden - 8) : Infinity); // prettier-ignore
            const q = boden + kappe + schuss;
            if (mitBis && schrittFristRiss(q, s * 1000 + bisS * 1000, s * 1000)) return { i, s, riss: true };
            s += q;
        }
        return { i, s: +s.toFixed(1), riss: false };
    };
    const [R1, R0] = [fahrtRiesel(true), fahrtRiesel(false)];
    if (R1.i !== 3 || R1.riss || !(R1.s <= 105.7 + FAHRT.reserveS) || R0.i !== 1) f.push(`MUTANTE „die Ankunft wartet bis an die Frist des Akts, ein Schritt isst die Fahrt“: mit Frist ${JSON.stringify(R1)} · ohne ${JSON.stringify(R0)}`); // prettier-ignore
    if (schrittBis(0, 90, 0, 3, 0) !== 30000 || schrittBis(0, 90, 2, 3, 80000) !== 90000 || schrittBis(0, 10, 1, 3, 20000) !== 20000) f.push(`schrittBis: ${schrittBis(0, 90, 0, 3, 0)}`); // prettier-ignore
    if (schrittFristRiss(20, 30000, 0) !== null || !/riss: 154\.1 s gegen 35\.2 s/.test(schrittFristRiss(154.1, 35200, 0) || "")) f.push("NERV schrittFristRiss: still am Bruch oder laut ohne ihn"); // prettier-ignore
    return f;
}

module.exports = { guesseZeile, kniendBoden, schrittBlind, kachelKontrast, nahKacheln, bildFeinheit, BLICK_SERIE, flaeche, blickSerie, FAHRT, GEZEIT_FAHRT, gezeitSprungS, gezeitHochH, achse, zeitTage, zeitUhr, zeitStunde, ZEIT_FAHRT, zeitStationen, HOEHE_BRAUCHT, hoeheBraucht, zeitBraucht, ABSTIEG, abstieg, phaseImSchritt, augeUeber, fahrtFrist, schrittPasst, schrittBis, schrittFristRiss, deckelGrund, hoeheSchritt, weltAnteil, FELDER, feldLaenge, feldPosen, KNIEND_BOGEN, kniendBogen, seiteFeld, feldZeiten, felderUrteil, rahmenGleich, feldRahmen, feldSchluessel, feldTuerStand, feldAusPlatte, BLENDE, feldHelligkeit, JAHR_PAAR, jahrDerSeite, zeitImPaar, jahrImPaar, jahrSpalten, VORDERGRUND, vordergrundSeite, vordergrundUrteil, WARTEN_HALTER, schrittWarten, tuerAntwort, FELD_TRAEGT, feldTraegt, schritte, ortImAbstand, daumen, bildDelta, sprung, fahrtMass, streifen, bogen, pngRgb, fahrtSelbsttest };
