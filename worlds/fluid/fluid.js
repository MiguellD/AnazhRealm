// W12 Phase 2 — Strom-Welt: das erste lebendige Portal-Ziel. Eine fremde
// Engine (three-fluid-fx 0.1.0, ein 2D-Stable-Fluids-Solver) auf modernem
// Three.js 0.183.2 — beides in lib/ gebündelt. Die Heimat-Welt läuft auf
// Three.js r134; diese Welt bringt ihre eigene, neuere Engine mit. Das ist
// das W12-Vision-Wort: ein Tor führt in eine Welt mit anderer Engine.
//
// Anzeige nach dem offiziellen three-fluid-fx-Beispiel: die densityTexture
// trägt das Dichtefeld im .b-Kanal. Ein Auto-Strom hält die Welt in
// Bewegung; das DSL-Wort (wort, über die Brücke der Hülle) regelt die Lebhaftigkeit und wirft
// Splat-Ausbrüche ein, damit Befehle SICHTBAR treffen.
import * as THREE from "./lib/three.module.min.js";
import {
    FluidSimulation,
    attachPointerSplats,
    FullscreenPass,
    FULLSCREEN_VERTEX,
} from "./lib/three-fluid-fx.es.js";

const hudLine = document.getElementById("hud-line");
function showFallback(text) {
    if (hudLine) hudLine.textContent = text;
}

let renderer = null;
let fluid = null;
let display = null;
// DIE ERKLÄRUNG DES STROMS (huelle3 7.12., Schöpfer: „welche regler nur in gewissen studios definiert … heben wir alle aufs selbe
// niveau“): die Strom-Welt erklärt sich mit `AnazhHuelle.studio()` wie jedes Studio. Ihr Zeichner bleibt ihr eigener (three r183 +
// three-fluid-fx — das Tor führt in eine Welt mit anderer Engine, W12), die Regler fallen aus diesen Zeilen; bis hier regelte nur
// das DSL-Wort die Lebhaftigkeit, die Seite trug keinen Regler. Band: Stam 1999, Stable Fluids — Dissipation je Schritt d^(dt·60).
const W = { energie: 0.5, verblassen: 0.98, wucht: 8 };
const PARAMS = [
    { id: "energie", lab: "Lebhaftigkeit", min: 0, max: 1, step: 0.01, def: 0.5, grp: "STROM", law: "Wirbel 0,5 + 3,4·e · eine Quelle alle 0,32 − 0,26·e s · Wucht 0,2 + 1,1·e" },
    { id: "verblassen", lab: "Verblassen je Schritt", min: 0.9, max: 1, step: 0.001, def: 0.98, grp: "STROM", law: "Dichte × d^(dt·60) (Stam 1999, Stable Fluids)" },
    { id: "wucht", lab: "Wucht der Hand", min: 1, max: 20, step: 0.5, def: 8, grp: "STROM", law: "die Kraft eines Splats der Maus" },
];

// Die Fluid-Engine braucht WebGL2 + HalfFloat-FBOs. Schlägt das fehl (z. B.
// ein Software-Renderer ohne HalfFloat), degradiert die Welt anmutig statt
// die Seite zu brechen — der Handshake unten läuft trotzdem.
try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    document.body.insertBefore(renderer.domElement, document.body.firstChild);

    fluid = new FluidSimulation(renderer, {
        profile: "balanced",
        splatForce: W.wucht,
        curlStrength: 1.8,
        densityDissipation: W.verblassen,
        reflectWalls: false,
    });
    attachPointerSplats(renderer.domElement, fluid);

    // Anzeige: das Dichtefeld (densityTexture, Skalar im .b-Kanal) gefärbt —
    // ruhig blau, wild magenta (die Strömungs-Geschwindigkeit verschiebt den
    // Ton). Über einem Backdrop, den der DSL-Op skybox_color tönen kann.
    display = new FullscreenPass(
        new THREE.ShaderMaterial({
            vertexShader: FULLSCREEN_VERTEX,
            fragmentShader: [
                "precision highp float;",
                "varying vec2 vUv;",
                "uniform sampler2D tFluid;",
                "uniform sampler2D tVel;",
                "uniform vec3 uBackdrop;",
                // DAS LICHT DER ZEILE (huelle11): uHell = das ganze Licht des Wetters (phyto-core WX_LICHT sockel + sonne·sun) ×
                // die Helligkeit des Himmels an der Uhr (welt-licht tagAchse.hell); uGrau = das Ergrauen der Decke (himmelGrau·grey)
                "uniform float uHell;",
                "uniform float uGrau;",
                "void main() {",
                "  float density = texture2D(tFluid, vUv).b;",
                "  vec2 vel = texture2D(tVel, vUv).xy;",
                "  float speed = clamp(length(vel), 0.0, 1.0);",
                "  vec3 calm = vec3(0.22, 0.66, 1.0);",
                "  vec3 wild = vec3(1.0, 0.40, 0.82);",
                "  vec3 ink = mix(calm, wild, speed) * density;",
                "  vec3 col = uBackdrop + ink * 1.3 + ink * density * 0.6;",
                "  float y = dot(col, vec3(0.2126, 0.7152, 0.0722));",
                "  col = mix(col, vec3(y), uGrau) * uHell;",
                "  gl_FragColor = vec4(col, 1.0);",
                "}",
            ].join("\n"),
            uniforms: {
                tFluid: { value: fluid.densityTexture },
                tVel: { value: fluid.velocityTexture },
                uBackdrop: { value: new THREE.Color(0.03, 0.045, 0.09) },
                uHell: { value: 1 },
                uGrau: { value: 0 },
            },
        })
    );
} catch (err) {
    showFallback("Strom-Welt: die Fluid-Engine konnte nicht starten (WebGL2 nötig). " + (err && err.message));
}

function resize() {
    if (!renderer || !fluid) return;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    renderer.setSize(w, h, false);
    fluid.resize(w, h);
}
window.addEventListener("resize", resize);
resize();

// DIE ZEILE DER BÜHNE (huelle11 8.12., Schöpfer 7.12. ≈ 22:20: „heben wir alle aufs selbe niveau“): Wasser liegt in der Welt unter
// Licht, Regen und Wind — der Strom liest Uhr und Wetter der Welt über die Hülle (`zeileFach`, der Wirt Leinwand):
//   Licht  das ganze Licht des Worts (phyto-core WX_LICHT) × die Helligkeit des Himmels an der Uhr (welt-licht tagAchse.hell), die
//          Decke ergraut die Farbe (himmelGrau·grey)
//   Wind   die Drift der Oberfläche in Windrichtung: Wu 1975 (J. Phys. Oceanogr. 5) — die Oberflächen-Strömung trägt ≈ 3,5 % der
//          Windgeschwindigkeit; die Wind-Spalte der Zeile (0 … 1) skaliert den Stoß, die Richtung streut nach Tessendorf 2001
//          (Simulating Ocean Water: das Spektrum wächst mit cos²θ zur Windrichtung, quer zum Wind nichts)
//   Regen  Tropfen als kleine Stöße mit Ring-Impuls, ihre Rate ∝ der Regen-Spalte (Marshall & Palmer 1948: die Zahl der Tropfen
//          wächst mit der Regenrate, N0 = 8 000 m⁻³ mm⁻¹ — im Schirm eine Rate je Sekunde)
// Bis huelle11 stand der Strom ohne Zeile („der Strom hat keinen Himmel“).
const ZEILE_STROM = { driftAnteil: 0.035, windStoss: 28, tropfenJeS: 70, tropfenRadius: 6e-5, tropfenStoss: 0.9 };
const ZEILE = { wind: 0, regen: 0, richtung: 0.35 };
let tropfenUhr = 0;
function zeileBei(s) {
    ZEILE.wind = s.wetter.wind;
    ZEILE.regen = s.wetter.rain;
    if (!display) return;
    display.material.uniforms.uHell.value = s.wetter.licht * s.uhr.hell;
    display.material.uniforms.uGrau.value = s.wetter.grau;
}
// je Bild: der Wind schiebt die Fläche (drei Stöße über die Breite, gestreut um die Windrichtung mit cos²θ), der Regen fällt
function zeileTakt(dt) {
    if (!fluid) return;
    const Z = ZEILE_STROM;
    if (ZEILE.wind > 0.001) {
        const f = ZEILE.wind * Z.windStoss * Z.driftAnteil;
        for (let i = 0; i < 3; i++) {
            let th;
            do th = (Math.random() - 0.5) * Math.PI; while (Math.random() > Math.cos(th) ** 2); // cos²θ zur Windrichtung
            const a = ZEILE.richtung + th;
            fluid.addSplat(Math.random(), Math.random(), Math.cos(a) * f, Math.sin(a) * f);
        }
    }
    tropfenUhr += dt * ZEILE.regen * Z.tropfenJeS;
    for (let n = 0; tropfenUhr >= 1 && n < 12; n++, tropfenUhr -= 1) {
        const [x, y] = [Math.random(), Math.random()];
        for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2;
            fluid.addSplat(x, y, Math.cos(a) * Z.tropfenStoss, Math.sin(a) * Z.tropfenStoss, { radius: Z.tropfenRadius });
        }
    }
    if (tropfenUhr > 1) tropfenUhr = 0;
}

// der Kasten: die Regler aus PARAMS am eigenen Zeichner (`buehne`), je Zug sofort am Solver
const STUDIO = window.AnazhHuelle.studio({
    welt: "fluid",
    buehne: { renderer },
    // die Zeile der Bühne (huelle11, `zeileFach`): Uhr und Wetter → Licht, Wind und Regen auf der Fläche (`zeileBei`)
    zeile: {
        liest: ["uhr", "wetter"],
        bei: zeileBei,
        ohne: { jahr: "der Strom ist Tinte ohne Wasserkörper: das Jahr wirkt auf Wasser als Eis (gelaende-core eisDicke an Säule, Salz und Stoff des Wirts) — die Fläche trägt keine Säule" },
    },
    parameter: PARAMS,
    regler: {
        ort: document.getElementById("regler"),
        werte: W,
        ruheMs: 0,
        bei: () => {
            if (!fluid) return;
            fluid.densityDissipation = W.verblassen;
            fluid.splatForce = W.wucht;
        },
    },
});

// Ein sichtbarer Splat-Ausbruch — DSL-Wörter sollen den Strom SICHTBAR
// treffen, nicht nur einen Parameter setzen. addSplat injiziert Dichte
// (Tinte) + einen Geschwindigkeits-Stoß.
function burst(count, force) {
    if (!fluid) return;
    for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        fluid.addSplat(Math.random(), Math.random(), Math.cos(a) * force, Math.sin(a) * force);
    }
}

// Auto-Strom: eine wandernde Quelle splattet fortlaufend Tinte — die Welt
// lebt auch ohne Cursor. Die Lebhaftigkeit regelt Tempo + Wucht.
let phase = 0;
function autoSplat(dt) {
    if (!fluid) return;
    phase += dt * (0.6 + W.energie * 2.6);
    const x = 0.5 + Math.cos(phase) * 0.34;
    const y = 0.5 + Math.sin(phase * 1.27) * 0.34;
    const f = 0.2 + W.energie * 1.1;
    fluid.addSplat(x, y, Math.cos(phase * 2.3) * f, Math.sin(phase * 1.9) * f);
}

let last = performance.now();
let splatTimer = 0;
function frame(now) {
    if (renderer && fluid && display) {
        const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
        last = now;
        fluid.curlStrength = 0.5 + W.energie * 3.4;
        // Auto-Splats: häufiger bei hoher Lebhaftigkeit.
        splatTimer += dt;
        const interval = 0.32 - W.energie * 0.26;
        let guard = 0;
        while (splatTimer >= interval && guard++ < 8) {
            splatTimer -= interval;
            autoSplat(dt);
        }
        zeileTakt(dt);
        try {
            fluid.step(dt);
            display.material.uniforms.tFluid.value = fluid.densityTexture;
            display.material.uniforms.tVel.value = fluid.velocityTexture;
            display.render(renderer, null);
        } catch (err) {
            showFallback("Strom-Welt: Render-Fehler — " + (err && err.message));
            renderer.setAnimationLoop(null);
            renderer = null;
        }
    }
}
// der Takt am Renderer (nie ein eigenes requestAnimationFrame): der Modul-Lauf der Hülle (A120) hält den alten Takt mit seiner Bühne an
if (renderer && fluid && display) renderer.setAnimationLoop(frame);

// --- W12 Phase 2 — DSL-Brücke: die Heimat-Welt reicht Befehle herein. ---
// three-fluid-fx kennt AnazhRealm nicht; die Übersetzung von DSL-Wörtern in
// Strom-Verhalten ist Bibliotheks-Code (der Adapter), nicht Engine-Code.
function setEnergy(e) {
    W.energie = Math.max(0, Math.min(1, e));
    if (STUDIO.regler) STUDIO.regler.sync();
}

// W12 Phase 3 — der Rückkanal: ein Welt-Ereignis an die Heimat-Welt melden (die Brücke der Hülle, unten).
// Die Heimat schreibt es als Erinnerung ins Journal (sie führt es nicht aus).
let bruecke = null;
function sendEvent(text) {
    if (bruecke) bruecke.ereignis(text);
}

function applyBackdrop(arg) {
    if (!display) return;
    const m = /^#?([0-9a-fA-F]{6})$/.exec(String(arg == null ? "" : arg).trim());
    if (!m) return;
    const n = parseInt(m[1], 16);
    display.material.uniforms.uBackdrop.value.setRGB(
        (((n >> 16) & 255) / 255) * 0.45,
        (((n >> 8) & 255) / 255) * 0.45,
        ((n & 255) / 255) * 0.45
    );
}

// Kern-Ops (weather, skybox_color) + welt-eigene Wörter (sturm, ruhe,
// set_turbulence) — das per-Welt-Vokabular, das der Manifest deklariert.
// Jedes Wort regelt die Lebhaftigkeit UND wirft einen sichtbaren Ausbruch ein. Das
// Programm (chain, Einzelwort) zerlegt die Brücke der Hülle; hier das Wort.
function wort(op, args) {
    const program = [op].concat(args);
    if (op === "skybox_color") {
        applyBackdrop(program[1]);
        sendEvent("Der Hintergrund der Strom-Welt nahm einen neuen Ton an.");
    } else if (op === "weather") {
        const rainy = String(program[1]) === "rainy";
        setEnergy(rainy ? 0.16 : 0.66);
        burst(rainy ? 8 : 18, rainy ? 0.5 : 1.3);
        sendEvent(rainy ? "Über der Strom-Welt zog Regen auf." : "Die Strom-Welt klarte auf.");
    } else if (op === "sturm") {
        setEnergy(1);
        burst(44, 2.6);
        sendEvent("Ein Sturm fuhr durch die Strom-Welt.");
    } else if (op === "ruhe") {
        setEnergy(0.05);
        sendEvent("Die Strömung der Strom-Welt kam zur Ruhe.");
    } else if (op === "set_turbulence") {
        const t = Number(program[1]);
        if (Number.isFinite(t)) {
            setEnergy(t);
            burst(10 + Math.round(t * 34), 0.6 + t * 2.2);
            sendEvent("Die Turbulenz der Strom-Welt wurde neu gestimmt.");
        }
    } else if (op === "flut") {
        // W12 Phase 3 — ein welt-eigenes Wort, das NUR im manifest.json der
        // Strom-Welt steht, nicht im Registry-Literal. Der Beweis der nativen
        // Stufe: die Heimat lernt „flut" von der Welt selbst.
        setEnergy(0.92);
        burst(60, 3.2);
        sendEvent("Eine Flut brach über die Strom-Welt herein.");
    }
}

// --- Die Brücke zur Heimat: die der Hülle (../huelle/huelle.js, K41) ---
// Die native Manifest-Stufe: die Hülle liest ./manifest.json und meldet dsl + label im ready — die Heimat lernt das
// Vokabular (inkl. „flut", das NICHT im Registry-Literal steht) von der Welt selbst. Esc bringt heim.
bruecke = window.AnazhHuelle.bruecke({
    welt: "fluid",
    // DER TAUSCH (studio 6, 6.12., huelle `tausch`): die Strom-Welt liest keinen Kern (ihr Samen-Kern trägt nur die Hülle, und die
    // liest ihn beim Würfeln am Namensraum) — ein neuer Kern steht, die Seite bleibt, wie sie ist, und lädt nicht
    tausch: () => {},
    // DAS ZIEL-BILD (D8): das Feld malt sich selbst als Panorama — anderthalb Sekunden Strom aus der wandernden Quelle (wie der
    // Auto-Strom), dann das Bild des Felds, um die Öffnung gelegt; die Tor-Membran der Heimat zeigt es
    panorama: () => ({
        bild: (ctx, w, h) => {
            if (!renderer || !fluid || !display) throw new Error("die Strom-Welt hat kein Feld (WebGL2 + HalfFloat fehlen)");
            renderer.setSize(w, h, false);
            for (let i = 0; i < 90; i++) {
                if (i % 12 === 0) autoSplat(0.2);
                fluid.step(1 / 60);
            }
            display.material.uniforms.tFluid.value = fluid.densityTexture;
            display.material.uniforms.tVel.value = fluid.velocityTexture;
            display.render(renderer, null);
            ctx.drawImage(renderer.domElement, 0, 0, w, h);
        },
    }),
    manifest: true,
    wort,
    enter: (avatar) => {
        const name = typeof avatar.name === "string" && avatar.name ? avatar.name : "Reisender";
        const el = document.getElementById("avatar-name");
        // W13 V2 — der Vibe-Pass trägt die Identität des Reisenden mit.
        if (el) el.textContent = avatar.fingerprint ? name + " · " + avatar.fingerprint : name;
    },
});
