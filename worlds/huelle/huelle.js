/* worlds/huelle/huelle.js — DIE STUDIO-HÜLLE (Studio-Welle 1, K41; Synthese §2.1, W4a).
 *
 * EIN UI-Modul, das die Studio-Shells (worlds/<studio>/index.html, `<script src="../huelle/huelle.js">`) UND die
 * Welt-Werkstatt (index.html, stamm §23) laden. Es erzeugt nichts, was ein Gesetzbuch kann: es liest die Regler-Zeilen
 * des Kerns (PARAMS_BY_KIND: id · lab · min · max · step · def · law · grp · dyn) und die Budget-Zeilen
 * (PORTAL_RENDER_CONFIG.lod.budget), und es spricht das EINE Portal-Protokoll der Heimat. Bausteine:
 *
 *   regler(ziel, zeilen, opt)  DER Regler-Generator — jede Zeile ein Schieber (eine 0/1-Zeile mit step 1 ein Schalter),
 *                              Gruppen-Titel aus grp, Gesetz-Zeile aus law, Entprellung (ruheMs, Standard 180 ms; 0 =
 *                              ein Aufbau je Bild), Zurücksetzen. Die Werte leben in `opt.werte` (das P der Shell, IN
 *                              PLACE beschrieben) — die Shell liest ihr P, nie das DOM.
 *   sitzung(opt)               Seed + Sperre je Achse + Undo/Redo über Werte-Diffs (Strg+Z · Strg+Umschalt+Z · Strg+Y);
 *                              `schritt(fn)` macht aus jeder Tat (Preset, Kultur, Würfel) EINEN Rückgängig-Schritt;
 *                              ein offener Regler-Zug wird sein Schritt, bevor der Verlauf geht (`abschliessen`).
 *   kosten(ziel, opt)          die Kosten-Leiste je LOD-Stufe: Dreiecke · Befehle · VRAM · Stoffe · Schatten gegen die
 *                              Budget-Zeile des Kerns, der Faktor zum Band; gemessen an der Welt-Gestalt (`bauen(stufe)` =
 *                              buildInstance des Kerns) oder an der Labor-Gestalt (`messen(obj, stufe)`), meshfrei benannt; die
 *                              Welt-Werkstatt setzt die am Foundry-Werk gezählten Kosten (`setzen(stufe, kosten)`). Reicht das
 *                              Studio seinen Renderer (`opt.renderer`, wie panorama()), steht neben jeder gezählten Zahl die
 *                              GEZEICHNETE: das Werk allein in einem eigenen Render-Abschnitt — renderer.info, die
 *                              Speicher-Karte je Werk-Puffer und die Zeitstempel des Abschnitts (studios.K3); VRAM und GPU-ms
 *                              gegen ihren Anteil am Profi-Band. Ein meshfreies Klang-Studio reicht seinen Kern (`opt.klang`):
 *                              die Audio-Graph-ms seines Umwelt-Graphen je Ort.
 *   bruecke(opt)               die Portal-Brücke + der DSL-Adapter (skeleton-Norm): ready EINMAL (kein Echo), nur der
 *                              Eltern-Rahmen spricht, `["chain", …]` rekursiv, das Einzelwort der Heimat (["w", …args])
 *                              ganz — nie op[0] je Element (aus "gt" wurde "g"). Esc bringt heim, außer die Welt behält ihn.
 *                              DER EINE ÜBERGABE-KANAL: `werk(kind, preset, seed, ov)` schickt das Werk des Studios in die
 *                              Welt, der Knopf „In der Welt ansehen" (opt.werk) schickt es und kehrt heim. Der Avatar des
 *                              enter (Leib · Inventar · Gehaltenes, `gepaeck`) bleibt drüben gehalten: `reisender()`.
 *   tausch(dateien)            DER TAUSCH DER SEITE: die geänderten Kerne laden heiß, die Seite nimmt an (`bruecke({ tausch })`),
 *                              Bühne und Kamera bleiben — sonst kalt, beim Namen der Datei und ihrem Grund (der Halter lädt dann)
 *   heimat(m)                  DIE BÜHNE NIMMT DIE WELT (E2): Himmel, Uhr und Saat des enter gehen an jede Bühne der Seite (die
 *                              Brücke ruft es selbst; die Probe am Werktisch ruft es ohne Tor)
 *   panorama(T, renderer, scene, ort, opt)  DAS ZIEL-BILD (D8): die Welt des Studios als Equirekt 512 × 256, linear, aus
 *                              ihrem eigenen Renderer, EINE CPU-Faltung für jede Engine — das Labor liest es selbst
 *                              (textur), die Brücke exportiert es (daten; unter r184 WebGPU ein Versprechen);
 *                              panoramaBild(maler) dasselbe für die flache Welt (sie malt ihr Equirekt selbst)
 *   matrix(opt)                DIE MATRIX-TAFEL (w11-leib): der Kern-Zustand des gezeigten Leibs — Skelett, Gang-Phase je Fuß,
 *                              der Schwerpunkt über der Stützfläche (der Stand aus tetrapoda `gangFuss`); Körper-Studio und
 *                              Tetrapoda lesen sie, `stand()` hält den letzten Einblick für die Linsen
 *   toast(text, ms) · zufall(seed) · knopfMitText(wurzel, wort) · zeiger(el) — DER EINE Zeiger-Fang jeder Seite
 *
 * Die Hülle ändert keine Bau-Bytes: sie reicht Werte durch, die Gesetzbücher bauen (gate:asset-contract unverändert).
 * Die Wand: gate:studio-huelle (scripts/diag-studio-huelle.cjs) — kein Hand-Regler, keine Brücken-Kopie außerhalb.
 */
(function (wurzel) {
    "use strict";
    // DER HEISSE TAUSCH (fluss 23, der Vertrag `__seitenTausch` der Welt-Seite, stamm/studio-bruecke.js `_seitenTeilTausch`): die
    // Hülle lädt EINMAL je Seite — außer die Seite tauscht sie; dann entsteht sie neu, ihr Zustand reist (`tauschZustand` unten), die
    // Adresse ist die der Datei (der Text kommt als Blob)
    var TAUSCH = wurzel.__seitenTausch || null;
    if (wurzel.AnazhHuelle && !TAUSCH) return;
    var ALT = TAUSCH ? wurzel.AnazhHuelle || null : null;
    var doc = wurzel.document;
    // der Ort dieses Skripts (Studio-Shell wie Welt-Werkstatt): von ihm aus liegt das Profi-Band (`band`, die Kosten-Leiste)
    var HIER = TAUSCH ? TAUSCH.src : doc && doc.currentScript ? doc.currentScript.src : null;

    function el(tag, klasse, text) {
        var e = doc.createElement(tag);
        if (klasse) e.className = klasse;
        if (text != null) e.textContent = text;
        return e;
    }
    function zahl(v, ersatz) {
        return typeof v === "number" && isFinite(v) ? v : ersatz;
    }

    // ── DER ZUFALL MIT SAAT (mulberry32) — derselbe Same gibt dieselbe Variante. Der Generator lebt EINMAL (Welle SAMEN): im
    // Samen-Kern (samen-core.js `__samenCore`), den jede Seite der Hülle vor ihr lädt; fehlt er, bricht der Würfel beim Namen.
    function zufall(seed) {
        var S = wurzel.__samenCore;
        if (!S) throw new Error("DIE HÜLLE: der Samen-Kern fehlt (samen-core.js lädt vor der Hülle)");
        return S.mulberry32(seed >>> 0);
    }

    // ── DER ZEIGER — EIN Fang je Seite (w27-zeiger): requestPointerLock wirft synchron oder lehnt sein Versprechen ab — ohne Geste,
    // ohne Fokus (im sichtbaren Fenster der Proben: „WrongDocumentError … not valid for pointer lock“ aus enterPlay des Körper-Studios,
    // tiere.K3#2 an da0e790f ROT). Beides ist kein Seiten-Fehler: der nächste Klick fängt den Zeiger.
    function zeiger(el) {
        if (!el || typeof el.requestPointerLock !== "function") return;
        try {
            const p = el.requestPointerLock();
            if (p && typeof p.catch === "function") p.catch(function () {});
        } catch (_e) {
            /* ohne Geste kein Lock */
        }
    }

    // ── TOAST — EINE Meldungs-Zeile je Seite ──
    function toast(text, ms) {
        if (!doc || !doc.body) return;
        var t = doc.getElementById("h-toast");
        if (!t) {
            t = el("div", "h-toast");
            t.id = "h-toast";
            t.setAttribute("role", "status");
            doc.body.appendChild(t);
        }
        t.textContent = String(text);
        t.classList.add("an");
        clearTimeout(t._uhr);
        t._uhr = setTimeout(function () {
            t.classList.remove("an");
        }, ms || 2400);
    }

    // ── Werte-Schnappschuss und Diff (die Währung von Undo/Redo) ──
    // Ein Objekt-Wert (die Aufgabe der Schmiede, ein Farb-Satz …) reist als JSON-Text — ein In-Place-Umbau des Objekts
    // ist so ein Diff wie jeder andere, der Rückweg baut ein frisches Objekt.
    var ZUSTAND = "__zustand";
    var JSON_MARKE = "\u0000json:";
    function schnapp(werte, zustand) {
        var s = {};
        for (var k in werte)
            if (Object.prototype.hasOwnProperty.call(werte, k)) {
                var v = werte[k];
                s[k] = v !== null && typeof v === "object" ? JSON_MARKE + JSON.stringify(v) : v;
            }
        if (zustand) s[ZUSTAND] = JSON.stringify(zustand());
        return s;
    }
    function auspacken(v) {
        return typeof v === "string" && v.indexOf(JSON_MARKE) === 0 ? JSON.parse(v.slice(JSON_MARKE.length)) : v;
    }
    function diffVon(a, b) {
        var d = null;
        var k;
        for (k in b)
            if (Object.prototype.hasOwnProperty.call(b, k) && a[k] !== b[k]) {
                d = d || {};
                d[k] = [a[k], b[k]];
            }
        for (k in a)
            if (Object.prototype.hasOwnProperty.call(a, k) && !Object.prototype.hasOwnProperty.call(b, k)) {
                d = d || {};
                d[k] = [a[k], undefined];
            }
        return d;
    }

    function stellen(step) {
        if (!(step > 0) || step >= 1) return 0;
        var s = String(step);
        var i = s.indexOf(".");
        return i < 0 ? 0 : Math.min(4, s.length - i - 1);
    }
    function istSchalter(z) {
        return z.min === 0 && z.max === 1 && z.step === 1;
    }

    // ── DER GANG (studios.K2): Griff → erstes Bild mit neuem Bau-Hash. Der Bau-Hash ist der Plan der Bühne (die Werte der
    // Regler-Zeilen samt Zustand: Rezept, Saat — der Kern baut deterministisch, gleicher Plan = gleiche Bytes). Ein Griff stempelt
    // seine Zeit am Eingabe-Ereignis; hat der Zeichner der Seite den Plan angewandt (bei bzw. nachRuhe kehrte zurück), trägt der
    // nächste rAF-Rückruf (er läuft nach dem Render-Rückruf der Seite im selben Bild) das Bild. Leser: diag-studio-huelle --engine.
    function bauHash(s) {
        var t = JSON.stringify(s);
        var h = 0x811c9dc5;
        for (var i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193);
        return (h >>> 0).toString(16);
    }
    var gang = { griffe: [], bild: null };
    var gangBild = 0;
    function jetzt() {
        return wurzel.performance ? wurzel.performance.now() : Date.now();
    }
    function imBild(fn) {
        return wurzel.requestAnimationFrame ? wurzel.requestAnimationFrame(fn) : setTimeout(fn, 16);
    }
    // DER FADEN GEHT AB, OHNE AUF DIE UHR ZU WARTEN (A246 S2): ein verdeckter Reiter weckt `setTimeout` nur einmal je Sekunde
    // (Chrome 88 Timer-Drosselung: verdeckt < 5 min Ausrichtung 1 s, danach Ketten ab 5 einmal je Minute), die Nachricht eines
    // MessageChannel ist keine Uhr und kommt in der nächsten Aufgabe — der Vorbau einer Bühne in 31 Runden à `setTimeout(0)` stand
    // im verdeckten Reiter 27–30 s statt 3,6 s (kalt, Gast-Baum). → ein Versprechen, erfüllt in der nächsten Aufgabe
    var abgabe = null;
    function abgeben() {
        if (!abgabe) {
            abgabe = { kanal: new MessageChannel(), wer: [] };
            abgabe.kanal.port1.onmessage = function () {
                var ok = abgabe.wer.shift();
                if (ok) ok();
            };
        }
        return new Promise(function (ok) {
            abgabe.wer.push(ok);
            abgabe.kanal.port2.postMessage(0);
        });
    }
    // DER NERV DER RUNDEN (rein, O(1) auf Runden und Knoten, die der Vorbau ohnehin zählt): die Runde zeichnet die Kette, solange
    // ein Bild einen Knoten baute und ihre Frist trägt — fällt sie auf EINEN Knoten je Runde zurück (die Sperre eine frameId je Bild,
    // `_vorbauWahl`), stehen die Runden bei den Knoten (kalt gemessen: alt 31 auf 33 = 0,94; neu 16–20 auf 33 = 0,48–0,61, auch
    // unter Last). Schwelle 0,8 ab 8 Knoten — null, solange sie hält
    var RUNDEN_JE_KNOTEN_MAX = 0.8;
    function vorbauRundenHaelt(runden, knoten) {
        return knoten >= 8 && runden > RUNDEN_JE_KNOTEN_MAX * knoten ? "VORBAU EINEN KNOTEN JE RUNDE: " + runden + " Runden für " + knoten + " Knoten-Bauten (Schwelle " + RUNDEN_JE_KNOTEN_MAX + " je Knoten ab 8; vorher 31 auf 33) — Täter: die Runde zeichnet die Kette nicht mehr (huelle.js einBild) oder die Sperre eine frameId je Bild (stamm/bild-kosten.js _vorbauWahl)" : null; // prettier-ignore
    }
    // Selbsttest: die Mutante „eine Runde je Knoten“ (31 auf 33) feuert, die Kette (17 auf 33) und ein kleiner Vorbau (2 auf 2) bleiben still
    function vorbauRundenSelbsttest() {
        return !!vorbauRundenHaelt(31, 33) && vorbauRundenHaelt(17, 33) === null && vorbauRundenHaelt(2, 2) === null;
    }
    function gangGriff(z, t0) {
        gang.griffe.push({ id: z.id, uniform: !!z.uniform, t0: t0, hash: null, t1: null });
        if (gang.griffe.length > 256) gang.griffe.shift();
    }
    function gangBau(s) {
        var h = bauHash(s);
        var neu = gang.griffe.filter(function (g) {
            return g.hash == null;
        });
        if (!neu.length || h === gang.bild) return;
        neu.forEach(function (g) {
            g.hash = h;
        });
        if (gangBild) return;
        gangBild = imBild(function () {
            gangBild = 0;
            var t = jetzt();
            gang.griffe.forEach(function (g) {
                if (g.hash != null && g.t1 == null) {
                    g.t1 = t;
                    gang.bild = g.hash;
                }
            });
        });
    }

    // ── DER REGLER-GENERATOR ──
    // zeilen: die PARAMS-Zeilen des Kerns (oder Bedienungs-Zeilen der Shell in DERSELBEN Form).
    // opt: werte (P, in place) · start(z) Startwert ohne Wert · format(z, v) · bei(id, v, z) sofort · nachRuhe(ids, bau)
    //      entprellt (bau = eine Nicht-dyn-Zeile ist dabei) · ruheMs · sitzung · zuruecksetzen (false = kein Knopf) ·
    //      basis() die Werte des Zurücksetzens (Standard def) · domId(z) · klassen {zeile, kopf, wert, gruppe, knopf} ·
    //      gruppen (false = keine Titel) · gesetze (false = keine Gesetz-Zeile) · leeren (false = ziel nicht leeren)
    function regler(ziel, zeilen, opt) {
        opt = opt || {};
        var werte = opt.werte || {};
        var kl = opt.klassen || {};
        var liste = (zeilen || []).filter(function (z) {
            return z && typeof z.id === "string";
        });
        var nachId = {};
        var els = {};
        var offen = {};
        var vorher = null;
        var uhr = null;
        var bild = 0;
        var gesetzBild = 0;
        var gesetzOffen = {};
        var ruheMs = opt.ruheMs == null ? 180 : opt.ruheMs;
        var sitz = opt.sitzung || null;
        function startwert(z) {
            if (opt.start) {
                var s = opt.start(z);
                if (typeof s === "number" && isFinite(s)) return s;
            }
            return zahl(z.def, zahl(z.min, 0));
        }
        function fmt(z, v) {
            if (opt.format) {
                var f = opt.format(z, v);
                if (f != null) return String(f);
            }
            return istSchalter(z) ? (v ? "an" : "aus") : (+v).toFixed(stellen(z.step));
        }
        liste.forEach(function (z) {
            nachId[z.id] = z;
            if (typeof werte[z.id] !== "number" || !isFinite(werte[z.id])) werte[z.id] = startwert(z);
        });
        function anzeigen(z) {
            var e = els[z.id];
            if (!e) return;
            var v = werte[z.id];
            if (e.schalter) e.inp.checked = !!v;
            else e.inp.value = String(v);
            e.wert.textContent = fmt(z, v);
        }
        function flush() {
            uhr = null;
            bild = 0;
            gesetzOffen = {};
            var ids = Object.keys(offen);
            offen = {};
            if (!ids.length) return;
            var a = vorher;
            vorher = null;
            var bau = ids.some(function (id) {
                return !(nachId[id] && (nachId[id].dyn || nachId[id].uniform));
            });
            // erst die Folge (ein Meta-Gesetz leitet weitere Achsen ab), dann der Schritt: EIN Rückgängig für Zug + Folge
            if (opt.nachRuhe) angewandt(opt.nachRuhe(ids, bau));
            if (sitz && a) {
                var d = diffVon(a, sitz.schnapp());
                if (d) sitz.merke(d);
            }
        }
        function stand() {
            return sitz ? sitz.schnapp() : schnapp(werte);
        }
        // DER PLAN IST ANGEWANDT, WENN DER ZEICHNER ES SAGT (w28-studio-seiten): ein Studio auf der EINEN Bühne baut über den Faden
        // der Welt — `nachRuhe` gibt die Zusage seines Baus (`studio.bau`: sie hält, wenn das Bild das neue Werk zeigt), der Gang
        // stempelt erst dann; ein Zeichner ohne Zusage hat synchron gebaut (wie bisher). Der Plan ist der des Griffs, nie ein späterer.
        function angewandt(zusage) {
            var plan = stand();
            if (zusage && typeof zusage.then === "function")
                zusage.then(function () {
                    gangBau(plan);
                });
            else gangBau(plan);
        }
        // EIN GESETZ-WERT WARTET NIE (studios.K2): eine Zeile mit `uniform: true` im Vertrag wirkt im nächsten Bild (nachRuhe
        // ohne Neubau), die Ruhe schreibt nur noch den Rückgängig-Schritt.
        function gesetzJetzt() {
            gesetzBild = 0;
            var ids = Object.keys(gesetzOffen);
            gesetzOffen = {};
            if (!ids.length) return;
            angewandt(opt.nachRuhe(ids, false));
        }
        function planen(z) {
            if (ruheMs > 0) {
                clearTimeout(uhr);
                uhr = setTimeout(flush, ruheMs);
                if (z.uniform && opt.nachRuhe) {
                    gesetzOffen[z.id] = 1;
                    if (!gesetzBild) gesetzBild = imBild(gesetzJetzt);
                }
            } else if (!bild) {
                bild = imBild(flush);
            }
        }
        function eingabe(z, v, t0) {
            if (!vorher) vorher = stand();
            werte[z.id] = v;
            anzeigen(z);
            gangGriff(z, t0 == null ? jetzt() : t0);
            if (opt.bei) opt.bei(z.id, v, z);
            if (!opt.nachRuhe) gangBau(stand()); // ohne nachRuhe wendet bei den Plan an
            offen[z.id] = 1;
            planen(z);
        }
        var R = {
            werte: werte,
            zeilen: liste,
            el: ziel,
            eingabe: function (id) {
                return els[id] ? els[id].inp : null;
            },
            sync: function () {
                liste.forEach(anzeigen);
            },
            // der offene Zug wird JETZT sein Schritt (die Sitzung ruft es, bevor sie geht), die geplante Ruhe fällt
            abschliessen: function () {
                clearTimeout(uhr);
                if (bild) (wurzel.cancelAnimationFrame || clearTimeout).call(wurzel, bild);
                flush();
            },
            // Werte von außen setzen (Preset, Kultur, Undo): nur bekannte Zeilen, dann sichtbar; still = ohne nachRuhe.
            setzen: function (obj, still) {
                var ids = [];
                for (var k in obj)
                    if (nachId[k] && typeof obj[k] === "number" && isFinite(obj[k]) && werte[k] !== obj[k]) {
                        werte[k] = obj[k];
                        ids.push(k);
                    }
                R.sync();
                if (!still && ids.length && opt.nachRuhe) opt.nachRuhe(ids, true);
                return ids;
            },
            zuruecksetzen: function () {
                var basis = opt.basis ? opt.basis() : null;
                var ziel2 = {};
                liste.forEach(function (z) {
                    ziel2[z.id] = basis && typeof basis[z.id] === "number" ? basis[z.id] : startwert(z);
                });
                var tat = function () {
                    R.setzen(ziel2);
                };
                if (sitz) sitz.schritt(tat);
                else tat();
            },
        };
        if (!ziel) return R;
        if (opt.leeren !== false) ziel.textContent = "";
        if (sitz) ziel.setAttribute("data-sitzung", "1"); // diese Regler schreiben Rückgängig-Schritte
        var gruppe = null;
        liste.forEach(function (z) {
            if (opt.gruppen !== false && typeof z.grp === "string" && z.grp && z.grp !== gruppe) {
                gruppe = z.grp;
                ziel.appendChild(el("div", "h-gruppe" + (kl.gruppe ? " " + kl.gruppe : ""), z.grp));
            }
            var schalter = istSchalter(z);
            var zeile = el("div", "h-regler" + (schalter ? " h-schalter" : "") + (kl.zeile ? " " + kl.zeile : ""));
            zeile.setAttribute("data-regler", z.id);
            if (z.uniform) zeile.setAttribute("data-uniform", "1"); // die Klasse der Zeile steht im Vertrag (≤ 200 ms)
            var kopf = el("div", "h-kopf" + (kl.kopf ? " " + kl.kopf : ""));
            var lab = el("label", "h-lab", z.lab || z.id);
            if (typeof z.law === "string" && z.law) lab.title = z.law;
            var wert = el("span", "h-wert" + (kl.wert ? " " + kl.wert : ""));
            var inp = el("input", "h-eingabe");
            inp.type = schalter ? "checkbox" : "range";
            if (!schalter) {
                inp.min = String(zahl(z.min, 0));
                inp.max = String(zahl(z.max, 1));
                inp.step = String(zahl(z.step, 0.01));
            }
            var did = opt.domId ? opt.domId(z) : null;
            if (did) inp.id = did;
            inp.setAttribute("aria-label", z.lab || z.id);
            if (z.fest) {
                inp.disabled = true;
                zeile.title = typeof z.festText === "string" ? z.festText : "fest im Gesetzbuch";
                zeile.classList.add("h-fest");
            }
            els[z.id] = { inp: inp, wert: wert, schalter: schalter };
            inp.addEventListener(schalter ? "change" : "input", function (ev) {
                eingabe(z, schalter ? (inp.checked ? 1 : 0) : +inp.value, ev.timeStamp);
            });
            kopf.appendChild(lab);
            if (sitz && sitz.sperren && !z.fest) {
                var sp = el("button", "h-sperre", "");
                sp.type = "button";
                var malen = function () {
                    var g = sitz.gesperrt(z.id);
                    sp.textContent = g ? "\u{1F512}" : "\u{1F513}";
                    sp.title = g ? "gesperrt: der Würfel lässt diese Achse stehen" : "frei: der Würfel darf diese Achse ziehen";
                    sp.classList.toggle("an", g);
                };
                sp.addEventListener("click", function () {
                    sitz.sperre(z.id, !sitz.gesperrt(z.id));
                    malen();
                });
                malen();
                kopf.appendChild(sp);
            }
            kopf.appendChild(wert);
            if (schalter) {
                zeile.appendChild(inp);
                zeile.appendChild(kopf);
            } else {
                zeile.appendChild(kopf);
                zeile.appendChild(inp);
            }
            if (opt.gesetze !== false && typeof z.law === "string" && z.law) zeile.appendChild(el("div", "h-gesetz", "→ " + z.law));
            if (opt.zusatz) opt.zusatz(z, zeile, kopf); // ein Knopf der Domäne an der Zeile (Stumm am Mischpult …)
            ziel.appendChild(zeile);
            anzeigen(z);
        });
        if (opt.zuruecksetzen !== false && liste.length) {
            var reihe = el("div", "h-knoepfe");
            var b = el("button", "h-knopf" + (kl.knopf ? " " + kl.knopf : ""), "↺ Zurücksetzen");
            b.type = "button";
            b.title = "Alle Regler auf " + (opt.basis ? "die Vorlage" : "das Gesetzbuch (def)") + " zurücksetzen";
            b.addEventListener("click", R.zuruecksetzen);
            reihe.appendChild(b);
            ziel.appendChild(reihe);
        }
        if (sitz) sitz.binde(R);
        return R;
    }

    // ── DIE SITZUNG — Seed · Sperre · Undo/Redo · A/B · der Stand über das Neuladen ──
    // opt: werte (P) · anwenden(ids, quelle) nach Undo/Redo/Würfel/A-B/Laden · zustand() / zustandSetzen(z) für Nicht-Zahlen
    //      (Preset, Kultur …) · seed · beiSeed(seed) · sperren (Schloss je Achse) · tasten (false = keine Tasten)
    // DIE SITZUNG, DIE BLEIBT (studios.K2): jeder Schritt schreibt den Stand der Seite (Werte + Zustand + Same) in den EINEN
    // Speicher-Weg der Welt (localStorage, Schlüssel `anazh.sitzung.<seite>`, wie `anazh.vibePass`); beim Öffnen legt ihn die
    // Sitzung über den Weg des Verlaufs zurück (anwenden(ids, "laden")). A = der Stand, mit dem die Seite öffnete (gebaut),
    // B = der Entwurf; ein Zug unter A wird der neue Entwurf.
    function speicherOrt() {
        var l = wurzel.location;
        if (!l) return null;
        var studio = /[?&]studio=([\w-]+)/.exec(l.search || "");
        return "anazh.sitzung." + l.pathname + (studio ? "?studio=" + studio[1] : "") + (sitzungZahl++ ? "#" + sitzungZahl : "");
    }
    var sitzungZahl = 0;
    function sitzung(opt) {
        opt = opt || {};
        var werte = opt.werte || {};
        var ort = speicherOrt();
        var abA = null;
        var abB = null;
        var stapel = [];
        var zeiger = 0;
        var gesperrt = {};
        var regler_ = [];
        var anzeige = null;
        var S = {
            werte: werte,
            seed: (opt.seed >>> 0) || 1,
            sperren: !!opt.sperren,
            // ein neu gebauter Regler am selben Ort ersetzt den alten (die Schmiede baut ihre Leiste je modus neu)
            binde: function (r) {
                regler_ = regler_.filter(function (x) {
                    return !(r.el && x.el === r.el);
                });
                regler_.push(r);
            },
            gesperrt: function (id) {
                return !!gesperrt[id];
            },
            schnapp: function () {
                return schnapp(werte, opt.zustand);
            },
            sperre: function (id, an) {
                if (an) gesperrt[id] = 1;
                else delete gesperrt[id];
            },
            merke: function (d) {
                if (!d) return;
                stapel.length = zeiger;
                stapel.push(d);
                if (stapel.length > 200) stapel.shift();
                zeiger = stapel.length;
                abB = null; // ein Zug unter A ist der neue Entwurf
                malen();
                speichern();
            },
            // EINE Tat = EIN Schritt: Werte (und Zustand) vorher ↔ nachher.
            schritt: function (tat) {
                abschliessen();
                var a = schnapp(werte, opt.zustand);
                var r = tat();
                var d = diffVon(a, schnapp(werte, opt.zustand));
                if (d) S.merke(d);
                return r;
            },
            zurueck: function () {
                if (abB) S.ab("B"); // der Verlauf ist der des Entwurfs
                abschliessen();
                if (!zeiger) return toast("Nichts mehr rückgängig zu machen."), false;
                anwendenDiff(stapel[--zeiger], 0, "zurueck");
                return true;
            },
            vor: function () {
                if (abB) S.ab("B");
                abschliessen();
                if (zeiger >= stapel.length) return toast("Nichts zum Wiederholen."), false;
                anwendenDiff(stapel[zeiger++], 1, "vor");
                return true;
            },
            stand: function () {
                return { schritte: stapel.length, zeiger: zeiger };
            },
            seedSetzen: function (n, still) {
                S.seed = (n >>> 0) || 1;
                if (anzeige && anzeige.seed) anzeige.seed.value = String(S.seed);
                if (!still && opt.beiSeed) opt.beiSeed(S.seed);
                speichern();
            },
            // A/B gegen den gebauten Stand: "A" zeigt den Stand der Öffnung, "B" den Entwurf — kein Rückgängig-Schritt
            ab: function (seite) {
                abschliessen();
                if (!abA || (seite === "A") === !!abB) return false;
                var jetzt_ = S.schnapp();
                var ziel = seite === "A" ? abA : abB;
                if (seite === "A") abB = jetzt_;
                else abB = null;
                var d = diffVon(jetzt_, ziel);
                if (d) anwendenDiff(d, 1, seite === "A" ? "a" : "b");
                malen();
                return true;
            },
            zeigt: function () {
                return abB ? "A" : "B";
            },
            // Der Würfel: ein neuer Same zieht jede FREIE Achse der Zeilen aus dem Gesetz (min..max, auf step), EIN Schritt.
            wuerfeln: function (zeilen, neuerSame) {
                if (neuerSame !== false) S.seedSetzen((Date.now() ^ ((Math.random() * 4294967296) >>> 0)) >>> 0, true);
                var r = zufall(S.seed);
                return S.schritt(function () {
                    (zeilen || []).forEach(function (z) {
                        if (!z || gesperrt[z.id] || z.fest) return;
                        var lo = zahl(z.min, 0);
                        var hi = zahl(z.max, 1);
                        var st = zahl(z.step, 0);
                        var v = lo + r() * (hi - lo);
                        if (st > 0) v = Math.min(hi, lo + Math.round((v - lo) / st) * st);
                        werte[z.id] = +v.toFixed(6);
                    });
                    regler_.forEach(function (rr) {
                        rr.sync();
                    });
                    if (opt.beiSeed) opt.beiSeed(S.seed);
                    if (opt.anwenden) opt.anwenden(null, "wuerfel");
                });
            },
            // Die Leiste: ↶ ↷ · Same · (Würfel)
            leiste: function (ziel, lo) {
                lo = lo || {};
                var l = el("div", "h-sitzung");
                var z = el("button", "h-knopf", "↶");
                z.type = "button";
                z.title = "Rückgängig (Strg+Z)";
                var v = el("button", "h-knopf", "↷");
                v.type = "button";
                v.title = "Wiederholen (Strg+Umschalt+Z · Strg+Y)";
                var n = el("span", "h-stand", "");
                z.addEventListener("click", S.zurueck);
                v.addEventListener("click", S.vor);
                l.appendChild(z);
                l.appendChild(v);
                l.appendChild(n);
                anzeige = { z: z, v: v, n: n, seed: null, ab: [] };
                if (lo.ab !== false)
                    ["A", "B"].forEach(function (seite) {
                        var k = el("button", "h-knopf h-ab", seite);
                        k.type = "button";
                        k.setAttribute("data-ab", seite);
                        k.title = seite === "A" ? "A · gebaut: der Stand, mit dem die Seite öffnete" : "B · Entwurf: dein Stand";
                        k.addEventListener("click", function () {
                            S.ab(seite);
                        });
                        l.appendChild(k);
                        anzeige.ab.push(k);
                    });
                if (lo.seed !== false) {
                    var lab = el("label", "h-same", "Same");
                    var inp = el("input", "h-same-feld");
                    inp.type = "number";
                    inp.min = "1";
                    inp.step = "1";
                    inp.value = String(S.seed);
                    inp.addEventListener("change", function () {
                        S.seedSetzen(parseInt(inp.value, 10) || 1);
                    });
                    lab.appendChild(inp);
                    l.appendChild(lab);
                    anzeige.seed = inp;
                }
                if (lo.wuerfel) {
                    var w = el("button", "h-knopf", "\u{1F3B2}");
                    w.type = "button";
                    w.title = "Würfeln: ein neuer Same zieht jede freie Achse (das Schloss hält eine Achse fest)";
                    w.addEventListener("click", function () {
                        S.wuerfeln(lo.wuerfel());
                    });
                    l.appendChild(w);
                }
                if (ziel) ziel.appendChild(l);
                malen();
                return l;
            },
        };
        // Der Verlauf geht nie an einem offenen Zug vorbei: Strg+Z im selben Atemzug wie der Zug (vor der Ruhe, vor dem
        // nächsten Bild) nimmt DIESEN zurück, nie den davor; eine Tat (Preset, Würfel) nach dem Zug wird ihr eigener Schritt.
        function abschliessen() {
            regler_.forEach(function (r) {
                r.abschliessen();
            });
        }
        function malen() {
            if (!anzeige) return;
            anzeige.z.disabled = !zeiger;
            anzeige.v.disabled = zeiger >= stapel.length;
            anzeige.n.textContent = zeiger + "/" + stapel.length;
            anzeige.ab.forEach(function (k) {
                k.classList.toggle("an", k.getAttribute("data-ab") === S.zeigt());
            });
        }
        function speichern() {
            if (!ort || !wurzel.localStorage || !abA) return; // vor dem Laden schreibt nichts über den Stand von gestern
            try {
                wurzel.localStorage.setItem(ort, JSON.stringify({ v: 1, werte: abB || S.schnapp(), seed: S.seed }));
                gang.gespeichert = jetzt();
            } catch (e) {
                console.error("[huelle] die Sitzung ist nicht gespeichert (" + ort + "): " + e.message);
            }
        }
        // DAS LADEN nach dem Aufbau der Seite (ihr Skript lief, die Regler stehen): der Stand von gestern als EIN Diff über den
        // Weg des Verlaufs; eine Regler-Zeile, die der Stand nicht kennt (der Vertrag wuchs), behält ihren Startwert.
        function laden() {
            var alt = null;
            try {
                alt = ort && wurzel.localStorage ? JSON.parse(wurzel.localStorage.getItem(ort) || "null") : null;
            } catch (e) {
                console.error("[huelle] die Sitzung " + ort + " ist nicht lesbar: " + e.message);
            }
            if (alt && alt.v === 1 && alt.werte) {
                var d = diffVon(S.schnapp(), alt.werte);
                for (var k in d || {})
                    if (d[k][1] === undefined && regler_.some(function (r) {
                            return r.zeilen.some(function (z) {
                                return z.id === k;
                            });
                        }))
                        delete d[k];
                if (alt.seed) S.seed = alt.seed >>> 0 || S.seed;
                if (d && Object.keys(d).length) anwendenDiff(d, 1, "laden");
            }
            abA = S.schnapp();
            gang.geladen = ort || true;
            malen();
        }
        setTimeout(laden, 0);
        // Der Zustand zuerst (ein Preset setzt seine Werte), die Werte darüber (der Regler-Zug nach dem Preset).
        function anwendenDiff(d, i, quelle) {
            var ids = [];
            if (d[ZUSTAND] && opt.zustandSetzen && d[ZUSTAND][i] != null) opt.zustandSetzen(JSON.parse(d[ZUSTAND][i]));
            for (var k in d) {
                if (k === ZUSTAND) continue;
                if (d[k][i] === undefined) delete werte[k];
                else werte[k] = auspacken(d[k][i]);
                ids.push(k);
            }
            regler_.forEach(function (r) {
                r.sync();
            });
            if (opt.anwenden) opt.anwenden(ids, quelle);
            malen();
            speichern();
            var wort = { zurueck: "↶ rückgängig · ", vor: "↷ wiederholt · ", a: "A · gebaut", b: "B · Entwurf", laden: "die Sitzung von zuletzt" };
            toast(wort[quelle] + (quelle === "zurueck" || quelle === "vor" ? zeiger + "/" + stapel.length : ""), 1200);
        }
        if (opt.tasten !== false && wurzel.addEventListener)
            wurzel.addEventListener("keydown", function (ev) {
                if (!(ev.ctrlKey || ev.metaKey)) return;
                var t = ev.target;
                if (t && (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && t.type !== "range" && t.type !== "checkbox"))) return;
                var k = (ev.key || "").toLowerCase();
                if (k === "z") {
                    ev.preventDefault();
                    if (ev.shiftKey) S.vor();
                    else S.zurueck();
                } else if (k === "y") {
                    ev.preventDefault();
                    S.vor();
                }
            });
        return S;
    }

    // ── DIE KOSTEN-LEISTE je LOD-Stufe ──
    // opt: budget (lod.budget[kind] des Kerns) · stufen (kindStages[kind]) · bauen(stufe) → Object3D der Welt-Gestalt
    //      (buildInstance des Kerns) · titel · quelle (Text: woran gemessen) · meshfrei (Text: keine Gestalt, Vertrag §8) ·
    //      renderer (der Renderer des Studios oder eine Funktion, die ihn reicht — die Gegenzahl `zeichne`) · klang (der Kern
    //      eines meshfreien Klang-Studios — `klangKosten`)
    // Was eine Stufe zählt, ist das EINE Budget-Gesetz des Kerns (phyto-core budgetSippen/budgetWurf): ein Wurf-Teil (sein Stoff
    // zeichnet nicht, `visible: false` — er zeichnet nur in den Kaskaden) zählt nie zur Bild-Stufe; eine NUR-WURF-Stufe (`wurf`)
    // zählt ihre Werfer.
    function zurStufe(o, wurf) {
        if (wurf) return !!o.castShadow;
        return (Array.isArray(o.material) ? o.material : [o.material]).some(function (m) {
            return m && m.visible !== false;
        });
    }
    // DIE PUFFER, die ein Mesh zur GPU trägt (je(attribut, puffer)): jedes Attribut (verschränkt: sein Puffer), die
    // Morph-Attribute, der Index, die Instanz-Attribute; ihre Bytes nach der Regel der r184-Speicher-Karte (Info
    // `_getAttributeMemorySize`: das Feld, sonst count × itemSize × 4). `breit` (r184 WebGPU): das Gerät weitet jedes nicht
    // normierte 8/16-Bit-Feld, den Index eingeschlossen, auf 32 Bit (WebGPUAttributeUtils.createAttribute, `r.array = o`) —
    // die Leiste zählt, was die GPU hält, nicht was der Kern backt.
    function puffer(o, je) {
        var g = o.geometry,
            a = [g.index, o.instanceMatrix, o.instanceColor];
        for (var k in g.attributes) a.push(g.attributes[k]);
        for (var m in g.morphAttributes) a = a.concat(g.morphAttributes[m]);
        a.forEach(function (x) {
            if (x) je(x, x.isInterleavedBufferAttribute ? x.data : x);
        });
    }
    var SCHMAL = [Int8Array, Int16Array, Uint8Array, Uint16Array];
    function bytes(p, x, breit) {
        var a = p.array;
        if (breit && a && !x.normalized && SCHMAL.indexOf(a.constructor) >= 0) return a.length * 4;
        return a ? a.byteLength : p.count && p.itemSize ? p.count * p.itemSize * 4 : 0;
    }
    // was die Stufe zeichnet: ein sichtbares Mesh (jeder Ahne sichtbar) mit einem Stoff der Stufe — Zählung und Speicher lesen dasselbe
    function zurStufeGezeigt(o, wurf) {
        for (var p = o; p; p = p.parent) if (p.visible === false) return false;
        return o.isMesh && !!o.geometry && zurStufe(o, wurf);
    }
    function zaehle(obj, wurf, breit) {
        var tris = 0;
        var stoffe = {};
        var nStoffe = 0;
        var meshes = 0;
        var werfer = 0;
        var befehle = 0;
        var vram = 0;
        var verband = {};
        var gesehen = new Set();
        if (!obj || !obj.traverse) return { tris: 0, stoffe: 0, meshes: 0, werfer: 0, befehle: 0, vram: 0 };
        obj.traverse(function (o) {
            if (!zurStufeGezeigt(o, wurf)) return;
            var g = o.geometry;
            var n = g.index ? g.index.count / 3 : g.attributes && g.attributes.position ? g.attributes.position.count / 3 : 0;
            if (o.isInstancedMesh) n *= o.count;
            tris += n;
            // der Verband des Stoffs (fachwerk `verbandReihe`, `userData.__verband`): die Zeile stellt ihren Stein frei (`ohneVerband`)
            var vb = !Array.isArray(o.material) && o.material && o.material.userData ? o.material.userData.__verband : 0;
            if (vb > 0) verband[vb] = (verband[vb] || 0) + n;
            meshes++;
            if (o.castShadow) werfer++;
            // die Befehle wie projectObject sie stellt: ein Stoff-Feld zeichnet je Gruppe mit sichtbarem Stoff (die Wurf-Stufe
            // zeichnet jeden), sonst EIN Befehl
            befehle += Array.isArray(o.material)
                ? (g.groups || []).filter(function (gr) {
                      var m = o.material[gr.materialIndex];
                      return m && (wurf || m.visible !== false);
                  }).length
                : 1;
            puffer(o, function (x, b) {
                if (!gesehen.has(b)) vram += bytes(b, x, breit);
                gesehen.add(b);
            });
            (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
                if (m && !stoffe[m.uuid]) {
                    stoffe[m.uuid] = 1;
                    nStoffe++;
                }
            });
        });
        return { tris: Math.round(tris), stoffe: nStoffe, meshes: meshes, werfer: werfer, befehle: befehle, vram: vram, verband: verband };
    }
    // DIE GEGENZAHL (studios.K3): das Werk ALLEIN in EINEM eigenen Render des Studio-Renderers — nur seine Meshes in einer
    // eigenen Szene (die Kamera sieht Ebene 30, Lichter bleiben draußen, also kein Schatten-Pass), ungekappt (frustumCulled
    // aus), in ein 1×1-Ziel unter EINEM Stoff (kein Programm je Werk-Stoff). Gezählt wird renderer.info je Abschnitt: die
    // Differenz der Zähler um den Render, gestempelt (Lehre 23: r184 `info.calls` genau +1 je Wurzel, r128 `info.render.frame`
    // unverändert — ein fremder Render dazwischen macht die Zahl ungültig). Eine Wegwerf-Gestalt (bauen) gibt danach ihre
    // Geometrie frei, sonst hielte der Renderer jede Mess-Gestalt (Lehre 27). Eine NUR-WURF-Stufe (`wurf`) zeichnet wie ihre
    // Kaskade: nur die Werfer, ihr Stoff im Abschnitt sichtbar (der Kaskaden-Stoff des Wirts zeichnet ihn). null = kein
    // Renderer, (r184) noch nicht bereit oder gestört.
    // DER SPEICHER (`vram`): je Werk-Puffer, was der Renderer nach dem Abschnitt für ihn hält — r184 seine Speicher-Karte
    // (`info.memoryMap`, je Attribut). r184 lädt nur, was das Programm liest (`RenderObject.getAttributes`): der Zähl-Stoff liest
    // dort jedes Attribut der Geometrie (× 0), das Werk reist ganz, wie unter r128 (WebGLGeometries.update lädt jedes
    // Attribut). r128 führt keine Karte — die Hülle führt sie am GL-Kontext (`glKarte`). DIE GPU-ZEIT (`zeit`, ein Versprechen):
    // die Zeitstempel des Abschnitts (`gpuUhr`); auf `?bank=n` dazu die Bank-Runde von `werkbank gpu-bank`
    // (scripts/lib/zerlege-linse.cjs `bankRunde`: n Render hintereinander, dann auf die GPU warten — Gesamtzeit / n gegen die CPU
    // je Render), 3 warme, 3 Runden, je Größe der Median; die GPU-ms sind dann der Median der Stempel derselben Render.
    var ZAEHL_EBENE = 30,
        zaehlMittel = null,
        glKarten = new WeakMap(),
        BANK = +((wurzel.location && /[?&]bank=(\d+)/.exec(wurzel.location.search)) || [])[1] || 0;
    // der Zähl-Stoff: r128 lädt ohnehin jedes Attribut; unter r184 liest er jedes Attribut der Geometrie (TSL, je Signatur ein Programm)
    function zaehlStoff(T, gpu) {
        if (!gpu) return new T.MeshBasicMaterial();
        var L = T.TSL,
            m = new T.MeshBasicNodeMaterial();
        m.positionNode = L.Fn(function (b) {
            return Object.keys(b.geometry.attributes).reduce(function (p, n) {
                return n === "position" ? p : p.add(L.attribute(n, "float").mul(0));
            }, L.positionLocal);
        })();
        return m;
    }
    // DIE SPEICHER-KARTE des r128-Kontexts (Feld → Bytes): jedes bufferData trägt das Feld des Attributs (WebGLAttributes
    // createBuffer), ein neues bufferData auf denselben Puffer und deleteBuffer nehmen es — einmal je Kontext gesetzt.
    function glKarte(R) {
        var gl = R.getContext && R.getContext();
        if (!gl || !gl.bufferData) return null;
        if (glKarten.has(gl)) return glKarten.get(gl);
        var K = new WeakMap(),
            gebunden = {},
            feldVon = new WeakMap(),
            bind = gl.bindBuffer,
            daten = gl.bufferData,
            weg = gl.deleteBuffer;
        gl.bindBuffer = function (ziel, b) {
            gebunden[ziel] = b;
            return bind.apply(this, arguments);
        };
        gl.bufferData = function (ziel, f) {
            var b = gebunden[ziel];
            if (b && feldVon.has(b)) K.delete(feldVon.get(b));
            if (b && f && typeof f === "object" && f.byteLength != null) K.set(f, f.byteLength), feldVon.set(b, f);
            return daten.apply(this, arguments);
        };
        gl.deleteBuffer = function (b) {
            if (b && feldVon.has(b)) K.delete(feldVon.get(b));
            return weg.apply(this, arguments);
        };
        glKarten.set(gl, K);
        return K;
    }
    // DIE UHR des Abschnitts: an() vor, ab() nach einem Render des Abschnitts (→ seine Marke), lesen(marken) → je Marke die ms
    // (null = verloren). r184: der EINE Zeitstempel-Pool des Renderers (WebGPUTimestampQueryPool), nur für die Render des
    // Abschnitts eingeschaltet (`backend.trackTimestamp`, das Gerät trägt timestamp-query) — die Marke sind die Schlüssel, die
    // sie in den Pool legen; r184 löst den Pool je Auflösen ganz und hält jeden Stempel in `timestamps` (die Hülle nimmt ihre
    // heraus), ein Auflösen, das vor dem Render lief, deckt sie nicht: höchstens sechs Züge. r128: EXT_disjoint_timer_query_webgl2
    // (TIME_ELAPSED), das Ergebnis frühestens nach der Rückkehr in die Ereignis-Schleife, ein Bruch (GPU_DISJOINT) verwirft es.
    // Ohne Uhr: der Grund als Text.
    function gpuUhr(R, gpu) {
        var vor = null,
            war = false,
            be = R.backend,
            pool = function () {
                return be.timestampQueryPool && be.timestampQueryPool.render;
            };
        if (gpu)
            return !be || !R.hasFeature("timestamp-query")
                ? "keine Zeitstempel (das Gerät trägt kein timestamp-query)"
                : {
                      an: function () {
                          vor = new Set(pool() ? pool().queryOffsets.keys() : []);
                          war = be.trackTimestamp;
                          be.trackTimestamp = true;
                      },
                      ab: function () {
                          be.trackTimestamp = war;
                          return pool() ? Array.from(pool().queryOffsets.keys()).filter((k) => !vor.has(k)) : [];
                      },
                      lesen: function (marken) {
                          var p = pool(),
                              alle = [].concat.apply([], marken);
                          var zug = function (i) {
                              be.trackTimestamp = true;
                              var w = R.resolveTimestampsAsync("render");
                              be.trackTimestamp = war;
                              // ein Auflösen im Flug (eines anderen Lesers) trägt die Stempel vielleicht schon: auch auf es warten
                              return Promise.all([w, p.pendingResolve]).then(function () {
                                  var fehlt = (u) => !p.timestamps.has(u);
                                  if (i < 5 && alle.some(fehlt)) return zug(i + 1);
                                  var ms = marken.map((m) => (m.length && !m.some(fehlt) ? m.reduce((s, u) => s + p.timestamps.get(u), 0) : null));
                                  alle.forEach((u) => p.timestamps.delete(u));
                                  return ms;
                              });
                          };
                          return p ? zug(0) : Promise.resolve(marken.map(() => null));
                      },
                  };
        var gl = R.getContext && R.getContext(),
            ext = gl && typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext && gl.getExtension("EXT_disjoint_timer_query_webgl2");
        if (!ext) return "keine Zeitstempel (der Kontext trägt kein EXT_disjoint_timer_query_webgl2)";
        return {
            an: function () {
                vor = gl.createQuery();
                gl.beginQuery(ext.TIME_ELAPSED_EXT, vor);
            },
            ab: function () {
                gl.endQuery(ext.TIME_ELAPSED_EXT);
                return vor;
            },
            lesen: function (marken) {
                return Promise.all(
                    marken.map(function (q) {
                        return new Promise(function (fertig) {
                            var n = 0;
                            (function frage() {
                                if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE) && n++ < 500) return setTimeout(frage, 4);
                                fertig(n <= 500 && !gl.getParameter(ext.GPU_DISJOINT_EXT) ? gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6 : null);
                                gl.deleteQuery(q);
                            })();
                        });
                    })
                );
            },
        };
    }
    // DIE BANK-RUNDE — die EINE Messung von `werkbank gpu-bank`, `zerlegen` (scripts/lib/zerlege-linse.cjs) und der Bank der
    // Kosten-Leiste: n Bilder (`bild()`, im Rahmen `um`) direkt hintereinander, ohne rAF und VSync, dann auf die GPU warten
    // (`warte`, sonst die Schlange des r184-Geräts). Liegt die GPU je Bild über der CPU, ist Gesamtzeit / n die reine GPU-Zeit je
    // Bild (alle n in EINER Aufgabe: die Leinwand präsentiert erst danach — das Präsentieren steht nicht in der Bank). DIE STEMPEL:
    // wer den Zeitstempel-Pool je Bild auflöst (der Spiel-Loop, `_perfGpuResolveKick`), löst ihn in der Bank nicht — sie leert ihn
    // vor und nach den Bildern, außerhalb der Spanne (r184 setzt ihn nur beim Auflösen zurück, `__stempelWache`); ein Auflösen, das
    // schon läuft, deckt die Abfragen danach nicht: höchstens drei Züge.
    function bankRunde(R, n, bild, warte, um) {
        var t0 = 0,
            tAb = 0,
            cpu = 0,
            stempelAuf = function (i) {
                var be = R.backend,
                    pool = be && be.trackTimestamp === true && be.timestampQueryPool.render;
                if (pool && i < 3 && pool.currentQueryIndex > 0) return R.resolveTimestampsAsync("render").then(() => stempelAuf(i + 1));
            },
            leer = function () {
                return Promise.resolve(warte ? warte() : R.backend.device.queue.onSubmittedWorkDone());
            };
        return leer()
            .then(() => stempelAuf(0))
            .then(function () {
                (um || ((f) => f()))(function () {
                    t0 = performance.now();
                    for (var i = 0; i < n; i++) {
                        var c0 = performance.now();
                        bild();
                        cpu += performance.now() - c0;
                    }
                    tAb = performance.now();
                });
                return leer();
            })
            .then(function () {
                var t1 = performance.now();
                return Promise.resolve(stempelAuf(0)).then(() => ({ jeFrame: (t1 - t0) / n, cpuJeFrame: cpu / n, nachlauf: t1 - tAb }));
            });
    }
    var median = function (a) {
        a = a.slice().sort((x, y) => x - y);
        return a[Math.floor(a.length / 2)];
    };
    function zeichne(R, obj, wegwerf, wurf) {
        var T = wurzel.THREE;
        if (!R || !R.info || !T || !obj || !obj.traverse || R.initialized === false) return null;
        var gpu = !!R.isWebGPURenderer;
        if (!zaehlMittel || zaehlMittel.R !== R) {
            var kam = new T.PerspectiveCamera();
            kam.layers.set(ZAEHL_EBENE);
            zaehlMittel = { R: R, ziel: new (gpu ? T.RenderTarget : T.WebGLRenderTarget)(1, 1), kamera: kam, stoff: zaehlStoff(T, gpu), uhr: gpuUhr(R, gpu) };
        }
        var karte = gpu ? R.info.memoryMap : glKarte(R);
        // das Werk ist die Gestalt ABSEITS der Szene (frisch gebaut oder gezählt, bevor sie die Bühne betritt): was unter einer
        // Scene hängt, ist Bühne und zeichnet hier nicht — eine Leiste, die die Bühne mitzählt, steht ohne Gegenzahl
        var alle = [],
            wurzeln = [];
        obj.traverse(function (o) {
            if (o.isMesh) alle.push(o);
        });
        var werk = alle.filter(function (o) {
            var w = o;
            while (w.parent) w = w.parent;
            if (w.isScene || (wurf && !o.castShadow)) return false;
            if (wurzeln.indexOf(w) < 0) wurzeln.push(w);
            return true;
        });
        var stoffe = [];
        if (wurf)
            werk.forEach(function (o) {
                (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
                    if (m && stoffe.indexOf(m) < 0) stoffe.push(m);
                });
            });
        var info = R.info,
            r = info.render,
            draws = gpu ? "drawCalls" : "calls",
            stempel = function () {
                return gpu ? info.calls : r.frame;
            },
            uhr = werk.length && typeof zaehlMittel.uhr === "object" ? zaehlMittel.uhr : null,
            marken = [],
            szenen = wurzeln.map(function () {
                var s = new T.Scene();
                s.overrideMaterial = zaehlMittel.stoff;
                return s;
            });
        // der Abschnitt (fn darin): das Werk auf der Zähl-Ebene, ungekappt, (Wurf) seine Stoffe sichtbar, ins 1×1-Ziel — danach
        // steht alles wie davor; rund(): je Wurzel EIN Render, mit Uhr (jeder Render des Abschnitts zieht seine eigenen Stempel)
        function abschnitt(fn) {
            var stoffSicht = stoffe.map(function (m) {
                var v = m.visible;
                m.visible = true;
                return v;
            });
            var alt = werk.map(function (o) {
                var a = [o.layers.mask, o.frustumCulled];
                o.layers.enable(ZAEHL_EBENE);
                o.frustumCulled = false;
                return a;
            });
            var auto = info.autoReset,
                vorZiel = R.getRenderTarget();
            info.autoReset = false;
            R.setRenderTarget(zaehlMittel.ziel);
            try {
                return fn();
            } finally {
                R.setRenderTarget(vorZiel);
                info.autoReset = auto;
                werk.forEach(function (o, i) {
                    o.layers.mask = alt[i][0];
                    o.frustumCulled = alt[i][1];
                });
                stoffe.forEach(function (m, i) {
                    m.visible = stoffSicht[i];
                });
            }
        }
        function rund() {
            var c = { tris: 0, befehle: 0, gueltig: true };
            if (uhr) uhr.an();
            try {
                wurzeln.forEach(function (w, i) {
                    var s0 = stempel(),
                        t0 = r.triangles,
                        d0 = r[draws];
                    szenen[i].add(w);
                    try {
                        R.render(szenen[i], zaehlMittel.kamera);
                    } finally {
                        szenen[i].remove(w);
                    }
                    c.tris += r.triangles - t0;
                    c.befehle += r[draws] - d0;
                    if (stempel() !== s0 + (gpu ? 1 : 0)) c.gueltig = false;
                });
            } finally {
                if (uhr) marken.push(uhr.ab());
            }
            return c;
        }
        var c = abschnitt(rund),
            gesehen = new Set();
        c.vram = 0;
        werk.forEach(function (o) {
            if (!zurStufeGezeigt(o, wurf)) return;
            puffer(o, function (x, b) {
                var k = gpu ? x : b.array;
                if (k && !gesehen.has(k)) c.vram += (gpu ? (karte.get(x) || {}).size : karte && karte.get(k)) || 0;
                gesehen.add(k);
            });
        });
        var los = function () {
            if (wegwerf)
                alle.forEach(function (o) {
                    if (o.geometry) o.geometry.dispose();
                });
        };
        c.tris = Math.round(c.tris);
        var gueltig = c.gueltig;
        delete c.gueltig;
        if (!gueltig || !uhr) {
            if (gueltig) c.zeitFehlt = werk.length ? zaehlMittel.uhr : "kein Werk abseits der Szene";
            return los(), gueltig ? c : null;
        }
        // die Bank (auf `?bank=n`): die EINE Bank-Runde über den Abschnitt, k < 0 die warme (3 Render), dann 3 Runden; r128 wartet
        // am Lesen eines Pixels des Zähl-Ziels
        var warte = gpu
                ? null
                : function () {
                      R.readRenderTargetPixels(zaehlMittel.ziel, 0, 0, 1, 1, new Uint8Array(4));
                  },
            runden = [];
        var runde = function (k) {
            return bankRunde(R, k < 0 ? 3 : BANK, rund, warte, abschnitt).then(function (b) {
                if (k >= 0) runden.push(b);
                return k < 2 ? runde(k + 1) : null;
            });
        };
        c.zeit = (BANK ? runde(-1) : Promise.resolve())
            .then(function () {
                return uhr.lesen(marken);
            })
            .then(function (ms) {
                var z = {};
                if (BANK) {
                    ms = ms.slice(ms.length - 3 * BANK);
                    z.bank = median(runden.map((x) => x.jeFrame));
                    z.bankCpu = median(runden.map((x) => x.cpuJeFrame));
                }
                if (ms.indexOf(null) >= 0) z.zeitFehlt = "Zeitstempel verloren (" + ms.filter((x) => x == null).length + " von " + ms.length + ")";
                else z.ms = median(ms);
                return z;
            })
            .finally(los);
        return c;
    }
    // DER DECKEL je Größe (studios.K3#2): das Profi-Band (spec/profiband/haushalt.json `band`, seine EINE Quelle) teilt seine
    // Kosten nach dem Anteil der Welt-Zeile — das VRAM nach den Dreiecken (tris/dreiecke × vramMB, MB = 2^20 Bytes wie der
    // VRAM-Abgriff), die GPU-Zeit nach dem größeren Anteil an Dreiecken und Befehlen (jeder Befehl kostet die GPU, auch ohne
    // Fläche: eine Stufe mit 2 Dreiecken trägt 1 von 208 Befehlen).
    var band = null;
    function bandDeckel(tris, befehle) {
        if (!band)
            band = fetch(new URL("../../spec/profiband/haushalt.json", HIER))
                .then(function (a) {
                    return a.json();
                })
                .then(function (h) {
                    if (!(h.band && h.band.dreiecke > 0)) throw new Error("haushalt.json ohne band");
                    return h.band;
                });
        return band.then(function (b) {
            return { vram: Math.round((tris / b.dreiecke) * b.vramMB * 1048576), ms: Math.max(tris / b.dreiecke, (befehle || 0) / b.befehle) * b.gpuMs };
        });
    }
    // DAS URTEIL einer Zeile (die Leiste färbt und benennt nach ihm, gate:studio-huelle H8 liest dasselbe): je Größe [Name,
    // gezählt, Gegenzahl, Deckel] (null: ohne) — die Gegenzahl ±5 %, der Deckel; mit `gpu` die GPU-ms gegen ihren Deckel und, wo die
    // Bank stand oder gefordert ist (`bank`), gegen die Bank: eine Gegenzahl nur GPU-gebunden (gpu-bank: über × 1,15); der Klang je
    // Ort gegen das Quantum. Rückgabe: die Täter beim Namen („L0 VRAM 900000 ↔ 300000“).
    var abw = function (a, b) {
        return !(Math.abs(a / b - 1) <= 0.05);
    };
    function zeileUrteil(k, gpu, bank) {
        var rot = [],
            gebunden = +k.bank > 1.15 * k.bankCpu ? k.bank : "Bank " + k.bank + " CPU-gebunden",
            reihe = k.audio
                ? [["Audio-ms", k.audio, null, k.audioDeckel]]
                : [["△", k.leiste, k.gezeichnet, k.deckel, +k.frei || 0], ["Befehle", k.befehle, k.befehleGezeichnet, null], ["VRAM", k.vram, k.vramGpu, k.vramDeckel]];
        if (gpu && !k.audio) reihe.push(["GPU-ms", k.ms, bank || k.bank != null ? gebunden : null, k.msDeckel]);
        // gegen den Deckel urteilt die Zahl ohne den Stein der Zeile (r[4], `frei`), die Gegenzahl sieht alles
        reihe.forEach(function (r) {
            var wo = (k.audio ? "" : "L") + k.stufe + " " + r[0] + " " + r[1];
            if (r[2] !== null && abw(r[1], r[2])) rot.push(wo + " ↔ " + r[2]);
            if (r[3] !== null && !(+r[1] - (r[4] || 0) <= +r[3])) rot.push(wo + (r[4] ? " (ohne Stein " + (+r[1] - r[4]) + ")" : "") + " über dem Deckel " + r[3]);
        });
        // die Bühne zeigt das Werk, das die Zeile zählt (studios.K4): das Maß ihrer Wurzel gegen den Bau des Kerns (`werkMass`)
        var zahl = function (t) {
            return String(t).split(",").map(Number);
        };
        if (k.werkWelt) werkUrteil({ buehne: zahl(k.werkBuehne), welt: zahl(k.werkWelt), werk: k.werk }).forEach(function (x) {
            rot.push("L" + k.stufe + " " + x);
        });
        return rot;
    }
    var MB = function (b) {
        return (b / 1048576).toLocaleString("de-DE", { maximumFractionDigits: 2 }) + " MB";
    };
    var MS = function (v) {
        return v.toLocaleString("de-DE", { maximumFractionDigits: 3 }) + " ms";
    };
    // DER KLANG (meshfrei): der EINE Umwelt-Graph des Kerns (umweltGraph — Lab, Welt und Linse bauen ihn gleich) je Ort des
    // Gesetzes (UMWELT.orte) offline gerechnet, 2 s bei 48 kHz: die Audio-Graph-ms je Quantum (128 Proben) = die Wanduhr des
    // Renderns / die Quanten, gegen den Echtzeit-Deckel des Quantums (128 / 48 000 s — mehr, und der Graph reißt). Jede hörbare
    // Stimme liegt vor dem Rendern bereit (ihre Texturen rechnet der Kern einmal je Seite, umweltPaket, außerhalb der Uhr) —
    // der Graph trägt, was das Gesetz am Ort klingen lässt (Stimmen-Deckel).
    var QUANT = 128,
        KLANG_SR = 48000,
        KLANG_S = 2;
    function klangKosten(box, K) {
        var U = K.UMWELT,
            pakete = {},
            deckel = (QUANT / KLANG_SR) * 1000;
        var zeilen = Object.keys(U.orte).map(function (ort) {
            var z = el("div", "h-kosten-zeile"),
                kopf = el("div", "h-kosten-kopf"),
                txt = el("span", "h-kosten-text", "…");
            kopf.appendChild(el("span", "h-kosten-stufe", ort));
            kopf.appendChild(txt);
            z.appendChild(kopf);
            box.appendChild(z);
            return { z: z, txt: txt, ort: ort };
        });
        var i = 0;
        (function naechster() {
            var zz = zeilen[i++];
            if (!zz) return;
            var weiter = function () {
                if (wurzel.requestIdleCallback) wurzel.requestIdleCallback(naechster, { timeout: 800 });
                else setTimeout(naechster, 30);
            };
            try {
                var ctx = new wurzel.OfflineAudioContext(2, KLANG_SR * KLANG_S, KLANG_SR),
                    aus = ctx.createGain(),
                    mix = K.umweltMischung(U.orte[zz.ort]),
                    graph = K.umweltGraph(ctx, aus);
                aus.connect(ctx.destination);
                for (var n in mix) if (mix[n] && mix[n].db >= U.hoerschwelleDb) graph.aufnehmen(pakete[n] || (pakete[n] = K.umweltPaket(n)));
                graph.anwenden(mix, 0);
                var stimmen = graph.zensus().filter((v) => v.an).length,
                    t0 = performance.now();
                ctx.startRendering()
                    .then(function () {
                        var ms = (performance.now() - t0) / ((KLANG_SR * KLANG_S) / QUANT);
                        Object.assign(zz.z.dataset, { stufe: zz.ort, audio: ms.toFixed(4), audioDeckel: deckel.toFixed(4), stimmen: stimmen, fertig: 1 });
                        zz.z.className = "h-kosten-zeile " + (ms > deckel ? "fail" : "pass");
                        zz.txt.textContent = "Audio-Graph " + MS(ms) + " / " + MS(deckel) + " je Quantum · " + stimmen + " Stimmen";
                    })
                    .catch(function (e) {
                        zz.z.dataset.audioFehlt = zz.txt.textContent = "Klang-Fehler: " + ((e && e.message) || e);
                        zz.z.dataset.fertig = 1;
                        zz.z.className = "h-kosten-zeile fail";
                    })
                    .then(weiter);
            } catch (e) {
                zz.z.dataset.audioFehlt = zz.txt.textContent = "Klang-Fehler: " + ((e && e.message) || e);
                zz.z.dataset.fertig = 1;
                zz.z.className = "h-kosten-zeile fail";
                weiter();
            }
        })();
    }
    function kosten(ziel, opt) {
        opt = opt || {};
        var budget = opt.budget || {};
        // jede Stufe der Zeile, die NUR-WURF-Stufe eingeschlossen (sie wird nie gezeigt, sie kostet im Schatten-Pass)
        var stufen = (opt.stufen || Object.keys(budget).filter(function (k) {
            return /^\d+$/.test(k);
        }).map(Number)).filter(function (s) {
            return !!budget[s];
        });
        var box = el("div", "h-kosten");
        box.appendChild(el("div", "h-gruppe", opt.titel || "KOSTEN JE STUFE"));
        var zeilen = {};
        var quelle = el("div", "h-kosten-quelle", opt.meshfrei || opt.quelle || "");
        if (opt.meshfrei) {
            box.appendChild(el("div", "h-kosten-kopf", "meshfrei · 0 Dreiecke"));
            if (opt.klang) klangKosten(box, opt.klang);
            box.appendChild(quelle);
            if (ziel) ziel.appendChild(box);
            return { el: box, neu: function () {}, messen: function () {}, stand: function () {
                return {};
            } };
        }
        stufen.forEach(function (s) {
            var z = el("div", "h-kosten-zeile");
            var kopf = el("div", "h-kosten-kopf");
            kopf.appendChild(el("span", "h-kosten-stufe", "L" + s + (budget[s].nurWurf ? "·Wurf" : "")));
            var txt = el("span", "h-kosten-text", "…");
            kopf.appendChild(txt);
            var bahn = el("div", "h-kosten-bahn");
            var balken = el("div", "h-kosten-balken");
            var bandMarke = el("div", "h-kosten-band");
            bahn.appendChild(balken);
            bahn.appendChild(bandMarke);
            z.appendChild(kopf);
            z.appendChild(bahn);
            box.appendChild(z);
            zeilen[s] = { z: z, txt: txt, balken: balken, band: bandMarke, gemessen: null, lauf: 0 };
        });
        box.appendChild(quelle);
        if (ziel) ziel.appendChild(box);
        var stand = {};
        var R = function () {
            return typeof opt.renderer === "function" ? opt.renderer() : opt.renderer;
        };
        // die Speicher-Karte des r128-Kontexts steht, bevor das erste Werk hochlädt
        if (R() && !R().isWebGPURenderer) glKarte(R());
        var breit = function () {
            return !!(R() && R().isWebGPURenderer);
        };
        var wurfStufe = function (s) {
            return !!(budget[s] && budget[s].nurWurf);
        };
        // die Zeile aus dem, was steht: c gezählt, c.gezeichnet die Gegenzahl aus dem Zähl-Abschnitt (ohne sie bleibt die
        // Befehls-Spalte die Budget-Zeile), zz.deckel die Band-Deckel — für ihre Leser (gate:studio-huelle H4, H7, H8) im dataset
        function schreibe(s) {
            var zz = zeilen[s],
                b = budget[s],
                c = zz.c,
                g = c.gezeichnet,
                d = zz.deckel || {};
            var deckel = b.tris || 1;
            // DER STEIN AUSSER DER ZEILE (E8.1): die Zeile nennt den Verband, der nicht gegen ihre Dreiecke zählt (`ohneVerband`,
            // dasselbe Feld wie fachwerk buildInstance und phyto budgetFrei) — gezählt wird alles, geurteilt ohne ihn. Die Labor-Gestalt
            // zählt ihn an ihren Stoffen (`zaehle`), das Welt-Werk der Werkstatt bringt die Zahl des Ausgangs (`c.frei`)
            var frei = !(b.ohneVerband > 0) ? 0 : c.frei != null ? c.frei : (c.verband || {})[b.ohneVerband] || 0;
            var anteil = Math.min(1, (c.tris - frei) / deckel);
            g = g || {};
            var daten = { stufe: s, leiste: c.tris, frei: frei || null, deckel: b.tris || 0, befehle: c.befehle, vram: c.vram, gezeichnet: g.tris, befehleGezeichnet: g.befehle };
            if (zz.werk) Object.assign(daten, { werk: zz.werk.werk, werkBuehne: String(zz.werk.buehne), werkWelt: String(zz.werk.welt) });
            Object.assign(daten, { vramGpu: g.vram, vramDeckel: d.vram, msDeckel: d.ms, deckelFehlt: d.fehlt, ms: g.ms, zeitFehlt: g.zeitFehlt, bank: g.bank, bankCpu: g.bankCpu });
            // fertig: die Gegenzahl, die Zeit (oder ihr Grund) und die Deckel (oder ihr Grund) stehen — der Gang liest erst dann
            daten.fertig = g.tris != null && (g.ms != null || g.zeitFehlt) && (d.vram != null || d.fehlt) ? 1 : null;
            Object.keys(daten).forEach(function (k) {
                var v = daten[k];
                if (v != null) zz.z.dataset[k] = typeof v === "number" ? +v.toFixed(4) : v;
                else delete zz.z.dataset[k];
            });
            g = c.gezeichnet;
            zz.balken.style.width = (anteil * 100).toFixed(1) + "%";
            if (b.band) {
                zz.band.style.left = ((b.band / deckel) * 100).toFixed(1) + "%";
                zz.band.style.display = "";
            } else zz.band.style.display = "none";
            // die fertige Zeile urteilt ganz — am dataset, dasselbe Urteil an denselben Zahlen wie der Gang —, die werdende (und die
            // Werkstatt ohne Gegenzahl) am Deckel
            var urteil = daten.fertig ? zeileUrteil(Object.assign({}, zz.z.dataset), daten.ms != null) : c.tris - frei > deckel ? ["L" + s + " △ " + (c.tris - frei) + " über dem Deckel " + deckel] : [];
            var klasse = urteil.length ? "fail" : b.band && c.tris > b.band ? "warn" : "pass";
            zz.z.className = "h-kosten-zeile " + klasse;
            var t = c.tris.toLocaleString("de-DE") + " / " + deckel.toLocaleString("de-DE") + " △";
            if (frei) t += " (Stein frei " + frei.toLocaleString("de-DE") + ", gegen die Zeile " + (c.tris - frei).toLocaleString("de-DE") + ")";
            if (b.band) t += " · Band ×" + (c.tris / b.band).toFixed(2);
            var gezaehlt = c.befehle != null ? "gezählt " + c.befehle + ", " : "";
            if (g) t += " · gezeichnet " + g.tris.toLocaleString("de-DE") + " △ in " + g.befehle + " Befehlen (" + gezaehlt + "Zeile " + (b.draws || "–") + ")";
            else t += " · " + gezaehlt + (b.draws || "–") + " Befehle der Zeile";
            if (c.vram != null) t += " · VRAM " + MB(c.vram) + (g ? " (GPU " + MB(g.vram) + ")" : "") + (d.vram != null ? " / " + MB(d.vram) : "");
            if (g && (g.ms != null || g.zeitFehlt))
                t += " · GPU " + (g.ms != null ? MS(g.ms) + (d.ms != null ? " / " + MS(d.ms) : "") : "–: " + g.zeitFehlt) + (g.bank != null ? " (Bank " + MS(g.bank) + ", CPU " + MS(g.bankCpu) + ")" : "");
            if (d.fehlt) t += " · Deckel: " + d.fehlt;
            t += " · " + c.stoffe + " Stoffe";
            if (urteil.length) t += " · ROT " + urteil.join(" · ");
            else if (zz.werk) t += " · Werk = Welt";
            if (typeof b.schatten === "number") t += " · Wurf L" + b.schatten;
            zz.txt.textContent = t;
            zz.z.title =
                "Stufe " + s + ": " + c.meshes + " Meshes (" + c.werfer + " werfen im Labor) · Budget-Zeile tris " + deckel + (b.band ? " · band " + b.band : "") + " · draws " + b.draws + " · Schatten-Stufe " + b.schatten;
        }
        function zeigen(s, c, g) {
            var zz = zeilen[s];
            var b = budget[s];
            if (!zz || !b) return;
            var zeit = g && g.zeit,
                lauf = ++zz.lauf;
            if (g) delete g.zeit;
            if (g) c.gezeichnet = g;
            // DIE BÜHNE ZEIGT DAS WERK DER WELT (studios.K4): die erste Stufe misst je Bau die Wurzel der Bühne gegen den Bau des Kerns
            zz.werk = s === stufen[0] && werkWurzel ? werkMass() || { werk: "ohne Kern" } : null;
            stand[s] = zz.c = c;
            schreibe(s);
            var spaeter = function (fn) {
                return function (x) {
                    if (lauf !== zz.lauf) return;
                    fn(x);
                    schreibe(s);
                };
            };
            if (zeit)
                zeit.then(
                    spaeter(function (z) {
                        Object.assign(g, z);
                    }),
                    spaeter(function (e) {
                        g.zeitFehlt = "Zeitstempel-Fehler: " + ((e && e.message) || e);
                    })
                );
            if (!zz.deckel && b.tris)
                bandDeckel(b.tris, b.draws).then(
                    spaeter(function (d) {
                        zz.deckel = d;
                    }),
                    spaeter(function (e) {
                        zz.deckel = { fehlt: "Profi-Band nicht geladen (" + ((e && e.message) || e) + ")" };
                    })
                );
        }
        var uhr = null;
        var lauf = 0;
        var K = {
            el: box,
            stand: function () {
                return stand;
            },
            // die Labor-Gestalt der Stufe s direkt zählen (was der Schirm zeigt; wegwerf: eine Mess-Gestalt, die niemand zeigt)
            messen: function (obj, s, wegwerf) {
                if (s == null) s = stufen[0];
                zeigen(s, zaehle(obj, wurfStufe(s), breit()), zeichne(R(), obj, !!wegwerf, wurfStufe(s)));
            },
            // gezählte Kosten der Stufe s setzen ({ tris, stoffe, meshes, werfer, befehle, vram }) — die Welt-Werkstatt zählt das Werk der Foundry
            setzen: function (s, c) {
                zeigen(s, c);
            },
            // die Welt-Gestalt neu messen (entprellt, eine Stufe je Leerlauf — der Regler-Zug bleibt frei)
            // DIE MESSUNG WARTET AUF DAS BILD (studio 6, 6.12.): baut die Bühne gerade ein Werk (`werkImBau`, `S.bau`), misst die Leiste
            // erst, wenn es im Bild steht — bis hier fiel ihr Bau der Stufe 0 (fachwerk ≈ 600 ms im Haupt-Faden, danach `zeichne`) in die
            // Zeit zwischen dem gelieferten Werk und seinem ersten Bild: die Annahme eines Tauschs wartete 1,4 s auf das Bild
            neu: function () {
                if (!opt.bauen) return;
                clearTimeout(uhr);
                var meinLauf = ++lauf;
                // nach dem Ruf (der Bau, den derselbe Schritt der Seite anstößt, steht dann schon), dann nach dem Bild, dann die Ruhe
                uhr = setTimeout(function () {
                    Promise.resolve(werkImBau)
                        .then(null, function () {})
                        .then(function () {
                            if (meinLauf === lauf) uhr = setTimeout(messen, opt.ruheMs == null ? 500 : opt.ruheMs);
                        });
                }, 0);
                var messen = function () {
                    if (zugHalt) return void zugHalt.then(messen);
                    var i = 0;
                    // ein Renderer, der noch nicht bereit ist (r184 vor init), schiebt den Lauf — die Leiste misst nie ohne Gegenzahl
                    if (R() && R().initialized === false) return K.neu();
                    var naechste = function () {
                        if (meinLauf !== lauf || i >= stufen.length) return;
                        if (zugHalt) return void zugHalt.then(naechste);
                        var s = stufen[i++];
                        try {
                            var obj = opt.bauen(s);
                            zeigen(s, zaehle(obj, wurfStufe(s), breit()), zeichne(R(), obj, true, wurfStufe(s)));
                        } catch (e) {
                            zeilen[s].txt.textContent = "Bau-Fehler: " + ((e && e.message) || e);
                            zeilen[s].z.className = "h-kosten-zeile fail";
                        }
                        if (wurzel.requestIdleCallback) wurzel.requestIdleCallback(naechste, { timeout: 800 });
                        else setTimeout(naechste, 30);
                    };
                    naechste();
                };
            },
        };
        return K;
    }

    // ── DAS PANORAMA DES STUDIOS (D8, Karte „Das Tor als Fenster") — die EINE Quelle des Ziel-Bilds der Tor-Membran ──
    // Das Studio rendert seine EIGENE Welt (seine Szene, sein Renderer, Labor = Welt) einmal von einem Ort aus: sechs
    // 90°-Würfe (je Seite ein ebenes Ziel 256²), gefaltet ins Equirekt 512 × 256 (die Richtung je Texel wie three
    // `equirectUV`: u = atan2(z, x)/2π + ½, v = asin(y)/π + ½, Zeile 0 unten). DER BLICK DES STUDIOS: `opt.kamera` stellt den
    // Ort (ihre Lage), die Tiefe (nah/fern) und dreht das Bild, bis die Mitte der Öffnung (−z des Lesers, u = ¼) zeigt, was die
    // Kamera vor sich hat.
    // DIE WERTE sind die Bild-Werte des Studios, ins Lineare gelesen: die Würfe schreiben wie der Schirm (sRGB-Kodierung des Ziels
    // — Hintergrund und Nebel stehen in r128 in Bild-Werten, die Stoffe kodiert der Shader), die Faltung dekodiert; ohne
    // Tonabbildung (der Leser belichtet und tont selbst). opt: verbergen (Objekte, die nicht ins Bild gehören — die eigene
    // Membran), nah/fern, lesen (true: nur die Texel als Halbfloat-Puffer, der Welt-Export). Rückgabe { w, h, daten, textur } —
    // die textur (dieselben Halbfloat-Texel) liest das Labor selbst; unter r184 WebGPU als Versprechen.
    var PANO_W = 512,
        PANO_H = 256;
    function halb(x) {
        // float32 → float16 (IEEE 754 binary16, gerundet zur nächsten, Überlauf → ∞, unter dem Normalbereich subnormal)
        var f = halb.f || (halb.f = new Float32Array(1)),
            u = halb.u || (halb.u = new Uint32Array(f.buffer));
        f[0] = x;
        var b = u[0],
            s = (b >>> 16) & 0x8000,
            e = ((b >>> 23) & 0xff) - 112,
            m = b & 0x7fffff;
        if (e >= 31) return s | (((b >>> 23) & 0xff) === 0xff && m ? 0x7e00 : 0x7c00);
        if (e <= 0) {
            if (e < -10) return s;
            m = (m | 0x800000) >> (1 - e);
            return s | ((m + 0x1000) >> 13);
        }
        return s | ((e << 10) + ((m + 0x1000) >> 13));
    }
    function panorama(T, renderer, scene, ort, opt) {
        opt = opt || {};
        var kam = opt.kamera || null,
            drehung = 0;
        if (kam) {
            // die Tiefe des Blicks ist die der Kamera: was jenseits ihres fern liegt (die Kuppel, der Horizont-Ring), zeigt das
            // Studio nie — die Würfe auch nicht
            if (opt.nah == null) opt.nah = kam.near;
            if (opt.fern == null) opt.fern = kam.far;
            kam.updateMatrixWorld();
            ort = [kam.position.x, kam.position.y, kam.position.z];
            var vor = new T.Vector3();
            kam.getWorldDirection(vor);
            if (vor.x * vor.x + vor.z * vor.z > 1e-8) drehung = Math.atan2(vor.z, vor.x) + Math.PI / 2;
        }
        var kodiert = T.sRGBEncoding !== undefined;
        // SECHS EBENE WÜRFE statt eines Würfel-Ziels: auf der Radeon 890M (ANGLE/D3D11) löschte r128 den Hintergrund nur in EINER
        // Seite eines WebGLCubeRenderTarget — die übrigen fünf blieben schwarz, wo keine Geometrie stand (der Himmel des Fachwerks
        // schwarz, Mittel 0,309 statt 0,542 unter swiftshader). Je Seite ein eigenes 2D-Ziel mit eigener Kamera (90°, Seitenverhältnis
        // 1); die Faltung projiziert jede Richtung in die Seite mit dem größten Anteil.
        var SEITEN = [
            [1, 0, 0, 0, 1, 0],
            [-1, 0, 0, 0, 1, 0],
            [0, 1, 0, 0, 0, -1],
            [0, -1, 0, 0, 0, 1],
            [0, 0, 1, 0, 1, 0],
            [0, 0, -1, 0, 1, 0],
        ];
        var ziele = [],
            roh = [],
            vor6 = [],
            rechts6 = [],
            hoch6 = [];
        var verborgen = opt.verbergen || [];
        var sicht = verborgen.map(function (o) {
            return o.visible;
        });
        verborgen.forEach(function (o) {
            o.visible = false;
        });
        var tm = renderer.toneMapping,
            alt = renderer.getRenderTarget();
        renderer.toneMapping = T.NoToneMapping;
        try {
            for (var i = 0; i < 6; i++) {
                var S = SEITEN[i];
                var ziel = new (renderer.isWebGPURenderer ? T.RenderTarget : T.WebGLRenderTarget)(256, 256, {
                    type: T.HalfFloatType,
                    generateMipmaps: false,
                    minFilter: T.LinearFilter,
                    magFilter: T.LinearFilter,
                    encoding: kodiert ? T.sRGBEncoding : undefined,
                });
                var cam = new T.PerspectiveCamera(90, 1, opt.nah || 0.1, opt.fern || 4000);
                cam.position.set(ort[0], ort[1], ort[2]);
                cam.up.set(S[3], S[4], S[5]);
                cam.lookAt(ort[0] + S[0], ort[1] + S[1], ort[2] + S[2]);
                cam.updateMatrixWorld(true);
                var e = cam.matrixWorld.elements;
                rechts6.push(new T.Vector3(e[0], e[1], e[2]));
                hoch6.push(new T.Vector3(e[4], e[5], e[6]));
                vor6.push(new T.Vector3(S[0], S[1], S[2]));
                renderer.setRenderTarget(ziel);
                renderer.render(scene, cam);
                ziele.push(ziel);
                if (!renderer.isWebGPURenderer) {
                    var gl = renderer.getContext(),
                        px = new Float32Array(256 * 256 * 4);
                    gl.readPixels(0, 0, 256, 256, gl.RGBA, gl.FLOAT, px); // das gebundene Ziel, Zeile 0 unten
                    roh.push(px);
                }
            }
        } finally {
            verborgen.forEach(function (o, i) {
                o.visible = sicht[i];
            });
        }
        renderer.setRenderTarget(alt);
        renderer.toneMapping = tm;
        // DIE EINE FALTUNG (beide Engines, die Ratsche H6 läuft auf ihr aus): die sechs Würfe kommen gelesen zurück — r184
        // WebGPU als Versprechen (Halbfloat; Zeile 0 OBEN auf dem WebGPU-Backend, UNTEN auf seinem WebGL2-Ersatz), r128 sofort
        // (RGBA/FLOAT, die Lese-Art, die WebGL2 jedem Float-Ziel erlaubt) — und falten sich auf der CPU: je Richtung die Seite mit
        // dem größten Anteil, bilinear an geklemmter Kante, die kodierten Bild-Werte erst danach ins Lineare.
        var N = 256,
            falten = function (seiten) {
                ziele.forEach(function (z) {
                    z.dispose();
                });
                var f = new Float32Array(PANO_W * PANO_H * 4),
                    c = [0, 0, 0],
                    zahl = function (v) {
                        return [v.x, v.y, v.z];
                    },
                    F = vor6.map(zahl),
                    R = rechts6.map(zahl),
                    H = hoch6.map(zahl),
                    cosA = [],
                    sinA = [];
                for (var i = 0; i < PANO_W; i++) {
                    var az = ((i + 0.5) / PANO_W - 0.5) * 2 * Math.PI + drehung;
                    cosA.push(Math.cos(az));
                    sinA.push(Math.sin(az));
                }
                for (var j = 0; j < PANO_H; j++) {
                    var el = ((j + 0.5) / PANO_H - 0.5) * Math.PI,
                        ce = Math.cos(el),
                        dy = Math.sin(el),
                        ay = Math.abs(dy);
                    for (i = 0; i < PANO_W; i++) {
                        var dx = ce * cosA[i],
                            dz = ce * sinA[i],
                            ax = Math.abs(dx),
                            azz = Math.abs(dz);
                        var s = ax >= ay && ax >= azz ? (dx > 0 ? 0 : 1) : ay >= azz ? (dy > 0 ? 2 : 3) : dz > 0 ? 4 : 5;
                        var fv = F[s],
                            rs = R[s],
                            hs = H[s],
                            z = dx * fv[0] + dy * fv[1] + dz * fv[2],
                            u = (((dx * rs[0] + dy * rs[1] + dz * rs[2]) / z) * 0.5 + 0.5) * N - 0.5,
                            v = (((dx * hs[0] + dy * hs[1] + dz * hs[2]) / z) * 0.5 + 0.5) * N - 0.5;
                        var x0 = Math.floor(u),
                            y0 = Math.floor(v),
                            fx = u - x0,
                            fy = v - y0,
                            xa = Math.max(0, Math.min(N - 1, x0)) * 4,
                            xb = Math.max(0, Math.min(N - 1, x0 + 1)) * 4,
                            ya = Math.max(0, Math.min(N - 1, y0)) * N * 4,
                            yb = Math.max(0, Math.min(N - 1, y0 + 1)) * N * 4,
                            q = seiten[s],
                            o = (j * PANO_W + i) * 4;
                        for (var k = 0; k < 3; k++) {
                            c[k] =
                                (q[ya + xa + k] * (1 - fx) + q[ya + xb + k] * fx) * (1 - fy) +
                                (q[yb + xa + k] * (1 - fx) + q[yb + xb + k] * fx) * fy;
                            f[o + k] = !kodiert ? c[k] : c[k] < 0.04045 ? c[k] / 12.92 : Math.pow((c[k] + 0.055) / 1.055, 2.4);
                        }
                        f[o + 3] = 1;
                    }
                }
                var daten = halbPuffer(f),
                    textur = null;
                if (!opt.lesen) {
                    // das Labor liest dieselben Texel, die der Export trägt (Halbfloat, Zeile 0 unten, linear gefiltert)
                    textur = new T.DataTexture(daten, PANO_W, PANO_H, T.RGBAFormat, T.HalfFloatType);
                    textur.minFilter = textur.magFilter = T.LinearFilter;
                    textur.needsUpdate = true;
                }
                return { w: PANO_W, h: PANO_H, daten: daten, textur: textur };
            };
        if (!renderer.isWebGPURenderer) return falten(roh);
        return Promise.all(
            ziele.map(function (z) {
                return renderer.readRenderTargetPixelsAsync(z, 0, 0, N, N);
            })
        ).then(function (halbe) {
            var oben = !!(renderer.backend && renderer.backend.isWebGPUBackend),
                Z = N * 4;
            return falten(
                halbe.map(function (r) {
                    var q = new Float32Array(N * Z);
                    for (var p = 0; p < N * Z; p++) q[(oben ? N - 1 - ((p / Z) | 0) : (p / Z) | 0) * Z + (p % Z)] = T.DataUtils.fromHalfFloat(r[p]);
                    return q;
                })
            );
        });
    }
    function halbPuffer(f) {
        var d = new Uint16Array(f.length);
        for (var i = 0; i < f.length; i++) d[i] = halb(f[i]);
        return d;
    }
    // DIE FLACHE WELT (D8): eine Welt ohne Szene (die Skelett-Leere, das Strom-Feld, der Klang) malt ihr Equirekt selbst in
    // IHRER Technik — `maler(ctx, w, h)` auf eine 2D-Fläche 512 × 256 (Zeile 0 OBEN wie jede Leinwand; die Mitte der Öffnung
    // ist u = ¼), Bild-Werte sRGB; die Hülle liest sie ins Lineare und legt Zeile 0 nach unten wie das Equirekt des Würfels.
    function panoramaBild(maler) {
        var cv = doc.createElement("canvas");
        cv.width = PANO_W;
        cv.height = PANO_H;
        var ctx = cv.getContext("2d");
        maler(ctx, PANO_W, PANO_H);
        var px = ctx.getImageData(0, 0, PANO_W, PANO_H).data;
        var f = new Float32Array(PANO_W * PANO_H * 4);
        var lin = function (c) {
            c /= 255;
            return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        };
        for (var y = 0; y < PANO_H; y++)
            for (var x = 0; x < PANO_W; x++) {
                var q = ((PANO_H - 1 - y) * PANO_W + x) * 4,
                    z = (y * PANO_W + x) * 4;
                f[z] = lin(px[q]);
                f[z + 1] = lin(px[q + 1]);
                f[z + 2] = lin(px[q + 2]);
                f[z + 3] = 1;
            }
        return { w: PANO_W, h: PANO_H, daten: halbPuffer(f) };
    }

    var reisender = null; // der Avatar, den die Heimat beim Betreten schickte (`bruecke`, enter)
    // ── DIE HEIMAT DER BÜHNE (E2 „die Bühne nimmt die Welt“): was jede Bühne der Seite beim Betreten von der Welt nimmt — ihren
    // Himmel am Spieler (Ort des Auges, Zug, Deckung, die Bahn ihrer Sonne) mit ihrer Uhr (`himmel.uhr` = `state.timeOfDay`) und
    // ihre Saat (`welt.saat`, dazu Schwere, Ort und Jahr). Beide Türen der Welt reichen dasselbe (stamm `_studioHeimat`: das Tor und
    // der Reiter der Werkstatt). Bis hier nahmen nur garage und schmiede den Himmel (je eine Zeile im eigenen `enter`), fachwerk und
    // portale standen unter dem Himmel über dem Ursprung, und JEDE Bühne stand zur Uhr der Adresse (Vorgabe früh) und auf der Saat
    // des Eingangs — das Bild des Studios galt für keine Stunde der Welt. Eine Seite ohne Welt (die Station, die Übersicht) behält
    // ihre Uhr und ihren Himmel; `heimat(msg)` ist dieselbe Tür für einen Rufer ohne Tor (die Probe am Werktisch).
    //   heimat(m) → die Zusagen der Bühnen   m: { himmel { …, uhr }, welt { saat, schwere, ort, jahr } } (das enter der Welt)
    var heimatStand = null; // { himmel, uhr, welt } der letzten Heimat
    var buehnen = new Set(); // jede Bühne dieser Seite (`buehne`): sie alle stehen unter der Heimat
    function heimat(m, laufend) {
        if (!m || typeof m !== "object") return Promise.resolve([]);
        var h = m.himmel && typeof m.himmel === "object" ? m.himmel : null;
        var u = h && typeof h.uhr === "number" && isFinite(h.uhr) ? ((h.uhr % 1) + 1) % 1 : null;
        var w = m.welt && typeof m.welt === "object" ? m.welt : null;
        // die Leuchten der Welt am Ort des Spielers (studio9, stamm `_studioHeimat`): rgb auf der waagrechten Karte, null ohne Lesung
        var le = Array.isArray(m.leuchten) ? m.leuchten : null;
        // die Luft und die Nässe der Welt (studio8, stamm `_luftStand`): der Wirt einer Bühne legt sie über ihr Werk (`luftLegen`)
        var l = m.luft && typeof m.luft === "object" ? m.luft : null;
        heimatStand = { himmel: h, uhr: u, welt: w, leuchten: le, luft: l };
        return Promise.all(
            Array.from(buehnen).map(function (B) {
                return B.heimat(heimatStand, !!laufend);
            })
        );
    }
    // DAS MASS DES WERKS (studios.K4, Labor = Welt): `opt.werk` und `opt.wurzel` der Brücke — die Box der Wurzel der Bühne (die
    // sichtbaren Meshes, eine Instanz je Instanz-Matrix) gegen die Box des Werks, das der Kern der Welt für ihre Übergabe baut
    // (`buildInstance(preset, seed, 0, ov)` des Kerns, der die Art trägt — dasselbe baut die Brücke der Welt); null ohne Werk,
    // Wurzel oder Kern. Leser: gate:studio-huelle H9 (die Wurzel trägt das Werk der Welt).
    var werkDerBuehne = null,
        werkWurzel = null;
    function werkMass() {
        var T = wurzel.THREE,
            w = werkDerBuehne && werkDerBuehne(),
            g = werkWurzel && werkWurzel();
        var K = [wurzel]
            .concat(Object.keys(wurzel).filter(function (n) {
                return /^__\w+Core$/.test(n);
            }).map(function (n) {
                return wurzel[n];
            }))
            .filter(function (k) {
                return w && k && k.PARAMS_BY_KIND && k.PARAMS_BY_KIND[w.kind] && typeof k.buildInstance === "function";
            })[0];
        if (!T || !g || !K) return null;
        // DIE FLÜGEL IM MASS DES BAUS: gemessen wird der Bau in EINER Pose — der Ruhe der Welt (`B.fluegel`: das Tor in seiner
        // Fern-Pose `_tuerFernAnteil`, die Haustür zu), in jeder Stufe und auf beiden Seiten. Die L1/L2 eines Tors tragen die Flügel
        // fest in der Fern-Pose (porta-core `baueStufe`), die Welt stellt die ferne L0 in dieselbe; der Kern baut die L0 zu. Bis
        // 5.12. schloss das Maß die L0 der Bühne: die Kathedrale stand am Stufen-Vergleich L1 0,73 m tiefer als L0 (falsches Rot,
        // in der Ruhe-Pose sind beide auf 0,1 mm gleich). Gedreht wird hier im Maß, nie im Kern (`_tickTorFluegel` dreht die Welt).
        var A = stammKlasse(),
            zu = new Map(),
            fA = new T.Matrix4(),
            fB = new T.Matrix4();
        var ruheWinkel = function (tuer) {
            return (Number.isFinite(tuer.offen) && tuer.offen !== 0 ? 0 : A._tuerFernAnteil()) * A._tuerOffenRad();
        };
        ((g.userData.werk && g.userData.werk.fluegel) || []).forEach(function (f) {
            if (!A || f.mesh.parent !== g) return;
            A._fluegelSchwenk(f.tuer, ruheWinkel(f.tuer), fA, fB);
            var m = new T.Matrix4().multiplyMatrices(f.welt, fA);
            zu.set(f.mesh, f.tuer.basis ? m.multiply(f.tuer.basis) : m);
        });
        // gemessen im Rahmen der Wurzel (w28-studio-seiten), das Werk der Welt in der Stufe, die die Bühne zeigt (die Stufe am Auge,
        // `S.stufeAmAuge`): der Teller der Bühne dreht das Werk ins Streiflicht, seine Maße nicht
        var fluegelVon = function (x) {
            for (var a = x.parent; a; a = a.parent)
                if (a.userData && typeof a.userData.side === "number") {
                    var t = { seite: a.userData.side, hx: a.position.x, zf: a.position.z };
                    if (typeof a.userData.offen === "number" && a.userData.offen !== 0) t.offen = a.userData.offen;
                    return t;
                }
            return null;
        };
        var mass = function (o, sicht) {
            var b = new T.Box3(),
                m = new T.Box3(),
                im = new T.Matrix4(),
                rahmen = new T.Matrix4(),
                rel = new T.Matrix4();
            o.updateMatrixWorld(true);
            rahmen.copy(o.matrixWorld).invert();
            o[sicht ? "traverseVisible" : "traverse"](function (x) {
                for (var i = 0; x.isMesh && i < (x.isInstancedMesh ? x.count : 1); i++) {
                    if (!x.geometry.boundingBox) x.geometry.computeBoundingBox();
                    m.copy(x.geometry.boundingBox);
                    if (x.isInstancedMesh) x.getMatrixAt(i, im), m.applyMatrix4(im);
                    rel.multiplyMatrices(rahmen, x.matrixWorld);
                    // der Flügel des Kerns (die Gruppe trägt ihr Scharnier, foundry-bruecke `out.tuer`) in der Ruhe der Welt
                    var tuer = o !== g && A ? fluegelVon(x) : null;
                    if (tuer) A._fluegelSchwenk(tuer, ruheWinkel(tuer), fA, fB), rel.premultiply(fA);
                    b.union(m.applyMatrix4(o === g && zu.has(x) ? zu.get(x) : rel));
                }
            });
            return b.isEmpty() ? null : b.getSize(new T.Vector3()).toArray().map(function (v) {
                return +v.toFixed(2);
            });
        };
        // das Werk einer Stelle der Welt (`w.welt`) misst sich in IHRER Gestalt, nicht am Samen des Eintrags
        var gestalt = w.welt && Number.isInteger(w.welt.gestalt) ? w.welt.gestalt : w.seed;
        // DIE SKALA DER WELT (huelle8 8.12.): der Kern baut ein Rezept der Pflanzen in seiner Vorlage, die Welt stellt es in ihre Skala je
        // Rezept (`_foundryWorldScaleMatrix`, die Bühne trägt sie als `_huelleSkala`) — ohne sie stand die Eiche des Labors 3,41-mal
        // „zu groß“ gegen ihren eigenen Kern (Bühne 10,03 × 21,39 × 10,82 m, Kern 2,94 × 6,27 × 3,17)
        var kern = mass(K.buildInstance(w.preset, gestalt, (g.userData.werk && g.userData.werk.lod) | 0, w.ov), false);
        var skala = g._huelleSkala || 1;
        return { werk: w.kind + " " + w.preset, buehne: mass(g, true), welt: kern && kern.map(function (v) {
            return +(v * skala).toFixed(2);
        }) };
    }
    // das Urteil (die Leiste und gate:studio-huelle H9 lesen dasselbe): eine Achse über 2 % des Halbmessers des Werks der Welt
    function werkUrteil(m) {
        var d =
            m && m.buehne && m.welt
                ? (2 * Math.max.apply(null, m.welt.map(function (v, i) {
                      return Math.abs(m.buehne[i] - v);
                  }))) / Math.hypot.apply(null, m.welt)
                : Infinity;
        return d <= 0.02 ? [] : ["die Wurzel der Bühne " + (m && m.buehne) + " m, das Werk der Welt " + (m && m.welt) + " m (" + (m && m.werk) + ")"];
    }

    // ── DIE PORTAL-BRÜCKE + DER DSL-ADAPTER (skeleton-Norm, EINE Kopie) ──
    // opt: welt · label · dsl (Wörter) | manifest (true = ./manifest.json lesen und melden) · wort(w, args) → die Tat ·
    //      enter(avatar, msg) · esc(ev) → false behält Esc in der Welt · sonst(msg) jede andere Nachricht der Heimat (das
    //      terrain-Labor reicht so die Asset-Kanäle an die Foundry-Brücke, foundryKanal) · panorama() → { THREE, renderer,
    //      scene, kamera | ort, verbergen } oder { bild(ctx, w, h) } (die flache Welt), auch als Versprechen — DER EXPORT DES
    //      ZIEL-BILDS (D8): fragt die Heimat `{ type: "panorama-bitte" }`, rendert die Hülle das Panorama der Welt (`panorama`
    //      bzw. `panoramaBild`, gelesen) und schickt `{ type: "panorama", world, w, h, daten }` (Halbfloat-Texel, übertragen);
    //      eine Welt ohne panorama() antwortet laut mit `fehler` · werk() → { kind, preset, seed, ov } das Werk der Bühne (Art und
    //      Rezept des Kerns, der Same des Baus, die Werte seiner Regler-Zeilen aus PARAMS_BY_KIND, beim Körper dazu die Wahlen)
    //      oder null (die Bühne trägt kein Werk des Vertrags) · wurzel() das Objekt der Bühne, das dieses Werk zeigt (`werkMass`) · werkOrt das Element, das den Knopf trägt (sonst schwebt er)
    //      · tausch({ dateien, ns }) DIE ANNAHME DES TAUSCHS (`tausch` unten): die Seite bindet die neuen Namensräume neu und baut
    //      ihr Werk — Bühne, Kamera und Regler bleiben (auch als Versprechen); ohne sie lädt jeder Zug die Seite ganz
    // EINE BRÜCKE JE SEITE (studio14 7.12., wie `studioJe`): der heiße Tausch der Seite ruft `bruecke(opt)` neu — die stehende Brücke
    // liest ab dann die neue Erklärung (Annahme, Werk, Wort, Panorama); bis hier hing je Tausch ein Hörer mehr am Fenster, jede Heimat
    // und jede Bitte um das Panorama kam zweimal an
    var brueckeLebt = null;
    // DER ENTWURF JEDER SEITE (A133; bis hier von Hand nur in garage.js, tetrapoda zeigte neben dem Frischling den Wolf, ≈ 20 Streifen):
    // trägt ein Kern der Seite `ENTWURF` (`entwurf einbau <g>`: Namensraum + Bühnen-Modul mit `bauer` und `WAHL` im Ordner der Seite),
    // stellt das Wort `entwurf_<g>` JEDER Brücke das Werk des bauer auf die EINE Bühne, die das Werk der Seite trägt (ihr Grund, ihre
    // Sonne, ihre Luft; die WAHL der Seite an `B.wahl`) — das Werk der Seite ruht, bis ein anderes Wort fällt, und `werk()` nennt den
    // Entwurf. Ein fremdes Werk im Streifen ist kein Bild: das Auge erkennt das Motiv in 150 ms (Thorpe, Fize, Marlot 1996).
    // DIE ENTWÜRFE SIND EINE FUNKTION DER KERNE, NICHT DES AUGENBLICKS (platz2 A138, 14.12.): die Seite, deren Kerne mit der Engine
    // NACH ihrer Brücke ankommen (gelaende: boden.js erklärt sich, bevor __gelaendeCore steht), las hier einmal keinen ENTWURF — dsl [],
    // kein werk(), felswand und moos hielten an STUDIO mit „die Seite zeigt —“; je Lesung gerechnet (≈ 20 Kerne, ein Regex je Name)
    // trägt die Brücke jedes Wort, sobald sein Kern steht, auch nach dem heißen Tausch eines Kerns
    function entwurfDerSeite(opt) {
        if (opt.entwurfDerSeite) return opt;
        var ordner = ((wurzel.location && wurzel.location.pathname) || "").replace(/[^/]*$/, "");
        function jeJetzt() {
            var je = {};
            Object.keys(wurzel).forEach(function (n) {
                var k = /^__\w+Core$/.test(n) ? wurzel[n] : null;
                for (var g in (k && k.ENTWURF) || {}) {
                    var e = k.ENTWURF[g],
                        dir = e && typeof e.buehne === "string" ? "/" + e.buehne.replace(/[^/]*$/, "") : null;
                    if (dir && ordner.slice(-dir.length) === dir && !je[g]) je[g] = { kern: k, e: e };
                }
            });
            return je;
        }
        opt.entwurfDerSeite = true;
        var wortSeite = opt.wort,
            werkSeite = opt.werk,
            dslSeite = Array.isArray(opt.dsl) ? opt.dsl : [],
            aktiv = null;
        Object.defineProperty(opt, "dsl", {
            configurable: true,
            enumerable: true,
            get: function () {
                return dslSeite.concat(
                    Object.keys(jeJetzt())
                        .map(function (g) {
                            return "entwurf_" + g;
                        })
                        .filter(function (w) {
                            return dslSeite.indexOf(w) < 0;
                        })
                );
            },
            set: function (v) {
                dslSeite = Array.isArray(v) ? v : [];
            },
        });
        function weg() {
            var a = aktiv;
            aktiv = null;
            if (!a || !a.gruppe) return;
            a.gruppe.removeFromParent();
            if (wurzel.__g === a.werk) wurzel.__g = null;
            if (a.seite) a.seite.visible = true;
            a.buehne.wahl(null);
            if (a.buehne.wecke) a.buehne.wecke();
        }
        function zeige(g) {
            weg();
            var x = jeJetzt()[g],
                a = (aktiv = { g: g });
            // die Bühne liegt neben der SEITE, nie neben ihrer <base> (gelaende: base ../../ → /entwurf-felswand.js 404)
            return import(new URL(x.e.buehne.split("/").pop(), doc.URL).href).then(function (m) {
                return Promise.resolve(m.bauer({ kern: x.kern[x.e.ns], suche: "" })).then(function (f) {
                    if (aktiv !== a) return;
                    var seite = opt.wurzel ? opt.wurzel() : null,
                        szene = seite;
                    while (szene && szene.parent) szene = szene.parent;
                    buehnen.forEach(function (b) {
                        if (!a.buehne && (!szene || b.szene === szene)) a.buehne = b;
                    });
                    if (!a.buehne) throw new Error("entwurf_" + g + ": keine Bühne trägt das Werk der Seite");
                    // das Werk ist, was die Seite Werk nennt (userData.werk === true); Schilder und Lehren (Sprites, Linien) sind ihr
                    // Werkzeug — die Kiste des Bogens (Box3 zählt auch Unsichtbares) bliese ein Schild zum Werk auf
                    var w = null,
                        fort = [];
                    f.gruppe.traverse(function (o) {
                        if (!w && o !== f.gruppe && o.userData && o.userData.werk === true) w = o;
                    });
                    w = w || f.gruppe;
                    w.traverse(function (o) {
                        if (o.isSprite || o.isLine) fort.push(o);
                    });
                    fort.forEach(function (o) {
                        o.removeFromParent();
                    });
                    a.gruppe = f.gruppe;
                    a.werk = w;
                    a.seite = seite;
                    if (seite) seite.visible = false;
                    a.buehne.szene.add(f.gruppe);
                    if (a.buehne.stelle) a.buehne.stelle(w);
                    a.buehne.wahl(m.WAHL || null);
                    wurzel.__g = w;
                    if (a.buehne.wecke) a.buehne.wecke();
                });
            });
        }
        opt.wort = function (w) {
            var g = /^entwurf_/.test(w) ? w.slice(8) : null;
            if (g && jeJetzt()[g]) return zeige(g);
            weg();
            return wortSeite ? wortSeite.apply(this, arguments) : undefined;
        };
        // das Werk des Entwurfs nennt die Brücke auch, wo die Seite selbst keines erklärt (gelaende) — sonst null, wie der Vertrag sagt
        opt.werk = function () {
            if (aktiv && aktiv.werk) return { kind: "entwurf", preset: "entwurf_" + aktiv.g, seed: 0, ov: {} };
            return werkSeite ? werkSeite.apply(this, arguments) : null;
        };
        return opt;
    }
    function bruecke(opt) {
        opt = entwurfDerSeite(opt || {});
        if (seitenLauf) seitenLauf.erklaert++;
        if (brueckeLebt) return brueckeLebt(opt);
        var eltern = wurzel.parent && wurzel.parent !== wurzel ? wurzel.parent : null;
        werkDerBuehne = opt.werk || null;
        werkWurzel = opt.wurzel || null;
        tauschAnnahme = typeof opt.tausch === "function" ? opt.tausch : null;
        function post(m) {
            if (!eltern) return;
            try {
                eltern.postMessage(m, "*");
            } catch (_e) {
                /* die Heimat ist fort */
            }
        }
        function wirke(programm) {
            if (!Array.isArray(programm) || typeof programm[0] !== "string") return;
            if (programm[0] === "chain") {
                for (var i = 1; i < programm.length; i++) wirke(programm[i]);
                return;
            }
            if (opt.wort) opt.wort(programm[0].toLowerCase().trim(), programm.slice(1));
        }
        // DER EINE ÜBERGABE-KANAL (pipeline.K1): das Werk reist als EINE Nachricht, die Welt schreibt es in ihren Prägungs-
        // Speicher (`_studioUebergabeEmpfang`) — kein Studio postet eine Übergabe selbst (gate:studio-uebergabe).
        function werk(kind, preset, seed, ov) {
            post({ type: "uebergabe", world: opt.welt, kind: kind, preset: preset, seed: seed, ov: ov || {} });
            reise({ kind: kind, preset: preset, seed: seed, ov: ov || {} });
        }
        // DER RÜCKWEG (w28-studio-seiten): das reisende Werk der Art dieser Bühne — das zuletzt gereichte der Sitzung, sonst die
        // Prägung der Welt aus dem enter — geht an die Seite (`opt.reise(w)`: sie stellt Rezept, Same und Regler); die Rezepte
        // der Art nennt der Kern der Seite (wie `werkMass`)
        function rueckweg() {
            var w0 = opt.reise && opt.werk ? opt.werk() : null;
            if (!w0) return;
            var rezepte = [];
            Object.keys(wurzel).forEach(function (n) {
                var k = /^__\w+Core$/.test(n) ? wurzel[n] : null;
                var buch = k && k.PARAMS_BY_KIND && k.PARAMS_BY_KIND[w0.kind] ? k.PHYTO_PRESETS || k.PRESETS : null;
                for (var id in buch || {}) if (buch[id] && buch[id].kind === w0.kind) rezepte.push(id);
            });
            var arten = {},
                je = {};
            arten[w0.kind] = 1;
            je[w0.kind] = rezepte;
            var w = reiseFuer(arten, je);
            if (w && rezepte.indexOf(w.preset) >= 0) opt.reise(w);
        }
        var B = {
            post: post,
            wirke: wirke,
            werk: werk,
            ereignis: function (text) {
                post({ type: "event", text: String(text) });
            },
        };
        brueckeLebt = function (neu) {
            opt = neu;
            werkDerBuehne = opt.werk || null;
            werkWurzel = opt.wurzel || null;
            tauschAnnahme = typeof opt.tausch === "function" ? opt.tausch : null;
            return B;
        };
        if (!eltern) {
            setTimeout(rueckweg, 0); // ohne Tor: das Werk der Sitzung (die Übersicht reicht es)
            return B;
        }
        // im Tor liegt die Zeile der Heimat (Esc — Heimkehr …) unten über der Welt: die Meldungs-Zeile steht darüber
        if (doc && doc.body) doc.body.classList.add("h-im-tor");
        if (opt.werk && doc && doc.body) {
            var knopf = el("button", "h-werk" + (opt.werkOrt ? "" : " h-werk-frei"), "In der Welt ansehen");
            knopf.type = "button";
            knopf.title = "Das Werk der Bühne reist in die Welt: das nächste gesetzte Werk dieser Art trägt es";
            knopf.addEventListener("click", function () {
                var w = opt.werk();
                if (!w) return toast("Diese Bühne trägt kein Werk des Vertrags — ihre Regler sind keine Zeilen des Kerns");
                werk(w.kind, w.preset, w.seed, w.ov);
                post({ type: "exit", world: opt.welt });
            });
            (opt.werkOrt || doc.body).appendChild(knopf);
        }
        wurzel.addEventListener("message", function (ev) {
            if (ev.source !== eltern) return;
            var m = ev.data;
            if (!m || typeof m !== "object") return;
            if (m.type === "enter") {
                // WAS DER REISENDE TRÄGT (tore.K3): die Hülle hält den Avatar der Heimat — Leib, Inventar und Gehaltenes
                // (`gepaeck`) stehen drüben byte-gleich, jede Welt liest ihn über `reisender()`, die Zeile sagt es dem Spieler
                reisender = m.avatar && typeof m.avatar === "object" ? m.avatar : {};
                var g = reisender.gepaeck;
                var n = 0;
                if (g && g.wield && g.inventar) {
                    (g.inventar.slots || []).forEach(function (s) {
                        n += s ? s.count || 1 : 0;
                    });
                    toast("Du trägst: " + (g.wield.held || "die leere Hand") + " · " + n + " Dinge im Inventar", 3200);
                }
                // die Bühnen der Seite nehmen die Welt (Himmel, Uhr, Saat), bevor die Seite ihr enter liest
                heimat(m).catch(function (e) {
                    console.error("[huelle] die Bühne nimmt die Welt nicht: " + e.message);
                });
                if (opt.enter) opt.enter(reisender, m);
                rueckweg();
            } else if (m.type === "heimat") {
                // DIE WELT LÄUFT WEITER (studio7 7.12.): jeder Wechsel ihres Lichts — Stunde, Wetter, Bahn (stamm `_studioHeimatTakt`) —
                // kommt als Heimat ohne Reisenden; die Bühnen folgen ihm im nächsten Bild, ohne neuen Reiter und ohne neuen Bau
                heimat(m, true).catch(function (e) {
                    console.error("[huelle] die Bühne folgt der Welt nicht: " + e.message);
                });
            } else if (m.type === "dsl") wirke(m.program);
            else if (m.type === "panorama-bitte") {
                var antwort = { type: "panorama", world: opt.welt, reqId: m.reqId };
                var schick = function () {
                    try {
                        eltern.postMessage(antwort, "*", antwort.daten ? [antwort.daten.buffer] : []);
                    } catch (_e) {
                        /* die Heimat ist fort */
                    }
                };
                var bruch = function (e) {
                    antwort.daten = null;
                    antwort.fehler = String((e && e.message) || e);
                    schick();
                };
                // die Welt nennt ihr Bild — sofort oder als Versprechen, wenn sie erst wachsen muss
                new Promise(function (ja) {
                    ja(opt.panorama ? opt.panorama() : null);
                })
                    .then(function (q) {
                        var P = null;
                        if (q && typeof q.bild === "function") P = panoramaBild(q.bild);
                        else if (q && q.renderer && q.scene)
                            P = panorama(q.THREE || wurzel.THREE, q.renderer, q.scene, q.ort || [0, 1.7, 0], {
                                kamera: q.kamera,
                                verbergen: q.verbergen,
                                lesen: true,
                            });
                        return P; // r184 faltet als Versprechen (das gelesene Bild), r128 sofort
                    })
                    .then(function (P) {
                        if (!P) throw new Error("die Welt nennt kein Panorama (bruecke ohne panorama())");
                        antwort.w = P.w;
                        antwort.h = P.h;
                        antwort.daten = P.daten;
                        schick();
                    })
                    .catch(bruch);
            } else if (opt.sonst) opt.sonst(m);
        });
        wurzel.addEventListener("keydown", function (ev) {
            if (ev.key !== "Escape") return;
            if (opt.esc && opt.esc(ev) === false) return;
            post({ type: "exit", world: opt.welt });
        });
        function bereit(extra) {
            post(Object.assign({ type: "ready", world: opt.welt }, extra || {}));
        }
        if (opt.manifest)
            fetch("./manifest.json")
                .then(function (res) {
                    return res.ok ? res.json() : null;
                })
                .then(function (m) {
                    var dsl = m && Array.isArray(m.dsl) ? m.dsl : null;
                    var label = m && typeof m.label === "string" ? m.label : null;
                    bereit(dsl ? { dsl: dsl, label: label } : {});
                })
                .catch(function () {
                    bereit({});
                });
        else bereit(opt.dsl ? { label: opt.label, dsl: opt.dsl } : opt.label ? { label: opt.label } : {});
        return B;
    }

    // ── DER TAUSCH DER SEITE (studio 4, 6.12.; Wort des Schöpfers 6.12.: „die werkstatt startet noch zu oft neu, nicht mit
    // hotswaps, wir iterieren noch nicht in echtzeit“): ein Zug ist ein TAUSCH, nie ein Laden. Der Halter des Reiters (werkbank.cjs
    // `studio`) reicht die geänderten Dateien des Baums (Pfade ab der Wurzel der Welt); ein Kern der Seite — ein klassisches Skript
    // mit EINEM Namensraum (`var __x =` · `root.__x =`), ohne Top-Level-Bindungen — lädt neu als Skript desselben Ursprungs (die CSP
    // jeder Studio-Seite trägt 'self', kein blob:), der Namensraum steht nachweislich neu, und die Seite nimmt an (`bruecke({ tausch
    // })`): sie bindet ihn und baut ihr Werk; Bühne, Renderer, Kamera und Regler bleiben. Alles andere lädt die Seite KALT, beim
    // Namen der Datei und ihrem Grund (die Shell selbst, das Dokument, ein Modul, eine Seite ohne Annahme) — nie halb: ist EINE Datei
    // kalt, tauscht keine. Ein neuer Text, der beim Laden wirft, lässt das alte Buch ganz stehen und nennt den Wurf (`fehler`), die
    // Seite lädt NICHT neu (der Macher sieht seinen Fehler, nicht ein schwarzes Laden). Dieselbe Regel wie der Tausch der Welt
    // (stamm/studio-bruecke.js `stammTausch` · `kernTausch`: fail-closed, der Beweis am Namensraum, „lädt neu“ nur laut) — in der Seite
    // eines Studios, die den Stamm nicht trägt. Band: Vite HMR — ein Modul nimmt sein Update an (`import.meta.hot.accept`), sonst
    // lädt die Seite ganz (vite.dev/guide/api-hmr); Vercel/Turbopack-Messung 2025: Vite-HMR 101,7 ± 2,4 ms bei 200 Modulen; Flutter
    // Hot Reload: Edit → Bild 978 ms (Beispiel der Doku).
    // DIE ZEILE DES MANIFESTS IST DIE EINHEIT (studio 5, 6.12.; wie `kernTausch` der Welt, „die Zeile des Manifests ist die EINE
    // Quelle des Buchs“): eine geänderte Datei eines Kerns lädt mit jeder Datei ihrer Zeile, die die Seite trägt, in der Folge der
    // Zeile; eine Familie ohne eigenen Namensraum (phyto-blatt.js … vor phyto-core.js) trägt den der Datei nach ihr. Ein Buch, das
    // nur der Faden der Bühne liest (ein Kern, den die Seite nicht lädt, die Brücke eines Kerns), tauscht mit dem Faden (`B.tausch`).
    // DIE BÜHNE NIMMT ZUERST AN, DANN DIE SEITE: steht auf der Seite eine Bühne mit dem Werk der Welt (`buehne` → `B.engine`), entsteht
    // ihr Faden neu aus den neuen Texten, ihr Wirt liest das neue Buch, und was der Stamm aus dem Kern ableitete, fällt (`B.tausch`) —
    // erst dann bindet die Seite (`bruecke({ tausch })`) und baut ihr Werk. Bis hier lud fachwerk (Faden der Bühne) bei jedem Zug die
    // Seite ganz: Zug 52 an fachwerk-core.js 2 333 ms Laden, Speichern → Bild 10,2 s.
    //   tausch(dateien) → { getauscht: [{ datei, ns }], kalt: [{ datei, grund }], fehler: [text], buehne: [{ ms, kerne }], ms }
    // DER UMZUG EINES KLASSISCHEN BUCHS — EIN Gesetz für die Seite eines Studios und die Welt (schlange1, Schlange A3 + A8; Band:
    // Erlang/OTP `code_change` — die Fassung wechselt, der Zustand wandert, erlang.org/doc/system/release_handling; Flutter Hot Reload
    // 2025: „Reloaded 1 of 448 libraries in 978 ms“, docs.flutter.dev/tools/hot-reload). Bis hier lud JEDES Studio einen Kern mit
    // Top-Level-Bindungen (const · let · class) kalt — 34 von 1 089 Zügen der Radeon 8.–9.12. (foundry-core 16, koerperstudio 10,
    // fachwerk 8) —, während der Tausch der Welt (`kernTausch`) ihn schon umzog: ein Zwilling des Gesetzes, zwei Antworten auf
    // dieselbe Datei. Jetzt steht das Gesetz HIER, die Brücke der Welt ruft es (`_klassischPlan` · `_klassischAnnehmen`).
    // Der neue Text läuft in SEINEM Raum (eine Funktion um ihn, als Blob-Skript), seine Top-Level-Namen kommen heraus; die alten
    // lexikalischen Bindungen der Seite liest ein zweites Blob-Skript. Je Name: `function` und `var` — die Seite nimmt den neuen Wert
    // (`setze`); ein offenes Objekt (`const WIND = {…}`) — die alte Bindung spiegelt die neuen Schlüssel, jede Zelle (`{ value }`, die
    // ein Stoff oder Knoten hält) REIST in das neue (`spiegle`); ein unveränderter Wert bleibt. NICHT reist (`nicht`, die Seite lädt
    // laut neu): ein geänderter fester Wert einer Bindung, die ein anderes Buch der Seite liest, und ein Name, den das Buch selbst
    // schreibt (Zustand) und ein anderes Buch liest. Nichts davon fasst die Seite an, bis `klassischAnnehmen`.
    //   buchNamen(text) → [{ art, n }] · lexikalisch(namen) → bool
    function buchNamen(text) {
        return Array.from(String(text || "").matchAll(/^(const|let|var|function|async function|class) ([A-Za-z_$][\w$]*)/gm)).map(function (m) {
            return { art: m[1].replace("async ", ""), n: m[2] };
        });
    }
    function lexArt(x) {
        return x.art === "const" || x.art === "let" || x.art === "class";
    }
    // DIE BINDUNG DER SEITE (giesserei1 9.12., Klasse „ein Kern reist nur kalt“): welche Namen, die der neue Text am Kopf als `var` oder
    // `function` trägt, hält die Seite noch LEXIKALISCH (der Text, mit dem sie lud, trug sie als const · let · class — so foundry-core
    // bis giesserei1)? Sein Laden würfe SyntaxError (ECMA-262 2015 §15.1.8 GlobalDeclarationInstantiation: eine lexikalische Bindung
    // lebt bis zum nächsten Laden der Seite) — er reist darum EINMAL kalt, beim Namen, danach heiß. Gefragt an der Seite selbst, nie am
    // alten Text: `typeof n` steht, `n in globalThis` nicht.
    //   seiteLexikalisch(namen, laden(code, url) → Promise, url) → Promise<[Name]>
    async function seiteLexikalisch(namen, laden, url) {
        var N = (namen || []).filter((x) => !lexArt(x)).map((x) => x.n);
        if (!N.length) return [];
        var fang = "__kernFang" + (wurzel.__kernFangNr = (wurzel.__kernFangNr | 0) + 1);
        var probe = (n) => "typeof " + n + ' !== "undefined" && !(' + JSON.stringify(n) + " in globalThis) ? " + JSON.stringify(n) + " : null"; // prettier-ignore
        try {
            await laden("globalThis." + fang + " = [" + N.map(probe).join(", ") + "].filter(Boolean);", url);
            return wurzel[fang] || [];
        } finally {
            delete wurzel[fang];
        }
    }
    // der Grund der letzten kalten Reise (rein): die Datei und die Namen, die die Seite lexikalisch hält
    var lexikalischGrund = (datei, L) =>
        datei + ": die Seite hält " + L.length + " Bindung(en) lexikalisch (" + L.slice(0, 4).join(", ") + (L.length > 4 ? " …" : "") + "), die der neue Text am Kopf neu deklariert — sie reist EINMAL kalt, danach heiß"; // prettier-ignore
    // DER ZUSTAND REIST ALS DATEN (platz1 A120; Fall 13.12. 22:22: der Umzug von worlds/garage/garage.js warf „Converting circular
    // structure to JSON“ an `const scene` — `JSON.stringify` lief den Objektgraphen des Szenengraphs ab, das Studio lud kalt): die
    // Marke eines Werts liest nur DATEN — Zahl, Text, schlichtes Objekt, Feld, getyptes Feld, Funktion als Text; ein Objekt einer
    // Klasse (Szene, Stoff, Map, Knoten des DOM) ist ein Graph: er reist nie, die Seite behält ihren, die Marke trägt nur seine ART
    // (`#Scene`), ein Kreis unter Daten heißt `↺`. Nie ein Wurf, nie ein `toJSON` eines Graphen. Band (Armstrong 2003, Erlang/OTP
    // code_change: der Prozess bleibt, nur sein Zustand zieht als Term um; Vite HMR `hot.data`: das Modul reicht Daten über die
    // Grenze, nie seinen Graphen). → (wert) → Text, gleiche Daten = gleicher Text
    function datenMarke() {
        var daten = (v) => Array.isArray(v) || [Object.prototype, null].includes(Object.getPrototypeOf(v));
        var marke = function (v, weg) {
            if (typeof v === "function") return "f:" + String(v);
            if (v === null || typeof v !== "object") return typeof v + ":" + String(v);
            if (ArrayBuffer.isView(v)) return "t:" + Object.prototype.toString.call(v) + "[" + Array.prototype.join.call(v, ",") + "]";
            if (!daten(v)) return "#" + Object.prototype.toString.call(v).slice(8, -1) + ":" + ((v.constructor && v.constructor.name) || "");
            if (weg.has(v)) return "↺";
            weg.add(v);
            var s = Array.isArray(v) ? "[" + v.map((x) => marke(x, weg)).join(",") + "]" : "{" + Object.keys(v).map((k) => JSON.stringify(k) + ":" + marke(v[k], weg)).join(",") + "}"; // prettier-ignore
            weg.delete(v);
            return s;
        };
        return (v) => marke(v, new Set());
    }
    //   klassischPlan({ text, url, namen, laden(code, url) → Promise, leser() → Promise<[text]> }) → { url, neu, setze, spiegle, nicht, zahl }
    async function klassischPlan(o) {
        var text = o.text,
            url = o.url,
            namen = o.namen || buchNamen(o.text);
        var fang = "__kernFang" + (wurzel.__kernFangNr = (wurzel.__kernFangNr | 0) + 1);
        var liste = function (L) {
            return "{" + L.map((x) => JSON.stringify(x.n) + ": typeof " + x.n + ' === "undefined" ? undefined : ' + x.n).join(", ") + "}"; // prettier-ignore
        };
        var vorher, neu;
        try {
            await o.laden("globalThis." + fang + " = " + liste(namen.filter(lexArt)) + ";", url);
            vorher = wurzel[fang];
            await o.laden("globalThis." + fang + " = (function () {\n" + text + "\n;return " + liste(namen) + ";\n})();", url);
            neu = wurzel[fang];
        } finally {
            delete wurzel[fang];
        }
        if (!neu) throw new Error(String(url).replace(/\?.*$/, "").replace(/^.*\//, "") + " gibt seine Namen nicht heraus");
        var esc = (n) => n.replace(/\$/g, "\\$");
        var schreibt = function (n) {
            return (text.match(new RegExp("(^|[^\\w$.])" + esc(n) + "\\s*(?:[-+*/%&|^]|\\*\\*|<<|>>>?|&&|\\|\\||\\?\\?)?=(?![=>])", "g")) || []).length > 1; // prettier-ignore
        };
        // DER LESER EINER BINDUNG liest sie im CODE — nie in einem Kommentar, einer Zeichenkette oder als Schlüssel eines Objekts
        // (`{ labor: false }` in foundry-core ist kein Leser von `labor` in koerperstudio; bis hier lud das Studio daran kalt, 18,8 s)
        var leser = null;
        var nurCode = function (t) {
            return String(t)
                .replace(/\/\*[\s\S]*?\*\//g, " ")
                .replace(/(^|[^:\\])\/\/.*$/gm, "$1")
                .replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""');
        };
        var liest = async function (n) {
            leser = leser || (await o.leser()).map(nurCode);
            var re = new RegExp("(^|[^\\w$.])" + esc(n) + "(?![\\w$])", "g");
            var schluessel = new RegExp("[{,]\\s*" + esc(n) + "\\s*:", "g");
            return leser.some((t) => (t.match(re) || []).length > (t.match(schluessel) || []).length);
        };
        var offen = (v) => !!v && typeof v === "object" && !Object.isFrozen(v) && [Object.prototype, null].includes(Object.getPrototypeOf(v)); // prettier-ignore
        var marke = datenMarke();
        var gleich = (a, b) => a === b || (typeof a === typeof b && typeof a !== "number" && marke(a) === marke(b));
        var p = { url: url, neu: neu, setze: [], spiegle: [], nicht: [], zahl: null };
        for (var x of namen) {
            var v = neu[x.n];
            if (lexArt(x)) {
                var a = vorher[x.n];
                if (a !== undefined && offen(a) && offen(v)) p.spiegle.push([a, v]);
                else if (a === undefined ? v === undefined : gleich(a, v) && !(x.art === "let" && schreibt(x.n))) continue;
                else if (await liest(x.n))
                    p.nicht.push(x.n + " (" + x.art + ") " + (a === undefined ? "ist neu" : schreibt(x.n) ? "ist sein Zustand" : "änderte sich") + " — ein anderes Buch der Seite liest die alte Bindung"); // prettier-ignore
                continue;
            }
            // der Seiten-Lauf (`o.ganz`) beginnt seinen Zustand neu wie das kalte Laden — der Leser am Wirt liest den neuen
            if (!o.ganz && x.art === "var" && schreibt(x.n) && (await liest(x.n))) p.nicht.push(x.n + " (var) ist sein Zustand — ein anderes Buch der Seite liest ihn am Wirt"); // prettier-ignore
            p.setze.push([x.n, v]);
        }
        p.zahl = { setze: p.setze.length, spiegle: p.spiegle.length, nicht: p.nicht.length };
        return p;
    }
    function klassischAnnehmen(p) {
        var zelle = (v) => !!v && typeof v === "object" && !Array.isArray(v) && "value" in v;
        for (var sv of p.setze) wurzel[sv[0]] = sv[1];
        for (var av of p.spiegle) {
            var a = av[0],
                v = av[1];
            for (var k of Object.keys(a)) if (!(k in v)) delete a[k];
            for (var k2 of Object.keys(v))
                if (zelle(a[k2]) && zelle(v[k2])) v[k2] = a[k2]; // die Zelle reist: Stoffe und Knoten halten sie
                else a[k2] = v[k2];
        }
    }
    // EIN SKRIPT AUS TEXT als Blob (die CSP der Seite trägt blob:, kein eval); sein Wurf beim Laden bricht das Versprechen beim Namen
    function skriptBlob(text, u) {
        return new Promise(function (ja, nein) {
            var b = URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
            var name = String(u).replace(/\?.*$/, "").replace(/^.*\//, "");
            var wurf = null;
            var hoer = function (ev) {
                if (ev.filename === b) wurf = name + ":" + ev.lineno + ":" + ev.colno + " " + ev.message;
            };
            var s = doc.createElement("script");
            var ende = function (f) {
                wurzel.removeEventListener("error", hoer);
                s.remove();
                URL.revokeObjectURL(b);
                if (f) nein(new Error(f));
                else ja();
            };
            wurzel.addEventListener("error", hoer);
            s.onload = () => ende(wurf);
            s.onerror = () => ende(name + " lädt nicht als Skript (die CSP der Seite trägt kein blob:)");
            s.src = b;
            (doc.head || doc.documentElement).appendChild(s);
        });
    }
    // trägt die CSP der Seite blob: für Skripte? (ohne CSP: ja)
    function blobErlaubt() {
        var m = doc.querySelector('meta[http-equiv="Content-Security-Policy"]');
        var c = m ? String(m.getAttribute("content") || "") : "";
        var s = /(?:^|;)\s*script-src([^;]*)/.exec(c) || /(?:^|;)\s*default-src([^;]*)/.exec(c);
        return !s || /\bblob:/.test(s[1]);
    }
    // DER NERV DES TAUSCHS (schlange1, die Ratsche der Klasse „Tausch, der neu lädt statt heiß zu tauschen“): rein, O(1), an der
    // Stelle, wo ein Zug sein Kalt SETZT. Ein Grund, den das Gesetz heiß trägt — Top-Level-Bindungen auf einer Seite mit blob: (der
    // Umzug oben) —, ist ein Bruch: der kalte Zweig kam zurück. Schwelle aus der Quelle (Vite HMR: ein Modul mit Grenze lädt nie die
    // Seite, vite.dev/guide/api-hmr): 0 solche Ladungen. → null | die Zeile des Bruchs
    // DER SEITEN-LAUF (A120, 13.12.): ein Skript der Seite ohne Namensraum (porta, tetrapoda, skeleton, phytogenesis, translated)
    // zieht als GANZES um — sein Text läuft neu, die Seite erklärt sich neu (`bruecke` · `studio` · `buehne`), und erst wenn das
    // Neue steht, fällt das Alte: seine Bühne (Renderer, Leinwand, Takt) und die Hörer, die sein Laden legte. Wirft der Lauf oder
    // erklärt sich nichts, fällt das Neue und das Alte bleibt — N von N oder 0 von N (Gray 1978, Zwei-Phasen-Commit; Vite HMR:
    // `dispose` der alten Fassung, sonst volles Laden). Bis hier lud jede dieser Seiten kalt neu, 7 von 15 worlds-Büchern der Studios;
    // die Module (fluid.js, kadaver.js) folgen als Modul-Lauf per import() (A120: 13/15 → 15/15, Tausch 85 ms statt 1304 ms Laden).
    // Der Prüfstein: nach dem Lauf steht die Seite wie kalt geladen — so viele Leinwände, Regler und Knöpfe wie kalt, dieselbe Stunde.
    var seitenLauf = null; // { neu: [Bühnen], hoerer: [[ziel, typ, fn, opt]], erklaert: n } — nur während eines Umzugs
    var hoererJe = new Map(); // Pfad des Skripts → die Hörer, die sein Laden (oder sein letzter Lauf) legte
    function modulImStapel() {
        if (!doc) return null;
        var mods = doc.querySelectorAll('script[type="module"][src]');
        if (!mods.length) return null;
        var st = String(new Error().stack || "");
        for (var m of mods) {
            var p = new URL(m.src, wurzel.location.href).pathname;
            if (st.indexOf(p) >= 0) return p;
        }
        return null;
    }
    (function () {
        var ET = wurzel.EventTarget && wurzel.EventTarget.prototype;
        if (!ET || ET.addEventListener.__seitenLauf) return;
        var add = ET.addEventListener;
        var neuAdd = function (typ, fn, o) {
            var L = seitenLauf ? seitenLauf.hoerer : null;
            var cs = !L && doc.currentScript;
            // ein Modul hat kein `currentScript`: sein Hörer trägt den Pfad im Stapel (Rahmen `…/fluid.js?tausch=3:104`)
            var k = cs && cs.src ? new URL(cs.src, wurzel.location.href).pathname : !L && !cs ? modulImStapel() : null;
            if (k) L = hoererJe.get(k) || (hoererJe.set(k, []), hoererJe.get(k));
            if (L) L.push([this, typ, fn, o]);
            return add.call(this, typ, fn, o);
        };
        neuAdd.__seitenLauf = true;
        ET.addEventListener = neuAdd;
    })();
    // DER KALTE LEIB: der Leib der Seite, wie ihr HTML ihn legt, als Daten (outerHTML, bevor ein Skript der Seite lief; ein Tausch der
    // Hülle erbt ihn am Fenster). Ein Seiten-Lauf beginnt auf ihm wie ein kaltes Laden — Leisten, Knöpfe der Ordnungen, Kopf und
    // Leinwand des alten Laufs liegen beiseite und kehren nur zurück, wenn der neue fällt (vorher: 62 → 76 Knöpfe nach einem Lauf).
    // Nur die Glieder des HTML werden kalt (`__seiteLeib`, an ihrem Platz); was die Hülle selbst legt (Kopf, Spur), bleibt stehen.
    if (doc && doc.body && !wurzel.__seiteKalt) {
        wurzel.__seiteLeib = [].filter.call(doc.body.children, (e) => e.tagName !== "SCRIPT");
        wurzel.__seiteKalt = wurzel.__seiteLeib.map((e) => e.outerHTML);
    }
    function leibKalt() {
        if (!wurzel.__seiteKalt || !doc.body) return null;
        var alt = wurzel.__seiteLeib.slice();
        var t = doc.createElement("template");
        t.innerHTML = wurzel.__seiteKalt.join("");
        var neu = [].slice.call(t.content.children);
        alt.forEach((e, i) => (e.isConnected ? e.replaceWith(neu[i]) : doc.body.insertBefore(neu[i], doc.body.querySelector(":scope > script")))); // prettier-ignore
        wurzel.__seiteLeib = neu;
        return { alt: alt, neu: neu };
    }
    function leibZurueck(l) {
        if (!l) return;
        l.neu.forEach((e, i) => e.replaceWith(l.alt[i]));
        wurzel.__seiteLeib = l.alt;
    }
    function hoererWeg(L) {
        for (var h of L || [])
            try {
                h[0].removeEventListener(h[1], h[2], h[3]);
            } catch (_e) {
                /* das Ziel ist fort */
            }
    }
    function buehneWeg(B, auchFremd) {
        if (!B || (!B.eigen && !auchFremd)) return;
        buehnen.delete(B);
        try {
            B.renderer.setAnimationLoop(null);
            B.renderer.domElement.remove();
            for (var d of B.dom || []) d.remove();
            B.renderer.dispose();
        } catch (_e) {
            /* der Renderer ist schon fort */
        }
    }
    // die Leinwände der Seite (der Nerv `seiteEineLeinwand`): nach einem Seiten-Lauf trägt die Seite so viele eigene Bühnen wie
    // vorher — eine mehr ist die doppelte Bühne (zwei Renderer, zwei Takte), die der Lauf fallen ließ
    function seiteEineLeinwand(vorher, nachher, datei) {
        if (nachher <= vorher) return null;
        return "NERV seiteEineLeinwand: " + datei + " ließ " + vorher + " → " + nachher + " eigene Bühnen stehen (Schwelle: so viele wie kalt geladen) — Täter: der Seiten-Lauf (worlds/huelle/huelle.js tausch)"; // prettier-ignore
    }
    function tauschHeiss(datei, grund, blob) {
        if (!blob || !/Top-Level-Bindungen/.test(String(grund || ""))) return null;
        return "NERV tauschHeiss: " + datei + " lädt kalt an seinen Bindungen (const · let · class), obwohl der Umzug (klassischPlan) sie heiß trägt — Täter: der kalte Zweig des Tauschs (worlds/huelle/huelle.js tausch)"; // prettier-ignore
    }
    // DER NAMENSRAUM EINES BUCHS (rein; platz1 A52, Fund a6b45c47e2): das `window.__x =` der OBERSTEN Ebene (geringste Einrückung),
    // nie der erste Treffer — boden.js setzt `window.__g = fleck` in Zeile 491 mitten in einer Funktion, sein
    // Namensraum `window.__boden` steht in 724; der erste Treffer hieß `__g`, der Zug brach „nicht angekommen“ und gab kein Bild.
    // Zwei VERSCHIEDENE Namen auf der geringsten Einrückung sind rot beim Namen (beide Zeilen), nie still der erste.
    // Kommentar-Zeilen tragen keinen. Band (Vite HMR 2024, vite.dev/guide/api-hmr): die Grenze eines Moduls ist seine oberste Ebene.
    // DER WEG DES LADENS (A52 Stufe 3; ECMA-262 §16.1: beim Laden läuft der ScriptBody, ein FunctionBody nur, wenn ihn jemand
    // ruft): steht ein `window.__x =` in einer Funktion der obersten Ebene des Moduls (Spalte 0, oder der Körper der EINEN Hülle
    // `(function () {` der ersten Code-Zeile), die das Buch nirgends nennt, setzt das Laden ihn nie — er ist kein Namensraum.
    // Die Ausgabe `window.f = f` ist keine Nennung: sie reicht f dem Leser, das Laden ruft es nicht.
    // koerperstudio nannte `__reiheSichten` (ein Wert in reiheDesHangs, Zeile 1727, nur von `studio reihe --nach` gerufen).
    // → "__x" | null (kein Namensraum: das Buch lädt kalt beim Namen) · wirft beim Gleichstand
    function namensraumVon(text) {
        var t = String(text || ""), re = /(?:^var |\b(?:root|self|globalThis|window)\.)(__\w+)\s*=(?!=)/gm, m, best = null, tief = Infinity, nr = 0, gleich = null, bestRein = false; // prettier-ignore
        var zeilen = t.split("\n"), istCode = (z) => /\S/.test(z) && !/^\s*(\/\/|\/\*|\*|["']use strict["'];?\s*$)/.test(z);
        var code = zeilen.filter(istCode), codeText = code.join("\n"), genannt = {};
        var huelle = code.length && /^[;!]?\(\s*(async\s+)?(function\b[^{]*|\([^)]*\)\s*=>)\s*\{\s*$/.test(code[0]);
        var ebene = huelle ? Math.min.apply(null, code.slice(1).filter((z) => !/^\s*[}\])]/.test(z)).map((z) => /^\s*/.exec(z)[0].length).concat([Infinity])) : /^\s*/.exec(code[0] || "")[0].length; // prettier-ignore
        var ungerufen = function (i) {
            for (var j = i - 1; j >= 0; j--) {
                if (!istCode(zeilen[j]) || /^\s*/.exec(zeilen[j])[0].length > ebene) continue;
                var f = /^\s*(?:async\s+)?function\s*\*?\s*([\w$]+)\s*\(/.exec(zeilen[j]);
                if (!f) return false;
                var n = f[1].replace(/\$/g, "\\$"), aus = new RegExp("\\b(?:root|self|globalThis|window)\\." + n + "\\s*=\\s*" + n + "(?![\\w$])", "g"); // prettier-ignore
                if (!(f[1] in genannt)) genannt[f[1]] = (codeText.replace(aus, "").match(new RegExp("(^|[^\\w$])" + n + "(?![\\w$])", "g")) || []).length; // prettier-ignore
                return genannt[f[1]] <= 1;
            }
            return false;
        };
        while ((m = re.exec(t))) {
            var zeile = t.slice(t.lastIndexOf("\n", m.index - 1) + 1, m.index);
            var ein = /^\s*/.exec(zeile)[0].length;
            if (ein > ebene && ein <= tief && ungerufen(t.slice(0, m.index).split("\n").length - 1)) continue;
            // im Text, nie im Code (A52 Stufe 2): ein `root.__x =` in einem String oder hinter `//` derselben Zeile ist kein Namensraum —
            // die Hülle nannte sich selbst `__x` aus ihrem eigenen Grund-Text (huelle.js 2342), die Hilfe druckte es
            var imText = /\/\/|\/\*/.test(zeile) || ['"', "'", "`"].some((q) => zeile.split(q).length % 2 === 0); // prettier-ignore
            if (/^\s*(\/\/|\*|\/\*)/.test(zeile) || ein > tief || imText) continue;
            var z = t.slice(0, m.index).split("\n").length, rein = /^\s*$/.test(zeile); // prettier-ignore
            if (ein === tief) {
                // Gleichstand zählt nur zwischen zwei Zeilen, die MIT der Zuweisung beginnen (`_r = window.__x =` steht in einem Ausdruck)
                if (rein && bestRein && m[1] !== best && !gleich) gleich = "Zeile " + nr + " „" + best + "“ · Zeile " + z + " „" + m[1] + "“";
                if (!rein || bestRein) continue;
            }
            best = m[1];
            tief = ein;
            nr = z;
            bestRein = rein;
            gleich = null;
        }
        if (gleich) throw new Error("zwei Namensräume auf der obersten Ebene: " + gleich);
        return best;
    }
    var nervGemeldet = new Set();
    var tauschAnnahme = null;
    // der Wirt der Bühne (jede zeichnet mit dem Renderer der Welt, `buehne`) — er trägt die Naht des Stamms
    function stammWirt() {
        for (var B of buehnen) if (B.wirt && typeof B.wirt.stammTausch === "function") return B.wirt;
        return null;
    }
    var tauschNr = 0;
    // der Bau der Bühne, der gerade läuft (`S.bau`: die Zusage, bis das Werk im Bild steht) — die Kosten-Leiste misst erst danach
    var werkImBau = null;
    // DER ZUG DER WERKSTATT HÄLT DIE MESSUNG DER SEITE (studio 6, 6.12.): ein Tausch (`tausch`) setzt den Halt, der Halter des Reiters
    // löst ihn mit seinem Bogen (`zugEnde`, werkbank.cjs `zugEinmal`) — bis dahin baut die Kosten-Leiste keine Stufe im Haupt-Faden
    // (fachwerk: ≈ 1,1 s Bau der Stufen zwischen den Abzügen der Sichten, die Sichten eines Zugs 2,3–5,9 s). Der Halt löst sich nach
    // ZUG_HALT_MS selbst — ein Halter, der stirbt, hält die Leiste nie fest. Band: Vite — der Typ-Prüfer läuft neben dem Update, nie
    // davor (vite-plugin-checker im eigenen Faden)
    var ZUG_HALT_MS = 30000;
    var zugHalt = null;
    function zugHalten() {
        if (zugHalt) return;
        var los;
        zugHalt = new Promise(function (ok) {
            los = ok;
        });
        zugHalt.los = los;
        zugHalt.uhr = setTimeout(zugEnde, ZUG_HALT_MS);
    }
    function zugEnde() {
        var h = zugHalt;
        if (!h) return false;
        zugHalt = null;
        clearTimeout(h.uhr);
        setTimeout(h.los, 0); // die Leiste misst in einer eigenen Aufgabe, nie in der Antwort an den Halter
        return true;
    }
    // DER ZUG IST GANZ BIS ZUM ERSTEN BILD (platz5 A41; Vercel 2020 Fast Refresh: die letzte gute Fassung läuft weiter, die Behebung
    // steht ohne Laden — 0 Neu-Laden): bis hier hieß ein Zug, dessen Stoff erst im Bild warf, „getauscht“, und die Seite stand schwarz;
    // ein Zug mit der Behebung (Gestalt gleich) baute keinen Stoff neu — schwarz bis zum Laden. Jetzt weckt der Zug jede Bühne, wartet
    // drei Bilder und nennt jeden Fehler, den `B.bild` fing, als FEHLER STOFF (der Wächter antwortet mit Code 1); stand einer, als der
    // Zug kam, baut er jeden Stoff der Szene neu (`B.stoffNeu`) und die Seite nimmt ihn an wie eine neue Gestalt
    async function tausch(dateien) {
        var brach = Array.from(buehnen).filter((B) => B.stoffFehler);
        var o = await tauschZug(dateien);
        if (o.kalt.length) return o;
        var t1 = jetzt();
        for (var B of brach) o.stoffNeu = (o.stoffNeu || 0) + B.stoffNeu();
        if (brach.length && o.annahme && tauschAnnahme)
            try {
                await tauschAnnahme({ dateien: o.getauscht.map((x) => x.datei), ns: ["AnazhRealm"], kerne: [] });
            } catch (e) {
                o.fehler.push("die Annahme der Seite warf: " + ((e && e.message) || e));
            }
        for (B of buehnen) if (B.wecke) B.wecke();
        await new Promise((fertig) => {
            var n = 3;
            var bild = () => (--n > 0 ? wurzel.requestAnimationFrame(bild) : fertig());
            wurzel.requestAnimationFrame(bild);
            setTimeout(fertig, 400); // eine Seite ohne Bild (verdeckt) wartet nicht länger
        });
        for (B of buehnen) if (B.stoffFehler) o.fehler.push(B.stoffFehler);
        o.schritte.bild = Math.round(jetzt() - t1);
        return o;
    }
    async function tauschZug(dateien) {
        var t0 = jetzt();
        zugHalten();
        var basis = new URL(weltBasis());
        // die Zeit je Schritt (ms): lesen · laden · buehne · annahme — wo ein Tausch seine Zeit lässt, steht in seiner Antwort
        var schritte = {};
        var tS = t0;
        var schritt = function (n) {
            schritte[n] = Math.round(jetzt() - tS);
            tS = jetzt();
        };
        var aus = function (o) {
            return Object.assign({ getauscht: [], kalt: [], fehler: [] }, o, { ms: Math.round(jetzt() - t0), schritte: schritte });
        };
        // die Skripte der Seite, als Pfad ab der Wurzel der Welt (die Adresse ohne ?v=)
        var skripte = new Map();
        for (var s of doc.scripts) {
            if (!s.src) continue;
            var u = new URL(s.src, wurzel.location.href);
            if (u.origin === basis.origin && u.pathname.indexOf(basis.pathname) === 0) skripte.set(u.pathname.slice(basis.pathname.length), s);
        }
        var am = await fetch(basis.href + "cores.manifest.json", { cache: "no-store" });
        if (!am.ok) return aus({ fehler: ["cores.manifest.json antwortet " + am.status + " — ohne die Zeilen der Kerne tauscht keine Datei"] });
        var kerne = (await am.json()).filter(Boolean);
        // die Bühnen, deren Faden das Buch der Welt liest (ein Kern ohne Skript der Seite tauscht nur dort)
        var faeden = Array.from(buehnen).filter(function (B) {
            return typeof B.tausch === "function" && B.faedenSteht();
        });
        var kalt = [];
        var heiss = [];
        var nurFaden = [];
        var stammHeiss = []; // die Bücher des Stamms, die der Wirt einer Bühne der Welt tauscht (`stammWirt`)
        var zeilen = new Set();
        // erst lesen und urteilen, dann laden: ein kalter Text hält jeden heißen an
        var nr = ++tauschNr;
        var texte = new Map();
        var lies = async function (d) {
            if (texte.has(d)) return texte.get(d);
            var adr = new URL(d, basis);
            adr.searchParams.set("tausch", String(nr));
            var a = await fetch(adr.href, { cache: "no-store" });
            if (!a.ok) throw new Error(d + " antwortet " + a.status);
            var t = { text: await a.text(), adresse: adr.href };
            texte.set(d, t);
            return t;
        };
        // DER NAMENSRAUM EINES BUCHS: die Regel der Welt (`_kernBuchArt`: `var __xCore =` · `root.__xCore =`, die Zeile mit EINER Datei
        // nennt ihn im Manifest); ein Skript außerhalb des Manifests: sein erster Namensraum (`__x`)
        var KERN_NS = /(?:^var |\b(?:root|self|globalThis)\.)(__\w+Core)\s*=(?!=)/m;
        var blob = blobErlaubt();
        var nimm = async function (d, ns) {
            var t = await lies(d);
            var h = heiss.find((x) => x.datei === d);
            if (!h) heiss.push((h = { datei: d, el: skripte.get(d), adresse: t.adresse }));
            // ein klassisches Buch (Top-Level-Bindungen) zieht um (`klassischPlan`) — kalt nur auf einer Seite, deren CSP kein blob: trägt
            var namen = buchNamen(t.text);
            if (namen.some(lexArt)) {
                if (blob) h.klassisch = namen;
                else kalt.push({ datei: d, grund: "trägt Top-Level-Bindungen und die CSP der Seite kein blob: — der Umzug läuft als Blob-Skript" }); // prettier-ignore
            } else if (blob) {
                // die Seite hält einen seiner Namen noch lexikalisch (`seiteLexikalisch`): die letzte kalte Reise, beim Namen
                var L = await seiteLexikalisch(namen, skriptBlob, t.adresse);
                if (L.length) kalt.push({ datei: d, grund: lexikalischGrund(d, L) });
            }
            h.ns = h.ns || ns;
            return h;
        };
        try {
            for (var d of dateien) {
                var zeile = kerne.find((c) => (c.scripts || []).indexOf(d) >= 0 || [].concat(c.bruecke || []).indexOf(d) >= 0);
                var sk = skripte.get(d);
                if (zeile && !sk) {
                    if (faeden.length) (nurFaden.push(d), zeilen.add(zeile.id), await lies(d));
                    else kalt.push({ datei: d, grund: "ein Buch des Kerns " + zeile.id + ", das weder die Seite noch ein Faden ihrer Bühne lädt" }); // prettier-ignore
                } else if (zeile) {
                    // DIE FAMILIE (wie `kernTausch`, gtx-phyto-familien): die Dateien einer Zeile ohne eigenen Namensraum und die, die
                    // ihre Naht schließt (der Namensraum des Kerns: fachwerk-muehle … fachwerk-platz vor fachwerk-core, phyto-blatt …
                    // phyto-jahr vor phyto-core), laden ZUSAMMEN — der Kern liest die Naht beim Laden und verlangt jede Familie vor sich
                    // (fachwerk-core.js:72 „die Familien fehlen“); ein Namensraum der Zeile mit eigener Folge (foundry-core) bleibt
                    zeilen.add(zeile.id);
                    var familie = [];
                    var drin = false;
                    for (var q of zeile.scripts) {
                        if (!skripte.has(q)) continue;
                        var tq = await lies(q);
                        var m = zeile.scripts.length === 1 ? [null, zeile.ns] : KERN_NS.exec(tq.text);
                        familie.push(q);
                        drin = drin || q === d;
                        if (!(m && m[1])) continue;
                        if (drin) for (var f of familie) await nimm(f, m[1]);
                        if (drin) break;
                        familie = [];
                    }
                    if (!drin || !heiss.some((x) => x.datei === d)) kalt.push({ datei: d, grund: "eine Datei des Kerns " + zeile.id + ", nach der keine Datei der Seite ihren Namensraum schließt" }); // prettier-ignore
                } else if (!sk) kalt.push({ datei: d, grund: /\.html$/.test(d) ? "das Dokument der Seite" : /\.css$/.test(d) ? "ein Blatt der Seite" : "kein Skript dieser Seite (die Seite las es beim Laden)" }); // prettier-ignore
                else if (sk.type === "module") {
                    // DER MODUL-LAUF (A120): ein Modul der Seite läuft neu per `import()` unter seiner Tausch-Adresse (Vite HMR: `?t=`) — eine
                    // frische Instanz, seine Importe bleiben EINE Instanz je Adresse (three, die Kerne); baut es die Seite (studio · bruecke ·
                    // buehne), beginnt es auf dem kalten Leib, sonst (ein Zusatz wie kadaver.js) bleibt der Leib, und die Namen, die es ans
                    // Fenster legt, sind seine Ankunft
                    var mt = (await lies(d)).text, mn = [], mre = /\bwindow\.([A-Za-z_$][\w$]*)\s*=(?!=)/g, mm; // prettier-ignore
                    while ((mm = mre.exec(mt))) if (mn.indexOf(mm[1]) < 0) mn.push(mm[1]);
                    heiss.push({ datei: d, el: sk, adresse: (await lies(d)).adresse, ns: null, seite: true, modul: true, baut: /AnazhHuelle\.(studio|bruecke|buehne)\s*\(/.test(mt), namen: mn }); // prettier-ignore
                }
                else if (sk.src === HIER) kalt.push({ datei: d, grund: "die Hülle selbst — sie trägt die Brücke der Seite" });
                else if (/^stamm\//.test(d)) {
                    // DER STAMM AN DER BÜHNE DER WELT (takt 32, worlds/bild): zeichnet eine Bühne mit dem Renderer der Welt (jede),
                    // tauscht ihr Wirt das Buch durch DIESELBE Naht wie die Meister-Welt (`stammTausch`) — die gebauten Programme
                    // bleiben, das neue Gesetz gilt ab jetzt: die zweite Bau-Reihenfolge (das Laden ist die erste)
                    if (stammWirt()) stammHeiss.push(d);
                    else kalt.push({ datei: d, grund: "ein Buch des Stamms — die Klasse der Welt, die die Bühne mit der Seite lädt" }); // prettier-ignore
                }
                else {
                    var ns2 = null, nsFehler = null, nsText = (await lies(d)).text; // prettier-ignore
                    try {
                        ns2 = namensraumVon(nsText);
                    } catch (e) {
                        nsFehler = e.message;
                    }
                    if (nsFehler) kalt.push({ datei: d, grund: nsFehler });
                    // ohne Namensraum: der SEITEN-LAUF (`seitenLauf`) — der Text zieht als Ganzes um, die Erklärung im Lauf ist seine Ankunft
                    else if (!ns2 && !blob) kalt.push({ datei: d, grund: "kein Namensraum und die CSP der Seite kein blob: — der Seiten-Lauf läuft als Blob-Skript" }); // prettier-ignore
                    else if (!ns2) heiss.push({ datei: d, el: sk, adresse: (await lies(d)).adresse, ns: null, seite: true, klassisch: buchNamen(nsText) }); // prettier-ignore
                    else await nimm(d, ns2);
                }
            }
        } catch (e) {
            return aus({ fehler: [(e && e.message) || String(e)] });
        }
        // in der Folge der Seite (eine Familie lädt in der Folge ihrer Zeile, wie die Seite sie lud)
        var folge = Array.from(skripte.keys());
        heiss.sort((x, y) => folge.indexOf(x.datei) - folge.indexOf(y.datei));
        if (!kalt.length && (heiss.some((x) => !x.seite) || nurFaden.length) && !tauschAnnahme)
            kalt = heiss.concat(nurFaden.map((x) => ({ datei: x }))).map(function (h) {
                return { datei: h.datei, grund: "die Seite nimmt keinen Tausch an (`bruecke` ohne `tausch`)" };
            });
        // der Nerv an der Stelle, wo der Zug sein Kalt setzt: ein Grund, den das Gesetz heiß trägt, steht als Bruch beim Namen (einmal je
        // Täter laut, in jeder Antwort als Grund des Kalts — die Zeile des Zugs trägt ihn)
        kalt = kalt.map(function (k) {
            var bruch = tauschHeiss(k.datei, k.grund, blob);
            if (!bruch) return k;
            if (!nervGemeldet.has(k.datei)) (nervGemeldet.add(k.datei), console.error(bruch));
            return { datei: k.datei, grund: bruch };
        });
        if (kalt.length || !(heiss.length || nurFaden.length || stammHeiss.length)) return aus({ kalt: kalt });
        schritt("lesen");
        var stammGetauscht = [];
        if (stammHeiss.length) {
            var wirt = stammWirt();
            for (var sd of stammHeiss) {
                try {
                    var st = await wirt.stammTausch(sd);
                    if (st && st.neuLaden) return aus({ kalt: [{ datei: sd, grund: "die Naht des Stamms lädt neu: " + st.neuLaden }] });
                    stammGetauscht.push({ datei: sd, ns: "AnazhRealm", gestalt: (st && st.gestalt) || "neu" });
                } catch (e) {
                    return aus({ getauscht: stammGetauscht, fehler: ["der Stamm — " + ((e && e.message) || e)] });
                }
            }
            schritt("stamm");
            if (!(heiss.length || nurFaden.length)) {
                // die Seite nimmt an, wenn sie kann (`bruecke({ tausch })`: sie baut, was das neue Gesetz zum ersten Mal sieht) — und nur,
                // wenn ein Tausch eine GESTALT änderte (umbau1 9.12., stamm `gestaltGleich`: ein Gießer oder ein Bauer). Ein Tausch der
                // Funktion (der Gang, der Nerv, ein Buch, das das Werk nicht liest) baut nichts: der Leib der Bühne liest sie beim nächsten
                // Schritt. Bis hier goss das Körper-Studio an jedem Stamm-Tausch seinen Leib neu — 8 599 ms an `_gaitTick`, an
                // siedlung-ort.js über 60 s (Fund 3121c65153). Band: Erlang/OTP Code Loading — der Wechsel der Fassung baut keinen Prozess neu
                var gleich = stammGetauscht.every((x) => x.gestalt === "gleich");
                if (gleich) return aus({ getauscht: stammGetauscht, annahme: "Gestalt gleich — das Werk liest die neue Funktion beim nächsten Schritt" }); // prettier-ignore
                if (tauschAnnahme)
                    try {
                        await tauschAnnahme({ dateien: stammHeiss.slice(), ns: ["AnazhRealm"], kerne: [] });
                    } catch (e) {
                        return aus({ getauscht: stammGetauscht, fehler: ["die Annahme der Seite warf: " + ((e && e.message) || e)] }); // prettier-ignore
                    }
                return aus({ getauscht: stammGetauscht });
            }
        }
        // DER PLAN DES UMZUGS (`klassischPlan`) je klassischem Buch, bevor die Seite etwas anfasst: was nicht reist, lädt die Seite laut
        // kalt beim Namen; die anderen Bücher der Seite sind die Leser einer alten Bindung
        var eigene = heiss.map((x) => x.datei);
        var seitenTexte = async function () {
            var aus2 = [];
            // die Engine (vendor/) liest kein Buch der Welt — ihr gekürzter Text trüge jeden kurzen Namen (`_H`) als falschen Leser
            for (var sd2 of skripte.keys()) if (eigene.indexOf(sd2) < 0 && !/^vendor\//.test(sd2)) aus2.push((await lies(sd2)).text);
            for (var s2 of doc.scripts) if (!s2.src) aus2.push(s2.textContent || "");
            return aus2;
        };
        // der Lauf zählt, was der neue Text erklärt (Bühnen, Hörer, `bruecke` · `studio` · `buehne`); `lassFallen` nimmt das Neue zurück
        // gezählt: jede Bühne der Seite außer der des Stamms — ein Modul bringt seinen Renderer (fluid), seine Bühne ist nicht `eigen`
        var leinwandDerSeite = (b) => b.eigen || !b.wirt;
        var eigeneVorher = Array.from(buehnen).filter(leinwandDerSeite).length;
        var alteSeite = wurzel.AnazhHuelle && wurzel.AnazhHuelle.buehneDerSeite;
        var lauf = { neu: [], hoerer: [], erklaert: 0, leib: null };
        var lassFallen = function () {
            seitenLauf = null;
            leibZurueck(lauf.leib);
            for (var xh of heiss) hoererWeg(xh.hoerer);
            lauf.neu.forEach((b) => buehneWeg(b, lauf.modul));
            for (var na of lauf.namenAlt || []) wurzel[na[0]] = na[1];
            if (lauf.neu.length && wurzel.AnazhHuelle) wurzel.AnazhHuelle.buehneDerSeite = alteSeite;
        };
        try {
            for (var xk of heiss)
                if (xk.klassisch) {
                    if (xk.seite && !lauf.leib) lauf.leib = leibKalt();
                    seitenLauf = lauf;
                    lauf.hoerer = xk.hoerer = [];
                    var e0 = lauf.erklaert;
                    xk.plan = await klassischPlan({ text: texte.get(xk.datei).text, url: xk.adresse, namen: xk.klassisch, laden: skriptBlob, leser: seitenTexte, ganz: !!xk.seite }); // prettier-ignore
                    xk.erklaert = lauf.erklaert - e0;
                    seitenLauf = null;
                } else if (xk.modul) {
                    if (xk.baut && !lauf.leib) lauf.leib = leibKalt();
                    lauf.modul = true;
                    xk.namenAlt = xk.namen.map((n) => [n, wurzel[n]]);
                    lauf.namenAlt = (lauf.namenAlt || []).concat(xk.namenAlt);
                    seitenLauf = lauf;
                    lauf.hoerer = xk.hoerer = [];
                    var e1 = lauf.erklaert;
                    await import(xk.adresse);
                    xk.erklaert = lauf.erklaert - e1;
                    xk.namenNeu = xk.namenAlt.filter((p) => wurzel[p[0]] !== p[1]).length;
                    seitenLauf = null;
                }
        } catch (e) {
            lassFallen();
            return aus({ fehler: ["der neue Text wirft beim Umzug — " + ((e && e.message) || e) + " — das alte Buch bleibt"] });
        }
        var reistNicht = heiss.filter((x) => x.plan && x.plan.nicht.length);
        if (reistNicht.length) lassFallen();
        if (reistNicht.length) return aus({ kalt: reistNicht.map((x) => ({ datei: x.datei, grund: "sein Zustand reist nicht — " + x.plan.nicht.slice(0, 3).join("; ") })) }); // prettier-ignore
        schritt("umzug");
        // laden: je Kern ein Skript desselben Ursprungs (ein klassisches Buch: sein Umzug); sein Wurf (das `error` des Fensters an seiner
        // Adresse) hält ALLE alten Bücher
        var alt = heiss.map(function (x) {
            return wurzel[x.ns];
        });
        var fehler = [];
        var fang = function (ev) {
            if (ev && ev.filename && heiss.some((x) => x.adresse === ev.filename)) fehler.push(String((ev.error && ev.error.message) || ev.message) + " (" + ev.filename.replace(basis.href, "").replace(/\?.*$/, "") + ":" + ev.lineno + ")"); // prettier-ignore
        };
        wurzel.addEventListener("error", fang);
        try {
            for (var x of heiss)
                if (x.modul) continue;
                else if (x.plan) klassischAnnehmen(x.plan);
                else await new Promise(function (ja) {
                    var el = doc.createElement("script");
                    el.src = x.adresse;
                    el.onload = ja;
                    el.onerror = function () {
                        fehler.push(x.datei + " lud nicht");
                        ja();
                    };
                    (doc.head || doc.documentElement).appendChild(el);
                });
        } finally {
            wurzel.removeEventListener("error", fang);
        }
        heiss.forEach(function (x, i) {
            if (fehler.length) return;
            if (x.modul) {
                if (!x.erklaert && !x.namenNeu) fehler.push(x.datei + ": das Modul erklärte sich im Lauf nicht und legte keinen Namen neu (" + x.namen.slice(0, 4).join(", ") + ") — nicht angekommen"); // prettier-ignore
            } else if (x.seite) {
                if (!x.erklaert) fehler.push(x.datei + ": die Seite erklärte sich im Lauf nicht (bruecke · studio · buehne) — nicht angekommen"); // prettier-ignore
            } else if (!wurzel[x.ns] || wurzel[x.ns] === alt[i]) fehler.push(x.datei + ": " + x.ns + " steht nicht neu — nicht angekommen");
        });
        if (fehler.length) {
            heiss.forEach(function (x, i) {
                if (x.ns) wurzel[x.ns] = alt[i];
            });
            lassFallen();
            return aus({ fehler: fehler.map((f) => "der neue Text — " + f + " — das alte Buch bleibt") });
        }
        // das Neue steht: das Alte fällt — die Bühnen, die das neue Laden ersetzte, und die Hörer, die das alte Laden legte
        if (lauf.neu.some((b) => b.eigen)) for (var Bo of Array.from(buehnen)) if (Bo.eigen && lauf.neu.indexOf(Bo) < 0) buehneWeg(Bo);
        // ein Modul bringt seinen Renderer mit (fluid: `buehne: { renderer }`): die alte fremde Bühne seines Laufs fällt samt Takt
        // (`setAnimationLoop`) und Leinwand — nie die Bühne des Stamms (`wirt`), nie eine, deren Renderer das Neue trägt
        var neuR = lauf.neu.map((b) => b.renderer);
        if (lauf.modul && lauf.neu.some((b) => !b.eigen)) for (var Bf of Array.from(buehnen)) if (!Bf.eigen && !Bf.wirt && lauf.neu.indexOf(Bf) < 0 && neuR.indexOf(Bf.renderer) < 0) buehneWeg(Bf, true); // prettier-ignore
        for (var xs of heiss)
            if ((xs.plan || xs.modul) && xs.el && xs.el.src) {
                var kp = new URL(xs.el.src, wurzel.location.href).pathname;
                hoererWeg(hoererJe.get(kp));
                hoererJe.set(kp, xs.hoerer);
            }
        faeden = faeden.filter((b) => buehnen.has(b));
        var leinwand = seiteEineLeinwand(eigeneVorher, Array.from(buehnen).filter(leinwandDerSeite).length, heiss.map((x) => x.datei).join(", ")); // prettier-ignore
        if (leinwand) console.error(leinwand);
        schritt("laden");
        var getauscht = stammGetauscht.concat(heiss.map((x) => ({ datei: x.datei, ns: x.ns }))).concat(nurFaden.map((x) => ({ datei: x, ns: null }))); // prettier-ignore
        var nsNeu = Array.from(new Set(heiss.map((x) => x.ns).filter(Boolean)));
        var buehneZeilen = [];
        try {
            // die Texte, die die Seite las, reisen in die Quelle der Bühne (`ersetze`) — der Faden liest dieselben Bytes wie die Seite
            var fadenTexte = heiss.map((x) => x.datei).concat(nurFaden).map((d) => [d, texte.get(d).text]);
            // DER FADEN LIEST NUR BÜCHER (studio14 7.12.): ein Tausch, der keine Zeile des Manifests trägt (die Seite selbst,
            // worlds/bild/bild.js), gebiert keinen Faden — bis hier fiel je Tausch der Seite der stehende Faden samt jedem Bau darin,
            // und das Buch der Welt kam neu (die Bühne stand nach 26,9 s statt nach ihrem Bau); der Vorbau danach baut in Raten
            var fadenLiest = zeilen.size > 0 || nurFaden.length > 0;
            for (var B of faeden) buehneZeilen.push(fadenLiest ? await B.tausch(nsNeu, Array.from(zeilen), fadenTexte) : B.seiteGetauscht());
        } catch (e) {
            return aus({ getauscht: getauscht, fehler: ["die Bühne nahm den Tausch nicht: " + ((e && e.message) || e)] });
        }
        schritt("buehne");
        // DAS STUDIO, DAS AN SEINEM PLATZ GETAUSCHT WURDE (`studioJe`), baut sein Werk erst JETZT — aus dem neuen Faden der Bühne; sein
        // Bau beim Laden der Seite lief im alten Faden, den `B.tausch` eben neu gebar („der Faden (getauscht) fällt“, Studio bild Zug 272)
        for (var Sx of studioJe.values()) if (Sx.nachTausch) Sx.nachTausch();
        // ein Tausch nur aus Seiten-Läufen ist seine eigene Annahme: die Seite erklärte sich eben neu
        if (!heiss.some((x) => !x.seite) && !nurFaden.length) return aus({ getauscht: getauscht, buehne: buehneZeilen, annahme: "der Seiten-Lauf — die Seite erklärte sich neu" }); // prettier-ignore
        try {
            await tauschAnnahme({ dateien: heiss.map((x) => x.datei), ns: nsNeu, kerne: Array.from(zeilen) });
        } catch (e) {
            return aus({ getauscht: getauscht, buehne: buehneZeilen, fehler: ["die Annahme der Seite warf: " + ((e && e.message) || e)] }); // prettier-ignore
        }
        schritt("annahme");
        return aus({ getauscht: getauscht, buehne: buehneZeilen });
    }

    // Ein Knopf, dessen Text das Wort ist (die Preset-Leisten der Studios): klicken, true; sonst false.
    function knopfMitText(wurzelEl, wort, sel) {
        var ks = (wurzelEl || doc).querySelectorAll(sel || "button");
        for (var i = 0; i < ks.length; i++)
            if ((ks[i].textContent || "").trim().toLowerCase() === wort) {
                ks[i].click();
                return true;
            }
        return false;
    }

    // DIE MATRIX-TAFEL (w11-leib): der Einblick in den Zustand des Kerns, den das Studio zeigt — EINE Anzeige-Schicht für jeden
    // Leib (das Körper-Studio und Tetrapoda lesen sie, beide gehen den Leib der Welt). Das Studio reicht `opt.lesen()` →
    // {glieder (Gelenke des Skeletts), art (Gangart), S (Fußweg), tast (Tastgrad), phasen [rad, je Fuß die Phase des Gang-
    // Gesetzes], fuesse [[x, z] Welt], namen, schwerpunkt [x, z], gier, meterJe} oder null (kein Kern-Gang). Ob ein Fuß steht,
    // sagt das Gesetz selbst (tetrapoda `gangFuss`: kein Hub = Stand); die Stützfläche ist die Hülle der stehenden Füße, ihr
    // Rand der kürzeste Abstand des Schwerpunkt-Lots zu ihr (+ innen, − außen). Die Tafel zeichnet im Rahmen des Leibs (vorn
    // = oben) und hält ihren letzten Stand (`stand()`) für die Linsen.
    function huelleKonvex(p) {
        if (p.length < 3) return p.slice();
        var q = p.slice().sort(function (a, b) {
            return a[0] - b[0] || a[1] - b[1];
        });
        var x = function (o, a, b) {
            return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        };
        var lo = [],
            hi = [];
        q.forEach(function (pt) {
            while (lo.length >= 2 && x(lo[lo.length - 2], lo[lo.length - 1], pt) <= 0) lo.pop();
            lo.push(pt);
        });
        q.slice().reverse().forEach(function (pt) {
            while (hi.length >= 2 && x(hi[hi.length - 2], hi[hi.length - 1], pt) <= 0) hi.pop();
            hi.push(pt);
        });
        return lo.slice(0, -1).concat(hi.slice(0, -1));
    }
    function stuetzRand(poly, c) {
        if (!poly.length) return null;
        var seg = function (a, b) {
            var dx = b[0] - a[0],
                dz = b[1] - a[1],
                l2 = dx * dx + dz * dz,
                u = l2 > 0 ? Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / l2)) : 0;
            return Math.hypot(c[0] - a[0] - u * dx, c[1] - a[1] - u * dz);
        };
        if (poly.length < 3) return -(poly.length === 1 ? Math.hypot(c[0] - poly[0][0], c[1] - poly[0][1]) : seg(poly[0], poly[1]));
        var d = Infinity,
            innen = true;
        for (var i = 0; i < poly.length; i++) {
            var a = poly[i],
                b = poly[(i + 1) % poly.length];
            d = Math.min(d, seg(a, b));
            if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) innen = false;
        }
        return innen ? d : -d;
    }
    function matrix(opt) {
        opt = opt || {};
        var box = el("div", "h-matrix");
        box.appendChild(el("div", "h-gruppe", "MATRIX · DER KERN-ZUSTAND"));
        var quelle = el("div", "h-matrix-quelle", opt.quelle || "");
        box.appendChild(quelle);
        var cv = doc.createElement("canvas");
        cv.width = cv.height = 160;
        cv.className = "h-matrix-bild";
        box.appendChild(cv);
        var text = el("div", "h-matrix-text", "…");
        box.appendChild(text);
        var letzter = null;
        function zeichne() {
            var z = opt.lesen ? opt.lesen() : null;
            var c = cv.getContext && cv.getContext("2d");
            if (c) c.clearRect(0, 0, cv.width, cv.height);
            if (!z) {
                letzter = null;
                text.textContent = opt.ohne || "kein Kern-Gang";
                return null;
            }
            var TC = wurzel.__tetrapodaCore;
            var stehen = z.phasen.map(function (ph) {
                return !(z.S > 0) || TC.gangFuss(ph, z.S, z.tast).hub === 0;
            });
            var poly = huelleKonvex(
                z.fuesse.filter(function (f, i) {
                    return stehen[i];
                })
            );
            var rand = stuetzRand(poly, z.schwerpunkt);
            var mj = z.meterJe > 0 ? z.meterJe : 1;
            letzter = { stehen: stehen, rand: rand === null ? null : rand * mj, flaeche: poly.length, art: z.art, glieder: z.glieder };
            if (c) {
                // der Rahmen des Leibs: das Schwerpunkt-Lot in der Mitte, vorn oben
                var g = z.gier || 0,
                    sn = Math.sin(g),
                    cs = Math.cos(g),
                    s0 = z.schwerpunkt;
                var rahmen = function (p) {
                    var dx = p[0] - s0[0],
                        dz = p[1] - s0[1];
                    return [dx * cs - dz * sn, dx * sn + dz * cs];
                };
                var fr = z.fuesse.map(rahmen),
                    weit = 1e-6;
                fr.forEach(function (p) {
                    weit = Math.max(weit, Math.abs(p[0]), Math.abs(p[1]));
                });
                var k = 62 / weit,
                    M = cv.width / 2;
                var px = function (p) {
                    return [M - p[0] * k, M - p[1] * k];
                };
                if (poly.length) {
                    c.beginPath();
                    poly.map(rahmen).forEach(function (p, i) {
                        var q = px(p);
                        if (i) c.lineTo(q[0], q[1]);
                        else c.moveTo(q[0], q[1]);
                    });
                    c.closePath();
                    c.fillStyle = rand !== null && rand >= 0 ? "rgba(90,200,140,0.25)" : "rgba(220,110,80,0.25)";
                    c.strokeStyle = rand !== null && rand >= 0 ? "#5ac88c" : "#dc6e50";
                    c.fill();
                    c.stroke();
                }
                fr.forEach(function (p, i) {
                    var q = px(p);
                    c.beginPath();
                    c.arc(q[0], q[1], 5, 0, 2 * Math.PI);
                    c.fillStyle = stehen[i] ? "#e8d8a8" : "rgba(232,216,168,0.25)";
                    c.fill();
                    // die Phase des Fußes als Zeiger (der Takt des Gesetzes)
                    var ph = z.phasen[i];
                    c.beginPath();
                    c.moveTo(q[0], q[1]);
                    c.lineTo(q[0] + 9 * Math.sin(ph), q[1] - 9 * Math.cos(ph));
                    c.strokeStyle = "#e8d8a8";
                    c.stroke();
                    if (z.namen && z.namen[i]) {
                        c.fillStyle = "#998866";
                        c.fillText(z.namen[i], q[0] + 7, q[1] + 3);
                    }
                });
                c.beginPath();
                c.arc(M, M, 3.5, 0, 2 * Math.PI);
                c.fillStyle = "#ffffff";
                c.fill();
            }
            text.textContent =
                "Skelett " + z.glieder + " Gelenke · " + (z.art || "stand") + " · Tastgrad " + (+z.tast).toFixed(2) + "\n" +
                "Stand " + stehen.map(function (s) {
                    return s ? "■" : "□";
                }).join("") + " · Schwerpunkt " + (rand === null ? "ohne Stützfläche" : (rand >= 0 ? "+" : "") + (rand * mj * 100).toFixed(1) + " cm " + (rand >= 0 ? "innen" : "außen"));
            return letzter;
        }
        if (opt.ziel) opt.ziel.appendChild(box);
        return {
            el: box,
            zeichne: zeichne,
            stand: function () {
                return letzter;
            },
        };
    }

    // DIE KUGEL DES BLICKS (w12-studio-buehne): der Orbit einer Studio-Bühne als Glied der EINEN Hülle — die Kamera kreist um
    // `target` (Links-Zug dreht, Rechts-Zug oder Strg/Umschalt schiebt, Rad und Zwei-Finger-Kneifen zoomen), gedämpft wie die
    // three-OrbitControls, deren Gestalt sie trägt (target · enabled · enableDamping · dampingFactor · minDistance · maxDistance ·
    // minPolarAngle · maxPolarAngle · update). `update()` liest die Lage der Kamera neu: wer die Kamera setzt, setzt den Orbit.
    // Die Engine der Welt (three r184, vendor/) trägt kein Addon — bis hierher lud jede r128-Bühne das OrbitControls der
    // terrain-Familie (worlds/terrain/lib/OrbitControls.js; mit three r128 gefallen, huelle8 8.12.).
    function kugel(kamera, dom) {
        const T = wurzel.THREE;
        const k = {
            target: new T.Vector3(),
            enabled: true,
            enableDamping: false,
            dampingFactor: 0.05,
            minDistance: 0,
            maxDistance: Infinity,
            minPolarAngle: 0,
            maxPolarAngle: Math.PI,
        };
        const off = new T.Vector3(),
            sph = new T.Spherical(),
            v = new T.Vector3(),
            schub = new T.Vector3(),
            finger = new Map();
        let [dTheta, dPhi, skala, zug, lx, ly, kneif] = [0, 0, 1, -1, 0, 0, 0];
        const mitte = () => {
            const [a, b] = [...finger.values()];
            return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) } : a;
        };
        dom.style.touchAction = "none";
        dom.addEventListener("contextmenu", (e) => e.preventDefault());
        dom.addEventListener("pointerdown", (e) => {
            if (!k.enabled) return;
            finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
            const m = mitte();
            [lx, ly, kneif] = [m.x, m.y, m.d || 0];
            zug = finger.size > 1 || e.button === 2 || e.ctrlKey || e.metaKey || e.shiftKey ? 2 : 0;
            if (dom.setPointerCapture) dom.setPointerCapture(e.pointerId);
        });
        dom.addEventListener("pointermove", (e) => {
            if (!finger.has(e.pointerId) || !k.enabled) return;
            finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
            const m = mitte();
            const [dx, dy] = [m.x - lx, m.y - ly];
            [lx, ly] = [m.x, m.y];
            if (m.d && kneif) skala *= kneif / m.d;
            kneif = m.d || 0;
            const h = dom.clientHeight || 1;
            if (zug === 0) {
                dTheta -= (2 * Math.PI * dx) / h;
                dPhi -= (2 * Math.PI * dy) / h;
            } else if (zug === 2) {
                // ein Pixel am Schirm = ein Pixel am Ziel
                const d = (2 * off.copy(kamera.position).sub(k.target).length() * Math.tan(((kamera.fov || 50) * Math.PI) / 360)) / h;
                schub.addScaledVector(v.setFromMatrixColumn(kamera.matrix, 0), -dx * d);
                schub.addScaledVector(v.setFromMatrixColumn(kamera.matrix, 1), dy * d);
            }
        });
        const los = (e) => {
            finger.delete(e.pointerId);
            if (!finger.size) return void (zug = -1);
            const m = mitte();
            [lx, ly, kneif, zug] = [m.x, m.y, m.d || 0, 0];
        };
        dom.addEventListener("pointerup", los);
        dom.addEventListener("pointercancel", los);
        dom.addEventListener(
            "wheel",
            (e) => {
                if (!k.enabled) return;
                e.preventDefault();
                skala *= e.deltaY > 0 ? 1 / 0.95 : 0.95;
            },
            { passive: false }
        );
        k.update = () => {
            off.copy(kamera.position).sub(k.target);
            sph.setFromVector3(off);
            const f = k.enableDamping ? k.dampingFactor : 1;
            sph.theta += dTheta * f;
            sph.phi = Math.max(k.minPolarAngle, Math.min(k.maxPolarAngle, sph.phi + dPhi * f));
            sph.makeSafe();
            sph.radius = Math.max(k.minDistance, Math.min(k.maxDistance, sph.radius * skala));
            k.target.addScaledVector(schub, f);
            kamera.position.copy(k.target).add(off.setFromSpherical(sph));
            kamera.lookAt(k.target);
            [dTheta, dPhi, skala] = [dTheta * (1 - f), dPhi * (1 - f), 1];
            schub.multiplyScalar(1 - f);
            return true;
        };
        return k;
    }

    // ── DIE EINE BÜHNE (w28-studio-welt, studios.K4 „Studio = Welt im Bild") ──────────────────────────────────────────────
    // Ein Studio ist ein MODUS DER WELT-ENGINE: unter seiner Seite zeichnet, was die Welt zeichnet — ihre Engine (three r184
    // WebGPU), ihr Licht an ihrer Uhr (welt-licht.js `buehne`) und ihr STOFF. Der Stoff der Welt ist Glied der Stamm-Klasse
    // (`_foundryBuildGroup` → `_foundryTreeMaterial`: Stein, Lack, Fell, Haar, Laub); bis hier gab es ihn nur, wo die ganze Welt
    // bootet — der Boot hängt als letzte Zeile an der Zone Ankunft (stamm/dirigent-ankunft.js), wer die Klasse lud, bekam die Welt
    // (81 s). Darum trug jedes Studio einen eigenen Stoff (r128-GLSL neben dem TSL der Welt), eine eigene Engine und ein eigenes
    // Licht. Die Bühne lädt den Stamm OHNE seine Ankunft: die EINE Liste der Seite der Welt (die Skript-Zeilen von index.html, mit
    // ihrem ?v=), jede Zone außer der Ankunft — die Klasse steht in ~0,4 s, kein Boot, keine Welt; `new AnazhRealm()` ist der Wirt
    // des Stoffs. Das Werk kommt vom Foundry-Faden (derselbe Start `_foundryStart` wie die Welt: build-asset(id, seed, lod, ov))
    // und geht durch `_foundryBuildGroup` des Wirts — die Lieferung, die die Welt zeichnet, in dem Stoff, in dem sie sie zeichnet.
    // GEMESSEN (13.11., Tor „kathedrale", Pose der Station studios.K4 gegen das Welt-Bild der Radeon, Bühne auf swiftshader):
    // r128 mit Labor-Licht und Labor-Stoff 94,7 % · Engine und Licht der Welt mit dem Stoff des Kerns 73,9 % · mit dem Stoff der
    // Welt 63,2 % · in der Stufe, die die Welt an der Pose zeichnet (L2), 52,7 %. Auf der Radeon (dieselbe Karte wie das Welt-Bild
    // 900c28e6, die Formel der Station nachgerechnet): Haus „viktorianisch" 97,9 → 8,3 % (der Boden an der Null des Werks), Tor
    // 94,7 → 43,9 %, Klinge 52,8 → 52,8 % (ihr Rest ist der Spiegel-Pass der Welt, den die Bühne nicht trägt).
    // OFFEN beim Namen: kein Studio ruft `werk` (portale · fachwerk · terrain · koerperstudio · tetrapoda zeichnen r128); `werk` setzt
    // Rad-Ecken und Tür-Flügel nicht (die Welt setzt sie im Flatten, stamm/studio-gestalt.js: der Wagen steht auf dem Rad der Ecke 0).
    //   buehne(o) → B   o: { szene, renderer (sonst baut sie ihn), sonne (sonst baut sie sie), ziel (DOM, Vorgabe body), leicht,
    //                        uhr (Vorgabe ?uhr= der Seite, sonst Mittag; die Heimat geht vor), sonnenWeite (m), nachVorbau(),
    //                        nachHeimat({ saat }) }
    //     B.steht           Zusage: das Licht der Welt liegt (Belichtung) — vorher zeichnet die Bühne nichts
    //     B.bild(K)         EIN Bild durch das EINE Tor: der Vorbau (kein Bild wartet auf einen synchronen Pipeline-Bau), die Treue
    //                       (`buehneZeichnet`: unter dem Licht der Welt allein, sonst laut), die Leine der GPU; false = nächsten Takt
    //     B.uhr(u)          die Uhr der Welt (0..1) — Streiflicht, Vormittag, Mittag; die Nacht bricht laut (welt-licht)
    //     B.heimat(h)       die Bühne nimmt die Welt (E2, `heimat`): Himmel, Uhr (`welt`, in der Nacht die nächste Stunde des Tags), Saat
    //     B.nackt(an)       das Werk in der 18-%-Karte (die Form allein im Licht)
    //     B.werk(w)         Zusage der Gestalt { preset, seed, lod, ov } wie die Welt sie zeichnet (Faden + Stoff des Wirts)
    //     B.leiste(ziel)    die schmale Zeile der Bühne: Früh · Mittag · Spät · Nackt
    const ANKUNFT = /(^|\/)stamm\/dirigent-ankunft\.js$/;
    let engineZusage = null;
    const weltBasis = () => new URL("../../", HIER).href;
    const stammKlasse = () => (typeof AnazhRealm === "function" ? AnazhRealm : null); // eslint-disable-line no-undef
    // die Seite der Welt, EINMAL geholt: ihre Skript-Zeilen sind die EINE Liste (Import-Karte, Bootstrap, Kerne, Zonen des Stamms)
    let seiteZusage = null;
    const weltSeite = () =>
        seiteZusage ||
        (seiteZusage = fetch(weltBasis() + "index.html").then((a) => {
            if (!a.ok) throw new Error("DIE BÜHNE: die Seite der Welt antwortet " + a.status);
            return a.text();
        }));
    // DIE ENGINE DER WELT in einer Seite, die nur die Hülle trägt (der Werk-Blick): die Import-Karte und der Bootstrap der Welt
    // (three r184 WebGPU, window.THREE) aus der EINEN Liste — die Karte steht, bevor das erste Modul lädt
    let threeZusage = null;
    function weltThree() {
        if (wurzel.THREE) return Promise.resolve(wurzel.THREE);
        if (threeZusage) return threeZusage;
        const basis = weltBasis();
        threeZusage = weltSeite().then((html) => {
            const karte = /<script type="importmap">([\s\S]*?)<\/script>/.exec(html);
            const boot = /<script type="module" src="(vendor\/three-bootstrap\.js[^"]*)"><\/script>/.exec(html);
            if (!karte || !boot) throw new Error("DIE BÜHNE: die Seite der Welt nennt Import-Karte und Bootstrap nicht");
            const k = JSON.parse(karte[1]);
            for (const n in k.imports) k.imports[n] = new URL(k.imports[n], basis).href;
            doc.head.appendChild(Object.assign(doc.createElement("script"), { type: "importmap", textContent: JSON.stringify(k) }));
            return new Promise((ok, bruch) => {
                const s = Object.assign(doc.createElement("script"), { type: "module", src: basis + boot[1] });
                s.onload = () => (wurzel.THREE ? ok(wurzel.THREE) : bruch(new Error("DIE BÜHNE: der Bootstrap der Welt reicht THREE nicht")));
                s.onerror = () => bruch(new Error("DIE BÜHNE: der Bootstrap der Welt lädt nicht"));
                doc.head.appendChild(s);
            });
        });
        return threeZusage;
    }
    function weltEngine() {
        if (engineZusage) return engineZusage;
        const basis = weltBasis();
        engineZusage = weltSeite()
            .then((html) => {
                const zeilen = [...html.matchAll(/<script src="([^"?:]+\.js)(\?[^"]*)?"(?: defer)?><\/script>/g)];
                const liste = zeilen.map((m) => ({ pfad: m[1], v: m[2] || "" }));
                if (!liste.some((z) => ANKUNFT.test(z.pfad)) || !liste.some((z) => /^stamm\/dirigent-kern\.js$/.test(z.pfad)))
                    throw new Error("DIE BÜHNE: die Seite der Welt nennt die Zonen des Stamms nicht");
                const da = new Set([...doc.querySelectorAll("script[src]")].map((s) => new URL(s.src).pathname));
                const fehlt = liste.filter(
                    (z) => !ANKUNFT.test(z.pfad) && !/^worlds\//.test(z.pfad) && !da.has(new URL(z.pfad, basis).pathname)
                );
                // alle zugleich geholt, in der Reihe der Seite der Welt gelaufen (`async = false`)
                return Promise.all(
                    fehlt.map(
                        (z) =>
                            new Promise((ok, bruch) => {
                                const s = doc.createElement("script");
                                s.src = basis + z.pfad + z.v;
                                s.async = false;
                                s.onload = ok;
                                s.onerror = () => bruch(new Error("DIE BÜHNE: " + z.pfad + " lädt nicht"));
                                doc.head.appendChild(s);
                            })
                    )
                );
            })
            .then(() => {
                const A = stammKlasse();
                if (!A || !wurzel.__weltLicht) throw new Error("DIE BÜHNE: der Stamm der Welt steht nicht (Klasse oder Licht fehlt)");
                return A;
            });
        return engineZusage;
    }
    const fadenFn = (m) => {
        const q = m.toString();
        return q.startsWith("async ") ? "async function " + q.slice(6) : "function " + q;
    };
    const fadenBlob = (text) => URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
    // DIE QUELLE DER BÜHNE BLEIBT (studio 6, 6.12.; der Weg der Welt: `kernTausch` reicht der Quelle den neuen Text mit `ersetze`, und
    // der neue Faden entsteht aus ihr, `_studioFaedenTausch`): EIN Faden der Quelle je Bühne (`_quelleFaden`), er hält jede Datei des
    // Starts als Blob; ein Tausch ersetzt dort nur die getauschten Texte (`B.tausch`), und der neue Faden liest alles andere aus ihrem
    // Gedächtnis. Bis hier gebar jeder Tausch auch die Quelle neu, und sie holte Manifest, jeden Kern und die Engine samt Modulen
    // wieder synchron über das Netz (fachwerk: `B.tausch` 680–920 ms).
    //   frage(msg, transfer) → Promise der Antwort (`nr`), ein `fehler` der Quelle bricht sie beim Namen
    function weltQuelle(A) {
        const w = new Worker(fadenBlob(`(${fadenFn(A._quelleFaden)})(${fadenFn(A._foundryQuelle)}, ${fadenFn(A._modulImporte)});`), {
            name: "quelle",
        });
        const offen = new Map();
        let [nr, tot] = [0, null];
        w.onmessage = (ev) => {
            const m = ev.data;
            const p = m && offen.get(m.nr);
            if (!p) return;
            offen.delete(m.nr);
            if (m.fehler) p.nein(new Error(m.fehler));
            else p.ok(m);
        };
        w.onerror = (ev) => {
            tot = new Error((ev && ev.message) || "Boot-Fehler");
            for (const p of offen.values()) p.nein(tot);
            offen.clear();
        };
        return {
            frage: (msg, transfer) =>
                tot
                    ? Promise.reject(tot)
                    : new Promise((ok, nein) => {
                          const n = ++nr;
                          offen.set(n, { ok, nein });
                          w.postMessage(Object.assign({ nr: n }, msg), transfer || []);
                      }),
        };
    }
    // DER FADEN DER BÜHNE: derselbe Start wie die Welt (`_foundryStart` der Klasse, ihr EINER Abruf und die EINE Quelle), ohne
    // Transport-Schale und Platte (ein Regler-Bau ist ein Unikat) — `bau(w)` schickt build-asset und gibt die Lieferung roh.
    // DER VORBAU (studio 6, 6.12.; Band: Flutter Hot Reload baut nach dem Tausch sofort den stehenden Baum neu, ohne dass die Seite
    // fragt — docs.flutter.dev/tools/hot-reload): `vorbau(w)` schickt den Bau des stehenden Werks, sobald der Faden geboren ist — er
    // rechnet, während die Seite ihr Buch bindet und annimmt; fragt die Annahme dasselbe Werk (`bau` mit gleichem Schlüssel), nimmt
    // sie diese Lieferung, sonst baut der Faden wie gefragt
    function weltFaden(A, quelle) {
        const karte = doc.querySelector('script[type="importmap"]');
        const module = {};
        for (const [n, u] of Object.entries(karte ? JSON.parse(karte.textContent).imports || {} : {}))
            module[n] = new URL(u, wurzel.location.href).href;
        const start = { v: "?v=" + A.VERSION, base: weltBasis(), module };
        const fn = fadenFn;
        const blob = fadenBlob;
        const faden = new Worker(
            blob(
                `(${fn(A._foundryStart)})(${JSON.stringify(start)}, function () {}, null, null, ${fn(A._foundryHole)}, ${fn(A._modulImporte)});`
            ),
            { name: "buch" }
        );
        const kanal = new MessageChannel();
        faden.postMessage({ type: "quelle-port", port: kanal.port2 }, [kanal.port2]);
        const offen = new Map();
        let [nr, bereit, bruch, buchKam] = [1];
        const steht = new Promise((ok, nein) => ([bereit, bruch] = [ok, nein]));
        // DAS BUCH DER WELT: der Faden heißt „buch" und schickt es mit seiner Geburt (foundry-bruecke.js: Rezepte, Regler-Zeilen,
        // Art-Gesetz, Wahrnehmung) — die EINE Liste jedes Rezepts jeder Art, dieselbe, die die Welt ingestiert
        const buch = new Promise((ok) => (buchKam = ok));
        const faellt = (wer) => (ev) => {
            const e = new Error("DIE BÜHNE: " + wer + " fällt — " + ((ev && (ev.message || (ev.data && ev.data.fehler))) || "Boot-Fehler"));
            bruch(e);
            for (const p of offen.values()) p.nein(e);
            offen.clear();
        };
        quelle.frage({ type: "foundry", b: start, ports: [kanal.port1] }, [kanal.port1]).catch(faellt("die Quelle des Fadens"));
        faden.onerror = faellt("der Foundry-Faden");
        faden.onmessage = (ev) => {
            const m = ev.data;
            if (!m || typeof m !== "object") return;
            if (m.type === "ready" && m.world === "terrain") bereit();
            if (m.type === "book") buchKam(m);
            const p = offen.get(m.reqId);
            if (p) offen.delete(m.reqId), p.ok(m);
        };
        const roh = (w) =>
            steht.then(
                () =>
                    new Promise((ok, nein) => {
                        const reqId = "b" + nr++;
                        offen.set(reqId, { ok, nein });
                        faden.postMessage({ reqId, type: "build-asset", presetId: w.preset, seed: w.seed, lod: w.lod | 0, ov: w.ov || null });
                    })
            );
        const schluessel = (w) => JSON.stringify([w.preset, w.seed, w.lod | 0, w.ov || null]);
        let vorweg = null;
        return {
            buch: Promise.race([buch, steht.then(() => buch)]),
            // der Faden geht (der Tausch der Bühne gebiert ihn neu, die Quelle bleibt): jeder offene Bau bricht beim Namen, nie still
            ende: () => {
                faden.terminate();
                faellt("der Faden (getauscht)")({ message: "ein Tausch gebar ihn neu" });
            },
            bau: (w) => {
                const v = vorweg;
                vorweg = null;
                return v && v.schluessel === schluessel(w) ? v.lieferung : roh(w);
            },
            vorbau: (w) => {
                vorweg = { schluessel: schluessel(w), lieferung: roh(w) };
                vorweg.lieferung.catch(() => {}); // ein Vorbau, den niemand fragt, bricht nie laut
            },
        };
    }
    const VORBAU_RATEN_MS = 30000; // so lange zeichnet der Vorbau einer Bühne mit dem Renderer der Welt, bis kein Bau mehr wartet
    // DIE STUNDEN EINER BAHN: Früh und Spät, wo die Sonne `hoehe` Grad (Vorgabe 15°) über dem Horizont steht — die Bahn der Bühne
    // (`himmelBahn`) oder die der Welt (`_sonnenBahn`). (A246) Die Stunde IST der Durchgang der Bahn durch die Höhe, linear zwischen
    // zwei Stufen (1/1440 Tag, < 0,1° Höhe): bis hier galt nur der helle Tag der Tag-Achse (daemmerung 1 erst ab 10°, welt-licht
    // GRENZGROESSE), und jede Einstellung mit tieferer Sonne stand auf 10° (eine 6°-Sonne 4,1° über ihrer Sonne)
    function tagStunden(L, bahn, hoehe) {
        const ziel = hoehe == null ? 15 : hoehe;
        const grad = (u) => (Math.asin(Math.max(-1, Math.min(1, L.sonnenRichtung(L.sonnenWinkel(u), bahn)[1]))) * 180) / Math.PI;
        let frueh, spaet; // prettier-ignore
        for (let i = 0, h0 = grad(0); i < 1440; i++) {
            const h1 = grad((i + 1) / 1440);
            if (h0 !== h1 && (h0 - ziel) * (h1 - ziel) <= 0) {
                const u = (i + (ziel - h0) / (h1 - h0)) / 1440;
                if (h1 > h0 && frueh == null) frueh = u;
                if (h1 < h0) spaet = u;
            }
            h0 = h1;
        }
        return { frueh, mittag: 0.5, spaet };
    }
    // DIE ZEILE DER BÜHNE — EIN BAU FÜR JEDEN WIRT (huelle10 8.12., Schöpfer 7.12. ≈ 22:20: „welche regler nur in gewissen studios
    // definiert, für andere bereiche noch nicht, heben wir alle aufs selbe niveau“): Uhr (Früh · Mittag · Spät · Welt), Wetter (die fünf
    // Wörter der Welt), Jahr (die Mitte jeder Jahreszeit) und Nackt — dieselben Knöpfe über der EINEN Bühne (`B.leiste`), über der Welt
    // selbst und über einem eigenen Zeichner (`zeileFach`); nur der Wirt H rechnet: { stunden, uhr, uhrIst, weltStunde?, wetter,
    // wetterIst, jahr, jahrIst, nackt?, istNackt?, steht() }, je Fach nur, was er trägt (`liest`, ohne: alle). Bis huelle10 baute
    // `B.leiste` die Knöpfe allein — ein Studio mit eigenem Zeichner (fluid, flur, gelaende, klang, skeleton, translated) stand ohne sie.
    // Je Wort: das Wort der Welt (stamm `WEATHER_INTENSITY`), sein Text, die Zeile des Gesetzes (phyto-core `WX_GESETZ`, dieselbe
    // Zuordnung wie stamm `WETTER_ZEILE`), der Titel.
    const ZEILE_WETTER = [
        ["sunny", "Klar", "klar", "klar — Decke 0,12 (≈ 1 Okta), volle Sonne"],
        ["cloudy", "Bewölkt", "bewoelkt", "bewölkt — die Decke der Welt, gedämpfte Sonne"],
        ["foggy", "Nebel", "nebel", "Nebel — die Luft der Welt dicht, die Sonne im Dunst"],
        ["rainy", "Regen", "regen", "Regen — Decke 0,90 (≈ 7 Okta), jeder Stoff nass"],
        ["stormy", "Sturm", "sturm", "Sturm — die Decke geschlossen, der Regen der Sturm-Zeile"],
    ];
    // die Mitte jeder Jahreszeit (stamm `setSeason`: 0,125 · 0,375 · 0,625 · 0,875)
    const ZEILE_JAHR = [
        ["fruehling", "Frühling", 0.125],
        ["sommer", "Sommer", 0.375],
        ["herbst", "Herbst", 0.625],
        ["winter", "Winter", 0.875],
    ];
    const jahrWort = (j) => (Number.isFinite(j) ? ZEILE_JAHR[Math.floor((((j % 1) + 1) % 1) * 4) % 4][0] : null);
    function leisteBauen(ziel, H, beiWechsel, liest) {
        const traegt = (f) => !liest || liest.includes(f);
        const z = el("div", "h-sitzung h-buehne");
        const knoepfe = {};
        const hhmm = (u) => {
            const m = Math.round((((u % 1) + 1) % 1) * 1440) % 1440;
            return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
        };
        const marke = () => {
            const st = knoepfe.frueh ? H.stunden() : {};
            const [u, w, jz] = [H.uhrIst ? H.uhrIst() : null, H.wetterIst ? H.wetterIst() : null, jahrWort(H.jahrIst ? H.jahrIst() : null)];
            for (const id in knoepfe) {
                const k = knoepfe[id];
                const an = id === "nackt" ? H.istNackt() : k.dataset.grund ? H.grundIst().wahl === k.dataset.grund : k.dataset.wetter ? id === w : k.dataset.jahr ? id === jz : id in st && Math.abs(st[id] - u) < 1e-6;
                k.style.borderColor = an ? "var(--h-akzent)" : "";
            }
        };
        const knopf = (id, text, titel, tat) => {
            const k = (knoepfe[id] = el("button", "h-knopf", text));
            k.title = titel;
            k.onclick = () => Promise.resolve(tat()).then(() => (marke(), beiWechsel && beiWechsel()));
            z.appendChild(k);
            return k;
        };
        if (traegt("uhr")) {
            knopf("frueh", "Früh", "Streiflicht des Morgens (die Sonne 15° über dem Horizont)", () => H.uhr(H.stunden().frueh)).dataset.buehne = "frueh";
            knopf("mittag", "Mittag", "der Mittag der Welt", () => H.uhr(0.5)).dataset.buehne = "mittag";
            knopf("spaet", "Spät", "Streiflicht des Abends (die Sonne 15° über dem Horizont)", () => H.uhr(H.stunden().spaet)).dataset.buehne = "spaet";
            // DIE STUNDE DER WELT (E2): der Knopf steht, sobald die Heimat eine Uhr reichte; sein Titel nennt die Stunde der Welt und,
            // steht sie in der Nacht, die Stunde des Tags, die die Bühne statt ihrer zeigt
            if (H.weltStunde) knopf("welt", "Welt", "die Stunde der Welt", () => H.uhr(H.stunden().welt)).dataset.buehne = "welt";
        }
        // DAS FACH WETTER: die fünf Wörter der Welt, in jedem Studio dieselben
        if (traegt("wetter"))
            for (const [wort, text, , titel] of ZEILE_WETTER) {
                const k = knopf(wort, text, titel + " (das Wetter der Welt: Decke, Licht, Luft und Nässe aus ihrem Gesetz)", () => H.wetter(wort));
                k.dataset.wetter = wort;
            }
        // DAS FACH JAHR: die Mitte jeder Jahreszeit, in jedem Studio dieselbe
        if (traegt("jahr"))
            for (const [id, text, phase] of ZEILE_JAHR) {
                const k = knopf(id, text, "die Mitte des " + text + "s (Phase " + phase + " — Laub, Blüte, Halm und Schnee aus dem Jahr der Welt)", () => H.jahr(phase));
                k.dataset.jahr = id;
            }
        // DAS FACH GRUND (A123): die Skala von REAL (die Erde der Welt aus ihrem Gesetz) bis MATRIX (das Raster); der aktive Knopf
        // noch einmal gedrückt gibt den Grund der Stelle zurück. Feuchte und Bewuchs sind Regler der Erde (`grundDerWahl`).
        if (H.grund && traegt("grund")) {
            const titel = { real: "die Erde der Welt aus ihrem Gesetz (Klima, Feuchte, Bewuchs)", pflaster: "das Pflaster (porta Kopfstein)", fliese: "die Fliese (hellbraun, Albedo 0,24)", matrix: "das neutrale Raster der 18-%-Karte (Linien je Meter)" }; // prettier-ignore
            for (const w of GRUND_WAHL) {
                const k = knopf("grund-" + w, w[0].toUpperCase() + w.slice(1), "der Grund: " + titel[w], () => H.grund(H.grundIst().wahl === w ? null : w));
                k.dataset.grund = w;
            }
            for (const [r, text] of [["feuchte", "Feuchte"], ["bewuchs", "Bewuchs"]]) {
                const s = el("input", "h-regler");
                Object.assign(s, { type: "range", min: 0, max: 1, step: 0.05, title: "der Grund: " + text + " der Erde (0 … 1)" });
                s.value = H.grundIst().regler[r] || 0;
                s.dataset.grundRegler = r;
                s.style.width = "4.5em";
                s.oninput = () => (H.grund(H.grundIst().wahl || "real", { [r]: +s.value }), marke());
                z.appendChild(s);
            }
        }
        if (H.nackt) knopf("nackt", "Nackt", "die Form allein: jedes Teil in der 18-%-Karte", () => H.nackt(!H.istNackt())).dataset.buehne = "nackt";
        const weltKnopf = () => {
            if (!knoepfe.welt) return;
            const w = H.weltStunde();
            knoepfe.welt.style.display = w ? "" : "none";
            if (w)
                knoepfe.welt.title =
                    Math.abs(w.welt - w.buehne) < 1e-6
                        ? "die Stunde der Welt (" + hhmm(w.welt) + ")"
                        : "die Welt steht in der Nacht (" + hhmm(w.welt) + ") — die Bühne zeigt die nächste Stunde des Tags (" + hhmm(w.buehne) + ")";
        };
        ziel.appendChild(z);
        if (knoepfe.welt) knoepfe.welt.style.display = "none";
        const neu = () => Promise.resolve(H.steht()).then(() => (weltKnopf(), marke()));
        neu();
        return { z, neu };
    }
    // DIE ZEILE AM EIGENEN ZEICHNER (huelle10 8.12.): ein Studio, das selbst zeichnet (`buehne:` in seiner Erklärung), erklärt seine
    // Zeile mit `zeile: { liest, bei?, ort?, ohne? }` — EIN Weg der Hülle (die Knöpfe aus `leisteBauen`), drei Wirte:
    //  · die Bühne der Hülle in eigener Hand (`buehne` trägt `leiste`, translated): ihre Zeile, ihr Wirt rechnet wie über jedem Studio;
    //  · die Welt selbst (`buehne.welt`, gelaende): ihre EINEN Schreiber — `setTimeOfDay`, `_setWeather` (Quelle human: das Wort des
    //    Spielers steht), `setSeason` —, das Bild darunter ist die Welt;
    //  · eine Leinwand (flur, klang, fluid): der Stand aus den Gesetzen der Kerne — die Zeile des Worts (phyto-core `WX_GESETZ`) mit
    //    ihrem Licht (`WX_LICHT`: das ganze Licht sockel + sonne·sun, die direkte Sonne (1 − grey)^direktHoch, das Ergrauen
    //    himmelGrau·grey), die Phase des Jahrs und — lädt die Seite das Licht der Welt (welt-licht) — die Uhr an der Bahn der Bühne
    //    (`BUEHNE_BAHN`): die Höhe der Sonne (sin) und die EINE Tag-Achse (`tagAchse`: nacht, daemmerung), dieselbe wie die Welt.
    // `bei(stand)` ruft der Zeichner nach jedem Knopf und einmal am Anfang: { uhr: { u, hoehe, nacht, daemmerung, hell } | Zahl der Welt,
    // wetter: { wort, zeile, fog, sun, grey, wind, rain, licht, direkt, grau }, jahr: { phase, wort } }.
    // JEDES FACH DER ZEILE IST GELESEN ODER BEGRÜNDET (huelle11 8.12., Schöpfer 7.12. ≈ 22:20: „welche regler nur in gewissen studios
    // definiert, für andere bereiche noch nicht, heben wir alle aufs selbe niveau“): ein Fach, das der Zeichner nicht liest, nennt
    // seinen Grund (`ohne: { uhr: "…" }`), ein Studio ohne jede Zeile nennt ihn ganz (`zeile: { ohne: "…" }`); ein Fach ohne beides
    // und ein Grund, der nur sagt, dass ein Leser FEHLT (der Leser steht im Kern, das Studio liest ihn nicht), brechen beim Namen —
    // bis huelle11 standen klang („ein Leser im Studio fehlt“, obwohl klang-core MUSIK.schicht Regen, Sturm und Nacht trägt) und
    // fluid (der Strom „ohne Himmel“, Wasser liegt in der Welt unter Licht, Regen und Wind) so außerhalb. Die Tafel aller Fächer ×
    // Studios liest dieselbe Erklärung (`erklaerungLesen`, `tafel`). Die Zeile steht vor dem Ort der Regler (`regler.ort`), sonst an `ort`.
    const ZEILE_FAECHER = ["uhr", "wetter", "jahr"];
    const GRUND_FEHLT = /\bfehlt\b|\bfehlen\b|kein Leser im Studio|noch nicht gelesen/i;
    function grundPruefen(welt, fach, g) {
        if (typeof g !== "string" || g.length < 20) throw new Error("DIE ZEILE: " + welt + " liest das Fach „" + fach + "“ nicht und nennt keinen Grund (`ohne: { " + fach + ": \"…\" }`, ≥ 20 Zeichen)");
        if (GRUND_FEHLT.test(g)) throw new Error("DIE ZEILE: " + welt + " — „" + g.slice(0, 80) + "…“ ist kein Grund: hat das Fach " + fach + " einen Leser im Kern, liest ihn das Studio (`liest`)");
    }
    function zeileFach(o, S) {
        const Z = o.zeile,
            b = o.buehne;
        if (!Z.liest) {
            if (typeof Z.ohne !== "string" || !Z.ohne) throw new Error("DIE ZEILE: " + o.welt + " erklärt weder `liest` noch einen Grund `ohne`");
            for (const f of ZEILE_FAECHER) grundPruefen(o.welt, f, Z.ohne);
            return { ohne: Z.ohne };
        }
        for (const f of ZEILE_FAECHER) if (!Z.liest.includes(f)) grundPruefen(o.welt, f, Z.ohne && Z.ohne[f]);
        let ort = Z.ort;
        const vor = o.regler && o.regler.ort;
        if (ort) for (const alt of ort.querySelectorAll(":scope > .h-buehne")) alt.remove(); // eine neue Erklärung legt ihre Zeile neu
        else {
            if (!vor || !vor.parentNode) throw new Error("DIE ZEILE: " + o.welt + " nennt weder `zeile.ort` noch den Ort seiner Regler");
            ort = vor.previousElementSibling && vor.previousElementSibling.classList.contains("h-zeile") ? vor.previousElementSibling : el("div", "h-zeile");
            ort.textContent = ""; // ein Tausch der Seite baut die Zeile an derselben Stelle neu
            vor.parentNode.insertBefore(ort, vor);
        }
        const T = { ort, liest: Z.liest };
        const bei = () => Z.bei && Z.bei(T.stand());
        if (typeof b.leiste === "function") {
            // 1 DIE BÜHNE DER HÜLLE: ihre Zeile, ihr Wirt
            T.stand = () => ({ wetter: b.wetterIst(), jahr: b.jahrIst() });
            b.leiste(ort, bei, Z.liest);
            return T;
        }
        let H;
        if (b.welt) {
            // 2 DIE WELT: ihre Schreiber, ihr Bild
            const W = b.welt,
                L = wurzel.__weltLicht;
            H = {
                stunden: () => tagStunden(L, W._sonnenBahn()),
                uhr: (u) => W.setTimeOfDay(u, "regler"),
                uhrIst: () => W.state.timeOfDay,
                wetter: (w) => W._setWeather(w, "human"),
                wetterIst: () => W.state.weather,
                jahr: (p) => W.setSeason(jahrWort(p)),
                jahrIst: () => W.state.seasonPhase,
                steht: () => null,
            };
            T.stand = () => ({ uhr: W.state.timeOfDay, wetter: W.state.weather, jahr: W.state.seasonPhase });
        } else {
            // 3 DIE LEINWAND: der Stand aus den Gesetzen der Kerne
            const L = wurzel.__weltLicht;
            if (Z.liest.includes("uhr") && !(L && L.BUEHNE_BAHN && L.tagAchse))
                throw new Error("DIE ZEILE: " + o.welt + " liest die Uhr an der Bahn der Bühne (welt-licht BUEHNE_BAHN, tagAchse) — die Seite lädt das Licht der Welt nicht");
            const P = wurzel.__phytoCore;
            if (!P || !P.WX_GESETZ || !P.WX_LICHT) throw new Error("DIE ZEILE: " + o.welt + " liest das Wetter der Welt aus phyto-core (WX_GESETZ, WX_LICHT) — die Seite lädt den Kern nicht");
            const frage = new URLSearchParams(wurzel.location.search);
            const nachWort = Object.fromEntries(ZEILE_WETTER.map((x) => [x[0], x[2]]));
            const zuWort = Object.fromEntries(ZEILE_WETTER.map((x) => [x[2], x[0]]));
            let wort = frage.has("wetter") ? zuWort[frage.get("wetter")] || frage.get("wetter") : "sunny";
            let jahr = frage.has("jahr") && Number.isFinite(+frage.get("jahr")) ? +frage.get("jahr") : 0.375;
            if (!nachWort[wort]) throw new Error("DIE ZEILE: kein Wetter der Welt „" + wort + "“ — " + Object.keys(nachWort).join(" · "));
            H = {
                wetter: (w) => (wort = w),
                wetterIst: () => wort,
                jahr: (p) => (jahr = p),
                jahrIst: () => jahr,
                steht: () => null,
            };
            // die Uhr der Leinwand: die Bahn der Bühne (dieselbe wie über jedem Studio ohne Heimat), Früh und Spät am Streiflicht
            let uhr = null;
            if (Z.liest.includes("uhr")) {
                const st = tagStunden(L, L.BUEHNE_BAHN);
                uhr = frage.has("uhr") ? (st[frage.get("uhr")] != null ? st[frage.get("uhr")] : +frage.get("uhr")) : st.frueh;
                if (!(uhr >= 0 && uhr <= 1)) throw new Error("DIE ZEILE: die Uhr ist eine Zahl 0..1 oder frueh · mittag · spaet, nie " + frage.get("uhr"));
                Object.assign(H, { stunden: () => tagStunden(L, L.BUEHNE_BAHN), uhr: (u) => (uhr = u), uhrIst: () => uhr });
            }
            const uhrStand = () => {
                if (uhr == null) return null;
                const e = L.sonnenRichtung(L.sonnenWinkel(uhr), L.BUEHNE_BAHN)[1];
                const a = L.tagAchse(e);
                return { u: uhr, hoehe: e, nacht: a.nacht, daemmerung: a.daemmerung, hell: a.hell };
            };
            T.stand = () => {
                const r = P.WX_GESETZ[nachWort[wort]],
                    WL = P.WX_LICHT;
                return {
                    uhr: uhrStand(),
                    wetter: Object.assign({ wort, zeile: nachWort[wort] }, r, { licht: WL.sockel + WL.sonne * r.sun, direkt: Math.pow(1 - r.grey, WL.direktHoch), grau: WL.himmelGrau * r.grey }),
                    jahr: { phase: jahr, wort: jahrWort(jahr) },
                };
            };
        }
        T.neu = leisteBauen(ort, H, bei, Z.liest).neu;
        bei();
        return T;
    }
    // DER DURCHLASS DER KRONE (A89, GLIED D7/Luft): jeder Sonnenfleck unter dem Laub ist das Lochkamera-Bild der Sonne, ein Kreis
    // vom Durchmesser h/108 senkrecht zur Sonne (Grebe-Ellis & Quick 2026, Am. J. Phys. 94: Sonne 0,533°); die Maske liegt im Raum
    // der Sonne, so streckt die Fläche ihn um 1/sin des Einfalls. EIN Faktor der Sonne, `an` 0 lässt ihn genau 1 (byte-gleich).
    function goboDerSonne(T, sonne) {
        const L = T.TSL;
        if (!L || !L.uniform || !sonne.isDirectionalLight) return null;
        const farbe = new T.Color(),
            zu = new T.Vector3(0, 1, 0);
        const G = { an: L.uniform(0), zelle: L.uniform(0.3), hoch: L.uniform(new T.Vector2(2, 24)), dicht: L.uniform(0.5), kreis: L.uniform(1 / 216), saat: L.uniform(0) }; // prettier-ignore
        const licht = L.uniform(farbe).onRenderUpdate(() => farbe.copy(sonne.color).multiplyScalar(sonne.intensity));
        const richtung = L.uniform(zu).onRenderUpdate(() => zu.subVectors(sonne.position, sonne.target.position).normalize());
        const hash = (c, k) => L.fract(L.sin(L.dot(c, k)).mul(43758.5453));
        const fleck = L.Fn(() => {
            const d = L.normalize(richtung);
            const u = L.normalize(L.cross(L.abs(d.y).greaterThan(0.99).select(L.vec3(1, 0, 0), L.vec3(0, 1, 0)), d));
            const q = L.vec2(L.dot(L.positionWorld, u), L.dot(L.positionWorld, L.cross(d, u))).div(G.zelle);
            const c = L.floor(q).add(G.saat);
            const [h1, h2, h3, h4] = [L.vec2(127.1, 311.7), L.vec2(269.5, 183.3), L.vec2(419.2, 371.9), L.vec2(83.7, 157.3)].map((k) => hash(c, k));
            const r = L.mix(G.hoch.x, G.hoch.y, h1.mul(h1)).mul(G.kreis).div(G.zelle); // Halbmesser in Zellen: h/216
            const a = L.length(L.fract(q).sub(L.vec2(h2, h3).mul(r.mul(-2).add(1)).add(r)));
            return L.smoothstep(r.mul(0.55), r, a).oneMinus().mul(L.step(h4, G.dicht));
        });
        sonne.colorNode = G.an.greaterThan(0.5).select(licht.mul(fleck()), licht);
        G.stand = () => {
            const [a, b] = [G.hoch.value.x, G.hoch.value.y],
                h2 = a * a + (2 * a * (b - a)) / 3 + ((b - a) * (b - a)) / 5;
            return { an: G.an.value, dJeH: 2 * G.kreis.value, hoch: [a, b], zelle: G.zelle.value, anteil: (G.dicht.value * Math.PI * h2 * G.kreis.value * G.kreis.value) / (G.zelle.value * G.zelle.value), einfall: (Math.asin(Math.max(-1, Math.min(1, zu.y))) * 180) / Math.PI }; // prettier-ignore
        };
        return G;
    }
    function buehne(o) {
        const T = wurzel.THREE;
        const szene = o.szene;
        const frage = new URLSearchParams(wurzel.location.search);
        // der Grund als Wahl (`B.grundSetzen`, `grundDerWahl`): das Wort der Seite schlägt die Erklärung
        let [grundWahl, grundRoh] = [frage.get("grund") || o.grund || null, null];
        const grundRegler = {};
        for (const k of GRUND_REGLER) if (frage.has(k) && Number.isFinite(+frage.get(k))) grundRegler[k] = +frage.get(k);
        const [rasterAn, krumeAn] = [T.TSL.uniform(0), T.TSL.uniform(0)];
        // die lineare Albedo der Wahl (null: der Boden der Atmosphäre) — dieselbe für das Licht beim Bau und jeden Wechsel
        const grundFarbe = () => {
            if (grundWahl && !GRUND_WAHL.includes(grundWahl)) throw new Error(`DIE BÜHNE: der Grund „${grundWahl}“ ist keine Wahl (${GRUND_WAHL.join(" · ")})`); // prettier-ignore
            const A = B.wirt && B.wirt.constructor;
            const stelle = grundRoh && A ? grundDerStelle(grundRoh, A) : null;
            rasterAn.value = grundWahl === "matrix" ? 1 : 0;
            krumeAn.value = grundWahl === "real" ? 1 : 0;
            // A126 DIE WAHL TRÄGT DEN GRUND DER SEITE (`entwurfWahl` grund): ohne Wort und unter der Matrix steht das Werk auf dem Stoff
            // seiner Seite (Albedo, Rauheit, Metall, Umgebung, Raster) — ein Wort real|pflaster|fliese des Spielers schlägt sie
            const wg = B.wahlIst && B.wahlIst.grund;
            if (wg && (!grundWahl || grundWahl === "matrix")) {
                // die Fuge der Seite deckt mit der Deckung ihres Rasters (GridHelper `opacity`), ohne Zahl ganz
                rasterAn.value = wg.raster ? (wg.fuge > 0 ? wg.fuge : 1) : grundWahl === "matrix" ? 1 : 0;
                return B.augeAlbedo(new T.Color(wg.farbe).toArray());
            }
            if (!grundWahl) return stelle;
            if (grundWahl === "real" && stelle && !Object.keys(grundRegler).length) return stelle;
            return grundDerWahl(grundWahl, A, grundRegler).farbe;
        };
        // DER RENDERER DER WELT (takt 32 — worlds/bild): die Bühne lädt den Stamm VOR dem ersten Bau, ihr Wirt legt das Gesetz der
        // Ankunft an den Renderer (`_rendererDerWelt`: das Gerät in den Grenzen des Adapters, Diät, Ansicht, EIN Knoten je Quelle,
        // Schatten-Diät, Erst-Zeichnung) — ohne Vielfach-Abtastung wie die Welt (die Kantenglättung der Welt ist ihre zeitliche Auflösung).
        // JEDE BÜHNE STEHT IM LICHT DER WELT (huelle5 7.12., Schöpfer 22:20: „heben wir alle aufs selbe niveau“; Band: Unity HDRP 2021,
        // EIN globales Volume — Sonne 100 000 lx, Belichtung 13–14 EV100 — jede Szene überschreibt nur, was sie nennt): bis hier trug
        // nur die Bühne mit `stamm` (bild, gelaende) Gerät und Kette der Welt; fachwerk, garage, schmiede, portale, koerperstudio,
        // translated und die Übersicht zeichneten mit dem Vendor-Gesetz von r184 — 16 Varyings statt der Grenze des Adapters (die Luft
        // der Welt `vLuftSicht` hob den Satz-Stoff auf 17: Wände und Dach des Hauses sagten ab, fachwerk zeigte Fenster in der Luft)
        // und `R.render` ohne Belichtung, Tonkurve und Adaption der Welt. Der Schalter fiel; es gibt EINE Bühne.
        const R = o.renderer || new T.WebGPURenderer({ antialias: false, trackTimestamp: true });
        if (!o.renderer) {
            R.setSize(wurzel.innerWidth, wurzel.innerHeight);
            R.setPixelRatio(Math.min(wurzel.devicePixelRatio, 2));
            R.shadowMap.enabled = true;
            R.shadowMap.type = T.PCFShadowMap;
            (o.ziel || doc.body).appendChild(R.domElement);
        }
        // DIE SONNE DER WELT: EIN Richtlicht, Farbe, Stärke und Richtung setzt das Licht der Welt; es wirft den Schatten
        let sonne = o.sonne;
        if (!sonne) {
            sonne = new T.DirectionalLight();
            sonne.castShadow = true;
            sonne.shadow.mapSize.set(2048, 2048);
            sonne.shadow.bias = -0.0002;
            szene.add(sonne, sonne.target);
        }
        const B = { renderer: R, szene, sonne, welt: null, bildN: 0, steht: null, wirt: null, eigen: !o.renderer };
        B.wecke = () => o.nachVorbau && o.nachVorbau(); // ein Wort von außen (die Brücke stellt einen Entwurf): die Seite zeichnet wieder
        if (seitenLauf) (seitenLauf.erklaert++, seitenLauf.neu.push(B));
        B.gobo = goboDerSonne(T, sonne);
        // die Uhr: eine Zahl 0..1 oder eine Stunde der Bühne beim Namen (`stunden`: frueh · mittag · spaet · welt)
        let uhr = o.uhr != null ? o.uhr : frage.has("uhr") ? frage.get("uhr") : 0.5;
        // DIE STUNDE DER ADRESSE HÄLT (huelle7 8.12., Schöpfer 7.12.: „heben wir alle aufs selbe niveau“ — dasselbe Bild zu JEDER
        // Stunde): nennt die Adresse die Uhr (`?uhr=0.92`, `?uhr=mittag`; die Werkbank `--query uhr=…`), steht die Bühne zu DIESER
        // Stunde unter dem Himmel, dem Wetter, der Saat und den Leuchten der Welt — die Heimat bringt alles außer der Stunde. Bis hier
        // nahm jede Heimat (alle 19 s, `_studioHeimatTakt`) dem Reiter die Stunde der Adresse: kein Macher sah sein Werk in der
        // Nacht, solange die Welt Tag hatte (Studio tetrapoda 8.12.: Uhr 0,92 → 0,28 binnen 2,5 s). Band: Unreal Engine 5 Lookdev —
        // die Sky Atmosphere der Szene, die Sonnenstellung der Vorschau wählt der Nutzer (Unity HDRP: Time of Day je Volume, 0–24 h)
        const uhrDerAdresse = frage.has("uhr");
        let himmel = null;
        // DIE HEIMAT (E2, `heimat` oben): kam die Welt vor der Bühne, steht sie schon beim ersten Licht unter ihr — Himmel, Uhr, Saat
        let [weltUhr, weltSaat] = [null, null];
        if (heimatStand) {
            himmel = heimatStand.himmel;
            weltUhr = heimatStand.uhr;
            if (weltUhr != null && !uhrDerAdresse) uhr = "welt";
            weltSaat = heimatStand.welt && typeof heimatStand.welt.saat === "string" && heimatStand.welt.saat ? heimatStand.welt.saat : null;
        }
        const zielen = () => {
            const weit = o.sonnenWeite || sonne.position.distanceTo(sonne.target.position) || 20;
            sonne.position.copy(sonne.target.position).addScaledVector(B.welt.richtung, weit);
        };
        // die Sonne über einem Punkt: ihr Ziel dort (der Schatten folgt dem Werk)
        B.sonneUeber = (x, y, z) => {
            sonne.target.position.set(x, y, z);
            sonne.target.updateMatrixWorld();
            if (B.welt) zielen();
        };
        // das Fenster des Schattens über der Sicht eines Auges (samen-core schattenFensterSicht: Mitte von Auge und Ziel, Halbweite
        // halb) statt über dem Werk (B.stelle: ±2,2 Radien) — der Nerv schattenFensterHaelt liest es beim Bild
        B.schattenFenster = (mitte, halb) => {
            Object.assign(sonne.shadow.camera, { left: -halb, right: halb, top: halb, bottom: -halb });
            sonne.shadow.camera.updateProjectionMatrix();
            B.sonneUeber(mitte[0], mitte[1], mitte[2]);
            sonne.shadow.needsUpdate = true;
        };
        // DAS CPU-RASTER ZEICHNET OHNE VIELFACH-ABTASTUNG (swiftshader, llvmpipe: wie three im Kompatibilitäts-Modus selbst)
        const software = (i) =>
            !!i && /swiftshader|llvmpipe|lavapipe|software|subzero/i.test([i.vendor, i.architecture, i.device, i.description].join(" "));
        const lichtAn = () => {
            const st = B.stunden();
            uhr = uhr in st ? st[uhr] : +uhr;
            if (!(uhr >= 0 && uhr <= 1)) throw new Error("DIE BÜHNE: die Uhr ist eine Zahl 0..1 oder frueh · mittag · spaet");
            if (wetterHand || jahrHand != null) himmel = mitWetter(himmel);
            jahrLegen();
            // DIE NACHT DER WELT IST DIE NACHT DER BÜHNE (studio7 7.12.), und sie ist ein Wert (studio9): EIN Licht für Tag und Nacht
            // (welt-licht `buehne`), mit dem Band der Galaxie des Wirts (sein `an` folgt der Stunde, `bandLegen`) — bis studio9 baute
            // jeder Wechsel über die Dämmerung das Licht und jedes Programm neu
            B.welt = wurzel.__weltLicht.buehne({ renderer: R, szene, sonne, himmel, uhr, band: bandDerWelt(), boden: grundFarbe(), raumHimmel: (T) => (B.wirt ? B.wirt._raumHimmel(T) : null), raumUnten: (T) => (B.wirt ? B.wirt._raumUnten(T) : null) }); // prettier-ignore
            if (heimatStand && heimatStand.leuchten !== undefined) B.welt.leuchtenSetzen(heimatStand.leuchten);
            zielen();
            sonne.shadow.needsUpdate = true;
            luftLegen();
            return B.welt.steht.then(() => B);
        };
        // DIE LUFT UND DIE NÄSSE DER WELT (studio8 7.12.; stamm `_luftDerWelt`): der Wirt der Bühne legt die Luft der Welt (`scene.fogNode`)
        // über die Tafeln, die stehen, und ihre Nässe in jeden Stoff — als WERTE in den festen Knoten der Luft (studio11: `_luftEnsure`
        // bleibt Text, die Bühne findet die Horizont-Karte im Bild); neue Tafeln (ein Tausch von welt-licht) bauen nur die Luft der Bühne
        // neu. Eine Bühne ohne Wirt (ohne Stamm) und eine Seite ohne Welt tragen sie nicht.
        const luftLegen = () => {
            const w = wetterJetzt();
            const l = w ? w.luft : heimatStand && heimatStand.luft;
            const d = w ? w.deckung : heimatStand && heimatStand.himmel ? heimatStand.himmel.deckung : null;
            // der Nebel der WAHL (A126) hebt die Extinktion β der Luft, nie unter die der Welt; ohne Heimat trägt die Luft des Wirts den Rest
            const nb = B.wahlIst && B.wahlIst.nebel;
            const l0 = l || (nb && B.wirt && B.welt ? B.wirt._luftStand() : null);
            const lw = nb && l0 ? { ...l0, beta: Math.max(l0.beta, nb.beta) } : l0;
            if (lw && B.wirt && B.welt) B.wirt._luftDerWelt(lw, B.welt.tafeln, d);
        };
        // DAS WETTER DER BÜHNE — EIN FACH DER HÜLLE FÜR JEDES STUDIO (huelle9 8.12., Schöpfer 7.12. ≈ 22:20: „welche regler nur in
        // gewissen studios definiert, für andere bereiche noch nicht, heben wir alle aufs selbe niveau“): bis hier trug nur das
        // r128-Labor des terrain ein Wetter (sein WX-Spiel, gefallen mit huelle8), jede Bühne stand im Wetter der Heimat oder klar.
        // Jetzt stellt die Zeile der Bühne (`B.leiste`, dieselbe über jedem Studio) eines der fünf Wörter der Welt (`WEATHER_INTENSITY`:
        // sunny · cloudy · foggy · rainy · stormy), die Adresse ebenso (`?wetter=rainy`, die Werkbank `--query`), und die Bühne steht
        // darunter, wie die Welt dort KALT stünde — EIN Gesetz, der Wirt der Bühne rechnet es mit den Gliedern der Welt: die Decke aus
        // der Achse der Wolken-Schicht (`WOLKEN_SCHICHT.deckung` [klar, regen] über `_weatherBlendedValue`; Band: WMO CIMO-Guide 2018,
        // Teil I Kap. 15 — 0 Okta klar, 8 Okta bedeckt: klar 0,12 ≈ 1 Okta, Regen 0,90 ≈ 7 Okta), das Licht des Worts (`_studioLicht`:
        // Medium, E0, Decke, Farbe; das Ergrauen aus dem Tint des Worts, nie der Rest der letzten Heimat), die Luft (`_luftStand`) und
        // die Nässe am Fixpunkt des Worts (stamm `_naesseTakt`: Film 1 und Regen = rain der Zeile, wo sie über `NAESSE.regenAb` regnet,
        // sonst trocken) — ein Sprung des Worts ist ein Sprung der Uhr, das erste Bild steht am Ziel, nie im Übergang. Die Hand hält
        // gegen die Heimat wie die Stunde der Adresse (huelle7): die laufende Welt reicht weiter ihren Himmel, ihr Wetter nicht.
        let wetterHand = frage.has("wetter") ? frage.get("wetter") : null;
        const wetterJetzt = () => {
            if (!wetterHand || !B.wirt) return null;
            const W = B.wirt,
                A = W.constructor,
                st = W.state;
            const wort = A.WETTER_WORT[wetterHand] || wetterHand; // das Wort der Zeile (klar, regen …) oder der Welt (sunny …)
            if (!(wort in A.WEATHER_INTENSITY))
                throw new Error("DIE BÜHNE: kein Wetter der Welt „" + wetterHand + "“ — " + Object.keys(A.WEATHER_INTENSITY).join(" · "));
            [st.weather, st.weatherTransition] = [wort, null];
            const [klar, regen] = A.WOLKEN_SCHICHT.deckung;
            const zeile = A.WEATHER_FIELD[wort];
            const nass = zeile.rain > A.NAESSE.regenAb ? 1 : 0;
            st.naesse = nass;
            const luft = W._luftStand();
            return {
                deckung: Math.min(1, W._weatherBlendedValue(klar, regen)),
                licht: Object.assign(W._studioLicht(), { grau: W._dayNightComputeTint().grau }),
                luft: Object.assign(luft, { naesse: nass, weg: nass ? 0 : Math.max(1, luft.weg), regen: nass ? zeile.rain : 0 }),
            };
        };
        const mitWetter = (h) => {
            const w = wetterJetzt();
            const L = wurzel.__weltLicht;
            // das Jahr der Bühne trägt die Bahn ihrer Sonne (welt-licht `bahnImJahr`, Cooper 1969): die Breite bleibt die des Orts
            // — vor dem Licht steht kein `__weltLicht`; dann legt `lichtAn` die Bahn beim Bau (derselbe Ruf)
            const j = typeof jahrHand === "number" && L ? { bahn: L.bahnImJahr(L.himmelBahn(h), jahrHand) } : null;
            const g = gierHand; // { gier } der Hand
            return w || j || g ? Object.assign({}, h, w ? { deckung: w.deckung, licht: w.licht } : null, j, g) : h;
        };
        // DIE GIER DER HAND (A246): wer die Sonne der Bühne auf die seiner Einstellung dreht (skelett `paarZeichnen` → `B.himmel(z,
        // true)`), hält Gier und Stunde gegen die Heimat wie das Wetter und das Jahr der Hand — bis hier setzte der nächste Stoß der
        // laufenden Welt (`B.heimat`, alle 19 s) ihren Himmel über das Paar: bodenhaut stand 52,1° neben der Sonne seines Entwurfs,
        // mit gehaltener Gier 4,1° (im Band 14°); die Bahn hält die Hand NICHT — sie verbog das Licht der Referenz im Halter (ΔE00 15 → 40)
        let gierHand = null;
        // DAS JAHR DER BÜHNE — das zweite Fach der Hülle für jedes Studio (huelle9 8.12.): die Phase des Jahrs (0 Frühlingsanfang,
        // 0,375 Mitte Sommer, 0,625 Mitte Herbst, 0,875 Mitte Winter — stamm `_seasonName`) am Wirt der Bühne durch DENSELBEN Schreiber
        // wie die Welt (`_tickSeason` mit angehaltenem Jahr: `uSeasonMul` färbt Laub und Gras, `uLaubPraesenz` lässt das Laub fallen,
        // `uHerbst`, die Schneegrenze — „das Studio trägt sein Jahr genauso“, stamm bild-himmel). Bis hier stand jedes Werk der
        // Bühne im Sommer der Vorgabe (0,375), auch wenn die Heimat Winter reichte (`welt.jahr` las nur das Geweih in tetrapoda), und
        // das Labor des terrain trug die einzige Saison (SAISON · Jahr, gefallen mit huelle8). Die Phase kommt aus der Hand (die Zeile
        // der Bühne, `?jahr=0.625`), sonst aus der Heimat; die Hand hält gegen die Heimat.
        let jahrHand = frage.has("jahr") && Number.isFinite(+frage.get("jahr")) ? +frage.get("jahr") : null;
        const jahrLegen = () => {
            const j = jahrHand != null ? jahrHand : heimatStand && heimatStand.welt ? heimatStand.welt.jahr : null;
            if (!B.wirt || !Number.isFinite(j)) return;
            const st = B.wirt.state;
            [st.autoSeason, st.seasonPhase] = [false, ((j % 1) + 1) % 1];
            B.wirt._tickSeason();
        };
        // der Wirt zuerst: er initialisiert den Renderer nach dem Gesetz der Welt (`B.engine` steht unten), dann das Licht
        // DER NERV DES KALTEN BAUS (studio10 7.12.): je Stufe bis `steht` die ms seit dem Ruf (`B.kalt`: engine · renderer · licht ·
        // steht) — die Zeile „die Bühne stand nicht binnen 30 s“ nennt so die Stufe, die hält, statt der Summe
        const t0Kalt = jetzt();
        const kalt = (stufe) => (x) => ((B.kalt[stufe] = Math.round(jetzt() - t0Kalt)), x);
        B.kalt = { ab: Math.round(t0Kalt) }; // ab: ms der Seite beim Ruf, bild: das erste Bild
        B.steht = Promise.resolve()
            .then(() => B.engine())
            .then(kalt("engine"))
            .then((wirt) => wirt._rendererDerWelt(R))
            .then(kalt("renderer"))
            .then(() => {
                const d = R.backend && R.backend.device;
                if (d && software(d.adapterInfo)) R._samples = 0;
                if (d) d.addEventListener("uncapturederror", (ev) => ev.error instanceof wurzel.GPUValidationError && B.stoffWarf("die GPU verwarf ein Programm", ev.error)); // prettier-ignore
                const z = lichtAn();
                kalt("licht")();
                return z;
            })
            .then(kalt("steht"));
        // DER HIMMEL DER HEIMAT: die Welt reicht beim Betreten ihren Himmel am Tor; kommt er vor dem Licht, nimmt es ihn beim Bau.
        // Er trägt die Bahn ihrer Sonne (`himmelBahn`, sonnenbahn 2): eine andere Bahn als die des Lichts, das steht, baut das
        // Licht an derselben Uhr neu (`B.uhr`) — die Sonne der Bühne ist die der Welt. Ebenso ein anderes Licht des Wetters (`himmelLicht`,
        // studio6: Luft, Sonne über der Atmosphäre, Decke) — das Wetter der Bühne ist das der Welt
        const traegtAnderes = (z) => {
            const L = wurzel.__weltLicht;
            return JSON.stringify(L.himmelBahn(z)) !== JSON.stringify(B.welt.bahn) || !L.gleichesLicht(L.himmelLicht(z), B.welt.licht);
        };
        B.himmel = (z0, werkzeug = false) => {
            if (werkzeug && z0 && Number.isFinite(z0.gier)) {
                gierHand = { gier: z0.gier };
            }
            const z = mitWetter(z0);
            const neu = !!B.welt && traegtAnderes(z);
            himmel = z;
            if (!B.welt) return Promise.resolve(B);
            if (neu) return B.uhr(uhr, !werkzeug);
            // die Zusage des Lichts: wer die Gier des Himmels dreht (skelett `paarZeichnen`, A246), zeichnet erst, wenn sie steht — ein
            // Werkzeug nimmt den Auftrag ganz in seinem Zug (`lichtJetzt`, wie `B.uhr`), sonst wartete es auf einen Takt, der nicht kommt
            const steht = B.welt.himmelSetzen(z);
            if (werkzeug) B.welt.lichtJetzt();
            zielen();
            return Promise.resolve(steht).then(() => B);
        };
        // DAS BAND DER GALAXIE DER NACHT (sterne5, bild-himmel `_kosmosBandFuellen` · `_sternDrehung`): der Wirt füllt einen Satz seiner
        // Uniforms aus DEMSELBEN Kosmos wie die Welt (die Saat der Heimat) und legt ihn an die Bahn des Himmels zur Uhr der Bühne —
        // dasselbe Glied wie der Himmel der Welt, nie ein Nachbau. Ohne Wirt (eine Bühne ohne Stamm) trägt die Nacht kein Band.
        let bandU = null;
        const bandLegen = () => {
            if (!bandU || !B.wirt) return;
            const L = wurzel.__weltLicht;
            B.wirt.state.timeOfDay = uhr; // die Uhr der Welt am Wirt der Bühne: die Drehung des Felds liest sie
            B.wirt._sternDrehung(L.himmelBahn(himmel), bandU);
            // das Band zeichnet, wo die Welt es zeigt (bild-himmel `_sterneZeigen`): die Grenzgröße der Stunde über dem hellsten Punkt
            // ihres Kosmos — am Tag steht es auf 0 und kostet kein Rauschen
            const a = L.tagAchse(L.sonnenRichtung(L.sonnenWinkel(uhr), L.himmelBahn(himmel))[1]);
            bandU.an.value = a.grenze - B.wirt._kosmosJetzt().zeit.hellste + 0.5 > 0 ? 1 : 0;
        };
        const bandDerWelt = () => {
            if (!B.wirt) return null;
            if (!bandU) {
                bandU = wurzel.__weltLicht.kosmosBandUniformen();
                B.wirt._kosmosBandFuellen(bandU, B.wirt._kosmosJetzt());
            }
            bandLegen();
            return bandU;
        };
        // DIE UHR DER WELT (studio7 7.12.): das Licht folgt der neuen Stunde IN DENSELBEN Tafeln, Zielen und Programmen (welt-licht
        // `lichtSetzen`) — die Bühne zeichnet weiter, Tag wie Nacht (studio9: die Nacht ist ein Wert, kein Neubau). Die laufende Welt
        // (`laufend`: die Heimat, ihr Himmel) setzt nur Werte, der Takt des Lichts zieht die Tafeln je Bild nach (`takt` unten); ein
        // Werkzeug (Knopf, Sonde) nimmt die Stunde ganz in seinem Zug (`lichtJetzt`). Nur eine Bühne ohne Licht baut es (`lichtAn`).
        B.uhrIst = () => uhr;
        B.uhr = (u, laufend = false) => {
            const wechsel = B.steht.then(() => {
                const [alt, vor] = [B.welt, uhr];
                const zahl = typeof u === "number" ? u : B.stunden()[u];
                if (alt && alt.lichtSetzen) {
                    if (!(zahl >= 0 && zahl <= 1)) throw new Error("DIE BÜHNE: die Uhr ist eine Zahl 0..1 oder frueh · mittag · spaet · welt, nie " + u); // prettier-ignore
                    const still = alt.lichtSetzen(zahl, himmel);
                    uhr = zahl;
                    bandLegen();
                    zielen();
                    sonne.shadow.needsUpdate = true;
                    if (!laufend) alt.lichtJetzt();
                    return still.then(async (welt) => (welt === B.welt && (await fensterNeu()), B));
                }
                uhr = u;
                let z;
                try {
                    z = lichtAn();
                } catch (e) {
                    uhr = vor;
                    throw e;
                }
                bauObjekt = new WeakMap();
                if (alt && alt.abschied) alt.abschied();
                return z.then(async (b) => (await fensterNeu(), b));
            });
            // das Licht der laufenden Welt steht schon (es zeichnet mit den Tafeln von eben, der Takt zieht sie nach): `steht` wartet
            // nie auf den Takt — er läuft im Loop des Renderers, den das Studio erst NACH `steht` legt
            if (!laufend) B.steht = wechsel.catch(() => B);
            return wechsel;
        };
        // DIE STUNDEN DER BÜHNE: der Tag der Welt (die Tag-Achse ohne ihren Kanal der Nacht) und in ihm das Streiflicht — die
        // erste und die letzte Stunde, in der die Sonne `hoehe` Grad über dem Horizont steht
        // DIE STUNDE DER WELT (`welt`, E2): die Uhr der Heimat, auch in der Nacht (studio7 7.12.: die Bühne trägt sie, `lichtAn`) —
        // bis hier stand die Bühne in der Nacht der Welt in der nächsten Stunde des Tags.
        B.stunden = (hoehe) => {
            const L = wurzel.__weltLicht;
            const st = tagStunden(L, L.himmelBahn(himmel), hoehe); // die Bahn der Welt (`himmelBahn`)
            if (weltUhr == null) return st;
            st.welt = weltUhr;
            return st;
        };
        // die Stunde der Welt und die der Bühne (gleich) — null ohne Heimat
        B.weltStunde = () => (weltUhr == null ? null : { welt: weltUhr, buehne: B.stunden().welt });
        // DIE BÜHNE NIMMT DIE WELT (E2): Himmel, Uhr und Saat der Heimat. Vor dem ersten Licht nimmt das Licht sie beim Bau; danach
        // entsteht das Licht an der Stunde der Welt neu (`B.uhr`, es trägt den neuen Himmel und seine Bahn), oder — dieselbe Stunde,
        // dieselbe Bahn — der Himmel geht an seinen Ort (`himmelSetzen`). Die Saat geht an den Wirt (`worldMeta.seed`: der Wind des
        // Baums, jedes `_saatJe` des Stoffs); trägt sie eine neue, nennt `o.nachHeimat({ saat: true })` es dem Studio (es baut neu).
        B.heimat = (h, laufend = false) => {
            const s = h.welt && typeof h.welt.saat === "string" && h.welt.saat ? h.welt.saat : null;
            const saatNeu = !!s && s !== weltSaat;
            if (s) weltSaat = s;
            if (saatNeu && B.wirt) B.wirt.state.worldMeta.seed = s;
            // das Wetter der Hand hält gegen die Heimat (`wetterHand` oben): ihr Himmel kommt, Decke und Licht bleiben die des Worts
            const hHimmel = h.himmel ? mitWetter(h.himmel) : null;
            if (hHimmel) himmel = hHimmel;
            // ohne Hand trägt der Wirt das Wort der Heimat (die Zeile der Bühne markiert es, `B.wetterIst`)
            if (!wetterHand && B.wirt && hHimmel && hHimmel.licht && hHimmel.licht.wetter in B.wirt.constructor.WEATHER_INTENSITY) B.wirt.state.weather = hHimmel.licht.wetter;
            if (h.uhr != null) weltUhr = h.uhr;
            luftLegen();
            jahrLegen();
            // die Leuchten der Welt am Ort des Spielers (studio9, stamm `_studioHeimat`): der Messer der Bühne liest sie wie die Welt
            if (B.welt && h.leuchten !== undefined) B.welt.leuchtenSetzen(h.leuchten);
            // die Stunde der Welt gilt der Bühne, wenn die Adresse keine nennt (`uhrDerAdresse` oben)
            const stundeDerWelt = h.uhr != null && !uhrDerAdresse && !gierHand;
            let z;
            if (!B.welt) {
                if (stundeDerWelt) uhr = "welt";
                z = B.steht;
            } else if (stundeDerWelt || (hHimmel && traegtAnderes(hHimmel))) {
                z = B.uhr(stundeDerWelt ? B.stunden().welt : uhr, laufend);
            } else {
                z = hHimmel ? B.welt.himmelSetzen(hHimmel) : B.steht;
                if (hHimmel && !laufend) B.welt.lichtJetzt();
                zielen();
            }
            return z.then(() => {
                if (B.leisteNeu) B.leisteNeu();
                if (o.nachHeimat) o.nachHeimat({ saat: saatNeu, laufend });
                return B;
            });
        };
        // DAS WORT DES WETTERS (oben, `wetterJetzt`): die Bühne steht unter ihm im selben Zug — Decke, Licht, Luft und Nässe; null gibt
        // das Wetter des Worts, bis ein anderes Wort kommt (die Heimat stellt es nicht zurück). → die Zusage des Lichts
        B.wetterIst = () => (B.wirt ? B.wirt.state.weather : null);
        B.wetter = (wort) =>
            B.steht.then(() => {
                wetterHand = wort;
                const z = mitWetter(himmel || B.welt.himmel);
                const neu = traegtAnderes(z);
                himmel = z;
                luftLegen();
                if (neu) return B.uhr(uhr);
                // die Zusage des Lichts nimmt die Hand in IHREM Zug (wie `B.himmel`): erst `lichtJetzt`, dann warten — umgekehrt wartete
                // `himmelSetzen` auf den Takt, den erst `lichtJetzt` gibt (skelett: Paar aus → das Hauptbild stand 4 min in `B.wetter(null)`)
                const steht = B.welt.himmelSetzen(z);
                B.welt.lichtJetzt();
                zielen();
                return Promise.resolve(steht).then(() => B);
            });
        // DIE PHASE DES JAHRS (oben, `jahrLegen`): die Stoffe der Bühne tragen sie im nächsten Bild, kein Werk baut neu
        B.jahrIst = () => (B.wirt && Number.isFinite(B.wirt.state.seasonPhase) ? B.wirt.state.seasonPhase : null);
        B.jahr = (phase) =>
            B.steht.then(() => {
                if (!Number.isFinite(phase)) throw new Error("DIE BÜHNE: das Jahr ist eine Phase 0..1 (0,375 Mitte Sommer), nie " + phase);
                jahrHand = phase;
                jahrLegen();
                B.himmel(himmel); // die Bahn der Sonne folgt dem Jahr (`mitWetter` → `bahnImJahr`), das Licht baut neu, wenn sie wechselt
                return B;
            });
        // NACKT: jedes Mesh in der 18-%-Karte, matt — die Form allein im Licht der Welt
        // (je Mesh, nie als Stoff der ganzen Szene: Linien, Schilder und Maße eines Studios behalten ihren Stoff; ein Teil, das
        // ein Studio nach dem Schalten baut, kleidet das nächste Bild)
        let [karte, nacktAn] = [null, false];
        const vorNackt = new WeakMap();
        const kleiden = () =>
            szene.traverse((x) => {
                if (!x.isMesh || !x.material || Array.isArray(x.material) || x.userData.himmel) return; // die Kuppel bleibt Himmel
                if (nacktAn && x.material !== karte) vorNackt.set(x, x.material), (x.material = karte);
                else if (!nacktAn && x.material === karte && vorNackt.has(x)) x.material = vorNackt.get(x);
            });
        B.nackt = (an) => {
            karte = karte || new T.MeshStandardMaterial({ color: new T.Color().setRGB(0.18, 0.18, 0.18, T.LinearSRGBColorSpace), roughness: 1, metalness: 0 });
            nacktAn = !!an;
            kleiden();
            sonne.shadow.needsUpdate = true;
        };
        B.istNackt = () => nacktAn;
        // ── DER VORBAU (w13-buehne-async, aus der Garage gehoben): kein Bild wartet auf einen synchronen Pipeline-Bau. Ein sichtbares
        // Objekt, das mit seinem Stoff (samt Version) und seiner Gestalt noch durch keinen Vorbau ging, hält das Bild an; EIN Bild
        // des Werks in ein verborgenes Ziel (1×1) baut jede Pipeline dieses Bilds asynchron in EINER Liste (derselbe Render-Kontext
        // wie die Leinwand, darum trifft das nächste Bild jede im Cache). Der Vorbau zeichnet NICHTS (`isReady` nein: kein Submit im
        // offenen Fehler-Bereich von r184) und wartet auf die Pipelines des Geräts selbst (`createRenderPipelineAsync`), nie auf
        // das Vendor-Versprechen (auf swiftshader löst es nie) — eine Absage bricht als Ablehnung laut.
        let bau = null;
        let bauObjekt = new WeakMap();
        const zeichnet = (x) => x.isMesh || x.isLine || x.isPoints || x.isSprite;
        const werkNeu = () => {
            let neu = false;
            szene.traverseVisible((x) => {
                if (neu || !zeichnet(x)) return;
                const a = bauObjekt.get(x);
                neu = !a || a[1] !== x.material || a[2] !== x.material.version || a[3] !== x.geometry;
            });
            return neu;
        };
        let [vorbauZiel, grundSteht, buehneGetauscht] = [null, undefined, false];
        async function vorbau(K) {
            const tVorbau = jetzt();
            const P = R._pipelines;
            const eigen = P.getForRender;
            const [liste, roh, werk] = [[], [], []];
            const [aus, ziel, dev] = [R.getOutputRenderTarget(), R.getRenderTarget(), R.backend.device];
            const baut = dev.createRenderPipelineAsync;
            const eigenB = Object.getOwnPropertyDescriptor(dev, "createRenderPipelineAsync");
            vorbauZiel = vorbauZiel || new T.RenderTarget(1, 1);
            szene.traverseVisible((x) => zeichnet(x) && werk.push([x, x.material, x.material.version, x.geometry]));
            P.getForRender = function (ro) {
                return eigen.call(this, ro, liste);
            };
            P.isReady = () => false;
            dev.createRenderPipelineAsync = function (d) {
                const p = baut.call(this, d);
                roh.push(p);
                return p;
            };
            // DER HIMMEL GEHT NICHT DURCH DEN VORBAU: das Mesh des Grunds (r184 `Background`, je Szene eines) blieb schwarz, wenn sein
            // erstes Bild der Vorbau war — GEMESSEN (13.11., swiftshader, ein Pixel des Himmels über einem Würfel): ohne Vorbau
            // [172, 177, 185], mit Vorbau [0, 0, 0] in jedem Bild danach; die Garage stand so seit w13-buehne-async vor schwarzem
            // Himmel (Radeon 900c28e6, garage-buehne.png der Station studios.K4). Der ERSTE Vorbau zeichnet die Szene ohne Grund, das
            // erste Bild baut sein EINES Programm selbst; danach steht der Grund und geht mit (ein Wechsel des Grunds je Vorbau
            // baute sein Programm je Griff neu: garage Neubau 254 → 1546 ms auf swiftshader).
            // JE GRUND: die Uhr baut ein neues Licht und mit ihm einen neuen Grund (`rtH.texture`) — auch er zeichnet sein erstes
            // Bild selbst (Studio-Blick portale, Radeon 18.11.: Mittag per Knopf nach dem Werk → schwarzer Himmel, das Tor dunkel)
            const grund = szene.background;
            const ohneGrund = grund !== grundSteht;
            grundSteht = grund;
            // DER VORBAU BAUT OHNE ENDE (studio10 7.12.; Wort des Schöpfers: „kaltes Laden bis zum ersten Bild > 30 s → ≤ 5 s“): er
            // zeichnet nichts, kein Spieler fühlt ihn — er baut wie der ruhende Loop des Wirts (`_bauFristOhneEnde`: eine Sonde, ein
            // Befehl der Werkbank), jedes Programm des Bilds in DIESEM einen Bild. Bis hier fiel er unter die Frist des laufenden
            // Takts (`TAKT_FRIST.steht` 5,8 ms je Aufgabe, `_fristAufgabe`): je Runde ein Knoten-Bau von ≈ 6 ms neben einem ganzen
            // Bild der Szene (330 Glieder, drei Kaskaden) — gemessen am Studio bild :4470: 10 Programme in 6,9 s (bauN 17 → 27,
            // verschoben +2 277), kalt 36 Programme > 30 s (VORBAU_RATEN_MS). Band: Unreal Engine 5 PSO-Precaching baut die
            // Permutationen vor dem Bild, das sie braucht, nie in Scheiben neben ihm.
            // KEIN BAU OHNE ENDE (studio15 7.12.): der Rahmen des Studios rechnet im Haupt-Faden der Welt (gleicher Ursprung, die
            // Werkbank `wacheHaupt`) — nicht in einem eigenen Prozess, wie es hier stand. Der kalte Vorbau ohne Ende hielt ihn
            // 4,6 s (467 Objekte, 69 Knoten-Bauten), die Wache der Tür brach ihn bei 1,75 s mitten im Szenen-Pass ab
            // (`terminateExecution`, kein finally): der Renderer blieb im Ziel des Passes stehen, das Ausgabe-Dreieck baute dort eine
            // Pipeline ohne Ausgang für `glanz` (Absage), jedes Bild danach brach an der Treue. Jetzt baut JEDE Runde, kalt wie heiß,
            // die Frist EINES Lade-Frames der Welt (`LADE_TAKT_MS`, 100 ms) und gibt den Faden ab (`abgeben`, keine Uhr) — die Pipelines
            // kommen in Raten auf DIE GPU, die die Welt teilt
            const wirtFrist = B.wirt && typeof B.wirt._fristStellen === "function" ? B.wirt : null;
            const kaltBau = !buehneGetauscht; // nur noch der Name im Nerv
            const einBild = () => {
                let T = null;
                const tRunde = jetzt();
                if (wirtFrist) {
                    T = wirtFrist._fristStellen(tRunde, false);
                    T.ohne = false;
                    T.bis = tRunde + wirtFrist.constructor.LADE_TAKT_MS;
                    wirtFrist._bauFristTakt = T;
                }
                try {
                    if (ohneGrund) szene.background = null;
                    R.setOutputRenderTarget(vorbauZiel);
                    // DER VORBAU BAUT DIE PROGRAMME DES BILDS, DAS KOMMT (studio11): die Bühne mit Stamm zeichnet durch die Kette ihres
                    // Wirts (`_buehneKette`) — ihr Szenen-Pass trägt andere Programme (MRT: Licht in rg11b10, Glanz in r8, ohne Tonkurve)
                    // als ein Bild auf die Leinwand, dazu die Pässe der Kette (Ort-Adaption, Ausgabe). Baute der Vorbau die der Leinwand,
                    // zeichnete jedes Bild danach seine Szene erst in Raten: schwarz (Studio bild Zug 239, Fovea Luma 0, 16 Zeichnungen)
                    // wirft ein Bild der Kette, kehrt der Zustand des Renderers von vorher zurück (wie `_buehneBild`): bis hier blieb
                    // die Tonkurve der Ausgabe auf „keine“ stehen, und jedes Bild danach brach an der Treue („die Belichtung … statt …“)
                    const vor = B.wirt._renderZustandVor(R);
                    // JE RUNDE, WAS IHRE FRIST TRÄGT (A246 S2): der Vorbau nach dem Bild baut höchstens EINEN Knoten je Bild
                    // (`_vorbauWahl`, `E.vorbauBild` = nodeFrame.frameId) — das schützt das Bild des Spielers; das Bild der Bühne
                    // sieht keiner, und seine frameId zählt nur der rAF der Welt. Je Runde fiel so EIN Knoten (kalt: 33 Knoten in
                    // 31 Runden, 3,6 s sichtbar, 27 s im verdeckten Reiter, eine Sekunde je Runde). Jetzt zeichnet die Runde die Kette, solange ein
                    // Bild einen Knoten baute und ihre Frist (ein Lade-Frame) nicht um ist. Band: UE5 PSO-Precaching (oben)
                    const vbAlt = E ? E.vorbauBild : -1;
                    try {
                        for (;;) {
                            const b = E ? E.bauN : 0;
                            if (E) E.vorbauBild = -1;
                            B.wirt._buehneKette(szene, K, B.welt).render();
                            if (!E || !T || E.bauN === b || jetzt() >= T.bis) break;
                        }
                        if (E && E.vorbauBild < 0) E.vorbauBild = vbAlt;
                    } catch (e) {
                        B.wirt._renderZustandZurueck(R, vor);
                        throw e;
                    }
                } finally {
                    if (T && wirtFrist._bauFristTakt === T) wirtFrist._bauFristTakt = null;
                    szene.background = grund;
                    P.getForRender = eigen;
                    delete P.isReady;
                    if (eigenB) Object.defineProperty(dev, "createRenderPipelineAsync", eigenB);
                    else delete dev.createRenderPipelineAsync;
                    R.setOutputRenderTarget(aus);
                    R.setRenderTarget(ziel);
                }
            };
            const E = B.wirt ? B.wirt._erstZeichnung : null;
            const [bauN0, versch0] = E ? [E.bauN, E.verschoben] : [0, 0];
            let runden = 1,
                abgabeMax = 0;
            try {
                einBild();
                // DER BAU IN RATEN DER WELT: der Renderer der Welt baut einen Knoten-Graphen nie am Stück (`_knotenRate`
                // unter der Frist einer Aufgabe, die Erst-Zeichnung zählt `verschoben`) — der Vorbau zeichnet weiter, je Bild in einer
                // eigenen Aufgabe, bis kein Bau mehr wartet (höchstens VORBAU_RATEN_MS); erst dann steht das Werk im Bild
                for (const t0 = jetzt(); E && jetzt() - t0 < VORBAU_RATEN_MS; runden++) {
                    const v = E.verschoben,
                        tA = jetzt();
                    await abgeben();
                    const dA = jetzt() - tA;
                    if (dA > abgabeMax) abgabeMax = dA;
                    P.getForRender = function (ro) {
                        return eigen.call(this, ro, liste);
                    };
                    P.isReady = () => false;
                    dev.createRenderPipelineAsync = function (d) {
                        const p = baut.call(this, d);
                        roh.push(p);
                        return p;
                    };
                    einBild();
                    if (E.verschoben === v) break;
                }
                const tJs = jetzt();
                // EINE ABGESAGTE PIPELINE HÄLT DAS WERK NICHT: am Wirt nennt die Wache jede Absage beim Namen (`_erstAbsageWache` →
                // `_gpuWacheMeldung` „PIPELINE-ABSAGE <Label>: …“), der Vorbau zählt sie (`absagen`) — bis hier warf eine (Studio bild:
                // `renderPipeline_RenderPipeline_29`, ein Ausgabe-Dreieck im Ziel des Szenen-Passes) den ganzen Vorbau, kein Bild des
                // Werks kam. Ohne Wirt (keine Wache) bricht die Absage weiter laut als Ablehnung.
                const urteile = await Promise.allSettled(roh);
                const absagen = urteile.filter((u) => u.status === "rejected");
                if (absagen.length && !B.wirt) throw absagen[0].reason;
                // der Nerv des Vorbaus (`B.kalt.vorbau`, je Vorbau neu): ms des Baus im Faden · bis die GPU jede Pipeline
                // übersetzte · ihre Zahl; `bereit` das Ende des ersten (ab dann darf die Bühne zeichnen, wer immer sie fragt)
                // … dazu die Objekte, die er sah, seine Runden, die Knoten-Bauten und die verschobenen Erst-Zeichnungen darin, kalt/heiß
                B.kalt.vorbau = [Math.round(tJs - tVorbau), Math.round(jetzt() - tJs), roh.length, werk.length, runden, E ? E.bauN - bauN0 : 0, E ? E.verschoben - versch0 : 0, kaltBau ? "kalt" : "heiß", absagen.length, Math.round(abgabeMax)]; // prettier-ignore
                const bruchR = vorbauRundenHaelt(runden, E ? E.bauN - bauN0 : 0);
                if (bruchR && B.wirt && typeof B.wirt._bruchMelden === "function") B.wirt._bruchMelden(bruchR);
                (B.kalt.vorbauReihe = (B.kalt.vorbauReihe || []).slice(-7)).push([Math.round(tVorbau - t0Kalt), ...B.kalt.vorbau]);
                if (B.kalt.bereit == null) B.kalt.bereit = Math.round(jetzt() - t0Kalt);
            } finally {
                bau = null;
            }
            for (const a of werk) bauObjekt.set(a[0], a);
            sonne.shadow.needsUpdate = true;
            if (o.nachVorbau) o.nachVorbau();
        }
        const bauWenn = (K) => {
            if (!bau && B.welt && werkNeu()) bau = vorbau(K);
            return bau;
        };
        // jeder Leser, der ohne den Loop zeichnet, wartet hier, bis kein Vorbau mehr ansteht
        B.werkSteht = async (K) => {
            K.updateMatrixWorld();
            while (bauWenn(K)) await bau;
        };
        // DER RAUM DES WERKS (w28-innenlicht, der Weg der Welt): die Decken des Werks (fachwerk `deckenZeile`, haus-lokal: die Hülle
        // `_huelle.decken` des Ofens, oder die des Anatomie-Hauses, `S.raum`) stehen im Dach-Pool des Wirts — derselbe Pool, dieselbe
        // Sonne im Raum (`_raumSonneTakt`) und dasselbe Raum-Licht am Auge (`_raumAmAuge`) wie in der Welt; die Umgebung der Bühne
        // liest `_raumHimmel` (welt-licht `buehne`, `raumHimmel`), die Kamera die Blende des Raums (`B.welt.raum`).
        let raumQ = null;
        B.raumDecken = (decken, obj) => {
            raumQ = Array.isArray(decken) && decken.length && obj ? { decken, obj, eintrag: null } : null;
            if (B.wirt) B.wirt._dachWahl = null;
        };
        const RP = new THREE.Vector3();
        const RQ = new THREE.Quaternion();
        const RS = new THREE.Vector3();
        const RE = new THREE.Euler();
        // DER EINTRAG EINES RAHMENS `obj` mit der Hülle `huelle` (gepackt, `_huellePacken`) und ihrer Skala `skala`: er liegt wie der
        // der Welt — Anker 0,5 m über dem Fuß des Werks, die Gier seines Rahmens, die Skala der Hülle × die seines Rahmens, die Prägung
        // des Werks (`studioOv`: die Neigung des Dachs über der Decke, `_deckenVon`). Der alte bleibt, solange der Rahmen steht.
        const eintragAn = (obj, alt, felder) => {
            obj.updateWorldMatrix(true, false);
            obj.matrixWorld.decompose(RP, RQ, RS);
            const ry = RE.setFromQuaternion(RQ, "YXZ").y;
            if (alt && alt.rotationY === ry && alt.position.x === RP.x && alt.position.y === RP.y + 0.5 && alt.position.z === RP.z) return alt;
            const werk = obj.userData && obj.userData.werk;
            return Object.assign({ studioOv: (werk && werk.ov) || null, rotationY: ry, position: { x: RP.x, y: RP.y + 0.5, z: RP.z } }, felder(RS.x));
        };
        // DIE WERKE DER BÜHNE SIND EINTRÄGE DES BESTANDS (studio12 7.12., Schöpfer 13:15: „… tragen den selben himmel und licht wie
        // die welt?“; Band: Unreal Engine 5 — jede Ansicht, Editor oder Spiel, liest DIESELBE Liste der Lichter, das Light Grid bis 32
        // je Zelle): jedes gezeigte Werk der Szene (`userData.werk`, auch der Klon im Bündel des Markts; der Leib ist kein Bau) steht im
        // Bestand des Wirts (`state.architectures`) wie ein Eintrag der Welt — die Hülle seiner Lieferung (`_huelle`: Decken, Fenster;
        // der Klon trägt die seines Urbilds), die Lage seines Rahmens und der Bauplan seines Rezepts (`type`, der Weg des Katalogs:
        // `_foundryPresetForEntry`) mit dem Licht-Datum seiner Gestalt. Das Verzeichnis „licht“ (`_blockerMit`) trägt so die Laternen
        // und die wachen Fenster der Bühne; der Licht-Takt (`_leuchtTakt`) und die Licht-Karte erhellen Fassade und Grund wie in der
        // Welt. Bis hier stand im Bestand der Bühne EIN Raum ohne Fenster: nachts war das Haus eine schwarze Silhouette mit warmen
        // Fenstern, der Pool leer (Studio bild, studio11-nacht-r3). Die Liste bleibt dieselbe, solange kein Werk kommt, geht oder rückt
        // (ein neues Array baut das Netz des Wirts neu, `_blockerNetz`).
        const bestand = { liste: [], eintrag: new Map(), bauplan: new Map(), wirt: null };
        const werkeIn = (o, aus) => {
            for (const c of o.children) {
                if (!c.visible) continue;
                const k = c.userData && c.userData.werk;
                if (k && k.rezept) k.art !== "koerper" && aus.push(c);
                else werkeIn(c, aus);
            }
            return aus;
        };
        const bauplanDes = (w, rezept) => {
            if (bestand.wirt !== w) [bestand.wirt, bestand.bauplan] = [w, new Map()];
            const M = bestand.bauplan;
            if (!M.has(rezept)) {
                const bps = w.state.blueprints || {};
                M.set(rezept, Object.keys(bps).find((n) => !bps[n]._foundryAutoSpecies && w._foundryPresetForEntry({ type: n }) === rezept) || "werk"); // prettier-ignore
            }
            return M.get(rezept);
        };
        const bestandTakt = (w) => {
            const werke = werkeIn(szene, []);
            const urbild = new Map();
            for (const g of werke) if (g._huelle) urbild.set(g.userData.werk.rezept + "|" + g.userData.werk.seed + "|" + g.userData.werk.lod, g); // prettier-ignore
            const alt = bestand.eintrag;
            const neu = new Map();
            let anders = werke.length !== bestand.liste.length;
            for (const g of werke) {
                const k = g.userData.werk;
                const u = g._huelle ? g : urbild.get(k.rezept + "|" + k.seed + "|" + k.lod) || null;
                const e = eintragAn(g, alt.get(g), (s) => ({
                    type: bauplanDes(w, k.rezept),
                    _hausHuelle: u ? u._huelle : null,
                    _hausHuelleSkala: s * ((u && u._huelleSkala) || 1),
                }));
                if (e !== alt.get(g)) anders = true;
                neu.set(g, e);
            }
            bestand.eintrag = neu;
            if (anders) {
                bestand.liste = [...neu.values()];
                w._dachWahl = null;
            }
            return bestand.liste;
        };
        const raumTakt = (K) => {
            const W = B.welt;
            const w = B.wirt;
            if (!W || !W.raum) return;
            const quelle = B.raumQuelle ? B.raumQuelle() : null;
            if (quelle ? !raumQ || quelle.obj !== raumQ.obj || quelle.decken !== raumQ.decken : raumQ)
                B.raumDecken(quelle && quelle.decken, quelle && quelle.obj);
            if (!w) return void W.raum(null);
            let liste = bestandTakt(w);
            // das Anatomie-Haus ist kein Werk des Ofens: sein Raum tritt als eigener Eintrag hinzu (nur seine Decken)
            if (raumQ && !bestand.eintrag.has(raumQ.obj)) {
                const e = eintragAn(raumQ.obj, raumQ.eintrag, (s) => ({
                    type: "werk",
                    _hausHuelle: raumQ.huelle || (raumQ.huelle = w.constructor._huellePacken({ teile: [], decken: raumQ.decken }, "studio:raum")),
                    _hausHuelleSkala: s * (raumQ.obj._huelleSkala || 1),
                }));
                if (e !== raumQ.eintrag) [raumQ.eintrag, raumQ.liste, w._dachWahl] = [e, null, null];
                if (!raumQ.liste || raumQ.liste[0] !== liste[0] || raumQ.liste.length !== liste.length + 1) raumQ.liste = [...liste, e];
                liste = raumQ.liste;
            }
            w.state.architectures = liste;
            w.state.camera = K;
            if (!raumQ) return void W.raum(null);
            w._dachTakt();
            const { q, s, g } = W.raumSonne();
            w._raumSonneTakt(q, s, g);
            W.raum(w._raumAmAuge(), w._raumFeldAmAuge || 0);
        };
        // darf dieses Bild gezeichnet werden? (der Vorbau steht, das Licht liegt, die Bühne ist treu, die Leine ist frei)
        B.darf = (K) => {
            if (nacktAn) kleiden();
            // DER HALTER BEIM NAMEN (platz1 11.12.): jedes Tor, das das Bild hält, schreibt `B.haelt` — der Wurf des ersten Bilds nennt ihn
            B.haelt = "bauWenn (der Vorbau baut noch)";
            if (bauWenn(K)) return false;
            // ein Licht nach dem Tausch von welt-licht trägt neue Tafeln: die Luft folgt ihnen im selben Bild
            if (B.wirt && B.welt && B.wirt.state.atmoLut !== B.welt.tafeln) luftLegen();
            raumTakt(K);
            const L = B.welt;
            if (wurzel.__weltLicht.buehneZeichnet(L, szene, R)) return !(B.haelt = null);
            B.haelt = `buehneZeichnet: ${!L ? "kein Licht" : L.halb && L.halb.size && !L.erbt ? `halbes Licht (${L.halb.size} Teile: ${[...L.halb].slice(0, 3).map(String).join(", ")})` : L.belichtung == null ? "die Belichtung leer" : `${L.imFlug} Bilder im Flug oder ein Licht-Tausch ohne Erbe`}`; // prettier-ignore
            return false;
        };
        // DAS BILD GILT NUR GANZ (studio17 7.12.; Fund himmel1 3b21d47eba „Studio bild zeichnet Grund und Himmel schwarz“): `B.bild` ist
        // das EINE Tor jedes Lesers (der Takt, das erste Bild von `S.bau`, die Warter und Posen der Werkbank) — es meldete „gezeichnet“,
        // auch wenn die Erst-Zeichnung des Wirts Bürger der Szene warten ließ. Nach einem heißen Tausch des Lichts baut jeder direkt
        // gezeichnete Stoff (Kuppel, Grund, Haus, Leiber) seinen Knoten-Graphen in Raten unter der Frist der Aufgabe neu, nur das
        // Bündel spielt seine alte Aufnahme: das Bild des Zugs zeigte das Bündel vor Schwarz (Zug 311: Luma 70 → 24, dunkle Fläche
        // 83 %), dasselbe Studio 20 s später ganz. Jetzt zählt die Bühne mit Stamm ihr Bild wie die Welt ihr Weltbild (dirigent-takt:
        // die Liste `bildWartet` leert sich am Anfang jedes Bilds, `_bildWartet` nennt, wer zeichnen wollte und nicht zeichnete): ein
        // Bild mit Wartenden gilt nicht, und der Vorbau baut, was wartete (Raten von LADE_TAKT_MS, bis kein Bau mehr wartet), bevor
        // das nächste gilt. `B.luecke` nennt die Wartenden des letzten Bilds { n, zeuge }. Band: Epic 2024, Unreal Movie Render Queue
        // — „Engine Warm Up Count“ 32 Bilder: aufgenommen wird erst, wenn PSO-Bau und Streaming das Bild ganz machten.
        // DER STOFF, DER BRICHT, HÄLT DAS BILD (platz5 A41; W3C WebGPU 2024 §22: ein ungültiges Programm macht 1 von 1 Befehlspuffer
        // ungültig — das Bild schwarz): bis hier warf ein Stoff im Takt jedes Bild neu und stumm. Jetzt steht sein Fehler als
        // `B.stoffFehler` (der Wurf hier, der Fehler der GPU im Ohr von `B.steht`), die Bühne zeichnet nicht, bis ein Zug ihn heilt
        // (`stoffNeu`, Zug `tausch`) — der Zug nennt ihn als FEHLER STOFF
        B.stoffFehler = null;
        B.stoffWarf = (wie, e) => (B.stoffFehler = B.stoffFehler || "FEHLER STOFF: " + wie + " — " + String((e && e.message) || e).split("\n").map((z) => z.trim()).filter(Boolean).slice(0, 4).join(" ⏎ ").slice(0, 600)); // prettier-ignore (die Zeile des Programms, an der die GPU brach, steht im Wurf)
        B.stoffNeu = () => {
            let n = 0;
            B.stoffFehler = null;
            szene.traverse((x) => [].concat(x.material || []).forEach((m) => ((m.needsUpdate = true), n++)));
            return n;
        };
        B.bild = (K) => {
            if (!B.darf(K)) return false;
            if (B.stoffFehler) return !(B.haelt = `stoffFehler: ${String(B.stoffFehler.message || B.stoffFehler).split("\n")[0]}`);
            // DIE KETTE DER WELT (studio11 7.12.): die Bühne mit Stamm zeichnet durch die Post-Kette ihres Wirts (`_buehneBild`) —
            // Vor-Belichtung, Glühen, Auge der Nacht, örtliche Adaption und Tonkurve wie die Welt
            B.wirt._erstZeichnungStand().bildWartet.clear();
            wahlTakt();
            try {
                B.wirt._buehneBild(szene, K, B.welt);
            } catch (e) {
                console.error(B.stoffWarf("ein Stoff warf im Bild", e));
                return false;
            }
            if (!B.bildN++) B.kalt.bild = Math.round(jetzt() - t0Kalt);
            const l = (B.luecke = B.wirt._bildWartet());
            if (l.n > 0) {
                bauObjekt = new WeakMap();
                return false;
            }
            if (B.kalt.ganz == null) B.kalt.ganz = Math.round(jetzt() - t0Kalt);
            return true;
        };
        // DIE WAHL DER SEITE AN DER EINEN BÜHNE (platz7 A126; der Einbau schreibt sie als `export const WAHL`, entwurf-saug `entwurfWahl`):
        // ein Entwurf trägt keine eigene Szene mehr, das Studio stellt das Werk seines Bauers HIER hin und reicht die Zahlen der Seite als
        // Wahl — die Führung bleibt die Sonne der Welt, jedes Nebenlicht ist ein Richtlicht ohne Schatten mit seinem ANTEIL an ihr (je Bild
        // aus der Sonne von jetzt: Tag und Nacht tragen dasselbe Verhältnis), seiner Richtung zum Werk und seiner Farbe; der Nebel geht als
        // Extinktion β in die Luft der Welt (nie unter ihrer eigenen), Umgebung und Tonkurve trägt der Himmel und das Auge der Welt.
        // B.wahl(null) nimmt alles zurück. Ein Nebenlicht über der Führung bricht das Gesetz der Beleuchtung (ASC Manual 2013, Lighting
        // ratio: Führung:Füllung 2:1 bis 8:1, nie unter 1:1) — der Nerv meldet es mit Wert und Schwelle
        const wahlLichter = [];
        B.wahlIst = null;
        B.wahl = (w) => {
            for (const l of wahlLichter.splice(0)) {
                szene.remove(l, l.target);
                l.dispose();
            }
            B.wahlIst = w || null;
            ferneAn = null;
            for (const n of (w && w.neben) || []) {
                const l = new T.DirectionalLight(n.farbe, 0);
                l.name = "wahl " + n.wer;
                l.userData.wahl = n;
                l.position.fromArray(n.richtung).multiplyScalar(10);
                szene.add(l, l.target);
                wahlLichter.push(l);
            }
            luftLegen();
            if (B.welt) B.grundSetzen();
            else B.steht.then(() => B.grundSetzen());
            return B.wahlIst;
        };
        // DAS AUGE DER SEITE (A126, `entwurfWahl` auge.anzeige): die Blende der Bühne steht so, dass die 18-%-Karte unter der Kurve der
        // Welt das Bild trägt, das sie auf der Seite trug (ISO 2720: die Karte eicht das Auge) — `kartenWeg(D)` ist die Kurve der Welt
        // rückwärts (welt-licht `tonKurveZurueck`), das k·L, das die Anzeige D gibt; der Faktor über dem Gesetz ist kartenWeg(D) ÷
        // zielKarte, gesetzt beim EINEN Schreiber der Bühne (welt-licht `augeSetzen`)
        const kartenWeg = (D) => wurzel.__weltLicht.tonKurveZurueck(D);
        B.augeMal = () => (B.wahlIst && B.wahlIst.auge && B.wahlIst.auge.anzeige > 0 ? kartenWeg(B.wahlIst.auge.anzeige) / wurzel.__weltLicht.BELICHTUNG.zielKarte : null); // prettier-ignore
        // der Grund der Wahl ist das BILD seines Fotos: seine Albedo je Kanal durch dasselbe Auge, 0,18 · kartenWeg(Bild) ÷ kartenWeg(Karte)
        B.augeAlbedo = (rgb) => (B.augeMal() ? rgb.map((c) => (0.18 * kartenWeg(c)) / kartenWeg(B.wahlIst.auge.anzeige)) : rgb);
        // DIE FERNE DER SEITE (`entwurfWahl` hinter): ihr Grund hinter der Platte als Bild (linear), getragen von der Kuppel der Bühne
        // (welt-licht `ferneSetzen`) — je Bühne einmal, nach einem Tausch von welt-licht erneut
        let augeGemeldet = false,
            ferneAn = null;
        const wahlTakt = () => {
            const mal = B.augeMal() || 1,
                W = B.welt;
            if (W && W.augeSetzen && W.augeMal !== mal) W.augeSetzen(mal);
            if (W && W.ferneSetzen && ferneAn !== W) {
                const h = B.wahlIst && B.wahlIst.hinter;
                W.ferneSetzen(h ? new T.Color(h).toArray() : null);
                ferneAn = W;
            }
            // DER NERV DES AUGES: die Bühne trägt den Faktor der Wahl, und der Renderer die Belichtung ihres EINEN Schreibers
            // (Schwelle 1 %, die Stufe der 8-bit-Anzeige) — still, bis ein zweiter Schreiber die Blende verstellt
            if (W && W.augeSetzen && !augeGemeldet && W.belichtung > 0) {
                const k = B.renderer.toneMappingExposure;
                if ((W.augeMal !== mal || Math.abs(k / W.belichtung - 1) > 0.01) && B.wirt && typeof B.wirt._bruchMelden === "function") {
                    augeGemeldet = true;
                    B.wirt._bruchMelden(`WAHL DES AUGES: Belichtung ${k} statt ${W.belichtung} (Faktor ${W.augeMal} statt ${mal.toFixed(3)}, auge.anzeige ${B.wahlIst && B.wahlIst.auge ? B.wahlIst.auge.anzeige : "-"}, Schwelle 1 %) — Täter: ein Schreiber neben welt-licht augeSetzen`); // prettier-ignore
                }
            }
            for (const l of wahlLichter) {
                // die Stärke schreibt die Bühne der Welt aus der Sonne DES Bilds (welt-licht, nach dem Wurf) — hier wacht der Nerv
                const a = l.userData.wahl.anteil;
                if (!(a <= 1) && !l.userData.gemeldet && B.wirt && typeof B.wirt._bruchMelden === "function") {
                    l.userData.gemeldet = true;
                    B.wirt._bruchMelden(`WAHL DER BÜHNE: das Nebenlicht „${l.userData.wahl.wer}“ trägt ${a} der Führung (Schwelle 1, ASC Lighting ratio ≥ 1:1) — Täter: entwurf-saug entwurfWahl`); // prettier-ignore
                }
            }
        };
        B.wahlNerv = wahlTakt;
        // ── DAS WERK DER WELT: der Stamm ohne Ankunft, EIN Wirt je Bühne, EIN Faden je Seite ──
        // DER WIRT TRÄGT DAS BUCH DER WELT (w28-studio-seiten): Rezepte, Regler-Zeilen, Art-Gesetz und Wahrnehmung gehen durch die
        // Ingest-Glieder der Welt (`_foundryIngestRecipes` · `_foundryIngestWorldParams` · `_foundryIngestRenderConfig`) — danach
        // liest jedes Glied des Stamms sie wie in der Welt (die Art eines Rezepts, die Welt-Skala, der Wind der Art, das Budget).
        // Die Stufen-Blende ruht (`lodMaskOn`): das Werk steht in der Stufe, die das Studio wählt, nie in einer Blende am Auge.
        let [faden, quelle, engineSteht, letzterBau] = [null, null, null, null];
        B.engine = () =>
            engineSteht ||
            (engineSteht = weltEngine().then(async (A) => {
                const wirt = new A();
                Object.assign(wirt.state, { renderer: R, scene: szene, rendererReady: true, lodMaskOn: false });
                // DIE SAAT DER BÜHNE (landmarken-9): der Wirt trägt die Welt, die das EINE Heil jeder Welt gibt (`_weltMetaHeil`: die
                // Eingangs-Welt) — der Stoff des Baums liest den Wind seiner Saat (`_windDirAt`, seit wind-boee-haus); ohne sie brach
                // jedes Werk eines Baums auf der Bühne beim Namen (blick:werk eiche: „Die Saat der Welt fehlt“). Kam die Heimat, ist
                // es IHRE Saat (E2) — bis hier stand jede Bühne auf der Saat des Eingangs, auch im Tor einer anderen Welt.
                if (weltSaat) wirt.state.worldMeta.seed = weltSaat;
                A._weltMetaHeil(wirt.state.worldMeta);
                quelle = weltQuelle(A);
                faden = weltFaden(A, quelle);
                buchIn(wirt, await faden.buch);
                // DER WURF DER WELT: mit dem Wirt IST der Wurf eines Knotens ein Bit seiner Ebenen (`_wurfEbene`, K72), der Schatten-
                // Zwilling eines Leibs liegt NUR dort — die Schatten-Kamera der Sonne sieht die Wurf-Ebene mit
                sonne.shadow.camera.layers.enable(A.SHADOW_TWIN_LAYER);
                // DER LEIB DER WELT IST EIN BÜNDEL (`_leibHuelle`): seine Aufnahme hält in der Welt ihr Render-Chokepoint wahr
                // (`_leibBuendelStand`); die Bühne nimmt ihn je Bild neu auf — sonst spielte er die Aufnahme des Vorbaus ab, der
                // nichts zeichnet, und stand im Blick des ersten Bilds (blick:werk wolf: Anteil 0, dann vier Blicke derselbe Leib)
                szene.onBeforeRender = () => buendel.forEach((b) => (b.needsUpdate = true));
                if (weltSaat) wirt.state.worldMeta.seed = weltSaat; // die Heimat kam, während das Buch reiste
                return (B.wirt = wirt);
            }));
        // das Buch der Welt aus der Geburt des Fadens im Wirt (die Ingest-Glieder der Welt)
        const buchIn = (wirt, m) => {
            wirt._foundry = { wirt: true, ready: true, recipes: null, cache: new Map(), pending: new Map(), buchDa: Promise.resolve(), buchRoh: m };
            wirt._foundryIngestRecipes(m.book, m.paramsByKind, m.kindPolicy, m.stammbaum);
            wirt._foundryIngestWorldParams(m.worldParams);
            wirt._foundryIngestRenderConfig(m.renderConfig);
            if (!wirt._foundry.recipes) throw new Error("DIE BÜHNE: das Buch der Welt kam ohne Rezepte");
        };
        // DER TAUSCH AN DER BÜHNE (studio 5, 6.12.; der Tausch der Seite `tausch` ruft ihn, nachdem die neuen Namensräume stehen und
        // bevor die Seite annimmt): derselbe Weg wie `kernTausch` der Welt, an den Tafeln des Stamms, die er liest — die Gedächtnisse
        // des Kerns (`KERN_TAUSCH[id].memo`) fallen, die Zahlen beim Laden (`_kernKopien`) lesen neu, der Strom der Gesetze vergisst
        // den Kern (`_gesetzStromMemo`), jede Vorlage des Ofens fällt (`_ofenKernFaellt([""])`: die Bühne trägt EIN Werk, nie eine
        // Herde — der Neuguss kostet das Studio, nie die Welt), der Faden der Bühne entsteht neu aus den Texten, die der Server JETZT
        // trägt (die Quelle der Bühne bleibt und nimmt nur die getauschten Texte, `ersetze` — dieselben Bytes, die die Seite las;
        // `vorbau`: der neue Faden rechnet das stehende Werk sofort), und sein Buch geht durch dieselben Ingest-Glieder; die Körper im Cache fallen mit
        // dem alten Buch (der alte Cache geht mit dem alten `_foundry`; das Werk auf der Bühne gibt `B.werkFort` frei, sobald das neue
        // steht — nie eine Geometrie im Bild). Der nächste Bau (`S.bau`, die Annahme der Seite) zeichnet das Werk am neuen Buch. Band: Flutter Hot Reload —
        // geänderter Code baut jedes abgeleitete Objekt neu, der Zustand der Seite bleibt (docs.flutter.dev/tools/hot-reload).
        //   B.tausch(ns [Namensräume], kerne [Zeilen des Manifests], texte [[Pfad ab der Wurzel, Text]]) → { ms, kerne, rezepte, vorbau }
        B.faedenSteht = () => !!engineSteht;
        // die Seite tauschte ohne ein Buch des Fadens (`tausch`, `fadenLiest`): der Faden bleibt, der Vorbau danach baut in Raten
        B.seiteGetauscht = () => ((buehneGetauscht = true), { ms: 0, kerne: [], faden: "steht" });
        B.tausch = async (ns, kerne, texte) => {
            const t0 = jetzt();
            buehneGetauscht = true; // der Vorbau danach baut in Raten (`kaltBau`)
            const wirt = await engineSteht;
            const A = wirt.constructor;
            const G = A.GESETZ_KERNE;
            const pfade = new Set([...kerne, ...Object.keys(G).filter((k) => ns.indexOf(G[k]) >= 0)]);
            for (const id of pfade) for (const k of (A.KERN_TAUSCH[id] && A.KERN_TAUSCH[id].memo) || []) A[k] = null;
            for (const k of A._kernKopien) if (pfade.has(k.kern)) A[k.name] = k.lies(wurzel[G[k.kern]]);
            const GM = A._gesetzStromMemo;
            if (GM) for (const k of [...GM.keys()]) if (pfade.has(k.slice(0, k.indexOf(":")))) GM.delete(k);
            wirt._ofenKernFaellt([""]);
            [wirt._gattungLeibMemo, wirt._wsOvenMemo] = [null, null];
            for (const [d, text] of texte || [])
                await quelle.frage({ type: "ersetze", url: new URL(d + "?v=" + A.VERSION, weltBasis()).href, blob: new Blob([text], { type: "text/javascript" }) }); // prettier-ignore
            faden.ende();
            faden = weltFaden(A, quelle);
            if (letzterBau) faden.vorbau(letzterBau);
            buchIn(wirt, await faden.buch);
            return { ms: Math.round(jetzt() - t0), kerne: [...pfade], rezepte: Object.keys(wirt._foundry.recipes).length, vorbau: !!letzterBau };
        };
        const buendel = new Set();
        // DAS BUCH: je Rezept seine Art, je Art ihre Regler-Zeilen und ihr Budget je Stufe — die EINE Liste der Übersicht
        B.buch = () =>
            B.engine().then((wirt) => {
                const f = wirt._foundry;
                const L = (wirt.constructor._studioRenderConfig || {}).lod || {};
                return { rezepte: f.recipes, regler: f.paramsByKind, stufen: L.kindStages || {}, budget: L.budget || {}, art: wirt.constructor.KIND_POLICY };
            });
        // DAS WERK w = { preset, seed, lod, ov } (Art und Rezept nennt das Buch) → die Gestalt, wie die Welt sie zeichnet:
        //   · der Leib (Tier, Mensch): der Ofen der Welt-Werkstatt (`_workshopOvenPreview` → `_buildCreatureGroup` · `_buildHumanGroup`:
        //     Vorlage, Klon, Gelenk-Gestalt mit beiden Stufen, Welt-Maß) — der Guss gehört der Bühne (`werkFort`)
        //   · jede andere Art: die Lieferung des Fadens durch `_foundryBuildGroup` (Stoff der Welt, Wind und Stempel der Art) und
        //     `_foundryFlatTeile` (die Teile des Flats der Welt: Welt-Skala, verschmolzen, das Rad je Ecke, der Flügel als Instanz)
        // Die Prägung klemmt der Prüfer der Übergabe (`_studioWerkPruefen`): die Bühne zeichnet, was die Welt aus dem Werk baut.
        // g.userData.werk = { art, rezept, seed, ov (die Prägung), lod, welt (das Werk der Welt oder null), fluegel, raeder, leib, tris, null: die Höhe des Bodens im Rahmen des Werks, getoent: Teile mit Instanz-Farbe }
        const nichtsTeil = (x) => !x.isMesh || !x.geometry;
        B.werk = (w) =>
            B.engine().then(async (wirt) => {
                const A = wirt.constructor;
                const rec = wirt._foundryRecipeFor(w.preset);
                if (!rec) throw new Error("DIE BÜHNE: das Buch der Welt kennt das Rezept „" + w.preset + "“ nicht");
                // DAS WERK DER WELT (`w.welt`: { gestalt, lod, rot }, gelesen am Eintrag der Welt — `_foundryGestaltFor`, `_lodLevel`,
                // `rotationY`): die Bühne zeichnet den Körper, den die Welt an dieser Stelle bestellt — ihre Gestalt, ihre Stufe und ihr
                // Stempel (`studioOv`) ungeklemmt, wie `_foundryRequest` ihn nimmt. Der Prüfer der Übergabe gilt dem Weg Studio → Welt;
                // dieses Werk kommt aus der Welt und geht nirgends hin
                const ww = w.welt && typeof w.welt === "object" ? w.welt : null;
                const lod = ww && Number.isInteger(ww.lod) ? ww.lod : w.lod | 0;
                const hatOv = w.ov && typeof w.ov === "object" && Object.keys(w.ov).length > 0;
                const seed = ww && Number.isInteger(ww.gestalt) ? ww.gestalt : Number.isInteger(w.seed) ? w.seed : 1;
                const praegung = !hatOv ? null : ww ? w.ov : wirt._studioWerkPruefen(rec.kind, w.preset, w.ov, seed);
                if (hatOv && !praegung) throw new Error("DIE BÜHNE: die Welt nimmt das Werk nicht (" + rec.kind + " " + w.preset + ": der Prüfer der Übergabe)");
                const ov = wirt._foundryGestaltOv(praegung);
                const g = new T.Group();
                const werk = (g.userData.werk = { art: rec.kind, rezept: w.preset, seed, ov: praegung, lod, welt: ww, fluegel: [], raeder: [], leib: null, tris: 0, frei: 0, null: 0, getoent: 0 });
                // DIE GESTALT EINES BEWOHNERS (`w.gestalt`: das `ov` einer Gestalt der Welt, `_bewohnerGestalten` — Gesicht, Kopf, Tracht):
                // der Leib gießt sie über DENSELBEN Weg wie die Welt (`_bewohnerLeibAn`: `_buildHumanGroup(G.ov)` unter dem Sentinel des
                // Mitspielers, ohne die Übergabe des Spielers) — bis hier schluckte der Prüfer der Übergabe jede Zahl außer seinen acht
                // Zeilen, und die Bühne zeigte für jede Gestalt denselben Menschen (24 Saaten, L1, L2: je 53 776 Dreiecke, tag 23)
                const gestalt = w.gestalt && typeof w.gestalt === "object" && rec.kind === "koerper" ? w.gestalt : null;
                const peer = wirt._activePeerUebergabe;
                if (gestalt) wirt._activePeerUebergabe = {};
                let ofen;
                try {
                    ofen = wirt._workshopOvenPreview(rec, w.preset, gestalt ? Object.assign({}, ov || {}, gestalt) : ov, lod);
                } finally {
                    if (gestalt) wirt._activePeerUebergabe = peer;
                }
                if (ofen !== undefined) {
                    wirt._wsOvenMemo = null; // der Guss gehört der Bühne, nie dem Memo der Werkstatt
                    if (!ofen) throw new Error("DIE BÜHNE: der Ofen der Welt gießt keinen Leib (" + rec.kind + " " + w.preset + ")");
                    g.add(ofen);
                    werk.leib = ofen;
                    ofen.traverse((x) => x.isBundleGroup && buendel.add(x));
                } else {
                    const r = await faden.bau((letzterBau = { preset: w.preset, seed, lod, ov }));
                    // der Stein außer der Zeile (E8.1): der Ausgang des Fadens zählt ihn nach der Zeile (`budget.frei`, phyto budgetFrei)
                    werk.frei = (r && r.budget && r.budget.frei) || 0;
                    const roh = r && r.meshes && r.meshes.length ? wirt._foundryBuildGroup(r.meshes, { lod, preset: w.preset }) : null;
                    if (!roh) throw new Error("DIE BÜHNE: der Faden liefert kein Werk (" + w.preset + " L" + lod + (r && r.bruch ? ": " + r.bruch : "") + ")");
                    const I = wirt._foundryWorldScaleMatrix(w.preset);
                    // DIE HÜLLE DES WERKS (w28-innenlicht, wie der Eintrag der Welt `_hausHuelleSetzen`): die gepackte Hülle der Lieferung
                    // (`_foundryBuildGroup`) und die Skala der Welt — ihre Decken tragen das Raum-Licht (`B.raumDecken`)
                    g._huelle = roh._huelle || null;
                    g._huelleSkala = I && I.elements ? I.elements[0] || 1 : 1;
                    // DIE FARBE JE TEIL UND JE EINTRAG (die EINE Slot-Farbe der Welt, `_archSlotColor`): die Farbe des Teils × der Ton des
                    // Eintrags (`tintH/S/V`, ein Werk der Welt bringt ihn mit; sonst weiß) auf jedem Stoff, der ihn nimmt
                    // (`useInstanceTint`) — die Welt schreibt sie als Instanz-Farbe, die Bühne ebenso: das Teil steht als EINE Instanz
                    const ton = new T.Color(1, 1, 1);
                    if (ww && Array.isArray(ww.tint) && ww.tint.length === 3 && ww.tint.every(Number.isFinite)) ton.setRGB(...ww.tint);
                    for (const lf of wirt._foundryFlatTeile(roh, wirt._foundryKoerperKey(w.preset, seed, lod, ov), lod, I, true)) {
                        const farbe = wirt._archSlotColor(lf, ton);
                        let m;
                        if (farbe) {
                            m = new T.InstancedMesh(lf.geom, lf.mat, 1);
                            m.setMatrixAt(0, new T.Matrix4());
                            m.setColorAt(0, farbe);
                            werk.getoent++;
                        } else m = new T.Mesh(lf.geom, lf.mat);
                        m.matrixAutoUpdate = false;
                        m.matrix.copy(lf.localMatrix);
                        m.castShadow = lf.teilWirft;
                        m.receiveShadow = true;
                        if (lf.tuer) werk.fluegel.push({ mesh: m, tuer: lf.tuer, welt: I });
                        if (lf.rad) werk.raeder.push({ mesh: m, rad: lf.rad });
                        g.add(m);
                    }
                    B.fluegel(g, null);
                }
                // gezählt wird, was das Auge sieht: die Gelenk-Gestalt trägt beide Stufen, nur eine zeichnet (Ebene 0 des Auges)
                const sieht = (x) => {
                    for (let p = x; p; p = p.parent) if (!p.visible) return false;
                    return (x.layers.mask & 1) !== 0;
                };
                g.traverse((x) => nichtsTeil(x) || !sieht(x) || (werk.tris += (x.geometry.index ? x.geometry.index.count : x.geometry.attributes.position.count) / 3));
                return g;
            });
        // DIE FLÜGEL EINES WERKS (Tor, Haustür) beim Öffnungs-Anteil `act` 0..1 (eine Zahl, oder je Flügel `act(tuer, ruhe)`) — der
        // Schwenk der Welt (`_fluegelSchwenk`, das EINE Tür-Gesetz porta TUER_GESETZ). Ohne Wort die Ruhe der Welt aus der Ferne:
        // das Tor in seiner Fern-Pose (`_tuerFernAnteil`), die Haustür (gebacken offen) zu.
        const [fA, fB] = [new T.Matrix4(), new T.Matrix4()];
        B.fluegel = (g, act) => {
            const A = B.wirt.constructor;
            for (const f of g.userData.werk.fluegel) {
                const ruhe = Number.isFinite(f.tuer.offen) && f.tuer.offen !== 0 ? 0 : A._tuerFernAnteil();
                const a = act == null ? ruhe : typeof act === "function" ? act(f.tuer, ruhe) : act;
                A._fluegelSchwenk(f.tuer, a * A._tuerOffenRad(), fA, fB);
                f.mesh.matrix.multiplyMatrices(f.welt, fA);
                if (f.tuer.basis) f.mesh.matrix.multiply(f.tuer.basis);
                f.mesh.matrixWorldNeedsUpdate = true;
            }
            sonne.shadow.needsUpdate = true;
        };
        // DIE PASSAGE EINES TORS (w28-studio-seiten): die Membran der Welt (stamm Siedlung/tor: `_torGesetzFor` → `_membranMaterialFor`
        // · `_membranGeometryFor`, EIN Graph je Gesetz, TSL) vor dem Tor der Bühne — bis hier trug das Tor-Labor ihren r128-GLSL-
        // Zwilling. Ihr Fenster zeigt, wie im Labor, die Welt der Bühne selbst: EIN Panorama von der Tor-Mitte (`panorama`,
        // gelesen) als Zeile im Atlas der Ziele der Welt (`_torZielEinsetzen`). Die Passage steht NEBEN dem Werk (das gesetzte
        // Werk der Welt trägt keine, die Station studios.K4 misst das Werk allein).
        //   passage(w) → Mesh (userData.passage: { tor, u })   passageTakt(mesh, zeit, act)   passageFort(mesh)
        // DAS FENSTER IST DAS LEBENDE TOR: jedes `passage()` setzt den Blick aus dem Tor, das es baut (seine Mitte), und schießt das
        // Panorama in DIESELBE Zeile des Atlas (die Ordnung des Wirts: Zeile n liegt bei n · w · h, `_torZielEinsetzen`) — ebenso
        // jede neue Stunde (`B.uhr`). Jede stehende Passage ist im Schuss verborgen (`lebend`): das Fenster zeigt die Welt hinter
        // dem Tor, nie sich selbst. Bis hier schoss die Bühne EINMAL je Seite: nach „Mittag“ trug die Membran den Morgen, nach
        // einem anderen Tor die Mitte des ersten.
        let [zielZeile, zielBlick] = [null, null];
        const lebend = new Set();
        const fensterSchuss = () => Promise.resolve(panorama(T, R, szene, zielBlick.mitte, { lesen: true, verbergen: [...lebend, ...zielBlick.verbergen] }));
        const fensterNeu = () =>
            zielZeile &&
            zielZeile.then((zeile) =>
                fensterSchuss().then((P) => {
                    const [G, Z] = [B.wirt.constructor.TOR_ZIEL, B.wirt._torZiele()];
                    Z.tex.image.data.set(B.wirt.constructor._rgb9e5AusHalb(P.daten), zeile * G.w * G.h);
                    Z.tex.needsUpdate = true;
                    return zeile;
                })
            );
        // EIN STOFF JE MEMBRAN (`alt` = die stehende Passage): trägt das neue Tor dasselbe Gesetz (derselbe Graph,
        // `_membranGraph`), schreibt der Gesetz-Wert nur die Stoff-Werte (`_membranWerte`) und die Gestalt in sie und gibt
        // DIESELBE Passage zurück — kein neuer Stoff, keine neue Pipeline. Bis hier baute jeder Gesetz-Wert einen neuen
        // `_membranMaterialFor` (H7 portale p95 Gesetz-Wert 304/316 ms > 200 ms). Ein anderes Gesetz ist ein anderer Graph:
        // dann baut es neu.
        B.passage = (w, verbergen, alt) =>
            B.engine().then(async (wirt) => {
                const A = wirt.constructor;
                const hatOv = w.ov && typeof w.ov === "object" && Object.keys(w.ov).length > 0;
                const tor = wirt._torGesetzFor({ type: A.KIND_POLICY.gate.prefix + w.preset, studioOv: hatOv ? wirt._foundryGestaltOv(wirt._studioWerkPruefen("gate", w.preset, w.ov, 1)) : null });
                if (!tor) throw new Error("DIE BÜHNE: das Tor-Gesetz der Welt kennt „" + w.preset + "“ nicht");
                // ein Gesetz-Wert (dieselbe Mitte) schießt nie neu: das Fenster gilt, bis die Mitte wandert oder die Stunde wechselt
                const gleich = zielBlick && zielBlick.mitte[1] === tor.mu.centerY;
                zielBlick = { mitte: [0, tor.mu.centerY, 0], verbergen: verbergen || [] };
                zielZeile = gleich
                    ? zielZeile
                    : zielZeile
                    ? fensterNeu()
                    : fensterSchuss().then((P) => {
                          const z = { world: "buehne", zeile: null };
                          wirt._torZiele();
                          wirt._torZielEinsetzen([[z, P.daten]]);
                          return z.zeile;
                      });
                const zeile = await zielZeile;
                if (alt && lebend.has(alt) && alt.material.colorNode === wirt._membranGraph(tor.gesetz).colorNode) {
                    wirt._membranWerte(tor, zeile, 0, alt.material.userData.tor);
                    const [geo, vor] = [wirt._membranGeometryFor(tor), alt.userData.passage.tor];
                    if (geo !== alt.geometry) {
                        const memo = wirt._membranGeoMemo;
                        if (memo && memo.get(vor.key) === alt.geometry) memo.delete(vor.key);
                        alt.geometry.dispose();
                        alt.geometry = geo;
                    }
                    alt.userData.passage.tor = tor;
                    return alt;
                }
                const built = wirt._membranMaterialFor(tor, zeile, 0);
                const mesh = new T.Mesh(wirt._membranGeometryFor(tor), built.mat);
                [mesh.castShadow, mesh.receiveShadow] = [false, false];
                mesh.userData.passage = { tor, u: built.u };
                lebend.add(mesh);
                return mesh;
            });
        // der Atem der Passage wie der Membran-Takt der Welt (`_tickPortalMembranes`): Zeit, Öffnung, Puls, Tiefe der Welle
        B.passageTakt = (mesh, zeit, act) => {
            const { tor, u } = mesh.userData.passage;
            const MG = tor.gesetz;
            u.time.value = zeit;
            u.act.value = act;
            u.pulse.value = 0.5 + 0.5 * Math.sin(zeit * MG.puls);
            u.waveDepth.value = tor.mu.zFace * (MG.aktivDepth[0] + MG.aktivDepth[1] * act);
            // die Belichtung des Zielbilds liest der Stoff selbst (licht-eine-skala: `_vorBelichtung().k` = toneMappingExposure);
            // ihre Kopie je Takt fiel dort, hier warf sie in jedem Bild der Tor-Seite (gate:studio-huelle, „uBelicht of undefined“)
        };
        // die Passage geht: ihr Stoff gehört ihr, ihre Geometrie dem Memo des Wirts je Gestalt und Stempel — sie fällt mit
        B.passageFort = (mesh) => {
            if (!mesh) return;
            lebend.delete(mesh);
            if (mesh.parent) mesh.parent.remove(mesh);
            const memo = B.wirt._membranGeoMemo;
            if (memo && memo.get(mesh.userData.passage.tor.key) === mesh.geometry) memo.delete(mesh.userData.passage.tor.key);
            mesh.geometry.dispose();
            mesh.material.dispose();
        };
        // die Gestalt eines Werks geht: der Leib über den EINEN Abschied der Welt (`_disposeSoulGroup`), jede andere Geometrie
        // selbst (ihre Stoffe gehören dem Wirt: geteilt, nie entsorgt); was der Wirt zum Entsorgen vormerkt, fällt hier
        B.werkFort = (g) => {
            if (!g) return;
            if (g.parent) g.parent.remove(g);
            const werk = g.userData.werk;
            g.traverse((x) => x.isBundleGroup && buendel.delete(x));
            if (werk && werk.leib) B.wirt._disposeSoulGroup(werk.leib);
            else g.traverse((x) => x.isMesh && x.geometry && x.geometry.dispose());
            const P = B.wirt && B.wirt.state.pendingDisposals;
            if (P && P.size) {
                const fort = [...P];
                P.clear();
                R.backend.device.queue.onSubmittedWorkDone().then(() => fort.forEach((x) => x.dispose()));
            }
        };
        // DIE ZEILE DER BÜHNE: Früh · Mittag · Spät · Welt · Wetter · Jahr · Nackt — dieselbe in jedem Studio (`leisteBauen`, der Wirt
        // ist diese Bühne); `liest` nennt die Fächer, die ein Studio mit der Bühne in eigener Hand trägt (`zeileFach`, ohne: alle)
        B.leiste = (ziel, beiWechsel, liest) => {
            const L = leisteBauen(
                ziel,
                {
                    stunden: B.stunden,
                    uhr: (u) => B.uhr(u),
                    uhrIst: () => uhr,
                    weltStunde: B.weltStunde,
                    wetter: B.wetter,
                    wetterIst: B.wetterIst,
                    jahr: B.jahr,
                    jahrIst: B.jahrIst,
                    nackt: B.nackt,
                    istNackt: B.istNackt,
                    grund: B.grundSetzen,
                    grundIst: B.grundIst,
                    steht: () => B.steht,
                },
                beiWechsel,
                liest
            );
            B.leisteNeu = L.neu;
            (B.dom = B.dom || []).push(L.z); // die Leiste gehört der Bühne: fällt sie im Seiten-Lauf, fällt ihre Leiste (`buehneWeg`)
            return L.z;
        };
        // DER STAND EINES WERKS AUF DER BÜHNE: der Boden der Bühne (die Wahl `o.grund` / `?grund=`, `grundDerWahl`;
        // Vorgabe der Boden der Atmosphäre, die gemessene Welt-Albedo `ATMO_BODEN` — derselbe, den der Rückstrahl liest) an der Null des
        // Werks, die Sonne über ihm, ihr Schatten-Feld um seine Hüllkugel. Die Null: ein gesetztes Werk steht mit seinem Ursprung
        // auf dem Boden (das Haus mit dem Keller im Gelände, der Baum mit den Wurzeln — die Welt setzt es so), ein Werk, das um
        // seinen Ursprung liegt (die Klinge: mehr als ein Drittel unter ihm), auf seinem Fuß; der Leib steht auf seiner Sohle.
        // → { mitte, rad, null }
        let grund = null,
            grundWeite = 1;
        B.stelle = (g) => {
            g.updateMatrixWorld(true);
            const bb = new T.Box3().setFromObject(g);
            const [c, hoch] = [bb.getCenter(new T.Vector3()), bb.max.y - bb.min.y];
            const rad = bb.getSize(new T.Vector3()).length() / 2;
            // das Werk einer Entwurf-Seite trägt `userData.werk === true` (sein Zeichen, A133), kein Blatt
            const werk = g.userData.werk && typeof g.userData.werk === "object" ? g.userData.werk : {};
            const y0 = g.getWorldPosition(new T.Vector3()).y;
            // ein Werk mit EIGENEM Grund (`g.userData.grund`: der Boden der Welt unter einer Linie oder Wand, er fällt mit dem Spiegel stromab
            // und trägt die Rinne) steht über der Platte der Bühne: sie liegt unter seinem tiefsten Punkt, nie auf seiner Null — dort
            // deckte sie Rinne und Wasser zu (A245: 1 von 576 Strahlen auf dem Wasser des Laufs)
            werk.null = werk.leib || g.userData.grund || bb.min.y - y0 < -hoch / 3 ? bb.min.y : y0;
            if (!grund) {
                // DER GRUND TRÄGT DAS LICHT DER WELT (studio12): mit Wirt ist er ein Stoff der Welt (`_leuchtStoff`: der Licht-Pool und
                // die Licht-Karte, wie jeder Stoff, den eine Schicht selbst baut) — bis hier lag er nachts schwarz unter der Laterne
                const stoff = new T.MeshStandardNodeMaterial({ roughness: 1, metalness: 0 });
                // die Wahl MATRIX ist ein Wert (`rasterAn`), kein zweiter Stoff: Linien je Meter, stärker je zehn, im Abstand verblassend
                const L = T.TSL;
                const p = L.positionWorld.xz;
                const linie = (m, w) => {
                    const q = p.div(m);
                    const d = L.abs(L.fract(q.sub(0.5)).sub(0.5)).div(L.fwidth(q).mul(w));
                    return L.float(1).sub(L.min(L.min(d.x, d.y), L.float(1))).mul(L.float(1).sub(L.smoothstep(0.08, 0.4, L.max(L.fwidth(q).x, L.fwidth(q).y))));
                };
                const dunkel = L.max(linie(1, 1).mul(0.55), linie(10, 1.6).mul(0.8));
                stoff.colorNode = L.materialColor.mul(L.float(1).sub(dunkel.mul(rasterAn)));
                // DIE KRUME DER ERDE (A129, gelaende-core `krumeFlaeche`): die Wahl REAL trägt das Korn des Ah — dieselben zwei Proben
                // im Atlas wie der Schnitt der Welt, Albedo (Mittel 1) und Relief; die Normale aus der Ableitung der Höhe im Schirm
                // (Mikkelsen 2010, perturbNormalArb, Steigung in Meter je Meter). Ein Wert (`krumeAn`), kein zweiter Stoff.
                const GK = wurzel.__gelaendeCore;
                if (B.wirt) {
                    const O = B.wirt.constructor._felsRechenwerkTSL(L, B.wirt._rauschAtlas().raum);
                    const wp = L.positionWorld;
                    const pxM = wp.sub(L.cameraPosition).length().mul(2).div(L.cameraProjectionMatrix.element(1).y.mul(L.screenSize.y)); // prettier-ignore
                    // ein Fn-Rumpf ohne Layout (die Zellen falten in EINER Schleife, die Proben bleiben im Graph)
                    // die Kosten hängen am Schirm und an der Nähe: die Gestalt rechnet nur, wo die Wahl REAL steht und ein Bildpunkt
                    // eine Stufe sieht (`krumeNahPxM`), fern trägt die Farbe allein (wertgleich)
                    const kr = L.Fn(() => {
                        const R = GK.schnittRausch(O, wp.x, L.float(0), wp.z);
                        const k = L.vec2(GK.krumeFlaeche(O, wp.x, wp.z, R, pxM, false).faktor, 0).toVar();
                        L.If(pxM.lessThan(GK.krumeNahPxM).and(krumeAn.greaterThan(0.5)), () => {
                            const n = GK.krumeFlaeche(O, wp.x, wp.z, R, pxM, true);
                            k.assign(L.vec2(n.faktor, n.hoehe));
                        });
                        return k;
                    })().toVar();
                    stoff.colorNode = stoff.colorNode.mul(L.mix(L.float(1), kr.x, krumeAn));
                    // DIE HÖHLUNG BLEIBT BRAUN (A129): die Kippung der Facette, die ein Bildpunkt zeigt, sättigt weich bei tan 31° (t/√(1 + (t/0,6)²)) —
                    // die Schattenseite eines Krümels trägt im klaren Himmel noch das Streulicht, Anteil 0,165 der Bestrahlung (Erbs, Klein & Duffie
                    // 1982), die Bühne reicht dem Grund davon nichts: ohne die Grenze fiel jede abgewandte Facette auf L* 0,1 (Referenz p2 1,6)
                    // 0,6 → 0,45 (tan 24°): seit die Fuge dunkelt (gelaende-core KRUME_FUGE), trug die volle Kippung das Korn über die Referenz (σL* 7,7 ↔ 5,4)
                    const KRUME_KIPP = 0.45;
                    const h = kr.y.mul(krumeAn);
                    const [sx, sy, n] = [L.positionView.dFdx(), L.positionView.dFdy(), L.normalViewGeometry];
                    const [r1, r2] = [sy.cross(n), n.cross(sx)];
                    const det = sx.dot(r1);
                    const kipp = r1.mul(h.dFdx()).add(r2.mul(h.dFdy()));
                    const t = kipp.length().div(det.abs().max(1e-12)).div(KRUME_KIPP);
                    stoff.normalNode = det.abs().mul(n).sub(det.sign().mul(kipp.div(t.mul(t).add(1).sqrt()))).normalize();
                    B.wirt._leuchtStoff(stoff, null);
                }
                // der Grund liegt UNTER jedem Boden, der auf seiner Höhe liegt (Belag, Erde der Seite): seine Tiefe weicht um eine Stufe
                // zurück (glPolygonOffset: Versatz = factor · ∂z + units · r, Khronos OpenGL 4.6 §14.6.5) — sonst rang er mit dem Boden des
                // Belags in derselben Ebene und gewann je Abstand des Auges ein anderes Mal (Flug der Aufnahme: 41 m Grund, 27 m Belag)
                stoff.polygonOffset = true;
                [stoff.polygonOffsetFactor, stoff.polygonOffsetUnits] = [4, 256];
                grund = new T.Mesh(new T.PlaneGeometry(1, 1), stoff);
                grund.rotation.x = -Math.PI / 2;
                grund.receiveShadow = true;
                szene.add(grund);
            }
            // der Grund trägt die Albedo, die der Rückstrahl liest (`B.welt.boden`; ein Werk der Welt bringt die seiner Stelle)
            grund.material.color.setRGB(...B.welt.boden, T.LinearSRGBColorSpace);
            grund.position.set(c.x, werk.null, c.z);
            // … und er ist das Gelände des Wirts: jeder Leser der Höhe der Bühne (die Licht-Karte, `_lichtKarteTakt`) liest ihn
            if (B.wirt) B.wirt.state.grundDerBuehne = werk.null;
            // der Grund reicht bis an den Rand der Sicht (die Weite der Kamera `S.rahmen`: 80 · rad + 400 m), dort trägt ihn die Luft
            // der Welt in die Farbe des Horizonts — bis hier endete er bei 30 · rad, darüber lag nachts und in der Dämmerung ein
            // dunkles Band zwischen Grund und Himmel (studio11-nacht-r3, studio12-r3t)
            grundWeite = 2 * (80 * rad + 400);
            grundStoff();
            Object.assign(sonne.shadow.camera, { left: -2.2 * rad, right: 2.2 * rad, top: 2.2 * rad, bottom: -2.2 * rad, near: 1, far: 160 + 4 * rad });
            sonne.shadow.camera.updateProjectionMatrix();
            o.sonnenWeite = 80 + 2 * rad;
            B.sonneUeber(c.x, c.y, c.z);
            sonne.shadow.needsUpdate = true;
            return { mitte: c, rad, null: werk.null };
        };
        B.grund = () => grund;
        // der Stoff des Grunds: matt (Rauheit 1, Metall 0) oder der Stoff der Seite, solange ihre Wahl ihn trägt (`grundFarbe`)
        const grundStoff = () => {
            if (!grund) return;
            const wg = B.wahlIst && B.wahlIst.grund && (!grundWahl || grundWahl === "matrix") ? B.wahlIst.grund : null;
            Object.assign(grund.material, { roughness: wg ? wg.rauheit : 1, metalness: wg ? wg.metall : 0, envMapIntensity: wg ? wg.umgebung : 1 }); // prettier-ignore
            // die Platte der Seite endet, wo ihre Weite endet (PlaneGeometry), dahinter steht ihre Ferne (`hinter`)
            grund.scale.setScalar(wg && wg.weite > 0 ? wg.weite : grundWeite);
        };
        // DER GRUND ALS WAHL (A123, `grundDerWahl`): das Wort der Seite `?grund=real|pflaster|fliese|matrix` (oder `o.grund` der
        // Erklärung) und die Regler `?waerme= ?regen= ?feuchte= ?bewuchs=`; ohne Wahl trägt die Bühne den Grund der Stelle des Werks
        // der Welt, sonst den Boden der Atmosphäre. Umstellen ist EIN Wert für Netz und Rückstrahl — kein Neu-Laden.
        B.grundSetzen = (wahl, regler, roh) => {
            if (wahl !== undefined) grundWahl = wahl || null;
            if (roh !== undefined) grundRoh = roh; // `welt.boden` des Werks der Welt ({ art, farbe }), null ohne
            for (const k in regler || {}) if (GRUND_REGLER.includes(k)) grundRegler[k] = +regler[k];
            B.welt.bodenSetzen(grundFarbe());
            if (grund) grund.material.color.setRGB(...B.welt.boden, T.LinearSRGBColorSpace);
            grundStoff();
            const bruch = grundWahl ? grundHaelt(grundWahl, B.welt.boden, grund ? grund.material.color.toArray() : null) : null;
            if (bruch && B.wirt && typeof B.wirt._bruchMelden === "function") B.wirt._bruchMelden(bruch);
            if (B.leisteNeu) B.leisteNeu();
            sonne.shadow.needsUpdate = true;
            return B.welt.boden;
        };
        // die Erde der Welt im Klima einer Stelle (`grundDerWahl` real: gelaende-core ortErde + ahHumus) als lineare Albedo — der
        // Grund eines Werks, das keine Stelle der Welt trägt (das Paar einer EINSTELLUNG, skelett.js paarZeichnen)
        B.erdeDerWelt = (regler) => grundDerWahl("real", B.wirt && B.wirt.constructor, regler).farbe;
        B.grundIst = () => ({ wahl: grundWahl, regler: Object.assign({}, grundRegler), farbe: B.welt && B.welt.boden ? B.welt.boden.slice() : null });
        // DIE DICHTE ABTASTUNG (w28-studio-seiten): der Stoff der Welt bindet sein Korn an den Pixel des Schirms (`_mikroRelief`: drei
        // Pixel je Periode) und die Welt löst es über ihre Zeit-Auflösung (TAAU) auf — die Bühne zeichnet ohne sie. Vier Proben je
        // Pixel (Pixel-Verhältnis 2) tragen dieselbe Auflösung: GEMESSEN am Tor „kathedrale" (13.11., feste Pose 1280 × 720,
        // CPU-Raster): mit einer Probe deckt das Korn die Fugen des Mauerwerks (grobe Flecken), mit vier steht jede Steinreihe.
        // Das CPU-Raster (CI) bleibt bei einer Probe.
        B.dicht = () => {
            const d = R.backend && R.backend.device;
            if (d && software(d.adapterInfo)) return;
            R.setPixelRatio(2);
            R.setSize(wurzel.innerWidth, wurzel.innerHeight);
        };
        if (frage.has("nackt")) B.nackt(true);
        buehnen.add(B);
        wurzel.AnazhHuelle.buehneDerSeite = B;
        return B;
    }

    // ── DIE EINE LISTE DER STUDIOS (w28-studio-seiten) ─────────────────────────────────────────────────────────────────────
    // Aus dem, was ist — keine eigene Tafel: die Seiten nennt der Export der Tor-Ziele (worlds/tor-ziele.json: jede Welt der
    // Hülle, `ohne` die ohne Bild), die Kerne das Manifest (cores.manifest.json: ihre Skripte), das Studio eines Kerns sein
    // Stammbaum im Buch der Welt (Name, Arten, Rezepte — `B.buch`). Seite und Kern verbindet das Skript: eine Seite gehört dem
    // Kern des Stammbaums, dessen Skript sie lädt; lädt sie mehrere (die Garage liest die Luft aus foundry-core), zuerst die
    // eindeutigen, dann der Rest. → [{ id, seite, url, kern, name, arten {Art: Etikett}, rezepte {Art: [Rezept]}, ohne }]
    let studiosZusage = null;
    function studios(B) {
        if (studiosZusage) return studiosZusage;
        const basis = weltBasis();
        const hol = (rel, art) =>
            fetch(basis + rel).then((a) => {
                if (!a.ok) throw new Error("DIE HÜLLE: " + rel + " antwortet " + a.status);
                return a[art]();
            });
        studiosZusage = Promise.all([hol("worlds/tor-ziele.json", "json"), hol("cores.manifest.json", "json"), B.engine().then(() => B.wirt._foundry)]).then(([ziele, kerne, f]) => {
            const seiten = Object.keys(ziele.welten || {});
            const baum = (f.stammbaum && f.stammbaum.kerne) || [];
            return Promise.all(seiten.map((s) => hol(s, "text"))).then((html) => {
                const frei = new Set(baum.map((k) => k.kern));
                const laedt = html.map((h) => kerne.filter((k) => frei.has(k.id) && (k.scripts || []).some((q) => h.includes("/" + q + "?") || h.includes("/" + q + '"'))).map((k) => k.id));
                const kern = seiten.map(() => null);
                for (let runde = 0, neu = true; neu && runde < seiten.length; runde++) {
                    neu = false;
                    laedt.forEach((ks, i) => {
                        const offen = ks.filter((k) => frei.has(k));
                        if (kern[i] || offen.length !== 1) return;
                        kern[i] = offen[0];
                        frei.delete(offen[0]);
                        neu = true;
                    });
                }
                const liste = seiten.map((s, i) => {
                    const st = baum.find((k) => k.kern === kern[i]) || null;
                    const rezepte = {};
                    for (const art in st ? st.arten : {}) rezepte[art] = Object.keys(f.recipes).filter((id) => f.recipes[id].kind === art);
                    return { id: s.split("/")[1], seite: s, url: basis + s, kern: kern[i], name: st ? st.studio : null, arten: st ? st.arten : {}, rezepte, ohne: null };
                });
                for (const s in ziele.ohne || {}) liste.push({ id: s.split("/")[1], seite: s, url: basis + s, kern: null, name: null, arten: {}, rezepte: {}, ohne: ziele.ohne[s] });
                return liste;
            });
        });
        return studiosZusage;
    }

    // ── DAS REISENDE WERK (w28-studio-seiten): EIN Werk { kind, preset, seed, ov } reist Studio → Welt → Studio. Im Tor trägt es
    // die Welt (ihr EINER Prägungs-Speicher je Rezept reist im enter: `reisender().gepaeck.werk`, Regler und Same `__gestalt`),
    // die Sitzung der Seite hält das zuletzt gereichte (sessionStorage) — die Übersicht und jedes Studio lesen dasselbe.
    const REISE = "anazh.huelle.reise";
    function reise(w) {
        try {
            if (w !== undefined) wurzel.sessionStorage.setItem(REISE, JSON.stringify(w));
            return JSON.parse(wurzel.sessionStorage.getItem(REISE) || "null");
        } catch (_e) {
            return null; // eine sandgesicherte Seite trägt keinen Speicher
        }
    }
    // das reisende Werk einer Art-Menge (die Arten eines Studios): das zuletzt gereichte der Sitzung, sonst die Prägung der Welt
    function reiseFuer(arten, rezepte) {
        const r = reise();
        if (r && arten[r.kind]) return r;
        const praeg = (reisender && reisender.gepaeck && reisender.gepaeck.werk) || {};
        for (const art in arten)
            for (const id of rezepte[art] || [])
                if (praeg[id] && typeof praeg[id] === "object") {
                    const ov = Object.assign({}, praeg[id]);
                    const seed = Number.isInteger(ov.__gestalt) ? ov.__gestalt : 1;
                    delete ov.__gestalt;
                    return { kind: art, preset: id, seed, ov };
                }
        return null;
    }

    // ── DIE EINE KOPFZEILE (w28-studio-seiten): dieselbe über jedem Studio und über der Übersicht — die Studio-Wahl aus der EINEN
    // Liste, die Zeile der Bühne (Früh · Mittag · Spät · Nackt), die Kosten des Werks (Dreiecke gegen das Budget seiner Stufe,
    // der Neubau in ms) und der Ort des Knopfs „In der Welt ansehen" (`bruecke({ werkOrt })`).
    //   kopf(o) → { el, werkOrt, zahlen(z) }   o: { studio (id | null = die Übersicht), buehne, beiWechsel() }
    function kopf(o) {
        const z = el("div", "h-oben");
        const heim = el("a", "h-oben-heim", "◂ Studios");
        heim.href = weltBasis() + "worlds/huelle/index.html";
        heim.title = "die Übersicht aller Studios";
        const wahl = el("select", "h-oben-wahl");
        wahl.title = "ein anderes Studio";
        wahl.appendChild(Object.assign(el("option", "", o.studio || "Übersicht"), { value: "" }));
        wahl.onchange = () => wahl.value && (wurzel.location.href = wahl.value);
        // die Ansicht (`ansichtFach`: der Drehteller jedes Werks der Bühne) steht neben der Zeile — dieselbe in jedem Studio
        const [zeile, ansichtOrt, kosten, werkOrt] = [el("div", "h-oben-buehne"), el("div", "h-oben-ansicht"), el("span", "h-oben-kosten", ""), el("div", "h-oben-werk")];
        for (const x of [heim, wahl, zeile, ansichtOrt, kosten, werkOrt]) z.appendChild(x);
        o.buehne.leiste(zeile, o.beiWechsel);
        studios(o.buehne)
            .then((liste) => {
                wahl.textContent = "";
                wahl.appendChild(Object.assign(el("option", "", "Übersicht"), { value: o.studio ? heim.href : "" }));
                for (const s of liste.filter((x) => !x.ohne)) {
                    const op = Object.assign(el("option", "", (s.name || s.id) + (s.kern ? "" : " · Nebenwelt")), { value: s.id === o.studio ? "" : s.url });
                    op.selected = s.id === o.studio;
                    wahl.appendChild(op);
                }
            })
            .catch((e) => console.error("[huelle] die Liste der Studios fällt: " + e.message));
        (doc.body || doc.documentElement).appendChild(z);
        doc.body.classList.add("h-mit-oben");
        const zahl = (n) => Math.round(n).toLocaleString("de-DE");
        return {
            el: z,
            werkOrt,
            ansichtOrt: o.studio ? ansichtOrt : null,
            // die Kosten des Werks: Dreiecke gegen das Budget seiner Stufe (das Buch), der Neubau
            zahlen: (k) => {
                const ueber = k.budget > 0 && k.tris - (k.frei || 0) > k.budget;
                kosten.textContent =
                    k.tris == null
                        ? ""
                        : "△ " + zahl(k.tris) + (k.budget > 0 ? " / " + zahl(k.budget) : "") + (k.frei > 0 ? " (Stein frei " + zahl(k.frei) + ")" : "") + (k.ms != null ? " · Neubau " + zahl(k.ms) + " ms" : "");
                kosten.classList.toggle("fail", !!ueber);
            },
        };
    }

    // ── DAS STUDIO AUF DER EINEN BÜHNE (w28-studio-seiten): der EINE Zeichner jeder Studio-Seite. Die Seite nennt ihr Werk
    // (`werk()` — dasselbe { kind, preset, seed, ov }, das ihre Brücke in die Welt schickt) und trägt ihre Regler; das Studio
    // zeichnet GENAU dieses Werk, wie die Welt es zeichnet (`B.werk`: ihr Faden, ihr Ofen, ihr Stoff, ihr Licht an der Uhr),
    // stellt es auf den Boden der Atmosphäre und hält Kamera, Kugel, Takt und Kopfzeile. Kein Studio trägt mehr Renderer,
    // Licht, Stoff oder Nachbearbeitung.
    //   studio(o) → S   o: { welt (id), boden (die Albedo des Grunds, linear; Vorgabe `ATMO_BODEN`), werk(wirt) → { preset, seed, ov, gestalt? }, lod() Stufe (Vorgabe: die Stufe am Auge, `S.stufeAmAuge`), schau (Azimut der Schauseite im Rahmen des Werks, rad um y
    //                        ab +z, Vorgabe 0), fov, nachBau(g, S), takt(dt, S) → true hält das Bild wach, ziel, kopf (false = ohne) }
    //     S.bau()          baut das Werk neu und tauscht es ein; die Zusage hält, wenn das Bild es zeigt (der Gang misst sie)
    //     S.wurzel         das Werk (g.userData.werk: Art, Flügel, Räder, Leib, Dreiecke) · S.steht  das erste Werk im Bild
    //     S.szene · S.kamera · S.kugel · S.buehne · S.teller · S.wecke() · S.rahmen() die Kamera an das Werk
    //     S.heimat()       die Welt, unter der die Bühne steht ({ himmel, uhr, welt { saat, schwere, ort, jahr } }) oder null
    // DIE WELT GEHT VOR (E2): reicht die Heimat Himmel, Uhr und Saat, steht das Werk unter ihnen — die Vorgabe unten gilt der Seite
    // ohne Welt.
    // DIE VORGABE IST DAS STREIFLICHT VON DER SONNENSEITE: die Uhr der Bühne steht früh (die Sonne 15° hoch), der Teller dreht die
    // Schauseite des Werks 15° aus der Sonne (`SCHAU_AUS_SONNE`), die Kamera steht 35° auf der anderen Seite (`KAMERA_ZUR_SCHAU`):
    // sie sieht die Schauseite fast frontal im Licht und die Flanke zur Sonne im Streiflicht, die Schattenseite liegt hinter dem
    // Werk. Bis E2 drehte der Teller die Schauseite 40° aus der Sonne und die Kamera stand 25° WEITER (65° aus der Sonne): sie sah
    // neben der Schauseite die Flanke im Schatten (fachwerk, Mittag der Welt: Holz 0x88837b dort bei L* 9 bis 18) — ein Werk zuerst
    // im Schatten täuscht jeden, der es beurteilt. Nennt die Adresse eine Uhr (`?uhr=`, die Station studios.K4 vergleicht bei gleicher Uhr), steht das Werk in den
    // Achsen der Welt (Teller 0) vor der Vorschau-Pose der Welt (Gier 0,6, Neigung 0,32).
    // DER GRUND EINER STELLE DER WELT (`welt.boden`: { art, farbe }, gelesen am Eintrag — die Art ist der Stoff unter dem Fuß
    // `_kontaktStoffAt` rund um das Werk, die Farbe die des Felds `_bodenFarbeAt`) als lineare Albedo: Gras ist der Grund der
    // Wiese (`WIESEN_GRUND.farbe`, das Mittel des Halms im Schatten — derselbe, den der Boden-Stoff dem Rasen gibt), Stein das
    // Pflaster (porta STEIN_GESETZ.kopfstein), jede andere Art die Farbe des Felds an der Stelle. Ohne Halme: es zählt die Farbe
    // des Rückstrahls. null ohne lesbaren Grund.
    function grundDerStelle(b, A) {
        if (!b || typeof b !== "object") return null;
        if (b.art === "gras") return A.WIESEN_GRUND.farbe.slice();
        if (b.art === "stein") return A._srgbHexLinear(A.Gesetz("porta:STEIN_GESETZ.farbe")[A.Gesetz("porta:STEIN_GESETZ.kopfstein").stein]);
        return Array.isArray(b.farbe) && b.farbe.length === 3 && b.farbe.every((v) => v >= 0 && v <= 1) ? b.farbe.slice() : null;
    }
    // DER GRUND ALS WAHL (A123): EINE Skala von REAL bis MATRIX, jede Stufe eine lineare Albedo des Grunds der Bühne — REAL ist die
    // Erde der Welt aus IHREM Gesetz (gelaende-core `ortErde`: das Klima des Orts hellt oder dunkelt die Erde über ihren Humus), mit
    // Wärme (°C, Jahresmittel), Regen (mm/Jahr), Feuchte (0 trocken … 1 nass: nasse Erde trägt die halbe Albedo, Twomey, Bohren &
    // Mergenthaler 1986) und Bewuchs (0 Erde … 1 die Wiese des Gesetzes `mead`) als Reglern; ohne Regler die Heimat. Dazwischen
    // die Stoffe als Zahlen: das Pflaster (porta STEIN_GESETZ.kopfstein) und die Fliese (hellbraune Dachziegel-Fliese, solare
    // Reflexion 0,24 nach ASTM C 1549, ORNL Pub24434). MATRIX ist das neutrale Raster der 18-%-Karte. Band der Erde: Post et al.
    // 2000 (SSSAJ 64): Albedo = 0,069 · Munsell-Value − 0,114 (r² 0,93), Value 2 … 8 → Albedo 0,02 … 0,44 — der Nerv `grundHaelt`.
    const GRUND_WAHL = ["real", "pflaster", "fliese", "matrix"];
    const GRUND_REGLER = ["waerme", "regen", "feuchte", "bewuchs"];
    const FLIESE = [0.32, 0.225, 0.14];
    const GRUND_BAND_ERDE = [0.069 * 2 - 0.114, 0.069 * 8 - 0.114];
    // DER HUMUS DES GRUNDS (A129): unter der Krume liegt der Ah — gelaende-core `ahHumus` (Chroma 5, 10YR; FAO 2006), dasselbe
    // Gesetz, das die offene Erde der Welt färbt: die Erde der Palette (`dirt` 0x5c4a33, C*ab ≈ 16 bei 2,5Y) behält ihr L*
    function grundDerWahl(wahl, A, R) {
        R = R || {};
        if (wahl === "matrix") return { farbe: [0.18, 0.18, 0.18], raster: 1 };
        if (wahl === "pflaster") return { farbe: grundDerStelle({ art: "stein" }, A), raster: 0 };
        if (wahl === "fliese") return { farbe: FLIESE.slice(), raster: 0 };
        if (wahl !== "real") throw new Error(`DIE BÜHNE: der Grund „${wahl}“ ist keine Wahl (${GRUND_WAHL.join(" · ")})`);
        const GK = wurzel.__gelaendeCore;
        const H = GK.ortGesetz(null).klimaHeute;
        const dT = Number.isFinite(R.waerme) ? R.waerme - (H.sommer + H.winter) / 2 : 0;
        const K = { sommer: H.sommer + dT, winter: H.winter + dT, niederschlagMm: Number.isFinite(R.regen) ? Math.max(0, R.regen) : H.niederschlagMm };
        const P = GK.ortErde(A.BODEN_FARBE, { ort: { klimaHeute: K } });
        const klemm = (v) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);
        const [nass, wuchs] = [1 - 0.5 * klemm(R.feuchte), klemm(R.bewuchs)];
        const ah = GK.ahHumus(P.dirt);
        return { farbe: [0, 1, 2].map((i) => (ah[i] + (P.mead[i] - ah[i]) * wuchs) * nass), raster: 0 };
    }
    // DER NERV DES GRUNDS: die Erde (REAL) liegt im Band nach Post 2000, und das Netz trägt dieselbe Albedo wie der Rückstrahl
    // (`B.welt.boden`) — O(1) auf Werten, die die Bühne ohnehin setzt; null, solange er hält, sonst der Satz des Bruchs
    function grundHaelt(wahl, farbe, netz) {
        const Y = 0.2126 * farbe[0] + 0.7152 * farbe[1] + 0.0722 * farbe[2];
        if (wahl === "real" && !(Y >= GRUND_BAND_ERDE[0] && Y <= GRUND_BAND_ERDE[1]))
            return `GRUND real: Albedo ${Y.toFixed(3)} außer dem Band der Erde ${GRUND_BAND_ERDE.map((v) => v.toFixed(3)).join(" … ")} (Post et al. 2000, 0,069 · V − 0,114, V 2 … 8) — Täter: huelle.js grundDerWahl`; // prettier-ignore
        const krume = wahl === "real" ? wurzel.__gelaendeCore.krumeHaelt() : null;
        if (krume) return `GRUND real: die Krume trägt ${krume.wert.toFixed(3)} der glatten Albedo, außer ${krume.schwelle.map((v) => v.toFixed(3)).join(" … ")} (Cierniewski 2008) — Täter: gelaende-core.js krumeFlaecheO`; // prettier-ignore
        if (netz && [0, 1, 2].some((i) => Math.abs(netz[i] - farbe[i]) > 1e-4))
            return `GRUND ${wahl}: das Netz trägt ${netz.map((v) => v.toFixed(3)).join("/")}, der Rückstrahl ${farbe.map((v) => v.toFixed(3)).join("/")} — Täter: huelle.js B.grundSetzen`; // prettier-ignore
        return null;
    }
    const SCHAU_AUS_SONNE = (15 * Math.PI) / 180;
    const KAMERA_ZUR_SCHAU = (-35 * Math.PI) / 180;
    // ── DIE ERKLÄRUNG (Schöpfer 7.12. ≈ 15:02: „ein einheitlicher werkzeugkasten … ein system“): ein Studio ist eine ERKLÄRUNG, kein
    // Programm — `studio({ welt, kern, parameter, zeit, … })`, und jedes Fach des Kastens fällt daraus ab, für jedes Studio gleich
    // (Band: SideFX Houdini, Digital Assets „Type properties / Parameters“: ein Asset erklärt seine Parameter einmal, Oberfläche,
    // Kanäle und Animation entstehen daraus; Blender RNA ebenso: 58 Werkzeuge der Hülle, 18 Studios riefen davon 13, Radeon 7.12.).
    //   parameter   die Zeilen des Kerns (PARAMS) → die Regler (`regler`, Ort und Hörer in `o.regler`); die Zeile, die das Fach
    //               Zeit trägt (`zeit.achse`), steht nicht doppelt
    //   zeit        das Fach KULTUR + EPOCHE (`zeitFach`) — dieselben Bänder, die die Welt an einem Ort liest
    //   uhr         das Fach UHR (`uhrFach`): die Stunde 0–24 h als EIN Regler der Hülle (terrain, wolken)
    //   buehne      eine Seite mit eigenem Zeichner erklärt sich mit ihm; ihr fallen die Fächer zu, ohne zweiten Renderer — die
    //               EINE Bühne der Hülle (`buehne()`: Garage, Schmiede, übersetzte Welt) oder der Zeichner, der nicht auf sie zieht
    //               (`{ renderer }` einer fremden Engine: die Strom-Welt auf three r183 — tetrapoda steht seit
    //               huelle6 8.12. auf der Bühne (`werk`), terrain seit huelle8 8.12. ·
    //               `{ leinwand }` einer 2D-Seite: Flur, Skelett-Welt, Klang · `{ welt }`: das Wolken-Panel über der Welt selbst)
    // Die Matrix Studio × Fach der Übersicht (`erklaerungLesen`) liest die Erklärung jeder Seite an ihrem Text.
    const FAECHER = [
        { id: "studio", lab: "studio()", ruf: /AnazhHuelle\.studio\(|\bH\.studio\(/ },
        { id: "parameter", lab: "Regler", schluessel: "(?:parameter|saetze)", direkt: /AnazhHuelle\.regler\(|\bH\.regler\(/g },
        { id: "zeit", lab: "Kultur · Epoche", schluessel: "zeit", eigen: /CULTURES|KULTNAMES|applyKultur|pEpoche|epocheSetzen|EPOCHEN\b/ },
        // die Fächer der EINEN Bühne (huelle9 8.12.): jedes Studio auf ihr trägt sie in seiner Zeile (`B.leiste`), ohne ein Wort der
        // Erklärung — ein Studio mit eigenem Zeichner (`buehne:`) liest sie (`zeile: { liest }`) oder nennt je Fach seinen Grund. Die
        // Uhr ist seit huelle11 ein Fach der Zeile wie Wetter und Jahr (Früh · Mittag · Spät · Welt); ihr Regler 0–24 h (`uhrFach`,
        // terrain, wolken) trägt sie ebenso
        { id: "uhr", lab: "Uhr", buehne: true, schluessel: "uhr" },
        { id: "wetter", lab: "Wetter", buehne: true },
        { id: "jahr", lab: "Jahr", buehne: true },
        // das Diagramm eines Studios ist die SPUR (spur1 8.12., `spurFach`): eine eigene 2D-Leinwand der Seite steht „eigen“; jede
        // EINE Bühne trägt sie seit spur2 9.12. ohne Wort (die Bücher ihres Takts), ein eigener Zeichner erklärt `spur`
        { id: "spur", lab: "Spur", eineBuehne: true, schluessel: "spur", eigen: /getContext\(\s*["']2d["']\s*\)/ },
        { id: "baugruppen", lab: "Baugruppen", schluessel: "baugruppen" },
        { id: "referenz", lab: "Referenz", schluessel: "referenz" },
        { id: "stamm", lab: "Stamm-Buch", schluessel: "stamm" },
    ];
    // DIE GESETZ-ACHSEN (huelle12 8.12., Schöpfer: „man erkennt welche gesetzgruppen nicht alle regler haben, undefinierten bereiche,
    // die fehlenden änderungen und verknüpfung“): unter den Fächern liegen die Achsen, die mehrere Studios lesen — je Studio steht
    // eine Achse „huelle“ (ein Fach der Hülle trägt sie: `fach` an der Erklärung), „eigen“ (ein eigener Satz oder Code der Seite: ein
    // Zwilling, sobald ein zweites Studio sie liest), „liest“ (die Seite liest die Achse, aber kein Regler stellt sie: es fehlt)
    // oder leer. Eine Achse ohne jeden Leser ist undefiniert und steht beim Namen. Band: SideFX Houdini Engine, Parameters — 14
    // Kategorien, EIN Widget je Typ über alle Digital Assets: dieselbe Eigenschaft, dasselbe Bedienelement, in jedem Werkzeug.
    // Der eigene Satz geht vor dem Fach: eine Seite, die beides trägt, hält den Zwilling.
    const ACHSEN = [
        { id: "explosion", lab: "Explosion", fach: /[{,\s]ansicht\s*:\s*\{[^]*?\bexplosion\s*:/, eigen: /\bid\s*:\s*["'](?:explode|exp)["']/ },
        // jedes Werk der EINEN Bühne trägt den Drehteller der Hülle (`werk:` an der Erklärung, `ansichtFach`)
        { id: "dreh", lab: "Drehteller", fach: /[{,\s](?:werk|ansicht)\s*:/, eigen: /\bid\s*:\s*["']dreh["']|applyAxisAngle\(\s*_schauY/ },
        { id: "alter", lab: "Alter", fach: /[{,\s]alter\s*:\s*(?:\{|Object\.assign\()/, eigen: /\bid\s*:\s*["'](?:alter|age)["']/, liest: /\bparams\.age\b|\balterWerte\b/ },
        { id: "gang", lab: "Gang · Tempo", fach: /[{,\s]gang\s*:\s*\{[^}]*?\bachse\s*:/, eigen: /\bid\s*:\s*["'](?:tempo|anim)["']/, liest: /\bwalkPhase\b|\bfahrSchritt\b|\bgangTakt\b/ },
        { id: "pose", lab: "Pose · Gelenk", fach: /[{,\s]pose\s*:\s*(?:\{|leibSatz)/, eigen: /\bid\s*:\s*["']pose["']/, liest: /\bposeSetzen\(/ },
        // die Wahl der Stufe (`stufeFach`: Auge · L0 · L1 …; ohne Reihe wählt die Bühne am Auge, `S.stufeAmAuge`) — eine eigene
        // Reihe oder Sonde der Seite ist der Zwilling. Das Gesetz am Auge ist überall LOD_AUGE (foundry-core); `lod:` reicht nur die
        // gewählte Stufe in den Ofen und ist kein Regler
        { id: "stufe", lab: "Stufe (LOD)", fach: /[{,\s](?:stufe\s*:\s*\{\s*ort|werk\s*:)/, eigen: /\bBED_LOD\b|querySelectorAll\(\s*["']#stufen button|getElementById\(\s*["']stufen["']\s*\);\s*\n\s*leiste\.textContent/ },
        { id: "verschleiss", lab: "Verschleiß · Patina", fach: /[{,\s]verschleiss\s*:\s*\{/, eigen: /\bid\s*:\s*["'](?:verschleiss|patina|rost)["']/, liest: /\b(?:patina|verschleiss|rost)\w*\s*[=(]/ },
        // DIE QUERACHSEN DER WELT (platz2 9.12., Schlange B12; Schöpfer 9.12.: „vektorielle parameter über epochen, statussymbolniveau …
        // wurde das geweitet und die löcher sichtbar“): die EPOCHE ist das Fach Zeit der Hülle (`zeitFach`: Region und Jahr eines Orts,
        // die Epoche aus samen-core `epocheVon`) — eine eigene Wahl der Epoche (die Epoche als Name einer Tafel der Seite) ist der
        // Zwilling; der STAND (Wohlstand · Rang · Statussymbol, 0–1) und der STIL (Bauweise, Kultur, Tradition eines Werks) haben noch
        // kein Fach der Hülle: wer sie trägt, trägt einen eigenen Satz, wer sie liest, liest sie ohne Regler — die Löcher beim Namen
        { id: "epoche", lab: "Epoche · Jahr", fach: /[{,\s]zeit\s*:\s*\{/, eigen: /\bpEpoche\b|\bLEIB_ORT\s*=\s*\{\s*epoche\b|\bEPOCHEN\s*\[/, liest: /\bepocheAusJahr\(|\btrachtBei\(|\bepocheVon\(|\bplan\.jahr\b/ }, // prettier-ignore
        // der Stand ist das Fach der Hülle (`standFach`, B12 zweiter Lauf: der Rang im Vermögen des Orts, samen-core STAND_GESETZ); ein
        // Leser ist, wer den Wohlstand eines Werks setzt oder das Gesetz ruft — bis hier zählte jedes Wort „status“ (die Farben des
        // Messschiebers der Garage, die Zeile „portal-status“ des Skeletts) als Leser ohne Regler: zwei Löcher, die keine waren
        { id: "stand", lab: "Stand · Wohlstand", fach: /[{,\s]stand\s*:\s*\{/, eigen: /\bid\s*:\s*["'](?:wohl|wohlstand|rang|stand)["']/, liest: /\bwohl\s*:|\bwohlstand\b|\bstandStufe\(|\bstandVermoegen\(/i }, // prettier-ignore
        { id: "stil", lab: "Stil · Kultur", fach: /[{,\s]stil\s*:\s*\{/, eigen: /\bKULTNAMES\b|\bapplyKultur\(|\bTRADITIONEN\b|\bCULTURES\b/, liest: /\bkultur\w*\s*[=(]|\bbauweise\b|\btradition\w*\b/i }, // prettier-ignore
    ];
    // DIE REGIONEN DER WELT: der Plan eines Orts trägt `region` (fachwerk REGION_HIST — ihre Bauweisen lösen sich in Zeitbändern ab,
    // der Verkehr wählt in ihr den Wagen, vehicle `wagenFuer(…, region)`), dieselbe Tafel liest die Hülle; ohne sie bricht das Fach laut
    function regionenDerWelt() {
        const H = (wurzel.__fachwerkCore && wurzel.__fachwerkCore.REGION_HIST) || (wurzel.__fachwerkNaht && wurzel.__fachwerkNaht.REGION_HIST);
        if (!H) throw new Error("DIE ERKLÄRUNG: die Regionen der Welt fehlen (fachwerk-zeit.js lädt vor der Hülle: REGION_HIST)");
        return Object.keys(H);
    }
    // die Epoche eines Stands { region, jahr } — die EINE Zeit-Achse der Welt (samen-core `epocheVon`, Schlange B12); ohne sie bricht das
    // Fach laut
    function epocheDerWelt(s) {
        const S = wurzel.__samenCore;
        if (!S || typeof S.epocheVon !== "function") throw new Error("DIE ERKLÄRUNG: die Zeit der Welt fehlt (samen-core.js `epocheVon` lädt vor jedem Kern)");
        return S.epocheVon(s.jahr, s.region);
    }
    // DAS FACH ZEIT: zwei Regler der Hülle aus den Bändern der Welt — die KULTUR ist die Region eines Orts, die EPOCHE sein Jahr
    // (`plan.jahr`). Das Studio nennt nur, wie sein Kern beide liest: z = { ort, jahr: [von, bis, start], region (Start), bei(stand)
    // → Zusage, etikett(stand) → was der Kern dort wählt, ruheMs }. → { stand() { region, jahr }, setzen(stand), regler }
    function zeitFach(z) {
        if (!z || !z.ort || typeof z.bei !== "function" || !Array.isArray(z.jahr) || z.jahr.length !== 3) throw new Error("DIE ERKLÄRUNG: zeit braucht { ort, jahr: [von, bis, start], bei(stand) }");
        const R = regionenDerWelt();
        const w = { kultur: Math.max(0, R.indexOf(z.region || "mitteleuropa")), epoche: z.jahr[2] };
        const stand = () => ({ region: R[Math.round(w.kultur)], jahr: Math.round(w.epoche) });
        const jahrText = (j) => (j < 0 ? -j + " v. Chr." : String(j));
        const zeilen = [
            { id: "kultur", lab: "Kultur", min: 0, max: R.length - 1, step: 1, def: w.kultur, grp: "ZEIT DER WELT", law: "die Region eines Orts der Welt (fachwerk REGION_HIST)" },
            { id: "epoche", lab: "Epoche", min: z.jahr[0], max: z.jahr[1], step: 1, def: z.jahr[2], grp: "ZEIT DER WELT", law: "das Jahr eines Orts der Welt (sein Plan `jahr`)" },
        ];
        const r = regler(z.ort, zeilen, {
            werte: w,
            ruheMs: z.ruheMs == null ? 120 : z.ruheMs,
            zuruecksetzen: false,
            gesetze: false,
            // die Epoche der Welt im Jahr und in der Region (samen-core `epocheVon`, die EINE Zeit-Achse) vor dem, was der Kern dort wählt
            format: (zz, v) => (zz.id === "kultur" ? R[Math.round(v)] : jahrText(Math.round(v)) + " · " + epocheDerWelt(stand()).lab + (z.etikett ? " · " + z.etikett(stand()) : "")), // prettier-ignore
            nachRuhe: () => z.bei(stand()),
        });
        return {
            stand,
            regler: r,
            setzen: (s) => {
                if (s.region != null) {
                    if (R.indexOf(s.region) < 0) throw new Error("DIE ERKLÄRUNG: keine Region der Welt: " + s.region);
                    w.kultur = R.indexOf(s.region);
                }
                if (Number.isFinite(s.jahr)) w.epoche = Math.min(z.jahr[1], Math.max(z.jahr[0], Math.round(s.jahr)));
                r.sync();
            },
        };
    }
    // DAS FACH STAND (platz2 9.12., Schlange B12 zweiter Lauf; Schöpfer: „statussymbolniveau“): der Rang eines Haushalts im Vermögen
    // seines Orts, 0–1, als EIN Regler der Hülle — das Gesetz ist samen-core STAND_GESETZ (lognormal, σ über das Jahr nach Alfani 2017),
    // jedes Buch antwortet mit eigenen Werten (das Haus mit seinem Raumprogramm, fachwerk `wohlVomStand`). Das Etikett nennt das
    // Vielfache des Medians und die Stufe im Jahr des Orts. Der Nerv: trägt die Kurve die Zahlen ihrer Quelle nicht (`standBruch`),
    // bricht das Fach laut. s = { ort, jahr() (das Jahr des Orts), bei(stufe), werte + achse (Vorgabe „rang“) oder rang (Start),
    // leeren, ruheMs } → { regler, rang(), stufe(), setzen(rang) }
    function standFach(s) {
        if (!s || !s.ort || typeof s.bei !== "function" || typeof s.jahr !== "function") throw new Error("DIE ERKLÄRUNG: stand braucht { ort, jahr(), bei(stufe) }");
        const S = wurzel.__samenCore;
        if (!S || typeof S.standStufe !== "function") throw new Error("DIE ERKLÄRUNG: der Stand der Welt fehlt (samen-core.js `standStufe` lädt vor jedem Kern)");
        const b = S.standBruch();
        if (b) throw new Error("DER STAND: die Kurve des Vermögens trägt ihre Quelle nicht — " + b.was + " " + b.wert.toFixed(3) + " außer " + b.band.join("–") + " (samen-core STAND_GESETZ, Alfani 2017)"); // prettier-ignore
        const id = s.achse || "rang";
        const w = s.werte || {};
        if (!Number.isFinite(w[id])) w[id] = Number.isFinite(s.rang) ? s.rang : 0.5;
        const stufe = () => S.standStufe(w[id], s.jahr());
        const vielfach = (v) => (v < 10 ? v.toFixed(1).replace(".", ",") : String(Math.round(v)));
        const r = regler(s.ort, [{ id, lab: "Stand", min: 0, max: 1, step: 0.01, def: w[id], grp: "STAND", law: "der Rang des Haushalts im Vermögen seines Orts (samen-core STAND_GESETZ, Alfani 2017)" }], {
            werte: w,
            ruheMs: s.ruheMs == null ? 120 : s.ruheMs,
            zuruecksetzen: false,
            gesetze: false,
            gruppen: false,
            leeren: s.leeren,
            format: (z, v) => {
                const t = S.standStufe(v, s.jahr());
                return "Rang " + v.toFixed(2).replace(".", ",") + " · × " + vielfach(t.vielfach) + " Median · " + t.lab;
            },
            nachRuhe: () => s.bei(stufe()),
        });
        return {
            regler: r,
            rang: () => w[id],
            stufe,
            setzen: (v) => {
                w[id] = Math.min(1, Math.max(0, +v));
                r.sync();
            },
        };
    }
    // DAS FACH UHR (huelle3 7.12.): die Stunde eines Studios als EIN Regler der Hülle (0–24 h, „hh:mm“) — bis hier trug jedes Studio
    // mit Tag seine eigene Zeile (terrain „Tageszeit“ am Licht der Bühne, wolken „Stunde“ an der Uhr der Welt `_uhrSetzen`), jede
    // mit eigenem Format. u = { ort, bei(stunde) je Zug, achse (die Zeile der Parameter, die das Fach trägt; Vorgabe „stunde“),
    // werte (das Objekt der Seite, das die Stunde unter `achse` hält — die Sitzung der Seite trägt sie mit) oder stunde (Start),
    // sitzung, step, ruheMs, law } → { regler, stand(), setzen(stunde) }
    function uhrFach(u) {
        if (!u || !u.ort || typeof u.bei !== "function") throw new Error("DIE ERKLÄRUNG: uhr braucht { ort, bei(stunde) }");
        const id = u.achse || "stunde";
        const w = u.werte || { [id]: typeof u.stunde === "function" ? u.stunde() : Number.isFinite(u.stunde) ? u.stunde : 12 };
        const hm = (h) => {
            const m = Math.round(h * 60) % 1440;
            return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
        };
        const zeile = { id, lab: "Stunde", min: 0, max: 24, step: u.step || 0.05, def: w[id], grp: "UHR", law: u.law || "die Stunde der Sonne (Ortszeit, Mittag 12)" };
        const r = regler(u.ort, [zeile], { werte: w, sitzung: u.sitzung, ruheMs: u.ruheMs == null ? 0 : u.ruheMs, zuruecksetzen: false, gruppen: false, format: (z, v) => hm(v), bei: (k, v) => u.bei(v) });
        return {
            regler: r,
            stand: () => w[id],
            setzen: (h) => {
                w[id] = Math.min(24, Math.max(0, h));
                r.sync();
            },
        };
    }
    // DAS FACH ANSICHT (huelle12 8.12., Schöpfer: „die selben regler, wurden um die fehlenden ergänzt, werden zusammengeführt“):
    // Explosion und Drehteller als EIN Satz der Hülle — bis hier trug die Garage beide als eigene Zeilen (Explosion 0..1, Drehteller
    // 20°/s), das Fachwerk die Explosion als zweiten Satz (0..100), Tier und Mensch den Drehteller als eigenen Code im Showcase
    // (0,8 U/min); vier Studios, drei Formate, zwei Tempi. Band: SideFX Houdini Engine, Parameters — 14 Kategorien, EIN Widget je Typ
    // über alle Digital Assets; das Tempo three.js OrbitControls `autoRotateSpeed` 2,0 = 30 s je Umlauf bei 60 fps (12°/s).
    //   a = { ort (Vorgabe: die Kopfzeile des Studios), werte (das Objekt der Seite: explosion 0..1, dreh 0/1), explosion(v) → die
    //   Seite legt ihre Baugruppen aus (ohne: kein Explosions-Regler), dreh(an) (ein eigener Zeichner dreht selbst; auf der EINEN
    //   Bühne dreht die Hülle die Kamera um das Werk) } → { regler, werte, drehRad, dreht() }
    const DREH_RAD_S = (12 * Math.PI) / 180;
    function ansichtFach(a, ort) {
        const w = a.werte || {};
        if (w.explosion == null) w.explosion = 0;
        if (w.dreh == null) w.dreh = 0;
        const zeilen = [];
        if (a.explosion) zeilen.push({ id: "explosion", lab: "Explosion", min: 0, max: 1, step: 0.01, def: 0, grp: "ANSICHT", law: "0 zu · 1 ganz: jede Baugruppe gleitet ihre Achse entlang aus dem Werk" });
        zeilen.push({ id: "dreh", lab: "Drehteller", min: 0, max: 1, step: 1, def: 0, grp: "ANSICHT", law: "12°/s um die Hochachse (30 s je Umlauf)" });
        const r = regler(ort, zeilen, {
            werte: w,
            ruheMs: 0,
            zuruecksetzen: false,
            gruppen: false,
            gesetze: false,
            leeren: a.leeren,
            format: (z, v) => (z.id === "explosion" ? Math.round(v * 100) + " %" : v ? "an" : "aus"),
            bei: (k, v) => (k === "explosion" ? a.explosion(v) : a.dreh && a.dreh(!!v)),
        });
        return { regler: r, werte: w, drehRad: DREH_RAD_S, dreht: () => !!w.dreh };
    }
    // DAS FACH ALTER (huelle12 8.12.): das Alter eines Leibs als EIN Regler der Hülle in JAHREN — bis hier trug das Tier einen eigenen
    // Satz (Jahre bis zum Alttier, tetrapoda JUNG_GESTALT), der Mensch die Zeile `age` 0..1 unter seinen Körper-Reglern (18–80 Jahre).
    // Die Achse bleibt die des Kerns (`achse` in `werte`, seine Einheit), die Hülle zeigt sie in Jahren (`jahre(v)`).
    //   a = { ort, werte, achse, min, max, step, def, jahre(v) → Jahre, law, sitzung, ruheMs, nachRuhe } → { regler, stand() }
    function alterFach(a) {
        if (!a || !a.ort || !a.werte || !a.achse || typeof a.jahre !== "function") throw new Error("DIE ERKLÄRUNG: alter braucht { ort, werte, achse, jahre(v) }");
        const j = (v) => {
            const x = a.jahre(v);
            return (x < 2 ? x.toFixed(1).replace(".", ",") : String(Math.round(x))) + " Jahre";
        };
        const def = a.def == null ? a.werte[a.achse] : a.def;
        const zeile = { id: a.achse, lab: "Alter", min: a.min, max: a.max, step: a.step || 0.01, def, grp: "ALTER", law: a.law || "das Alter des Leibs" };
        const r = regler(a.ort, [zeile], { werte: a.werte, sitzung: a.sitzung, ruheMs: a.ruheMs == null ? 150 : a.ruheMs, zuruecksetzen: false, gruppen: false, format: (z, v) => j(v), bei: a.bei, nachRuhe: a.nachRuhe });
        return { regler: r, stand: () => a.werte[a.achse] };
    }
    // DAS FACH GANG (huelle12 8.12.): das Tempo einer Bewegung als EIN Regler der Hülle — bis hier trug das Tier einen eigenen Satz
    // (Tempo v̂, die Froude-Wurzel), die Garage einen Schalter der Fahrt (an/aus). Die Achse bleibt die des Werks (`achse` in `werte`),
    // 0 heißt Stand; die Einheit nennt die Seite (`einheit(v)`).
    //   a = { ort, werte, achse, min, max, step, def, einheit(v) → Text, law, bei, nachRuhe, ruheMs, leeren } → { regler, stand() }
    function gangFach(a) {
        if (!a || !a.ort || !a.werte || !a.achse || typeof a.einheit !== "function") throw new Error("DIE ERKLÄRUNG: gang braucht { ort, werte, achse, einheit(v) }");
        const zeile = { id: a.achse, lab: "Gang", min: a.min, max: a.max, step: a.step || 0.05, def: a.def == null ? 0 : a.def, grp: "GANG", law: a.law || "das Tempo der Bewegung (0 = Stand)" };
        const r = regler(a.ort, [zeile], { werte: a.werte, ruheMs: a.ruheMs == null ? 0 : a.ruheMs, zuruecksetzen: false, gruppen: false, leeren: a.leeren, format: (z, v) => (v > 0 ? a.einheit(v) : a.null || "Stand"), bei: a.bei, nachRuhe: a.nachRuhe });
        return { regler: r, stand: () => a.werte[a.achse] };
    }
    // DAS FACH STUFE (huelle12 8.12.): die Wahl der Stufe eines Werks als EINE Knopfreihe der Hülle — Auge (die Stufe am Auge, das
    // Gesetz LOD_AUGE der Welt) · L0 · L1 … Bis hier trugen Tier und Mensch je eine eigene Reihe (auto · L0 · L1), das Pflanzen-Labor
    // eine je Art ohne Auge, das Fachwerk eine LOD-Sonde als Schieber (0..4). a = { ort, stufen [Zahlen], namen (je Stufe ihr Wort),
    // auge (die Wahl „Auge“ steht), wahl (Start: "auto" oder eine Stufe), bei(wahl) } → { wahl(), stufen(liste, wahl?) baut die Reihe neu }
    function stufeFach(a) {
        if (!a || !a.ort || typeof a.bei !== "function") throw new Error("DIE ERKLÄRUNG: stufe braucht { ort, stufen, bei(wahl) }");
        let wahl = a.wahl != null ? a.wahl : a.auge ? "auto" : (a.stufen || [0])[0];
        const F = { wahl: () => wahl };
        F.stufen = (liste, w) => {
            a.stufen = liste;
            if (w !== undefined) wahl = w;
            if (wahl !== "auto" && !liste.includes(wahl)) wahl = a.auge ? "auto" : liste[0];
            a.ort.textContent = "";
            const reihe = el("div", "h-stufen");
            const knopf = (w2, text) => {
                const b = el("button", "h-knopf" + (w2 === wahl ? " an" : ""), text);
                b.type = "button";
                b.dataset.s = String(w2);
                b.title = w2 === "auto" ? "die Stufe, die die Welt an diesem Auge wählt (LOD_AUGE)" : "die Stufe fest";
                b.addEventListener("click", () => {
                    wahl = w2;
                    for (const x of reihe.children) x.classList.toggle("an", x === b);
                    a.bei(w2);
                });
                reihe.appendChild(b);
            };
            if (a.auge) knopf("auto", "Auge");
            for (const s of liste) knopf(s, a.namen && a.namen[s] != null ? a.namen[s] : "L" + s);
            a.ort.appendChild(reihe);
        };
        F.stufen(a.stufen || [0]);
        return F;
    }
    // DAS FACH VERSCHLEISS (patina1 8.12., die Achse „Verschleiß · Patina“, bis hier ohne jeden Leser): was Zeit, Wetter und
    // Gebrauch an einem Werk tun, als EIN Satz der Hülle — Alter in Jahren (das Jahr der Welt minus die Geburt des Werks), das
    // Klima des Orts (patina6: Jahresmittel °C, Niederschlag mm/a, Abstand zum Meer m — dieselben Größen, die die Welt am Ort liest,
    // gelaende-core `ortKlima`; schmiede-core `klimaStoff` rechnet daraus Feuchte, Chlorid und die Rate der ISO 9223) und Gebrauch
    // (der Anteil unter Hand, Rad und Fuß). Das Gesetz ist EINES für jedes Werk: schmiede-core `STOFF_GESETZ.verschleiss` (Stahl rostet, Holz vergraut, Putz
    // verschmutzt, Lack bleicht) — die Seite reicht den Stand nur an ihren Bau. Band: SideFX Houdini Labs „Edge Damage“ und
    // Substance „Smart Materials“ — EIN Satz Alter · Schmutz · Abnutzung über jedes Asset.
    //   a = { ort, werte (das Objekt der Seite; alter, tC, niederschlagMm, kuesteM, gebrauch), max (Jahre, Vorgabe 120), bei(stand),
    //   nachRuhe(stand), ruheMs, leeren, law } → { regler, stand() → { alter, klima: { tC, niederschlagMm, kuesteM }, gebrauch } }
    function verschleissFach(a) {
        if (!a || !a.ort || (typeof a.bei !== "function" && typeof a.nachRuhe !== "function")) throw new Error("DIE ERKLÄRUNG: verschleiss braucht { ort, bei(stand) | nachRuhe(stand) }");
        const w = a.werte || {};
        if (w.alter == null) w.alter = 0;
        // die Heimat (gelaende-core `ortGesetz(null)`: 7 °C im Jahr, 547,5 mm), fern vom Meer (ab 5 km steht nur das Binnenland)
        if (w.tC == null) w.tC = 7;
        if (w.niederschlagMm == null) w.niederschlagMm = 547.5;
        if (w.kuesteM == null) w.kuesteM = 5000;
        if (w.gebrauch == null) w.gebrauch = 0;
        const stand = () => ({ alter: w.alter, klima: { tC: w.tC, niederschlagMm: w.niederschlagMm, kuesteM: w.kuesteM }, gebrauch: w.gebrauch });
        const zeilen = [
            { id: "alter", lab: "Alter", min: 0, max: a.max || 120, step: 1, def: w.alter, grp: "VERSCHLEISS", law: a.law || "Jahre seit der Geburt des Werks (das Jahr der Welt minus sein Baujahr)" },
            { id: "tC", lab: "Temperatur", min: -15, max: 30, step: 0.5, def: w.tC, grp: "VERSCHLEISS", law: "das Jahresmittel des Orts (°C; die Heimat 7)" },
            { id: "niederschlagMm", lab: "Niederschlag", min: 0, max: 3000, step: 10, def: w.niederschlagMm, grp: "VERSCHLEISS", law: "der Regen des Orts im Jahr (mm; gegen die Verdunstung die Feuchte)" },
            { id: "kuesteM", lab: "Küste", min: 0, max: 5000, step: 10, def: w.kuesteM, grp: "VERSCHLEISS", law: "der Abstand zum Meer (m; das Chlorid fällt in den ersten 200 m)" },
            { id: "gebrauch", lab: "Gebrauch", min: 0, max: 1, step: 0.01, def: w.gebrauch, grp: "VERSCHLEISS", law: "der Anteil der Fläche unter Hand, Rad und Fuß (reibt Rost ab, raut Lack)" },
        ];
        const r = regler(a.ort, zeilen, {
            werte: w,
            ruheMs: a.ruheMs == null ? 120 : a.ruheMs,
            zuruecksetzen: false,
            gruppen: false,
            leeren: a.leeren,
            format: (z, v) => (z.id === "alter" ? Math.round(v) + " Jahre" : z.id === "tC" ? v + " °C" : z.id === "niederschlagMm" ? Math.round(v) + " mm" : z.id === "kuesteM" ? Math.round(v).toLocaleString("de-DE") + " m" : Math.round(v * 100) + " %"),
            bei: a.bei ? () => a.bei(stand()) : undefined,
            nachRuhe: a.nachRuhe ? () => a.nachRuhe(stand()) : undefined,
        });
        return { regler: r, stand };
    }
    // DAS FACH SPUR (spur1 8.12., Schöpfer 8.12. ≈ 20:30: „fehlt in dem studio noch ein gutes system um diagramme zu erstellen,
    // bewegungsanalysen über zeit und distanz … das skelett über zeit“): ein Studio erklärt EINMAL, welche Werte es spurt — Werte,
    // die sein Bild ohnehin rechnet (Lage, Gelenke, Fußkontakt, Spalt) —, und das Fach schreibt sie im Takt der Bühne in einen Ring
    // (kein zweiter Rechner, kein eigener Takt) und zeichnet sie auf EIGENER Leinwand mit neutralem Grund, nie über der Szene,
    // spulbar, in drei Ansichten: (a) Linien je Wert über Zeit oder Weg mit Sprung-Marken, (b) das Stroboskop der Lagen alle Δt,
    // (c) die Ereignis-Bänder. Der Typ des Werts wählt die Ansicht: eine Zahl ist eine Linie, ein Wahrheitswert ein Band, [x,y,z]
    // eine Lage im Stroboskop (und eine Linie längs des Wegs, wenn sie kein Glied einer Kante ist). Band: Marey 1882, Fusil
    // photographique — 12 Bilder/s auf einer Platte (das Stroboskop Δt 1/12 s); Hildebrand 1965, das Fußfall-Diagramm (die Stütze
    // je Fuß als Balken, der Tastgrad in %); Epic, Unreal Rewind Debugger (jedes Bild aufgezeichnet, spulbar). Kosten: das Schreiben
    // ≤ 0,1 ms je Bild bei 200 Werten, der Ring ≥ 60 s bei 60 Bildern/s, das Zeichnen nur offen (zu: 0 ms).
    //   s = { werte() → { name: zahl | bool | [x,y,z] } (null: dieses Bild ohne Spur), achse "zeit" | "weg" (der Weg der ersten
    //   Lage, waagrecht), uhr() (die Uhr der Seite in s; ohne: die Zeit der Bühne), sprung { name: die schnellste Änderung, die das
    //   Gesetz erlaubt, je s }, kanten [[a, b]] (die Glieder im Stroboskop), strobo (Δt s), sekunden (der Ring), fenster (s), offen }
    //   → { schreibe(dt), schnitt(), stand(), oeffne(an), offen(), spule(s), fort() }
    // DER NERV DER SPUR: ein Wert, der sich in einem Bild um mehr bewegt als `sprung` × Δt dieses Bilds (`spurSprung`), trägt
    // seine Marke im Ring und meldet sich beim Namen — Wert vorher → jetzt, Schwelle, Bild — über das Bruch-Buch des Wirts der
    // Bühne (`_bruchMelden`; ein eigener Zeichner ohne Wirt über den Fehler der Seite). O(1) auf dem Wert, den der Ring ohnehin
    // schreibt; still, solange kein Wert springt. Ein Schnitt der Seite (`schnitt()`: ein neuer Leib, ein Neustart des Laufs)
    // löst den Vergleich für ein Bild.
    // DER ZEIGER (spur2 9.12., Schöpfer 9.12.: „Wenn ein leib im studio schneller wird … wird es auch in der gesamtwelt sein, dort ist
    // kein messplatz“): die Spur ist GESCHICHTE mit Zeit (Satz 8) — zieht die Hand den Schieber zurück, hält die Bühne den Takt der
    // Seite an (der Ring steht, kein Bild der Seite wird gerechnet), und das Bild zeigt den Zeitpunkt unter dem Zeiger: die Kanten der
    // Lagen als Geist in der Szene (aus dem Ring, kein zweiter Rechner) und, wo die Seite es kann, ihr Zustand selbst (`zeige(w, t)`).
    // „live“ (oder der Schieber am Ende) lässt die Seite weiterlaufen — ein Schnitt, der Nerv misst nie über die Pause hinweg. Band:
    // Epic, Rewind Debugger (UE 5, Tools › Debug): der Abspielkopf stellt Viewport und Details-Panel ZUGLEICH auf den Zeitpunkt.
    // DIE BÜCHER: die EINE Bühne misst je Bild, was ihr Takt kostet — die Seite (`o.takt`, das Buch der Welt), das Licht (welt-licht
    // `takt`), das Bild (`B.bild`, bild-kosten) — und gibt es mit (`schreibe(dt, buecher)`); die Spur stapelt es in EINER Zeile über
    // dieselbe Zeit wie die Werte, gegen das Profi-Band 33 ms. So zeigt das Studio die Scheibe des Buchs über die Zeit, keiner misst
    // sie in der Welt.
    const SPUR_BILDER_JE_S = 60;
    const SPUR_BUECHER = 6; // so viele Bücher trägt die Zeile höchstens (die EINE Bühne gibt drei)
    const SPUR_BAND_MS = 33; // das Profi-Band (docs/roadmap.md §0.v1: p95 ≤ 33 ms)
    const SPUR_LEER = Object.freeze({});
    const SPUR_FARBEN = ["#e8c86a", "#7fc8e8", "#a8e07a", "#e88ac0", "#c8a0f0", "#f0a060", "#80e0c0", "#e0e0e0"];
    // die Bücher je Bild in ihrem Platz: ein neues Buch nimmt den nächsten freien (höchstens SPUR_BUECHER), die übrigen Plätze 0
    function spurBuecherSetzen(bms, p, namen, buecher) {
        bms.fill(0, p * SPUR_BUECHER, (p + 1) * SPUR_BUECHER);
        for (const b in buecher) {
            let j = namen.indexOf(b);
            if (j < 0 && namen.length < SPUR_BUECHER) j = namen.push(b) - 1;
            if (j >= 0) bms[p * SPUR_BUECHER + j] = +buecher[b] || 0;
        }
    }
    // der Sprung eines Werts in einem Bild: n Kanäle ab a (vorher) und b (jetzt) im Ring R; → der Abstand, wenn er über g liegt, sonst -1
    function spurSprung(R, a, b, n, g) {
        let q = 0;
        for (let k = 0; k < n; k++) q += (R[b + k] - R[a + k]) * (R[b + k] - R[a + k]);
        return q > g * g ? Math.sqrt(q) : -1;
    }
    // DER NERV DES ZEIGERS (`spurHaltBruch`, spur2): steht der Zeiger zurück, steht die Seite — gibt sie dennoch ein Bild, dessen Wert
    // vom jüngsten des Rings weicht, rechnet sie weiter, und das Bild zeigt nicht mehr den Zeitpunkt unter dem Zeiger (ein eigener
    // Zeichner, der `haelt` nicht liest). Gelenke zählen nicht (ihre Lage folgt dem Zeichnen der Szene, nicht der Seite). Schwelle: die
    // Rundung des Rings, Float32 (IEEE 754-2008 binary32, ε = 2⁻²³) mit 8 ulp Luft — |Δ| > 2⁻²⁰ · max(1, |v|). O(Werte), nur gehalten.
    // → der Index des ersten Werts, der wich, oder -1
    const SPUR_HALT_EPS = Math.pow(2, -20);
    function spurHaltBruch(R, o0, L, w) {
        const weicht = (a, r) => Math.abs(a - r) > SPUR_HALT_EPS * Math.max(1, Math.abs(r));
        for (let i = 0; i < L.K; i++) {
            if (!L.nerv[i]) continue;
            const [v, o] = [w[L.namen[i]], o0 + L.off[i]];
            if (L.typ[i] === 3 ? weicht(v[0], R[o]) || weicht(v[1], R[o + 1]) || weicht(v[2], R[o + 2]) : weicht(+v, R[o])) return i;
        }
        return -1;
    }
    // DAS PAAR (platz3 9.12., A0 der Schlange: „Fundamentaldiagramm der Menge … wie PedPy“): zwei Zahlen der Spur gegeneinander — je
    // Bild EIN Punkt (x, y), nie über die Zeit —, neben der Kurve des Gesetzes, das sie tragen soll, und ihrem Band. So liest jedes Studio
    // ein Zustands-Diagramm gegen seinen Kern: Dichte ↔ Tempo der Menge gegen Weidmann 1993 (PedPy, das Fundamentaldiagramm je Bild
    // aus der Messfläche), Tempo ↔ Kadenz, Winkel ↔ Winkel.
    //   s.paare = [{ x, y (Namen zweier Zahlen der Werte), kurve(x) (das Gesetz), band (relativ, 0,15 = ± 15 %), von, bis (der Bereich
    //   von x, in dem das Band gilt), schwelle (der Anteil außer Band, ab dem der Nerv spricht), mindest (Bilder), name, achsen, xMax, yMax }]
    // DER NERV DES PAARS (`spurPaarAb`): je Bild die Abweichung des Punkts von der Kurve, O(1) auf den Werten, die der Ring ohnehin
    // schreibt; liegt seit dem Beginn des Laufs über `mindest` Bildern mehr als `schwelle` der Punkte außer Band, meldet er beim Namen.
    // Ein einzelner Punkt ist Streuung (Weidmann 1993: die Messungen von 25 Studien streuen um die Kurve), nie ein Bruch.
    // → die Abweichung |y − k(x)| ÷ k(x), oder -1, wenn x außerhalb [von, bis] liegt oder die Kurve dort nicht trägt
    function spurPaarAb(P, x, y) {
        if (typeof P.kurve !== "function" || !(x >= (P.von != null ? P.von : -Infinity) && x <= (P.bis != null ? P.bis : Infinity))) return -1;
        const k = P.kurve(x);
        return k > 0 ? Math.abs(y - k) / k : -1;
    }
    function spurFach(s, S, welt) {
        if (!s || typeof s.werte !== "function") throw new Error("DIE ERKLÄRUNG: spur braucht { werte() }");
        for (const P of s.paare || [])
            if (!P || typeof P.x !== "string" || typeof P.y !== "string" || !(P.band == null || P.band > 0))
                throw new Error("DIE ERKLÄRUNG: ein Paar der Spur braucht { x, y } (Namen zweier Zahlen) und ein Band > 0");
        const achse = s.achse || "zeit";
        if (achse !== "zeit" && achse !== "weg") throw new Error("DIE ERKLÄRUNG: spur.achse ist „zeit“ oder „weg“, nicht „" + achse + "“");
        const N = Math.ceil((s.sekunden || 60) * SPUR_BILDER_JE_S);
        const [strobo, fenster] = [s.strobo || 1 / 12, s.fenster || 8];
        const gelenk = new Set();
        for (const k of s.kanten || []) (gelenk.add(k[0]), gelenk.add(k[1]));
        // die Lage der Kanäle (aus den Namen des ersten Bilds; fehlt ein Name oder wechselt sein Typ, beginnt der Ring neu)
        let L = null;
        let [R, marke] = [null, null];
        const [zeit, weg, neu] = [new Float64Array(N), new Float64Array(N), new Uint8Array(N)];
        const [bms, bnamen] = [new Float32Array(N * SPUR_BUECHER), []]; // die Bücher je Bild (ms, `spurBuecherSetzen`)
        let [n, kopf, vor, uhr, wegJetzt, bildNr, cursor, live] = [0, 0, -1, 0, 0, 0, -1, true];
        const zahl = { schreibMs: 0, maxMs: 0, zeichenMs: 0, spruenge: 0, bilder: 0, summe: 0, haltBrueche: 0, paarBrueche: 0 };
        let haltGemeldet = false; // der Nerv des Zeigers meldet je Pause einmal (`spurHaltBruch`)
        const gemeldet = new Set();
        const typVon = (v) => (typeof v === "number" ? 1 : typeof v === "boolean" ? 0 : Array.isArray(v) && v.length === 3 ? 3 : -1);
        const lage = (w) => {
            const namen = Object.keys(w);
            const typ = namen.map((k) => typVon(w[k]));
            const bad = namen.find((k, i) => typ[i] < 0);
            if (bad) throw new Error("DIE ERKLÄRUNG: der Wert „" + bad + "“ der Spur ist keine Zahl, kein Wahrheitswert und kein [x,y,z]");
            const off = [];
            let C = 0;
            for (const t of typ) (off.push(C), (C += Math.max(1, t)));
            const grenze = namen.map((k) => (s.sprung && Number.isFinite(s.sprung[k]) ? s.sprung[k] : NaN));
            const lagen = namen.map((k, i) => i).filter((i) => typ[i] === 3);
            const wegI = lagen.find((i) => !gelenk.has(namen[i]));
            // die Paare, deren beide Namen Zahlen dieses Bilds sind (`spurPaarAb`); ihr Zähler gilt je Lauf
            const paare = (s.paare || [])
                .map((P) => ({ P, xi: namen.indexOf(P.x), yi: namen.indexOf(P.y), drin: 0, aus: 0, gemeldet: false }))
                .filter((q) => q.xi >= 0 && q.yi >= 0 && typ[q.xi] === 1 && typ[q.yi] === 1);
            L = { namen, typ, off, C, K: namen.length, grenze, lagen, wegI: wegI != null ? wegI : lagen[0], nerv: namen.map((k) => !gelenk.has(k)), paare }; // prettier-ignore
            [R, marke, n, kopf, vor] = [new Float32Array(N * C), new Uint8Array(N * namen.length), 0, 0, -1];
        };
        const passt = (w) => {
            for (let i = 0; i < L.K; i++) if (typVon(w[L.namen[i]]) !== L.typ[i]) return false;
            return true;
        };
        const fmt = (p, i) => (L.typ[i] === 3 ? "[" + [0, 1, 2].map((k) => R[p * L.C + L.off[i] + k].toFixed(2)).join(", ") + "]" : String(+R[p * L.C + L.off[i]].toFixed(3)));
        const melden = (i, p, d, dt) => {
            const name = L.namen[i];
            const text = gemeldet.has(name)
                ? `SPUR ${welt}: „${name}“ springt wieder (schneller als ${L.grenze[i]} je s)`
                : `SPUR ${welt}: „${name}“ sprang in einem Bild ${fmt(vor, i)} → ${fmt(p, i)} (${d.toFixed(3)} > ${L.grenze[i]} je s × ${(dt * 1000).toFixed(1)} ms) — Bild ${bildNr}, t ${uhr.toFixed(2)} s`;
            gemeldet.add(name);
            const wirt = S.buehne && S.buehne.wirt;
            if (wirt && typeof wirt._bruchMelden === "function") wirt._bruchMelden(text);
            else console.error(text);
        };
        // DAS SCHREIBEN (im Takt der Bühne, dt der Bühne): der Ring nimmt das Bild, der Nerv vergleicht es mit dem vorigen
        const schreibe = (dt, buecher) => {
            // der Zeiger steht zurück: der Ring hält die Geschichte, die Seite ruht (`haelt`) — ihr Nerv prüft, dass sie es tut
            if (!live) {
                if (haltGemeldet || !L || n < 1) return;
                const w = s.werte();
                const i = w && passt(w) ? spurHaltBruch(R, platz(s.zeige ? cursor : n - 1) * L.C, L, w) : -1;
                if (i < 0) return;
                haltGemeldet = true;
                zahl.haltBrueche++;
                const text = `SPUR ${welt}: der Zeiger steht ${(zeit[platz(n - 1)] - zeit[platz(cursor)]).toFixed(2)} s zurück, doch die Seite rechnet weiter — „${L.namen[i]}“ ${fmt(platz(s.zeige ? cursor : n - 1), i)} → ${JSON.stringify(w[L.namen[i]])} (über 2⁻²⁰ · |v|, binary32): das Bild zeigt nicht den Zeitpunkt, die Seite liest \`spur.haelt()\` nicht`; // prettier-ignore
                const wirt = S.buehne && S.buehne.wirt;
                if (wirt && typeof wirt._bruchMelden === "function") wirt._bruchMelden(text);
                else console.error(text);
                return;
            }
            const t0 = jetzt();
            const w = s.werte();
            if (!w) return void (vor = -1);
            const u = s.uhr ? s.uhr() : uhr + dt;
            if (vor >= 0 && u === zeit[vor]) return; // die Uhr der Seite stand: dasselbe Bild
            if (vor >= 0 && u < zeit[vor]) vor = -1; // die Uhr lief zurück: ein neuer Lauf
            const gebaut = !L || !passt(w);
            if (gebaut) lage(w);
            const p = kopf,
                C = L.C;
            for (let i = 0; i < L.K; i++) {
                const v = w[L.namen[i]];
                const o = p * C + L.off[i];
                if (L.typ[i] === 3) {
                    R[o] = v[0];
                    R[o + 1] = v[1];
                    R[o + 2] = v[2];
                } else R[o] = +v;
                marke[p * L.K + i] = 0;
            }
            const d = vor >= 0 ? u - zeit[vor] : 0;
            if (vor >= 0 && L.wegI != null) {
                const [a, b] = [vor * C + L.off[L.wegI], p * C + L.off[L.wegI]];
                wegJetzt += Math.hypot(R[b] - R[a], R[b + 2] - R[a + 2]);
            }
            zeit[p] = uhr = u;
            weg[p] = wegJetzt;
            if (buecher) spurBuecherSetzen(bms, p, bnamen, buecher);
            else bms.fill(0, p * SPUR_BUECHER, (p + 1) * SPUR_BUECHER);
            neu[p] = vor < 0 ? 1 : 0;
            if (vor >= 0)
                for (let i = 0; i < L.K; i++) {
                    if (!(L.grenze[i] >= 0)) continue;
                    const sp = spurSprung(R, vor * C + L.off[i], p * C + L.off[i], Math.max(1, L.typ[i]), L.grenze[i] * d);
                    if (sp >= 0) ((marke[p * L.K + i] = 1), zahl.spruenge++, melden(i, p, sp, d));
                }
            // der Nerv der Paare: ein neuer Lauf zählt neu, ein Bild ist ein Punkt
            for (const q of L.paare) {
                if (vor < 0) [q.drin, q.aus] = [0, 0];
                const ab = spurPaarAb(q.P, R[p * C + L.off[q.xi]], R[p * C + L.off[q.yi]]);
                if (ab < 0) continue;
                if (ab > (q.P.band || Infinity)) q.aus++;
                else q.drin++;
                const m = q.drin + q.aus;
                if (q.gemeldet || m < (q.P.mindest || SPUR_BILDER_JE_S) || q.aus <= (q.P.schwelle != null ? q.P.schwelle : 0.1) * m) continue;
                q.gemeldet = true;
                zahl.paarBrueche++;
                const text = `SPUR ${welt}: das Paar „${q.P.x}“ ↔ „${q.P.y}“ liegt in ${q.aus} von ${m} Bildern außer dem Band ± ${Math.round(100 * q.P.band)} % ${q.P.name ? "von " + q.P.name : "der Kurve"} (Schwelle ${Math.round(100 * (q.P.schwelle != null ? q.P.schwelle : 0.1))} %) — jetzt ${fmt(p, q.xi)} → ${fmt(p, q.yi)}, Kurve ${+q.P.kurve(R[p * C + L.off[q.xi]]).toFixed(3)}, Bild ${bildNr}, t ${u.toFixed(2)} s`; // prettier-ignore
                const wirt = S.buehne && S.buehne.wirt;
                if (wirt && typeof wirt._bruchMelden === "function") wirt._bruchMelden(text);
                else console.error(text);
            }
            vor = p;
            kopf = (kopf + 1) % N;
            bildNr++;
            if (n < N) n++;
            // die Kosten je Bild (das Mittel seit dem Bau der Kanäle; das Bild, das den Ring baut, zählt nicht)
            if (!gebaut) {
                const ms = jetzt() - t0;
                zahl.summe += ms;
                zahl.bilder++;
                zahl.schreibMs = zahl.summe / zahl.bilder;
                zahl.maxMs = Math.max(zahl.maxMs, ms);
            }
            if (offen && live) zeichne();
        };
        // DIE LEINWAND (eigen, neutraler Grund, unten rechts): der Kopf öffnet und schließt, der Schieber spult über den Ring
        const box = el("div", "h-spur");
        const leiste = el("div", "h-spur-kopf");
        const knopf = el("button", "h-knopf", "Spur");
        knopf.type = "button";
        const liveKnopf = el("button", "h-knopf", "live ▶");
        liveKnopf.type = "button";
        liveKnopf.style.display = "none";
        const info = el("span", "h-spur-info", "");
        leiste.appendChild(knopf);
        leiste.appendChild(liveKnopf);
        leiste.appendChild(info);
        box.appendChild(leiste);
        const leib = el("div", "h-spur-leib");
        const cv = doc.createElement("canvas");
        cv.className = "h-spur-bild";
        leib.appendChild(cv);
        const schieber = doc.createElement("input");
        schieber.type = "range";
        schieber.className = "h-spur-schieber";
        schieber.min = "0";
        schieber.step = "1";
        leib.appendChild(schieber);
        box.appendChild(leib);
        (s.ort || doc.body).appendChild(box);
        let offen = s.offen != null ? !!s.offen : new URLSearchParams(wurzel.location.search).has("spur");
        const zeigen = () => {
            leib.style.display = offen ? "" : "none";
            knopf.classList.toggle("an", offen);
            if (offen) zeichne();
            else info.textContent = "zu";
        };
        knopf.addEventListener("click", () => ((offen = !offen), zeigen()));
        schieber.addEventListener("input", () => zeigerAuf(+schieber.value));
        liveKnopf.addEventListener("click", () => zeigerAuf(n - 1));
        const platz = (k) => (kopf - n + k + N) % N; // das k-te Bild des Rings (0 das älteste) → sein Platz
        // die Werte des k-ten Bilds, wie die Seite sie gab (eine Lage als neues [x,y,z]) — für `zeige(w, t)`
        const werteAm = (k) => {
            const w = {};
            if (!L) return w;
            const o0 = platz(k) * L.C;
            for (let i = 0; i < L.K; i++) {
                const o = o0 + L.off[i];
                w[L.namen[i]] = L.typ[i] === 3 ? [R[o], R[o + 1], R[o + 2]] : L.typ[i] === 0 ? !!R[o] : R[o];
            }
            return w;
        };
        // DER GEIST (der Zeitpunkt unter dem Zeiger IN der Szene der Bühne): die Kanten der Lagen aus dem Ring als Linien, über
        // allem gezeichnet (kein Tiefen-Test), nur solange der Zeiger zurück steht; eine Seite mit eigenem Zeichner hat keine Szene
        // der Hülle — ihr zeigt `zeige(w, t)` den Zeitpunkt
        let geist = null;
        const kantenI = () => {
            const idx = new Map(L.namen.map((k, i) => [k, i]));
            return (s.kanten || []).filter((kk) => idx.has(kk[0]) && idx.has(kk[1]) && L.typ[idx.get(kk[0])] === 3 && L.typ[idx.get(kk[1])] === 3).map((kk) => [idx.get(kk[0]), idx.get(kk[1])]); // prettier-ignore
        };
        const geistZeigen = (k) => {
            const T = wurzel.THREE;
            const KI = L && S.szene && T ? kantenI() : [];
            if (!KI.length) return geistFort();
            if (!geist || geist.userData.n !== KI.length) {
                geistFort();
                const g = new T.BufferGeometry();
                g.setAttribute("position", new T.BufferAttribute(new Float32Array(KI.length * 6), 3));
                geist = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x7fe8ff, depthTest: false, depthWrite: false }));
                Object.assign(geist, { name: "spur-geist", renderOrder: 999, frustumCulled: false });
                geist.userData.n = KI.length;
                S.szene.add(geist);
            }
            const P = geist.geometry.attributes.position;
            const o0 = platz(k) * L.C;
            KI.forEach(([a, b], j) => {
                for (let q = 0; q < 3; q++) ((P.array[j * 6 + q] = R[o0 + L.off[a] + q]), (P.array[j * 6 + 3 + q] = R[o0 + L.off[b] + q]));
            });
            P.needsUpdate = true;
            geist.visible = true;
        };
        function geistFort() {
            if (!geist) return;
            geist.parent && geist.parent.remove(geist);
            geist.geometry.dispose();
            geist.material.dispose();
            geist = null;
        }
        // DER ZEIGER AUF DAS k-TE BILD: zurück hält die Seite an und zeigt den Zeitpunkt (Geist + `zeige`), am Ende läuft sie weiter
        function zeigerAuf(k) {
            const war = live;
            cursor = Math.max(0, Math.min(n - 1, k));
            live = n < 2 || cursor >= n - 1;
            if (live) {
                geistFort();
                if (!war) {
                    vor = -1; // die Pause ist ein Schnitt: der Nerv misst nie über sie hinweg
                    if (s.zeige) s.zeige(null, null);
                }
            } else {
                if (war) haltGemeldet = false; // eine neue Pause: ihr Nerv darf einmal sprechen
                geistZeigen(cursor);
                if (s.zeige) s.zeige(werteAm(cursor), zeit[platz(cursor)]);
            }
            liveKnopf.style.display = live ? "none" : "";
            if (S.wecke) S.wecke(); // die Bühne zeichnet den Zeitpunkt
            zeichne();
        }
        function zeichne() {
            if (!offen) return;
            const t0 = jetzt();
            const dpr = Math.min(2, wurzel.devicePixelRatio || 1);
            const lin = L ? L.namen.map((k, i) => i).filter((i) => L.typ[i] === 1 || (L.typ[i] === 3 && !gelenk.has(L.namen[i]))) : [];
            const baender = L ? L.namen.map((k, i) => i).filter((i) => L.typ[i] === 0) : [];
            const [B, ZH, BH, SH, RAND, MH, PH] = [560, 30, 12, L && L.lagen.length > 1 ? 132 : 0, 64, bnamen.length ? 44 : 0, 176];
            const PP = L ? L.paare.length : 0;
            const H = 6 + lin.length * ZH + (baender.length ? 6 + baender.length * BH : 0) + (MH ? 14 + MH : 0) + (PP ? PP * (PH + 8) : 0) + (SH ? 8 + SH : 0) + 16; // prettier-ignore
            if (cv.width !== B * dpr || cv.height !== H * dpr) ([cv.width, cv.height, cv.style.width, cv.style.height] = [B * dpr, H * dpr, B + "px", H + "px"]);
            const g = cv.getContext("2d");
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.fillStyle = "#2b2b2d"; // der neutrale Grund (kein Bild der Szene)
            g.fillRect(0, 0, B, H);
            g.font = "10px monospace";
            if (live) cursor = n - 1;
            [schieber.max, schieber.value] = [String(Math.max(0, n - 1)), String(Math.max(0, cursor))];
            if (!L || n < 2) {
                g.fillStyle = "#b8b8b8";
                g.fillText("die Spur wartet auf ihr erstes Bild", 10, 20);
                info.textContent = "0 Bilder";
                return;
            }
            // das Fenster: vom Schieber zurück, bis `fenster` s vergingen oder ein Lauf begann
            const c = Math.max(1, Math.min(n - 1, cursor));
            let a = c;
            while (a > 0 && !neu[platz(a)] && zeit[platz(c)] - zeit[platz(a - 1)] <= fenster) a--;
            const xVon = (k) => (achse === "weg" ? weg[platz(k)] : zeit[platz(k)]);
            const [x0, x1] = [xVon(a), Math.max(xVon(c), xVon(a) + 1e-6)];
            const X = (k) => RAND + ((xVon(k) - x0) / (x1 - x0)) * (B - RAND - 8);
            // die Richtung des Wegs im Fenster (waagrecht, die erste Lage): die Lage längs, das Stroboskop von der Seite
            let [rx, rz] = [1, 0];
            if (L.wegI != null) {
                const [pa, pc] = [platz(a) * L.C + L.off[L.wegI], platz(c) * L.C + L.off[L.wegI]];
                const [dx, dz] = [R[pc] - R[pa], R[pc + 2] - R[pa + 2]];
                const l = Math.hypot(dx, dz);
                if (l > 1e-4) [rx, rz] = [dx / l, dz / l];
            }
            const wert = (k, i) => {
                const o = platz(k) * L.C + L.off[i];
                return L.typ[i] === 3 ? R[o] * rx + R[o + 2] * rz : R[o];
            };
            // das Raster der Achse: je Sekunde (oder je Meter) ein Strich
            const schritt = Math.pow(10, Math.floor(Math.log10(Math.max(1e-6, x1 - x0) / 2)));
            g.strokeStyle = "#3a3a3d";
            g.lineWidth = 1;
            for (let x = Math.ceil(x0 / schritt) * schritt; x <= x1; x += schritt) {
                const px = RAND + ((x - x0) / (x1 - x0)) * (B - RAND - 8);
                g.beginPath();
                g.moveTo(px, 4);
                g.lineTo(px, H - 14);
                g.stroke();
            }
            g.fillStyle = "#8a8a8a";
            g.fillText((achse === "weg" ? "Weg " + (x1 - x0).toFixed(1) + " m" : "Zeit " + (x1 - x0).toFixed(1) + " s") + " · Raster " + schritt + (achse === "weg" ? " m" : " s") + (live ? "" : " · ZEIGER −" + (zeit[platz(n - 1)] - zeit[platz(c)]).toFixed(2) + " s: die Seite hält, die Szene zeigt den Zeitpunkt"), RAND, H - 4);
            let y = 6;
            // (a) DIE LINIEN je Wert, die Sprung-Marken rot
            lin.forEach((i, r) => {
                let [lo, hi] = [Infinity, -Infinity];
                for (let k = a; k <= c; k++) {
                    const v = wert(k, i);
                    if (v < lo) lo = v;
                    if (v > hi) hi = v;
                }
                if (hi - lo < 1e-6) [lo, hi] = [lo - 0.5, hi + 0.5];
                const Y = (v) => y + ZH - 4 - ((v - lo) / (hi - lo)) * (ZH - 8);
                g.strokeStyle = SPUR_FARBEN[r % SPUR_FARBEN.length];
                g.beginPath();
                for (let k = a; k <= c; k++) {
                    const [px, py] = [X(k), Y(wert(k, i))];
                    if (k === a || neu[platz(k)] || marke[platz(k) * L.K + i]) g.moveTo(px, py);
                    else g.lineTo(px, py);
                }
                g.stroke();
                g.fillStyle = "#ff4a3a";
                for (let k = a; k <= c; k++) if (marke[platz(k) * L.K + i]) g.fillRect(X(k) - 1, y + 1, 2, ZH - 2);
                g.fillStyle = SPUR_FARBEN[r % SPUR_FARBEN.length];
                g.fillText(L.namen[i] + (L.typ[i] === 3 ? " längs" : ""), 4, y + 12);
                g.fillStyle = "#b8b8b8";
                g.fillText((+wert(c, i).toFixed(2)).toLocaleString("de-DE"), 4, y + 24);
                y += ZH;
            });
            // (c) DIE BÄNDER (Hildebrand 1965): je Wahrheitswert ein Balken, wo er gilt, und sein Anteil im Fenster (der Tastgrad)
            if (baender.length) {
                y += 6;
                baender.forEach((i) => {
                    let an = 0;
                    g.fillStyle = "#d8c8a0";
                    for (let k = a; k <= c; k++) {
                        if (!R[platz(k) * L.C + L.off[i]]) continue;
                        an++;
                        const x2 = k < c ? X(k + 1) : X(k) + 1;
                        g.fillRect(X(k), y + 2, Math.max(1, x2 - X(k)), BH - 3);
                    }
                    g.fillStyle = "#b8b8b8";
                    g.fillText(L.namen[i] + " " + Math.round((100 * an) / (c - a + 1)) + " %", 4, y + 10);
                    y += BH;
                });
            }
            // (d) DIE BÜCHER (ms je Bild, gestapelt in der Reihenfolge ihres ersten Auftritts): die Höhe ist das größte Bild im Fenster,
            // das Profi-Band als Strich, sobald es in der Höhe liegt; der Zeiger nennt die ms des Bilds unter ihm
            if (MH) {
                y += 6;
                const summe = new Float64Array(bnamen.length);
                const bild = new Float64Array(c - a + 1);
                for (let k = a; k <= c; k++) {
                    let z = 0;
                    for (let j = 0; j < bnamen.length; j++) ((z += bms[platz(k) * SPUR_BUECHER + j]), (summe[j] += bms[platz(k) * SPUR_BUECHER + j]));
                    bild[k - a] = z;
                }
                // die Höhe trägt das 95. Perzentil der Bilder (× 1,3): ein einzelner Stoß (der erste Takt nach dem Bau) drückt die Zeile
                // nicht flach — er steht abgeschnitten mit roter Kappe
                const sortiert = bild.slice().sort();
                const hoch = Math.max(sortiert[Math.floor(0.95 * (sortiert.length - 1))] * 1.3, 0.5);
                const Ym = (v) => y + MH - 2 - (Math.min(v, hoch) / hoch) * (MH - 4);
                for (let j = bnamen.length - 1; j >= 0; j--) {
                    g.fillStyle = SPUR_FARBEN[(j + 3) % SPUR_FARBEN.length];
                    g.beginPath();
                    g.moveTo(X(a), Ym(0));
                    for (let k = a; k <= c; k++) {
                        let z = 0;
                        for (let q = 0; q <= j; q++) z += bms[platz(k) * SPUR_BUECHER + q];
                        g.lineTo(X(k), Ym(z));
                    }
                    g.lineTo(X(c), Ym(0));
                    g.closePath();
                    g.fill();
                }
                g.fillStyle = "#ff4a3a";
                for (let k = a; k <= c; k++) if (bild[k - a] > hoch) g.fillRect(X(k) - 1, y, 2, 3);
                if (SPUR_BAND_MS <= hoch) {
                    g.strokeStyle = "#ff4a3a";
                    g.setLineDash([4, 3]);
                    g.beginPath();
                    g.moveTo(RAND, Ym(SPUR_BAND_MS));
                    g.lineTo(B - 8, Ym(SPUR_BAND_MS));
                    g.stroke();
                    g.setLineDash([]);
                }
                g.fillStyle = "#b8b8b8";
                g.fillText("Bücher ms", 4, y + 10);
                g.fillText("↑ " + (+hoch.toFixed(2)).toLocaleString("de-DE"), 4, y + 22);
                const nb = c - a + 1;
                let x = RAND + 2;
                bnamen.forEach((b, j) => {
                    const t = b + " " + (+(summe[j] / nb).toFixed(2)).toLocaleString("de-DE") + " · " + (+bms[platz(c) * SPUR_BUECHER + j].toFixed(2)).toLocaleString("de-DE"); // prettier-ignore
                    g.fillStyle = SPUR_FARBEN[(j + 3) % SPUR_FARBEN.length];
                    g.fillRect(x, y + MH + 1, 6, 6);
                    g.fillStyle = "#b8b8b8";
                    g.fillText(t, x + 8, y + MH + 7);
                    x += g.measureText(t).width + 18;
                });
                y += MH + 8;
            }
            // (e) DAS PAAR (`spurPaarAb`, PedPy: das Fundamentaldiagramm je Bild): je Bild des Laufs bis zum Zeiger EIN Punkt (x, y), im
            // Band grün, außer Band rot, außerhalb [von, bis] grau; die Kurve des Gesetzes hell, ihr Band als Fläche, der Zeiger als Ring
            if (PP) {
                let a0 = c;
                while (a0 > 0 && !neu[platz(a0)]) a0--;
                for (const q of L.paare) {
                    y += 8;
                    const P = q.P;
                    const [px0, px1, py0, py1] = [RAND, B - 8, y + 4, y + PH - 18];
                    g.fillStyle = "#2b2b2d"; // (der Grund ohne das Raster der Zeit: das Paar hat keine Zeit-Achse)
                    g.fillRect(0, y, B, PH);
                    let [xm, ym] = [P.xMax || 0, P.yMax || 0];
                    for (let k = a0; k <= c && !(P.xMax && P.yMax); k++) {
                        const o = platz(k) * L.C;
                        [xm, ym] = [P.xMax || Math.max(xm, R[o + L.off[q.xi]]), P.yMax || Math.max(ym, R[o + L.off[q.yi]])];
                    }
                    [xm, ym] = [Math.max(xm, 1e-6) * (P.xMax ? 1 : 1.1), Math.max(ym, 1e-6) * (P.yMax ? 1 : 1.15)];
                    const Xp = (v) => px0 + (v / xm) * (px1 - px0);
                    const Yp = (v) => py1 - (Math.max(0, Math.min(v, ym)) / ym) * (py1 - py0);
                    g.strokeStyle = "#3a3a3d";
                    g.strokeRect(px0, py0, px1 - px0, py1 - py0);
                    // das Band und die Kurve des Gesetzes (je 2 px eine Stütze)
                    if (typeof P.kurve === "function") {
                        const xs = [];
                        for (let px = px0; px <= px1; px += 2) xs.push(((px - px0) / (px1 - px0)) * xm);
                        if (P.band) {
                            g.fillStyle = "rgba(168, 224, 122, 0.16)";
                            g.beginPath();
                            xs.forEach((x, j) => (j ? g.lineTo : g.moveTo).call(g, Xp(x), Yp(P.kurve(x) * (1 + P.band))));
                            for (let j = xs.length - 1; j >= 0; j--) g.lineTo(Xp(xs[j]), Yp(P.kurve(xs[j]) * (1 - P.band)));
                            g.closePath();
                            g.fill();
                        }
                        g.strokeStyle = "#e8e4d8";
                        g.beginPath();
                        xs.forEach((x, j) => (j ? g.lineTo : g.moveTo).call(g, Xp(x), Yp(P.kurve(x))));
                        g.stroke();
                        // der Bereich des Bands [von, bis] als Striche am Boden
                        g.fillStyle = "#6a6a6d";
                        if (P.von != null) g.fillRect(Xp(P.von), py1 - 6, 1, 6);
                        if (P.bis != null) g.fillRect(Xp(P.bis), py1 - 6, 1, 6);
                    }
                    let [drin, aus] = [0, 0];
                    for (let k = a0; k <= c; k++) {
                        const o = platz(k) * L.C;
                        const [vx, vy] = [R[o + L.off[q.xi]], R[o + L.off[q.yi]]];
                        const ab = spurPaarAb(P, vx, vy);
                        if (ab >= 0) ab > (P.band || Infinity) ? aus++ : drin++;
                        g.fillStyle = ab < 0 ? "#8a8a8a" : ab > (P.band || Infinity) ? "#ff4a3a" : "#a8e07a";
                        g.fillRect(Xp(vx) - 1, Yp(vy) - 1, 2, 2);
                    }
                    const oc = platz(c) * L.C;
                    g.strokeStyle = "#7fe8ff";
                    g.beginPath();
                    g.arc(Xp(R[oc + L.off[q.xi]]), Yp(R[oc + L.off[q.yi]]), 4, 0, 2 * Math.PI);
                    g.stroke();
                    const [ax, ay] = P.achsen || [P.x, P.y];
                    const de = (v) => (+v.toFixed(2)).toLocaleString("de-DE");
                    g.fillStyle = "#b8b8b8";
                    g.fillText(ay, 4, py0 + 10);
                    g.fillText("↑ " + de(ym), 4, py0 + 22);
                    g.fillText(ax + " → " + de(xm), px1 - g.measureText(ax + " → " + de(xm)).width, py1 + 12);
                    const m = drin + aus;
                    g.fillStyle = m && aus > (P.schwelle != null ? P.schwelle : 0.1) * m ? "#ff4a3a" : "#a8e07a";
                    g.fillText(m ? Math.round((100 * drin) / m) + " % im Band" : "kein Punkt im Bereich", 4, py0 + 40);
                    g.fillStyle = "#8a8a8a";
                    g.fillText("± " + Math.round(100 * (P.band || 0)) + " %", 4, py0 + 52);
                    g.fillText(c - a0 + 1 + " Bilder", 4, py0 + 64);
                    if (P.name) g.fillText(P.name, px0 + 6, py0 + 12);
                    y += PH;
                }
            }
            // (b) DAS STROBOSKOP (Marey 1882): die Lagen alle Δt, zwölf auf einer Platte wie die seine, von der Seite (längs · hoch), die Kanten
            // verbunden, die alten blass, ein Bild mit Sprung rot
            if (SH) {
                y += 8;
                const bilder = [];
                let tN = Infinity;
                for (let k = c; k >= a && zeit[platz(c)] - zeit[platz(k)] <= 12 * strobo; k--)
                    if (tN - zeit[platz(k)] >= strobo - 1e-6) (bilder.push(k), (tN = zeit[platz(k)]));
                let [h0, h1, v0, v1] = [Infinity, -Infinity, Infinity, -Infinity];
                // DIE PLATTE (Muybridge 1887): jede Lage in ihrer Zelle, längs gemessen von der Lage des Leibs (der Weg-Lage) in diesem
                // Bild — das älteste links; so steht das Skelett groß, auch wenn der Leib im Fenster Meter läuft
                bilder.reverse();
                const anker = (k) => (L.wegI == null ? 0 : R[platz(k) * L.C + L.off[L.wegI]] * rx + R[platz(k) * L.C + L.off[L.wegI] + 2] * rz);
                const P = (k, i) => {
                    const o = platz(k) * L.C + L.off[i];
                    return [R[o] * rx + R[o + 2] * rz - anker(k), R[o + 1]];
                };
                for (const k of bilder)
                    for (const i of L.lagen) {
                        const [h, v] = P(k, i);
                        [h0, h1, v0, v1] = [Math.min(h0, h), Math.max(h1, h), Math.min(v0, v), Math.max(v1, v)];
                    }
                // die Reihen der Platte (1 … 3, wie Muybridges zwei und drei Reihen): die, in der das Skelett am größten steht
                const [bw, bh, nb] = [Math.max(1e-6, h1 - h0), Math.max(1e-6, v1 - v0), Math.max(1, bilder.length)];
                let [reihen, m] = [1, 0];
                for (let r = 1; r <= 3; r++) {
                    const mr = Math.min((B - RAND - 16) / Math.ceil(nb / r) / bw, (SH - 4) / r / bh);
                    if (mr > m) [reihen, m] = [r, mr * 0.92];
                }
                const spalten = Math.ceil(nb / reihen);
                const [zelle, zh] = [(B - RAND - 16) / spalten, (SH - 4) / reihen];
                let j = 0;
                const Q = (k, i) => {
                    const [h, v] = P(k, i);
                    const [sx, sy] = [j % spalten, Math.floor(j / spalten)];
                    return [RAND + 4 + sx * zelle + (zelle - bw * m) / 2 + (h - h0) * m, y + (sy + 1) * zh - (zh - bh * m) / 2 - (v - v0) * m];
                };
                const idx = new Map(L.namen.map((k, i) => [k, i]));
                bilder.forEach((k, jj) => {
                    j = jj;
                    let rot = false;
                    for (let i = 0; i < L.K; i++) rot = rot || !!marke[platz(k) * L.K + i];
                    g.globalAlpha = 0.45 + (0.55 * (j + 1)) / bilder.length;
                    g.strokeStyle = g.fillStyle = rot ? "#ff4a3a" : "#e8e4d8";
                    g.beginPath();
                    for (const [na, nb] of s.kanten || []) {
                        if (!idx.has(na) || !idx.has(nb)) continue;
                        const [p1, p2] = [Q(k, idx.get(na)), Q(k, idx.get(nb))];
                        g.moveTo(p1[0], p1[1]);
                        g.lineTo(p2[0], p2[1]);
                    }
                    g.stroke();
                    for (const i of L.lagen) {
                        const q = Q(k, i);
                        g.fillRect(q[0] - 1.5, q[1] - 1.5, 3, 3);
                    }
                });
                g.globalAlpha = 1;
                g.fillStyle = "#8a8a8a";
                g.fillText("Stroboskop", 4, y + 12);
                g.fillText("Δt " + Math.round(strobo * 1000) + " ms", 4, y + 24);
                g.fillText(bilder.length + " Lagen", 4, y + 36);
            }
            zahl.zeichenMs = jetzt() - t0;
            info.textContent = `${n} Bilder (${(n / SPUR_BILDER_JE_S).toFixed(0)} s) · ${L.K} Werte · Schreiben ${zahl.schreibMs.toFixed(3)} ms · Sprünge ${zahl.spruenge}${live ? "" : ` · Zeiger −${(zeit[platz(n - 1)] - zeit[platz(c)]).toFixed(2)} s, die Seite hält`}`;
        }
        zeigen();
        return {
            schreibe,
            schnitt: () => void (vor = -1),
            offen: () => offen,
            oeffne: (an) => ((offen = an !== false), zeigen()),
            spule: (sek) => {
                // sek s vor das jüngste Bild (0: live)
                let k = n - 1;
                while (k > 0 && zeit[platz(n - 1)] - zeit[platz(k)] < sek) k--;
                zeigerAuf(sek > 0 ? Math.min(k, n - 2) : n - 1);
            },
            // der Zeiger steht zurück: die Bühne hält den Takt der Seite an (`takt`), der Ring hält die Geschichte
            haelt: () => !live,
            stand: () => ({ bilder: n, ring: N, werte: L ? L.K : 0, kanaele: L ? L.C : 0, buecher: bnamen.slice(), schreibMs: zahl.schreibMs, maxMs: zahl.maxMs, zeichenMs: offen ? zahl.zeichenMs : 0, spruenge: zahl.spruenge, haltBrueche: zahl.haltBrueche, paarBrueche: zahl.paarBrueche, paare: L ? L.paare.map((q) => ({ x: q.P.x, y: q.P.y, drin: q.drin, aus: q.aus, imBand: q.drin + q.aus ? q.drin / (q.drin + q.aus) : null })) : [], offen, live, zeiger: live || n < 1 ? null : { bild: cursor, t: zeit[platz(cursor)], zurueckS: zeit[platz(n - 1)] - zeit[platz(cursor)], geist: !!geist } }), // prettier-ignore
            // das Bild der Leinwand (PNG) — der Abzug der Bühne nimmt nur ihren Renderer, die Spur reist so daneben
            bild: () => (offen ? (zeichne(), cv.toDataURL("image/png")) : null),
            fort: () => (geistFort(), box.remove()),
        };
    }
    // DIE SÄTZE DES FACHS REGLER (huelle4 7.12., Schöpfer: „welche regler nur in gewissen studios definiert … heben wir alle aufs
    // selbe niveau“): ein Studio trägt neben dem Satz seiner Parameter weitere BENANNTE Sätze — je Modus (Dorf, Explosion, Gang),
    // je Teil (Fels, Pose, Haar), je Bedienung (Tempo, Master, Ansicht). Band: SideFX Houdini `hou.folderType` — EINE
    // Parameter-Schnittstelle je Asset trägt ihre Ordner (Collapsible, Simple, Tabs, RadioButtons, MultiparmBlock: 5 Arten), kein
    // Werkzeug baut ein zweites Fenster daneben. Bis hier rief jedes Studio für jeden zweiten Satz den Generator selbst (20 Rufe in
    // 8 Studios), die Hülle kannte ihn nicht. o.saetze = { name: { ort, zeilen, …opt des Generators } } → S.saetze[name];
    // ein Satz, der erst mit seinem Teil entsteht (ein Panel auf Zuruf, ein eigener Scope), tritt mit `S.satz(name, satz)` in
    // dieselbe Erklärung; `S.satz(name)` baut ihn aus ihr neu.
    function satzBauen(name, s) {
        if (!s || !s.ort || !Array.isArray(s.zeilen)) throw new Error("DIE ERKLÄRUNG: der Satz „" + name + "“ braucht { ort, zeilen }");
        const opt = {};
        for (const k in s) if (k !== "ort" && k !== "zeilen") opt[k] = s[k];
        return regler(s.ort, s.zeilen, opt);
    }
    function faecher(o, S) {
        S.erklaerung = o;
        if (o.parameter) {
            const opt = o.regler || {};
            if (!opt.ort) throw new Error("DIE ERKLÄRUNG: die Parameter brauchen ihren Ort (regler.ort)");
            const achsen = [o.zeit && o.zeit.achse, o.uhr && o.uhr.achse, o.alter && o.alter.achse, o.gang && o.gang.achse];
            S.regler = regler(opt.ort, o.parameter.filter((z) => !achsen.includes(z.id)), opt);
        }
        // die Ansicht vor den Sätzen: ein Satz der Seite an demselben Ort (`leeren: false`) reiht sich darunter. Jedes Werk der EINEN
        // Bühne trägt den Drehteller, ohne Wort der Erklärung (der Ort ist die Kopfzeile); ein eigener Zeichner nur, wenn er
        // `ansicht` erklärt
        const ansichtOrt = (o.ansicht && o.ansicht.ort) || (!o.buehne && S.kopf ? S.kopf.ansichtOrt : null);
        if (o.ansicht || (!o.buehne && ansichtOrt)) S.ansicht = ansichtFach(Object.assign({ werte: S.ansicht && S.ansicht.werte }, o.ansicht), ansichtOrt);
        if (o.alter) S.alter = alterFach(o.alter);
        if (o.gang) S.gang = gangFach(o.gang);
        if (o.verschleiss) S.verschleiss = verschleissFach(o.verschleiss);
        if (o.stufe) S.stufen = stufeFach(Object.assign({ wahl: S.stufen ? S.stufen.wahl() : undefined }, o.stufe));
        // die Spur (`spurFach`): ein Tausch der Erklärung nimmt die alte Leinwand fort und behält, ob das Fach offen stand
        const spurOffen = S.spur ? S.spur.offen() : undefined;
        if (S.spur) S.spur.fort();
        // JEDE EINE BÜHNE TRÄGT DIE SPUR (spur2 9.12.): ohne Erklärung spurt sie die Bücher ihres Takts (`SPUR_LEER`: keine Werte der
        // Seite), die Erklärung `spur` fügt die Werte der Seite hinzu — ein Fach, kein Zwilling; ein eigener Zeichner nur auf Erklärung
        S.spur = o.spur || S.szene ? spurFach(Object.assign({ offen: spurOffen }, o.spur || { werte: () => SPUR_LEER }), S, o.welt) : null;
        S.saetze = {};
        for (const name in o.saetze || {}) S.saetze[name] = satzBauen(name, o.saetze[name]);
        S.satz = (name, s) => {
            if (s) o.saetze = Object.assign({}, o.saetze, { [name]: s });
            else if (!o.saetze || !o.saetze[name]) throw new Error("DIE ERKLÄRUNG: kein Satz „" + name + "“");
            return (S.saetze[name] = satzBauen(name, o.saetze[name]));
        };
        if (o.zeit) S.zeit = zeitFach(o.zeit);
        if (o.stand) S.standFach = standFach(o.stand);
        if (o.uhr) S.uhr = uhrFach(o.uhr);
        // die Zeile der Bühne am eigenen Zeichner (`zeileFach`; über der EINEN Bühne baut sie der Kopf, `kopf` → `B.leiste`; ein
        // eigener Zeichner ohne Zeile und ohne Grund ist rot beim Namen, gate:studio-huelle H13)
        if (o.buehne && o.zeile) S.zeile = zeileFach(o, S);
        return S;
    }
    // der Text eines Rufs ab `j` bis zu seiner schließenden Klammer (Klammern in Zeichenketten und Kommentaren zählen nicht; höchstens
    // RUF_MAX Zeichen, dann der Rest bis dorthin)
    const RUF_MAX = 40000;
    function rufText(text, j) {
        const auf = text.indexOf("(", j);
        if (auf < 0) return text.slice(j, j + 1600);
        let tiefe = 0;
        for (let k = auf, q = null; k < text.length && k < j + RUF_MAX; k++) {
            const c = text[k];
            if (q) {
                if (c === "\\") k++;
                else if (c === q) q = null;
                continue;
            }
            if (c === '"' || c === "'" || c === "`") q = c;
            else if (c === "/" && text[k + 1] === "/") k = text.indexOf("\n", k) < 0 ? text.length : text.indexOf("\n", k);
            else if (c === "/" && text[k + 1] === "*") k = text.indexOf("*/", k + 2) < 0 ? text.length : text.indexOf("*/", k + 2) + 1;
            else if (c === "(" || c === "{" || c === "[") tiefe++;
            else if (c === ")" || c === "}" || c === "]") if (--tiefe === 0) return text.slice(j, k + 1);
        }
        return text.slice(j, j + RUF_MAX);
    }
    // die Erklärung einer Seite an ihrem Text: je Fach „huelle“ (die Erklärung nennt es), „eigen“ (die Seite trägt eine eigene
    // Kopie) oder null; dazu die eigenen Zeilen (der Eigenbau neben der Hülle)
    function erklaerungLesen(text) {
        // jeder Ruf zählt, nicht nur der erste: ein Kommentar, der `AnazhHuelle.studio()` nennt, stand vor der Erklärung (fluid:
        // ihre Parameter lagen 75 Zeilen tiefer, die Matrix las „·“ statt „Hülle“)
        const rufe = [...text.matchAll(new RegExp(FAECHER[0].ruf.source, "g"))].map((m) => m.index);
        const i = rufe.length ? rufe[0] : -1;
        // die Erklärung ist der GANZE Ruf (`rufText`, bis seine Klammer schließt) — bis B12 (platz2 9.12.) las die Matrix ein Fenster
        // von 1600 Zeichen: das Fach Zeit am Ende der Erklärung (garage :466, 4,3 k Zeichen nach dem Ruf) stand „frei“, jede Seite
        // mit langer Erklärung verlor ihre späten Fächer (Zeit traegt 0 von 3)
        const erk = rufe.map((j) => rufText(text, j)).join("\n");
        const stand = {};
        const grund = {}; // je Fach der Zeile, das der eigene Zeichner nicht liest, sein Grund (`zeile: { ohne }`)
        const direkt = {}; // je Fach die Rufe eines Werkzeugs der Hülle an der Erklärung vorbei — sie halten das Fach „direkt“
        for (const f of FAECHER) {
            direkt[f.id] = f.direkt ? (text.match(f.direkt) || []).length : 0;
            if (f.ruf) stand[f.id] = i >= 0 ? "huelle" : null;
            else if (f.buehne) {
                // ein eigener Zeichner trägt das Fach, wenn seine Zeile es liest (`zeile: { liest }`, `zeileFach`) oder er die Zeile der
                // Bühne in eigener Hand legt (`BUEHNE.leiste`: garage, schmiede); sonst steht sein Grund (`ohne`: ganz oder je Fach)
                const liest = /[{,\s]zeile\s*:\s*\{[^}]*?liest\s*:\s*\[([^\]]*)\]/.exec(erk);
                const traegt =
                    !/[{,\s]buehne\s*:/.test(erk) ||
                    (liest && new RegExp("[\"']" + f.id + "[\"']").test(liest[1])) ||
                    /\bBUEHNE\.leiste\(/.test(text) ||
                    (f.schluessel && new RegExp("[{,\\s]" + f.schluessel + "\\s*:\\s*\\{").test(erk));
                stand[f.id] = i >= 0 && traegt ? "huelle" : null;
                if (i >= 0 && !traegt) {
                    const ganz = /[{,\s]zeile\s*:\s*\{\s*ohne\s*:\s*(["'`])((?:(?!\1)[^])*)\1/.exec(erk);
                    const je = new RegExp("[{,\\s]ohne\\s*:\\s*\\{[^}]*?\\b" + f.id + "\\s*:\\s*([\"'`])((?:(?!\\1)[^])*)\\1").exec(erk);
                    const g = (ganz && ganz[2]) || (je && je[2]) || null;
                    if (g) [stand[f.id], grund[f.id]] = ["ohne", g];
                }
            }
            else if (f.eineBuehne && i >= 0 && !/[{,\s]buehne\s*:/.test(erk)) stand[f.id] = "huelle"; // die EINE Bühne trägt es ohne Wort (spur2)
            else if (direkt[f.id]) stand[f.id] = "direkt";
            else if (f.schluessel && new RegExp("[{,\\s]" + f.schluessel + "\\s*:").test(erk)) stand[f.id] = "huelle";
            else stand[f.id] = f.eigen && f.eigen.test(text) ? "eigen" : null;
        }
        // die Achsen (`ACHSEN`) und der Kern, den die Erklärung nennt (`kern:`)
        const achsen = {};
        for (const a of ACHSEN) achsen[a.id] = i < 0 ? null : a.eigen.test(text) ? "eigen" : a.fach.test(erk) ? "huelle" : a.liest && a.liest.test(text) ? "liest" : null;
        const k = /[{,\s]kern\s*:\s*([\w$.]+)/.exec(erk);
        return { stand, grund, direkt, achsen, kern: k ? k[1].replace(/^(?:window\.)?__/, "") : null, zeilen: text.split("\n").length };
    }
    // DIE TAFEL FACH × STUDIO (huelle11 8.12., Schöpfer 7.12. ≈ 22:20: „welche regler nur in gewissen studios definiert, für andere
    // bereiche noch nicht, heben wir alle aufs selbe niveau“; Band: SideFX Houdini Digital Assets — EINE Parameter-Schnittstelle je
    // Werkzeug-Typ, nie je Asset): aus den Lesungen der Erklärungen (`erklaerungLesen`, { id → lesung }) je Fach wer es trägt
    // (`traegt`), wer es mit Grund nicht trägt (`ohne`: { id → Grund }), wer es ohne Grund nicht trägt, obwohl es ein Fach der Zeile
    // ist (`fehlt` — die Zeile verlangt Leser oder Grund, `zeileFach`), und wer es frei lässt (`frei`: ein Fach des Werks, kein Fach
    // der Zeile). `fehlt` ist die Zahl, die das Niveau misst: ein Fach, das ein Studio trägt und ein anderes ohne Wort nicht. Eine
    // Welt ohne Erklärung (die fremden Welten hinter dem Sandkasten, begegnung · schwarm: ihr Kanal ist das Protokoll, kein Code der
    // Hülle) steht `aussen` — die Zeile erreicht sie nicht.
    function tafel(lesungen) {
        const T = {};
        for (const f of FAECHER) {
            const z = (T[f.id] = { lab: f.lab, zeile: !!f.buehne, traegt: [], ohne: {}, fehlt: [], frei: [], aussen: [] });
            for (const id in lesungen) {
                const L = lesungen[id];
                const s = L.stand[f.id];
                if (f.id !== "studio" && L.stand.studio !== "huelle") z.aussen.push(id);
                else if (s === "huelle") z.traegt.push(id);
                else if (s === "ohne") z.ohne[id] = L.grund[f.id];
                else if (f.buehne) z.fehlt.push(id);
                else z.frei.push(id);
            }
        }
        // DIE TAFEL ACHSE × STUDIO (huelle12): je Achse wer sie trägt (ein Fach der Hülle), wer einen eigenen Satz hält, wer sie ohne
        // Regler liest; `zwilling` ist eine Achse mit ≥ 2 Lesern und einem eigenen Satz, `fehlt` ein Leser ohne Regler, `undefiniert`
        // eine Achse ohne Leser. Die Zahl des Niveaus: Zwillinge + Fehlende = 0.
        T.achsen = {};
        for (const a of ACHSEN) {
            const z = (T.achsen[a.id] = { lab: a.lab, traegt: [], eigen: [], fehlt: [], kerne: {} });
            for (const id in lesungen) {
                const s = lesungen[id].achsen && lesungen[id].achsen[a.id];
                if (!s) continue;
                (s === "huelle" ? z.traegt : s === "eigen" ? z.eigen : z.fehlt).push(id);
                if (lesungen[id].kern) z.kerne[id] = lesungen[id].kern;
            }
            z.leser = z.traegt.length + z.eigen.length + z.fehlt.length;
            z.zwilling = z.leser >= 2 && z.eigen.length > 0;
            z.undefiniert = z.leser === 0;
        }
        return T;
    }
    // DAS STUDIO TAUSCHT AN SEINEM PLATZ (studio14 7.12., Fund 233b56b7c0): ein heißer Tausch der Seite (worlds/bild/bild.js, `tausch`)
    // ruft `studio(o)` mit der neuen Erklärung derselben Welt — bis hier entstand je Tausch eine Bühne MEHR (Renderer, Leinwand, Wirt,
    // Loop), die alte zeichnete weiter: nach zwei Tauschen drei Leinwände, die neue stand nach 30,4 s statt 0,6 s. Jetzt nimmt die
    // stehende Instanz die neue Erklärung (Werk, Bau, Takt, Sicht), gibt die Werke der alten Seite ab und baut ihr Werk neu — EINE
    // Bühne, EIN Renderer, EIN Licht. Band: Epic 2024, Unreal Live Coding Reinstancing — die alte Instanz wird abgebaut, jeder
    // Verweis zeigt auf die neue, nie daneben.
    const studioJe = new Map(); // Welt → die lebende Instanz (`S.tausch`)
    function studio(o0) {
        let o = o0;
        if (seitenLauf) seitenLauf.erklaert++;
        if (o.buehne) return faecher(o, { buehne: o.buehne, welt: o.welt });
        const da = o.welt != null ? studioJe.get(o.welt) : null;
        if (da) return da.tausch(o);
        const T = wurzel.THREE;
        const frage = new URLSearchParams(wurzel.location.search);
        const szene = new T.Scene();
        const teller = new T.Group();
        szene.add(teller);
        const S = { szene, teller, wurzel: null, ms: null, stand: null, kopf: null };
        // DIE BÜHNE NIMMT DIE WELT (E2): im Tor oder im Reiter der Werkstatt steht das Werk unter dem Himmel, zur Stunde und auf der
        // Saat der Welt (`heimat`); eine neue Saat baut das Werk neu (der Wind des Baums, jedes `_saatJe` des Stoffs liest sie)
        const B = (S.buehne = buehne({
            szene,
            ziel: o.ziel,
            uhr: frage.has("uhr") ? frage.get("uhr") : "frueh",
            grund: o.grund,
            nachVorbau: () => S.wecke(),
            // kommt die Welt nach dem ersten Licht, steht ihre Sonne woanders: der Teller folgt ihr, solange die Hand die Ansicht
            // nicht nahm
            nachHeimat: (n) => (n.laufend || zurSonne(true), n.saat && S.wurzel ? S.bau() : S.wecke()), // der Teller dreht nur beim Betreten zur Sonne, nie mit der laufenden Welt
        }));
        S.heimat = () => heimatStand;
        const R = B.renderer;
        const K = (S.kamera = new T.PerspectiveCamera(o.fov || 35, wurzel.innerWidth / wurzel.innerHeight, 0.05, 600));
        const orbit = (S.kugel = kugel(K, R.domElement));
        const OBEN = new T.Vector3(0, 1, 0);
        orbit.enableDamping = true;
        let [wach, poseAlt, t0, fertig] = [3, "", 0, null];
        S.wecke = B.wecke = () => (wach = 3);
        // DER RAUM EINES WERKS NEBEN DEM OFEN (das Anatomie-Haus des Labors): seine Decken (haus-lokal, fachwerk `deckenZeile`) am
        // Rahmen `obj`, null nimmt es zurück. Es trägt den Raum, solange es gezeigt wird; sonst das Werk des Ofens mit der Hülle
        // seiner Lieferung (`_huelle`, `B.werk`) — gewählt je Bild (`B.raumQuelle`), nie das Haus, das unsichtbar daneben liegt.
        let raumHand = null;
        const gezeigt = (x) => {
            for (let n = x; n; n = n.parent) {
                if (!n.visible) return false;
                if (n === szene) return true;
            }
            return false;
        };
        B.raumQuelle = () => {
            if (raumHand && gezeigt(raumHand.obj)) return raumHand;
            const w = S.wurzel;
            return w && w._huelle && gezeigt(w) ? { decken: w._huelle.decken, obj: w } : null;
        };
        S.raum = (decken, obj) => {
            raumHand = Array.isArray(decken) && decken.length && obj ? { decken, obj } : null;
            S.wecke();
        };
        // DER TELLER ZUR SONNE: die Schauseite des Werks `SCHAU_AUS_SONNE` aus der Sonne der Bühne (nur ohne Uhr in der Adresse);
        // `rahmen` stellt die Kamera neu dazu — nur, bis die Hand die Ansicht nimmt (ein Griff in die Leinwand)
        let hand = false;
        for (const ev of ["pointerdown", "wheel"]) R.domElement.addEventListener(ev, () => (hand = true), { passive: true });
        const zurSonne = (rahmen) => {
            if (frage.has("uhr") || hand || !B.welt || S.weltDreh != null) return;
            const s = B.welt.richtung;
            teller.rotation.y = Math.atan2(s.x, s.z) + SCHAU_AUS_SONNE - (o.schau || 0);
            if (rahmen) S.rahmen();
        };
        if (o.kopf !== false) S.kopf = kopf({ studio: o.welt, buehne: B, beiWechsel: () => S.wecke() });
        wurzel.addEventListener("resize", () => {
            K.aspect = wurzel.innerWidth / wurzel.innerHeight;
            K.updateProjectionMatrix();
            R.setSize(wurzel.innerWidth, wurzel.innerHeight);
            S.wecke();
        });
        // die Kamera an das Werk: 25° neben der Schauseite, leicht von oben; die Hüllkugel füllt die kürzere Bildkante
        S.rahmen = () => {
            if (!S.stand) return;
            const { mitte, rad } = S.stand;
            const [az, neig] = frage.has("uhr") ? [Math.PI / 2 - 0.6, 0.32] : [teller.rotation.y + (o.schau || 0) + KAMERA_ZUR_SCHAU, 0.2];
            const weit = (rad * 1.12) / Math.sin((K.fov * Math.PI) / 360) / Math.min(1, K.aspect);
            K.position.set(Math.sin(az) * Math.cos(neig), Math.sin(neig), Math.cos(az) * Math.cos(neig)).multiplyScalar(weit).add(mitte);
            orbit.target.copy(mitte);
            [orbit.minDistance, orbit.maxDistance] = [rad * 0.3, rad * 14];
            [K.near, K.far] = [Math.max(0.02, rad / 40), 80 * rad + 400];
            K.updateProjectionMatrix();
            orbit.update();
            S.wecke();
        };
        // EIN ÜBERHOLTER BAU REICHT DIE ZUSAGE DES FÜHRENDEN WEITER: hält ein neuerer Griff die Bühne, löst seine Zusage erst, wenn
        // das Bild das Werk des neuesten Baus zeigt (die Kette läuft auf die neueste Nummer) — nie mit dem alten Werk
        let [bauNr, fuehrend] = [0, null];
        // DIE STUFE AM AUGE (E3, Buch EINHEIT): ohne Regler der Seite (`o.lod`) zeigt die Bühne die Stufe, die die Welt an diesem
        // Auge wählt — dasselbe Gesetz (foundry-core `LOD_AUGE`: die Grenzen der Art aus dem Fehler ihrer Vorlage am Schirm, die
        // Wahl mit Hysterese) an der Tafel des Wirts (`LOD_SCHIRM`), am Schirm der Bühne (Zeilen der Leinwand, Sichtfeld der
        // Kamera), im Abstand der Kamera zum Anker des Werks. Bis hier zeigte jedes Studio ohne Regler die L0 in jedem Abstand.
        S.stufe = 0;
        S.stufeAmAuge = () => {
            const KS = wurzel.__terrainCore && wurzel.__terrainCore.LOD_AUGE;
            if (!KS) throw new Error("DIE BÜHNE: die Stufe am Auge fehlt (foundry-core LOD_AUGE)");
            const W = B.wirt && B.wirt.constructor;
            const werk = S.wurzel && S.wurzel.userData.werk;
            const L = W && W._studioRenderConfig && W._studioRenderConfig.lod;
            const st = werk && L && L.kindStages ? L.kindStages[werk.art] : null;
            if (!st) return S.stufe;
            // DERSELBE RUF WIE DIE WELT (`_werkStufenGrenzen`, Gebot 4): der Grundriss des Werks aus DEMSELBEN Leser
            // (`_grundrissVon` am Gesetz seiner Art und seines Samens), die Brennweite am Schirm der Bühne; gemessen wird wie in der
            // Welt waagrecht vom Auge zum Anker (`_bedarfAbstand`). Bis 5.12. rechnete die Bühne ohne Grundriss und im Raum.
            const fp = werk.art === "haus" ? B.wirt._grundrissVon({ seed: werk.seed, scale: 1, studioOv: werk.ov || undefined }, werk.rezept, werk.seed) : null;
            const G = W._werkStufenGrenzen(werk.art, werk.rezept, st, fp, 1, KS.brennweite(W.LOD_SCHIRM, R.domElement.height, K.fov));
            if (!G) return st[0];
            const a = S.wurzel.getWorldPosition(new T.Vector3());
            return KS.stufe(Math.hypot(K.position.x - a.x, K.position.z - a.z), S.stufe, G, 1);
        };
        S.bau = () => {
            const [nr, tBau] = [++bauNr, jetzt()];
            // das Werk fragt die Seite, wenn der Wirt steht (`o.werk(wirt)`): eine Gestalt der Welt (`w.gestalt`, das Körperstudio
            // `leibDerWelt`) entsteht an den Gliedern seines Stamms
            // (`w.welt`: das Werk einer Stelle der Welt, das die Seite aus ihrem `reise()` zeigt — Gestalt, Stufe und Drehung des Eintrags)
            const werk = () => B.engine().then((wirt) => {
                const w = o.werk(wirt);
                return B.werk({ preset: w.preset, seed: w.seed, lod: o.lod ? o.lod() : S.stufe, ov: w.ov, gestalt: w.gestalt, welt: w.welt });
            });
            werkImBau = fuehrend = werk().then(async (g) => {
                if (nr !== bauNr) return B.werkFort(g), fuehrend;
                const alt = S.wurzel;
                if (alt) teller.remove(alt);
                teller.add(g);
                S.wurzel = g;
                if (B.kalt && B.kalt.werk == null) B.kalt.werk = Math.round(jetzt() - B.kalt.ab); // der Nerv: das Werk kam aus dem Faden
                // das Werk der Welt steht in ihren Achsen, so gedreht wie ihr Eintrag (`rotationY`) — der Teller folgt nicht der Sonne
                const ww = g.userData.werk && g.userData.werk.welt;
                S.weltDreh = ww && Number.isFinite(ww.rot) ? ww.rot : null;
                if (S.weltDreh !== null) teller.rotation.y = S.weltDreh;
                // ... und auf dem Grund seiner Stelle (`welt.boden`): der Rückstrahl der Bühne färbt die Schattenwand wie dort
                B.grundSetzen(undefined, null, (ww && ww.boden) || null);
                S.stand = B.stelle(g);
                if (!alt) S.rahmen();
                const tWerk = jetzt();
                if (o.nachBau) o.nachBau(g, S);
                const tNach = jetzt();
                // bis jede Pipeline des neuen Werks steht, hält die Leinwand das letzte Bild (der Vorbau) — dann sein erstes
                await B.werkSteht(K);
                const tSteht = jetzt();
                B.werkFort(alt);
                // DAS NEUE WERK ZEICHNET SEIN ERSTES BILD SELBST (studio15 7.12.; Lehre steht1): durch das EINE Tor der Bühne
                // (`B.bild`: Vorbau, Licht, Leine — false heißt 50 ms später neu), nie erhofft vom Bild-Takt des Reiters. Der verdeckte
                // Reiter der Werkstatt gibt keinen rAF (Studio bild: 1 Bild in 1,4 s): bis hier stand der Bau dort 33–109 s, und die
                // Leinwand zeigte Himmel und Grund ohne Haus. Band: Epic 2024, Unreal Reinstancing — die neue Instanz steht mit ihren
                // Komponenten, bevor das nächste Bild gezeichnet wird.
                S.wecke();
                // … und das erste Bild ist GANZ (`B.bild` oben): bleibt es VORBAU_RATEN_MS halb, bricht der Bau beim Namen des Wartenden
                let versuche = 1;
                for (const tErst = jetzt(); nr === bauNr && !B.bild(K); versuche++) {
                    if (jetzt() - tErst > VORBAU_RATEN_MS)
                        throw new Error(`DIE BÜHNE: das erste Bild des Werks blieb ${VORBAU_RATEN_MS / 1000} s halb — es hält ${B.haelt ? B.haelt : B.luecke && B.luecke.n ? `Bürger warten: ${B.luecke.n}, zuerst ${B.luecke.zeuge && B.luecke.zeuge.programm}` : "kein Tor, und kein Bürger wartet"}`); // prettier-ignore
                    await new Promise((ok) => setTimeout(ok, 50));
                }
                if (nr !== bauNr) return fuehrend;
                S.ms = jetzt() - tBau;
                // der Nerv des Baus (ms): das Werk aus dem Faden · die Neben-Werke der Seite · der Vorbau · das erste Bild, seine Versuche
                S.bauZeit = [tWerk - tBau, tNach - tWerk, tSteht - tNach, jetzt() - tSteht, versuche].map((x) => Math.round(x));
                // das Werk steht: der nächste Takt fragt die Stufe am Auge (die Kamera stand womöglich schon, als es kam)
                [fertig, poseAlt] = [g, ""];
                const zeile = ((B.wirt.constructor._studioRenderConfig.lod.budget || {})[g.userData.werk.art] || {})[g.userData.werk.lod];
                if (S.kopf) S.kopf.zahlen({ tris: g.userData.werk.tris, budget: zeile ? zeile.tris : 0, frei: g.userData.werk.frei, ms: S.ms });
                return g;
            });
            return fuehrend;
        };
        // DER TAKT IST DER LOOP DES RENDERERS (Lehre 17): ein Instrument hält ihn an (`R.setAnimationLoop(null)`, das Labor der
        // Albedo-Tafel) — die Bühne zeichnet dann kein Bild unter dem Licht der Messung
        // DIE BÜCHER DES TAKTS (spur2, `spurFach`): je Bild die ms der Seite, des Lichts und des Bilds — sechs Lesungen der Wanduhr
        const buecher = { [o.welt || "seite"]: 0, "welt-licht": 0, "bild-kosten": 0 };
        const takt = (t) => {
            const dt = Math.max(0, Math.min(0.1, (t - t0) / 1000 || 0)); // ein Schritt von Hand (`S.schritt`) eilte der Uhr voraus: nie zurück
            t0 = t;
            orbit.update();
            // der Drehteller der Ansicht (`ansichtFach`): die Kamera kreist um das Ziel, die Hand nimmt sie jederzeit
            if (S.ansicht && S.ansicht.dreht()) {
                K.position.sub(orbit.target).applyAxisAngle(OBEN, dt * S.ansicht.drehRad).add(orbit.target);
                K.lookAt(orbit.target);
            }
            // der Zeiger der Spur steht zurück (`haelt`): die Seite rechnet kein Bild, die Bühne zeigt den Zeitpunkt unter ihm
            const haelt = !!(S.spur && S.spur.haelt());
            const t1 = jetzt();
            if (!haelt && o.takt && o.takt(dt, S)) wach = Math.max(wach, 1);
            const t2 = jetzt();
            const p = K.matrixWorld.elements;
            const pose = p[12].toFixed(4) + p[13].toFixed(4) + p[14].toFixed(4) + p[0].toFixed(5) + p[5].toFixed(5) + p[10].toFixed(5);
            if (pose !== poseAlt) {
                [poseAlt, wach] = [pose, 3];
                // die Stufe folgt dem Auge: wechselt sie, baut die Bühne das Werk in der neuen Stufe (die alte hält das Bild bis dahin)
                if (!o.lod && S.wurzel && S.wurzel === fertig && !S.wurzel.userData.werk.welt) {
                    const neu = S.stufeAmAuge();
                    if (neu !== S.stufe) {
                        [S.stufe, fertig] = [neu, null];
                        S.bau();
                    }
                }
            }
            // DER TAKT DES LICHTS (studio9, welt-licht `takt`): je Bild EIN Teil der Tafeln, die eine Heimat bestellte — das Bild trägt ihn
            const t3 = jetzt();
            if (B.welt && B.welt.takt && B.welt.takt()) wach = Math.max(wach, 1);
            const t4 = jetzt();
            if (wach > 0 && S.wurzel && B.welt && B.bild(K)) wach--;
            // die Spur schreibt im Takt der Bühne, was das Bild eben rechnete, samt seinen Büchern (`spurFach`: kein zweiter Rechner,
            // kein eigener Takt); gehalten liest sie nur, ob die Seite steht (ihr Nerv)
            if (S.spur) {
                buecher[o.welt || "seite"] = t2 - t1;
                buecher["welt-licht"] = t4 - t3;
                buecher["bild-kosten"] = jetzt() - t4;
                S.spur.schreibe(dt, haelt ? null : buecher);
            }
        };
        // EIN SCHRITT VON HAND (spur2): derselbe Takt mit dt s — ein verdeckter Reiter gibt keinen Bild-Takt (WHATWG: rAF 0 Hz), die
        // Werkbank und die Hand fahren so die Bühne samt Spur, nie einen zweiten Rechner daneben
        S.schritt = (dt = 1 / 60) => takt(t0 + dt * 1000);
        // DER TAUSCH DER ERKLÄRUNG (oben, `studioJe`): was die alte Seite auf den Teller stellte (Leiber, Bündel, Kugeln), geht — ein
        // Werk der Bühne über ihren Abschied (`B.werkFort`: Leib, Bündel, Vormerkungen des Wirts), was die Seite selbst baute, mit
        // Geometrie und Stoff; das Werk der Bühne hält das Bild, bis das neue steht (`S.bau`)
        const abgeben = (x) => {
            if (x.userData && x.userData.werk) return B.werkFort(x);
            if (x.parent) x.parent.remove(x);
            for (const c of x.children.slice()) abgeben(c);
            if (x.isMesh && x.geometry) x.geometry.dispose();
            if (x.isMesh && x.material && x.material.dispose) x.material.dispose();
        };
        // der Bau der neuen Erklärung wartet auf den Faden des Tauschs (`tausch` ruft `S.nachTausch`, nachdem die Bühne ihn nahm)
        let laeuft = false;
        S.nachTausch = null;
        S.tausch = (neu) => {
            o = neu;
            if ((o.fov || 35) !== K.fov) {
                K.fov = o.fov || 35;
                K.updateProjectionMatrix();
            }
            for (const c of teller.children.slice()) if (c !== S.wurzel) abgeben(c);
            S.nachTausch = () => {
                S.nachTausch = null;
                if (laeuft) S.bau();
            };
            S.wecke();
            return faecher(o, S);
        };
        S.steht = B.steht.then(() => {
            B.dicht();
            zurSonne(false);
            R.setAnimationLoop(takt);
            laeuft = true;
            return S.bau();
        });
        if (o.welt != null) studioJe.set(o.welt, S);
        return faecher(o, S);
    }

    // DER ZUSTAND, DER REIST (der heiße Tausch oben): der Reisende der Heimat, der Gang der Griffe, die Zahl der Sitzungen (ihr
    // Schlüssel im Speicher), das Werk und die Wurzel der Bühne, das geladene Profi-Band, die Bühne der Seite. Eine Hülle ohne
    // `tauschZustand` (älter als der Vertrag) reicht, was ihr Gesicht trägt (`gang()`, `reisender()`): Sitzung, Werk und Wurzel der
    // Bühne setzen nur die Studio-Shells (`sitzung`, `bruecke`), und die tauschen nie — der Vertrag gilt nur in der Welt-Seite, deren
    // Stamm die Hülle liest (regler, kosten, panorama; grep stamm/ 5.12.)
    if (ALT) {
        var z =
            typeof ALT.tauschZustand === "function"
                ? ALT.tauschZustand()
                : { reisender: ALT.reisender(), gang: ALT.gang(), sitzungZahl: 0, werkDerBuehne: null, werkWurzel: null, band: null }; // prettier-ignore
        reisender = z.reisender;
        gang = z.gang;
        sitzungZahl = z.sitzungZahl;
        werkDerBuehne = z.werkDerBuehne;
        werkWurzel = z.werkWurzel;
        band = z.band;
        heimatStand = z.heimat || null;
    }
    wurzel.AnazhHuelle = {
        tauschZustand: function () {
            return { reisender: reisender, gang: gang, sitzungZahl: sitzungZahl, werkDerBuehne: werkDerBuehne, werkWurzel: werkWurzel, band: band, heimat: heimatStand }; // prettier-ignore
        },
        buehne: buehne,
        studio: studio,
        FAECHER: FAECHER,
        ACHSEN: ACHSEN,
        erklaerungLesen: erklaerungLesen,
        tafel: tafel,
        heimat: heimat,
        studios: studios,
        kopf: kopf,
        reise: reise,
        reiseFuer: reiseFuer,
        weltThree: weltThree,
        matrix: matrix,
        regler: regler,
        sitzung: sitzung,
        kosten: kosten,
        zaehle: zaehle,
        zeileUrteil: zeileUrteil,
        bankRunde: bankRunde,
        bruecke: bruecke,
        tausch: tausch,
        zugEnde: zugEnde,
        buchNamen: buchNamen,
        seiteLexikalisch: seiteLexikalisch,
        lexikalischGrund: lexikalischGrund,
        klassischPlan: klassischPlan,
        klassischAnnehmen: klassischAnnehmen,
        tauschHeiss: tauschHeiss,
        namensraumVon: namensraumVon,
        gang: function () {
            return gang;
        },
        reisender: function () {
            return reisender;
        },
        werkMass: werkMass,
        werkUrteil: werkUrteil,
        panorama: panorama,
        panoramaBild: panoramaBild,
        abgeben: abgeben,
        vorbauRundenHaelt: vorbauRundenHaelt,
        vorbauRundenSelbsttest: vorbauRundenSelbsttest,
        toast: toast,
        zeiger: zeiger,
        zufall: zufall,
        knopfMitText: knopfMitText,
        kugel: kugel,
    };
    if (ALT && ALT.buehneDerSeite) {
        wurzel.AnazhHuelle.buehneDerSeite = ALT.buehneDerSeite;
        if (typeof ALT.buehneDerSeite.heimat === "function") buehnen.add(ALT.buehneDerSeite);
    }
    if (TAUSCH) TAUSCH.ns = "AnazhHuelle"; // angenommen: die Welt-Seite prüft den Namensraum am neuen Text (`_nsFaehrt`)
})(typeof window !== "undefined" ? window : globalThis);
