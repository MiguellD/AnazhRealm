"use strict";
// werkbank-ankunft-still-selbsttest.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): ankunftStillSelbsttest · bildUrteil · umzugEndeSelbsttest · weltHeilen · zugOhneRufer · ANKUNFT_STILL · tauschAbsage · tauschLadungNerv · tauschAbsageSelbsttest
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { BILD_PULS, TREPPE, schwarzUrteil } = WERKBANK_NAMEN; // prettier-ignore

// DIE REGUNG IST DER FORTSCHRITT DER ANKUNFT (rein, werkbank1): aus der rohen Antwort der Seite die Unterschrift ihres Fortschritts
// (`regt`: Abrufe · Globale · DOMContentLoaded · Geometrien · Texturen · Logbuch · Grund, Stufen und Meistes der Ankunft — nie ihre
// Sekunden, die liefen auch an einer hängenden Seite) und das Urteil über den Motor: THREE fehlt erst nach DOMContentLoaded
// (`gebrochen`), davor lädt die Seite ihre Bücher (`nein`, die Frist der Regung). Mutante „readyState statt DOMContentLoaded“:
// GTX 4490 6.12. 16:10:45 — der Neu-Lade-Akt endete an seiner Frist von 60 s, die Seite lud ihre 110 Bücher noch (Haupt-Faden 42,8 s),
// der Schlag las „THREE fehlt“ und lud die ankommende Welt neu (Heilung 7)
function pulsSeite(s) {
    if (!s) return s;
    const a = s.ankunft;
    const regt = [s.abrufe, s.globale, s.dcl ? 1 : 0, s.geo, s.tex, s.logN, s.logLetzte, a ? `${a.grund || ""}~${JSON.stringify(a.stufen || {})}~${JSON.stringify(a.max || {})}` : ""].join("|"); // prettier-ignore
    if (!s.ohneThree) return { ...s, regt };
    return s.dcl ? { ...s, regt, gebrochen: "THREE fehlt nach DOMContentLoaded (vendor/three-bootstrap.js lud nicht oder warf)" } : { ...s, regt, nein: "die Seite lädt ihre Bücher (vor DOMContentLoaded, THREE kommt mit dem Modul)" }; // prettier-ignore
}
// `bildUrteil(vor, s, z)` → { stand, tot, ruht, bild }: `vor` der Stand des letzten Schlags (null beim ersten), `s` die Antwort der
// Seite (null: keine binnen `evalMs`), `z` = { jetzt, ruht } (ruht: der Grund der gewollten Ruhe oder null)
function bildUrteil(vor, s, z) {
    const P = BILD_PULS, j = z.jetzt, sek = (ms) => Math.round(ms / 1000); // prettier-ignore
    const v = vor || { herkunft: null, bilder: null, seit: j, antwort: j, lade: null, leer: null };
    const bild = (n, tot) => ({ bilder: n.bilder, rufe: s && s.rufe != null ? s.rufe : null, seitS: sek(j - n.seit), lade: n.lade ? sek(j - n.lade) : null, tot }); // prettier-ignore
    if (z.ruht) {
        const n = { ...v, herkunft: s ? s.herkunft : v.herkunft, bilder: s ? s.bilder : v.bilder, seit: j, antwort: j, lade: null, leer: null }; // prettier-ignore
        return { stand: n, tot: null, ruht: z.ruht, bild: { ...bild(n, null), ruht: z.ruht } };
    }
    if (!s) {
        // DIE STUMME SEITE, DIE LÄDT (Koordinator 5.12., OMEN 4851 00:45: Nami lud nach dem Umstellen, der Haupt-Faden stand 22 s, der
        // Schlag lud sie neu): sagte die Seite zuletzt „ich lade“ (`v.lade`) oder endete eben ein Akt, der die Welt änderte (`z.aktEnde`:
        // Umstellen, Neu-Laden, Tausch, Heilung — die Tür weiß es selbst), gilt für ihr Schweigen die Frist des Ladens, nicht die des Bilds
        // (werkbank1) und die Ankunft, die noch nicht steht (`v.ankommt`): sie hält den Haupt-Faden auf der 1050 länger als 20 s
        const laedt = v.lade != null || v.ankommt || (z.aktEnde != null && v.antwort - z.aktEnde < P.ladeMs); // ihre letzte Antwort fiel ins Laden
        const frist = laedt ? Math.max(P.ladeMs, (z.tempo != null ? z.tempo : P.tempo) * (v.luecke || 0)) : P.standMs;
        const tot = j - v.antwort >= frist ? `die Seite antwortet seit ${sek(j - v.antwort)} s nicht (der Haupt-Faden steht${laedt ? `, Frist des Ladens ${sek(frist)} s` : ""})` : null; // prettier-ignore
        return { stand: v, tot, ruht: null, bild: bild(v, tot) };
    }
    const neu = s.herkunft !== v.herkunft;
    const lief = neu || (Number.isFinite(s.bilder) && s.bilder > v.bilder);
    const n = { herkunft: s.herkunft, bilder: s.bilder, antwort: j, seit: lief ? j : v.seit, lade: null, leer: neu ? null : v.leer, regt: s.regt, regung: null }; // prettier-ignore
    if (s.verloren) return { stand: n, tot: "das Gerät der GPU ist verloren (device lost) — kein Bild kommt mehr", ruht: null, bild: bild(n, "device lost") }; // prettier-ignore
    // eine geladene Seite ohne Motor lädt nie mehr fertig: kein Ladeschirm, keine Frist — tot beim ersten Schlag
    if (s.gebrochen) return { stand: n, tot: `${s.gebrochen} — die Welt kommt nie an`, ruht: null, bild: bild(n, s.gebrochen) }; // prettier-ignore
    if (s.nein || s.lade || s.tausch || !s.bereit) {
        n.lade = v.lade != null && !neu ? v.lade : j;
        n.seit = j;
        // DIE FRIST ZÄHLT AB DER LETZTEN REGUNG (fluss 33; GTX 4490 6.12. 13:09–13:38: die kalte Ankunft der 1050 braucht ≈ 19 min, der
        // Schlag lud sie nach 300 s neu, „die Heilung tötet die Ankunft, auf die sie wartet“): solange die ladende Seite sich regt (`regt`:
        // Abrufe, Geometrien, Texturen, das Logbuch), ist sie nicht tot — erst `ladeMs` ohne eine Regung. Band: Kubernetes Startup-Probe
        // (failureThreshold × periodSeconds deckt die langsamste Ankunft, nicht die mittlere); hier misst die Seite ihren Fortschritt selbst
        const ruhig = v.lade != null && !neu && v.regt === s.regt && v.regung != null;
        n.regung = ruhig ? v.regung : j;
        // die längste Lücke zwischen zwei Regungen dieser Ankunft: das Tempo des Geräts bemisst seine Frist (`BILD_PULS.tempo`)
        n.luecke = v.lade != null && !neu ? Math.max(v.luecke || 0, !ruhig && v.regung != null ? j - v.regung : 0) : 0;
        const frist = Math.max(s.tausch ? P.tauschMs : P.ladeMs, (z.tempo != null ? z.tempo : P.tempo) * n.luecke); // `z.tempo`: die Mutante des Selbsttests
        const was = s.nein || (s.tausch ? "der Welt-Wechsel am Ort steht" : s.lade ? "der Ladeschirm steht" : "der Renderer ist nicht bereit");
        const tot = j - n.regung >= frist ? `${was} seit ${sek(j - n.lade)} s, ohne Regung seit ${sek(j - n.regung)} s (Frist ${sek(frist)} s) — die Welt kommt nicht an` : null; // prettier-ignore
        return { stand: n, tot, ruht: null, bild: bild(n, tot) };
    }
    if (v.lade != null) n.seit = j; // der Ladeschirm fiel eben: die Frist des Bilds zählt ab hier
    // DIE ANKUNFT HÄLT DEN FADEN (werkbank1; GTX 4490 6.12. 18:57:43 und 18:58:54 UTC: der Ladeschirm war gefallen, die Ankunft lief, der
    // Haupt-Faden stand > 20 s — zwei Heilungen in 71 s starteten sie von vorn): solange die Ankunft der Seite nicht steht (`ankunft.steht`
    // null), urteilt der Schlag wie beim Laden — tot erst ohne Bild UND ohne Regung über der Frist des Ladens am Tempo des Geräts
    const ankommt = !!(s.ankunft && s.ankunft.steht == null);
    n.ankommt = ankommt;
    if (ankommt) {
        const ruhig = !lief && v.regt === s.regt && v.regung != null;
        n.regung = ruhig ? v.regung : j;
        n.luecke = Math.max(v.luecke || 0, !ruhig && v.regung != null ? j - v.regung : 0);
    }
    const standFrist = ankommt ? Math.max(P.ladeMs, (z.tempo != null ? z.tempo : P.tempo) * n.luecke) : P.standMs;
    const still = ankommt ? n.regung : n.seit;
    // ein Bild ohne einen Zeichen-Ruf bei bereiter Welt (schwarz): es zählt ab dem ersten Schlag, der es sah
    n.leer = s.rufe === 0 ? (n.leer != null ? n.leer : lief ? j : null) : null;
    const warum = s.verdeckt ? "der Tab der Welt ist verdeckt — requestAnimationFrame steht" : s.loop === false ? "der Spiel-Loop ist aus, obwohl die Welt lebt" : "der Loop läuft, die Seite zeichnet nicht"; // prettier-ignore
    const tot =
        j - still >= standFrist
            ? `kein neues Bild seit ${sek(j - n.seit)} s bei bereiter Welt (${s.bilder} Bilder${ankommt ? `, die Ankunft ohne Regung seit ${sek(j - n.regung)} s` : ""}) — ${warum}`
            : n.leer != null && j - n.leer >= standFrist && (!ankommt || j - n.regung >= standFrist)
              ? `das Bild zeichnet seit ${sek(j - n.leer)} s 0 Zeichen-Rufe bei bereiter Welt (schwarz, ${s.bilder} Bilder)`
              : null;
    return { stand: n, tot, ruht: null, bild: bild(n, tot) };
}
// DIE WELT, DIE NICHT MEHR ANTWORTET, HEILT SICH SELBST (tuer9, rein — die EINE Entscheidung `heilen` am schwarzen Bild):
// Radeon 9.12. 00:50–01:20: die Mitte war schwarz bei 1 880 229 Zeichen-Rufen, der Rücktausch der Täter heilte nichts — der Zustand der
// Seite überlebte ihn —, die Welt stand 25 min tot, bis der Koordinator von Hand lud (`bildUrteil` sah ein lebendes Bild). Steht das
// Schwarz-Urteil der Mitte (`schwarzBuchen`) `standMs`, nimmt die Tür den Tausch VOR DEM FALL auf die Linie (`u.taeter`, nie den jüngsten
// fremden, nie „alle übrigen“) — über seine Stimme (`/tausch --zurueck`, der Weg der Treppe 0); zeichnet die Welt danach `nachMs` noch
// nicht oder kam der Fall ohne Tausch, läuft die Seite am Ort neu
// (`heilen`: die Heilung lässt jeden fremden Blob und die kalte Fracht fallen, `geschichteWahl`) — EINMAL je Fall: ein zweiter Fall binnen
// `kreisMs` ist ein Wort an Täter und Koordinator, nie ein zweiter Neu-Lauf (Satz 8: nach dem Sprung steht die Welt, wie sie kalt geladen
// stünde — gelingt es heiß nicht, ist das kalte Laden die Heilung). Band: Kubernetes Probes 2024 (periodSeconds 10 × failureThreshold 3 =
// 30 s bis zum Neustart); Erlang/OTP supervisor 2024 (intensity 1 je period 5 s — wer die Rate reißt, gibt nach oben ab, nie im Kreis).
// `u` das Urteil ({ tot, seit, um }), `fremd` die lebenden fremden Tausche ([{ datei, autor, nr }]), `f` das Gedächtnis des Falls (null beim
// ersten), `jetzt` → { tat: null | "zurueck" | "heilen" | "wort", akte?, an?, text?, f }. Mutanten: „eine Lesung“ · „ohne Rücktausch“ ·
// „ohne Kreis“ · „jüngster fremder“ (die Regel bis A5a). (platz5, A5a) DIE STIMME AUS AKT-ANTWORTEN FIEL (`stimmeBuchen` → Art „stimme“, `stimmeZeuge`, `seiteZurueck`): sie
// heilte nie live — im Fall 02:24 endeten die Akte 3325–3344 normal, keine Zeile „KERN-PFLICHT“ im Log der Tür —, und sie konnte einen
// eigenen Fehler des Rufers nicht von einer toten Welt trennen: zwei Proben eines Machers, deren Texte ein Gesetz rufen, das die Welt noch
// nicht trägt, setzten den Fall, 20 s später lud `weltHeilen` eine spielende Welt neu („HEILT 2 … kein fremder Tausch“). Den Wurf der
// Welt richtet die Treppe (`treppeSchritt`: Stufe 0 der Täter im Stapel zurück, Stufe 1 die ganze Seite), das tote Bild dieser Zeuge
const WELT_HEIL = Object.freeze({ standMs: 20000, nachMs: 10000, frischMs: 30000, kreisMs: 600000 });
function weltHeilen(u, fremd, f, jetzt, mutante = null) {
    const S = WELT_HEIL;
    const g = { fall: null, zurueck: [], zurueckUm: null, geheilt: null, wort: null, ...(f || {}) };
    if (!u || !u.tot || !Number.isFinite(u.seit)) return { tat: null, f: { ...g, fall: null, zurueck: [], zurueckUm: null } }; // prettier-ignore
    if (!Number.isFinite(u.um) || jetzt - u.um > S.frischMs) return { tat: null, f: g }; // eine alte Lesung entscheidet nichts
    if (g.fall !== u.seit) Object.assign(g, { fall: u.seit, zurueck: [], zurueckUm: null });
    if (mutante !== "eine Lesung" && jetzt - u.seit < S.standMs) return { tat: null, f: g };
    if (g.zurueckUm != null && jetzt - g.zurueckUm < S.nachMs) return { tat: null, f: g }; // der Rücktausch zeigt sich im nächsten Bild
    // (platz1, A5a) der Zeuge nennt seine Art: das schwarze Bild oder die still stehende Ankunft (`ankunftStill`) — derselbe Heiler
    const W = u.art === "ankunft" ? "ANKUNFT" : u.art === "vorhang" ? "VORHANG" : "SCHWARZ";
    const sek = Math.round((jetzt - u.seit) / 1000);
    const wie = W === "ANKUNFT" ? `die Ankunft steht seit ${sek} s still` : W === "VORHANG" ? `der Vorhang steht seit ${sek} s` : `das Bild ist seit ${sek} s schwarz`; // prettier-ignore
    const F = (fremd || []).filter((x) => x && x.datei && Number.isFinite(x.nr));
    // (platz1, A5a zu) DER TÄTER IST DER TAUSCH VOR DEM FALL, nie der jüngste fremde: der Zeuge nennt ihn (`u.taeter` — der Tausch des
    // ersten schwarzen Akts, der letzte Tausch, als die Stufe zu hängen begann; null: der Fall kam ohne Tausch). OMEN 9.12. 20:47 nahm
    // die Tür zuerst platz8s Akt 547 (stoff-karte.js, 2 min NACH dem Bruch getauscht), dann „alle übrigen“; Radeon 20:22 platz7 und
    // platz2 — der Auslöser war ein Griff `probe -- bild`. Nach seinem Rücktausch (oder ohne Täter) läuft die Seite am Ort neu.
    const T = mutante === "jüngster fremder" ? Math.max(...F.map((x) => x.nr)) : u.taeter;
    const nimm = F.filter((x) => x.nr === T && !g.zurueck.includes(x.nr));
    if (nimm.length && mutante !== "ohne Rücktausch") {
        const akte = [{ nr: T, autor: nimm[0].autor, dateien: nimm.map((x) => x.datei) }];
        Object.assign(g, { zurueck: [...g.zurueck, T], zurueckUm: jetzt });
        return { tat: "zurueck", akte, an: [nimm[0].autor], f: g, text: `${W} HEILT 1: ${wie} (${u.tot}) — der Tausch vor dem Fall fällt auf die Linie: Akt ${T} von ${nimm[0].autor} (${akte[0].dateien.join(", ")})` }; // prettier-ignore
    }
    if (mutante !== "ohne Kreis" && g.geheilt != null && jetzt - g.geheilt < S.kreisMs) {
        if (g.wort === u.seit) return { tat: null, f: g };
        g.wort = u.seit;
        return { tat: "wort", an: [], f: g, text: `${W} KREIST: ${wie}, und die Tür lief vor ${Math.round((jetzt - g.geheilt) / 1000)} s schon neu — kein zweiter Neu-Lauf binnen ${S.kreisMs / 60000} min (Erlang/OTP: intensity 1, darüber nach oben); die Hand ist dran` }; // prettier-ignore
    }
    const noch = F.length ? `, noch fremd: ${F.map((x) => `${x.datei} von ${x.autor}`).join(", ")}` : "";
    const rueck = g.zurueck.length ? ` (Rücktausch Akt ${g.zurueck.join(", ")} vor ${Math.round((jetzt - g.zurueckUm) / 1000)} s heilte nicht${noch})` : F.length ? ` (kein Tausch vor dem Fall${noch})` : " (kein fremder Tausch)"; // prettier-ignore
    g.geheilt = jetzt;
    return { tat: "heilen", an: [], f: g, text: `${W} HEILT 2: ${wie} (${u.tot})${rueck} — die Seite läuft am Ort neu aus dem Baum der Tür, jeder fremde Blob fällt, einmal je Fall` }; // prettier-ignore
}
// DER HEIL-FALL GEHT VOR DIE REIHE (platz8, A134; OMEN :4851 14.12. ab 22:00: das Bild 15 min schwarz, `bild.ruht` „ein Akt hält die
// Tür“, `heilung.fall` null — fünf Macher in der Reihe, die Tür war nie frei, das Urteil kam nie dran, jeder Macher las Schwarz, nahm
// zurück und rief neu). Das Schwarz-Urteil lesen die Akte selbst (`schwarzBuchen` am Ende jedes Akts); es urteilt auch, während ein Akt
// die Tür hält (`heilUrteilt`) — öffnet es den Fall (Rücktausch oder Neu-Lauf), wartet jeder Akt eines Machers mit dem Grund „der Heilung
// der Welt“ (`heilWartet`), nur die Akte der Tür und ihrer Folge treten ein; ein wartender Akt hält die Tür nicht (`tuerRuht`), so liest
// der Herzschlag das Bild nach dem Rücktausch und schließt den Fall. Band: Kubernetes Probes 2024 (die Probe läuft im Takt neben dem
// Verkehr, nie hinter ihm; failureThreshold 3 × periodSeconds 10 = 30 s bis zum Neustart) — Soll: Minuten Schwarz an der Tür ≤ 2
const HEIL_VORN = Object.freeze(new Set(["uebergabe", "werkbank", "folge", "schwarz", "ankunft", "vorhang", "tuer"]));
function heilUrteilt(frei, heilAn, su, mutante = null) {
    if (heilAn) return false;
    return !!frei || (mutante !== "nur frei" && !!(su && su.tot));
}
function heilWartet(fall, a) {
    return fall && a && !HEIL_VORN.has(a.autor) ? { grund: `der Heilung der Welt (${String(fall.text || "").slice(0, 160)})`, auf: [] } : null;
}
function tuerRuht(halter, reihe) {
    return !!halter || (reihe || []).some((a) => !a.wartet);
}
// DIE STILLE ANKUNFT AN SPIELENDER SEITE (platz1, A5a; Fall OMEN 9.12. 19:22–19:46: nach einem halben Zug warf das Werk des Verkehrs
// eines Orts — `leibAusscheren is not a function` —, die Stufe wagen schloss nie, die Ankunft „laden“ stand 24 min offen, die Seite
// zeichnete; die Treppe zählte sie angekommen („wer spielt, ist da“: bereit, kein Ladeschirm), das Schwarz-Urteil sah ein lebendes
// Bild, der Takt warf nicht — kein Heiler sah die halbe Welt, nur der Tausch wies jeden Macher ab). Der Zeuge (rein): die jüngste
// Ankunft der Seite steht offen (`steht` null), die Seite spielt (bereit, kein Ladeschirm, kein Wechsel am Ort, kein Nein), und EINE
// STUFE regte sich `fristMs` lang nicht — sie stand in jedem Schlag offen mit DEMSELBEN Halter (Term und Zahl, `halter` der Ankunft:
// „1 städtische Siedlungen ohne Verkehr“). Die Uhr gehört der Stufe, nicht der Ankunft: ein fremder Tausch öffnet eine neue Ankunft
// (`ankunftArt` „tausch“), die die hängende Stufe erbt — an der OMEN 9.12. 20:20 alle ≈ 20 s, eine Uhr je Ankunft fing jedesmal bei 0
// an (Mutante „je Ankunft“). Nie zählt die Regung der ganzen Seite (Logbuch, Abrufe — die regen sich an jeder lebenden Welt). Die Frist
// ist die der Treppe (das Band des Geräts: 2 × die langsamste seiner letzten Ankünfte, ≥ TREPPE.minMs) unter dem Deckel
// ANKUNFT_STILL.deckelMs. Ab dann ist der Fall GESCHICHTE: er bleibt, bis seine Stufe schließt oder die Ankunft steht; gerichtet wird er
// vom EINEN Heiler `weltHeilen` (art „ankunft“: der Tausch vor dem Fall auf die Linie → die Seite am Ort neu → ein zweiter
// Fall binnen 10 min ist ein Wort). Wirft der Takt (`wirft`, die Treppe richtet den Wurf-Strom), spricht der Zeuge nicht. Band:
// Kubernetes Deployment 2024 — progressDeadlineSeconds (Vorgabe 600 s) zählt ab der letzten Regung, danach Progressing=False und
// `rollout undo` auf die vorige Revision, der Dienst läuft weiter.
// `vor` der Stand des letzten Schlags ({ je: { <stufe>: { sig, ab } }, fall, fallUm, um }), `s` die Seite (`pulsSeite`) → { stand, u } (u wie
// das Schwarz-Urteil: { tot, seit, um, art: "ankunft", fallUm, stufe } oder null). Mutanten: „Regung der Seite“ (die Unterschrift der
// ganzen Seite, `regt`) · „je Ankunft“ (die Uhr beginnt mit jeder Ankunft) · „Treppe“ (die Ankunft zählt, sobald die Seite spielt — bis hier)
const ANKUNFT_STILL = Object.freeze({ deckelMs: 600e3, nervMs: 30e3 });
function ankunftStill(vor, s, jetzt, fristMs, wirft = false, mutante = null, tauschNr = null) {
    const A = s && s.ankunft;
    const spielt = !!s && s.bereit === true && !s.lade && !s.nein && !s.gebrochen && !s.tausch && !s.verloren;
    if (mutante === "Treppe" || !A || A.steht != null || !spielt) return { stand: null, u: null };
    const frist = Math.min(ANKUNFT_STILL.deckelMs, Math.max(TREPPE.minMs, Number.isFinite(fristMs) ? fristMs : TREPPE.ohneMs));
    const v0 = vor && !(mutante === "je Ankunft" && vor.um !== A.um) ? vor : { je: {}, fall: null, fallUm: null };
    const v = { je: {}, fall: v0.fall, fallUm: v0.fallUm, um: A.um };
    const H = A.halter || {};
    for (const [k, x] of Object.entries(A.stufen || {})) {
        if (x != null) continue; // die Stufe schloss: ihre Uhr fällt
        const h = H[k] ? String(H[k].halter || H[k].term || "") : null;
        const sig = mutante === "Regung der Seite" ? String(s.regt) : h;
        const alt = v0.je[k];
        // ohne Halter in dieser Lesung (die frische Ankunft trug noch keinen Takt) bleibt die Uhr, wie sie stand
        v.je[k] = alt && (sig == null || sig === alt.sig) ? alt : { sig, ab: jetzt, tausch: Number.isFinite(tauschNr) ? tauschNr : null };
    }
    if (v.fall && !(v.fall.stufe in v.je)) Object.assign(v, { fall: null, fallUm: null }); // die hängende Stufe schloss: der Fall endet
    if (!v.fall && !wirft) {
        const [k, x] = Object.entries(v.je).filter(([, y]) => y.sig != null && jetzt - y.ab >= frist).sort((a, b) => a[1].ab - b[1].ab)[0] || []; // prettier-ignore
        if (k) Object.assign(v, { fall: { stufe: k, seit: x.ab, halter: x.sig, taeter: x.tausch == null ? null : x.tausch }, fallUm: jetzt });
    }
    if (!v.fall || wirft) return { stand: v, u: null };
    const F = v.fall;
    const tot = `die Stufe ${F.stufe} der Ankunft „${A.art}“ regt sich nicht seit ${Math.round((jetzt - F.seit) / 1000)} s bei spielender Seite (Frist des Geräts ${Math.round(frist / 1000)} s; es hält ${String(F.halter).slice(0, 120)})`; // prettier-ignore
    return { stand: v, u: { tot, seit: F.seit, um: jetzt, art: "ankunft", fallUm: v.fallUm, stufe: F.stufe, taeter: F.taeter == null ? null : F.taeter } };
}
// DER NERV ANKUNFT OHNE HEILER (platz1, still bis zum Bruch, O(1) auf den Werten, die der Schlag ohnehin hält): steht der Fall der stillen
// Ankunft länger als ANKUNFT_STILL.nervMs (Kubernetes Probes: periodSeconds 10 × failureThreshold 3) und trägt das Gedächtnis des Heilers
// für ihn weder einen Rücktausch noch einen Neu-Lauf noch ein Wort, ist der Zeuge vom Heiler getrennt → der Text des Bruchs, sonst null
function ankunftHeilNerv(u, g, jetzt) {
    if (!u || u.art !== "ankunft" || !Number.isFinite(u.fallUm) || jetzt - u.fallUm < ANKUNFT_STILL.nervMs) return null;
    const tat = g && g.fall === u.seit && (g.zurueck.length || (g.geheilt != null && g.geheilt >= u.fallUm) || g.wort === u.seit);
    if (tat) return null;
    return `NERV ANKUNFT OHNE HEILER (platz1): die Ankunft steht seit ${Math.round((jetzt - u.fallUm) / 1000)} s als Fall still (Schwelle ${ANKUNFT_STILL.nervMs / 1000} s = 3 Schläge), und der Heiler tat nichts — weder Rücktausch noch Neu-Lauf noch Wort — Täter scripts/werkbank.cjs weltHeilen`; // prettier-ignore
}
// DER VORHANG IST EIN ZUSTAND MIT FRIST (platz1, A5a zu; FUND 9c20597895 von platz7: an der Radeon las das Schwarz-Urteil den angesagten
// Vorhang beim Gesetzwechsel als totes Bild, heilte zweimal und lud die Meister-Welt neu, 262 s): unter dem Ladeschirm liest die Mitte
// den Schirm, nie die Welt — `schwarzUrteil` urteilt dort nicht (`h.vorhang`), und kein Zeuge ist blind: steht der Schirm bei bereiter
// Seite AUSSERHALB einer Ladung (die richtet die Treppe, `laedt`) länger als VORHANG_STILL.fristMs, ist das der Fall (rein). Frist: der
// Deckel des Vorhangs in der Seite (`ANKUNFT_VORHANG.deckelS` 10 s, er fällt dort von selbst) + Kubernetes Probes 3 × 10 s = 40 s.
// `vor` { seit, taeter } | null, `s` die Seite, `tauschNr` der letzte Tausch → { stand, u } (u wie das Schwarz-Urteil, art „vorhang“).
// Mutante: „nach Luma“ (der Schirm zählt nicht — bis hier)
const VORHANG_STILL = Object.freeze({ fristMs: 40e3 });
function vorhangStill(vor, s, jetzt, laedt, tauschNr = null, mutante = null) {
    const steht = !!s && s.bereit === true && s.lade === true && !s.nein && !s.gebrochen && !s.verloren;
    if (mutante === "nach Luma" || !steht || laedt) return { stand: null, u: null };
    const v = vor || { seit: jetzt, taeter: Number.isFinite(tauschNr) ? tauschNr : null };
    if (jetzt - v.seit < VORHANG_STILL.fristMs) return { stand: v, u: null };
    const tot = `der Ladeschirm steht seit ${Math.round((jetzt - v.seit) / 1000)} s bei bereiter Seite außerhalb einer Ladung (Frist ${VORHANG_STILL.fristMs / 1000} s: Deckel des Vorhangs 10 s + 3 Schläge)`; // prettier-ignore
    return { stand: v, u: { tot, seit: v.seit, um: jetzt, art: "vorhang", taeter: v.taeter } };
}
function vorhangStillSelbsttest() {
    const f = [];
    const D = 1.8e12;
    const S = (lade) => ({ bereit: true, lade, nein: false });
    const lauf = (lade, { laedt = () => false, mutante = null, bis = 120, fremd = [{ datei: "stamm/gesetz.js", autor: "platz7", nr: 700 }] } = {}) => {
        let st = null;
        let g = null;
        let fr = fremd.slice();
        const z = [];
        for (let s = 0; s <= bis; s += 10) {
            const V = vorhangStill(st, S(lade(s, z)), D + s * 1000, laedt(s), 700, mutante);
            st = V.stand;
            const r = weltHeilen(V.u, fr, g, D + s * 1000);
            g = r.f;
            if (!r.tat) continue;
            z.push({ tat: r.tat, s });
            if (r.tat === "zurueck") fr = [];
        }
        return z.map((x) => `${x.tat}@${x.s}`).join();
    };
    // der Vorhang des Sprungs fällt nach ≤ 10 s: still · der Schirm der Ladung: die Treppe richtet, still
    if (lauf((s) => s < 10)) f.push(`der fallende Vorhang sprach: ${lauf((s) => s < 10)}`);
    if (lauf(() => true, { laedt: () => true })) f.push("unter dem Schirm der Ladung (die Treppe richtet) sprach der Zeuge");
    // der Vorhang bleibt (platz7s Gesetzwechsel, der Schirm fällt nie): nach 40 s der Tausch, der ihn hob, auf die Linie; hält er
    // danach, läuft die Seite am Ort neu
    const a = lauf((s, z) => !z.length);
    if (a !== "zurueck@40") f.push(`der stehende Vorhang: ${a} (Soll zurueck@40)`);
    const b = lauf((s, z) => !z.some((x) => x.tat === "heilen"));
    if (b !== "zurueck@40,heilen@50") f.push(`der Vorhang nach dem Rücktausch: ${b} (Soll zurueck@40,heilen@50)`);
    if (lauf((s, z) => !z.length, { mutante: "nach Luma" }) === a) f.push("Mutante „nach Luma“ heilte wie das Gesetz");
    // das Schwarz-Urteil unter dem Schirm: zwei schwarze Lesungen bei vollen Rufen sind kein totes Bild
    const h = { n: 100, nullN: 100, mittel: 0, max: 0 };
    if (schwarzUrteil([{ ...h, vorhang: true }, { ...h, vorhang: true }], 300)) f.push("das Schwarz-Urteil las den Schirm als totes Bild");
    if (!schwarzUrteil([h, h], 300)) f.push("das Schwarz-Urteil sah das tote Bild ohne Schirm nicht");
    return f.map((x) => `VORHANG STILL: ${x}`);
}
// der Selbsttest am Fall OMEN 19:22 (je Schlag 10 s, Frist des Geräts 130 s = 2 × 65 s): die Ankunft „laden“ hält die Stufe wagen
// (1 Ort ohne Verkehr), die Seite zeichnet und ihr Logbuch regt sich; fremd lebt stamm/siedlung-verkehr.js von platz5 (Akt 491) und davor
// stamm/x.js von ankunft2 (Akt 480). → [Fehler]
function ankunftStillSelbsttest() {
    const f = [];
    const D = 1.8e12;
    const FRIST = 130e3;
    const WAGEN = { term: "verkehr", halter: "1 städtische Siedlungen ohne Verkehr (_ankunftOhneVerkehr)" };
    const A0 = { art: "laden", um: "2026-12-09T18:22:00.000Z", steht: null, grund: null, stufen: { boden: 9, bauten: 40, wald: 61, leute: 72, wagen: null }, max: { wagen: 1 }, halter: { wagen: WAGEN } }; // prettier-ignore
    const seite = (s, A) => ({ herkunft: D, bereit: true, lade: false, tausch: false, bilder: 1000 + 60 * s, rufe: 300, regt: `log ${s}`, ankunft: A }); // prettier-ignore
    // `t` die Sekunde des Tauschs (der halbe Zug 5 s vor dem Hängen, ankunft2s Tausch lange davor)
    const fremd0 = [{ datei: "stamm/x.js", autor: "ankunft2", nr: 480, t: -100 }, { datei: "stamm/siedlung-verkehr.js", autor: "platz5", nr: 491, t: -5 }]; // prettier-ignore
    // `ank(s, taten)` die Ankunft der Seite zum Schlag s (null: die Seite lädt, der Ladeschirm steht)
    const lauf = (ank, { fremd = fremd0, mutante = null, bis = 400, f0 = null, wirft = () => false, frist = FRIST } = {}) => {
        let st = null;
        let g = f0;
        const weg = new Set();
        const z = [];
        let nerv = null;
        for (let s = 0; s <= bis; s += 10) {
            const J = D + s * 1000;
            const A = ank(s, z);
            const fr = fremd.filter((x) => x.t <= s && !weg.has(x.nr));
            const vorFall = Math.max(0, ...fremd.filter((x) => x.t <= s && s - x.t <= 30).map((x) => x.nr)) || null; // `tauschFrisch(30 s)`
            const W = ankunftStill(st, A ? seite(s, A) : { ...seite(s, null), lade: true }, J, frist, wirft(s), mutante, vorFall);
            st = W.stand;
            const r = weltHeilen(W.u, fr, g, J, mutante === "jüngster fremder" ? mutante : null);
            g = r.f;
            if (!nerv) nerv = ankunftHeilNerv(W.u, g, J);
            if (!r.tat) continue;
            z.push({ tat: r.tat, s, r });
            if (r.tat === "zurueck") for (const a of r.akte) weg.add(a.nr);
        }
        return { z, g, nerv, kurz: z.map((x) => `${x.tat}@${x.s}`).join(), beruehrt: z.filter((x) => x.tat === "zurueck").flatMap((x) => x.r.akte.map((a) => a.autor)) };
    };
    const steht = (A, s) => ({ ...A, steht: s, stufen: { ...A.stufen, wagen: s } });
    // (1) DER FALL 19:22: der Rücktausch des halben Zugs (Akt 491, der jüngste) schließt die Ankunft — kein Neu-Lauf, ankunft2 unberührt
    const a = lauf((s, z) => (z.some((x) => x.tat === "zurueck") ? steht(A0, s) : A0));
    if (a.kurz !== "zurueck@130" || a.beruehrt.join() !== "platz5" || !/ANKUNFT HEILT 1: die Ankunft steht seit 130 s still/.test(a.z[0] ? a.z[0].r.text : "")) f.push(`(1) Fall OMEN 19:22: ${a.kurz} · berührt ${a.beruehrt.join() || "—"} (Soll zurueck@130, nur platz5, „ANKUNFT HEILT 1“)`); // prettier-ignore
    // (2) der Rücktausch heilt nicht (der Stand liegt auf der Linie): EIN Neu-Lauf (die Seite lädt einen Schlag), die neue Seite hängt
    // wieder, ohne Tausch davor → EIN Wort
    const neu = (s, z) => {
        const h = z.find((x) => x.tat === "heilen");
        return !h ? A0 : s === h.s + 10 ? null : { ...A0, um: "2026-12-09T18:26:00.000Z" };
    };
    const b = lauf(neu);
    if (b.kurz !== "zurueck@130,heilen@140,wort@290") f.push(`(2) halb auf der Linie: ${b.kurz} (Soll zurueck@130,heilen@140,wort@290 — ein Neu-Lauf, dann das Wort)`); // prettier-ignore
    // (2d) die Stufe hängt ohne Tausch davor (der halbe Zug lag 100 s zurück): kein Tausch fällt, die Seite läuft am Ort neu
    const b1 = lauf((s, z) => (z.some((x) => x.tat === "heilen") ? steht(A0, s) : A0), { fremd: fremd0.map((x) => ({ ...x, t: -100 })) });
    if (b1.kurz !== "heilen@130") f.push(`(2d) ohne Tausch vor dem Fall: ${b1.kurz} (Soll heilen@130 — kein Unschuldiger fällt)`);
    const b0 = lauf((s, z) => (z.some((x) => x.tat === "heilen") ? steht(A0, s) : A0), { fremd: [] });
    if (b0.kurz !== "heilen@130") f.push(`(2) ohne fremden Tausch: ${b0.kurz} (Soll heilen@130)`);
    // (2b) DIE ÜBUNG OMEN 20:19: fremde Tausche öffnen alle 20 s eine neue Ankunft „tausch“ (ihr Grund regt sich, Fege-Takt archLod), die
    // Stufe wagen hängt in jeder mit demselben Halter; einmal trägt die frische Ankunft noch keinen Halter — die Uhr der Stufe läuft durch
    const reihe = (s, z) => (z.some((x) => x.tat === "zurueck") ? steht(A0, s) : { ...A0, art: "tausch", um: `2026-12-09T19:${20 + Math.floor(s / 20)}:00.000Z`, grund: `Fege-Takt archLod ${s % 20}/53`, stufen: { ...A0.stufen, bauten: s % 20 ? 3 : null }, halter: s === 60 ? {} : { wagen: WAGEN, ...(s % 20 ? {} : { bauten: { term: "bauten", halter: `archLod ${s}/53` } }) } }); // prettier-ignore
    // DIE ÜBUNG OMEN 20:44: platz8 tauscht 60 s NACH dem Bruch (Akt 547, stoff-karte.js) — die Tür nahm ihn zuerst; sein Tausch bleibt
    const p8 = [...fremd0, { datei: "stamm/stoff-karte.js", autor: "platz8", nr: 547, t: 60 }];
    const c = lauf(reihe, { fremd: p8 });
    if (c.kurz !== "zurueck@130" || c.beruehrt.join() !== "platz5") f.push(`(2b) Ankünfte im Takt der fremden Tausche: ${c.kurz} · berührt ${c.beruehrt.join()} (Soll zurueck@130, nur platz5 — die Uhr gehört der Stufe, der Täter dem Tausch vor dem Fall)`); // prettier-ignore
    // (2c) die hängende Stufe schließt nach dem Rücktausch, die Ankunft bleibt offen (die Leute regen sich): der Fall endet — ankunft2s
    // Akt 480 bleibt unberührt
    const e = lauf((s, z) => (z.some((x) => x.tat === "zurueck") ? { ...A0, stufen: { ...A0.stufen, wagen: s, leute: null }, halter: { leute: { term: "blick", halter: `Leute im Blick ${s}` } } } : A0)); // prettier-ignore
    if (e.kurz !== "zurueck@130" || e.beruehrt.join() !== "platz5") f.push(`(2c) die Stufe schloss, die Ankunft nicht: ${e.kurz} · berührt ${e.beruehrt.join()} (Soll zurueck@130, nur platz5)`); // prettier-ignore
    // (3) STILL BLEIBT: die rege Stufe (ihr Halter zählt jede 30 s herab), der Ladeschirm (die Treppe richtet), der werfende Takt, die
    // stehende Ankunft, eine Stufe, die erst vor 120 s still wurde
    const rege = lauf((s) => ({ ...A0, stufen: { ...A0.stufen, wagen: 50, wald: null }, halter: { wald: { term: "pflanzung", halter: `Plan ${60 - Math.floor(s / 30)} Zellen im Blick (vegetation-wiese _tickWaldPlan)` } } }), { bis: 600 }); // prettier-ignore
    if (rege.kurz) f.push(`(3) die rege Stufe: ${rege.kurz} (Soll still über 600 s)`);
    const schirm = [0, 200].map((s) => ankunftStill(null, { ...seite(s, A0), lade: true }, D + s * 1000, FRIST).u).filter(Boolean);
    if (schirm.length) f.push("(3) unter dem Ladeschirm sprach der Zeuge");
    if (lauf(() => A0, { wirft: () => true }).kurz) f.push("(3) der werfende Takt (der Treppe) sprach im Zeugen");
    if (lauf((s) => steht(A0, 5)).kurz) f.push("(3) die stehende Ankunft sprach");
    if (lauf((s) => (s < 60 ? { ...A0, halter: { wagen: { ...WAGEN, halter: `${s} Orte` } } } : A0), { bis: 180 }).kurz) f.push("(3) still seit 120 s (Frist 130 s) sprach"); // prettier-ignore
    // (4) der Deckel: an einem Gerät mit langsamen Ankünften (Frist 1 800 s) spricht der Zeuge nach 600 s
    const d = lauf(() => A0, { fremd: [], bis: 600, frist: 1800e3 }).kurz;
    if (d !== "heilen@600") f.push(`(4) der Deckel 600 s: ${d} (Soll heilen@600)`);
    // (5) der Nerv: der Heiler tut nichts (eine alte Lesung — Mutante der Tür) → er feuert; mit der Tat → still
    const u = { tot: "x", seit: D, um: D + 200e3, art: "ankunft", fallUm: D + 130e3 };
    if (!ankunftHeilNerv(u, { fall: D, zurueck: [], geheilt: null, wort: null }, D + 170e3)) f.push("(5) NERV ANKUNFT OHNE HEILER blieb still ohne Tat");
    if (ankunftHeilNerv(u, { fall: D, zurueck: [491], geheilt: null, wort: null }, D + 170e3)) f.push("(5) NERV ANKUNFT OHNE HEILER feuerte nach dem Rücktausch");
    if (ankunftHeilNerv(u, { fall: D, zurueck: [], geheilt: null, wort: null }, D + 150e3)) f.push("(5) NERV ANKUNFT OHNE HEILER feuerte unter 30 s");
    if (a.nerv || b.nerv) f.push(`(5) der Nerv feuerte am gesunden Lauf: ${a.nerv || b.nerv}`);
    // die Mutanten werden rot: die Regel bis hier (Treppe) heilt nie, die Unterschrift der ganzen Seite regt sich immer
    if (lauf((s, z) => (z.some((x) => x.tat === "zurueck") ? steht(A0, s) : A0), { mutante: "Treppe" }).kurz === a.kurz) f.push("Mutante „Treppe“ heilte wie das Gesetz");
    if (lauf((s, z) => (z.some((x) => x.tat === "zurueck") ? steht(A0, s) : A0), { mutante: "Regung der Seite" }).kurz === a.kurz) f.push("Mutante „Regung der Seite“ heilte wie das Gesetz"); // prettier-ignore
    if (lauf(reihe, { fremd: p8, mutante: "je Ankunft" }).kurz === c.kurz) f.push("Mutante „je Ankunft“ heilte die Übung wie das Gesetz");
    if (lauf(reihe, { fremd: p8, mutante: "jüngster fremder" }).beruehrt.join() === c.beruehrt.join()) f.push("Mutante „jüngster fremder“ traf in der Übung denselben wie das Gesetz"); // prettier-ignore
    return f.map((x) => `ANKUNFT STILL: ${x}`);
}
// ═══ JEDER UMZUG HAT EIN ENDE (bruch1; Radeon 9.12. 04:10–04:30+: Akt 3393 `tiere1 · schau` mit Ziel „tier pferd“ hielt die Tür über 20 min —
// sein Rufer war tot, die Erst-Zeichnung stand offen (wald 25, spiegel 10, blende 30, bau 7), hinter ihm warteten spieler1, veg1, bruch1 und
// die Mappe von tiere1; keine Heilung griff, das Bild war weder schwarz noch brach die Stimme) ═══ Die Wurzel: `UMZUG_WEG` (umstellen ·
// reload · heilen · tausch · schau · reise · fahrt) läuft zu Ende, doch nur `/tausch` fiel nach ZUG_HART_MS (`zugFrisch`); jeder andere
// Umzug durfte die Tür ohne Ende halten. Das Gesetz (rein): ein Umzug außer der Heilung (sie hat ihre eigene Treppe) fällt, wenn er
// `hartMs` ohne Ankunft hält; fallen heißt abbrechen und frisch laden (ein halber Umzug zerbricht die Welt, die frische Seite liest die
// Linie) und ein Wort an Täter und Koordinator. Band: Kubernetes Pod-Lebenszyklus (terminationGracePeriodSeconds 30 s, dann SIGKILL — kein
// Prozess hält über seine Frist). (platz5, A5a) DER RUFER IST KEIN ENDE: bis hier fiel ein Umzug auch SOFORT, wenn sein Rufer fort war —
// Radeon 9.12. 12:24Z: Akt 4095 (platz2 · tausch), der Rufer ging nach 0 s, die Tür brach ab und lud die Meister-Welt kalt (LADUNG 5,
// ≈ 2 min für jeden Macher). Ein Rufer, der geht, ist ein Client ohne Verbindung: seine Transaktion endet, der Server läuft weiter
// (`zugOhneRufer`). `a` { weg, seit } → null | { grund, fall: "frist" }. Mutanten: „nur tausch“ (vor bruch1) · „rufer“ (bruch1 bis platz5)
function umzugEnde(a, jetzt, hartMs, mutante = null) {
    if (!a || !a.weg || /^\/heilen\b/.test(a.weg)) return null;
    if (mutante === "rufer" && a.ruferFort) return { grund: `sein Rufer ist seit ${Math.round((jetzt - a.ruferFort) / 1000)} s fort`, fall: "rufer" }; // prettier-ignore
    if (mutante === "nur tausch" && !/^\/tausch\b/.test(a.weg)) return null;
    if (jetzt - a.seit >= hartMs) return { grund: `er hielt ${Math.round((jetzt - a.seit) / 1000)} s ohne Ankunft (Frist ${Math.round(hartMs / 1000)} s)`, fall: "frist" }; // prettier-ignore
    return null;
}
// DER ZUG OHNE RUFER (platz5, A5a „die Welt heilt sich ohne Neu-Laden“): ein Tausch, dessen Rufer vor der Antwort ging, ist eine Transaktion
// ohne Client — er läuft atomar zu Ende (ganz an, oder derselbe Akt tauscht zurück: SELBST-RÜCKZUG, ZUG FÄLLT GANZ, dann trägt die Welt
// den Stand davor und es bleibt nichts zu tun), und kam er heiß an, trägt die Welt einen fremden Blob, dessen Strömung niemand las: die Tür
// nimmt ihn als eigenen Akt über die Seite auf die Linie (`/tausch --zurueck --auf`, der Weg der Treppe 0). Kam er kalt an (die Seite lud für
// das Buch selbst), bleibt er — sein Rücktausch wäre ein zweites Laden; der Macher hört es. Nie lädt die Tür, weil ein Rufer ging.
// Band: PostgreSQL 14 `client_connection_check_interval` · AWS RDS 2024 „Dead connection handling“ (die tote Verbindung nach ≈ 60 s =
// 2 Proben × 30 s erkannt): die offene Transaktion des toten Clients fällt zurück, der Server läuft weiter, nie ein Neustart wegen eines
// Clients. Rein: `a` der Akt ({ nr, autor, was, weg, ruferFort }), `o` seine Antwort ({ fehler, neuGeladen, bauten: [{ datei, fremd }] }),
// `lebend` die fremden Tausche, die die Tür JETZT trägt ([{ datei, nr }], `lebendeHalter`) — genommen wird nur, was noch DIESER Akt trägt:
// kein Blob eines anderen Machers, auch nicht an derselben Datei → null | { tat: "zurueck" | "bleibt", nr, autor, dateien, text }.
// Mutanten: „bleibt“ (der heiße Zug bleibt stehen, Entwurf B) · „je Datei“ (der Name der Datei genügt, wer sie auch trägt)
function zugOhneRufer(a, o, lebend = [], mutante = null) {
    if (!a || !a.ruferFort || !/^\/tausch\b/.test(a.weg || "") || !o || o.fehler) return null;
    const traegt = (d) => mutante === "je Datei" || (lebend || []).some((x) => x && x.datei === d && x.nr === a.nr);
    const dateien = [...new Set((o.bauten || []).filter((x) => x && x.fremd && x.datei && traegt(x.datei)).map((x) => x.datei))];
    if (!dateien.length) return null;
    const kalt = !!o.neuGeladen || mutante === "bleibt";
    const kopf = `DER ZUG OHNE RUFER: Akt ${a.nr} (${a.autor} · ${String(a.was || "tausch").slice(0, 60)}) kam ganz an, sein Rufer ging vor der Antwort`;
    return { tat: kalt ? "bleibt" : "zurueck", nr: a.nr, autor: a.autor, dateien, text: kalt ? `${kopf} — er kam kalt an, ein Rücktausch wäre ein zweites Laden: ${dateien.join(", ")} lebt fremd, bis du ` + "`tausch --zurueck`" + ` rufst oder landest` : `${kopf} — die Tür nimmt ${dateien.join(", ")} über die Seite auf die Linie, ohne Laden` }; // prettier-ignore
}
// DER NERV LADEN OHNE FRIST (platz5, still bis zum Bruch, O(1) auf den Werten, die `zugFrisch` ohnehin hält): die Tür lädt einen Umzug nur an
// seiner Frist (`umzugEnde` → „frist“) — lädt sie früher, ist ein anderer Grund als die Frist zurück (der Rufer, ein Zeuge), und der Nerv
// nennt Akt, Alter und Schwelle. Rein → null | Text
function zugFrischNerv(a, jetzt, hartMs) {
    if (!a || !Number.isFinite(a.seit) || jetzt - a.seit >= hartMs) return null;
    return `NERV LADEN OHNE FRIST (platz5): Akt ${a.nr} (${a.autor} · ${a.was}) lädt die Welt nach ${Math.round((jetzt - a.seit) / 1000)} s — unter seiner Frist ${Math.round(hartMs / 1000)} s${a.ruferFort ? ", sein Rufer ging" : ""}; ein Umzug lädt nur an der Frist — Täter scripts/werkbank.cjs zugFrisch`; // prettier-ignore
}
// der Selbsttest am Fall 04:10 (Akt 3393, schau, 1 200 s, Rufer tot) und am Fall 12:24 (Akt 4095, tausch, Rufer nach 0 s fort): die Schau
// fällt an der Frist, nie an ihrem toten Rufer; die Heilung nie, ein junger Umzug nicht, der Tausch an der Frist; der Tausch ohne Rufer
// fällt heiß als Akt auf die Linie, kalt bleibt er, gefallen oder zurück auf der Linie ist nichts zu tun; der Nerv feuert unter der Frist,
// still an ihr. Mutanten „nur tausch“, „rufer“ (die Regel bis platz5) und „bleibt“ werden rot
function umzugEndeSelbsttest() {
    const f = [];
    const H = 180e3;
    const D = 1e7;
    const schau = { weg: "/schau", seit: D - 1200e3 };
    const k = (a, m) => (umzugEnde(a, D, H, m) || {}).fall || "—";
    const tot = { ...schau, seit: D - 10e3, ruferFort: D - 2e3 };
    const reihe = [k(schau), k(tot), k({ weg: "/heilen", seit: D - 1200e3, ruferFort: D - 5e3 }), k({ weg: "/reise", seit: D - 20e3 }), k({ weg: "/tausch", seit: D - 200e3 }), k({ weg: "/fahrt", seit: D - 181e3 })].join(" "); // prettier-ignore
    if (reihe !== "frist — — — frist frist") f.push(`UMZUG: schau 1200 s · schau mit totem Rufer · heilen · junge reise · tausch 200 s · fahrt 181 s → ${reihe} (Soll frist — — — frist frist)`); // prettier-ignore
    if (k(schau, "nur tausch") === "frist") f.push("UMZUG: Mutante „nur tausch“ ließ die Schau fallen — der Fall 04:10 misst nichts");
    if (k(tot, "rufer") !== "rufer") f.push("UMZUG: Mutante „rufer“ ließ den toten Rufer stehen — der Fall 12:24 misst nichts");
    // der Fall 12:24: Akt 4095 von platz2 tauschte stamm/x.js heiß, der Rufer ging nach 0 s
    const akt = { nr: 4095, autor: "platz2", was: "tausch", weg: "/tausch", seit: D - 66e3, ruferFort: D - 66e3 };
    const heiss = { zug: [], bauten: [{ datei: "stamm/x.js", blob: "b1", fremd: true }, { datei: "stamm/y.js", blob: "c1", fremd: true }] };
    // die Welt trägt dabei ankunft2s Blob an stamm/z.js (Akt 4090) — er bleibt unberührt
    const lebt = [{ datei: "stamm/z.js", nr: 4090, autor: "ankunft2" }, { datei: "stamm/x.js", nr: 4095, autor: "platz2" }, { datei: "stamm/y.js", nr: 4095, autor: "platz2" }]; // prettier-ignore
    const z = (a, o, m, l = lebt) => { const r = zugOhneRufer(a, o, l, m); return r ? `${r.tat}:${r.dateien.join("+")}` : "—"; }; // prettier-ignore
    const zr = [z(akt, heiss), z(akt, { ...heiss, neuGeladen: true }), z(akt, { fehler: "ZUG FÄLLT GANZ: …", zurueckGenommen: true }), z(akt, { bauten: [{ datei: "stamm/x.js", fremd: false }] }), z({ ...akt, ruferFort: null }, heiss), z({ ...akt, weg: "/schau" }, heiss)].join(" "); // prettier-ignore
    if (zr !== "zurueck:stamm/x.js+stamm/y.js bleibt:stamm/x.js+stamm/y.js — — — —") f.push(`ZUG OHNE RUFER: heiß · kalt · gefallen · zurück auf der Linie · Rufer lebt · Schau → ${zr} (Soll zurueck:stamm/x.js+stamm/y.js bleibt:… — — — —)`); // prettier-ignore
    if (z(akt, heiss, "bleibt") === "zurueck:stamm/x.js+stamm/y.js") f.push("ZUG OHNE RUFER: Mutante „bleibt“ nahm den heißen Zug zurück — der Fall 12:24 misst nichts");
    // zwei Macher an einer Datei: ankunft2 tauschte stamm/y.js NACH dem Zug (Akt 4096) — die Tür nimmt nur stamm/x.js, ankunft2s Blobs nie
    const ueber = [{ datei: "stamm/z.js", nr: 4090, autor: "ankunft2" }, { datei: "stamm/x.js", nr: 4095, autor: "platz2" }, { datei: "stamm/y.js", nr: 4096, autor: "ankunft2" }]; // prettier-ignore
    if (z(akt, { bauten: [...heiss.bauten, { datei: "stamm/z.js", fremd: true }] }) !== "zurueck:stamm/x.js+stamm/y.js") f.push("ZUG OHNE RUFER: ein Bau-Eintrag ohne Blob dieses Akts (stamm/z.js von ankunft2) fiel mit");
    if (z(akt, heiss, null, ueber) !== "zurueck:stamm/x.js") f.push(`ZUG OHNE RUFER: zwei Macher an stamm/y.js → ${z(akt, heiss, null, ueber)} (Soll zurueck:stamm/x.js — ankunft2s Blob bleibt)`);
    if (z(akt, heiss, "je Datei", ueber) !== "zurueck:stamm/x.js+stamm/y.js") f.push("ZUG OHNE RUFER: Mutante „je Datei“ ließ ankunft2s Blob stehen — der Fall zweier Macher misst nichts");
    // der Nerv: unter der Frist feuert er (die Regel bis platz5 lud nach 0 s), an ihr schweigt er
    if (!zugFrischNerv(akt, D, H) || !/NERV LADEN OHNE FRIST .*Akt 4095 .* nach 66 s .*sein Rufer ging/.test(zugFrischNerv(akt, D, H))) f.push(`NERV LADEN OHNE FRIST blieb still am Fall 12:24: ${zugFrischNerv(akt, D, H)}`); // prettier-ignore
    if (zugFrischNerv({ ...akt, seit: D - 181e3 }, D, H) !== null) f.push("NERV LADEN OHNE FRIST feuerte an der Frist");
    return f;
}
// DER TAUSCH NUR IN EINE ANGEKOMMENE WELT (platz6, A137; GTX 14.12. 11:08: drei Akte tauschten in die Welt, die nach `zugFrisch` lud — die
// Abweisung las nur einen Akt /reload, den Ladeschirm und eine Ankunft „laden|welt“, die Ankunft der Seite stand noch vom Bild davor: jeder
// hielt die Frist ZUG_HART_MS, 210 s, und ließ sie wieder frisch laden). Die Wahrheit „angekommen“ hält die Treppe: `treppe.ab` steht ab
// jeder Ladung (`lade`, die Seite lud selbst) bis `treppeSchritt` sie ankommen sieht. Band: Kubernetes readinessProbe (ein Pod ohne Ready
// bekommt keinen Verkehr, die Absage kostet 0 s statt der Frist des Rufers) · HTTP 503 mit Retry-After (RFC 9110 §10.2.3: die Absage nennt
// die Restzeit). Rein: z = { laden: { autor, ankunft } | null, schirm: Text | null, ankunft: puls.ankunft, treppe: { ab, ruhtMs, frist },
// zurLinie, ohneWelt, erst, jetzt } → null | { grund, restS }. Der Weg ZUR Linie geht durch eine offene Ankunft (ankunft2, A23),
// die offene Ankunft eines TAUSCHS hält nie (4496 13:22). Mutante „alt“: die Regel bis A137 (ohne die Treppe)
// EIN KERN WARTET NIE AUF DEN RECHEN-FADEN (platz3, A184; 4496 16.12.: fünf gelandete Köpfe 35 min nicht in der Welt, jeder Tausch fiel an
// „Arbeiter noch beim ersten Laden: gau (5 Aufträge offen) · 5192 s“): der offene Auftrag eines Fadens hält keinen Tausch — der Tausch
// gebiert den Faden, der sein Buch nach FADEN_QUITT_MS nicht quittiert, am neuen Buch neu und bestellt seine Aufträge nach
// (stamm/studio-bruecke.js `_fadenNeuGebaeren`); `erst` hält nichts mehr. Mutante „faden“: die Regel bis A184 (der erste Auftrag hält)
function tauschAbsage(z, mutante = null) {
    const { laden, schirm, ankunft: A, treppe: T, zurLinie, ohneWelt, jetzt } = z || {};
    const erst = mutante === "faden" ? z && z.erst : null;
    const restS = T && T.ab != null ? Math.max(0, Math.round((T.ab + (T.ruhtMs || 0) + (T.frist || 0) - jetzt) / 1000)) : null;
    const seitS = T && T.ab != null ? Math.round((jetzt - T.ab) / 1000) : null;
    const ladung = mutante !== "alt" && !ohneWelt && !zurLinie && restS != null ? `welt lädt (die Ladung kam seit ${seitS} s nicht an${A && A.steht == null && A.grund ? `, es hält ${String(A.grund).slice(0, 80)}` : ""})` : null; // prettier-ignore
    const offen = !zurLinie && A && A.steht == null && /^(laden|welt)$/.test(String(A.art || "")) ? `welt lädt (${A.art}${A.grund ? `, es hält ${String(A.grund).slice(0, 80)}` : ""})` : null; // prettier-ignore
    const grund = laden ? `Tür lädt (${laden.autor}, seit ${Math.round((jetzt - laden.ankunft) / 1000)} s)` : schirm ? `Tür: welt lädt (${schirm})` : ladung ? `Tür: ${ladung}` : offen ? `Tür: ${offen}` : erst ? `Tür: ${erst}` : null; // prettier-ignore
    return grund ? { grund: restS != null ? `${grund}, die Frist der Ankunft noch ${restS} s` : grund, restS } : null;
}
// DER NERV KERN-TAUSCH WARTET (platz3, A184; still bis zum Bruch, O(1) am Eintritt eines Akts, `tuerWeiter`): ein Tausch oder eine Probe,
// die länger als KERN_WARTE_MS vor der Tür stand, nennt ihren Halter rot — der Posten der Reihe (`reiheBuchen` → `halterMs`), der am
// längsten hielt. Schwelle 60 s: nginx proxy_read_timeout, Vorgabe 60 s (nginx.org ngx_http_proxy_module) — wer länger auf die Antwort
// seines Gegenübers wartet, gilt als gescheitert. Rein: a = { nr, autor, was, weg, ankunft, halterMs }, jetzt → null | Text
const KERN_WARTE_MS = 60e3;
function kernTauschWartet(a, jetzt) {
    if (!a || !/^\/(tausch|probe)\b/.test(a.weg || "") || a.autor === "folge" || a.ankunft == null || !(jetzt - a.ankunft > KERN_WARTE_MS)) return null; // prettier-ignore
    const h = Object.entries(a.halterMs || {}).sort((x, y) => y[1] - x[1])[0];
    const wer = h ? `${h[0]} (${(h[1] / 1000).toFixed(1)} s)` : "kein Posten der Reihe — die Tür selbst";
    return `NERV KERN-TAUSCH WARTET (platz3, A184): Akt ${a.nr || "?"} (${a.autor} · ${a.was}) wartete ${Math.round((jetzt - a.ankunft) / 1000)} s vor der Tür — Schwelle ${KERN_WARTE_MS / 1000} s (nginx proxy_read_timeout); es hielt ${wer} · Täter scripts/lib/werkbank-starte.cjs tuerWeiter`; // prettier-ignore
}
// DER NERV TAUSCH IN DIE LADUNG (A137, still bis zum Bruch, O(1) an `zugFrisch`): ein Tausch, der an seiner Frist frisch lädt, begann, als
// die Ladung davor noch nicht ankam (`treppe.ab` < `a.seit`) — die Abweisung ließ ihn durch. Rein → null | Text
function tauschLadungNerv(a, treppeAb) {
    if (!a || !/^\/tausch\b/.test(a.weg || "") || a.autor === "folge" || treppeAb == null || !(treppeAb <= a.seit)) return null;
    return `NERV TAUSCH IN DIE LADUNG (platz6, A137): Akt ${a.nr} (${a.autor} · ${a.was}) begann ${Math.round((a.seit - treppeAb) / 1000)} s nach einer Ladung, die nie ankam — Schwelle 0 s, die Tür nimmt nur in eine angekommene Welt an; Täter scripts/lib/werkbank-starte.cjs tauschAbsage`; // prettier-ignore
}
// der Selbsttest am Fall GTX 11:08: die Ladung nach `zugFrisch` vor 30 s, Frist 240 s, die Ankunft der Seite steht vom Bild davor — die
// Absage fällt sofort mit 210 s Rest; die alte Regel nahm an (rot). Die angekommene Welt, die offene Ankunft eines Tauschs, der Weg zur
// Linie und die Tür ohne Welt nehmen an; der Ladeschirm hält auch den Weg zur Linie; der Nerv feuert am angenommenen Akt, still danach
function tauschAbsageSelbsttest() {
    const f = [];
    const D = 1e7;
    const gtx = { laden: null, schirm: null, ankunft: { steht: 12, art: "tausch" }, treppe: { ab: D - 30e3, ruhtMs: 0, frist: 240e3 }, zurLinie: false, ohneWelt: false, erst: null, jetzt: D }; // prettier-ignore
    const k = (z, m) => { const r = tauschAbsage(z, m); return r ? `ab${r.restS == null ? "" : r.restS}` : "an"; }; // prettier-ignore
    const steht = { ...gtx, treppe: { ab: null, ruhtMs: 0, frist: 240e3 } };
    const reihe = [k(gtx), k(steht), k({ ...steht, ankunft: { steht: null, art: "leute", grund: "leute offen" } }), k({ ...gtx, zurLinie: true }), k({ ...gtx, zurLinie: true, schirm: "Gau 3/9" }), k({ ...gtx, ohneWelt: true }), k({ ...steht, laden: { autor: "platz1", ankunft: D - 5e3 } })].join(" "); // prettier-ignore
    if (reihe !== "ab210 an an an ab210 an ab") f.push(`TAUSCH NUR ANGEKOMMEN: GTX-Ladung · steht · Ankunft eines Tauschs · zur Linie · zur Linie im Ladeschirm · ohne Welt · Akt /reload → ${reihe} (Soll ab210 an an an ab210 an ab)`); // prettier-ignore
    if (!/kam seit 30 s nicht an\), die Frist der Ankunft noch 210 s/.test((tauschAbsage(gtx) || {}).grund || "")) f.push(`TAUSCH NUR ANGEKOMMEN: der Grund nennt Alter und Rest nicht — ${(tauschAbsage(gtx) || {}).grund}`);
    if (k(gtx, "alt") !== "an") f.push("TAUSCH NUR ANGEKOMMEN: Mutante „alt“ wies die GTX-Ladung ab — der Fall 11:08 misst nichts");
    // (A184) der Fall 4496 16.12.: der Gau-Faden hält seinen ersten Auftrag 5192 s — der Tausch geht an; die Regel bis A184 wies ihn ab
    const gau = { ...steht, erst: "Arbeiter noch beim ersten Laden: gau (5 Aufträge offen) · 5192 s nach dem Laden der Seite" };
    if (k(gau) !== "an" || k(gau, "faden") !== "ab") f.push(`KERN WARTET NIE AUF DEN FADEN: Gau 5192 s → ${k(gau)}, Mutante „faden“ → ${k(gau, "faden")} (Soll an · ab)`); // prettier-ignore
    // der Nerv: 61 s hinter dem Tausch von platz2 → rot mit dem Halter; 59 s, die Folge und ein Blick schweigen
    const wart = { nr: 9, autor: "platz3", was: "tausch gelaende", weg: "/tausch", ankunft: D - 61e3, halterMs: { "platz2 tausch": 50e3, "platz4 probe": 11e3 } }; // prettier-ignore
    if (!/NERV KERN-TAUSCH WARTET .*Akt 9 .*wartete 61 s .*es hielt platz2 tausch \(50\.0 s\)/.test(kernTauschWartet(wart, D) || "")) f.push(`NERV KERN-TAUSCH WARTET blieb still nach 61 s: ${kernTauschWartet(wart, D)}`); // prettier-ignore
    if (kernTauschWartet({ ...wart, ankunft: D - 59e3 }, D) || kernTauschWartet({ ...wart, autor: "folge" }, D) || kernTauschWartet({ ...wart, weg: "/blick" }, D)) f.push("NERV KERN-TAUSCH WARTET feuerte ohne Bruch (59 s · Folge · Blick)"); // prettier-ignore
    const akt = { nr: 156, autor: "platz3", was: "tausch", weg: "/tausch", seit: D - 20e3 };
    if (!/NERV TAUSCH IN DIE LADUNG .*Akt 156 .*begann 10 s nach/.test(tauschLadungNerv(akt, D - 30e3) || "")) f.push(`NERV TAUSCH IN DIE LADUNG blieb still am Akt 156: ${tauschLadungNerv(akt, D - 30e3)}`); // prettier-ignore
    if (tauschLadungNerv(akt, null) !== null || tauschLadungNerv(akt, D - 10e3) !== null || tauschLadungNerv({ ...akt, autor: "folge" }, D - 30e3) !== null) f.push("NERV TAUSCH IN DIE LADUNG feuerte an angekommener Welt, an einer Ladung nach dem Akt oder an der Folge"); // prettier-ignore
    return f;
}

Object.assign(WERKBANK_NAMEN, { pulsSeite, KERN_WARTE_MS, kernTauschWartet, bildUrteil, WELT_HEIL, weltHeilen, HEIL_VORN, heilUrteilt, heilWartet, tuerRuht,ANKUNFT_STILL, ankunftStill, ankunftHeilNerv, VORHANG_STILL, vorhangStill, vorhangStillSelbsttest, ankunftStillSelbsttest, umzugEnde, zugOhneRufer, zugFrischNerv, umzugEndeSelbsttest, tauschAbsage, tauschLadungNerv, tauschAbsageSelbsttest }); // prettier-ignore
module.exports = { binden: () => { ({ BILD_PULS, TREPPE, schwarzUrteil } = WERKBANK_NAMEN); } }; // prettier-ignore
