"use strict";
// werkbank-pop-gang.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): popGang · tuerScheinSelbsttest · TREPPE_NEU · profilVorStartSelbsttest · treppeHaelt · standKontrolle
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { UEBERGABE_LUECKE_MS, ankunftStillSelbsttest, fremdAusBlatt, fs, geschichteSelbsttest, groesseWechsel, kachelLoch, luma709, path, sleep, treppeSelbsttest, treueLicht, tuerScheinLebt, tuerScheinLesen, umzugEndeSelbsttest, vorhangStillSelbsttest, weltHeilenSelbsttest, wundenZeilen, wurfWechsel } = WERKBANK_NAMEN; // prettier-ignore

// DIE KONTROLLE IM STAND (w28-pop-treue): zwei Schüsse am Start, zwölf Takte dazwischen, der Spieler steht. OHNE DAS LEBENDE popt
// die Welt dort 0 Pixel — sonst zählte der Gang als Pop, was sich im Stand regt, und die Linse nennt es; MIT ihm steht die Zahl,
// die das Lebende je Paar trägt (es bewegt sich selbst und steht in keinem Schuss des Gangs: GTX 1050 an der Mess-Wiese 68–89 px
// je Paar, 45–50 % der Zahl des Gangs bis hier). `stand`: { ohne, mit, versteckt, regt } — `versteckt` die Dinge, die der Griff
// des Lebenden fand (der Leib des Spielers steht immer: 0 heißt, der Griff ist blind); `regt` die Täter-Klassen, deren Zeichner
// zwischen den zwei Schüssen ohne das Lebende Lage, Instanz-Puffer oder Zahl wechselten (der Täter beim Namen: die Pools der
// Vögel hießen `vogel`, außerhalb der Familie `tier:` — 1–10 px je Paar). Rückgabe: der Bruch beim Namen oder null.
function standKontrolle(stand) {
    const S = stand || {};
    if (!Number.isInteger(S.ohne) || !Number.isInteger(S.mit)) return "DIE KONTROLLE IM STAND: ungemessen";
    if (!(S.versteckt > 0)) return "DIE KONTROLLE IM STAND: ungemessen — der Griff des Lebenden fand nichts, nicht einmal den Leib des Spielers";
    if (S.ohne > 0) return `DIE WELT POPT IM STAND: ${S.ohne} px ohne das Lebende (mit ihm ${S.mit}) — der Gang zählt als Pop, was sich im Stand regt: ${S.regt?.length ? S.regt.join(" · ") : "kein Zeichner wechselte Lage, Instanz-Puffer oder Zahl (der Täter schreibt im Stoff)"}`; // prettier-ignore
    return null;
}

function standKontrolleSelbsttest() {
    const f = [];
    if (standKontrolle({ ohne: 0, mit: 89, versteckt: 138 }) !== null) f.push("die stehende Welt mit bewegtem Leben gilt als Bruch");
    if (!/POPT IM STAND: 12 px.*im Stoff/.test(standKontrolle({ ohne: 12, mit: 89, versteckt: 138 }) || "")) f.push("die Welt, die im Stand 12 px popt, bleibt ungenannt");
    if (!/regt: vogel \(Instanz-Puffer\) ×1 · brand/.test(standKontrolle({ ohne: 10, mit: 28, versteckt: 137, regt: ["vogel (Instanz-Puffer) ×1", "brand (Zahl) ×2"] }) || "")) f.push("der Täter des Stands (der Pool der Vögel) bleibt ungenannt"); // prettier-ignore
    if (!/ungemessen/.test(standKontrolle({ mit: 89, versteckt: 138 }) || "")) f.push("ein Gang ohne Kontrolle gilt als gemessen");
    if (!/Griff/.test(standKontrolle({ ohne: 0, mit: 0, versteckt: 0 }) || "")) f.push("der blinde Griff des Lebenden (0 versteckt) gilt als gemessen");
    return f;
}

function popGang(treueLicht, wurfWechsel, kachelLoch, groesseWechsel) {
    return (async () => {
        const cam = st.camera, W = 1920, H = 1080, pm = st.playerMesh.position, start = pm.clone(), y = (p) => r._voxelSurfaceY(p.x, p.z);
        const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion).setY(0).normalize();
        st.renderer.setAnimationLoop(null);
        window.__buehne({});
        let licht = null; // das Licht des zuletzt gezählten Bilds (`info.licht`): Belichtung und Boden des Rückstrahls
        // DAS LEBENDE STEHT IN KEINEM SCHUSS DES GANGS (`standKontrolle`): was sich selbst bewegt — die Täter-Klassen `spieler`,
        // `bewohner`, `tier:*` und `vogel` des EINEN Namens (`_taeterKlasse`: der Leib des Spielers, jeder Bewohner, jedes Tier,
        // die Pools der Fauna und der Vögel, `_kleintierZeichnen` — die Familie, die auch die Stufen-Wache ausnimmt, ausgabe-aufnahme
        // `STUFEN_OHNE`) — ist kein Pop der Welt; `mitLeben` zeichnet es (die Kontrolle im Stand)
        const lebt = (o) => /^(spieler$|bewohner$|tier:|vogel$)/.test(r._taeterKlasse(o));
        // WAS SICH REGT (der Täter der Kontrolle im Stand beim Namen): je sichtbarem Zeichner außer dem Lebenden seine Lage, der
        // Stand seines Instanz-Puffers und seine Zahl — gelesen gleich nach dem Schuss, am Auge des Schusses
        const zensus = () => {
            const m = new Map();
            st.scene.traverse((o) => {
                if (!(o.isMesh || o.isPoints || o.isSprite || o.isLine) || lebt(o)) return;
                for (let p = o; p; p = p.parent) if (!p.visible) return;
                m.set(o, [o.matrixWorld.elements.join(), o.instanceMatrix ? o.instanceMatrix.version : -1, o.count ?? -1]);
            });
            return m;
        };
        const regung = (za, zb) => {
            const R = new Map(), zaehl = (k) => R.set(k, (R.get(k) || 0) + 1);
            for (const [o, b] of zb) {
                const a = za.get(o);
                if (!a) zaehl(`${r._taeterKlasse(o)} (neu)`);
                else ["Lage", "Instanz-Puffer", "Zahl"].forEach((n, i) => a[i] !== b[i] && zaehl(`${r._taeterKlasse(o)} (${n})`));
            }
            for (const o of za.keys()) if (!zb.has(o)) zaehl(`${r._taeterKlasse(o)} (fort)`);
            return [...R].sort((p, q) => q[1] - p[1]).slice(0, 8).map(([k, n]) => `${k} ×${n}`);
        };
        let versteckt = 0;
        const schuss = async (p, mitLeben = false) => {
            cam.fov = r.constructor.KAM_FOV_GRAD;
            cam.updateProjectionMatrix();
            cam.position.set(p.x, y(p) + 1.7, p.z);
            cam.lookAt(p.x + fwd.x * 50, y(p) + 1.7, p.z + fwd.z * 50);
            cam.updateMatrixWorld(true);
            const weg = [];
            if (!mitLeben) st.scene.traverse((o) => (o.isMesh || o.isPoints || o.isSprite || o.isLine) && o.visible && lebt(o) && ((o.visible = false), weg.push(o))); // prettier-ignore
            versteckt = weg.length;
            try {
                const f = await __ausgabeAufnahme(W, H, 1, { satz: "messung" }); // sie beginnt Folge und Dither neu (uDitherT 0)
                aus.kosten.push([f.info.drawCalls, f.info.triangles]); // Befehle und Dreiecke des gezählten Bilds
                licht = f.info.licht;
                return f.u8;
            } finally {
                for (const o of weg) o.visible = true;
            }
        };
        const popPixel = (a, b) => {
            let n = 0;
            for (let k = 0; k < W * H * 4; k += 4) if (Math.abs(luma709(a, k) - luma709(b, k)) > 18) n++;
            return n;
        };
        // DER BESTAND JE TAKT (`kachelLoch`): die stehenden Kacheln der Nähe, der Ferne und — soweit sie zeichnet — der Nah-Streu,
        // dieselben Karten, die der Bestand liest (`_nahWieseBestand`, `_nahStreuBestand`); `ort` der Schritt des Gangs
        const [reihe, steht, orte, frei] = [[], [], [], new Set()];
        const KF = r.constructor.NAH_WIESE.fern.kachel;
        const takt = async (ort, ruhe) => {
            r._gameLoopTick(performance.now());
            const [nw, ns, m] = [st.nahWiese, st.nahStreu, new Set()];
            for (const key of nw ? nw.kacheln.keys() : []) m.add("n:" + key);
            for (const key of nw && nw.fern ? nw.fern.kacheln.keys() : []) m.add("f:" + key);
            for (const [key, k] of ns ? ns.kacheln : []) if (k.senken && k.senken.size) m.add("s:" + key);
            (reihe.push(m), steht.push(ruhe), orte.push(ort));
            frei.add(`f:${Math.floor(cam.position.x / KF)},${Math.floor(cam.position.z / KF)}`);
            await sleep(5);
        };
        let schritt = 0;
        const geh = async (p) => {
            pm.set(p.x, y(p) + 0.05, p.z);
            for (let t = 0; t < 12; t++) await takt(schritt, false);
        };
        const stufe = (e) => [(e._lodLevel ?? -1) * 7 + (e._lodBandLevel | 0), r._archIsRendered(e)]; // Stufe, gezeichnet
        // die Kacheln der Wiese je Schuss (Familie:Kachel → Kachel): der Wurf der Stufe vergleicht jede, die zwischen A und B neu baute
        const kacheln = () => {
            const nw = st.nahWiese, m = new Map();
            for (const [n, K] of [["nah", nw && nw.kacheln], ["fern", nw && nw.fern && nw.fern.kacheln]]) for (const [key, k] of K || []) m.set(n + ":" + key, k); // prettier-ignore
            return m;
        };
        const wurf = (k) => ({ anteil: k.anteil ?? 1, zellen: (k.bueschel || []).map((b) => [b.gi + "|" + b.gj, b.o]) });
        // DIE FRACHT DER FERNE je Schuss (`groesseWechsel`): je stehendem Block der Ferne aus dem Puffer seiner Senke — den lesen der
        // Stoff (`_halmFerne`) und die Wahl der GPU (Art 6) —, je Büschel die Zelle, der Fuß, die Ebene des Gesetzes, die Ordnung
        const fracht = () => {
            const nw = st.nahWiese, m = new Map();
            for (let v = 0; v < 2; v++) {
                const [F, l2] = [nw.bestand && nw.bestand["fern" + v], nw.vorlagen.get(v + ":L2")];
                const arr = l2 && l2.fern[0] && l2.fern[0].mesh ? l2.fern[0].mesh.instanceMatrix.array : null;
                for (const b of F && arr ? F.bloecke.values() : []) {
                    const liste = m.get(b.k) || m.set(b.k, []).get(b.k);
                    b.k.bueschel.filter((q) => q.vorlage === v).forEach((q, n) => liste.push([q.gi + "|" + q.gj, ...[12, 13, 14, 3, 7, 11].map((e) => arr[(b.s + n) * 16 + e])])); // prettier-ignore
                }
            }
            return m;
        };
        // die Größe im Stoff (v · hoehe, `_wieseFernHalm`) je Büschel einer Fracht am Auge `A` (`_wieseAuge`): das Gesetz der Ferne in Zahlen
        const groesse = (liste, A) => {
            const AR = r.constructor, NW = AR.NAH_WIESE, Z = globalThis.__phytoCore.WIND_ZAHLEN;
            return liste.map(([zelle, x, y2, z, gx, gz, o]) => {
                const d = Math.hypot(x - A.x, z - A.z);
                const G = AR._wieseFern(Z, d, AR._wieseFuss(Z, x - A.x, y2 - A.y, z - A.z, -gx, 1, -gz, A.h));
                const v = Math.max(0, Math.min(1, (G.anteil * (1 + NW.fern.rand) - o) / Math.max(1e-6, G.anteil * NW.fern.rand)));
                return [zelle, d < NW.radius ? 0 : v * AR._wieseFernHalm(Z, G.skala).hoehe];
            });
        };
        const aus = { schritte: [], popPixel: 0, kosten: [], wurf: [], groesse: { kacheln: 0, bueschel: 0, sprung: [] } };
        try {
            // DIE KONTROLLE IM STAND (`standKontrolle`): am Start, der Spieler steht — ohne das Lebende, dann mit ihm
            schritt = "Stand";
            await geh(start);
            const paar = async (mit) => {
                const a = await schuss(start, mit), [n, za] = [versteckt, zensus()];
                await geh(start);
                const b = await schuss(start, mit);
                return [popPixel(a, b), n, regung(za, zensus())];
            };
            const [ohne, mit] = [await paar(false), await paar(true)];
            aus.stand = { ohne: ohne[0], mit: mit[0], versteckt: ohne[1], regt: ohne[2] };
            for (let i = 0; i < 8; i++) {
                schritt = i;
                const p1 = start.clone().addScaledVector(fwd, (i + 1) / 2);
                await geh(start.clone().addScaledVector(fwd, i / 2));
                const kA = kacheln(), gA = fracht();
                const vor = new Map(st.architectures.filter(Boolean).map((e) => [e, stufe(e)]));
                const folgen = () => r.constructor.__arenaFolgen | 0, fA = folgen();
                // die Zahl der GPU-Wahl je Glied und Kamera nach dem Schuss (`zug.gpuZahl`, ein Bild Verzug) — wählt A anders als A2?
                const zahlen = async (z = new Map()) => { await sleep(80); for (const ar of r.constructor.__arenen.values()) for (const [k, zug] of ar._zuege || []) for (const [m, n] of zug.gpuZahl || []) z.set(`${r._taeterKlasse(m).slice(0, 40)}·${m.id}@${k === cam ? "auge" : "k" + k.id}`, n); return z; }; // prettier-ignore
                const a = await schuss(p1), lA = licht, zA = await zahlen();
                if (aus.treue === undefined) {
                    // der Täter beim Namen: jede Senke der GPU-Wahl, die in A außerhalb ihrer Arena stand (sie zeichnete ohne Wahl oder nicht)
                    const ohne = [];
                    st.scene.traverse((o) => o.__wahlGpu === true && !o.__arena && ohne.push(o.name || o.uuid.slice(0, 8)));
                    const [a2, lA2, fA2, zA2] = [await schuss(p1), licht, folgen(), await zahlen()];
                    const wahl = [...new Set([...zA.keys(), ...zA2.keys()])].filter((k) => zA.get(k) !== zA2.get(k)).map((k) => `${k} ${zA.get(k) ?? "-"}→${zA2.get(k) ?? "-"}`); // prettier-ignore
                    aus.treue = a.reduce((n, x, k) => n + (x !== a2[k]), 0);
                    aus.licht = treueLicht(lA, lA2); // der Lichtmesser beim Namen — auch, wenn die Bytes gleich sind
                    // der Ort beim Namen: abweichende Pixel je Feld (4 × 3, Zeilen oben → unten), der größte Luma-Sprung, und ob ein
                    // dritter Schuss dem zweiten gleicht (A unfertig) oder nicht (die Szene flackert)
                    const ort = (x, y) => { const f = Array(12).fill(0); let d = 0; for (let k = 0; k < W * H * 4; k += 4) if (x[k] !== y[k] || x[k + 1] !== y[k + 1] || x[k + 2] !== y[k + 2]) { const i = k / 4; f[Math.floor(((i / W) | 0) * 3 / H) * 4 + Math.floor((i % W) * 4 / W)]++; d = Math.max(d, Math.abs(luma709(x, k) - luma709(y, k))); } return `${f.join("/")} max ΔY ${d.toFixed(0)}`; }; // prettier-ignore
                    if (aus.treue || aus.licht) throw new Error(`die Treue: zwei Aufnahmen derselben Szene weichen in ${aus.treue} Bytes ab${aus.licht ? " — " + aus.licht : ""} — Felder ${ort(a, a2)}; A2↔A3 ${ort(a2, await schuss(p1))}; Arena-Folgen vor A ${fA}, bis A2 ${fA2 - fA}; Wahl A↔A2 ${wahl.length} von ${zA.size} Zügen anders${wahl.length ? ": " + wahl.slice(0, 8).join(", ") : ""}${ohne.length ? ` — in A ohne Arena: ${ohne.join(", ")}` : ""}`); // prettier-ignore
                }
                await geh(p1);
                const b = await schuss(p1);
                const [gB, auge] = [fracht(), r._wieseAuge(cam.position)];
                for (const [key, k] of kacheln()) {
                    const alt = kA.get(key);
                    if (!alt || alt === k) continue;
                    const w = wurfWechsel(wurf(alt), wurf(k));
                    if (w.weg.length + w.dazu.length) aus.wurf.push(`${i}:${key} −${w.weg.length}/+${w.dazu.length} (${w.weg.concat(w.dazu).slice(0, 2).join(" ")})`); // prettier-ignore
                    // DIE GRÖSSE DER FERNE AM NEUBAU: wo der Bestand den neuen Block schrieb (sonst zeichnete B noch den alten)
                    if (!key.startsWith("fern:") || !gA.has(alt) || !gB.has(k)) continue;
                    const [ga, gb] = [groesse(gA.get(alt), auge), groesse(gB.get(k), auge)];
                    const da = new Set(ga.map((x) => x[0]));
                    aus.groesse.kacheln++;
                    aus.groesse.bueschel += gb.filter((x) => da.has(x[0])).length;
                    for (const [z, g0, g1] of groesseWechsel(ga, gb)) aus.groesse.sprung.push(`${i}:${key}:${z} ${(+g0).toFixed(2)}→${(+g1).toFixed(2)}`); // prettier-ignore
                }
                const s = { pop: popPixel(a, b), ein: [], wechsel: 0 };
                for (const e of st.architectures) {
                    const v = e && vor.get(e);
                    if (e && r._archIsRendered(e) && !v?.[1]) s.ein.push(Math.round(Math.hypot(e.position.x - p1.x, e.position.z - p1.z)));
                    else if (v && v[0] !== stufe(e)[0]) s.wechsel++;
                }
                aus.popPixel += s.pop;
                aus.schritte.push(s);
            }
            // DER ZWANG (der Wechsel der Stufe ohne Zufall, nach den gezählten Bildern): die Welt kommt zur Ruhe, dann sagt die
            // Boden-Karte JEDER stehenden Kachel einmal „dein Boden steht nicht mehr“ (`_bodenKartenStehen`, geweckt wie am Wechsel
            // der Stufe: `_weltRegt(true, true)`) — jede baut neu, keine fehlt dabei einen Takt
            const offen = () => (st.nahWiese ? st.nahWiese.offen | 0 : 0) + (st.nahStreu ? st.nahStreu.offen | 0 : 0);
            let ruhe = 0;
            for (let t = 0; t < 360 && ruhe < 6; t++) (await takt("Ruhe", false), (ruhe = offen() ? 0 : ruhe + 1));
            const zwang = new Set();
            for (const K of [st.nahWiese.kacheln, st.nahWiese.fern.kacheln]) for (const k of K.values()) zwang.add(k.chunkKarten);
            for (const k of st.nahStreu ? st.nahStreu.kacheln.values() : []) if (k.chunks) zwang.add(k.chunks);
            const [P, n] = [Object.getPrototypeOf(r), zwang.size];
            r._bodenKartenStehen = function (c) { return zwang.delete(c) ? false : P._bodenKartenStehen.call(this, c); }; // prettier-ignore
            try {
                r._weltRegt(true, true);
                for (let t = 0; ruhe >= 6 && t < 60; t++) await takt("Zwang", true);
            } finally {
                delete r._bodenKartenStehen;
            }
            // … und baut zu Ende: die Welt ruht wieder (jeder Neubau unter dem Auge der Linse), EIN Bild trägt ihre Blöcke in die
            // Arena — die Block-Treue liest das letzte Bild (bis hier ließ der Zwang die Welt mitten im Neubau: 23 + 17 Instanzen
            // der Ferne standen seit dem letzten Bild neu im Puffer, „fremd“)
            let danach = 0;
            for (let t = 0; ruhe >= 6 && t < 480 && danach < 6; t++) (await takt("Zwang", true), (danach = offen() ? 0 : danach + 1));
            await schuss(start.clone().addScaledVector(fwd, 4));
            // gezwungen: so viele Kacheln hörten das Nein (0 = die Sonde maß nichts: kein Takt fragte seine Karten)
            aus.zwang = { kacheln: n, gezwungen: n - zwang.size, ruhe: ruhe >= 6, danach: danach >= 6 };
            aus.loch = kachelLoch(reihe, steht, frei).map((x) => `${orte[x.t]}:${x.key} ×${x.dauer ?? "bleibt"}`);
        } finally {
            pm.copy(start);
        }
        aus.laub = r._laubRand();
        aus.anteilJeSekunde = +((100 * aus.popPixel) / (W * H)).toFixed(4); // 4 m bei 4 m/s: EINE Sekunde
        return aus;
    })();
}

// DAS PROFIL DER SERIE KEHRT NICHT WIEDER (die Geister-Welt, 4.12.): Chrome stellt die Tabs eines Profils wieder her, wenn es
// „weitermachen, wo du aufgehört hast“ trägt (`session.restore_on_startup` 1) oder der letzte Lauf nicht sauber endete (`exit_type`
// „Crashed“ — die Werkbank endet am Signal). Vor dem Start: sauber beendet, Start mit der neuen Seite (5) — die gemessene Serie
// (Platten-Cache, Shader-Cache) bleibt, nur die alte Sitzung fällt
function serieOhneWiederkehr(profil) {
    const datei = path.join(profil, "Default", "Preferences");
    let p;
    try {
        p = JSON.parse(fs.readFileSync(datei, "utf8"));
    } catch {
        return; // ein neues Profil trägt noch keine Sitzung
    }
    p.profile = Object.assign(p.profile || {}, { exit_type: "Normal", exited_cleanly: true });
    p.session = Object.assign(p.session || {}, { restore_on_startup: 5 });
    fs.writeFileSync(datei, JSON.stringify(p));
    for (const d of ["Sessions", "Current Session", "Current Tabs", "Last Session", "Last Tabs"]) mitGeduld(() => fs.rmSync(path.join(profil, "Default", d), { recursive: true, force: true })); // prettier-ignore
}
// MIT GEDULD (takt 10; tuer-4496.log 6.12.: „HEILUNG n FIEL nach 0 s: EPERM … profil-meister14\Default\Sessions“ an JEDER der 5 Heilungen
// nach einem V8-OOM — der eben geschlossene Chrome hielt seine Dateien noch, die Welt lag 10 s länger tot bis Versuch 2; und 15:29 fiel
// der Start der Tür an demselben EPERM, weil der Waise der toten Tür das Profil hielt): EPERM/EBUSY wiederholt bis 50 × 100 ms
// (gezählte Blicke; `maxRetries` von Node wiederholt EPERM nicht, welt-boot `loesche`), danach wirft es beim Namen
function mitGeduld(f, mal = 50) {
    for (;;) {
        try {
            return f();
        } catch (e) {
            if ((e.code !== "EPERM" && e.code !== "EBUSY") || mal-- <= 0) throw e;
            Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
        }
    }
}

// DAS PROFIL VOR DEM START — NUR vor einem Browser-START (werk10, 5.12. 18:41: `uebergabe --port 4496` fiel an
// `serieOhneWiederkehr`, die alte Tür blieb stehen): bei `--uebergabe` startet kein Browser, das Profil gehört dem LEBENDEN
// (Windows hält seine Dateien, `rmSync` wirft) — kein Anlegen, kein Schreiben, kein Löschen; `serieNeu` kommt aus dem Status der
// alten Tür (`/uebergabe` → `A.serieNeu`), nie von der Platte. Gibt `serieNeu` zurück (bei der Übergabe null: die alte Tür nennt es)
function profilVorStart(profil, { uebergabe }) {
    if (uebergabe || !profil) return uebergabe ? null : true; // ohne --serie: das Scratch-Profil des Starters, jeder Start ist neu
    const neu = !fs.existsSync(profil);
    fs.mkdirSync(profil, { recursive: true });
    // der Waise der toten Tür hält das Profil (takt 10, 15:29): er fällt VOR dem Räumen der Sitzung — bis hier fegte ihn erst der
    // Browser-Start (`starteAbgeloest`), nach dem EPERM an `Sessions`
    require("./welt-boot.cjs").waiseFegen(profil);
    serieOhneWiederkehr(profil);
    return neu;
}
// der Selbsttest der Entscheidung an einem Wegwerf-Profil: die Übergabe lässt jedes Byte stehen, der Start räumt die Sitzung
function profilVorStartSelbsttest() {
    const os = require("os");
    const fehler = [];
    const p = fs.mkdtempSync(path.join(os.tmpdir(), "werk-profil-"));
    const pref = path.join(p, "Default", "Preferences");
    fs.mkdirSync(path.join(p, "Default", "Sessions"), { recursive: true });
    const roh = JSON.stringify({ profile: { exit_type: "Crashed" }, session: { restore_on_startup: 1 } });
    fs.writeFileSync(pref, roh);
    try {
        if (profilVorStart(p, { uebergabe: true }) !== null) fehler.push("Übergabe: serieNeu kam von der Platte");
        if (fs.readFileSync(pref, "utf8") !== roh) fehler.push("Übergabe: Preferences des lebenden Browsers beschrieben");
        if (!fs.existsSync(path.join(p, "Default", "Sessions"))) fehler.push("Übergabe: Sessions des lebenden Browsers gelöscht");
        if (profilVorStart(p, { uebergabe: false }) !== false) fehler.push("Start: ein bestehendes Profil hieß neu");
        if (JSON.parse(fs.readFileSync(pref, "utf8")).session.restore_on_startup !== 5) fehler.push("Start: die alte Sitzung kehrte wieder"); // prettier-ignore
        if (fs.existsSync(path.join(p, "Default", "Sessions"))) fehler.push("Start: Sessions blieb");
    } finally {
        fs.rmSync(p, { recursive: true, force: true });
    }
    // MIT GEDULD (takt 10, Mutante „ein Versuch“): EPERM zweimal, dann gelingt es → kein Wurf; ein anderer Fehler wirft sofort
    let n = 0;
    try {
        mitGeduld(() => { if (n++ < 2) throw Object.assign(new Error("EPERM"), { code: "EPERM" }); }, 5); // prettier-ignore
    } catch {
        fehler.push("mitGeduld: zweimal EPERM warf");
    }
    let m = 0;
    try {
        mitGeduld(() => { m++; throw Object.assign(new Error("ENOENT"), { code: "ENOENT" }); }, 5); // prettier-ignore
    } catch {}
    if (n !== 3 || m !== 1) fehler.push(`mitGeduld: ${n} Versuche bei EPERM (Soll 3), ${m} bei ENOENT (Soll 1)`);
    // DER WAISE EINER ÜBERNOMMENEN TÜR (werk28): ihr Besitzer trägt die Startzeit des Geräts, der nächste Start fegt ihn
    fehler.push(...require("./welt-boot.cjs").waiseSelbsttest());
    return [...fehler,...tuerScheinSelbsttest(), ...treppeSelbsttest(), ...weltHeilenSelbsttest(), ...ankunftStillSelbsttest(), ...vorhangStillSelbsttest(), ...umzugEndeSelbsttest(), ...WERKBANK_NAMEN.tauschAbsageSelbsttest(), ...geschichteSelbsttest(), ...tuerStatusSelbsttest(), ...(tuerStatusSelbsttest(true).length ? [] : ["Mutante (/status liest playerMesh.position ohne Prüfung) blieb grün — die Linse sieht die ladende Welt nicht"])]; // prettier-ignore
}
// DER STATUS DER SEITE (tetrapoda2 6.12.): was `/status` aus der Welt-Seite liest — ohne Spieler (die Welt lädt, `playerMesh` null)
// `spieler: null`. Bis hier warf `/status` „Cannot read properties of null (reading 'position')“, solange die Welt lud (4490 nach dem
// Neustart 20:11: 1 333 s), und mit ihm fiel `boot`: der Studio-Griff las „an der Tür steht keine Hauptwerkbank“ an einer lebenden
// Tür (/akt lebt) — kein Studio-Zug bei ladender Welt. Rein, läuft in der Seite (`page.evaluate` mit `window`) und hier am Wegwerf-Fenster
function statusSeite(w) {
    const st = w && w.anazhRealm && w.anazhRealm.state;
    const p = st && st.playerMesh && st.playerMesh.position;
    return { spieler: p ? [p.x, p.y, p.z].map((v) => +v.toFixed(1)) : null, chunks: st && st.voxelChunks ? st.voxelChunks.size : 0, wetter: st ? st.weather : null, saison: st ? st.season : null }; // prettier-ignore
}
// die Linse: die ladende Welt (kein Spieler, keine Welt) antwortet ohne Wurf mit `spieler: null`, die stehende nennt ihren Ort;
// Mutante (der Leser vor dem Schnitt: `st.playerMesh.position` ohne Prüfung) wirft an der ladenden Welt = ROT
function tuerStatusSelbsttest(mutante = false) {
    const f = [];
    const lies = mutante ? (w) => ((p) => ({ spieler: [p.x, p.y, p.z] }))(w.anazhRealm.state.playerMesh.position) : statusSeite;
    for (const [nm, w] of [["ladend ohne Spieler", { anazhRealm: { state: { playerMesh: null } } }], ["vor der Welt", {}]]) {
        try {
            const r = lies(w);
            if (r.spieler !== null) f.push(`/status ${nm}: spieler ${JSON.stringify(r.spieler)} statt null`);
        } catch (e) {
            f.push(`/status bei ${nm} wirft: ${e.message}`);
        }
    }
    const steht = lies({ anazhRealm: { state: { playerMesh: { position: { x: 1.04, y: 2, z: -3.26 } }, voxelChunks: new Map([[1, 1]]) } } });
    if (JSON.stringify(steht.spieler) !== "[1,2,-3.3]") f.push(`/status der stehenden Welt: spieler ${JSON.stringify(steht.spieler)}`);
    return f;
}
// DER SCHEIN DER TÜR (takt 10): das Gedächtnis kommt wieder, der Tod steht in EINEM Satz mit Akt und Autor; die Übergabe (sauber 0)
// schweigt, ein lebender Prozess ist kein Tod, ein Schein älter als 6 h trägt nichts. Am Wegwerf-Ordner: `ende` schreibt sauber, danach still
function tuerScheinSelbsttest() {
    const f = [];
    const t = 1.8e12;
    const v = { pid: 4242, seit: "15:00:00", um: t - 60e3, aus: "[tür] Akt 3153 (einheit6 · bild) wartet auf Akt 3152: folge · tausch", err: [], sauber: false, akt: { nr: 3152, autor: "folge", was: "tausch", seit: t - 82e3 }, nr: 3153, je: [["einheit6", { nr: 3153 }]], schritte: [["einheit6", { b: "R" }]], dauern: { R: 5 }, wiederkehr: [t - 700e3, t - 100e3] }; // prettier-ignore
    const tot = () => false;
    const L = tuerScheinLesen(v, t, tot, () => "kein Bericht");
    if (!L.tod || !/starb .* ohne Ende durch Node .*im Akt 3152 \(folge · tausch, seit 22 s\)/.test(L.tod.text)) f.push(`der Tod im Tausch: ${L.tod && L.tod.text}`); // prettier-ignore
    if (!L.gedaechtnis || L.gedaechtnis.nr !== 3153 || L.gedaechtnis.schritte.length !== 1 || L.gedaechtnis.wiederkehr.length !== 1) f.push(`das Gedächtnis: ${JSON.stringify(L.gedaechtnis)}`); // prettier-ignore
    if (tuerScheinLesen({ ...v, sauber: true, code: 0 }, t, tot).tod) f.push("die Übergabe (sauber, Ausgang 0) hieß Tod");
    if (!/mit Ausgang 1/.test((tuerScheinLesen({ ...v, sauber: true, code: 1 }, t, tot, () => "") .tod || {}).text || "")) f.push("ein Wurf (Ausgang 1) hieß kein Tod"); // prettier-ignore
    if (tuerScheinLesen(v, t, () => true).tod) f.push("ein lebender Prozess hieß tot");
    if (tuerScheinLesen({ ...v, um: t - 7 * 3600e3 }, t, tot).gedaechtnis) f.push("ein Schein älter als 6 h trug Gedächtnis");
    // DIE LAUFENDE ÜBERGABE IST KEIN TOD (tuer3, `tuerScheinLebt`) am Täter Radeon 18:24: die abgebende Tür 383164 ist weg, ihr Kind
    // 384328 lebt und lauscht gleich — die Folge wartet auf es; vorher urteilte sie an `[treppe.nachfolger, pid]` und belebte 361208
    const ueber = { pid: 383164, um: t - 1000, sauber: true, code: 0, grund: "Übergabe an den Prozess 384328", nachfolger: 384328, treppe: { stufe: 1, nachfolger: null } }; // prettier-ignore
    const kind = (p) => p === 384328;
    if (tuerScheinLebt(ueber, kind, t) !== 384328) f.push(`die laufende Übergabe hieß Tod: die Folge belebt die Tür neben dem Kind ${tuerScheinLebt(ueber, kind, t)}`); // prettier-ignore
    if ([ueber.treppe.nachfolger, ueber.pid].find((p) => p && kind(p))) f.push("Mutante (das Urteil vor tuer3 nur an Treppe und Nummer) sah das Kind — der Fall prüft nichts");
    if (tuerScheinLebt({ ...ueber, nachfolger: undefined }, kind, t) !== 384328) f.push("der Schein älteren Codes (das Kind nur im Grund) hieß Tod");
    if (tuerScheinLebt(ueber, () => false, t) !== null || tuerScheinLebt({ ...ueber, um: t - UEBERGABE_LUECKE_MS - 1 }, kind, t) !== null || tuerScheinLebt({ ...ueber, code: 1 }, kind, t) !== null) f.push("ein totes Kind, eine Lücke über 60 s oder ein Wurf hielten die Folge vom Wiederbeleben ab"); // prettier-ignore
    // die Zeile (g) im Kopf jeder Antwort am Gerät
    if (!wundenZeilen({ um: t, baeume: {}, tuer: { text: (L.tod || {}).text || "", um: t - 60e3 } }, "/x", null, null, t).some((z) => /^TÜR: die Tür \(Prozess 4242/.test(z))) f.push("der Tod der Tür steht nicht vorn in der Antwort"); // prettier-ignore
    // der Wächter beginnt mit dem Gehörten des vorigen (Mutante „leere Karte“): 30 s gehört bleibt, 2 h fällt
    const fr = fremdAusBlatt({ fremd: { omen: { gehoert: t - 30e3, haushalt: { usd: 2 }, arbeiter: [] }, gtx: { gehoert: t - 2 * 3600e3, arbeiter: [] } } }, t); // prettier-ignore
    if (!fr.has("omen") || fr.has("gtx") || fr.get("omen").haushalt.usd !== 2) f.push(`das Gehörte des vorigen Wächters: ${[...fr.keys()]}`);
    return f;
}

// DIE TREPPE DER RÜCKKEHR (fluss 43; Schöpfer 6.12. 23:13: „macht das sinn das du gerade neben der hängenden welt wartest, wieso nicht
// neu starten“ — an einem Abend drei Hänger, jeder brauchte eine Hand: Radeon 4496 Akt 726 „heilen“ hielt die Tür 1 005 s, GTX 4490
// 611–988 s an einem Term, der nie schloss, OMEN 4851 480 s ohne Marke): jede Ladung der Seite hat eine Uhr in der Tür (`treppe`, ein
// eigener Takt, nie der Herzschlag, der im Akt ruht). Kommt die Welt in der FRIST DIESES GERÄTS nicht an, steigt sie EINE Stufe:
// (1) die Welt lädt am Ort neu (`heilen`) · (2) die Tür startet sich neu, mit dem Code ihres Baums (der Nachfolger liest Stufe und
// Frist aus dem Schein) · (3) die Treppe sperrt LAUT und nennt den Term, der hält — kein endloses Neustarten. Kommt sie an, fällt
// die Treppe auf 0. Jede Stufe ist EINE Zeile im Buch der Ladungen (`/akt.ladungen`), nie dieselbe Zeile je Minute.
// Band: Kubernetes Startprobe (kubernetes.io, Probes 2024) — Takt periodSeconds 10 s, die Frist failureThreshold × period bemisst der
// Betreiber am gewöhnlichen Start, ein Fall ist ein Neustart; Erlang/OTP Aufseher (Armstrong 2003; Vorgabe Intensität 1 je 5 s): wer
// die Grenze reißt, gibt nach OBEN ab, nie im Kreis. Die Frist ist 2 × die langsamste der letzten 6 Ankünfte des Geräts, 120–1 800 s;
// ohne Wissen 400 s = failureThreshold 3 × die langsamste kalte Ankunft der Linie (133 s, Schlange B1 9.12.; Kubernetes Startprobe:
// „failureThreshold * periodSeconds long enough to cover the worst case startup time“) — eine Radeon mit 65–123 s wartet 246 s, eine
// 1050 bekommt ihre Minuten. DIE HÄNGENDE ANKUNFT (platz2, Schlange A5; OMEN :4851 9.12. ≈ 08:30–09:25 und ab 09:20 wieder: jedes Bild
// warf „KERN-PFLICHT … Hand-Mitte (leibKette)“, der Ladeschirm stand über eine Stunde, niemand hörte es): (a) das Gedächtnis der Ankünfte
// trug das ALTER jeder Seite, die eine Übergabe adoptierte (18 223 … 25 543 s), die Frist stand am Deckel 1 800 s — die Dauer einer
// Ankunft ist jetzt die der Seite (`weltbild`, ihr erstes Weltbild ab der Navigation), eine adoptierte Seite ohne sie trägt keine, und
// keine Dauer über maxMs ist je eine Ankunft; (b) nach der Heilung lud die Treppe über einer ANTWORTENDEN Seite noch einmal (Neustart
// der Tür) und die Wiederkehr fing bei 0 an — jetzt sperrt sie laut, sobald die geheilte Seite wieder wirft oder die Frist reißt, und die
// Stufe einer offenen Ladung reist mit dem Schein (einmal je Fall); (c) jede Stufe ist ein Wort an den Koordinator und den Täter
// („ROT WELT :<tür> — ANKUNFT HÄNGT seit n s · wartet: … · Täter: …“), nie nur eine Zeile im Log
const TREPPE_NEU = 76; // der Ausgang der Tür auf Stufe 2 (ihr Nachfolger läuft schon)
const TREPPE = Object.freeze({ taktMs: 10000, blickMs: 1000, faktor: 2, minMs: 120e3, maxMs: 1800e3, ohneMs: 400e3, ankuenfte: 6, merkMs: 3600e3, gnadeMs: 60e3, wurfTakte: 3, wurfMin: 10 }); // prettier-ignore
// DIE UHR DES GEDÄCHTNISSES (platz1 9.12., A17): die Dauern im Schein zählen ab der Herkunft der WELT (`_weltAnfang` im Puls) — ein
// Schein ohne diese Uhr trägt Dauern ab der Navigation (OMEN 9.12.: 1 149 s für einen Welt-Wechsel am Ort, Frist 128 → 1 800 s); sein
// Gedächtnis fällt beim Lesen ganz (DENKWEISE Satz 8: der Schlüssel eines Gedächtnisses trägt jede Eingabe, auch die Uhr)
// (A17 zweiter Lauf) „kalt“: das Gedächtnis trägt nur kalte Ankünfte — ein Schein der Uhr „welt“ trug die Dauern der Welt-Wechsel am Ort
// (OMEN 9.12. 18:58: [42, 67, 67, 67, 41, 41], Frist 134 s), er fällt beim Lesen ganz
const TREPPE_UHR = "kalt";
// DER BEGINN EINER LADUNG IST GESCHICHTE, DIE RUHE IST EIN EIGENER TERM (platz1 9.12., A17 zweiter Lauf; OMEN :4851 18:15 und 18:27:
// „TREPPE 1: ANKUNFT HÄNGT seit 136 s · die Ankunft schließt nicht · ohne Täter“ über einer Seite, die bereit war, ohne Ladeschirm, die
// Ankunft stand): bis hier rückte der Takt unter einem Akt den BEGINN `ab` je Takt um 10 s vor — seit jeder Welt-Wechsel am Ort eine
// Ladung ab seiner Herkunft öffnet (faac8f99c7), lag nach dem ersten Blick unter der offenen Ladung die Herkunft der Seite 10 s vor
// ihrem Beginn, `treppeAngekommen` (Herkunft ≥ Beginn − 2 s) wurde unerfüllbar, und nach der Frist lud die Treppe eine stehende Welt neu.
// Jetzt wartet die Frist um `ruhtMs`, der Beginn bleibt die Herkunft der Ladung. Band: Kubernetes Deployment (2024) — „If you pause a
// Deployment rollout, Kubernetes does not check progress against your specified deadline“ (progressDeadlineSeconds 600 s): die Pause
// hält die Frist an, der Rollout bleibt derselbe. Mutante „Ruhe schiebt den Beginn“: die Regel bis hier. Rein
function treppeRuht(t, mutante = null) {
    if (!t.ab) return;
    if (mutante === "Ruhe schiebt den Beginn") t.ab += TREPPE.taktMs;
    else t.ruhtMs = (t.ruhtMs || 0) + TREPPE.taktMs;
}
// die Sekunden, die die Frist der offenen Ladung zählt (rein): ab ihrem Beginn, ohne die Ruhe unter den Akten
const treppeLadeS = (t, jetzt) => (t.ab ? (jetzt - t.ab - (t.ruhtMs || 0)) / 1000 : null);
const treppeFrist = (dauernS = []) =>
    dauernS.length ? Math.min(TREPPE.maxMs, Math.max(TREPPE.minMs, TREPPE.faktor * 1000 * Math.max(...dauernS))) : TREPPE.ohneMs;
// was hält (rein): die Antwort der Seite (`pulsSeite`, null: stumm) → der Term beim Namen
function treppeHaelt(s) {
    if (!s) return `die Seite antwortet nicht in ${TREPPE.blickMs / 1000} s (ihr Haupt-Faden steht oder sie navigiert nicht)`;
    if (s.gebrochen || s.nein) return s.gebrochen || s.nein;
    // die Stufe des Starts, die nicht schloss (`START_STUFEN` der Seite, fluss 44): sie hält, beim Namen — vor jedem Term
    if (s.start) return `der Start hängt an der Stufe „${s.start.stufe}“ (${s.start.frist} s nach „${s.start.ab}“ bei ${s.start.abS} s) — sie wartet auf ${s.start.was}`; // prettier-ignore
    const a = s.ankunft;
    const offen = a ? Object.entries(a.stufen || {}).filter(([, v]) => v == null).map(([k]) => k) : [];
    const term = a && a.grund ? `offen: ${a.grund}` : null;
    // (A17 zweiter Lauf) die offene Stufe mit ihrem Halter und das Offene der Ankunft beim Namen (`offen`: foundry 4 seit 5 s …) — bis
    // hier stand im Wort der OMEN 18:15 „die Ankunft schließt nicht“, während die Seite ihren Halter kannte
    const halter = offen.length && a.halter && a.halter[offen[0]] && a.halter[offen[0]].halter ? `es hält: ${String(a.halter[offen[0]].halter).slice(0, 200)}` : null; // prettier-ignore
    const rest = a && a.offen && typeof a.offen === "object" ? Object.entries(a.offen).map(([k, v]) => `${k} ${v}`).join(", ") : "";
    const steht = s.bereit === true && !s.lade ? "die Seite steht (bereit, kein Ladeschirm), doch ihre Herkunft ist nicht die dieser Ladung" : null; // prettier-ignore
    return [s.lade ? "der Ladeschirm steht" : null, s.bereit === false ? "der Renderer ist nicht bereit" : null, term, offen.length ? `Stufen offen: ${offen.join(", ")}` : null, halter, rest ? `offen in der Seite: ${rest}` : null, steht].filter(Boolean).join(" · ") || "die Ankunft schließt nicht"; // prettier-ignore
}
// DER NERV DER BLINDEN TREPPE (A17 zweiter Lauf, still bis zum Bruch, O(1) auf den Werten, die der Schritt ohnehin liest): eine Ladung, die
// die Tür an der Herkunft ihrer Seite öffnete (`seite`), sieht genau diese Seite stehen (bereit, kein Ladeschirm, kein Nein) und zählt sie
// nicht als Ankunft — dann misst die Uhr der Treppe eine Welt, die es so nicht gibt (OMEN 9.12. 18:15: der Beginn rückte unter drei
// Blicken über die Herkunft). Schwelle: die 2 s des Urteils (`treppeAngekommen`). → Text des Bruchs | null
function treppeBlind(t, s) {
    if (!t.ab || !s) return null;
    const steht = s.bereit === true && !s.lade && !s.nein && !s.gebrochen;
    if (!steht || t.seite == null || s.herkunft !== t.seite || treppeAngekommen(t, s)) return null;
    return `NERV DER TREPPE (A17): die Seite der Ladung steht (Herkunft ${new Date(t.seite).toISOString().slice(11, 19)}), doch die Treppe zählt sie nicht an — der Beginn der Ladung liegt ${Math.round((t.ab - t.seite) / 1000)} s nach ihrer Herkunft (Schwelle 2 s) — Täter scripts/werkbank.cjs treppeSchritt`; // prettier-ignore
}
// DER TÄTER DER HÄNGENDEN ANKUNFT (platz2, rein): wirft der Takt (`wirft`), ist es der Wurf, der das Bild vor der Frage der Ankunft
// abbricht (`_ankunftsBild` steht am Ende des Bilds, dirigent-takt) — seine Datei und Zeile aus dem Stapel (`wurfWas` der Seite, die
// Fehler-Grenze des Loops), sonst der Halter der ersten offenen Stufe („(<buch> _funktion: …)“ → stamm/<buch>.js). → { datei, text } | null
function ankunftTaeter(s, wirft) {
    const t = wirft && s && Array.isArray(s.wurfWas) && s.wurfWas[0];
    if (t) {
        const was = (/(?:Error|TypeError|ReferenceError|RangeError):\s*([^\n]+)/.exec(t) || [null, String(t).split("\n")[0]])[1].trim();
        const at = /\bat [^\n]*?(?:https?:\/\/[^/\s)]+\/)([\w./-]+\.(?:c?js))(?:\?[^:\s)]*)?:(\d+)/.exec(t);
        const wo = Array.isArray(s.wurfWo) && s.wurfWo[0] ? ` (${String(s.wurfWo[0]).slice(0, 120)})` : "";
        return { datei: at ? at[1] : null, text: `${at ? `${at[1]}:${at[2]} ` : ""}${was.slice(0, 160)}${wo}` };
    }
    const a = s && s.ankunft;
    const k = a && Object.entries(a.stufen || {}).find(([, v]) => v == null);
    const h = k && a.halter && a.halter[k[0]] ? String(a.halter[k[0]].halter || "") : a && a.grund ? String(a.grund) : "";
    const m = /\(([a-z][\w-]+) (_[\w$]+)/.exec(h);
    return m ? { datei: `stamm/${m[1]}.js`, text: `stamm/${m[1]}.js ${m[2]}${k ? ` (Stufe ${k[0]})` : ""}` } : null;
}
// die Zeile des Falls (rein): seit wann, worauf die Welt wartet, wer hält — dieselbe Zeile im Log, im Wort und in `/akt`
function ankunftHaengtZeile(s, seitS, wirft) {
    const T = ankunftTaeter(s, wirft);
    const wartet = wirft && s ? `das erste Weltbild — jedes Bild wirft (${s.wurf} Würfe der Fehler-Grenze des Loops), bevor die Ankunft gefragt wird` : treppeHaelt(s); // prettier-ignore
    return `ANKUNFT HÄNGT seit ${seitS} s · wartet: ${wartet} · Täter: ${T ? T.text : "ohne Täter in der Lesung (die Seite nennt keinen Stapel und keinen Halter)"}`; // prettier-ignore
}
// DAS WORT DER STUFE (platz2, rein): jede Tat der Treppe (heilen · neustart · sperre) ist ein Wort mit Stoß an den Koordinator des Geräts,
// an den Macher des jüngsten Kopfs an der Datei des Täters (`kopf` { kurz, macher } aus git) und an jeden Autor eines fremden Blobs, der
// lebt — bis hier stand sie nur im Log der Tür (OMEN 9.12.: über eine Stunde Ladeschirm, kein Wort). → { an, text } | null
const NERV_MACHER = /^[a-z][\w-]*\d$/i;
function treppeWortVon(T, port, fremd = [], kopf = null) {
    if (!T || !/^(heilen|neustart|sperre)$/.test(T.tat)) return null;
    const F = (fremd || []).filter((x) => x && x.autor && x.datei);
    const an = [...new Set([kopf && kopf.macher, ...F.map((x) => x.autor)].filter((x) => typeof x === "string" && NERV_MACHER.test(x)))];
    const am = kopf && T.taeter && T.taeter.datei ? ` · der jüngste Kopf an ${T.taeter.datei}: ${kopf.kurz}${kopf.macher ? ` (${kopf.macher})` : ""}` : ""; // prettier-ignore
    const fr = F.length ? ` · fremd lebend: ${F.slice(0, 4).map((x) => `${x.datei} von ${x.autor}`).join(", ")}${T.tat === "sperre" ? "" : " (die Heilung lässt sie fallen)"}` : ""; // prettier-ignore
    return { an, text: `ROT WELT :${port} — ${T.text}${am}${fr}`.slice(0, 900) };
}
// ist die Welt dieser Ladung angekommen? (rein) — eine navigierende Ladung zählt erst die neue Seite (`herkunft` ab ihrem Beginn).
// DASSELBE URTEIL WIE DIE FOLGE (`FOLGE_BEREIT`: der Renderer bereit, der Ladeschirm weg, die Seite sagt kein Nein) — fluss 45 für
// fluss 43; OMEN 4851 7.12. 00:31: die Folge las „die Welt steht nach 70 s“, die Treppe verlangte dazu `!tausch` UND `ankunft.steht`
// im selben Takt, ein heißer Tausch öffnete die Ankunft neu, und nach 460 s startete Stufe 2 eine spielende Welt neu. Ein Tausch ist
// keine Ladung, eine neu gemessene Ankunft kein Laden: wer spielt, ist da
const treppeAngekommen = (t, s) =>
    !!(s && s.bereit === true && !s.lade && !s.nein && !s.gebrochen && (!t.ab || !t.nav || s.herkunft >= t.ab - 2000)); // prettier-ignore
// DER TÄTER STEHT IM STAPEL (tuer4; FUND tiere1 8.12. an der OMEN: die Treppe 0 nahm stamm/kreatur-leben.js von tiere1 (Akt 1081,
// der jüngste), die 110 Würfe kamen aus `_karteSchichtReihen` ← `_karteJahrTakt` in stamm/stoff-karte.js von schnee8 (Akt 1032) —
// ein Unschuldiger fiel, der Täter lief weiter). Ein heiß getauschtes Buch steht im Stapel als blob:-Adresse, nie mit seinem Namen;
// sein TEXT trägt die Funktion: `wo` die Namen der Wurf-Stapel (`_bruchWo`, die innerste zuerst, „a ← b ← c“), `text(datei)` was die
// Welt von ihr trägt → je fremdem Eintrag `stapel` = der Rang der innersten Funktion, die sein Text DEFINIERT (Methode, function,
// Zuweisung), sonst kein Feld. Rein
function treppeStapel(fremd, wo, text) {
    const namen = [...new Set((wo || []).flatMap((w) => String(w).split(/\s*←\s*/)).map((n) => n.split(".").pop()).filter((n) => /^[\w$]{3,60}$/.test(n)))]; // prettier-ignore
    if (!namen.length) return fremd;
    const esc = (n) => n.replace(/\$/g, () => "\\$");
    const def = namen.map((n) => new RegExp(String.raw`(?:^|\n)[ \t]*(?:static\s+)?(?:async\s+)?\*?[ \t]*${esc(n)}\s*\([^)]*\)\s*\{|function\s*\*?\s*${esc(n)}\s*\(|\b${esc(n)}\s*[:=]\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[\w$]+\s*=>)`)); // prettier-ignore
    return fremd.map((x) => {
        const t = text(x.datei);
        const i = typeof t === "string" ? def.findIndex((re) => re.test(t)) : -1;
        return i >= 0 ? { ...x, stapel: i } : x;
    });
}

Object.assign(WERKBANK_NAMEN, { standKontrolle, standKontrolleSelbsttest, popGang, serieOhneWiederkehr, mitGeduld, profilVorStart, profilVorStartSelbsttest, statusSeite, tuerStatusSelbsttest, tuerScheinSelbsttest, TREPPE_NEU, TREPPE, TREPPE_UHR, treppeRuht, treppeLadeS, treppeFrist, treppeHaelt, treppeBlind, ankunftTaeter, ankunftHaengtZeile, NERV_MACHER, treppeWortVon, treppeAngekommen, treppeStapel }); // prettier-ignore
module.exports = { binden: () => { ({ UEBERGABE_LUECKE_MS, ankunftStillSelbsttest, fremdAusBlatt, fs, geschichteSelbsttest, groesseWechsel, kachelLoch, luma709, path, sleep, treppeSelbsttest, treueLicht, tuerScheinLebt, tuerScheinLesen, umzugEndeSelbsttest, vorhangStillSelbsttest, weltHeilenSelbsttest, wundenZeilen, wurfWechsel } = WERKBANK_NAMEN); } }; // prettier-ignore
