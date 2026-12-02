// DIE LINSE DER ARTEN AUS DER SAAT (landmarken-9, leben.pflanzen.arten#2) — der EINE Leser für Wand und Station: N Saaten ziehen
// je eine Art aus dem EINEN Merkmalsraum (phyto-core `artAusSaat`), die echte Brücke baut je Art zwei Individuen (die Samen der
// Golden, 7 und 12345) über den EINEN Weg `build-asset` („saat:<n>“, foundry-core `__artVon`), und ihr Umriss wird zur Silhouette im
// Umlauf (`umlauf`: acht waagrechte Ansichten, ohne Größe und ohne Drehung). Gemessen wird:
//   - je Wuchsform, wie viele der N Saaten sie ziehen (Baum · Strauch · Gras · Kletterer · Sukkulente · Farn · Moos);
//   - die SILHOUETTEN-PAARE: ein Paar zweier Arten ist unterscheidbar, wenn es weiter auseinander liegt als die zwei Individuen
//     jeder der beiden Arten untereinander — die Art trennt sich von der Art weiter als das Individuum vom Individuum;
//   - der WUCHSFORM-BLINDTEST der Maschine: je Art das Individuum 7 gegen alle Individuen der übrigen Arten, die Wuchsform des
//     nächsten Nachbarn (die Art selbst fällt aus der Wahl) — der Anteil richtig; er sieht nur Silhouetten, nie das Etikett.
// Leer gebaute Arten (kein Dreieck) und Würfe zählen ROT beim Namen. Die Station (k2-leben, leben.pflanzen.arten S2) liest
// `artenMessen` über `kanalImVm`; die Wand ist gate:asset-contract (A).
"use strict";
const { kanalImVm } = require("./asset-worker-harness.cjs");
const { rasterDreieck } = require("./kronen-linse.cjs");

const FORMEN = Object.freeze(["baum", "strauch", "gras", "kletterer", "sukkulente", "farn", "moos"]);
const SAMEN = Object.freeze([7, 12345]);
// `kostenSaaten`: das Band, über das die Budget-Zeilen der Wuchsformen aus der Saat stehen (foundry-core lod.budget climber ·
// succulent · moss = das Maximum über die Saaten 0..kostenSaaten−1 × SAMEN, ≈ 100 Arten je Form) — gate:asset-contract misst dasselbe Band.
const BAND = Object.freeze({ saaten: 100, kostenSaaten: 400, formen: 7, silhouettenProzent: 95, blindProzent: 90 });

// DIE SILHOUETTE IM UMLAUF: wer eine Pflanze sieht, kennt ihre Drehung nicht — acht waagrechte Ansichten im Kreis (Azimut k·π/8; die
// Gegen-Ansicht ist ihr Spiegel), je Ansicht die Maske des Umrisses im Rahmen der Gestalt (der Fuß unten, die Kante
// s = max(Höhe, Breite im Umlauf): die Form ohne ihre Größe, das Verhältnis von Höhe zu Breite bleibt), auf ein Raster 64 × 64
// gerastert und je Zelle 4 × 4 zur Deckung gefaltet (16 × 16), gemittelt über die Ansichten. Der Wurf-Teil „schatten" zählt nicht.
const RASTER = 64,
    ZELLE = 4,
    AZIMUTE = 8;
function umlauf(meshes) {
    const ms = (meshes || []).filter((m) => m && m.position && m.position.array && m.teil !== "schatten");
    let y0 = Infinity,
        y1 = -Infinity,
        x0 = Infinity,
        x1 = -Infinity,
        z0 = Infinity,
        z1 = -Infinity;
    for (const m of ms) {
        const p = m.position.array;
        for (let i = 0; i < p.length; i += 3) {
            if (p[i] < x0) x0 = p[i];
            if (p[i] > x1) x1 = p[i];
            if (p[i + 1] < y0) y0 = p[i + 1];
            if (p[i + 1] > y1) y1 = p[i + 1];
            if (p[i + 2] < z0) z0 = p[i + 2];
            if (p[i + 2] > z1) z1 = p[i + 2];
        }
    }
    if (!(y1 > y0)) return null;
    const cx = (x0 + x1) / 2,
        cz = (z0 + z1) / 2;
    let r2 = 0;
    for (const m of ms) {
        const p = m.position.array;
        for (let i = 0; i < p.length; i += 3) r2 = Math.max(r2, (p[i] - cx) ** 2 + (p[i + 2] - cz) ** 2);
    }
    const kante = Math.max(y1 - y0, 2 * Math.sqrt(r2)) * 1.0001,
        G = RASTER / ZELLE,
        R = { u0: -kante / 2, v0: y0, r: kante / RASTER, nu: RASTER, nv: RASTER },
        deckung = new Float32Array(G * G),
        bit = new Uint8Array(RASTER * RASTER);
    for (let k = 0; k < AZIMUTE; k++) {
        const th = (k * Math.PI) / AZIMUTE,
            ex = Math.cos(th),
            ez = Math.sin(th);
        bit.fill(0);
        for (const m of ms) {
            const p = m.position.array,
                n = p.length / 3,
                I = m.index || Uint32Array.from({ length: n }, (_, i) => i),
                u = (v) => (p[v * 3] - cx) * ex + (p[v * 3 + 2] - cz) * ez;
            for (let f = 0; f + 2 < I.length; f += 3) {
                const [a, b, c] = [I[f], I[f + 1], I[f + 2]];
                rasterDreieck(u(a), p[a * 3 + 1], u(b), p[b * 3 + 1], u(c), p[c * 3 + 1], R, (o) => (bit[o] = 1));
            }
        }
        for (let o = 0; o < bit.length; o++)
            if (bit[o]) deckung[Math.floor(Math.floor(o / RASTER) / ZELLE) * G + Math.floor((o % RASTER) / ZELLE)] += 1 / (ZELLE * ZELLE * AZIMUTE);
    }
    return deckung;
}
// der Abstand zweier Silhouetten: 1 − Σ min / Σ max der Deckung je Zelle (Ruzicka; zwei gleiche 0, zwei fremde 1)
function abstand(a, b) {
    let mn = 0,
        mx = 0;
    for (let i = 0; i < a.length; i++) {
        mn += Math.min(a[i], b[i]);
        mx += Math.max(a[i], b[i]);
    }
    return mx ? 1 - mn / mx : 0;
}
function quantil(xs, q) {
    const v = xs.slice().sort((x, y) => x - y);
    if (!v.length) return NaN;
    const p = (v.length - 1) * q,
        lo = Math.floor(p),
        hi = Math.ceil(p);
    return v[lo] + (v[hi] - v[lo]) * (p - lo);
}

// DIE AUSWERTUNG — rein (der Selbsttest füttert sie): `arten` = [{ saat, form, silhouetten: [Silhouette je Same] }]. Ein Paar zweier
// Arten ist unterscheidbar, wenn sein Abstand (das Mittel über die vier Paare ihrer Individuen) größer ist als der Abstand der
// Individuen JEDER der beiden Arten untereinander: die Art trennt sich von der Art weiter als das Individuum vom Individuum.
function artenAuswerten(arten) {
    const jeForm = Object.fromEntries(FORMEN.map((f) => [f, 0]));
    for (const a of arten) jeForm[a.form] = (jeForm[a.form] || 0) + 1;
    const voll = arten.filter((a) => a.silhouetten.every(Boolean));
    const innen = voll.map((a) => abstand(a.silhouetten[0], a.silhouetten[1]));
    let paare = 0,
        unterscheidbar = 0;
    const nah = {};
    for (let i = 0; i < voll.length; i++)
        for (let j = i + 1; j < voll.length; j++) {
            let z = 0;
            for (const a of voll[i].silhouetten) for (const b of voll[j].silhouetten) z += abstand(a, b);
            z /= voll[i].silhouetten.length * voll[j].silhouetten.length;
            paare++;
            if (z > Math.max(innen[i], innen[j])) unterscheidbar++;
            else {
                const k = [voll[i].form, voll[j].form].sort().join("/");
                nah[k] = (nah[k] || 0) + 1;
            }
        }
    // der Blindtest: das Individuum 7 jeder Art gegen alle Individuen der übrigen Arten, die Wuchsform des nächsten
    let richtig = 0;
    const verwechselt = {};
    for (let i = 0; i < voll.length; i++) {
        let best = Infinity,
            form = null;
        for (let j = 0; j < voll.length; j++)
            if (j !== i)
                for (const m of voll[j].silhouetten) {
                    const d = abstand(voll[i].silhouetten[0], m);
                    if (d < best) [best, form] = [d, voll[j].form];
                }
        if (form === voll[i].form) richtig++;
        else verwechselt[voll[i].form + "→" + form] = (verwechselt[voll[i].form + "→" + form] || 0) + 1;
    }
    const innenJeForm = {};
    voll.forEach((a, i) => (innenJeForm[a.form] = Math.max(innenJeForm[a.form] || 0, innen[i])));
    return {
        saaten: arten.length,
        gebaut: voll.length,
        leer: arten.filter((a) => !a.silhouetten.every(Boolean)).map((a) => a.saat),
        jeForm,
        formen: FORMEN.filter((f) => jeForm[f] > 0).length,
        innenMedian: quantil(innen, 0.5),
        innenJeForm,
        paare,
        unterscheidbar,
        nah,
        silhouettenProzent: paare ? (100 * unterscheidbar) / paare : 0,
        blindProzent: voll.length ? (100 * richtig) / voll.length : 0,
        verwechselt,
    };
}

// DAS URTEIL — rein: ROT beim Namen je verfehltem Maß
function artenUrteil(m, band = BAND) {
    const e = [];
    const f2 = (x) => x.toFixed(1);
    if (m.leer.length) e.push(`Arten aus der Saat: ${m.leer.length} von ${m.saaten} Saaten bauen leer (${m.leer.slice(0, 8).join(", ")}) — foundry-core __artVon / die Wuchsform`);
    if (m.saaten < band.saaten) e.push(`Arten aus der Saat: ${m.saaten} Saaten gezogen (Band ≥ ${band.saaten})`);
    if (m.formen < band.formen)
        e.push(`Arten aus der Saat: ${m.formen} von ${band.formen} Wuchsformen gezogen (${JSON.stringify(m.jeForm)}) — phyto-core artAusSaat`);
    if (!(m.silhouettenProzent >= band.silhouettenProzent))
        e.push(`Arten aus der Saat: ${m.unterscheidbar} von ${m.paare} Silhouetten-Paaren unterscheidbar = ${f2(m.silhouettenProzent)} % (Band ≥ ${band.silhouettenProzent} %; nah je Wuchsform-Paar ${JSON.stringify(m.nah)})`); // prettier-ignore
    if (!(m.blindProzent >= band.blindProzent))
        e.push(`Arten aus der Saat: Wuchsform-Blindtest ${f2(m.blindProzent)} % richtig (Band ≥ ${band.blindProzent} %; verwechselt ${JSON.stringify(m.verwechselt)})`);
    return e;
}

// DIE ROHEN ARTEN über die echte Brücke: `kanal` (kanalImVm, sonst ein neuer), N Saaten ab `von`, die Stufe `lod` (0: das Nahbild) —
// je Saat ihre Wuchsform und die Silhouetten beider SAMEN. Ein Leser, der das Band in Teilen baut (die Station k2-leben arten#2 in
// Fäden), legt die Teile aneinander und wertet sie mit `artenAuswerten` — dieselbe Schleife, kein zweiter Bau.
function artenRoh({ kanal = null, saaten = BAND.saaten, von = 0, lod = 0 } = {}) {
    const k = kanal || kanalImVm();
    const PC = k.kern("__phytoCore");
    if (!PC || typeof PC.artAusSaat !== "function") throw new Error("arten-linse: phyto-core artAusSaat fehlt im Faden");
    const arten = [];
    for (let n = von; n < von + saaten; n++) {
        const a = PC.artAusSaat(n);
        const silhouetten = SAMEN.map((seed) => {
            const r = k({ type: "build-asset", presetId: "saat:" + n, seed, lod });
            if (r && r.bruch) throw new Error("arten-linse: saat:" + n + " L" + lod + " bricht — " + r.bruch);
            return umlauf(r && r.meshes);
        });
        arten.push({ saat: n, form: a.form, silhouetten });
    }
    return arten;
}

// DIE MESSUNG: das Band roh gebaut und ausgewertet
function artenMessen(o = {}) {
    return artenAuswerten(artenRoh(o));
}

// DAS MASS JEDER GEWACHSENEN ART IM WIRT (landmarken-9 15, die Klasse von heil-18: „KERN-PFLICHT verletzt: phyto:__mass (zypresse)“ —
// 995 Fehler der Welt, die Streu-Regionen offen): JEDE Art des Buchs und JEDE Art, die `artAusSaat` im Band wachsen lässt, mit
// `kind` tree|shrub baut über die echte Brücke an JEDER Stufe ihrer Art (`lod.kindStages` des Buchs), und ihre Lieferung tritt
// über die Faden-Grenze (`ueberDieGrenze`: der Transfer des Fadens, Typed Arrays im Reich des Empfängers) in den ECHTEN Leser des
// Wirts: `_foundryGruppenHoehe` der geladenen Klasse (stamm/studio-gestalt.js) liest den Beipack `__mass` (K20, der Hub des Schafts)
// und `__krone` (D10) und wirft an seiner Wand `_kernPflichtBruch` — die Linse zählt jeden Wurf beim Namen und jede Höhe, die
// nicht endlich über 0,1 m steht. `kanal` und die Klasse (`klasse`) reicht der Aufrufer (der Selbsttest: ein Kanal mit der Mutante).
const GEWACHSEN = /^(tree|shrub)$/;
function ueberDieGrenze(v, reich) {
    if (ArrayBuffer.isView(v)) return new (reich(v.constructor.name))(v);
    if (Array.isArray(v)) return v.map((x) => ueberDieGrenze(x, reich));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ueberDieGrenze(x, reich)]));
    return v;
}
function artenMass({ kanal = null, klasse = null, saaten = BAND.saaten, nurIds = null } = {}) {
    const k = kanal || kanalImVm();
    const { AnazhRealm: A, ctx } = klasse || require("./asset-worker-harness.cjs").KLASSE;
    const vm = require("vm"),
        reich = (name) => vm.runInContext(name, ctx);
    const umschlag = k({ type: "get-book" }),
        stufen = (umschlag.renderConfig && umschlag.renderConfig.lod && umschlag.renderConfig.lod.kindStages) || {};
    // die Rezepte des Wirts (`_foundryIngestRecipes`: das Buch) und die Arten der Saat über den EINEN Leser jeder Id (`__artVon`)
    const artVon = k.kern("__artVon");
    if (typeof artVon !== "function") throw new Error("arten-linse: foundry-core __artVon fehlt im Faden");
    const rezepte = Object.assign({}, umschlag.book);
    for (let n = 0; n < saaten; n++) rezepte["saat:" + n] = artVon("saat:" + n);
    const ids = (nurIds || Object.keys(rezepte)).filter((id) => rezepte[id] && GEWACHSEN.test(rezepte[id].kind));
    const wirt = { _foundry: { recipes: ueberDieGrenze(rezepte, reich) }, _foundryWorldScaleMatrix: () => null };
    const brueche = [],
        jeArt = {};
    let bauten = 0;
    for (const id of ids) {
        const kind = rezepte[id].kind;
        if (!Array.isArray(stufen[kind]) || !stufen[kind].length) {
            brueche.push(`${id}: keine Stufe der Art ${kind} im Buch (lod.kindStages)`);
            continue;
        }
        for (const lod of stufen[kind]) {
            const r = k({ type: "build-asset", presetId: id, seed: SAMEN[0], lod });
            bauten++;
            if (!r || r.bruch) {
                brueche.push(`${id} L${lod}: der Bau bricht — ${(r && r.bruch) || "keine Antwort"}`);
                continue;
            }
            const gruppe = { children: [] };
            for (const m of r.meshes || []) {
                if (m && typeof m.kind === "string" && m.kind.startsWith("__")) {
                    const feld = A.FOUNDRY_BEIPACK[m.kind];
                    if (feld && m.huelle && typeof m.huelle === "object") gruppe[feld] = ueberDieGrenze(m.huelle, reich);
                } else if (m && m.position && m.position.array)
                    gruppe.children.push({ geometry: { attributes: { position: { array: ueberDieGrenze(m.position.array, reich) } } } });
            }
            try {
                const h = A.prototype._foundryGruppenHoehe.call(wirt, gruppe, id);
                if (!(Number.isFinite(h) && h >= 0.1)) brueche.push(`${id} L${lod}: Sichthöhe ${h} (der Wirt liest keine endliche Höhe ≥ 0,1)`);
                else jeArt[id] = Math.max(jeArt[id] || 0, gruppe._mass.schaftHub);
            } catch (e) {
                brueche.push(`${id} L${lod}: ${String((e && e.message) || e).split(" ist unlesbar")[0]}`);
            }
        }
    }
    return { arten: ids.length, ausSaat: ids.filter((id) => id.startsWith("saat:")).length, bauten, brueche, jeArt };
}
function massUrteil(m) {
    const e = [];
    if (!m.arten) e.push("Mass der Arten: keine Art tree|shrub gemessen (Umfang leer)");
    if (m.brueche.length)
        e.push(`Mass der Arten: ${m.brueche.length} von ${m.bauten} Bauten bricht der Wirt (_foundryGruppenHoehe): ${m.brueche.slice(0, 6).join(" · ")}`);
    return e;
}

module.exports = { FORMEN, SAMEN, BAND, umlauf, abstand, quantil, artenAuswerten, artenUrteil, artenRoh, artenMessen, ueberDieGrenze, artenMass, massUrteil };
