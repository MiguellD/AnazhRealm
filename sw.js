// sw.js — DER ZWEITE BESUCH IM FLUGMODUS (karte2.same.preis.bytes#4: „Stadt offline nach Erstbesuch, gleiches Bild, zweiter
// Besuch 0 B“). Bis hier stand die Welt offline nie: die Seite selbst (`index.html`) brach mit ERR_INTERNET_DISCONNECTED, 0 von
// 108 Ladungen des Boots kamen an. DER EINE Service Worker des Baums, registriert nach dem Erwachen der Welt
// (stamm/dirigent-ankunft.js `_zweitBesuch`):
//   NETZ ZUERST — jede statische GET-Anfrage des eigenen Ursprungs geht wie bisher an den Server (ETag, 304; online bleibt jeder
//     Code frisch, kein veralteter Stand für Spieler, Linse oder Werkbank) und legt ihre 200-Antwort in den EINEN Speicher. Nur
//     wenn das Netz FEHLT (der Abruf wirft — Flugmodus, Server fort), antwortet der Speicher; eine Antwort des Servers (404, 500)
//     geht immer durch. `api/` fasst er nie an: der Stand der Welt lebt im Browser (localStorage, IndexedDB), ein Server-Weg aus
//     dem Speicher wäre ein stiller alter Stand.
//   DER ERSTBESUCH — die erste Seite lief, ehe er sie hielt: sie nennt ihm nach dem Erwachen jede Adresse, die sie lud
//     (Resource Timing), und er legt sie aus dem HTTP-Cache des Browsers (`only-if-cached`: kein Byte über den Draht). Was dort
//     fehlt, nennt er beim Namen (`ohne`) — die Linse urteilt es (gate:persistence (O)).
//   EINE VERSION JE PFAD — nach dem Erstbesuch fällt jeder Eintrag eines genannten Pfads mit anderer Anfrage (`?v=` der
//     vorigen Version): der Speicher hält, was die Seite zuletzt lief, nie die Summe aller Versionen.
"use strict";
const SPEICHER = "anazh-ankunft";
const API = new URL("api/", self.registration.scope).href;
const eigen = (u) => u.origin === self.location.origin && !u.href.startsWith(API);

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
    const anfrage = e.request;
    if (anfrage.method !== "GET" || anfrage.headers.has("range") || !eigen(new URL(anfrage.url))) return;
    e.respondWith(netzZuerst(anfrage, e));
});

async function netzZuerst(anfrage, e) {
    let antwort;
    try {
        antwort = await fetch(anfrage);
    } catch (ohneNetz) {
        const s = await caches.open(SPEICHER);
        // eine Seite (Navigation) gilt nach ihrem Pfad: der Server liefert jede Datei nach dem Pfad, die Anfrage ist Ort und Zug
        // — außer den Markern der Portal-Welten (`anazh-shim`, `anazh-server`), deren Körper die Anfrage trägt
        const daNachPfad = anfrage.mode === "navigate" && !/[?&]anazh-/.test(anfrage.url);
        const da = (await s.match(anfrage, { ignoreVary: true })) || (daNachPfad ? await s.match(anfrage, { ignoreVary: true, ignoreSearch: true }) : undefined);
        if (da) return da;
        throw ohneNetz;
    }
    if (antwort.status === 200 && antwort.type === "basic") e.waitUntil(caches.open(SPEICHER).then((s) => s.put(anfrage, antwort.clone())));
    return antwort;
}

// DER ERSTBESUCH: `{ art: "erstbesuch", urls, gehalten }` — `gehalten` sagt, ob er die Seite schon hielt (dann trägt der
// Speicher jede ihrer Antworten aus dem Netz, nur fehlende kommen dazu); hielt er sie nicht (erster Besuch, Neuladen am Worker
// vorbei), ersetzt der HTTP-Cache jeden Eintrag: er hält, was die Seite eben lief.
self.addEventListener("message", (e) => {
    const d = e.data;
    if (!d || d.art !== "erstbesuch" || !Array.isArray(d.urls)) return;
    e.waitUntil(erstbesuch(d.urls, !!d.gehalten).then((z) => e.source && e.source.postMessage({ art: "erstbesuch", ...z })));
});

async function erstbesuch(urls, gehalten) {
    const s = await caches.open(SPEICHER);
    const liste = [...new Set(urls)].map((u) => new URL(u, self.location.href)).filter(eigen);
    const ohne = [];
    let gelegt = 0;
    for (const u of liste) {
        u.hash = "";
        if (gehalten && (await s.match(u.href, { ignoreVary: true }))) {
            gelegt++;
            continue;
        }
        try {
            const a = await fetch(new Request(u.href, { cache: "only-if-cached", mode: "same-origin" }));
            if (a.status !== 200) throw new Error("HTTP " + a.status);
            await s.put(u.href, a);
            gelegt++;
        } catch (err) {
            ohne.push(u.pathname + u.search + " (" + ((err && err.message) || err) + ")");
        }
    }
    const [behalte, pfade] = [new Set(liste.map((u) => u.href)), new Set(liste.map((u) => u.pathname))];
    let verworfen = 0;
    for (const k of await s.keys()) {
        const u = new URL(k.url);
        if (pfade.has(u.pathname) && !behalte.has(u.href) && (await s.delete(k))) verworfen++;
    }
    return { soll: liste.length, gelegt, ohne, verworfen };
}
