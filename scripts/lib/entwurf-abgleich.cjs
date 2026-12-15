"use strict";
// DER ABGLEICH EINES ENTWURFS (B15b platz2 12.12.): ein freier Entwurf (`artifacts/entwurf/<gegenstand>/index.html`, der Entwurf des
// Schöpfers nach `artifacts/meister-0812/freier-entwurf.md`) trägt sein Gesetz als Funktion im Quelltext; der Kern trägt es als reine
// Funktion. Der Griff zieht die Funktion des Entwurfs AUS SEINEM QUELLTEXT (keine Kopie der Formel, die still auseinanderläuft), rechnet
// beide an denselben Punkten und nennt je Gesetz die größte Abweichung — zahlengleich heißt ≤ 1e-3 an jedem der Punkte.
//   node scripts/lib/entwurf-abgleich.cjs <gegenstand> [--von <pfad/index.html>] [--punkte 100]
// Ein neuer Entwurf ist ein neuer Eintrag in GEGENSTAND: je Gesetz { name, kern, entwurf(quelle), punkte(n) } — die Werkzeuge zum
// Ziehen (`jsFunktion`, `jsZeile`, `glslBlock`, `glslKanal`) sind für jeden Entwurf dieselben.
const fs = require("fs");
const path = require("path");

const WURZEL = path.resolve(__dirname, "..", "..");
const SCHWELLE = 1e-3;

// (rein) der Quelltext der benannten JS-Funktion `function name(…){…}` (Klammern gezählt, Zeichenketten übersprungen)
function jsFunktion(src, name) {
    const i = src.search(new RegExp("function\\s+" + name + "\\s*\\("));
    if (i < 0) throw new Error("entwurf-abgleich: die Funktion " + name + " fehlt im Entwurf");
    let k = src.indexOf("{", i);
    let tiefe = 0;
    for (; k < src.length; k++) {
        const c = src[k];
        if (c === '"' || c === "'" || c === "`") {
            const e = src.indexOf(c, k + 1);
            k = e < 0 ? src.length : e;
            continue;
        }
        if (c === "{") tiefe++;
        else if (c === "}" && --tiefe === 0) return src.slice(i, k + 1);
    }
    throw new Error("entwurf-abgleich: " + name + " schließt nicht");
}
// (rein) die Zeile `const name=…;` des Entwurfs
function jsZeile(src, name) {
    const m = src.match(new RegExp("^\\s*const\\s+" + name + "\\s*=.*$", "m"));
    if (!m) throw new Error("entwurf-abgleich: const " + name + " fehlt im Entwurf");
    return m[0].trim();
}
// (rein) der Block eines Shaders zwischen zwei Marken, ohne Kommentare, als Liste seiner Anweisungen
function glslBlock(src, von, bis) {
    const a = src.indexOf(von);
    const b = src.indexOf(bis, a + von.length);
    if (a < 0 || b < 0) throw new Error("entwurf-abgleich: der Shader-Block " + von + " … " + bis + " fehlt");
    return src
        .slice(a + von.length, b)
        .replace(/\/\/[^\n]*/g, "")
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean);
}
// (rein) GLSL-Anweisungen je Kanal als JS: Typen fallen, die eingebauten Funktionen sind die von GLSL (smoothstep = Hermite)
const GLSL = {
    smoothstep: (a, b, x) => {
        const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
    },
    mix: (a, b, t) => a + (b - a) * t,
    clamp: (x, a, b) => Math.min(b, Math.max(a, x)),
    exp: Math.exp,
    abs: Math.abs,
    sin: Math.sin,
    max: Math.max,
    min: Math.min,
    pow: Math.pow,
};
function glslKanal(anweisungen, eingaenge, ausgaenge) {
    const namen = Object.keys(GLSL).concat(eingaenge);
    const koerper =
        "let " + ausgaenge.map((a) => a + "=0").join(",") + ";\n" +
        anweisungen.map((s) => s.replace(/^(float|vec3)\s+/, "") + ";").join("\n") +
        "\nreturn [" + ausgaenge.join(",") + "];"; // prettier-ignore
    const f = new Function(...namen, koerper);
    return (werte) => f(...Object.values(GLSL), ...eingaenge.map((e) => werte[e]));
}
// (rein) eine Folge von Zufallszahlen für die Punkte, gleich für jeden Lauf
function folge(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
const abw = (a, b) => {
    let m = 0;
    for (let k = 0; k < a.length; k++) m = Math.max(m, Math.abs(a[k] - b[k]));
    return m;
};

// DER ENTWURF MOOS (11.12.): die Gesetze 1–4 seines Rezepts gegen `moosTriebBlatt`, `moosLicht`, `moosAlter`, `moosPolsterHuelle`
function moosGesetze(src, GK) {
    const P = GK.MOOS_TRIEB.farbe;
    const block = glslBlock(src, "if(u<1.5){", "} else if(u<2.5)");
    const kanal = (k) => ({ uYoung: P.young[k], uMature: P.mature[k], uOld: P.old[k], uDead: P.dead[k], uTransB: P.transB[k], uTransG: P.transG[k], uGreen: P.green, uOccK: P.occK }); // prettier-ignore
    const EIN = ["d", "au", "l", "uYoung", "uMature", "uOld", "uDead", "uTransB", "uTransG", "uGreen", "uOccK"];
    const alter = glslKanal(block.filter((s) => /^alb=mix\(/.test(s) && /uYoung|uOld|uDead/.test(s)), EIN, ["alb"]);
    const licht = glslKanal(block.filter((s) => /^(float\s+)?(live|tr|occ)=/.test(s)), EIN, ["live", "tr", "occ"]);
    if (block.filter((s) => /^alb=mix\(/.test(s) && /uYoung|uOld|uDead/.test(s)).length !== 3)
        throw new Error("entwurf-abgleich moos: die Alters-Kette des Shaders trägt nicht drei Stufen");
    // Gesetz 1: buildPoly des Entwurfs mit Stümpfen der Geometrie — er nennt je Blättchen seine Zahlen dem `leaf`
    const umgebung =
        jsFunktion(src, "mulberry32") + "\n" + jsZeile(src, "smooth") + "\n" + jsZeile(src, "lerp") + "\n" +
        "const POLY_L=" + GK.MOOS_TRIEB.laenge + ";const profPoly=null;\n" +
        "class V3{constructor(x,y,z){this.x=x;this.y=y;this.z=z;}normalize(){const n=Math.hypot(this.x,this.y,this.z);this.x/=n;this.y/=n;this.z/=n;return this;}}\n" +
        "class GeoBuf{build(){return null;}}\nfunction tube(){}\nlet _blaetter=[];\n" +
        "function leaf(G,base,up,phi,theta,rec,len,W,d){_blaetter.push([d,base.y,phi,theta,rec,len,W]);}\n" +
        jsFunktion(src, "buildPoly") + "\n" +
        "return (seed,o)=>{_blaetter=[];buildPoly(seed,o);return _blaetter;};"; // prettier-ignore
    const buildPoly = new Function(umgebung)();
    const sorteM = src.match(/buildPoly\(100\+v,(\{[^}]*\})\)/);
    if (!sorteM) throw new Error("entwurf-abgleich moos: die Sorten des Entwurfs (buildPoly(100+v,{…})) fehlen");
    const sorteE = new Function("v", "return " + sorteM[1] + ";");
    // Gesetz 4: polyT des Entwurfs, sein Rauschen auf die Mitte (fbm2 = 0,5: beide Rausch-Faktoren werden 1)
    // die Lücken der Hülle rechnen mit dem Rauschen des Entwurfs selbst (der Kern liest es aus MOOS_ENTWURF, B15d platz4)
    const polyT = new Function("polyCol", "fbm2", jsZeile(src, "smooth") + "\n" + jsFunktion(src, "polyT") + "\nreturn polyT;");
    return [
        {
            name: "Trieb (moosTriebBlatt, moosTriebSorte)",
            punkte(n) {
                const aus = [];
                for (let v = 0; v < GK.MOOS_TRIEB.sorten && aus.length < n; v++) {
                    const oE = sorteE(v);
                    const oK = GK.moosTriebSorte(v);
                    const e = buildPoly(100 + v, oE);
                    const rg = GK.moosZufall(100 + v);
                    rg();
                    for (let i = 0; i < oK.leafN && aus.length < n; i++) {
                        const B = GK.moosTriebBlatt(i, oK.leafN, oK, rg);
                        const k = [B.d, B.t * GK.MOOS_TRIEB.laenge, B.phi, B.theta, B.rec, B.len, B.W];
                        aus.push(abw(k, e[i] || [NaN]) + abw([oK.leafN, oK.spread, oK.recurve, oK.leafLen, oK.bend], [oE.leafN, oE.spread, oE.recurve, oE.leafLen, oE.bend])); // prettier-ignore
                    }
                }
                return aus;
            },
        },
        {
            name: "Licht im Polster (moosLicht)",
            punkte(n) {
                const r = folge(2);
                const aus = [];
                for (let i = 0; i < n; i++) {
                    const d = r() * 2.4;
                    const au = r();
                    const K = GK.moosLicht(d, au, P);
                    let m = 0;
                    for (let k = 0; k < 3; k++) {
                        const [live, tr, occ] = licht({ d, au, l: 0.5, ...kanal(k) });
                        m = Math.max(m, abw([K.live, K.tr[k], K.occ], [live, tr, occ]));
                    }
                    aus.push(m);
                }
                return aus;
            },
        },
        {
            name: "Wachstum an der Spitze (moosAlter)",
            punkte(n) {
                const aus = [];
                for (let i = 0; i < n; i++) {
                    const d = (i / (n - 1)) * 2.6;
                    const K = GK.moosAlter(d, P);
                    aus.push(abw(K, [0, 1, 2].map((k) => alter({ d, au: 0, l: 0, ...kanal(k) })[0])));
                }
                return aus;
            },
        },
        {
            name: "Polster ist ein Klon (moosPolsterHuelle)",
            punkte(n) {
                const r = folge(4);
                const kol = [0, 1, 2].map(() => ({ x: r() * 6 - 3, z: r() * 6 - 3, R: 1.8 + r() * 2.2, Hc: 0.9 + r() * 1.0 }));
                const t = polyT(kol, GK.MOOS_ENTWURF.fbm2);
                const aus = [];
                for (let i = 0; i < n; i++) {
                    const x = r() * 10 - 5;
                    const z = r() * 10 - 5;
                    const ny = 0.3 + r() * 0.7;
                    aus.push(Math.abs(GK.moosPolsterHuelle(x, z, kol, ny) - t(x, z, { lw: 0 }, { y: ny })));
                }
                return aus;
            },
        },
        {
            // Gesetz 5 (B15d platz2 12.12.): die Szenen-Zahlen der Kuppel — Felskuppe, Wurf der Kolonien, fertile Helden, Auge und
            // Sonne des Entwurfs gegen MOOS_KUPPEL (Orte relativ zur Mitte des Felsens); n Punkte = die Zahlen reihum
            name: "Szene der Kuppel (MOOS_KUPPEL)",
            punkte(n) {
                const zahl = (re, was) => {
                    const m = src.match(re);
                    if (!m) throw new Error("entwurf-abgleich moos: die Szenen-Zahl „" + was + "“ fehlt im Entwurf");
                    return m.slice(1).map(Number);
                };
                const [cx, cz, rx, rz, H, rot] = zahl(/const ROCK=\{cx:([-\d.]+),cz:([-\d.]+),rx:([\d.]+),rz:([\d.]+),H:([\d.]+),rot:([\d.]+)\}/, "ROCK"); // prettier-ignore
                const kol = zahl(/while\(polyCol\.length<(\d+)/, "Kolonien");
                const abst = zahl(/Math\.hypot\(c\.x-x,c\.z-z\)<([\d.]+)/, "Abstand");
                const rh = zahl(/polyCol\.push\(\{x,z,R:rand\(([\d.]+),([\d.]+)\),Hc:rand\(([\d.]+),([\d.]+)\)/, "R/Hc");
                const steil = zahl(/if\(n\.y<([\d.]+)\)continue/, "steile");
                const heldM = src.match(/const hero=(\[\[[-\d.,[\]]*\]\]);/);
                if (!heldM) throw new Error("entwurf-abgleich moos: die Szenen-Zahl „hero“ fehlt im Entwurf");
                const held = JSON.parse(heldM[1]);
                const fov = zahl(/new THREE\.PerspectiveCamera\((\d+)/, "fov");
                const kam = zahl(/CAM_BASE=new V3\(([-\d.]+),([-\d.]+),([-\d.]+)\),CAM_LOOK=new V3\(([-\d.]+),([-\d.]+),([-\d.]+)\)/, "Auge"); // prettier-ignore
                const sonne = zahl(/SUN_DIR=new V3\(([-\d.]+),([-\d.]+),([-\d.]+)\)/, "Sonne");
                const K = GK.MOOS_KUPPEL;
                const e = [rx, rz, H, rot, ...kol, ...abst, ...rh, ...steil, held.length, ...held.flatMap(([x, z]) => [x - cx, z - cz]), ...fov]; // prettier-ignore
                e.push(kam[0] - cx, kam[1], kam[2] - cz, kam[3] - cx, kam[4], kam[5] - cz, ...sonne);
                const k = [K.fels.rx, K.fels.rz, K.fels.H, K.fels.rot, K.kolonien, K.abstand, ...K.R, ...K.Hc, K.steile, K.fertil, ...K.held.flat(), K.kamera.fov]; // prettier-ignore
                k.push(...K.kamera.auge, ...K.kamera.ziel, ...K.sonne);
                const aus = [];
                for (let i = 0; i < n; i++) aus.push(e.length === k.length ? Math.abs(e[i % e.length] - k[i % k.length]) : NaN);
                return aus;
            },
        },
    ];
}
// (rein) die Federbeine des Entwurfs in Ruhe: der Schleifen-Block `for(const sh of DYN.shocks){…}` seiner federung, wörtlich
function federungRuhe(src) {
    const a = src.indexOf("for(const sh of DYN.shocks){", src.indexOf("const cp=Math.cos(phi)"));
    if (a < 0) throw new Error("entwurf-abgleich motorrad: die Federbein-Schleife der federung fehlt");
    let tiefe = 0;
    for (let k = src.indexOf("{", a); k < src.length; k++)
        if (src[k] === "{") tiefe++;
        else if (src[k] === "}" && --tiefe === 0) return "const cp=Math.cos(phi),sp=Math.sin(phi);\n" + src.slice(a, k + 1);
    throw new Error("entwurf-abgleich motorrad: die Federbein-Schleife schließt nicht");
}
// DER ENTWURF MOTORRAD (B23 werkzeug2 12.12.): deriveM · evalLehren · deriveLanes · hardpointsM · buildSkin · buildPackage des Entwurfs
// gegen `einspurAbleiten`, `einspurLehren`, `einspurBahnen`, `einspurHardpoints`, `einspurHaut`, `einspurPaket` des Fahrzeug-Kerns —
// je Gattung × Kultur (5 × 5) die größte Abweichung; Haut und Paket Stück für Stück (Box, Ecken, Name, Stoff)
function motorradGesetze(src, VC) {
    // Haut und Paket bauen beide Seiten aus EINEM Material-Satz (der Kern-Satz), der Lack ist sein paint
    const M = VC.materials();
    // der Entwurf steht auf der Engine der Welt (r184 liest ein Hex als sRGB): seine eigenen Stoffe (frameMat) gehen durch dasselbe
    // Farb-Gesetz wie die des Kerns (`stoffFarbe`), sonst verglichen sich ein rohes und ein lineares Rot
    const ENGINE_DER_WELT = Object.create(THREE);
    ENGINE_DER_WELT.MeshStandardMaterial = class extends THREE.MeshStandardMaterial {
        constructor(p) {
            super(p);
            VC.stoffFarbe(this);
        }
    };
    const ent = new Function(
        "THREE",
        "M",
        [jsFunktion(src, "circ2"), jsFunktion(src, "deriveM"), jsFunktion(src, "deriveLanes"), jsFunktion(src, "hardpointsM"), jsFunktion(src, "evalLehren")].join("\n") +
            "\nconst LEHREN=" + src.slice(src.indexOf("[", src.indexOf("const LEHREN=")), src.indexOf("];", src.indexOf("const LEHREN=")) + 1) + ";\n" +
            "const PRESETS=" + src.slice(src.indexOf("{", src.indexOf("const PRESETS=")), src.indexOf("};", src.indexOf("const PRESETS=")) + 1) + ";\n" +
            "const CULTURES=" + src.slice(src.indexOf("{", src.indexOf("const CULTURES=")), src.indexOf("};", src.indexOf("const CULTURES=")) + 1) + ";\n" +
            "\nlet bodyMat=M.paint;\nconst TAG=(n,o)=>{o.userData.tag=n;return o;};\nconst DYN={shocks:[]};\nconst FCACHE={};\nconst UPV=new THREE.Vector3(0,1,0);\n" +
            ["ell", "box", "cyl", "B", "C", "Bsub", "sculpt", "ellG", "limb", "frameMat", "buildPackage", "buildSkin"].map((f) => jsFunktion(src, f)).join("\n") +
            "\nfunction ruhe(D){const phi=0,c=1,s=0,Pv=[D.xPiv,D.yPiv],gSprung={position:{x:0,y:0}};\n" + federungRuhe(src) + "}\n" +
            "return {deriveM, deriveLanes, hardpointsM, evalLehren, PRESETS, CULTURES, buildPackage, buildSkin, ruhe};"
    )(ENGINE_DER_WELT, M);
    const bauE = (q, art) => {
        const D = ent.deriveM(q.PE);
        if (art === "haut") return ent.buildSkin(D, q.PE, q.CE);
        const g = ent.buildPackage(D, q.PE, q.CE);
        ent.ruhe(D);
        return g;
    };
    const koerper = (e, k) => koerperAbweichung(e, k, M);
    const GATTUNG = { Supersport: "supersport", Naked: "naked", "Café Racer": "cafe", Cruiser: "cruiser", Adventure: "adventure" };
    const paare = [];
    for (const ga of Object.keys(GATTUNG))
        for (const ku of Object.keys(ent.CULTURES)) {
            const pre = VC.PRESETS["motorrad_" + GATTUNG[ga]];
            if (!pre) throw new Error("entwurf-abgleich motorrad: der Kern trägt motorrad_" + GATTUNG[ga] + " nicht");
            // gleiche Punkte für beide: das Preset ist DATUM, kein Gesetz — beide Funktionen rechnen mit den Daten des Entwurfs,
            // der Unterschied der Daten steht als eigene Zeile (DATEN), nie als Abweichung des Gesetzes
            const PE = ent.PRESETS[ga],
                PK = Object.assign({}, pre.s, pre.fx, PE);
            if (ku === Object.keys(ent.CULTURES)[0]) {
                const kd = Object.assign({}, pre.s, pre.fx);
                const wo = Object.keys(PE).filter((k) => typeof PE[k] === "number" && typeof kd[k] === "number" && PE[k] !== kd[k]);
                if (wo.length) DATEN.push("motorrad_" + GATTUNG[ga] + ": " + wo.map((k) => k + " Entwurf " + PE[k] + " ↔ Kern " + kd[k]).join(", ")); // prettier-ignore
            }
            paare.push({ PE, PK, CE: ent.CULTURES[ku], KK: VC.EINSPUR_KULTUR[ku.toLowerCase()] });
        }
    // die größte Abweichung über jede gemeinsame Zahl (auch in Listen); ein fehlendes Feld zählt unendlich
    const ab = (a, b) => {
        let m = 0;
        for (const k of Object.keys(a)) {
            const x = a[k],
                y = b[k];
            if (typeof x === "number") m = Math.max(m, typeof y === "number" ? Math.abs(x - y) : Infinity);
            else if (Array.isArray(x)) for (let i = 0; i < x.length; i++) m = Math.max(m, Array.isArray(y) ? Math.abs(x[i] - y[i]) : Infinity);
            else if (typeof x === "boolean" || typeof x === "string") m = Math.max(m, x === y ? 0 : Infinity);
        }
        return m;
    };
    const je = (f) => (n) => paare.slice(0, n).map(f);
    return [
        { name: "Geometrie und Fahrer (deriveM ↔ einspurAbleiten)", punkte: je((q) => ab(ent.deriveM(q.PE), VC.einspurAbleiten(q.PK))) },
        {
            name: "Lehren (evalLehren ↔ einspurLehren)",
            punkte: je((q) => {
                const e = ent.evalLehren(q.PE, ent.deriveM(q.PE)),
                    k = VC.einspurLehren(q.PK, VC.einspurAbleiten(q.PK));
                return e.reduce((m, x, i) => Math.max(m, x.L.id === k[i].id && x.st === k[i].st ? Math.abs(x.v - k[i].v) : Infinity), 0);
            }),
        },
        { name: "Bahnen (deriveLanes ↔ einspurBahnen)", punkte: je((q) => ab(ent.deriveLanes(q.PE, q.CE), VC.einspurBahnen(q.PK, q.KK))) },
        { name: "Rahmen-Punkte (hardpointsM ↔ einspurHardpoints)", punkte: je((q) => ab(ent.hardpointsM(ent.deriveM(q.PE), q.PE), VC.einspurHardpoints(VC.einspurAbleiten(q.PK), q.PK))) },
        { name: "Haut (buildSkin ↔ einspurHaut)", punkte: je((q) => koerper(bauE(q, "haut"), VC.einspurHaut(VC.einspurAbleiten(q.PK), q.PK, q.KK, M, M.paint))) },
        {
            name: "Paket (buildPackage ↔ einspurPaket)",
            punkte: je((q) => koerper(bauE(q, "paket"), VC.einspurPaket(VC.einspurAbleiten(q.PK), q.PK, q.KK, VC.einspurBahnen(q.PK, q.KK), M, M.paint))),
        },
    ];
}
// das erste abweichende Stück (der Griff nennt es neben ABWEICHT)
const ERSTE = { wo: "" };
// der Unterschied der Presets (Daten, nicht Gesetz) — Quelle des Kerns: VC.PRESETS, Saat-Band vehicle-core.js (BMW S 1000 RR 1 432 mm)
const DATEN = [];
// (rein bis auf THREE) die Körper zweier Bauten Stück für Stück in ihrer Reihe: Welt-Box, Ecken-Zahl, Name und Stoff — die größte
// Abweichung der Boxen; eine andere Zahl der Stücke, ein anderer Name, Stoff oder eine andere Ecken-Zahl zählt unendlich
function stueckeVon(g, M) {
    const name = new Map(Object.keys(M).map((k) => [M[k], k]));
    const aus = [];
    g.updateMatrixWorld(true);
    g.traverse((o) => {
        if (!o.isMesh) return;
        const b = new THREE.Box3().setFromObject(o);
        const m = o.material;
        aus.push({ b: [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z], n: o.geometry.attributes.position.count, tag: o.userData.tag || "", stoff: name.get(m) || "#" + m.color.getHexString() });
    });
    return aus;
}
function koerperAbweichung(e, k, M) {
    const a = stueckeVon(e, M),
        b = stueckeVon(k, M);
    const nenne = (s) => ((ERSTE.wo = ERSTE.wo || s), Infinity);
    let m = 0;
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
        const x = a[i],
            y = b[i];
        if (x.n !== y.n || x.tag !== y.tag || x.stoff !== y.stoff) return nenne(`Stück ${i}: Entwurf ${x.tag}/${x.stoff}/${x.n} ↔ Kern ${y.tag}/${y.stoff}/${y.n}`);
        for (let j = 0; j < 6; j++) m = Math.max(m, Math.abs(x.b[j] - y.b[j]));
        if (m > SCHWELLE) ERSTE.wo = ERSTE.wo || `Stück ${i} (${x.tag}/${x.stoff}): Box ${x.b.map((v) => v.toFixed(3))} ↔ ${y.b.map((v) => v.toFixed(3))}`;
    }
    return a.length !== b.length ? nenne(`Stücke: Entwurf ${a.length} ↔ Kern ${b.length}`) : m;
}
// DER VULKAN (A95 platz2): die Gesetze der Haut aus dem Block des Entwurfs (KERN-ANFANG … KERN-ENDE) gegen lava/lavaGlutEnde des
// Gelände-Kerns (Hon 1994: C = 0,0779 m·√(t/h), 303 − 140·log10(t/h) °C) — jeder Ruf in den Block unter EINER Frist (imBlock), nie derive
// (sie baut die Glut-Tabelle); was der Kern nicht trägt, steht als FEHLT mit Name und Zeile des Entwurfs
// je Gesetz [Name im Entwurf, Wort, der Leser im Kern]: es trägt, wenn der Kern es exportiert ODER sein Gesetz außerhalb des
// eingezogenen Blocks RUFT — gezählt an den Lesern des Kerns (lava, lavaLobus), nie am Quelltext: Konsum, nie nur der Block daneben
const VULKAN_FEHLT = [
    ["hulmeHoehe", "Lobus-Höhe (Hulme 1974)", "hulmeHoehe"],
    ["lobusProfil", "Lobus-Profil (Hulme 1974)", "lobusProfil"],
    ["bruchGroesse", "Bruchgröße (Turcotte 1986)", "bruchGroesse"],
    ["voronoi2", "Platten der Kruste (Bai & Pollard 2000)", "voronoi2"],
    ["planck", "Planck × CIE 1931 (Glut-Spektrum)", "glut"],
];
function vulkanLiest(GK, f, leser) {
    if (typeof GK[f] === "function") return true;
    const V = GK.VULKAN;
    if (!(V && typeof V[f] === "function" && typeof V[leser] === "function")) return false;
    const echt = V[leser];
    let n = 0;
    V[leser] = function () {
        n++;
        return echt.apply(this, arguments);
    };
    try {
        GK.lava(1500, false, 20, { stein: { rho: 2650, c: 790, tSchmelz: 1500 } }, 10);
        GK.lavaLobus(0.1, 0.05, 0.5, 0.37);
    } finally {
        V[leser] = echt;
    }
    return n > 0;
}
function vulkanGesetze(quelle, GK) {
    const S = require("./entwurf-saug.cjs");
    const frist = Date.now() + S.BLOCK_MS;
    const { ctx, K } = S.blockKontext(S.kernBlock(quelle), [], 3000);
    const p = Object.assign(S.parameterP(K.PARAMETER), { T_luft: 20 }); // die Luft des Kern-Selbsttests (lavaGegenHon)
    const st = { stein: { rho: 2650, c: 790, tSchmelz: 1500 } }; // die Zeile stein des Kern-Selbsttests
    const ruf = (a, t) => ((ctx.__a = p), (ctx.__t = t), S.imBlock(ctx, a, frist, a));
    const zeiten = (n) => Array.from({ length: n }, (_, i) => 10 ** ((Math.log10(86400) * (i + 1)) / n)); // 1 s … 24 h, log
    const haut = (t) => GK.lava(t, false, 20, st, 10); // Decke 10 m: die halbe Decke deckelt die Kruste binnen 24 h nie
    const Y0 = ruf("glut(__a, __t)[3]", p.T_eruption); // die volle Glut: der Ausbruch (Helz & Thornber 1987), im Kern `LAVA.ausbruch`
    const ende = () => {
        let a = 0,
            b = 86400;
        for (let i = 0; i < 40; i++) {
            const m = (a + b) / 2;
            if (ruf("oberflaechenTemp(__a, __t)", m) > 525) a = m;
            else b = m;
        }
        return (a + b) / 2;
    };
    // der Prüfpunkt des Briefs von C8: t = 1500 s, Entwurf gegen Kern in EINER Zahl je Gesetz
    const T = 1500;
    const am = (e, k, f) => `t = ${T} s: Entwurf ${f(e)} ↔ Kern ${f(k)}`;
    const zahl = (s) => (v) => v.toFixed(s);
    // die Glut-Farbe des Entwurfs (lineares sRGB, auf G = 1) bei 900 · 1100 · 1400 K — die Farbe je Temperatur, die der Kern nicht trägt
    const farbe = () =>
        [900, 1100, 1400]
            .map((K) => {
                const c = ruf("glut(__a, __t)", K - 273.15);
                return K + " K rgb " + [c[0], c[1], c[2]].map((v) => (v / c[1]).toFixed(3)).join("/");
            })
            .join(" · ");
    const gesetze = [
        {
            name: "Krustendicke m (krusteDicke ↔ lava.kruste)",
            punkte: (n) => zeiten(n).map((t) => Math.abs(ruf("krusteDicke(__a, __t)", t) - haut(t).kruste)),
            am: () => am(ruf("krusteDicke(__a, __t)", T), haut(T).kruste, zahl(4)),
        },
        {
            name: "Haut °C (oberflaechenTemp ↔ lava.temperatur)",
            punkte: (n) => zeiten(n).map((t) => Math.abs(ruf("oberflaechenTemp(__a, __t)", t) - haut(t).temperatur)),
            am: () => am(ruf("oberflaechenTemp(__a, __t)", T), haut(T).temperatur, zahl(1)),
        },
        {
            name: "Glut 0…1 (glut·Y/Y(t0) ↔ lava.glut)",
            punkte: (n) => zeiten(n).map((t) => Math.abs(ruf("glut(__a, oberflaechenTemp(__a, __t))[3]", t) / Y0 - haut(t).glut)),
            am: () => am(ruf("glut(__a, oberflaechenTemp(__a, __t))[3]", T) / Y0, haut(T).glut, zahl(4)) + " · Farbe des Entwurfs " + farbe() + " (Kern: glutAus liest VULKAN.glut, die Farbe malt der Schirm)",
        },
        { name: "Glut-Ende s, Draper 525 °C (Bisektion der Haut ↔ lavaGlutEnde)", punkte: () => [Math.abs(ende() - GK.lavaGlutEnde(20, st))], am: () => `Entwurf ${ende().toFixed(1)} s ↔ Kern ${GK.lavaGlutEnde(20, st).toFixed(1)} s` },
    ];
    const orte = new Map(S.funktionen(quelle).map((f) => [f.name, f.zeile]));
    for (const [f, name, leser] of VULKAN_FEHLT)
        if (orte.has(f) && !vulkanLiest(GK, f, leser)) gesetze.push({ name, fehlt: `FEHLT im Kern — Entwurf ${f} Z. ${orte.get(f)}` });
    return gesetze;
}
const GEGENSTAND = { moos: moosGesetze, motorrad: motorradGesetze, vulkan: vulkanGesetze };
// der Kern je Gegenstand: das Moos rechnet der Gelände-Kern, das Motorrad der Fahrzeug-Kern (mit THREE wie im Studio)
function kernFahrzeug() {
    return require(path.join(WURZEL, "scripts", "lib", "welt-boot.cjs")).studioKern("vehicle-core.js", "__vehicleCore");
}
// (rein bis auf das Lesen) der Abgleich: je Gesetz { name, punkte, gleich, max } und das Urteil n von m
function abgleich(gegenstand, quelle, GK, n = 100) {
    const saug = require("./entwurf-saug.cjs");
    // (A95) der Gegenstand mit Hand-Eintrag zuerst: sein Gesetz gegen die Kern-Funktion anderen Namens (vulkan: krusteDicke ↔ lava)
    const bau = GEGENSTAND[gegenstand];
    // (A74) EIN allgemeiner Weg, mit und ohne Block: das gehobene Blatt (entwurf saug --heben) je Funktion gegen ihren Zwilling im Kern
    // (nur Kerne, die „entwurf/<g>“ nennen), die Argumente aus der Rufstelle oder der Signatur des Entwurfs — keine Hand-Funktion
    if (!bau || !GK) return saug.abgleichBlatt(gegenstand, n, { quelle });
    const gesetze = bau(quelle, GK).map((g) => {
        if (g.fehlt) return { name: g.name, punkte: 0, gleich: 0, max: NaN, fehlt: g.fehlt };
        ERSTE.wo = "";
        let a;
        try {
            a = g.punkte(n);
        } catch (e) {
            return { name: g.name, punkte: 0, gleich: 0, max: Infinity, grund: e.message };
        }
        if (ERSTE.wo) console.log("  erstes abweichendes Stück in " + g.name + ": " + ERSTE.wo);
        const max = a.reduce((m, x) => (x > m || x !== x ? x : m), 0);
        return { name: g.name, punkte: a.length, gleich: a.filter((x) => x <= SCHWELLE).length, max, ...(g.am ? { erste: g.am() } : {}) };
    });
    // gleich heißt: an JEDEM Punkt des Gesetzes gleich — die Punkte stellt das Gesetz (motorrad: 5 Gattungen × 5 Kulturen = 25), nicht n
    return { gesetze, gleich: gesetze.filter((g) => g.punkte > 0 && g.gleich === g.punkte).length, von: gesetze.length, fehlt: gesetze.filter((g) => g.fehlt).length };
}

// der Kern in node in der Reihe des Manifests (samen-core.js lädt vor gelaende-core.js), nur die reinen Kerne davor
function kern() {
    const kerne = JSON.parse(fs.readFileSync(path.join(WURZEL, "cores.manifest.json"), "utf8"));
    const reihe = [];
    for (const k of kerne) for (const s of k.scripts) reihe.push(s);
    const bis = reihe.indexOf("gelaende-core.js");
    if (bis < 0) throw new Error("entwurf-abgleich: gelaende-core.js fehlt im Manifest");
    if (reihe.indexOf("samen-core.js") > bis) throw new Error("entwurf-abgleich: samen-core.js lädt nach gelaende-core.js");
    require(path.join(WURZEL, "samen-core.js"));
    require(path.join(WURZEL, "gelaende-core.js"));
    return globalThis.__gelaendeCore;
}

if (require.main === module) {
    const argv = process.argv.slice(2);
    const g = argv[0] || "moos";
    const vi = argv.indexOf("--von");
    const pi = argv.indexOf("--punkte");
    const datei = vi >= 0 ? argv[vi + 1] : path.join(WURZEL, "artifacts", "entwurf", g, "index.html");
    const n = pi >= 0 ? Number(argv[pi + 1]) : 100;
    const quelle = fs.readFileSync(datei, "utf8");
    const zeile = (x) => x.fehlt ? `FEHLT ${x.name}: ${x.fehlt}` : `${x.punkte && x.gleich === x.punkte ? "GLEICH" : "ABWEICHT"} ${x.name}${x.kname && x.kname !== x.name ? " ↔ " + x.kname : ""}: ${x.gleich}/${x.punkte} Punkte, größte Abweichung ${x.max == null ? "—" : x.max.toExponential(2)}${x.grund || x.fehler || x.erste ? " — " + (x.grund || x.fehler || x.erste) : ""}`; // prettier-ignore
    const r = abgleich(g, quelle, GEGENSTAND[g] ? (g === "motorrad" ? kernFahrzeug() : kern()) : null, n);
    if (r.fehlt) console.log(`FEHLT ${g}: ${r.fehlt} Gesetze des Entwurfs trägt der Kern nicht (Leser: Zeile C8)`);
    for (const x of r.gesetze) console.log(zeile(x));
    for (const d of DATEN) console.log("DATEN (Preset, kein Gesetz) " + d);
    console.log(`ABGLEICH ${g}: ${r.gleich} von ${r.von} Gesetzen zahlengleich an ${n} Punkten (${path.relative(WURZEL, datei)})${r.hand === 0 ? " · allgemein, ohne Hand-Funktion" + (r.ohneZwilling ? ", " + r.ohneZwilling + " reine ohne Zwilling" : "") : " · Hand-Funktion"}`); // prettier-ignore
    // derselbe Gegenstand auf dem allgemeinen Weg, mit und ohne Block
    if (GEGENSTAND[g]) {
        // derselbe Gegenstand auf dem allgemeinen Weg: was die Hand-Funktion noch traegt, steht hier als Luecke beim Namen
        const A = require("./entwurf-saug.cjs").abgleichBlatt(g, n, { quelle });
        for (const x of A.gesetze) console.log("  allgemein " + zeile(x));
        console.log(`  ALLGEMEIN ${g}: ${A.gleich} von ${A.von} Funktionen zahlengleich (Hand: ${r.gleich} von ${r.von})`);
    }
    let nerv = true;
    if (g === "motorrad") {
        // der Selbsttest des Nervs (einspurLageHaelt, Cossalter 2006 φ = atan(a/g) ± 15 %): aufrecht im Bogen von 5 m/s² feuert,
        // die Lage des Gesetzes schweigt, unter 3° Soll schweigt er immer
        const VC = kernFahrzeug(), a = 5; // prettier-ignore
        const feuert = VC.einspurLageHaelt(0, a, 9.81), still = VC.einspurLageHaelt(-Math.atan(a / 9.81), a, 9.81), klein = VC.einspurLageHaelt(0, 0.3, 9.81); // prettier-ignore
        nerv = !!feuert && !still && !klein;
        console.log(`${nerv ? "NERV" : "NERV TAUB"} einspurLageHaelt: provoziert ${feuert ? "feuert („" + feuert + "“)" : "SCHWEIGT"} · im Gesetz ${still ? "FEUERT" : "still"} · unter 3° ${klein ? "FEUERT" : "still"}`); // prettier-ignore
        // der Selbsttest der Haut (einspurHautHaelt, Lehre Bodenfreiheit / Rad-Ø, fail unter 0,182): jede Gattung × Kultur im Gesetz
        // schweigt, die um 0,12 m gesenkte Haut feuert
        const laut = [];
        let prov = null;
        const M = VC.materials();
        for (const id of Object.keys(VC.PRESETS).filter((k) => VC.PRESETS[k].fx && VC.PRESETS[k].fx.einspur)) {
            const P = VC.einspurForm(Object.assign({}, VC.DEFAULT_P, VC.BASE_P, VC.PRESETS[id].s, VC.PRESETS[id].fx)), D = VC.einspurAbleiten(P); // prettier-ignore
            for (const ku of Object.keys(VC.EINSPUR_KULTUR)) {
                const minY = new THREE.Box3().setFromObject(VC.einspurHaut(D, P, VC.EINSPUR_KULTUR[ku], M, M.paint)).min.y;
                const b = VC.einspurHautHaelt(minY, P);
                if (b) laut.push(id + "/" + ku + ": " + b);
                prov = prov || VC.einspurHautHaelt(minY - 0.12, P);
            }
        }
        const haut = !!prov && laut.length === 0;
        nerv = nerv && haut;
        console.log(`${haut ? "NERV" : "NERV TAUB"} einspurHautHaelt: provoziert ${prov ? "feuert („" + prov + "“)" : "SCHWEIGT"} · im Gesetz ${laut.length ? "FEUERT " + laut.join(" · ") : "still in allen Gattungen und Kulturen"}`); // prettier-ignore
        // der Selbsttest der Keil-Kanzel (einspurKeilHaelt, B23a): jede Vollverkleidung im Gesetz schweigt, die um 0,15 m gesenkte Unterkante feuert
        const lautK = [];
        let provK = null;
        for (const id of Object.keys(VC.PRESETS).filter((k) => VC.PRESETS[k].fx && VC.PRESETS[k].fx.einspur && VC.PRESETS[k].fx.verk === "voll")) {
            const P = VC.einspurForm(Object.assign({}, VC.DEFAULT_P, VC.BASE_P, VC.PRESETS[id].s, VC.PRESETS[id].fx)), D = VC.einspurAbleiten(P); // prettier-ignore
            const Q = VC.einspurKeil(D, P), b = VC.einspurKeilHaelt(Q, D); // prettier-ignore
            if (b) lautK.push(id + ": " + b);
            provK = provK || VC.einspurKeilHaelt(Object.assign({}, Q, { yBotR: Q.yBotR - 0.15, yBotN: Q.yBotN - 0.15 }), D);
        }
        const keil = !!provK && lautK.length === 0;
        nerv = nerv && keil;
        console.log(`${keil ? "NERV" : "NERV TAUB"} einspurKeilHaelt: provoziert ${provK ? "feuert („" + provK + "“)" : "SCHWEIGT"} · im Gesetz ${lautK.length ? "FEUERT " + lautK.join(" · ") : "still in allen Vollverkleidungen"}`); // prettier-ignore
        // der Selbsttest des Antriebs (einspurAntriebHaelt, A76b, BENCHMARK des Entwurfs ≥ 4 mm): jede Gattung × Kultur im Gesetz
        // schweigt, die gespiegelte Kette (Topf auf ihrer Seite) feuert
        const lautA = [];
        let provA = null;
        for (const id of Object.keys(VC.PRESETS).filter((k) => VC.PRESETS[k].fx && VC.PRESETS[k].fx.einspur)) {
            const P = VC.einspurForm(Object.assign({}, VC.DEFAULT_P, VC.BASE_P, VC.PRESETS[id].s, VC.PRESETS[id].fx)), D = VC.einspurAbleiten(P); // prettier-ignore
            for (const ku of Object.keys(VC.EINSPUR_KULTUR)) {
                const K = VC.EINSPUR_KULTUR[ku], LN = VC.einspurBahnen(P, K); // prettier-ignore
                const A = VC.einspurAntrieb(D, P, K, LN, [D.mx + 0.15, D.motorY + 0.1], D.motorY);
                const b = VC.einspurAntriebHaelt(A, LN);
                if (b) lautA.push(id + "/" + ku + ": " + b);
                provA = provA || VC.einspurAntriebHaelt(A, Object.assign({}, LN, { zc: -LN.zc }));
            }
        }
        const antrieb = !!provA && lautA.length === 0;
        nerv = nerv && antrieb;
        console.log(`${antrieb ? "NERV" : "NERV TAUB"} einspurAntriebHaelt: provoziert ${provA ? "feuert („" + provA + "“)" : "SCHWEIGT"} · im Gesetz ${lautA.length ? "FEUERT " + lautA.join(" · ") : "still in allen Gattungen und Kulturen"}`); // prettier-ignore
    }
    process.exitCode = r.gleich === r.von && nerv ? 0 : 1;
    if (process.exitCode) console.log(`ABSAGE: ${g} ${r.gleich} von ${r.von} zahlengleich${nerv ? "" : ", ein Nerv taub"} — abweichend: ${r.gesetze.filter((x) => !(x.punkte && x.gleich === x.punkte)).map((x) => x.name).join(", ")}`); // prettier-ignore
}

module.exports = { abgleich, jsFunktion, jsZeile, glslBlock, glslKanal, GEGENSTAND, SCHWELLE };
