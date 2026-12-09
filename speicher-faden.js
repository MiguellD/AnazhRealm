// =============================================================================
// speicher-faden.js — DER SPEICHER-FADEN (Lehre 24: der Haupt-Thread trägt keine Bytes, die Platte gehört in den Worker).
//
// Der Haupt-Faden reicht je Sicherung nur die ÄNDERUNG des Stands (`_standAenderung`): die Teile der Stand-Tafel, deren JSON
// sich änderte, als EINE Zeichenkette (durch "\u0001" getrennt — ein JSON-Text trägt das Steuerzeichen nie roh; ihr Klon ist
// im Sender ein memcpy: postMessage 0,07–0,10 ms gegen 0,19–0,25 ms für Kodieren und Transfer eines Puffers, ABAB 3× headless),
// die Glieder der Listen (Bauten, Baupläne, Wesen) je Seriennummer, ihre Ordnung, wenn sie sich änderte, und die neuen Edits
// als Zahlen per Transfer; zurück kommen Quittungen und das Abbild per Transfer. Der Teil „" der Ordnung ist der Kopf: die
// Felder ohne eigenen Teil als Text ohne Klammern — je Feld ein Teil `KOPF_TEIL` + Name, gesendet nur, wenn sein Stück sich regte;
// ein Objekt-Feld je Glied (`KOPF_TEIL` + Name + `KOPF_TEIL` + Glied, die Reihe seiner Glieder in `kopfGlieder`). Dieser Faden hält je Welt das Modell des Stands, setzt das JSON zusammen (die Bytes, die
// `JSON.stringify` der Tafel ergäbe) und schreibt ATOMAR in IndexedDB („anazhRealm" · „worlds"): EINE Transaktion liest den
// vorigen Stand, legt ihn als `<id>.bak` ab und schreibt den neuen unter `<id>` — tmp + Rename + .bak des save-servers;
// ein Tod mitten darin lässt beide, wie sie waren. Das Format auf der Platte ist das des Lesers (`_idbPreload`): {at, json}.
//
// DIE EDITS (Welt = Seed + Edits + Leben): je Edit x, y, z, r als Float64 (verlustfrei, little-endian) und der Modus als Bit
// (1 = fill; das Ebnen, relief4, trägt ein negatives r), im Stand base64 unter `voxelEdits` {n, xyzr, modus} — 43 Zeichen je
// Edit statt 64 im Objekt-JSON. DIE HERKUNFT reist mit (platz4, FUND 132f6b5557: ein Ereignis der Geschichte überlebt das Laden):
// die Namen der Autoren einmal (`autoren`), je Edit in `her` sein Index als Uint16 (0xFFFF = ohne Herkunft: ein Haupt-Faden, der
// sie nicht sandte) und die Nummer seines Akts als Uint32, little-endian — 8 Zeichen je Edit dazu. Der Leser
// (`_standNormal`) legt sie zurück nach `worldMeta.voxelEdits`.
//
// Ops (in der Reihenfolge der Nachrichten): stand · ablegen · loeschen · abbild · server · still. Eine Nachricht mit Zusage
// bekommt EINE Antwort mit ihrem `n`; eine ohne (`leise`: der Stand, die Ablage, das Löschen) nur den Bruch {ok:false, grund}
// — das Modell der Welt fällt, der Haupt-Faden sendet sie ganz neu — und einmal das Fehlen der Platte.
// =============================================================================
"use strict";

const STORE = "worlds";
const TRENNER = "\u0001";
// der Teil eines Kopf-Felds: dieses Zeichen + sein Name (stamm `AnazhRealm.KOPF_TEIL`) — der Kopf reist je Feld als Delta
const KOPF_TEIL = "\u0002";
const welten = new Map(); // welt → {ordnung, teile: Map, kopf: Map, kopfOrdnung, listen: Map(key → {ordnung, glieder: Map}), edits}
let platteP = null;

// Die EINE Datenbank (dieselbe wie die des Lesers). Ohne IndexedDB (null-origin der inneren Welt) antwortet jede Op mit
// `platte: false` — der Stand lebt dann nur in diesem Faden, die Seite sagt es laut.
function platte() {
    if (platteP) return platteP;
    platteP = new Promise((ok) => {
        const ohne = (grund) => ok({ db: null, grund: String(grund) });
        try {
            const req = indexedDB.open("anazhRealm", 1);
            req.onupgradeneeded = () => {
                if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
            };
            req.onsuccess = () => ok({ db: req.result, grund: null });
            req.onerror = () => ohne((req.error && req.error.message) || "IndexedDB öffnet nicht");
            req.onblocked = () => ohne("IndexedDB blockiert");
        } catch (e) {
            ohne((e && e.message) || e);
        }
    });
    return platteP;
}

// EINE Transaktion: der vorige Stand wird `.bak`, der neue `<id>` — löst erst, wenn sie fest ist.
async function schreibeAtomar(welt, at, json) {
    const P = await platte();
    if (!P.db) return false;
    await new Promise((ok, nein) => {
        const tx = P.db.transaction(STORE, "readwrite");
        const st = tx.objectStore(STORE);
        st.get(welt).onsuccess = (e) => {
            const vor = e.target.result;
            if (vor && typeof vor.json === "string") st.put(vor, welt + ".bak");
            st.put({ at, json }, welt);
        };
        tx.oncomplete = () => ok();
        tx.onerror = () => nein(tx.error || new Error("Transaktion fehlgeschlagen"));
        tx.onabort = () => nein(tx.error || new Error("Transaktion abgebrochen"));
    });
    return true;
}

async function loescheWelt(welt) {
    const P = await platte();
    if (!P.db) return false;
    await new Promise((ok, nein) => {
        const tx = P.db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).delete(welt);
        tx.objectStore(STORE).delete(welt + ".bak");
        tx.oncomplete = () => ok();
        tx.onerror = () => nein(tx.error || new Error("Löschen fehlgeschlagen"));
    });
    return true;
}

// base64 eines Byte-Felds (in Scheiben: String.fromCharCode trägt nicht beliebig viele Argumente)
function b64(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
}

// Die Edits einer Welt: wachsende Puffer (x, y, z, r je Edit, little-endian), die Modus-Bits und die Herkunft (je Edit der Index
// seines Autors in `autoren` und die Nummer seines Akts: 6 Bytes, little-endian).
const OHNE_HERKUNFT = 0xffff;
function editsNeu() {
    const [xyzr, her] = [new DataView(new ArrayBuffer(4096 * 32)), new DataView(new ArrayBuffer(4096 * 6))];
    return { n: 0, xyzr, modus: new Uint8Array(512), her, autoren: [], autorNr: new Map() };
}
// `wer` (der Autor je Edit, "" ohne) und `akt` (seine Akt-Nummer) begleiten den Anhang; ein Haupt-Faden ohne sie (vor der Herkunft)
// hängt Edits ohne Herkunft an — der Leser nennt sie beim Namen (`_weltMetaHeil`)
function editsAnhaengen(E, ab, xyzr, modus, wer, akt) {
    if (ab > E.n) throw new Error(`Edit-Lücke: der Anhang beginnt bei ${ab}, der Faden hält ${E.n}`);
    const n = ab + modus.length;
    if (n * 32 > E.xyzr.byteLength) {
        const neu = new DataView(new ArrayBuffer(Math.max(n * 32, E.xyzr.byteLength * 2)));
        new Uint8Array(neu.buffer).set(new Uint8Array(E.xyzr.buffer, 0, E.n * 32));
        E.xyzr = neu;
    }
    if (n > E.modus.length * 8) {
        const neu = new Uint8Array(Math.max(Math.ceil(n / 8), E.modus.length * 2));
        neu.set(E.modus);
        E.modus = neu;
    }
    if (n * 6 > E.her.byteLength) {
        const neu = new DataView(new ArrayBuffer(Math.max(n * 6, E.her.byteLength * 2)));
        new Uint8Array(neu.buffer).set(new Uint8Array(E.her.buffer, 0, E.n * 6));
        E.her = neu;
    }
    for (let i = 0; i < modus.length; i++) {
        const j = ab + i;
        for (let k = 0; k < 4; k++) E.xyzr.setFloat64(j * 32 + k * 8, xyzr[i * 4 + k], true);
        if (modus[i]) E.modus[j >> 3] |= 1 << (j & 7);
        else E.modus[j >> 3] &= ~(1 << (j & 7));
        const autor = (wer && wer[i]) || "";
        let nr = autor ? E.autorNr.get(autor) : OHNE_HERKUNFT;
        if (nr === undefined) E.autorNr.set(autor, (nr = E.autoren.push(autor) - 1));
        if (autor && nr >= OHNE_HERKUNFT) throw new Error(`${E.autoren.length} Autoren — der Index trägt 65 535`);
        E.her.setUint16(j * 6, nr, true);
        E.her.setUint32(j * 6 + 2, autor && akt ? akt[i] : 0, true);
    }
    E.n = n;
}
function editsJson(E) {
    const xyzr = b64(new Uint8Array(E.xyzr.buffer, 0, E.n * 32));
    const modus = b64(E.modus.subarray(0, Math.ceil(E.n / 8)));
    const her = b64(new Uint8Array(E.her.buffer, 0, E.n * 6));
    return `{"n":${E.n},"xyzr":"${xyzr}","modus":"${modus}","autoren":${JSON.stringify(E.autoren)},"her":"${her}"}`;
}

// DIE EINE KOMPOSITION: die Teile in der Ordnung der Tafel — die Listen als Arrays ihrer Glieder, die Edits kompakt.
function komponiere(W) {
    const out = [];
    for (const k of W.ordnung) {
        // der Kopf: die Felder ohne eigenen Teil in der Reihe der Tafel, als Text ohne Klammern (leer, wenn sie alle
        // undefined sind) — je Feld sein Stück, wie es zuletzt reiste
        if (k === "") {
            const kopf = [];
            for (const f of W.kopfOrdnung) {
                const st = W.kopf.get(f);
                if (st && typeof st === "object")
                    kopf.push(JSON.stringify(f) + ":{" + st.ordnung.map((g) => st.stk.get(g)).join(",") + "}");
                else if (st) kopf.push(st);
            }
            if (kopf.length) out.push(kopf.join(","));
            continue;
        }
        const L = W.listen.get(k);
        const v =
            k === "voxelEdits"
                ? editsJson(W.edits)
                : L
                  ? "[" + L.ordnung.map((s) => L.glieder.get(s)).join(",") + "]"
                  : W.teile.get(k);
        if (v === undefined) throw new Error(`der Teil „${k}" fehlt im Modell`);
        out.push(JSON.stringify(k) + ":" + v);
    }
    return "{" + out.join(",") + "}";
}

const zuBytes = (text) => new TextEncoder().encode(text).buffer;

const OPS = {
    // DIE SICHERUNG: die Änderung auf das Modell, das ganze JSON in EINER Transaktion auf die Platte.
    async stand(m) {
        let W = welten.get(m.welt);
        if (m.voll) {
            W = {
                ordnung: [],
                teile: new Map(),
                kopf: new Map(),
                kopfOrdnung: [],
                listen: new Map(),
                edits: editsNeu(),
            };
            welten.set(m.welt, W);
        } else if (!W) return { ok: false, grund: "kein Modell der Welt im Faden (der Haupt-Faden sendet sie ganz)" };
        try {
            const stuecke = m.daten.split(TRENNER);
            let i = 0;
            if (m.ordnung) W.ordnung = m.ordnung;
            // ein neuer Kopf (die Reihe seiner Felder) trägt jedes seiner Stücke
            if (m.kopfOrdnung) [W.kopf, W.kopfOrdnung] = [new Map(), m.kopfOrdnung];
            // ein Objekt-Feld des Kopfs: die neue Reihe seiner Glieder (ein Glied, das nicht mehr in ihr steht, fällt)
            for (const f in m.kopfGlieder || {}) {
                const alt = W.kopf.get(f);
                const stk = alt && typeof alt === "object" ? alt.stk : new Map();
                const lebt = new Set(m.kopfGlieder[f]);
                for (const g of stk.keys()) if (!lebt.has(g)) stk.delete(g);
                W.kopf.set(f, { ordnung: Array.from(m.kopfGlieder[f]), stk });
            }
            for (const k of m.teile) {
                const st = stuecke[i++];
                if (k[0] !== KOPF_TEIL) W.teile.set(k, st);
                else if (k.indexOf(KOPF_TEIL, 1) < 0) W.kopf.set(k.slice(1), st);
                else {
                    const j = k.indexOf(KOPF_TEIL, 1);
                    const O = W.kopf.get(k.slice(1, j));
                    if (!O || typeof O !== "object")
                        throw new Error(`das Glied „${k.slice(j + 1)}" ohne sein Feld „${k.slice(1, j)}"`);
                    O.stk.set(k.slice(j + 1), st);
                }
            }
            for (const k in m.listen || {}) {
                const l = m.listen[k];
                const L = W.listen.get(k) || { ordnung: [], glieder: new Map() };
                W.listen.set(k, L);
                for (const s of l.teile) L.glieder.set(s, stuecke[i++]);
                if (l.anhang) for (const s of l.anhang) L.ordnung.push(s);
                if (l.ordnung) {
                    L.ordnung = Array.from(l.ordnung);
                    const lebt = new Set(L.ordnung);
                    for (const s of L.glieder.keys()) if (!lebt.has(s)) L.glieder.delete(s);
                }
            }
            if (i !== stuecke.length && !(i === 0 && stuecke.length === 1 && stuecke[0] === ""))
                throw new Error(`${stuecke.length} Stücke, ${i} benannt`);
            if (m.edits) {
                if (m.edits.ab === 0) W.edits = editsNeu();
                editsAnhaengen(W.edits, m.edits.ab, m.edits.xyzr, m.edits.modus, m.edits.wer, m.edits.akt);
            }
            const json = komponiere(W);
            const fest = await schreibeAtomar(m.welt, m.at, json);
            return { ok: true, at: m.at, bytes: json.length, edits: W.edits.n, platte: fest };
        } catch (e) {
            welten.delete(m.welt);
            throw e;
        }
    },
    // DIE ABLAGE einer ganzen Welt (die Tür, die Geburt, die Fusion): die Bytes, wie sie kamen. Ein Modell derselben Welt
    // fällt — der Haupt-Faden sendet sie bei der nächsten Sicherung ganz.
    async ablegen(m) {
        welten.delete(m.welt);
        return { ok: true, at: m.at, bytes: m.json.length, platte: await schreibeAtomar(m.welt, m.at, m.json) };
    },
    async loeschen(m) {
        welten.delete(m.welt);
        return { ok: true, platte: await loescheWelt(m.welt) };
    },
    // DAS ABBILD des Modells (der Welt-Wechsel legt es als Platz ab): die Bytes per Transfer, null ohne Modell.
    async abbild(m) {
        const W = welten.get(m.welt);
        return { ok: true, daten: W ? zuBytes(komponiere(W)) : null };
    },
    // Der save-server (localhost:4312) schreibt den ganzen Stand atomar (tmp + Rename + .bak) — die Bytes komponiert hier.
    async server(m) {
        const W = welten.get(m.welt);
        if (!W) return { ok: false, grund: "kein Modell der Welt im Faden" };
        const res = await fetch(m.url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: '{"fileName":"anazhRealmState.json","state":' + komponiere(W) + "}",
        });
        if (!res.ok) return { ok: false, grund: `HTTP ${res.status}` };
        const r = await res.json();
        return { ok: true, pfad: r.path || null };
    },
    // Die Schranke: antwortet, wenn alles davor fest ist (die Ops laufen in EINER Reihe).
    async still() {
        return { ok: true };
    },
};

let reihe = Promise.resolve();
let ohneGesagt = false;
self.onmessage = (e) => {
    const m = e.data;
    reihe = reihe.then(async () => {
        let antwort;
        try {
            antwort = await OPS[m.op](m);
        } catch (err) {
            antwort = { ok: false, grund: String((err && err.message) || err) };
        }
        const P = await platte();
        antwort.n = m.n;
        antwort.op = m.op;
        if (!P.db) antwort.ohnePlatte = P.grund;
        // die Quittung einer leisen Nachricht trüge nichts, was die Seite liest — sie wäre nur ein Task im Haupt-Faden
        if (m.leise && antwort.ok && (P.db || ohneGesagt)) return;
        if (!P.db) ohneGesagt = true;
        self.postMessage(antwort, antwort.daten ? [antwort.daten] : []);
    });
};
