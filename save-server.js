const http = require("http");
const https = require("https");
const { URL } = require("url");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const zlib = require("zlib");

const HOST = "127.0.0.1";
// V18.174 (Diag-Härtung) — der Port ist per Env übersteuerbar, damit Diags
// und Playtest nicht hart auf 4312 serialisieren (ein vergessener Lauf
// blockiert sonst den nächsten). Client-seitig ist das graceful: die
// absoluten localhost:4312-Fetches (Save-POST/LLM-Proxy) prüfen den href
// (`_isLocalhostSaveServer`) und fallen auf localStorage-only zurück —
// genau der Modus, den Diags wollen. Default bleibt 4312 (Playtest/Start).
const PORT = Number(process.env.PORT) || 4312;
const PROJECT_ROOT = __dirname;
// Ring 8 (Multi-Welt): localStorage hält pro Welt einen eigenen Key, der
// kanonische Multi-Welt-Speicher liegt also im Browser. Der save-server
// schreibt weiterhin EINE Datei `anazhRealmState.json` als Backup der
// AKTUELL AKTIVEN Welt — die Datei ist Komfort, nicht Single-Source. Welt-
// Wechsel überschreibt sie mit dem neuen aktiven Snapshot.
const ALLOWED_STATE_FILES = new Set(["anazhRealmState.json"]);

// DIE EINE TYPEN-TAFEL (bytes#3): der Mess-Server der Linsen (welt-boot `statikServer`) liest DIESE Tafel — bis hier trug er eine
// eigene (font/woff2, image/svg+xml, .mjs), der echte Server lieferte die Schriften des Boots als application/octet-stream.
const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".gif": "image/gif",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".wasm": "application/wasm",
    ".woff2": "font/woff2",
    ".md": "text/markdown; charset=utf-8",
};

function sendJson(res, statusCode, data) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
    });
    res.end(JSON.stringify(data));
}

// V7.96 — LLM-Proxy für Cloud-Provider die KEINE CORS-Header senden
// (z.B. ollama.com Cloud). Browser-Direct-Calls werden vom Browser
// geblockt — der save-server steht als loyaler Vermittler dazwischen.
//
// Sicherheits-Disziplin:
//   - Server bindet bereits auf 127.0.0.1 → kein LAN-Zugriff
//   - URL muss https:-Schema haben (kein arbitrary HTTP-Forward)
//   - Max URL-Länge 500 Zeichen
//   - Body-Cap 1 MB (request + response)
//   - Timeout 60 Sekunden
//   - Allowed methods: nur POST (LLMs sind POST)
//   - Forwarded headers gefiltert: nur application-content + authorization
//
// Wer den Proxy für andere Use-Cases nutzen will (z.B. Image-API): neue
// Route hinzufügen statt /proxy/llm zu generalisieren. Spezifische Routes
// bewahren die Sicherheits-Disziplin.
const PROXY_MAX_URL_LENGTH = 500;
const PROXY_MAX_BODY_BYTES = 1024 * 1024; // 1 MB
const PROXY_TIMEOUT_MS = 60_000;
const PROXY_ALLOWED_HEADER_PREFIXES = [
    "content-type",
    "authorization",
    "x-api-key",
    "anthropic-version",
    "anthropic-dangerous-direct-browser-access",
];

// V8.71 — W15 Phase 1: der Auto-Vendor-Pfad. Der save-server schreibt ein
// fremdes Welt-Bündel nach worlds/<id>/, damit eine neue Welt ohne
// Handarbeit andockt. Wie der LLM-Proxy: der save-server läuft lokal auf
// 127.0.0.1, die Vendor-Geste ist ein Dev-Werkzeug; ein Mensch reviewt +
// committet das worlds/<id>/-Verzeichnis, danach hat es jeder (git ist die
// unzerstörbare Bibliothek).
//
// Sicherheits-Disziplin (der save-server schreibt sonst NUR die eine
// allowlistete anazhRealmState.json — dieser Endpunkt erweitert das auf
// worlds/<id>/, also ist die Wand streng):
//   - worldId: /^[a-z0-9_-]{1,40}$/, NICHT eine Built-in-Welt
//   - jeder Datei-Pfad relativ: kein "..", kein führender Slash, kein
//     Backslash, kein Doppelpunkt, kein Null-Byte; das Ziel MUSS in
//     worlds/<id>/ bleiben (path.join + startsWith-Prüfung)
//   - Endung-Whitelist (nur Text — html/js/css/json/...); kein .sh/.exe
//   - Deckel: Datei-Anzahl, je-Datei-Bytes, Gesamt-Bytes, roher Request
//   - NIE wird etwas ausgeführt — nur `schreibeGanzSync` (reines Schreiben, je Datei tmp + rename)
// Die Limits müssen mit dem Stamm (AnazhRealm.VENDOR_LIMITS) übereinstimmen.
const VENDOR_MAX_FILES = 64;
const VENDOR_MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MiB je Datei
const VENDOR_MAX_TOTAL_BYTES = 12 * 1024 * 1024; // 12 MiB gesamt
const VENDOR_MAX_BODY_BYTES = 20 * 1024 * 1024; // 20 MiB roher Request (JSON-Overhead)
// Built-in-Welt-Verzeichnisse — ein Vendor darf sie NICHT überschreiben.
const VENDOR_RESERVED_IDS = new Set(["skeleton", "fluid", "terrain", "schwarm", "translated"]);
// F1 (gigant-plan §5 — G2 REKURSION, Schnitt 1): .wasm + .woff2 passieren das
// Vendor-Tor — Ammo (1.2 MiB < 4-MiB-Datei-Limit) + Fonts gehören zum Selbst-
// Bündel „AnazhRealm in AnazhRealm". Binärformate sind durch die bestehenden
// Größen-/Anzahl-Limits + die Pfad-Normalisierung gedeckt; sie sind DATEN
// (kein Server-Code-Pfad führt sie aus).
const VENDOR_ALLOWED_EXT = new Set([
    ".html",
    ".htm",
    ".js",
    ".mjs",
    ".css",
    ".json",
    ".txt",
    ".md",
    ".glsl",
    ".wasm",
    ".woff2",
]);

// W17 Phase A — der Transport-Shim. Eine fremde Multiplayer-Welt kann nur
// über `WebSocket` netzwerken; das ist ein globales Objekt. Dieser Shim
// ersetzt `window.WebSocket` durch eine Klasse, die KEINEN echten Socket
// öffnet — sie `postMessage`t an AnazhRealm (`__anazhNet`-Envelope). Die
// fremde Welt glaubt, sie habe einen Server; in Wahrheit fliesst ihr Verkehr
// durch AnazhRealm. Der save-server injiziert ihn als ERSTES `<script>` in
// `<head>` (vor jeder Welt-CSP — ein Inline-Script vor einem meta-CSP läuft
// unrestricted). Er läuft im null-origin-iframe der Welt: er kann nur DATEN
// an `parent` posten, AnazhRealms State NICHT berühren — die V8.70-Sandbox
// ist die Wand. Phase A shimt NUR `WebSocket` (fetch/XHR/RTC sind spätere
// Schichten). AnazhRealm-geschriebener, vertrauenswürdiger Code.
const PORTAL_TRANSPORT_SHIM = `(function(){
  if(window.__anazhShim)return;window.__anazhShim=true;
  var seq=0,live={};
  window.addEventListener("message",function(ev){
    var m=ev.data;if(!m||m.__anazhNet!==true)return;
    var s=live[m.channel];if(!s)return;
    if(m.kind==="ws-recv")s.__emit("message",{data:m.data});
    else if(m.kind==="ws-close"){s.readyState=3;delete live[m.channel];s.__emit("close",{code:1000});}
  });
  function Shim(url){
    this.url=String(url||"");this.readyState=0;this._ch=++seq;this._lis={};
    this.onopen=this.onmessage=this.onclose=this.onerror=null;
    live[this._ch]=this;var self=this;
    Promise.resolve().then(function(){
      if(self.readyState!==0)return;self.readyState=1;
      parent.postMessage({__anazhNet:true,kind:"ws-open",channel:self._ch,url:self.url},"*");
      self.__emit("open",{});
    });
  }
  Shim.prototype.__emit=function(type,ev){
    ev=ev||{};ev.type=type;var h=this["on"+type];
    if(typeof h==="function"){try{h.call(this,ev);}catch(e){}}
    var ls=this._lis[type];if(ls)for(var i=0;i<ls.length;i++){try{ls[i].call(this,ev);}catch(e){}}
  };
  Shim.prototype.send=function(data){
    if(this.readyState!==1)return;
    parent.postMessage({__anazhNet:true,kind:"ws-send",channel:this._ch,data:data},"*");
  };
  Shim.prototype.close=function(){
    if(this.readyState===3)return;this.readyState=3;delete live[this._ch];
    parent.postMessage({__anazhNet:true,kind:"ws-close",channel:this._ch},"*");
    this.__emit("close",{code:1000});
  };
  Shim.prototype.addEventListener=function(t,fn){(this._lis[t]=this._lis[t]||[]).push(fn);};
  Shim.prototype.removeEventListener=function(t,fn){
    var ls=this._lis[t];if(ls)this._lis[t]=ls.filter(function(f){return f!==fn;});
  };
  Shim.CONNECTING=0;Shim.OPEN=1;Shim.CLOSING=2;Shim.CLOSED=3;
  Shim.prototype.CONNECTING=0;Shim.prototype.OPEN=1;Shim.prototype.CLOSING=2;Shim.prototype.CLOSED=3;
  window.WebSocket=Shim;
})();`;

// W17 Phase B-JS-Compute — der Server-Shim. Eine JS-Compute-Welt hat eine
// echte autoritative Server-JS-Logik (kein blosser Relay). Beim Compute-Host
// läuft sie in einem zweiten, verborgenen null-origin-iframe (`?anazh-server=1`);
// dieser Shim stellt der Server-JS ein `WebSocketServer`-Global bereit (der
// `ws`-Bibliothek nachempfunden): `new WebSocketServer()`, `.on("connection",
// sock => …)`, je Verbindung `sock.on("message")`/`sock.send()`. Statt echter
// Sockets `postMessage`t er `srv-*`-Envelopes an AnazhRealm (den Host), das
// den Verkehr übers W7-Mesh routet. Der Server-Code läuft null-origin
// sandgesichert — er kann AnazhRealms State NICHT berühren (die V8.70-Sandbox
// ist die Wand). Envelopes, die vor `new WebSocketServer()` ankommen, werden
// gepuffert + nachgereicht. AnazhRealm-geschriebener, vertrauenswürdiger Code.
const PORTAL_SERVER_SHIM = `(function(){
  if(window.__anazhServerShim)return;window.__anazhServerShim=true;
  window.__anazhRole="server";
  var servers=[],conns={},buffer=[];
  function Sock(id){this.id=id;this.readyState=1;this._lis={};this.onmessage=this.onclose=null;}
  Sock.prototype.__emit=function(t,d){
    var h=this["on"+t];if(typeof h==="function"){try{h.call(this,d);}catch(e){}}
    var ls=this._lis[t];if(ls)for(var i=0;i<ls.length;i++){try{ls[i].call(this,d);}catch(e){}}
  };
  Sock.prototype.on=function(t,fn){(this._lis[t]=this._lis[t]||[]).push(fn);return this;};
  Sock.prototype.send=function(data){
    if(this.readyState!==1)return;
    parent.postMessage({__anazhNet:true,kind:"srv-send",conn:this.id,data:data},"*");
  };
  Sock.prototype.close=function(){
    if(this.readyState===3)return;this.readyState=3;
    parent.postMessage({__anazhNet:true,kind:"srv-close-req",conn:this.id},"*");
  };
  function deliver(m){
    var s=conns[m.conn];
    if(m.kind==="srv-open"){
      if(s)return;s=new Sock(m.conn);conns[m.conn]=s;
      for(var i=0;i<servers.length;i++){servers[i].clients.add(s);servers[i].__emit("connection",s);}
    }else if(m.kind==="srv-recv"){
      if(s)s.__emit("message",m.data);
    }else if(m.kind==="srv-close"){
      if(s){delete conns[m.conn];s.readyState=3;
        for(var j=0;j<servers.length;j++)servers[j].clients.delete(s);
        s.__emit("close");}
    }else if(m.kind==="srv-state-req"){
      // F2 (G3) — der kooperative Zustands-Snapshot: die Welt setzt
      // server.snapshot = function(){ return daten; } (opt-in). Der erste
      // Server mit Handler antwortet; ohne Handler bleibt der Poll stumm.
      for(var k2=0;k2<servers.length;k2++){var sv=servers[k2];
        if(typeof sv.snapshot==="function"){var d;try{d=sv.snapshot();}catch(e){d=undefined;}
          if(d!==undefined){parent.postMessage({__anazhNet:true,kind:"srv-state",data:d},"*");break;}}}
    }else if(m.kind==="srv-state-restore"){
      // F2 (G3) — die Migrations-Mitgift: die Welt setzt
      // server.restore = function(daten){...} (opt-in). Gepuffert wie
      // srv-open, läuft also VOR den Verbindungs-Replays des neuen Hosts.
      for(var k3=0;k3<servers.length;k3++){var sv2=servers[k3];
        if(typeof sv2.restore==="function"){try{sv2.restore(m.data);}catch(e){}}}
    }
  }
  window.addEventListener("message",function(ev){
    var m=ev.data;if(!m||m.__anazhNet!==true)return;
    if(m.kind!=="srv-open"&&m.kind!=="srv-recv"&&m.kind!=="srv-close"&&m.kind!=="srv-state-req"&&m.kind!=="srv-state-restore")return;
    if(servers.length===0){buffer.push(m);return;}
    deliver(m);
  });
  function WSS(){
    this._lis={};this.clients=new Set();servers.push(this);
    var b=buffer;buffer=[];for(var i=0;i<b.length;i++)deliver(b[i]);
  }
  WSS.prototype.on=function(t,fn){(this._lis[t]=this._lis[t]||[]).push(fn);return this;};
  WSS.prototype.__emit=function(t,a){
    var h=this["on"+t];if(typeof h==="function"){try{h.call(this,a);}catch(e){}}
    var ls=this._lis[t];if(ls)for(var i=0;i<ls.length;i++){try{ls[i].call(this,a);}catch(e){}}
  };
  window.WebSocketServer=WSS;
})();`;

// W17 — einen Shim als erstes `<script>` in `<head>` einsetzen (vor einer
// etwaigen Welt-CSP). Fehlt `<head>`, dann nach `<html>`; fehlt das auch,
// vorangestellt. Die Welt-Dateien auf der Platte bleiben unberührt — der
// Shim lebt nur in der ausgelieferten Antwort. Trägt den Transport-Shim
// (Phase A — `?anazh-shim=1`) ODER den Server-Shim (Phase B-JS-Compute —
// `?anazh-server=1`); EINE Injektions-Naht für beide.
function injectShimScript(html, shimCode) {
    const tag = "<script>" + shimCode + "</" + "script>";
    let m = html.match(/<head[^>]*>/i);
    if (!m) m = html.match(/<html[^>]*>/i);
    if (!m) return tag + html;
    const at = m.index + m[0].length;
    return html.slice(0, at) + tag + html.slice(at);
}

// V8.72 — W15 Phase 2: der GitHub-Fetch. Der `/api/vendor-world`-Endpunkt
// bekommt einen zweiten Eingang — statt eines hochgeladenen Bündels eine
// Repo-URL; der save-server holt die Dateien selbst (GitHub-Trees-API +
// Raw-Fetch, zero-dep über das https-Modul). Die Bases sind operator-
// konfigurierbar (GitHub Enterprise; der Offline-Smoke-Test zeigt sie auf
// ein lokales Fake-GitHub) — NICHT request-gesteuert: eine Browser-Seite
// kann nicht ändern, WOHIN der Server greift, nur welchen owner/repo. Die
// Sicherheit: die Repo-URL wird zu owner/repo/branch geparst (Regex-streng),
// die fertigen API-/Raw-URLs baut der Server selbst — kein SSRF, kein
// beliebiger Host. Datei-Pfade laufen durch dieselbe Phase-1-Wand.
const VENDOR_GH_API_BASE = (process.env.VENDOR_GH_API_BASE || "https://api.github.com").replace(/\/+$/, "");
const VENDOR_GH_RAW_BASE = (process.env.VENDOR_GH_RAW_BASE || "https://raw.githubusercontent.com").replace(/\/+$/, "");
const VENDOR_FETCH_TIMEOUT_MS = 30_000;

function handleLlmProxy(req, res) {
    let rawBody = "";
    let aborted = false;
    req.on("data", (chunk) => {
        if (aborted) return;
        rawBody += chunk;
        if (rawBody.length > PROXY_MAX_BODY_BYTES) {
            aborted = true;
            sendJson(res, 413, { error: "Request body too large" });
            req.destroy();
        }
    });
    req.on("end", () => {
        if (aborted) return;
        let parsed;
        try {
            parsed = JSON.parse(rawBody || "{}");
        } catch (e) {
            sendJson(res, 400, { error: "Invalid JSON envelope", details: e.message });
            return;
        }
        const targetUrl = parsed.url;
        const headersIn = parsed.headers || {};
        const bodyIn = parsed.body;
        if (typeof targetUrl !== "string" || targetUrl.length === 0) {
            sendJson(res, 400, { error: "Missing 'url' in proxy envelope" });
            return;
        }
        if (targetUrl.length > PROXY_MAX_URL_LENGTH) {
            sendJson(res, 400, { error: "URL too long" });
            return;
        }
        let parsedUrl;
        try {
            parsedUrl = new URL(targetUrl);
        } catch {
            sendJson(res, 400, { error: "Invalid URL" });
            return;
        }
        if (parsedUrl.protocol !== "https:") {
            sendJson(res, 400, {
                error: "Only https: URLs allowed (HTTP-Forward blockt aus Sicherheit)",
            });
            return;
        }
        const safeHeaders = { "content-type": "application/json" };
        for (const key of Object.keys(headersIn)) {
            const lc = key.toLowerCase();
            if (PROXY_ALLOWED_HEADER_PREFIXES.some((allowed) => lc === allowed || lc.startsWith(allowed))) {
                safeHeaders[lc] = String(headersIn[key]);
            }
        }
        const bodyStr = typeof bodyIn === "string" ? bodyIn : JSON.stringify(bodyIn || {});
        if (bodyStr.length > PROXY_MAX_BODY_BYTES) {
            sendJson(res, 413, { error: "Forwarded body too large" });
            return;
        }
        const requestOptions = {
            method: "POST",
            hostname: parsedUrl.hostname,
            port: parsedUrl.port || 443,
            path: parsedUrl.pathname + parsedUrl.search,
            headers: {
                ...safeHeaders,
                "content-length": Buffer.byteLength(bodyStr),
            },
        };
        // DER STROM GEHT DURCH (ki.K5): Status + CORS-Kopf sofort, jedes Stück der Antwort, sobald es kommt — der Browser liest
        // die Antwort des Modells als Strom (`_llmStrom`); bis ki.K5 puffert der Proxy sie bis zum Ende. Über der Grenze reißt der
        // Strom ab (der Kopf ist schon gesendet), ein Abbruch des Browsers bricht die Anfrage ans Modell.
        const proxyReq = https.request(requestOptions, (proxyRes) => {
            let bytes = 0;
            const contentType = proxyRes.headers["content-type"] || "application/json; charset=utf-8";
            res.writeHead(proxyRes.statusCode || 502, {
                "Content-Type": contentType,
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST,OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type,Authorization",
            });
            proxyRes.on("data", (chunk) => {
                bytes += chunk.length;
                if (bytes > PROXY_MAX_BODY_BYTES) {
                    proxyRes.destroy();
                    res.destroy();
                    return;
                }
                res.write(chunk);
            });
            proxyRes.on("end", () => res.end());
            proxyRes.on("error", () => res.destroy());
        });
        res.on("close", () => {
            if (!res.writableEnded) proxyReq.destroy();
        });
        proxyReq.setTimeout(PROXY_TIMEOUT_MS, () => {
            proxyReq.destroy(new Error("Upstream timeout"));
        });
        proxyReq.on("error", (err) => {
            if (res.headersSent) res.destroy();
            else sendJson(res, 502, { error: "Upstream request failed", details: err.message });
        });
        proxyReq.write(bodyStr);
        proxyReq.end();
    });
    req.on("error", (err) => {
        if (!aborted) sendJson(res, 400, { error: "Request stream error", details: err.message });
    });
}

// Liefert den gesäuberten relativen Pfad einer Bündel-Datei — oder null,
// wenn er aus worlds/<id>/ ausbrechen könnte oder eine verbotene Endung
// trägt. posix.normalize + Segment-Prüfung: ein "../"-Ausbruch ist
// danach unmöglich, danach prüft handleVendorWorld noch per startsWith.
function vendorSafeRelPath(p) {
    if (typeof p !== "string" || !p || p.length > 200) return null;
    if (p.includes("\0") || p.includes("\\") || p.includes(":")) return null;
    const norm = path.posix.normalize(p.replace(/^\/+/, ""));
    if (!norm || norm === "." || norm.startsWith("..") || norm.includes("/../") || norm.startsWith("/")) {
        return null;
    }
    if (norm.split("/").some((s) => s === "" || s === "." || s === "..")) return null;
    if (!VENDOR_ALLOWED_EXT.has(path.extname(norm).toLowerCase())) return null;
    return norm;
}

// W16 Phase 2 — der Content-Hash einer Welt: ein deterministischer sha256
// über die Datei-MENGE (sortierte Pfade, path\0content\0). Er gibt einer
// vendorten Welt eine peer-unabhängige Identität — zwei Spieler mit demselben
// Hash haben beweisbar dieselbe Welt. Der save-server ist die Hash-Autorität:
// er hat die Dateien (Schreib- UND Lese-Seite), der Browser muss den Hash
// nicht selbst rechnen (eine GitHub-vendorte Welt sieht der Client nie). Die
// Datei-id ist NICHT Teil des Hashs — die Identität ist der Inhalt, nicht der
// vom vendoernden Spieler gewählte Name.
function bundleContentHash(entries) {
    const h = crypto.createHash("sha256");
    const sorted = entries.slice().sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
    for (const e of sorted) {
        h.update(e.path, "utf8");
        h.update("\0", "utf8");
        h.update(e.content, "utf8");
        h.update("\0", "utf8");
    }
    return h.digest("hex");
}

// Die Schreib-Seite (Phase 1): ein Bündel [{path,content}] validieren +
// nach worlds/<id>/ schreiben. worldId ist schon geprüft. Liefert
// {status, body} — der Caller sendet. BEIDE Eingänge (hochgeladenes
// Bündel + GitHub-Fetch) enden hier; W15 Phase 2 erbt diese Wand.
function applyVendorBundle(worldId, files) {
    if (!Array.isArray(files) || files.length === 0) {
        return { status: 400, body: { error: "No files in bundle" } };
    }
    if (files.length > VENDOR_MAX_FILES) {
        return { status: 400, body: { error: `Too many files (max ${VENDOR_MAX_FILES})` } };
    }
    const worldsRoot = path.join(PROJECT_ROOT, "worlds");
    const worldDir = path.join(worldsRoot, worldId);
    if (worldDir !== worldsRoot && !worldDir.startsWith(worldsRoot + path.sep)) {
        return { status: 403, body: { error: "Forbidden world directory" } };
    }
    const clean = [];
    let total = 0;
    let hasIndex = false;
    for (const f of files) {
        if (!f || typeof f !== "object") {
            return { status: 400, body: { error: "Bad file entry" } };
        }
        const rel = vendorSafeRelPath(f.path);
        if (!rel) {
            return { status: 400, body: { error: `Unsafe or unsupported file path: ${String(f.path).slice(0, 80)}` } };
        }
        if (typeof f.content !== "string") {
            return { status: 400, body: { error: `File ${rel} has no string content` } };
        }
        // F1 (G2 REKURSION, Schnitt 1b): Binär-Dateien (.wasm/.woff2) reisen
        // base64-kodiert im JSON-Bündel (`encoding:"base64"`) — beim Schreiben
        // dekodiert. Größen-Limits zählen die ECHTEN Bytes (dekodiert).
        const isB64 = f.encoding === "base64";
        const buf = isB64 ? Buffer.from(f.content, "base64") : null;
        const bytes = isB64 ? buf.length : Buffer.byteLength(f.content, "utf8");
        if (bytes > VENDOR_MAX_FILE_BYTES) {
            return { status: 413, body: { error: `File ${rel} exceeds per-file size cap` } };
        }
        total += bytes;
        if (total > VENDOR_MAX_TOTAL_BYTES) {
            return { status: 413, body: { error: "Bundle exceeds total size cap" } };
        }
        const target = path.join(worldDir, rel);
        if (target !== worldDir && !target.startsWith(worldDir + path.sep)) {
            return { status: 403, body: { error: `Path escapes world directory: ${rel}` } };
        }
        if (rel === "index.html") hasIndex = true;
        clean.push({ rel, content: isB64 ? buf : f.content, target, isB64 });
    }
    if (!hasIndex) {
        return { status: 400, body: { error: "Bundle must contain a root index.html (the world entry point)" } };
    }
    try {
        fs.mkdirSync(worldDir, { recursive: true });
        for (const c of clean) {
            fs.mkdirSync(path.dirname(c.target), { recursive: true });
            schreibeGanzSync(c.target, c.content);
        }
    } catch (e) {
        return { status: 500, body: { error: "Vendor write failed", details: e.message } };
    }
    return {
        status: 200,
        body: {
            ok: true,
            worldId,
            fileCount: clean.length,
            totalBytes: total,
            dir: `worlds/${worldId}`,
            // W16 Phase 2 — die Content-Identität der Welt (für den Welt-Katalog).
            bundleHash: bundleContentHash(clean.map((c) => ({ path: c.rel, content: c.content }))),
        },
    };
}

// W16 Phase 1 — die Lese-Seite zum Auto-Vendor: das Bündel einer vendorten
// Welt von der Platte zurücklesen. Spiegelt applyVendorBundle (die Schreib-
// Seite) — dieselbe Endung-Whitelist + dieselben Deckel. Der W16-Sender ruft
// das auf, um die Dateien einer Welt über das Mesh an einen Mitspieler zu
// reichen. Lesen ist streng weniger gefährlich als Schreiben; die op-förmige
// id + die Verzeichnis-Eingrenzung sind die Wand. Liefert {status, body}.
function readVendorBundle(worldId) {
    if (!/^[a-z0-9_-]{1,40}$/.test(worldId)) {
        return { status: 400, body: { error: "Invalid worldId (a-z 0-9 - _, 1-40 Zeichen)" } };
    }
    const worldsRoot = path.join(PROJECT_ROOT, "worlds");
    const worldDir = path.join(worldsRoot, worldId);
    if (worldDir === worldsRoot || !worldDir.startsWith(worldsRoot + path.sep)) {
        return { status: 403, body: { error: "Forbidden world directory" } };
    }
    if (!fs.existsSync(worldDir) || !fs.statSync(worldDir).isDirectory()) {
        return { status: 404, body: { error: "World not found" } };
    }
    const files = [];
    let total = 0;
    const walk = (dir, prefix) => {
        for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
            const abs = path.join(dir, ent.name);
            const rel = prefix ? `${prefix}/${ent.name}` : ent.name;
            if (ent.isDirectory()) {
                walk(abs, rel);
                continue;
            }
            if (!ent.isFile()) continue;
            // Nur Text-Endungen — Binär-Assets vendort W15 nicht (gleicher Rand).
            if (!VENDOR_ALLOWED_EXT.has(path.extname(ent.name).toLowerCase())) continue;
            if (files.length >= VENDOR_MAX_FILES) throw new Error("too many files");
            const content = fs.readFileSync(abs, "utf8");
            const bytes = Buffer.byteLength(content, "utf8");
            if (bytes > VENDOR_MAX_FILE_BYTES) throw new Error(`file ${rel} too large`);
            total += bytes;
            if (total > VENDOR_MAX_TOTAL_BYTES) throw new Error("bundle too large");
            files.push({ path: rel, content });
        }
    };
    try {
        walk(worldDir, "");
    } catch (e) {
        return { status: 413, body: { error: `Bundle read failed: ${e.message}` } };
    }
    if (!files.length) {
        return { status: 404, body: { error: "World has no readable text files" } };
    }
    return {
        status: 200,
        body: {
            ok: true,
            worldId,
            files,
            fileCount: files.length,
            totalBytes: total,
            // W16 Phase 2 — derselbe Content-Hash wie die Schreib-Seite: liest
            // ein save-server eine Welt zurück, die er einst schrieb, stimmt
            // der Hash überein (die zwei Code-Pfade müssen sich einig sein).
            bundleHash: bundleContentHash(files),
        },
    };
}

// Zero-dep HTTP(S)-GET mit Timeout + Byte-Deckel + einem Redirect-Hop.
// expectJson → JSON.parse. Liefert ein Promise (resolve: Body, reject: Error).
function vendorHttpGet(urlStr, opts) {
    const o = opts || {};
    return new Promise((resolve, reject) => {
        let u;
        try {
            u = new URL(urlStr);
        } catch {
            reject(new Error("invalid url"));
            return;
        }
        const lib = u.protocol === "https:" ? https : http;
        const req = lib.get(
            urlStr,
            {
                headers: {
                    "User-Agent": "AnazhRealm-AutoVendor",
                    Accept: o.expectJson ? "application/vnd.github+json" : "*/*",
                },
            },
            (resp) => {
                if ((resp.statusCode === 301 || resp.statusCode === 302) && resp.headers.location) {
                    resp.destroy();
                    vendorHttpGet(new URL(resp.headers.location, urlStr).toString(), o).then(resolve, reject);
                    return;
                }
                if (resp.statusCode !== 200) {
                    resp.destroy();
                    reject(new Error(`HTTP ${resp.statusCode}`));
                    return;
                }
                const cap = o.maxBytes || VENDOR_MAX_FILE_BYTES;
                let body = "";
                let bad = false;
                resp.on("data", (c) => {
                    if (bad) return;
                    body += c;
                    if (body.length > cap) {
                        bad = true;
                        resp.destroy();
                        reject(new Error("response too large"));
                    }
                });
                resp.on("end", () => {
                    if (bad) return;
                    if (!o.expectJson) {
                        resolve(body);
                        return;
                    }
                    try {
                        resolve(JSON.parse(body));
                    } catch (e) {
                        reject(new Error(`bad JSON: ${e.message}`));
                    }
                });
                resp.on("error", reject);
            }
        );
        req.setTimeout(VENDOR_FETCH_TIMEOUT_MS, () => req.destroy(new Error("timeout")));
        req.on("error", reject);
    });
}

// Eine github.com-Repo-URL → {owner, repo, treeSegments}, oder null.
// Akzeptiert .../<owner>/<repo>, .../tree/<branch>, .../tree/<branch>/<sub>.
// owner/repo + jedes Pfad-Segment streng Regex-geprüft — nur diese Stücke
// reisen in die vom Server gebauten API-/Raw-URLs (kein SSRF).
function parseGithubRepoUrl(url) {
    let u;
    try {
        u = new URL(String(url));
    } catch {
        return null;
    }
    if (!/^(www\.)?github\.com$/i.test(u.hostname)) return null;
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, "");
    if (!/^[\w.-]{1,64}$/.test(owner) || !/^[\w.-]{1,64}$/.test(repo)) return null;
    // W15-Politur — die nach `tree/` folgenden Segmente bleiben ein Array:
    // `tree/feature/x/src` ist mehrdeutig (Branch `feature/x` + Pfad `src`
    // ODER Branch `feature` + Pfad `x/src`). resolveGithubBranch entscheidet
    // anhand der echten Branch-Liste, statt blind bei parts[3] zu trennen.
    let treeSegments = [];
    if (parts[2] === "tree" && parts[3]) {
        treeSegments = parts.slice(3);
    }
    if (treeSegments.length > 40) return null;
    for (const seg of treeSegments) {
        if (seg === "." || seg === ".." || !/^[\w.-]{1,80}$/.test(seg)) return null;
    }
    return { owner, repo, treeSegments };
}

// W15-Politur — die echte Branch + ihre Commit-SHA auflösen.
// Ohne tree-Segmente: der Default-Branch. Mit tree-Segmenten: die LÄNGSTE
// auflösbare Branch gewinnt (GitHub wählt für Tree-URLs den spezifischsten
// Ref) — `tree/feature/x/src` probiert `feature/x/src`, dann `feature/x`,
// dann `feature`. Die Branches-API liefert die Commit-SHA mit; Trees-/Raw-
// Aufrufe gegen die SHA sind slash-sicher (eine SHA ist ein Pfad-Segment).
async function resolveGithubBranch(gh) {
    const reqJson = (urlPath) =>
        vendorHttpGet(`${VENDOR_GH_API_BASE}${urlPath}`, { expectJson: true, maxBytes: 1 << 20 });
    const branchSha = async (branch) => {
        const info = await reqJson(`/repos/${gh.owner}/${gh.repo}/branches/${branch}`);
        const sha = info && info.commit && info.commit.sha;
        return typeof sha === "string" && /^[0-9a-fA-F]{7,64}$/.test(sha) ? sha : null;
    };
    if (!gh.treeSegments.length) {
        let branch = "main";
        try {
            const meta = await reqJson(`/repos/${gh.owner}/${gh.repo}`);
            if (meta && typeof meta.default_branch === "string" && /^[\w./-]{1,80}$/.test(meta.default_branch)) {
                branch = meta.default_branch;
            }
        } catch {
            /* Default-Branch nicht lesbar — auf "main" zurückfallen */
        }
        let sha = null;
        try {
            sha = await branchSha(branch);
        } catch (e) {
            return { ok: false, status: 502, error: `Branch resolution failed: ${e.message}` };
        }
        if (!sha) return { ok: false, status: 502, error: `Could not resolve branch "${branch}"` };
        return { ok: true, branch, sha, subpath: "" };
    }
    const segs = gh.treeSegments;
    for (let n = segs.length; n >= 1; n--) {
        const branch = segs.slice(0, n).join("/");
        let sha = null;
        try {
            sha = await branchSha(branch);
        } catch {
            continue; // 404 o.ä. — der nächst-kürzere Kandidat
        }
        if (sha) return { ok: true, branch, sha, subpath: segs.slice(n).join("/") };
    }
    return { ok: false, status: 404, error: `No branch matched "${segs.join("/")}"` };
}

// W15 Phase 2 — ein GitHub-Repo holen: Default-Branch auflösen, den Baum
// per Trees-API lesen, die Text-Dateien (Endung-Whitelist, Größen-Deckel)
// roh fetchen. Liefert {ok, files:[{path,content}], branch} oder
// {ok:false, status, error}. NIE wird etwas ausgeführt — nur gelesen.
async function vendorFromGithub(worldId, repoUrl) {
    const gh = parseGithubRepoUrl(repoUrl);
    if (!gh) return { ok: false, status: 400, error: "Not a valid github.com repo URL" };
    try {
        const resolved = await resolveGithubBranch(gh);
        if (!resolved.ok) return resolved;
        const { branch, sha, subpath } = resolved;
        const tree = await vendorHttpGet(
            `${VENDOR_GH_API_BASE}/repos/${gh.owner}/${gh.repo}/git/trees/${sha}?recursive=1`,
            { expectJson: true, maxBytes: 4 << 20 }
        );
        if (!tree || !Array.isArray(tree.tree)) {
            return { ok: false, status: 502, error: "GitHub tree response unreadable" };
        }
        const prefix = subpath ? subpath.replace(/\/+$/, "") + "/" : "";
        const picked = [];
        for (const entry of tree.tree) {
            if (!entry || entry.type !== "blob" || typeof entry.path !== "string") continue;
            let rel = entry.path;
            if (prefix) {
                if (!rel.startsWith(prefix)) continue;
                rel = rel.slice(prefix.length);
            }
            if (!rel || !VENDOR_ALLOWED_EXT.has(path.extname(rel).toLowerCase())) continue;
            if (typeof entry.size === "number" && entry.size > VENDOR_MAX_FILE_BYTES) {
                return { ok: false, status: 413, error: `File ${rel} too large` };
            }
            picked.push({ rel, ghPath: entry.path });
            if (picked.length > VENDOR_MAX_FILES) {
                return { ok: false, status: 400, error: `Repo has more than ${VENDOR_MAX_FILES} text files` };
            }
        }
        if (!picked.length) {
            return { ok: false, status: 400, error: "No text files found in the repo (at that path)" };
        }
        const files = [];
        let total = 0;
        for (const p of picked) {
            const rawUrl = `${VENDOR_GH_RAW_BASE}/${gh.owner}/${gh.repo}/${sha}/${p.ghPath
                .split("/")
                .map(encodeURIComponent)
                .join("/")}`;
            let content;
            try {
                content = await vendorHttpGet(rawUrl, { maxBytes: VENDOR_MAX_FILE_BYTES });
            } catch (e) {
                return { ok: false, status: 502, error: `Raw fetch failed for ${p.rel}: ${e.message}` };
            }
            total += Buffer.byteLength(content, "utf8");
            if (total > VENDOR_MAX_TOTAL_BYTES) {
                return { ok: false, status: 413, error: "Repo bundle exceeds total size cap" };
            }
            files.push({ path: p.rel, content });
        }
        return { ok: true, files, branch };
    } catch (e) {
        return { ok: false, status: 502, error: `GitHub fetch failed: ${e.message}` };
    }
}

function handleVendorWorld(req, res) {
    let rawBody = "";
    let aborted = false;
    req.on("data", (chunk) => {
        if (aborted) return;
        rawBody += chunk;
        if (rawBody.length > VENDOR_MAX_BODY_BYTES) {
            aborted = true;
            sendJson(res, 413, { error: "Bundle too large" });
            req.destroy();
        }
    });
    req.on("end", () => {
        if (aborted) return;
        let parsed;
        try {
            parsed = JSON.parse(rawBody || "{}");
        } catch (e) {
            sendJson(res, 400, { error: "Invalid JSON", details: e.message });
            return;
        }
        const worldId = String(parsed.worldId || "")
            .trim()
            .toLowerCase();
        if (!/^[a-z0-9_-]{1,40}$/.test(worldId)) {
            sendJson(res, 400, { error: "Invalid worldId (a-z 0-9 - _, 1-40 Zeichen)" });
            return;
        }
        if (VENDOR_RESERVED_IDS.has(worldId)) {
            sendJson(res, 403, { error: "worldId is reserved (built-in world)" });
            return;
        }
        // W15 Phase 2 — der GitHub-Fetch-Eingang: eine Repo-URL statt eines
        // hochgeladenen Bündels. Der Server holt die Dateien selbst und
        // reicht sie an dieselbe Schreib-Seite (applyVendorBundle).
        if (typeof parsed.repoUrl === "string" && parsed.repoUrl.trim()) {
            vendorFromGithub(worldId, parsed.repoUrl.trim())
                .then((r) => {
                    if (!r.ok) {
                        sendJson(res, r.status || 502, { error: r.error });
                        return;
                    }
                    const out = applyVendorBundle(worldId, r.files);
                    if (out.body && out.body.ok) out.body.branch = r.branch;
                    sendJson(res, out.status, out.body);
                })
                .catch((e) => sendJson(res, 502, { error: "Vendor fetch crashed", details: e.message }));
            return;
        }
        const out = applyVendorBundle(worldId, parsed.files);
        sendJson(res, out.status, out.body);
    });
    req.on("error", (err) => {
        if (!aborted) sendJson(res, 400, { error: "Request stream error", details: err.message });
    });
}

// W16 Phase 1 — GET /api/vendor-bundle?worldId=<id>: das Bündel einer
// vendorten Welt zurückgeben. Der W16-Sender holt es so von der Platte und
// reicht es über das Mesh weiter.
function handleVendorBundleRead(req, res) {
    let worldId = "";
    try {
        worldId = (new URL(req.url, "http://localhost").searchParams.get("worldId") || "").trim().toLowerCase();
    } catch {
        worldId = "";
    }
    const out = readVendorBundle(worldId);
    sendJson(res, out.status, out.body);
}

function sendStaticFile(req, res) {
    // V8.41 — Query-String abschneiden (Cache-Buster `?v=` jeder versionierten Datei).
    // Ein Webserver bedient statische Dateien anhand des Pfads; die Query
    // ist nur Cache-Schlüssel für Browser/CDN. Ohne dies 404 auf ?v=.
    const urlPath = (req.url || "/").split("?")[0];
    const reqPath = urlPath === "/" ? "/index.html" : urlPath;
    const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, "");
    const filePath = path.join(PROJECT_ROOT, safePath);

    if (!filePath.startsWith(PROJECT_ROOT)) {
        sendJson(res, 403, { error: "Forbidden path" });
        return;
    }

    // W17 — Multiplayer-Portale laden die Welt-`index.html` mit einem Marker
    // (von `_buildPortalOverlay` angehängt): `?anazh-shim=1` für den Client-
    // Transport-Shim (Phase A), `?anazh-server=1` für den Server-Shim (Phase
    // B-JS-Compute — der verborgene Server-Kontext beim Compute-Host). Der
    // Marker steht in der Query — `req.url` VOR dem Strip lesen.
    const isWorldHtml = /^\/worlds\/[\w./-]+\.html?$/i.test(urlPath);
    const wantShim = /[?&]anazh-shim=1(?:&|$)/.test(req.url || "") && isWorldHtml;
    const wantServer = /[?&]anazh-server=1(?:&|$)/.test(req.url || "") && isWorldHtml;

    fs.readFile(filePath, (err, content) => {
        if (err) {
            sendJson(res, 404, { error: "File not found" });
            return;
        }
        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || "application/octet-stream";
        let body = content;
        if ((wantShim || wantServer) && (ext === ".html" || ext === ".htm")) {
            // Server-Shim hat Vorrang (die zwei Marker sind in der Praxis
            // exklusiv — der Host baut zwei iframes mit je einem Marker).
            const shim = wantServer ? PORTAL_SERVER_SHIM : PORTAL_TRANSPORT_SHIM;
            body = Buffer.from(injectShimScript(content.toString("utf8"), shim), "utf8");
        }
        liefereStatisch(req, res, body, contentType);
    });
}

// DER EINE SENDER JEDER STATISCHEN ANTWORT (bytes#3) — der echte Server (`sendStaticFile`) und der Mess-Server der Linsen
// (welt-boot `statikServer`, Datei wie eigene Seite) senden durch IHN: der Kopf aus `statischerKopf`, 304 ohne Körper auf die
// frische Nachfrage (`frischBeimLeser`), und DIE KOMPRESSION. Bis hier sandte kein Server des Baums je einen gepackten Körper:
// der kalte Boot bis zur Kontrolle zog 19,83 MB roh über den Draht (gzip-6 hätte 6,33 MB getragen). Jetzt wählt der Server
// nach `Accept-Encoding` Brotli (Qualität 6: 5,92 MB für die 110 Dateien des Boots, 0,43 s Rechenzeit; Qualität 11 trüge
// 5,42 MB für 23,8 s — die kalte Ankunft zahlte sie) oder gzip, und nur für Text-Typen ab 1 KiB (Bilder und woff2 sind schon
// gepackt). Jede Kodierung ist eine eigene Darstellung: ihr ETag trägt die Endung (`-br`, `-gz`), `Vary: Accept-Encoding`
// steht auf JEDER Antwort. Gepackt wird je Inhalt EINMAL (der Puffer nach ETag und Kodierung, gedeckelt auf 96 MB).
// `keinCache` (Mess-Server, Selbsttests) tauscht nur die Cache-Regel: no-store, kein ETag.
const PACKBAR = /^(text\/|application\/(javascript|json|wasm|xml)|image\/svg\+xml)/;
const PACK_AB = 1024;
const PACK_BROTLI = { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 } };
const PACK_DECKEL = 96 << 20;
const _gepackt = new Map();
let _gepacktBytes = 0;
function packArt(req, body, contentType) {
    if (body.length < PACK_AB || !PACKBAR.test(contentType || "")) return null;
    const q = new Map();
    for (const teil of String((req.headers && req.headers["accept-encoding"]) || "")
        .toLowerCase()
        .split(",")) {
        const [name, ...par] = teil.split(";").map((s) => s.trim());
        if (!name) continue;
        const qp = par.find((s) => s.startsWith("q="));
        q.set(name, qp ? Number(qp.slice(2)) : 1);
    }
    for (const art of ["br", "gzip"]) if ((q.get(art) ?? q.get("*") ?? 0) > 0) return art;
    return null;
}
function packe(body, art, schluessel) {
    const k = schluessel + "|" + art;
    const da = _gepackt.get(k);
    if (da) return Promise.resolve(da);
    const p = new Promise((ok, nein) => {
        const fertigt = (e, b) => (e ? nein(e) : ok(b));
        if (art === "br") zlib.brotliCompress(body, PACK_BROTLI, fertigt);
        else zlib.gzip(body, { level: 6 }, fertigt);
    }).then((b) => {
        _gepacktBytes += b.length;
        for (const [alt, v] of _gepackt) {
            if (_gepacktBytes <= PACK_DECKEL) break;
            if (!Buffer.isBuffer(v)) continue;
            _gepacktBytes -= v.length;
            _gepackt.delete(alt);
        }
        _gepackt.set(k, b);
        return b;
    });
    _gepackt.set(k, p);
    p.catch(() => _gepackt.delete(k));
    return p;
}
// DER DRAHT TRÄGT CODE, KEINE PROSA (karte2.same.preis.bytes#3, Soll ≤ 5 MB bis zur Kontrolle): nach der Kompression zog der kalte
// Boot 5,98 MB — gut die Hälfte davon waren die Kommentare der Gesetzbücher (die 110 Dateien Brotli-6 mit Kommentaren 5,92 MB,
// ohne 3,11 MB; fachwerk-core.js 1,49 → 0,96 MB roh). Jede EIGENE Skript-Datei geht darum ohne Kommentare über den Draht, durch
// den EINEN Kommentar-Stripper des Baums (`ohneKommentare`, scripts/lib/stamm.cjs, die Tafel gegen acorn in gate:betriebsgesetz):
// jeder Zeilenumbruch bleibt — die Zeile eines Fehlers im Browser ist die Zeile der Datei; 119 eigene Dateien parsen danach wie
// davor. Fremder Code (vendor/, …/lib/, node_modules/, *.min.js) geht unverändert: seine Lizenz-Köpfe reisen mit. Der ETag ist
// der des ausgelieferten Inhalts; abgestreift wird je Inhalt EINMAL. Die Linse: gate:persistence (C4).
const { ohneKommentare } = require("./scripts/lib/stamm.cjs");
const FREMDER_CODE = /(^|\/)(vendor|lib|node_modules)\/|\.min\.js$/i;
const _abgestreift = new Map();
function codeOhneProsa(req, body, contentType) {
    const weg = String((req && req.url) || "").split("?")[0];
    if (!/javascript/.test(contentType || "") || !/\.m?js$/i.test(weg) || FREMDER_CODE.test(weg)) return body;
    const k = crypto.createHash("sha1").update(body).digest("base64url");
    if (!_abgestreift.has(k)) {
        if (_abgestreift.size >= 512) _abgestreift.delete(_abgestreift.keys().next().value);
        _abgestreift.set(k, Buffer.from(ohneKommentare(body.toString("utf8")), "utf8"));
    }
    return _abgestreift.get(k);
}
function liefereStatisch(req, res, inhalt, contentType, { keinCache = false } = {}) {
    const roh = Buffer.isBuffer(inhalt) ? inhalt : Buffer.from(inhalt == null ? "" : String(inhalt), "utf8");
    const body = codeOhneProsa(req, roh, contentType);
    const kopf = statischerKopf(body, contentType);
    const art = packArt(req, body, contentType);
    const schluessel = kopf.ETag || crypto.createHash("sha1").update(body).digest("base64url");
    if (art && kopf.ETag) kopf.ETag = kopf.ETag.replace(/"$/, art === "br" ? '-br"' : '-gz"');
    if (keinCache) {
        kopf["Cache-Control"] = "no-store";
        delete kopf.ETag;
    } else if (frischBeimLeser(req, kopf.ETag)) {
        delete kopf["Content-Type"];
        res.writeHead(304, kopf);
        res.end();
        return;
    }
    if (!art) {
        res.writeHead(200, kopf);
        res.end(body);
        return;
    }
    packe(body, art, schluessel).then(
        (b) => {
            res.writeHead(200, { ...kopf, "Content-Encoding": art, "Content-Length": b.length });
            res.end(b);
        },
        (e) => {
            console.error(`[save-server] Packen ${art} brach: ${(e && e.message) || e}`);
            res.statusCode = 500;
            res.end();
        }
    );
}

// DER CACHE-KOPF JEDER STATISCHEN DATEI (1310-16, Leiter same.preis.ankunft): bis hier sandte der Server weder Validator noch Regel — jeder
// Zweit-Boot lud 68 Skripte und 8,84 MB neu. Jetzt trägt jede Antwort ihren ETag (der Inhalt, wie er ausgeliefert wird: SHA-1,
// stark) und `Cache-Control: no-cache` — der Browser hält die Datei und fragt bei jedem Boot nach; stimmt der ETag, antwortet
// der Server 304 ohne Körper. Kein `immutable` auf `?v=`: der Stempel ist die VERSION, nicht der Inhalt — main ändert Code
// auch ohne Versions-Sprung, ein immutabler Eintrag hielte dann alten Code bis zum nächsten Sprung (die Linse: gate:persistence
// (C)).
// DIE ISOLATION (klang.K5#2): ohne COOP + COEP ist die Seite nicht cross-origin-isoliert und Chrome rastert
// `performance.now()` auf 100 µs — jede Takt-Messung der Sitzung lag auf dem 0,1-ms-Raster. Jede statische Antwort trägt
// dasselbe Paar wie die Linse (diag-klang-zensus --takt); ein Portal-iframe erbt require-corp und lädt so nur Dokumente mit
// COEP. CORP `cross-origin`: die null-origin-Welt (sandbox ohne allow-same-origin) ist für jede Datei des Servers eine fremde
// Herkunft — ihre no-cors-Skripte, Bilder und importScripts ihrer Blob-Worker brauchen die Freigabe; lesbar war jede Datei
// schon (ACAO *).
const ISOLATION_KOPF = {
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Embedder-Policy": "require-corp",
    "Cross-Origin-Resource-Policy": "cross-origin",
};
function statischerKopf(body, contentType) {
    return {
        "Content-Type": contentType,
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-cache",
        Vary: "Accept-Encoding",
        ETag: '"' + crypto.createHash("sha1").update(body).digest("base64url") + '"',
        ...ISOLATION_KOPF,
    };
}
function frischBeimLeser(req, etag) {
    const wenn = req.headers && req.headers["if-none-match"];
    if (!wenn) return false;
    return wenn
        .split(",")
        .map((s) => s.trim().replace(/^W\//, ""))
        .some((s) => s === etag || s === "*");
}

// DAS GANZE SCHREIBEN (K23): eine Datei des Servers wechselt nur GANZ. Der neue Inhalt geht in eine tmp-Datei daneben
// (geflusht), mit `mitBak` wird der bisherige Stand als `<ziel>.bak` gesichert (selbst über tmp + rename), dann ersetzt
// EIN rename das Ziel. Ein Absturz an jeder Stelle lässt den alten oder den neuen Stand ganz (gate:persistence (S): der
// Tod an jedem Schreib-Punkt). Je Ziel EINE Schlange: zwei Saves zugleich schreiben nacheinander, der .bak hält den
// Stand vor dem letzten. Bis K23 schrieb `fs.writeFile` direkt aufs Ziel — ein Absturz mittendrin zerriss den Stand.
const _schreibSchlangen = new Map();
let _schreibNr = 0;
const { setTimeout: warte } = require("timers/promises");
const _UMBENENN_VERSUCHE = 5;
async function umbenenne(von, nach) {
    // Windows: ein Leser (Virenscanner, Editor) hält das Ziel kurz offen → EPERM/EBUSY; nach einer Pause erneut.
    for (let i = 1; ; i++) {
        try {
            return await fs.promises.rename(von, nach);
        } catch (e) {
            if (i >= _UMBENENN_VERSUCHE || !["EPERM", "EBUSY", "EACCES"].includes(e.code)) throw e;
            await warte(40 * i);
        }
    }
}
function schreibeGanz(ziel, text, mitBak) {
    const vorher = _schreibSchlangen.get(ziel) || Promise.resolve();
    const lauf = vorher
        .catch(() => {})
        .then(async () => {
            const nr = ++_schreibNr;
            const tmp = `${ziel}.${process.pid}.${nr}.tmp`;
            try {
                await fs.promises.writeFile(tmp, text, { encoding: "utf8", flush: true });
                if (mitBak && fs.existsSync(ziel)) {
                    const bakTmp = `${ziel}.bak.${process.pid}.${nr}.tmp`;
                    await fs.promises.copyFile(ziel, bakTmp);
                    await umbenenne(bakTmp, `${ziel}.bak`);
                }
                await umbenenne(tmp, ziel);
            } catch (e) {
                await fs.promises.rm(tmp, { force: true }).catch(() => {});
                throw e;
            }
        });
    _schreibSchlangen.set(ziel, lauf);
    lauf.then(
        () => _schreibSchlangen.get(ziel) === lauf && _schreibSchlangen.delete(ziel),
        () => _schreibSchlangen.get(ziel) === lauf && _schreibSchlangen.delete(ziel)
    );
    return lauf;
}
// Die Sync-Form für den Welt-Import (`vendor`): je Datei tmp + rename, geflusht.
function schreibeGanzSync(ziel, inhalt) {
    const tmp = `${ziel}.${process.pid}.${++_schreibNr}.tmp`;
    try {
        fs.writeFileSync(tmp, inhalt, typeof inhalt === "string" ? { encoding: "utf8", flush: true } : { flush: true });
        fs.renameSync(tmp, ziel);
    } catch (e) {
        fs.rmSync(tmp, { force: true });
        throw e;
    }
}

function handleSaveState(req, res) {
    let rawBody = "";
    req.on("data", (chunk) => {
        rawBody += chunk;
    });
    req.on("end", () => {
        try {
            const parsed = JSON.parse(rawBody || "{}");
            const fileName = typeof parsed.fileName === "string" ? parsed.fileName : "anazhRealmState.json";
            const state = parsed.state;
            if (!state || typeof state !== "object") {
                sendJson(res, 400, { error: "Missing state object" });
                return;
            }

            if (!ALLOWED_STATE_FILES.has(fileName)) {
                sendJson(res, 403, { error: "Filename not in allowlist", allowed: [...ALLOWED_STATE_FILES] });
                return;
            }

            const targetPath = path.join(PROJECT_ROOT, fileName);
            if (path.dirname(targetPath) !== PROJECT_ROOT) {
                sendJson(res, 403, { error: "Forbidden target path" });
                return;
            }

            schreibeGanz(targetPath, JSON.stringify(state, null, 2), true).then(
                () => sendJson(res, 200, { ok: true, path: targetPath }),
                (err) => sendJson(res, 500, { error: "Write failed", details: err.message })
            );
        } catch (error) {
            sendJson(res, 400, { error: "Invalid JSON", details: error.message });
        }
    });
}

// V18.293 — DER FLUGSCHREIBER (Blackbox): das Spiel POSTet die echte Frame-Last
// (die N schlimmsten Frames + Sitzungs-Statistik + Geräte-Profil) hierher; der
// Server schreibt EINE Datei `anazhRealmPerf.json` in den Projekt-Ordner — die
// Autopsie des echten Freezes auf echter Hardware, lesbar für Schöpfer UND
// Entwickler/KI. Eine eigene, schmale Naht (KEINE Generalisierung des State-Save):
// nur dieser eine Dateiname, Body-Deckel, reines Schreiben (nie ausführen).
const PERF_TRACE_FILE = "anazhRealmPerf.json";
const PERF_TRACE_MAX_BODY_BYTES = 4 * 1024 * 1024; // 4 MiB Sicherheits-Deckel (die Spur ist ~10-80 KB)

function handlePerfTrace(req, res) {
    let rawBody = "";
    let aborted = false;
    req.on("data", (chunk) => {
        if (aborted) return;
        rawBody += chunk;
        if (rawBody.length > PERF_TRACE_MAX_BODY_BYTES) {
            aborted = true;
            sendJson(res, 413, { error: "Perf trace too large" });
            req.destroy();
        }
    });
    req.on("end", () => {
        if (aborted) return;
        let parsed;
        try {
            parsed = JSON.parse(rawBody || "{}");
        } catch (e) {
            sendJson(res, 400, { error: "Invalid JSON", details: e.message });
            return;
        }
        const trace = parsed.trace;
        if (!trace || typeof trace !== "object") {
            sendJson(res, 400, { error: "Missing trace object" });
            return;
        }
        const targetPath = path.join(PROJECT_ROOT, PERF_TRACE_FILE);
        if (path.dirname(targetPath) !== PROJECT_ROOT) {
            sendJson(res, 403, { error: "Forbidden target path" });
            return;
        }
        schreibeGanz(targetPath, JSON.stringify(trace, null, 2), false).then(
            () => sendJson(res, 200, { ok: true, path: targetPath }),
            (err) => sendJson(res, 500, { error: "Write failed", details: err.message })
        );
    });
    req.on("error", (err) => {
        if (!aborted) sendJson(res, 400, { error: "Request stream error", details: err.message });
    });
}

const server = http.createServer((req, res) => {
    if (req.method === "OPTIONS") {
        res.writeHead(204, {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type,Authorization",
        });
        res.end();
        return;
    }

    if (req.method === "POST" && req.url === "/api/save-state") {
        handleSaveState(req, res);
        return;
    }

    // V18.293 — DER FLUGSCHREIBER: die echte Frame-Last des Browsers → anazhRealmPerf.json.
    if (req.method === "POST" && req.url === "/api/perf-trace") {
        handlePerfTrace(req, res);
        return;
    }

    // V7.96 — Cloud-LLM-Proxy. Browser → save-server → Cloud-Endpoint.
    // CORS-Header werden vom save-server gesetzt (Browser akzeptiert),
    // Upstream-Response wird durchgereicht.
    if (req.method === "POST" && req.url === "/api/proxy/llm") {
        handleLlmProxy(req, res);
        return;
    }

    // V8.71 — W15 Phase 1: Auto-Vendor. Browser → save-server → worlds/<id>/.
    // Ein fremdes Welt-Bündel landet auf der Platte, ohne dass jemand
    // den Stamm anfasst. Strenge Pfad-/Größen-/Endung-Wand.
    if (req.method === "POST" && req.url === "/api/vendor-world") {
        handleVendorWorld(req, res);
        return;
    }

    // W16 Phase 1 — Mesh-Welt-Verteilung: die Lese-Seite. Der W16-Sender holt
    // ein vendortes Welt-Bündel von der Platte zurück, um es über das Mesh an
    // einen Mitspieler zu reichen.
    if (req.method === "GET" && (req.url || "").split("?")[0] === "/api/vendor-bundle") {
        handleVendorBundleRead(req, res);
        return;
    }

    if (req.method === "GET") {
        sendStaticFile(req, res);
        return;
    }

    sendJson(res, 405, { error: "Method not allowed" });
});

// DIE EINE QUELLE DER KÖPFE (w28-mess-server-kopf): der Mess-Server der Linsen (scripts/lib/welt-boot.cjs `statikServer`) liefert
// jede Datei mit DENSELBEN Köpfen wie dieser Server — er lädt diese Datei und liest `statischerKopf` und `frischBeimLeser`, kein
// zweiter Satz Köpfe daneben. Der Server lauscht darum nur als Hauptprogramm (`node save-server.js`), nie beim Laden als Modul.
if (require.main === module)
    server.listen(PORT, HOST, () => {
        console.log(`Anazh Save-Server läuft: http://${HOST}:${PORT}`);
        console.log("Öffne das Spiel über diese URL, damit direkt in den Spielordner gespeichert wird.");
    });
module.exports = { statischerKopf, frischBeimLeser, liefereStatisch, MIME_TYPES };
