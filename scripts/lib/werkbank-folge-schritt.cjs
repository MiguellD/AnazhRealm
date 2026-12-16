"use strict";
// werkbank-folge-schritt.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): folgeSchritt · folgeZurueck · nachleseUrteil · folgeNachlese · NACHLESE · URTEIL
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
require("./linie-luecke.cjs");
let { ABGLEICH_SEITE, BRUCH_STAND_JS, FOLGE_BEREIT, FOLGE_OHNE_WELT, FOLGE_WELT_SEITE, PORT, REITER_SEITE, SPROSSE_BRUCH, abgleichPlan, ankunftOffen, bruchForm, bruchFremd, bruchFremdTausch, bruchTauschVor, bruchFremdZeilen,bruchKopf, fehltZeile, folgeAnkunft, folgeGeaendert, folgeGit, folgeHolHaelt, folgeKonflikt, folgeLadeGrund, folgeOhneAntwort, folgeOhneStand, folgeRuheZeile, folgeSchwundUrteil, folgeStand, folgeSteht, folgeTraegt, folgeUrteil, folgeWip, folgeZug, fs, gitDa, gitKennung, gitRuf, gitText, gitZeile, kopfKann, ladeTafel, leseRuf, nebenRuf, opt, path, root, rufe, schwundFehlt, sprossenWechsel, stimmeNeu, stimmeOffen, stimmeSteht, landeMarkeLebt, folgeGlied, folgeLinieGelesen, weltNebenSchweigt, weltStand, weltStudioSeiten, zugReihe, folgeVorherKennung, folgeFielSchweigt } = WERKBANK_NAMEN; // prettier-ignore

// der Kopf, an dem ein Tausch der Folge fiel (die Welt blieb an ihrem): bis zur nächsten Landung fragt kein Schritt ihn noch einmal
WERKBANK_NAMEN.folgeFiel = null;
const folgeAnkunftRot = new Set(); // die Sätze, die nach einem Neu-Laden der Folge standen (unten, DAS ROT DER ANKUNFT)
// DIE NACHLESE (fluss 35; Markt Daetert 6.12.: der Kopf 5dbd9ffc landete 15:50 mit einem Neu-Laden der Meister-Welt, der Ort-Faden
// warf danach bei jedem Plan mit einem Wagen „THREE is not defined“ (teilKg baut den Wagen mit THREE, der Faden rechnet ohne), die Stufe
// `bauten` schloss nie, am Markt stand Wald. Der Satz stand 7–9× im Bruch-Buch der Welt — der Schritt, der ihn brachte, las kein
// Nachher (ein Akt hielt die Tür: „DIE WELT STEHT NICHT MEHR“), jeder spätere trug ihn schon im Vorher; `/akt.laut`, die Wunden und das
// Urteil blieben GRÜN, 47 min bis zum Täter, über zwei Geräte und einen Koordinator am Bild). Band: Henderson et al., „Flake Aware
// Culprit Finding“, ICST 2023 — Googles Linie findet den Täter von 13 600 Brüchen zu 96,1–97,5 % in log₂(n) Läufen; der Folge reicht
// eine Lesung: der Name im Satz und der Diff jedes Kopfs, den die Welt trug, als die Folge den Satz ZUERST sah. In JEDEM Takt liest die
// Folge, bevor sie einen Schritt geht, das Bruch-Buch der Welt (EIN Lese-Ruf) und die Ankunft aus `/akt`: eine Form, die sie nie sah,
// steht ROT am Kopf, dessen Diff der Seite einen ihrer Namen trägt (`bruchKopf`); eine Ankunft, deren Stufe nicht schließt
// (`ankunftOffen`), steht ROT am Täter eines Satzes (dieser Lese oder der letzten) — sonst am jüngsten Kopf der Seite, beim Namen so
// gesagt. Ein Satz ohne Kopf steht OFFEN, nie ROT; der Satz aus dem schreibenden Akt eines Machers gehört dem Betrieb
const NACHLESE = Object.freeze({ stunden: 3, koepfe: 60, formen: 4096, taeterMs: 30 * 60e3, schreibt: /^(tausch|probe|eval|erdbau|studio|hand|reload|methode|kopf)$/ }); // prettier-ignore
const folgeNach = { gesehen: null, ankunft: new Set(), taeter: null, diffe: new Map(), seite: null };
// der Diff eines Kopfs über die Dateien, die die Welt lädt (ohne Studio-Reiter, Tafeln, Skripte), gemerkt je Kopf
function nachleseDiff(h, seite) {
    const N = folgeNach;
    if (N.diffe.has(h)) return N.diffe.get(h);
    const dateien = gitRuf("diff-tree", "--no-commit-id", "--name-only", "-r", h).stdout.split("\n").map((d) => d.trim()).filter((d) => d && !FOLGE_OHNE_WELT.test(d) && !(REITER_SEITE.test(d) && !seite.includes(d)) && /\.(c?js|mjs|html)$/.test(d)); // prettier-ignore
    const d = dateien.length ? gitRuf("show", "--format=", "-U0", h, "--", ...dateien).stdout : "";
    N.diffe.set(h, d);
    if (N.diffe.size > 400) N.diffe.delete(N.diffe.keys().next().value);
    return d;
}
// die Köpfe, die die Welt (`welt`) zur Zeit `bis` schon trug: ohne Merge, die letzten NACHLESE.stunden, der jüngste zuerst
function nachleseKoepfe(welt, bis) {
    const z = gitRuf("log", "--no-merges", `--since=${NACHLESE.stunden} hours ago`, `-${NACHLESE.koepfe}`, "--format=%h %ct %an: %s", welt).stdout; // prettier-ignore
    return z.split("\n").filter(Boolean).map((l) => { const [h, ct] = l.split(" "); return { h, ct: +ct * 1000, zeile: `${h} ${l.slice(h.length + ct.length + 2)}`.slice(0, 150) }; }).filter((k) => k.ct <= bis); // prettier-ignore
}
// rein bis auf `kopfVon` (Satz → { h, zeile } oder null): der Stand der Welt (`s` aus BRUCH_STAND_JS) und ihre Ankunft gegen das
// Gedächtnis `N` → null (nichts Neues) oder der Schritt der Nachlese für den EINEN Täter, den sie zuerst nennt (die anderen Sätze
// bleiben ungelesen für den nächsten Takt)
function nachleseUrteil(N, s, ankunft, kopfVon, jetzt, jungster) {
    if (!s || !Array.isArray(s.bruch)) return null;
    const erst = !N.gesehen;
    if (erst) N.gesehen = new Map();
    const neu = [];
    for (const b of s.bruch) {
        const k = bruchForm(b);
        if (N.gesehen.has(k) || neu.some((x) => x.k === k)) continue;
        if (erst || SPROSSE_BRUCH.test(b)) N.gesehen.set(k, jetzt);
        else neu.push({ b, k });
    }
    while (N.gesehen.size > NACHLESE.formen) N.gesehen.delete(N.gesehen.keys().next().value);
    const offen = [];
    let taeter = null;
    const rot = [];
    for (const x of neu) {
        const akt = / \[Akt \d+ · ([^·\]]+?) · ([^\]]*)\]\s*$/.exec(x.b);
        const fremd = bruchFremd(x.b);
        const schreibt = akt && akt[1].trim() !== "folge" && NACHLESE.schreibt.test(akt[2].trim());
        if ((fremd && !akt) || schreibt) {
            N.gesehen.set(x.k, jetzt);
            continue; // der Betrieb (Nerv, Werkstatt, Tür) oder der schreibende Akt eines Machers
        }
        const t = kopfVon(x.b);
        if (!t) {
            N.gesehen.set(x.k, jetzt);
            offen.push(`ohne Kopf (kein Diff der Seite nennt einen Namen des Satzes): ${x.b.slice(0, 200)}`);
            continue;
        }
        if (taeter && t.h !== taeter.h) continue; // ein anderer Täter: der nächste Takt
        taeter = t;
        N.gesehen.set(x.k, jetzt);
        rot.push("Bruch-Buch: " + x.b);
    }
    if (taeter) N.taeter = { ...taeter, um: jetzt };
    const frueher = N.taeter && jetzt - N.taeter.um < NACHLESE.taeterMs ? N.taeter : null; // der Täter einer früheren Lese, solange er jung ist
    const a = ankunftOffen(ankunft);
    if (a && !N.ankunft.has(a.key) && !erst) {
        const an = taeter || frueher || jungster();
        if (an && (!taeter || an.h === taeter.h)) {
            N.ankunft.add(a.key);
            rot.push(`${a.zeile}${taeter || frueher ? "" : " — kein Satz des Bruch-Buchs nennt einen Kopf, es steht am jüngsten Kopf der Seite"}`); // prettier-ignore
            taeter = an;
        }
    } else if (a && erst) N.ankunft.add(a.key);
    if (!rot.length) return offen.length ? { offen } : null;
    return { taeter, rot, offen };
}
async function folgeNachlese(akt, welt) {
    const N = folgeNach;
    if (!akt || !akt.welt) return null;
    const s = (await leseRuf(`return ${BRUCH_STAND_JS};`).catch(() => null))?.ergebnis;
    if (!N.seite || N.seite.welt !== welt) N.seite = { welt, liste: weltStudioSeiten(gitRuf("show", `${welt}:index.html`).stdout) };
    const seite = N.seite.liste;
    const gesehen = new Map(((s && s.bruch) || []).map((b, i) => [b, (s.bruchSeit && s.bruchSeit[i]) || Date.now()]));
    const kopfVon = (b) => {
        // zuerst der fremde Tausch, der in der Welt steht (`akt.fremd`): definiert sein Buch den Rahmen des Wurfs, ist er der Täter
        const ft = bruchFremdTausch(b, akt.fremd, (d) => gitRuf("show", `${welt}:${d}`).stdout);
        if (ft) return ft;
        const K = nachleseKoepfe(welt, Math.min(gesehen.get(b) || Date.now(), Date.now()));
        const h = bruchKopf(b, K.map((k) => k.h), (x) => nachleseDiff(x, seite));
        // trägt der Satz der GPU-Wache keinen Namen, ist der jüngste Tausch vor seiner ersten Uhr der Täter (`bruchTauschVor`), nie „ohne Kopf“
        return h ? K.find((k) => k.h === h) : bruchTauschVor(b, akt.tausch, gesehen.get(b), Date.now(), NACHLESE.taeterMs);
    };
    const j = () => nachleseKoepfe(welt, Date.now()).find((k) => nachleseDiff(k.h, seite)) || null;
    const u = nachleseUrteil(N, s, akt.ankunft, kopfVon, Date.now(), j);
    if (!u) return null;
    if (!u.rot) {
        for (const z of u.offen) console.log(`FOLGE ${new Date().toTimeString().slice(0, 8)} NACHLESE OFFEN: ${z}`);
        return null;
    }
    return { ziel: welt, landungen: [u.taeter.zeile], koepfe: u.taeter.autor ? [] : [gitText("rev-parse", u.taeter.h)], taeter: [u.taeter.zeile], tat: [`Nachlese: die Welt an ${welt.slice(0, 8)} meldet, was kein Schritt las — der Täter nach dem Namen im Satz und dem Diff der Seite`], rot: u.rot, offen: u.offen, steht: [], nachlese: true }; // prettier-ignore
}
// (A134) DER WERKTISCH EINES MACHERS (rein bis aufs Lesen): ein Baum, dessen Heim (`werkbank-heim.json`, `brief --baum`) einen Macher nennt —
// seine ungebuchte Arbeit hält die Folge; jeder andere Baum ist der einer geteilten Tür und trägt nie ungebuchte Arbeit → true | false
function folgeWerktisch(baum, lies = (b) => require("./welt-boot.cjs").heimLesen(b)) {
    const h = lies(baum);
    return !!(h && typeof h.macher === "string" && h.macher);
}
// EIN SCHRITT DER FOLGE: null — die Welt trägt den Stand `von`; sonst { ziel, landungen, tat, rot, haelt }
async function folgeSchritt(von, w = {}) {
    // `von` am Remote (origin/<zweig>) holt der Schritt selbst; ein lokaler Stand steht schon im Klon
    const fern = /^origin\/(.+)$/.exec(von);
    const refAm = () => gitKennung(von) || null;
    const vorher = fern ? refAm() : null;
    // das Holen hat eine Frist (A65: ein fetch ohne Frist hielt die Folge der OMEN stumm, der Wachhund des Hüters sah es erst
    // nach 300 s): 45 s am Stück, ein Fluss unter 1 kB/s über 30 s bricht ab (git-config http.lowSpeedLimit/lowSpeedTime)
    const holen = fern ? require("child_process").spawnSync("git", ["-c", "http.lowSpeedLimit=1000", "-c", "http.lowSpeedTime=30", "fetch", "-q", "origin", fern[1]], { cwd: root, encoding: "utf8", timeout: 45000, windowsHide: true }) : { status: 0 }; // prettier-ignore
    if (holen.error) holen.stderr = `die Frist des Holens (45 s) riss — ${holen.error.code || holen.error.message}`;
    const nachher = holen.status !== 0 ? refAm() : null;
    const haelt = folgeHolHaelt(holen.status, vorher, nachher, (a, b) => gitDa("merge-base", "--is-ancestor", a, b).status === 0); // prettier-ignore
    if (haelt) return { haelt: "git fetch " + von + ": " + gitZeile(holen), landungen: [], tat: [], rot: [] };
    const ziel = gitText("rev-parse", von);
    // (A65) DIE LESUNG DER LINIE: je Takt nennt die Folge der Tür, was sie las und wann — schweigt sie, sagt die Tür es (`linieLesung`)
    // (A115) die Lesung im Schritt stellt die Uhr des eigenen Takts der Lesung (`folgeLesungTakt`) zurück
    // (A134) die Lesung trägt die ungebuchte Arbeit des Tür-Baums (`wip`, leer = []): an ihr sieht der Rufer, welcher Baum die Folge hält
    const baumWip = String(folgeGit(root)(["status", "--porcelain", "--untracked-files=no"]).stdout || "").split("\n").filter((z) => z.length > 3).map((z) => z.slice(3).trim().replace(/^.* -> /, "").replace(/^"|"$/g, "")); // prettier-ignore
    if (ziel) folgeLinieGelesen(ziel), await folgeGlied("die Meldung der Linie (/weltkopf)", 10000, () => rufe("/weltkopf", { linie: ziel, takt: w.takt || null, wip: baumWip.slice(0, 20) }).catch(() => null), { ersatz: null, bleibt: true }); // prettier-ignore
    // DIE WELT TRÄGT IHREN KOPF (`/akt` welt: der Kopf, den die Seite zuletzt ganz trug — beim Laden, nach jedem ganzen Schritt):
    // verglichen wird Welt ↔ Linie, nie Baum ↔ Linie — wer den Baum ohne Tausch bewegte, ließ die Welt hinter sich, und die Folge
    // holt sie nach. Eine Welt ohne diese Zahl (vor dem Neustart der Werkbank) steht am Kopf des Baums
    const akt = await folgeGlied("der Akt der Tür im Schritt (/akt)", 10000, () => rufe("/akt").catch(() => ({})), { ersatz: {}, bleibt: true });
    const vorn = (a, b) => gitDa("merge-base", "--is-ancestor", a, b).status === 0;
    const kopf = gitText("rev-parse", "HEAD");
    // DER STAND DER WELT (`weltStand`, A85): neben der Linie (der Klon kennt den Kopf, er ist kein Vorfahr) tauscht die Folge den Unterschied
    // Welt ↔ Baum und setzt den Kopf — bis 13.12. hieß „kein Vorfahr“ still „am Baum“, und die Tür blieb an einem Kopf in keinem Zweig
    let marke = null;
    try { marke = JSON.parse(fs.readFileSync(path.resolve(root, gitText("rev-parse", "--git-dir"), "werkbank-lande.json"), "utf8")); } catch { marke = null; } // prettier-ignore
    const lebt = (pid) => { try { return process.kill(pid, 0), true; } catch (e) { return !!(e && e.code === "EPERM"); } }; // prettier-ignore
    const wst = weltStand(akt.welt || null, kopf, { kennt: (h) => !!gitKennung(`${h}^{commit}`), vorn, landet: landeMarkeLebt(marke, lebt, Date.now()) }); // prettier-ignore
    if (wst.fall === "landet") return (console.log(`FOLGE · ${wst.zeile} (Kopf ${String(marke.kopf || "").slice(0, 10)}, seit ${Math.round((Date.now() - marke.seit) / 1000)} s)`), null); // prettier-ignore
    const welt = wst.welt;
    // DIE NACHLESE VOR DEM SCHRITT (`folgeNachlese`): was die Welt seit dem letzten Lesen meldete, steht beim Täter, bevor ein neues Vorher es
    // verschluckt — der Schritt geht im nächsten Takt
    // (A115) DIE LANDUNG GEHT VOR: die Nachlese hat eine Frist und bricht bei einer Landung; wartet ein Kopf der Linie, den die Welt nicht
    // trägt, steht ihr Rot beim Täter im Log und die Welt tauscht zuerst — bis 13.12. schob ein stehender Bruch den Schritt Takt um Takt
    const nl = await folgeGlied("die Nachlese (Bruch-Buch der Welt)", 20000, () => folgeNachlese(akt, welt).catch((e) => (console.log(`FOLGE NACHLESE wirft: ${String((e && e.message) || e).slice(0, 200)}`), null)), { ersatz: null }); // prettier-ignore
    const wartet = !!(nl && ziel && welt && ziel !== welt && !vorn(ziel, welt));
    if (wartet) for (const x of nl.rot) console.log(`FOLGE NACHLESE ROT (die Landung ${ziel.slice(0, 8)} geht vor; ${nl.taeter[0]}): ${x}`);
    if (nl && !wartet) return nl;
    const baumDa = vorn(ziel, kopf);
    // die Welt steht am Kopf — oder ein Tausch fiel an DIESEM Kopf (`folgeFiel`) und an DIESEM Vorher (A160, `folgeFielSchweigt`): sein ROT
    // steht, die nächste Landung tauscht vorwärts; trägt die Welt seither anderes, versucht die Folge den Kopf EINMAL erneut
    const vorherKennung = folgeVorherKennung(akt);
    const gefallen = WERKBANK_NAMEN.folgeFiel;
    const fiel = folgeFielSchweigt(gefallen, kopf, vorherKennung);
    if (gefallen && gefallen.kopf === kopf && !fiel) console.log(`FOLGE · das Vorher änderte sich seit dem Rückzug an ${kopf.slice(0, 8)} (${gefallen.vorher} → ${vorherKennung}) — die Folge versucht den Kopf einmal erneut`); // prettier-ignore
    // der unbekannte Kopf (`unbekannt`): getauscht wird, was der letzte Tausch je Datei anders trägt als der Baum
    const fremd = wst.fall === "unbekannt" ? [...new Map((akt.tausch || []).map((t) => [t.datei, t.blob || null])).entries()].filter(([d, b]) => b && b !== gitKennung(`${kopf}:${d}`)).map(([d]) => d) : []; // prettier-ignore
    // (platz8, A159) DIE VERPASSTEN SEITEN (`entwurfVerpasst`): der Plan liest den STAND DER WELT gegen die Linie, nie nur zwei Köpfe
    const verpasst = WERKBANK_NAMEN.entwurfVerpasst(akt.entwurfLinie, (d, k) => gitKennung(`${k}:${d}`), kopf);
    if (verpasst.length) console.log(`FOLGE · ${verpasst.length} Seite(n) an altem sha gegen die Linie — die Folge holt sie nach: ${verpasst.join(", ")}`); // prettier-ignore
    // trägt die Welt am unbekannten Kopf schon jede Datei des Baums, nennt die Folge ihr nur den Kopf
    if (baumDa && wst.fall === "unbekannt" && !fremd.length && !verpasst.length && !fiel) {
        const r = await rufe("/weltkopf", { kopf }).catch(() => null);
        console.log(`FOLGE · ${wst.zeile} — keine Datei anders, der Kopf ${r && r.welt ? "gesetzt" : "NICHT gesetzt"}`);
        return null;
    }
    const schweigt = baumDa && ((welt === kopf && !fremd.length && !verpasst.length) || fiel);
    // DER NERV (`weltNebenSchweigt`): ein Schweigen an einer Welt neben der Linie oder an einem unbekannten Kopf mit fremdem Stoff reißt
    const riss = weltNebenSchweigt(wst, schweigt, fiel);
    if (riss) console.log(`NERV weltNebenSchweigt · ${riss} · Täter scripts/lib/werkbank-folge-schritt.cjs folgeSchritt`);
    if (schweigt) return null;
    const basis = gitText("merge-base", welt, ziel);
    const landungen = gitText("log", "--no-merges", "--format=%h %an: %s", `${basis}..${baumDa ? kopf : ziel}`).split("\n").filter(Boolean).map((z) => z.slice(0, 150)); // prettier-ignore
    // die Köpfe dieses Schritts beim ganzen Namen (auch die Merges): je Kopf legt die Folge ihr Urteil ab (`urteilAblegen`)
    const koepfe = gitText("rev-list", `${basis}..${baumDa ? kopf : ziel}`).split("\n").filter(Boolean);
    const o = { ziel, landungen, koepfe, tat: [], rot: [], haelt: null };
    if (wst.zeile) o.tat.push(wst.zeile);
    else if (welt !== kopf) o.tat.push(`die Welt wst an ${welt.slice(0, 8)}, der Baum an ${kopf.slice(0, 8)} — sie holt ${gitText("rev-list", "--count", `${welt}..${kopf}`)} Köpfe nach`); // prettier-ignore
    const dateien = [...new Set([...folgeGeaendert(basis, ziel), ...(welt !== kopf ? folgeGeaendert(welt, kopf) : []), ...fremd.filter((d) => !FOLGE_OHNE_WELT.test(d)), ...verpasst])]; // prettier-ignore
    o.dateien = dateien;
    // DIE UNGEBUCHTE ARBEIT DES BAUMS (`folgeWip`): ihr Autor ist der letzte Tausch der Welt an der Datei; ein echter Konflikt hält,
    // VOR jedem Griff, und steht beim Autor (Bruch-Buch `an <autor>:`, `werkbank karte`)
    const autorVon = (d) => [...(akt.tausch || [])].reverse().map((t) => t.datei === d && !/^(laden|folge)$/.test(t.autor) ? t.autor : null).find(Boolean) || null; // prettier-ignore
    let wip = baumDa ? { faelle: [], konflikt: [] } : folgeWip(folgeGit(root), root, ziel, autorVon);
    // (A134) DER BAUM EINER GETEILTEN TÜR TRÄGT NIE UNGEBUCHTE ARBEIT (raum-halter.cjs „DER BAUM DES WÄCHTERS IST KEIN WERKTISCH“; OMEN :4851
    // 14.12.: die Folge hielt 16:53–18:10 an phyto-wald.js, kein Griff über den Raum erreichte den Baum): ohne Heim eines Machers
    // (`werkbank-heim.json` mit `macher`, `brief --baum`) legt die Folge die Fassung als Patch ab (artifacts/werkbank/folge-wip-*.patch), stellt
    // die Datei auf HEAD und zieht im selben Schritt weiter — der Werktisch eines Machers hält wie bisher. Band: git-checkout(1) „restore
    // working tree files“ + Bazel RE v2 (2019) Soll 0 Dateien im Baum des Werkers; Soll Halte der Folge am Tür-Baum, die eine Hand brauchen, 0
    if (wip.konflikt.length && !folgeWerktisch(root)) {
        const ort = path.join(root, "artifacts", "werkbank");
        const r = WERKBANK_NAMEN.zurueckImBaum(wip.konflikt.map((k) => k.d), { git: (...a) => folgeGit(root)(a), autor: "folge-wip", ablegen: (n, t) => (fs.mkdirSync(ort, { recursive: true }), fs.writeFileSync(path.join(ort, `folge-wip-${n}`), t), path.join(ort, `folge-wip-${n}`)) }); // prettier-ignore
        for (const x of r.zurueck) {
            const k = wip.konflikt.find((y) => y.d === x.datei) || {};
            const z = `FOLGE RÄUMT den Baum der Tür: ${x.datei} (WIP ${k.autor || "ohne Autor"}, ${k.grund || "Konflikt"}) auf HEAD, die Fassung liegt in ${x.wip}`; // prettier-ignore
            console.log(z), o.tat.push(z);
            await nebenRuf(`r._bruchMelden(${JSON.stringify(`an ${k.autor || "den Autor des WIP"}: ${z} — der Baum einer geteilten Tür ist kein Werktisch; dein Stand reist mit \`tausch\` aus deinem Baum`)}); return 1;`).catch(() => null); // prettier-ignore
        }
        for (const f of r.fehler) console.log(`FOLGE RÄUMT NICHT: ${f}`);
        if (r.zurueck.length) wip = folgeWip(folgeGit(root), root, ziel, autorVon);
    }
    if (wip.konflikt.length) {
        const z = wip.konflikt.map((k) => `${k.d} (WIP ${k.autor || "ohne Autor"}, Linie ${k.linie.join("/")}: ${k.grund})`).join(", ");
        o.haeltDateien = wip.konflikt.map((k) => k.d); // (A134) die Tür nennt den Halt mit Datei (/weltkopf → akt.folgeHaelt), nie „folgt“
        o.haelt = `Konflikt des WIP mit ${von} an ${z} — nichts angefasst, der Autor führt (git merge-file <datei> HEAD:<datei> ${von}:<datei>)`;
        for (const k of wip.konflikt)
            await nebenRuf(`r._bruchMelden(${JSON.stringify(`an ${k.autor || "den Autor des WIP"}: FOLGE HÄLT an ${k.d} — dein WIP und ${k.linie.join("/")} auf der Linie (${k.grund}); mische dreiseitig und speichere, die Folge zieht im nächsten Takt`)}); return 1;`).catch(() => null); // prettier-ignore
        return o;
    }
    // der Konflikt mit dem eigenen Zweig hält, BEVOR git den Baum anfasst (`folgeKonflikt`: ein Wegwerf-Index, nie der Baum)
    const k = baumDa ? null : folgeKonflikt(folgeGit(root), gitText("merge-base", "HEAD", ziel), ziel);
    if (k && k.werkzeug) {
        o.haelt = `Werkzeug-Fehler der Probe (kein Konflikt): ${k.werkzeug}`;
        return o;
    }
    if (k) {
        o.haelt = `Konflikt des eigenen Zweigs mit ${von} an ${k.an.join(", ")} — von Hand führen`;
        return o;
    }
    // DIE FOLGE ÜBERLEBT EINEN main, DER NICHT STEHT (2.12. 23:13, main f2250502: die Welt stand 57 min nicht; die Schleife fiel am
    // Stand und hätte die Heilung nie geholt — der Vorher-Stand einer Welt, die nicht steht, wirft bei jeder weiteren Landung):
    // ohne Vorher-Stand folgt sie trotzdem, die Heilung kommt als nächste Landung.
    // Der Plan steht VOR dem Merge, am Manifest der Landung (`git show` — der Baum trägt es noch nicht): er entscheidet das Vorher.
    // DIE EINE TAFEL (`ladeTafel`, takt 15): dieselbe, die `lande` dem Macher vor dem Schieben nennt
    const { manifestZiel, plan, formWechsel, kalt: kaltZiel, seite: seiteZiel } = ladeTafel(dateien, ziel, welt);
    if (plan.reiter.length) o.tat.push(`${plan.reiter.join(", ")} gehört dem Reiter des Studios — die Welt lädt es nicht`);
    if (plan.fremd.length) o.tat.push(`${plan.fremd.join(", ")}: die Seite nennt sie nie — keine Welt lädt neu${plan.dienste.length ? `; neu starten muss der Dienst ${plan.dienste.join(", ")}` : ""}`); // prettier-ignore
    if (formWechsel && !formWechsel.length) o.tat.push("cores.manifest.json wechselt nur Felder, die die Seite nie liest (id · scripts · ns · vertrag gleich) — kein Neu-Laden"); // prettier-ignore
    // DER EIGENE KOPF AM HASH (K1): ein Buch, dessen Fassung am Ziel die Welt schon trägt (der `tausch` seines Autors ließ
    // sie GRÜN in der Welt, `/akt` tausch[].blob), tauscht die Folge nicht noch einmal — ein Kern nur, wenn alle seine bewegten Bücher
    // die Bücher der Seite, die dieser Schritt in die Welt trägt (der Stoff des Zurück, `folgeZurueck`)
    o.buecher = [...new Set([...plan.stamm, ...manifestZiel.filter((c) => plan.kerne.includes(c.id)).flatMap((c) => c.scripts).filter((d) => dateien.includes(d))])]; // prettier-ignore
    o.basis = basis;
    const amZiel = (d) => gitKennung(`${ziel}:${d}`);
    const traegt = folgeTraegt(akt.tausch, amZiel);
    const schonDa = [...plan.stamm.filter(traegt), ...plan.kerne.filter((k) => { const b = (manifestZiel.find((c) => c.id === k) || { scripts: [] }).scripts.filter((d) => dateien.includes(d)); return b.length > 0 && b.every(traegt); })]; // prettier-ignore
    if (schonDa.length) {
        plan.stamm = plan.stamm.filter((d) => !schonDa.includes(d));
        plan.kerne = plan.kerne.filter((k) => !schonDa.includes(k));
        o.tat.push(`die Welt trägt ${schonDa.join(", ")} schon (der Schub des Autors) — kein zweiter Tausch`);
    }
    const beruehrt = plan.kerne.length || plan.laden.length || plan.stamm.length;
    // DIE FOLGE SAMMELT NEU LADENDE KÖPFE (Koordinator 4.12. (8b): 29 von 70 Schritten luden heute neu, die Welt wurde nie älter als
    // ≈ 5 min, der Preis FEHLTE an jedem — „der Ring trägt nur 39–45 s“): solange die Welt ihren Ring für die Tafel noch nicht trug
    // (`w.jung`, FOLGE_SAMMEL), zieht ein Schritt, der neu laden müsste, nicht — er sammelt, die Tafel liest weiter; ein Schritt ohne
    // Neu-Laden geht sofort. Kein Kopf wartet länger als bis zum Ring der Welt (spätestens FOLGE_SAMMEL.maxMs nach ihrem Laden)
    if (plan.laden.length && w.jung && welt === kopf) {
        o.sammelt = `${landungen.length} Köpfe vor dem Neu-Laden (${plan.laden.slice(0, 3).join(", ")}${plan.laden.length > 3 ? " …" : ""}) — ${w.jung}`;
        return o;
    }
    const stand = () => folgeStand();
    // DIE FOLGE ZIEHT IMMER (fluss 42; Fund ffe2ed398e, GTX 4490 6.12.: „die Folge tauscht neue Köpfe erst ein, wenn die Welt steht“ —
    // das Vorher wartete bis 600 s auf die Welt, der Baum nahm den Kopf erst DANACH, und jede Heilung der Tür lud die hängende Welt am
    // alten Baum neu: 25 min und 988 s ohne den heilenden Kopf): EIN Blick, ob die Welt bereit ist — steht sie nicht, gibt es kein
    // Vorher, der Kopf geht sofort in Baum und Welt, und die Zeile sagt laut, dass sie ihn im Hängen nahm. Band: Mars Pathfinder 1997
    // (JPL, Glenn Reeves) — die Korrektur ging an die Sonde, während sie in Neustarts hing; der Empfang hängt nie an der Hauptschleife
    const blick = !beruehrt ? null : await leseRuf(FOLGE_WELT_SEITE).catch((e) => ({ fehler: String((e && e.message) || e) }));
    const haengt = blick ? (blick.ergebnis && blick.ergebnis.nein) || (!blick.ergebnis && (blick.fehler || "die Seite antwortet nicht")) || null : null; // prettier-ignore
    if (haengt) o.tat.push(`IM HÄNGEN genommen: die Welt stand nicht (${String(haengt).slice(0, 120)}) — die Folge wartet nicht auf sie`);
    // das Vorher ist die Welt, wie sie steht — kein Laden VOR dem Schritt (bis hier lud ein neu ladender Schritt ohne frischen Stand
    // zweimal, nur damit Zeit und Arbeit frisch gegen frisch stünden; über ein Neu-Laden urteilen sie jetzt nicht, unten)
    const vor = !beruehrt ? null : haengt ? folgeOhneStand(`die Welt stand vor dem Schritt nicht — ${haengt}`) : await stand().catch(folgeOhneStand); // prettier-ignore
    const halt = baumDa ? null : folgeZug(folgeGit(root), root, ziel, wip.faelle);
    if (halt) {
        o.haelt = halt;
        return o;
    }
    if (wip.faelle.length) o.tat.push(`WIP mitgenommen: ${wip.faelle.map((x) => `${x.d} ${x.fall}`).join(", ")}`);
    if (!beruehrt) {
        await rufe("/weltkopf", { kopf: gitText("rev-parse", "HEAD") }).catch(() => null);
        o.tat.push("keine Datei der Seite — die Welt bleibt");
        return o;
    }
    if (plan.laden.length) {
        const grund = folgeLadeGrund(plan.laden, kaltZiel, ziel, formWechsel);
        console.log(`FOLGE ${new Date().toTimeString().slice(0, 5)} LÄDT NEU: ${grund}`);
        await rufe("/reload", { grund: { klasse: "kalt: Kopf ohne heißen Weg", text: grund } });
        o.tat.push(`neu geladen (${plan.laden.slice(0, 4).join(", ")}${plan.laden.length > 4 ? ` … ${plan.laden.length}` : ""})`);
    } else {
        // DER KOPF TAUSCHT ALS EIN ZUG (die Werkbank `/tausch { zug }`): alle Bücher bei stehendem Loop, dann EIN erster Takt — bis
        // hier tauschte die Folge Buch für Buch, und der Takt nach dem ersten lief gegen das alte zweite (4.12.: tag, dirigent-ankunft)
        // (A134) DER FREMDE BLOB UNTER DER LINIE (linie-luecke.cjs; OMEN 15.12. ≈ 07:0x: platz4s lebender gelaende-core.js vor den Lava-Köpfen,
        // die Folge brachte `G.lavaStrom`-Leser, die Welt fiel): schuldet ein lebender fremder Tausch ein Glied, das ein Buch dieses Zugs
        // ruft, fährt der ganze Zug seines Autors im SELBEN Zug zur Linie zurück, mit Wort an ihn — nie fällt die Welt
        const rueck = folgeLinieLuecke(akt.tausch, amZiel, ziel, plan, manifestZiel, dateien);
        for (const z of rueck.ungelesen) console.log(`FOLGE ${z}`), o.tat.push(z);
        for (const z of rueck.zeilen) {
            console.log(`FOLGE ${new Date().toTimeString().slice(0, 5)} NIMMT ZURÜCK ${z}`), o.tat.push(`nimmt zurück ${z}`);
            await nebenRuf(`r._bruchMelden(${JSON.stringify(z)}); return 1;`).catch(() => null);
        }
        const zug = zugReihe([...[...plan.kerne, ...rueck.kerne].map((k) => ({ kern: k })), ...[...plan.stamm, ...rueck.stamm].map((d) => ({ datei: d }))], manifestZiel); // prettier-ignore
        const nerv = WERKBANK_NAMEN.linieLueckeHaelt(rueck.faellt, [...plan.stamm, ...rueck.stamm, ...manifestZiel.filter((c) => [...plan.kerne, ...rueck.kerne].includes(c.id)).flatMap((c) => c.scripts)]); // prettier-ignore
        if (nerv) console.log(nerv), o.rot.push(nerv);
        const tausche = (z) => rufe("/tausch", { zug: z }).catch((e) => ({ fehler: String((e && e.message) || e), riss: true }));
        let t = await tausche(zug);
        // DIE TÜR ANTWORTETE NICHT ≠ DER TAUSCH FIEL (fluss 20; Meister 5.12. 16:51: die Frist der Tür endete den Tausch-Akt nach 65 s —
        // der Tausch selbst lag nach 395 ms in der Seite, die Zeit fraß die Buchführung danach —, die Folge las „fiel“ und lud die Seite
        // 117 s neu): endet die Frist den Akt (`laut`) oder reißt die Verbindung, fragt die Folge, was die Seite trägt (`/akt` tausch,
        // die Fassung je Buch am Blob), und tauscht nur, was noch fehlt — EINMAL
        if (folgeOhneAntwort(t)) {
            const traegtNun = folgeTraegt((await rufe("/akt").catch(() => ({}))).tausch, amZiel);
            const buecherVon = (x) => (x.datei ? [x.datei] : (manifestZiel.find((c) => c.id === x.kern) || { scripts: [] }).scripts.filter((d) => dateien.includes(d))); // prettier-ignore
            // ein Kern ohne Bücher im Manifest trägt nichts (fluss 21: bis hier hieß die leere Liste „getragen“ — every über nichts)
            const fehlt = zug.filter((x) => { const b = buecherVon(x); return !b.length || !b.every(traegtNun); }); // prettier-ignore
            // EIN HALBER ZUG LÄDT FRISCH (fluss 28; 05:02 trug die Seite 7 von 10 Büchern, „der Rest tauschte noch einmal“ in eine Welt,
            // deren Ableitung mitten im Zug abbrach — Daetert halb, der Kopf grün): fehlt ein Buch, lädt die Welt frisch am Ziel
            o.tat.push(`die Tür antwortete nicht (${String(t.fehler).slice(0, 120)}) — die Seite trägt ${zug.length - fehlt.length} von ${zug.length} Büchern am Ziel${fehlt.length ? " — ein halber Zug: die Welt lädt frisch" : ""}`); // prettier-ignore
            if (fehlt.length) {
                const t0 = Date.now();
                await rufe("/reload", { grund: { klasse: "Zug halb angekommen", text: `${fehlt.length} von ${zug.length} Büchern fehlten nach dem Zug (${fehlt.map((x) => x.kern || x.datei).slice(0, 3).join(", ")})` } }); // prettier-ignore
                t = { neuGeladen: true, neuLaden: `${fehlt.length} von ${zug.length} Büchern fehlten nach dem Zug`, stehtMs: Date.now() - t0 };
            } else t = { zug: zug.map((x) => ({ kern: x.kern || x.datei })), stehtMs: t.ms || 0 };
        }
        for (const z of t.zug || []) if (z.alt && z.alt.length) o.rot.push(`Tausch ${z.kern}: am Wirt hält das alte Buch — ${z.alt.join(", ")}`);
        // ein Faden, der noch rechnete, quittiert, sobald er dran ist — der nächste Akt (die Stimme der Folge) wartet ihn ab (fluss 25)
        for (const z of t.zug || []) if (z.wartet && z.wartet.length) o.tat.push(`${z.kern}: ${z.wartet.join(", ")}`);
        const kern = t.kern || zug.map((x) => x.kern || x.datei).join(" + ");
        if (t.fehler) {
            // DAS BUCH, DAS NICHT TAUSCHT, LÄDT DIE SEITE NICHT (fluss 20, Wort des Schöpfers 5.12.: „sofern etwas ändert das durch die
            // pipline fliesst … müsste es auch ohne neustart gehen“; Band: Erlang/OTP release_handler — schlägt die Installation fehl,
            // läuft der alte Stand weiter; Vite HMR — der Fehler steht, bis die nächste Änderung ihn heilt): ROT beim Namen als Streifen,
            // die Welt bleibt an ihrem Kopf (`/weltkopf` nicht gesetzt), die nächste Landung tauscht das Buch vorwärts (`folgeFiel`
            // hält den Schritt bis dahin still). Neu laden heißt nur noch, was erklärt kalt ist (`plan.laden`)
            o.tauschFiel = `Tausch ${kern}: ${t.fehler}`;
            o.rot.push(o.tauschFiel);
            WERKBANK_NAMEN.folgeFiel = { kopf: gitText("rev-parse", "HEAD"), vorher: vorherKennung };
            o.tat.push(`kein Neu-Laden: die Welt bleibt an ${welt.slice(0, 8)} für ${kern} — die nächste Landung tauscht vorwärts`);
        } else if (t.neuGeladen) o.tat.push(`neu geladen (${kern} — ${t.neuLaden}, ${t.stehtMs} ms)`);
        else {
            o.tat.push(`${t.zug.map((z) => `${z.kern}${z.ms ? ` ${z.ms} ms` : ""}${z.fahrtNeu && z.fahrtNeu.length ? ` (fährt neu: ${z.fahrtNeu.join(", ")})` : ""}`).join(" + ")} heiß getauscht${t.zug.length > 1 ? ` als EIN Zug` : ""} (${t.stehtMs} ms)`); // prettier-ignore
            // was die Naht hergab und was der Tausch hob (takt 12, `speicherFalte` → `zeile`) — an jedem Gerät in der Zeile der Folge
            if (t.speicher && t.speicher.zeile) o.tat.push(t.speicher.zeile);
            const amOrt = t.zug.filter((z) => z.amOrt).map((z) => z.kern);
            if (amOrt.length) o.tat.push(`am Ort neu angekommen (${amOrt.join(" + ")} — der Zustand reiste, die Seite blieb warm)`);
            // was ein Tausch neu ableitete, statt die Welt am Ort zu laden (takt 3 68688010: KERN_TAUSCH nennt je Buch seine kleinste Grenze)
            const abg = t.zug.filter((z) => z.abgeleitet && z.abgeleitet.length);
            if (abg.length) o.tat.push(`neu abgeleitet statt am Ort geladen: ${abg.map((z) => `${z.kern}: ${z.abgeleitet.join(" · ")}`).join(" | ")}`);
            // DIE FASSUNG IM ZUG (huelle 7.12., Netz: die Zeile des tetrapoda-Tauschs stand nur im Puffer der Seite, 50 Zeilen): je Buch,
            // dessen Abgeleitetes sich meldet (`_abgeleitetMelden`), alt · neu · offen im Augenblick des Tauschs (Stamm `_fassungZahl`)
            const fas = t.zug.filter((z) => z.fassung && z.fassung.includes("("));
            if (fas.length) o.tat.push(`Fassung: ${fas.map((z) => `${z.kern}: ${z.fassung}`).join(" | ")}`);
        }
    }
    // die Welt trägt jetzt den Kopf des Baums (ein Neuladen setzt ihn selbst beim Laden) — nur, wenn kein Tausch fiel
    if (!o.tauschFiel) (WERKBANK_NAMEN.folgeFiel = null), await rufe("/weltkopf", { kopf: gitText("rev-parse", "HEAD") }).catch(() => null);
    // DIE WELT KOMMT ZUR RUHE, BEVOR SIE VERGLICHEN WIRD (3.12.: zwei rote Landungen nach dem Neuladen — fa2a0ad8 „310646 → 355975
    // Dreiecke, 33.9 → 68.9 ms“ und d4f0d180 „307935 → 378287 Dreiecke“; BEIDE waren der Vergleich einer lange laufenden mit einer
    // frisch geladenen Welt, keine Landung trug den Sprung): verglichen wird, sobald die Seite das Ende ihrer Ableitung sagt
    // (`folgeStand(true)`, fluss 37 — bis hier verglich `folgeRuhe` Fenster um Fenster, je einen Akt); baut sie nach ANKUNFT_FRIST_S
    // noch, steht DAS beim Namen in der Zeile
    // an einer Welt, die im Hängen nahm, wartet das Nachher nur FOLGE_BEREIT.haengtMs — die nächste Landung ist nie hinter ihr
    // (A115; OMEN 13.12.: „DIE ANKUNFT SCHLIESST NICHT … 268 s nach dem tausch“ — so lange stand die Landung danach vor der Tür) das
    // Warten auf das Schließen der Ankunft ist ein LESENDES Glied: eine Landung bricht es, die Zeile sagt „kein Urteil“, nie rot
    const bisMs = haengt ? FOLGE_BEREIT.haengtMs : FOLGE_BEREIT.maxMs;
    const geschlossen = () => folgeGlied("die Ankunft am Ort schließt (folgeStand)", bisMs + 30000, () => folgeStand(true, bisMs).catch(folgeOhneStand), { ersatz: folgeOhneStand(new Error("folge: das Warten auf die Ankunft am Ort ist abgebrochen an der Grenze 0 s, die Welt lebt weiter — eine Landung ging vor")) }); // prettier-ignore
    let nach = await geschlossen();
    // DIE ANKUNFT TRÄGT NICHT WENIGER WELT (fluss 28; 05:02: 691 690 → 221 605 Dreiecke stand in der Zeile der Folge, der Kopf hieß
    // grün): schwand die Welt im Blick nach einem heißen Tausch (`folgeSchwund`), baut der Abgleich GENAU das Fehlende am Ort nach
    // (fluss 47, ABGLEICH — bis hier lud die Seite frisch, 11 von 37 Ladungen des 6.12.) und misst noch einmal — ist sie dann ganz,
    // nennt die Zeile, was fehlte und wer es baute; bleibt sie halb oder fehlt ein Bauer: ROT am Buch des Tauschs, die Welt bleibt.
    // Geurteilt wird an der geschlossenen Ableitung (fluss 36, `folgeSchwundUrteil`); die Wartezeit der Seite steht in der Zeile
    const schwundUrteil = (n, wo) => {
        if (n.fehlt) return { n };
        const su = folgeSchwundUrteil(vor, n, n.gewartetMs);
        if (n.gewartetMs >= 1000) o.tat.push(`die Welt baute ${wo} noch ${Math.round(n.gewartetMs / 1000)} s — erst danach urteilte der Schwund`); // prettier-ignore
        // DAS ENDE DER ANKUNFT AM ORT (A2b, `_ankunftZuletzt` aus `_ankunftUrteil`): geurteilt wird an ihrem Ereignis, die Zeile nennt es
        if (n.ankunft && n.ankunft.ueberholt) o.tat.push(`die Ankunft am Ort (${n.ankunft.id}) wurde von ${n.ankunft.ueberholt} überholt, die trägt ihr Soll`); // prettier-ignore
        else if (n.ankunft && /am Ort neu angekommen/.test(o.tat.join(" "))) o.tat.push(`die Ankunft am Ort (${n.ankunft.id}) endete ${n.ankunft.s} s nach dem Tausch, Leute im Blick ${n.ankunft.leute.join(" → ")} — ${wo} geurteilt an ihrem Ende`); // prettier-ignore
        if (su.rot) o.rot.push(su.rot);
        if (su.wich) o.tat.push(`die Welt im Blick schwand ${wo}: ${su.wich}`);
        return { n, schwund: su.schwund || null };
    };
    const ur = vor && !/neu geladen/.test(o.tat.join(" ")) ? schwundUrteil(nach, "nach dem Tausch") : { n: nach };
    nach = ur.n;
    const schwund = ur.schwund;
    if (schwund) {
        const buch = [...plan.kerne, ...plan.stamm].slice(0, 4).join(" + ") || "der Kopf";
        const fehlt = schwundFehlt(vor, nach);
        const { bauer, ohne } = abgleichPlan(fehlt);
        const was = fehlt.length ? fehltZeile(fehlt) : "keine Klasse fiel allein — die Welt schwand in der Breite";
        if (!bauer.length || ohne.length) o.rot.push(`ABGLEICH ${buch}: die Welt im Blick schwand (${schwund}) — es fehlt ${was}; ${ohne.length ? `kein Bauer für ${ohne.slice(0, 4).join(", ")}` : "keine Klasse nennt ihren Bauer"} (ABGLEICH in scripts/werkbank.cjs) — die Welt bleibt, wie sie ist`); // prettier-ignore
        if (bauer.length) {
            const g = await rufe("/eval", { code: `return await (${ABGLEICH_SEITE})(${JSON.stringify(bauer)}, ${JSON.stringify(`Abgleich nach dem Tausch ${buch}`)});`, name: "abgleich" }).catch((e) => ({ fehler: String((e && e.message) || e) })); // prettier-ignore
            const zeilen = Array.isArray(g && g.ergebnis) ? g.ergebnis : [{ leser: bauer.map((z) => z.leser).join(" + "), fehler: (g && g.fehler) || "der Akt gab keine Zeile" }]; // prettier-ignore
            const gebaut = zeilen.map((z) => `${z.leser}${z.fehler ? ` BRACH: ${z.fehler}` : z.zeile ? ` (${z.zeile})` : ""}`).join(" · ");
            // kam die gebaute Welt am Ort neu an, stehen vorher ↔ nachher in zwei Ankünften — Zeit und Arbeit urteilen dann still
            if (bauer.some((z) => z.leser === "_kernWeltAmOrt")) o.tat.push(`am Ort neu angekommen (Abgleich nach ${buch} — die gebaute Welt kam neu, die Seite blieb warm)`); // prettier-ignore
            const fu = schwundUrteil(await geschlossen(), "nach dem Abgleich");
            if (zeilen.some((z) => z.fehler)) o.rot.push(`ABGLEICH ${buch}: es fehlt ${was} — ${gebaut} — die Welt bleibt, wie sie ist`);
            else if (fu.schwund) o.rot.push(`ABGLEICH ${buch}: die Welt trägt auch nach dem Bauer weniger (${fu.schwund}) — es fehlte ${was}, gerufen ${gebaut} — die Welt bleibt, wie sie ist`); // prettier-ignore
            else if (!fu.n.fehlt) o.tat.push(`der Tausch ließ eine halbe Welt (${schwund}) — es fehlte ${was}; am Ort neu gebaut: ${gebaut} — die Welt ist ganz, die Seite blieb`); // prettier-ignore
            nach = fu.n;
        }
    }
    Object.assign(o, { vor, nach });
    const steht = folgeSteht(vor.fehlt, nach.fehlt);
    if (steht) {
        // die Landungen dieses Schritts stehen beim Namen im Streifen (die jüngste zuerst) — der Täter oder der Heiler
        if (steht.rot) o.rot.push(steht.rot);
        else o.tat.push(steht.tat);
        return o;
    }
    // ein Bruch steht EINMAL: den gebrochenen Tausch meldet der Stamm auch ins Bruch-Buch — dieselbe Zeile zählt nicht zweimal
    const betrieb = [];
    // DAS ROT DER ANKUNFT (fluss 28; werk 13 6.12.: „WELTBILD NICHT GANZ … SkinnedMesh nicht gezeichnet“ hing an seinem Kopf 1695e75e —
    // derselbe Satz stand 8-mal an fremden Neuladungen): ein Satz, der schon nach einem früheren Neu-Laden stand, gehört der Ankunft,
    // nie dem Kopf, der dieses Neu-Laden nur auslöste — er steht im Betrieb; das erste Mal bleibt er am Kopf
    // DIE ANKUNFT OHNE GEDÄCHTNIS (fluss 29; das Band stand 05:46 noch an 1695e75e: das Gedächtnis `folgeAnkunftRot` lebte nur im
    // Prozess, die Folge startete 05:43 neu und vergaß): ein Satz der Seite nach einem Neu-Laden gehört dem Kopf nur, wenn sein Diff
    // einen Namen des Satzes trägt (`folgeAnkunft`) — sonst der Ankunft, beim ersten Mal wie beim achten
    const neuLud = /neu geladen|lädt frisch|frisch geladen/.test(o.tat.join(" "));
    const ankunft = (z) => z.replace(/\d+(?:[.,]\d+)?/g, "#");
    let seitenDiff = null;
    const diffDerSeite = () => (seitenDiff ??= dateien.length ? gitText("diff", "-U0", basis, baumDa ? kopf : ziel, "--", ...dateien) : ""); // prettier-ignore
    for (const z of stimmeNeu(vor, nach)) {
        const g = bruchFremd(z) || (neuLud && (folgeAnkunftRot.has(ankunft(z)) || folgeAnkunft(z, diffDerSeite())) ? "die Ankunft (der Kopf nennt keinen Namen des Satzes, die Seite lud neu)" : null); // prettier-ignore
        if (neuLud) folgeAnkunftRot.add(ankunft(z));
        if (g) betrieb.push([g, z]);
        else if (!o.rot.some((x) => x.includes(z.replace(/^Bruch-Buch: /, "")))) o.rot.push(z);
    }
    // was wiederkam, aber schon stand, gehört nicht diesem Schritt — es steht EINMAL in seiner eigenen Zeile, nie im Rot (kein Banner dem
    // jüngsten Kopf); eine Sprosse, die reißt, ist OFFEN (fluss 25)
    o.steht = stimmeSteht(vor, nach).map((z) => z.slice(0, 220));
    o.offen = [...stimmeOffen(nach), ...bruchFremdZeilen(betrieb)];
    // DIE TÄTER-KÖPFE: die Landungen dieses Schritts, die eine Datei der Seite berührten (`dateien`), die jüngste zuerst
    const range = `${basis}..${baumDa ? kopf : ziel}`;
    o.taeter = dateien.length ? gitText("log", "--no-merges", "--format=%h %an: %s", range, "--", ...dateien).split("\n").filter(Boolean).map((z) => z.slice(0, 150)) : []; // prettier-ignore
    // der Kopf trägt nur, was eine seiner Zeilen nennt (`kopfKann` über den Diff seiner Dateien der Seite, fluss 25)
    const u = folgeUrteil(vor, nach, o.taeter, dateien.length ? kopfKann(gitText("diff", "-U3", basis, baumDa ? kopf : ziel, "--", ...dateien)) : null); // prettier-ignore
    // DIE WELT IM BAU IST KEIN VERGLEICH (3.12. 00:22, Landung fa2a0ad8: „Bildzeit 33.9 → 68.9 ms, 310646 → 355975 Dreiecke · ROT“,
    // zehn Minuten später an derselben Welt 33.2 ms und 303595): sagt die Welt nach dem Neuladen selbst, ihr erstes Bild sei nicht
    // ganz (offene Pflanzung), dann ist DAS die rote Zeile — Zeit und Arbeit einer Welt im Bau urteilen nicht über die Landung
    const imBau = o.rot.some((x) => /WELTBILD NICHT GANZ/.test(x));
    // ZEIT UND ARBEIT URTEILEN NUR IN DER STEHENDEN WELT (Koordinator 4.12. 19:00: Radeon „31,2 → 63,5 ms, 1 601 326 → 1 187 074
    // Dreiecke“ mit dem Nachher in einer Welt im Boot, OMEN 4851 „63 → 458 Zeichen-Aufrufe“ — beide über ein Neu-Laden, beide mit
    // dem letzten Kopf als Täter; 3.12. lagen fa2a0ad8 und d4f0d180 ebenso; same.preis urteilt seit welt 6c09fb9a als Tor nur über
    // die stehende Welt — ein Richter für den Preis, nicht zwei): lud der Schritt die Seite, steht der Vergleich STILL mit Grund
    const geladen = o.tat.find((t) => /^(neu geladen|am Ort neu angekommen)/.test(t));
    if (!imBau && !geladen) o.rot.push(...u.rot), o.offen.push(...u.offen);
    // DIE GESETZ-ZEILE DES SCHRITTS: eine Sprosse, die in DERSELBEN Welt GRÜN → ROT kippt (heiß getauscht, kein Neu-Laden) — sie steht
    // ROT und ist der Stoff des Zurück (`folgeZurueck`)
    const wechsel = imBau || geladen ? [] : sprossenWechsel(vor.sprossen || [], nach.sprossen || []);
    o.kipp = wechsel.filter((z) => /: GRÜN → ROT/.test(z));
    o.gruen = wechsel.filter((z) => /→ GRÜN/.test(z)); // das Delta nach oben: neu grün (fluss 25)
    o.rot.push(...o.kipp);
    o.tat.push(imBau ? `${u.tat} · kein Urteil an Zeit und Arbeit: die Welt ist im Bau` : geladen ? `${u.tat} · STILL an Zeit und Arbeit: ${geladen.replace(/ \(.*$/, "")} — vorher ↔ nachher stehen nicht in derselben Welt (der Preis urteilt an der stehenden)` : u.tat); // prettier-ignore
    o.tat.push(folgeRuheZeile(nach));
    // DER TÄTER DES SATZES (fluss 35): nennt eine rote Zeile einen Namen, den nur EIN Kopf des Schritts im Diff der Seite trägt, steht dieser
    // Kopf vorn (`folgeWunde` trägt die Wunde zu ihm, nicht zum jüngsten); was der Schritt las, liest die Nachlese nie noch einmal
    const seite = seiteZiel;
    const benannt = o.rot.map((z) => bruchKopf(z, o.taeter.map((x) => x.split(" ")[0]), (h) => nachleseDiff(h, seite))).find(Boolean);
    if (benannt) o.taeter = [...o.taeter.filter((x) => x.startsWith(benannt)), ...o.taeter.filter((x) => !x.startsWith(benannt))];
    if (folgeNach.gesehen) for (const b of nach.bruch || []) folgeNach.gesehen.set(bruchForm(b), Date.now());
    return o;
}
// DAS ZURÜCK DER MEISTER-FOLGE (Koordinator 4.12. K2, Wort des Schöpfers „sauberer p2p fluss, ohne konflikte“; Band: die Merge-Queue —
// Mergify und GitHub nehmen die Anträge seit dem letzten grünen Stand als EIN Bündel, bricht es, halbieren sie es, bis der Täter
// allein steht, und werfen ihn aus der Schlange, ohne die Linie anzuhalten; Jane Street „never break the build“ — der Rückbau ist
// der Normalfall, nicht der Notfall): kippt im Schritt eine Sprosse GRÜN → ROT (`o.kipp`), halbiert die Folge die Köpfe des Bündels
// IN DER LEBENDEN WELT (`/probe` mit dem Stand OHNE die halbe Menge — die Welt tauscht zurück auf ihren Kopf), bis EIN Kopf übrig ist,
// und beweist ihn zweimal: ohne ihn GRÜN, mit ihm (derselbe Stand wie jetzt) ROT. Erst dann `git revert` auf der Linie mit dem
// Betreff „folge: zurück <kopf> · <rote Gesetz-Zeile>“. Nur die Meister-Folge (ZURUECK.port), nie ohne Beweis, je Kopf EIN Versuch
const ZURUECK = Object.freeze({ port: 4496, maxKoepfe: 8 });
const zurueckVersucht = new Set();
// die Halbierung (rein bis auf `hilft`): C — die Köpfe, der jüngste zuerst; `hilft(S)` → true (ohne S ist die Welt GRÜN) · false ·
// null (kein Beweis möglich: der Rückbau mischt nicht, eine Datei fehlt). → { taeter, wege } — `wege`: je Probe die Menge und ihr Urteil
async function zurueckHalbiere(C, hilft) {
    let c = C.slice();
    const wege = [];
    while (c.length > 1) {
        const h = c.slice(0, Math.ceil(c.length / 2));
        const r = await hilft(h);
        wege.push([h.length, r]);
        if (r === null) return { taeter: null, wege };
        c = r ? h : c.slice(h.length);
    }
    const r = c.length ? await hilft(c) : null;
    wege.push([c.length, r]);
    return { taeter: r ? c[0] : null, wege };
}
// der Baum OHNE die Köpfe S (jüngster zuerst) über `kopf` — in einem Wegwerf-Index (der Arbeitsbaum bleibt), null wenn ein Rückbau
// nicht sauber mischt
function zurueckBaum(git, S, kopf) {
    const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "folge-zurueck-"));
    try {
        const env = { GIT_INDEX_FILE: path.join(tmp, "index") };
        if (git(["read-tree", kopf], env).status !== 0) return null;
        for (const h of S) {
            const d = git(["diff", "--binary", `${h}^`, h]);
            if (d.status !== 0) return null;
            fs.writeFileSync(path.join(tmp, "d.patch"), d.stdout);
            if (git(["apply", "--cached", "-R", path.join(tmp, "d.patch")], env).status !== 0) return null;
        }
        const t = git(["write-tree"], env);
        return t.status === 0 ? t.stdout.trim() : null;
    } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
    }
}
// der Betreff des Zurück (rein): kein Siegel-Wort der Linie (gate:betriebsgesetz liest den Betreff), höchstens 180 Zeichen
const zurueckBetreff = (kopf, zeile) => `folge: zurück ${kopf.slice(0, 8)} · ${String(zeile).replace(/^SPROSSE /, "").replace(/\b(fertig|RUND|vollendet|vollzogen|Schluss|SCOPE ZU)\b/gi, "…")}`.slice(0, 180); // prettier-ignore
// die Sprossen eines Kipps (rein): „SPROSSE <id>: GRÜN → ROT (…)“ → <id>
const kippIds = (kipp) => kipp.map((z) => (/^SPROSSE (.+?): GRÜN → ROT/.exec(z) || [])[1]).filter(Boolean);
async function folgeZurueck(o, uhr) {
    const git = folgeGit(root);
    const ids = kippIds(o.kipp || []);
    const buecher = new Set(o.buecher || []);
    const geaendert = (h) => gitText("diff-tree", "--no-commit-id", "--name-only", "-r", h).split("\n").filter((d) => buecher.has(d));
    const C = gitText("rev-list", "--no-merges", `${o.basis}..HEAD`).split("\n").filter((h) => h && !zurueckVersucht.has(h) && geaendert(h).length).slice(0, ZURUECK.maxKoepfe); // prettier-ignore
    if (!ids.length || !C.length) return null;
    const kopf = gitText("rev-parse", "HEAD");
    const rotIn = (st) => ids.filter((id) => { const z = (st.sprossen || []).find((x) => x[0] === id); return z && z[1] && !/^STILL/.test(z[1]); }); // prettier-ignore
    // je Probe: der Stand der Bücher von S in `baum` (ohne S, oder der Kopf selbst) — die Welt tauscht ihn heiß und zurück
    const probe = async (S, baum) => {
        const texte = {};
        for (const d of [...new Set(S.flatMap(geaendert))]) {
            const g = gitRuf("show", `${baum}:${d}`);
            if (g.status !== 0) return null; // eine gelöschte Datei tauscht nicht heiß
            texte[d] = g.stdout;
        }
        const a = await rufe("/probe", { texte, linie: WERKBANK_NAMEN.probeLinieWort(kopf, Object.keys(texte)), baum: "folge-zurueck" }).catch((e) => ({ fehler: String(e.message || e) }));
        return a.fehler || !a.nachher ? null : a.nachher;
    };
    const hilft = async (S) => {
        const t = zurueckBaum(git, S, kopf);
        const n = t && (await probe(S, t));
        return !n ? null : rotIn(n).length === 0 && !n.wurf;
    };
    const { taeter, wege } = await zurueckHalbiere(C, hilft);
    for (const h of C) zurueckVersucht.add(h);
    const weg = wege.map(([n, r]) => `${n} Köpfe ${r === null ? "ohne Beweis" : r ? "GRÜN ohne sie" : "ROT ohne sie"}`).join(" → ");
    if (!taeter) return `ZURÜCK geprüft, kein Täter bewiesen (${C.length} Köpfe, ${ids.join(", ")}: ${weg}) — nichts zurückgebaut`;
    // DER GEGENBEWEIS: derselbe Kopf MIT dem Täter (der Stand von jetzt) ist ROT — sonst war es die Welt, nicht der Kopf
    const mit = await probe([taeter], kopf);
    if (!mit || !rotIn(mit).length) return `ZURÜCK: ohne ${taeter.slice(0, 8)} GRÜN, mit ihm ${mit ? "auch GRÜN" : "ohne Beweis"} — die Welt kippte, nicht der Kopf; nichts zurückgebaut (${weg})`; // prettier-ignore
    const betreff = zurueckBetreff(taeter, o.kipp.find((z) => z.includes(rotIn(mit)[0])) || o.kipp[0]);
    const rumpf = `Bewiesen in der lebenden Welt :${PORT}: ${weg}; mit ${taeter.slice(0, 8)} ROT (${rotIn(mit).join(", ")}), ohne ihn GRÜN.\n\n${gitText("log", "-1", "--format=%h %an: %s", taeter)}`; // prettier-ignore
    const rv = git(["revert", "--no-commit", taeter]);
    if (rv.status !== 0) {
        git(["revert", "--abort"]);
        return `ZURÜCK: ${taeter.slice(0, 8)} bewiesen, doch git revert mischt nicht (${gitZeile(rv)}) — der Autor führt`;
    }
    const c = git(["commit", "-q", "-m", betreff, "-m", rumpf]);
    if (c.status !== 0) {
        git(["reset", "-q", "--merge"]);
        return `ZURÜCK: ${taeter.slice(0, 8)} bewiesen, der Commit fiel (${gitZeile(c)})`;
    }
    const ps = git(["push", "-q", "origin", "HEAD:" + String(opt("--von", "origin/welt")).replace(/^origin\//, "")]);
    if (ps.status !== 0) {
        git(["reset", "-q", "--keep", "HEAD~1"]);
        return `ZURÜCK: ${taeter.slice(0, 8)} bewiesen, der Schub fiel (${gitZeile(ps)}) — der Rückbau liegt nicht auf der Linie`;
    }
    return `ZURÜCK ${gitText("rev-parse", "--short=8", "HEAD")}: ${betreff}`;
}
// DAS URTEIL DER WELT JE KOPF (Koordinator 4.12. Kopf 9, Wort des Schöpfers: „beim hotswap müssen wir es direkt merken … hätten die
// macher bei der integration, den hotswaps ihre einflüsse direkt gesehen, hätten sie es beheben können“): die Folge schrieb je
// Schritt alles, was die Welt am Tausch spürt, in EIN Log, das nur der Koordinator las — der Nerv endete bei ihm statt beim Schneider
// (flur erfuhr 20 min später, dass seine Flur als Strichcode über den Hängen lag). Jetzt legt sie je gezogenem Kopf EIN Urteil ab:
// Tausch-Art und Grund, Bildzeit · Aufrufe · Dreiecke · `_weltOffen` vorher → nachher in derselben Welt, die Gesetz-Zeilen der Leitern
// der berührten Bücher GRÜN/ROT mit Wort, die Zeilen der Tafel samt Bild-Posten, das Alter der Welt — `urteil <kopf>` gibt es dem
// Autor zurück, der Haken nennt den Befehl am Ende jedes Schubs. Der Ort ist der gemeinsame git-Ordner aller Bäume
// (`--git-common-dir`): ein Kopf heißt in jedem Baum gleich — kein Zeiger, kein Server-Weg. Kein Prüfer, keine Messung: Zustellung
const URTEIL = Object.freeze({ dir: "werkbank-urteil", wartMs: 1200000, taktMs: 3000 });
const urteilOrt = (port = PORT) => path.join(path.resolve(root, gitText("rev-parse", "--git-common-dir")), URTEIL.dir, String(port));
const urteilKurz = (s) => (!s ? null : s.fehlt ? { fehlt: s.fehlt } : { ms: s.ms, dc: s.dc, dreiecke: s.dreiecke, offen: s.offen || null });
// die Leitern, deren Gesetz ein Buch spricht (`_sprosse("<leiter>", n, …)`, stamm/dienst.js) — rein
function urteilLeitern(texte) {
    const aus = new Set();
    for (const t of texte) for (const m of String(t || "").matchAll(/_sprosse\(\s*["'`]([\w.]+)["'`]/g)) aus.add(m[1]);
    return aus;
}
// die Gesetz-Zeilen dieser Leitern im Stand der Welt (`[id, wort]` wie `weltStimme`: leer GRÜN, „STILL: …“, sonst die reißenden Wörter) — rein
// (A134) die fremden lebenden Blobs, die der Zug nicht trägt, gegen die Leser des Zugs (linie-luecke.cjs) → was zur Linie zurückfährt:
// der ganze lebende Zug jedes gefallenen Autors (zugGlieder: ein Zug ist eine Einheit), als Kern, wenn das Manifest ihn trägt
function folgeLinieLuecke(tausch, amZiel, ziel, plan, manifestZiel, dateien, S = require("./git-frage.cjs").gitFrageSync(root)) {
    const kernVon = (d) => (manifestZiel.find((c) => (c.scripts || []).includes(d)) || {}).id || null;
    const imZug = [...plan.stamm, ...manifestZiel.filter((c) => plan.kerne.includes(c.id)).flatMap((c) => c.scripts).filter((d) => dateien.includes(d))]; // prettier-ignore
    const letzte = new Map();
    for (const t of tausch || []) if (t && t.datei) letzte.set(t.datei, t);
    const fremd = [...letzte.values()].filter((t) => !/^(laden|folge)$/.test(t.autor || "") && t.blob && !imZug.includes(t.datei) && t.blob !== amZiel(t.datei)); // prettier-ignore
    const text = (n) => { const b = S.inhalt(n); return b ? b.toString("utf8") : null; }; // prettier-ignore
    const zug = new Map(imZug.filter((d) => /\.m?c?js$/.test(d)).map((d) => [d, text(`${ziel}:${d}`) || ""]));
    const r = WERKBANK_NAMEN.linieLuecke(fremd.map((t) => ({ datei: t.datei, autor: t.autor, blob: t.blob })), (d) => text(`${ziel}:${d}`), (b) => text(b), zug); // prettier-ignore
    const autoren = new Set(r.faellt.map((x) => x.autor));
    const mit = fremd.filter((t) => autoren.has(t.autor)).map((t) => t.datei);
    const kerne = [...new Set(mit.map(kernVon).filter((k) => k && !plan.kerne.includes(k)))];
    const stamm = mit.filter((d) => !kernVon(d) && !plan.stamm.includes(d));
    const zeilen = r.faellt.map((x) => WERKBANK_NAMEN.linieLueckeZeile(x, ziel));
    const ungelesen = r.ungelesen.map((x) => `UNGELESEN: der lebende ${x.datei} von ${x.autor} (Blob ${String(x.blob).slice(0, 8)}) liegt nicht im Klon — seine Lücke gegen die Linie bleibt ungeprüft`); // prettier-ignore
    return { faellt: r.faellt, kerne, stamm, zeilen, ungelesen };
}
const urteilGesetz = (sprossen, leitern) =>
    (sprossen || []).filter(([id]) => leitern.has(String(id).replace(/ S\d+$/, ""))).map(([id, w]) => ({ id, urteil: !w ? "GRÜN" : /^STILL: /.test(w) ? "STILL" : "ROT", ...(w ? { wort: w } : {}) })); // prettier-ignore
// das Urteil eines Schritts (rein): `stand` getauscht · sammelt · haelt; ein vorläufiges überschreibt nie ein getauschtes
function urteilAus(o, welt = {}, zeit = new Date().toISOString()) {
    const stand = o.sammelt ? "sammelt" : o.haelt ? "haelt" : "getauscht";
    return { stand, grund: o.sammelt || o.haelt || null, schritt: o.ziel, tat: o.tat, rot: o.rot, vorher: urteilKurz(o.vor), nachher: urteilKurz(o.nach), gesetz: welt.gesetz || [], weltAlterS: welt.alterS == null ? null : welt.alterS, tafel: [], landungen: o.landungen, zeit }; // prettier-ignore
}
function urteilAblegen(koepfe, u, ort = urteilOrt()) {
    fs.mkdirSync(ort, { recursive: true });
    for (const k of koepfe) {
        const d = path.join(ort, k + ".json");
        if (u.stand !== "getauscht" && fs.existsSync(d) && JSON.parse(fs.readFileSync(d, "utf8")).stand === "getauscht") continue;
        fs.writeFileSync(d, JSON.stringify({ kopf: k, ...u }, null, 1));
    }
}
const URTEIL_SEITE = "const S = r._sprossenStand || new Map(); return { sprossen: [...S].map(([id, s]) => [id, s.schweigt ? 'STILL: ' + s.schweigt : s.rot.join(', ')]), alterS: Math.round((Date.now() - performance.timeOrigin) / 1000) };"; // prettier-ignore
// die Welt nach dem Schritt (EIN Lese-Ruf, keine Tür): die Gesetz-Zeilen der Leitern, deren Bücher der Schritt berührte, und ihr Alter
async function urteilWelt(o) {
    const texte = (o.dateien || []).filter((d) => /\.js$/.test(d)).map((d) => gitRuf("show", `HEAD:${d}`).stdout);
    const w = (await leseRuf(URTEIL_SEITE)).ergebnis || {};
    return { gesetz: urteilGesetz(w.sprossen, urteilLeitern(texte)), alterS: w.alterS };
}

Object.assign(WERKBANK_NAMEN, { folgeLinieLuecke, folgeAnkunftRot,NACHLESE, folgeNach, nachleseDiff, nachleseKoepfe, nachleseUrteil, folgeNachlese, folgeWerktisch, folgeSchritt, ZURUECK, zurueckVersucht, zurueckHalbiere, zurueckBaum, zurueckBetreff, kippIds, folgeZurueck, URTEIL, urteilOrt, urteilKurz, urteilLeitern, urteilGesetz, urteilAus, urteilAblegen, URTEIL_SEITE, urteilWelt }); // prettier-ignore
module.exports = { binden: () => { ({ ABGLEICH_SEITE, BRUCH_STAND_JS, FOLGE_BEREIT, FOLGE_OHNE_WELT, FOLGE_WELT_SEITE, PORT, REITER_SEITE, SPROSSE_BRUCH, abgleichPlan, ankunftOffen, bruchForm, bruchFremd, bruchFremdTausch, bruchTauschVor, bruchFremdZeilen,bruchKopf, fehltZeile, folgeAnkunft, folgeGeaendert, folgeGit, folgeHolHaelt, folgeKonflikt, folgeLadeGrund, folgeOhneAntwort, folgeOhneStand, folgeRuheZeile, folgeSchwundUrteil, folgeStand, folgeSteht, folgeTraegt, folgeUrteil, folgeWip, folgeZug, fs, gitDa, gitKennung, gitRuf, gitText, gitZeile, kopfKann, ladeTafel, leseRuf, nebenRuf, opt, path, root, rufe, schwundFehlt, sprossenWechsel, stimmeNeu, stimmeOffen, stimmeSteht, landeMarkeLebt, folgeGlied, folgeLinieGelesen, weltNebenSchweigt, weltStand, weltStudioSeiten, zugReihe, folgeVorherKennung, folgeFielSchweigt } = WERKBANK_NAMEN); } }; // prettier-ignore
