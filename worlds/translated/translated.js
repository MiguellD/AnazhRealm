// KI-Übersetzer Phase 2 — der generische Translated-World-Renderer.
//
// Eine übersetzte Welt hat keine eigene Engine. Sie kommt als deklarative
// SZENE — Daten, kein Code — durch den enter-Handshake der Heimat-Welt.
// Dieser hand-geschriebene, vertrauenswürdige Renderer baut JEDE solche
// Szene auf. Die Sicherheit liegt darin, dass hier NIE LLM-Code läuft: nur
// eine gedeckelte, deklarative Beschreibung wird gerendert. Eine Welt,
// ausgedrückt in einer Sprache, die AnazhRealm selbst rendert — die
// Bibliothek von Alexandria, die nicht brennt.
//
// DIE BÜHNE DER WELT (E2 Teil 4, „translated zieht auf die Bühne“): die übersetzte Welt zeichnet auf der EINEN Bühne der Hülle
// (`AnazhHuelle.buehne`: three r184 WebGPU, das Licht der Welt an ihrer Uhr, ihr Himmel als Grund, die Belichtung und die
// Tonkurve der Welt; im Tor nimmt die Bühne Himmel, Uhr und Saat der Heimat). Was die Szene an Werk zeigt — ihre Formen und ihre
// Anordnung, ihr Boden, ihre Teilchen — ist das Werk auf der Bühne. Es fielen als Zwillinge der Welt: der gemalte Verlaufs-Himmel
// (`sky`, die Kugel und der Hintergrund), die eigene Sonne mit Hemisphären-Licht (`light`), der Nebel (`fog`) und mit ihnen die
// Wirkungen der Wörter auf Himmel, Nebel und Licht (`dslEffects.sky` · `fogShift` · `lightShift`, der Licht-Puls des
// unbekannten Worts) — die Welt trägt EINEN Himmel und EIN Licht; ein Wort antwortet am Werk (die Teilchen, der Puls der
// Formen). Bis hier zeichnete sie auf ihrem eigenen r130 unter einem Licht, das die Welt nie zeigt.
(() => {
    "use strict";
    const hudLine = document.getElementById("hud-line");
    function showFallback(text) {
        if (hudLine) hudLine.textContent = text;
    }
    // W12 Phase 3 — der Rückkanal: ein Welt-Ereignis an die Heimat melden.
    function sendEvent(text) {
        if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: "event", text: String(text) }, "*");
        }
    }
    if (typeof THREE === "undefined" || !window.AnazhHuelle) {
        showFallback("Übersetzte Welt: die Engine der Welt konnte nicht laden.");
        return;
    }

    // --- Defensive Helfer (Defense in Depth: die Heimat sanitiert die Szene
    //     bereits, der Renderer prüft jeden Wert nochmals). ---
    function hex(v, fallback) {
        const m = /^#?([0-9a-fA-F]{6})$/.exec(String(v == null ? "" : v).trim());
        return m ? "#" + m[1].toLowerCase() : fallback;
    }
    function num(v, lo, hi, fb) {
        const n = Number(v);
        return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fb;
    }
    const SHAPES = ["box", "sphere", "cone", "cylinder", "torus", "octahedron"];
    const GROUND = ["flat", "hills", "water", "void"];
    const AMBIENT = ["none", "snow", "embers", "motes", "rain"];

    // Liest die rohe Szene in eine sichere interne Form (alle Felder gefüllt). Himmel, Nebel und Licht der Szene liest sie nicht
    // mehr: die Bühne der Welt trägt sie (oben).
    function readScene(raw) {
        const s = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
        const ground = s.ground && typeof s.ground === "object" ? s.ground : {};
        const ambient = s.ambient && typeof s.ambient === "object" ? s.ambient : {};
        const objects = [];
        if (Array.isArray(s.objects)) {
            for (const o of s.objects) {
                if (!o || typeof o !== "object") continue;
                objects.push({
                    shape: SHAPES.indexOf(o.shape) >= 0 ? o.shape : "box",
                    color: hex(o.color, "#8a6a3a"),
                    count: Math.round(num(o.count, 1, 140, 12)),
                    area: num(o.area, 3, 130, 40),
                    size: num(o.size, 0.2, 14, 2),
                    height: num(o.height, -25, 45, 0),
                    spin: o.spin === true,
                    float: o.float === true,
                });
                if (objects.length >= 14) break;
            }
        }
        const dslEffects = {};
        if (s.dslEffects && typeof s.dslEffects === "object") {
            for (const op of Object.keys(s.dslEffects)) {
                const e = s.dslEffects[op];
                if (!e || typeof e !== "object") continue;
                dslEffects[op] = { burst: Math.round(num(e.burst, 0, 50, 0)) };
            }
        }
        return {
            ground: {
                color: hex(ground.color, "#3a6a3a"),
                style: GROUND.indexOf(ground.style) >= 0 ? ground.style : "flat",
            },
            objects: objects,
            ambient: {
                kind: AMBIENT.indexOf(ambient.kind) >= 0 ? ambient.kind : "motes",
                color: hex(ambient.color, "#ffffff"),
            },
            dslEffects: dslEffects,
        };
    }

    // --- Die Bühne der Welt, die Kamera ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.5, 4000);
    const BUEHNE = window.AnazhHuelle.buehne({ szene: scene, sonnenWeite: 600 });
    const renderer = BUEHNE.renderer;
    // DIE SONNE DER WELT wirft ihren Schatten über das Diorama (die Formen stehen im Ring bis 130 m um die Mitte)
    const sonne = BUEHNE.sonne;
    Object.assign(sonne.shadow.camera, { left: -160, right: 160, top: 160, bottom: -160, near: 1, far: 1600 });
    sonne.shadow.camera.updateProjectionMatrix();
    BUEHNE.sonneUeber(0, 10, 0);

    function resize() {
        const w = window.innerWidth || 1;
        const h = window.innerHeight || 1;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }
    window.addEventListener("resize", resize);

    // --- die Szene aufbauen ---
    let built = null; // {ground, groups:[], particles, spec}

    function disposeBuilt() {
        if (!built) return;
        const kill = (obj) => {
            if (!obj) return;
            scene.remove(obj);
            obj.traverse &&
                obj.traverse((o) => {
                    if (o.geometry && o.geometry.dispose) o.geometry.dispose();
                    if (o.material && o.material.dispose) o.material.dispose();
                });
        };
        kill(built.ground);
        for (const g of built.groups) kill(g.mesh);
        if (built.particles) kill(built.particles.mesh);
        built = null;
    }

    // DER BODEN DER SZENE (flat · hills · water · void): ihr Werk, matt im Licht der Welt (das Wasser glatt und durchsichtig)
    function buildGround(spec) {
        if (spec.ground.style === "void") return null;
        const geo = new THREE.PlaneGeometry(2600, 2600, 48, 48);
        if (spec.ground.style === "hills") {
            const pos = geo.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const x = pos.getX(i),
                    y = pos.getY(i);
                const h = Math.sin(x * 0.012) * Math.cos(y * 0.012) * 34 + Math.sin(x * 0.05 + y * 0.04) * 9;
                pos.setZ(i, h);
            }
            geo.computeVertexNormals();
        }
        const wasser = spec.ground.style === "water";
        const mat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(spec.ground.color),
            roughness: wasser ? 0.12 : 1,
            metalness: 0,
            transparent: wasser,
            opacity: wasser ? 0.82 : 1,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.y = -2;
        mesh.receiveShadow = true;
        scene.add(mesh);
        return mesh;
    }

    function shapeGeometry(shape, size) {
        const r = size;
        if (shape === "sphere") return new THREE.SphereGeometry(r * 0.6, 18, 14);
        if (shape === "cone") return new THREE.ConeGeometry(r * 0.6, r * 1.5, 16);
        if (shape === "cylinder") return new THREE.CylinderGeometry(r * 0.5, r * 0.5, r * 1.4, 16);
        if (shape === "torus") return new THREE.TorusGeometry(r * 0.6, r * 0.24, 12, 22);
        if (shape === "octahedron") return new THREE.OctahedronGeometry(r * 0.75);
        return new THREE.BoxGeometry(r, r, r);
    }

    // Eine Objekt-Gruppe: count Instanzen einer Form, verstreut in einem
    // Ring vom Radius area. Ein InstancedMesh — ein Draw-Call pro Gruppe.
    function buildObjectGroup(o, index) {
        const geo = shapeGeometry(o.shape, o.size);
        const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color), roughness: 0.7, metalness: 0 });
        const mesh = new THREE.InstancedMesh(geo, mat, o.count);
        const m = new THREE.Matrix4();
        const q = new THREE.Quaternion();
        const euler = new THREE.Euler();
        const vScale = new THREE.Vector3();
        const vPos = new THREE.Vector3();
        for (let i = 0; i < o.count; i++) {
            const ang = (i / o.count) * Math.PI * 2 + index * 1.3;
            const rad = (0.18 + 0.82 * ((i * 2654435761) % 997) / 997) * o.area;
            vPos.set(Math.cos(ang) * rad, o.height + (((i * 40503) % 13) - 6), Math.sin(ang) * rad);
            euler.set(((i * 7) % 10) * 0.3, ((i * 13) % 10) * 0.6, ((i * 5) % 10) * 0.2);
            q.setFromEuler(euler);
            const s = 0.7 + (((i * 91) % 7) / 7) * 0.6;
            vScale.set(s, s, s);
            m.compose(vPos, q, vScale);
            mesh.setMatrixAt(i, m);
        }
        mesh.instanceMatrix.needsUpdate = true;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
        return { mesh: mesh, spin: o.spin, float: o.float, phase: index * 1.7, baseY: 0 };
    }

    // DIE TEILCHEN DER SZENE (snow · embers · motes · rain): je Teilchen eine kleine Form als Instanz — der Punkt der Engine der
    // Welt (WebGPU) ist EIN Bildpunkt groß, die Wolke stünde unsichtbar. Unbeleuchtet in ihrer Farbe (die Glut leuchtet).
    const AMBIENT_COUNT = { none: 0, snow: 520, embers: 300, motes: 360, rain: 640 };
    const AMBIENT_SIZE = { snow: 0.9, embers: 0.8, motes: 1.1, rain: 0.5 };
    function buildParticles(spec) {
        const kind = spec.ambient.kind;
        const count = AMBIENT_COUNT[kind] || 0;
        if (!count) return null;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 600;
            positions[i * 3 + 1] = Math.random() * 320 - 30;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 600;
        }
        const geo = new THREE.OctahedronGeometry(AMBIENT_SIZE[kind]);
        if (kind === "rain") geo.scale(0.4, 4, 0.4);
        const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(spec.ambient.color) });
        const mesh = new THREE.InstancedMesh(geo, mat, count);
        mesh.frustumCulled = false;
        scene.add(mesh);
        const p = { mesh, positions, count };
        stellen(p);
        return p;
    }
    const _m = new THREE.Matrix4();
    function stellen(p) {
        for (let i = 0; i < p.count; i++) {
            _m.makeTranslation(p.positions[i * 3], p.positions[i * 3 + 1], p.positions[i * 3 + 2]);
            p.mesh.setMatrixAt(i, _m);
        }
        p.mesh.instanceMatrix.needsUpdate = true;
    }

    function buildScene(rawScene) {
        const spec = readScene(rawScene);
        disposeBuilt();
        const groups = [];
        for (let i = 0; i < spec.objects.length; i++) {
            groups.push(buildObjectGroup(spec.objects[i], i));
        }
        built = {
            ground: buildGround(spec),
            groups: groups,
            particles: buildParticles(spec),
            spec: spec,
        };
        showFallback("Übersetzte Welt — von AnazhRealm aus einer Beschreibung gerendert.");
        return spec;
    }

    // --- KI-Übersetzer Phase 2 — die DSL-Brücke. Eine übersetzte Welt
    //     deklariert pro Vokabel-Wort einen Effekt (burst: die Teilchen); ein
    //     unbekanntes Wort lässt die Formen kurz pulsen. Alles deklarativ —
    //     kein ausgeführter Code. ---
    let pulse = 0;
    function applyEffect(op) {
        const eff = built && built.spec.dslEffects[op];
        if (eff) {
            if (eff.burst && built.particles) {
                spawnBurst(eff.burst);
            }
            sendEvent(`Die übersetzte Welt antwortete auf „${op}".`);
        } else {
            pulse = 1;
            sendEvent(`Die übersetzte Welt spürte „${op}" — ein Wort, das sie noch nicht kennt.`);
        }
    }

    function spawnBurst(n) {
        const p = built.particles;
        const max = Math.min(n, p.count);
        for (let i = 0; i < max; i++) {
            p.positions[i * 3] = (Math.random() - 0.5) * 120;
            p.positions[i * 3 + 1] = 120 + Math.random() * 80;
            p.positions[i * 3 + 2] = (Math.random() - 0.5) * 120;
        }
        stellen(p);
    }

    // Das Programm (chain, Einzelwort) zerlegt die Brücke der Hülle; hier wirkt das Wort.
    function wort(w) {
        try {
            applyEffect(w);
        } catch (err) {
            showFallback("Übersetzte Welt: Befehl fehlgeschlagen — " + (err && err.message));
        }
    }

    // --- Render-Loop: die Kamera umkreist die Szene wie ein Diorama; die Bühne zeichnet erst und allein im Licht der Welt. ---
    // DIE ERKLÄRUNG (huelle3 7.12., Schöpfer: „heben wir alle aufs selbe niveau“): die übersetzte Welt erklärt sich mit studio() auf
    // ihrer Bühne der Hülle; die Kamera des Dioramas — bis hier drei Zahlen im Takt (0,16 rad/s, 230 m, 110 m) — steht als Regler
    // des Kastens
    const KAM = { umlauf: 0.16, abstand: 230, hoehe: 110 };
    window.AnazhHuelle.studio({
        welt: "translated",
        buehne: BUEHNE,
        // die Zeile der Bühne (huelle10): Uhr, Wetter und Jahr der Welt über dem Diorama — die Bühne der Hülle rechnet sie (`zeileFach`)
        zeile: { liest: ["uhr", "wetter", "jahr"] },
        parameter: [
            { id: "umlauf", lab: "Umlauf", min: 0, max: 0.6, step: 0.01, def: 0.16, grp: "KAMERA DES DIORAMAS", law: "rad/s um die Mitte" },
            { id: "abstand", lab: "Abstand", min: 60, max: 600, step: 5, def: 230, grp: "KAMERA DES DIORAMAS", law: "m von der Mitte (die Formen stehen im Ring bis 130 m)" },
            { id: "hoehe", lab: "Höhe", min: 4, max: 400, step: 2, def: 110, grp: "KAMERA DES DIORAMAS", law: "m über dem Boden, der Blick auf 18 m der Mitte" },
        ],
        regler: { ort: document.getElementById("regler"), werte: KAM, ruheMs: 0 },
    });
    let orbit = 0;
    let lastT = performance.now();
    function frame(now) {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
        lastT = now;
        orbit += dt * KAM.umlauf;
        const r = KAM.abstand;
        camera.position.set(Math.cos(orbit) * r, KAM.hoehe, Math.sin(orbit) * r);
        camera.lookAt(0, 18, 0);
        // Objekt-Gruppen: drehen + schweben; der Puls eines unbekannten Worts hebt die Formen kurz an.
        if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.6);
        if (built) {
            for (const g of built.groups) {
                if (g.spin) g.mesh.rotation.y += dt * 0.4;
                if (g.float) g.mesh.position.y = g.baseY + Math.sin(now * 0.001 + g.phase) * 3;
                g.mesh.scale.setScalar(1 + pulse * 0.15);
            }
            animateParticles(dt, now);
        }
        BUEHNE.bild(camera);
    }

    function animateParticles(dt, now) {
        const p = built.particles;
        if (!p) return;
        const kind = built.spec.ambient.kind;
        const pos = p.positions;
        for (let i = 0; i < p.count; i++) {
            let x = pos[i * 3],
                y = pos[i * 3 + 1],
                z = pos[i * 3 + 2];
            if (kind === "embers") {
                y += dt * 26;
                x += Math.sin(now * 0.0012 + i) * dt * 6;
                if (y > 300) y = -20;
            } else if (kind === "rain") {
                y -= dt * 240;
                if (y < -30) y = 320;
            } else if (kind === "motes") {
                x += Math.sin(now * 0.0006 + i) * dt * 5;
                y += Math.cos(now * 0.0005 + i * 1.3) * dt * 4;
                z += Math.sin(now * 0.0007 + i * 0.7) * dt * 5;
            } else {
                // snow
                y -= dt * 38;
                x += Math.sin(now * 0.0009 + i) * dt * 7;
                if (y < -30) y = 320;
            }
            if (x > 320) x = -320;
            else if (x < -320) x = 320;
            if (z > 320) z = -320;
            else if (z < -320) z = 320;
            pos[i * 3] = x;
            pos[i * 3 + 1] = y;
            pos[i * 3 + 2] = z;
        }
        stellen(p);
    }

    renderer.setAnimationLoop(frame);

    // --- Die Brücke zur Heimat: die der Hülle (../huelle/huelle.js, K41) ---
    // Die übersetzte Welt meldet KEIN eigenes Manifest (ihr DSL-Vokabular kommt aus dem portalMeta der Heimat — Stufe
    // „übersetzt"); die ready signalisiert nur ihre Bereitschaft. Die Szene reist im enter und wird EINMAL gebaut; Himmel, Uhr
    // und Saat desselben enter nimmt die Bühne (`heimat`).
    let sceneBuilt = false;
    window.AnazhHuelle.bruecke({
        welt: "translated",
        wort,
        // DER TAUSCH (studio 6, 6.12., huelle `tausch`): die Seite selbst liest keinen Kern — ihre Szene reist im enter, Himmel und Saat
        // nimmt die Bühne, deren Faden das neue Buch schon trägt (`B.tausch`); foundry-core.js bleibt KALT (Bindung auf oberster Ebene)
        tausch: () => {},
        enter: (avatar, msg) => {
            const name = typeof avatar.name === "string" && avatar.name ? avatar.name : "Reisender";
            const el = document.getElementById("avatar-name");
            if (el) el.textContent = avatar.fingerprint ? name + " · " + avatar.fingerprint : name;
            if (!sceneBuilt && msg.scene) {
                sceneBuilt = true;
                try {
                    buildScene(msg.scene);
                } catch (err) {
                    showFallback("Übersetzte Welt: Szenen-Aufbau fehlgeschlagen — " + (err && err.message));
                }
            }
        },
    });
    // DIE SZENE DER ADRESSE (die Probe ohne Tor, wie `?gestalt=` des Körperstudios): `?szene=<json>` trägt eine deklarative Szene —
    // Daten, die `readScene` wie jede Szene des Tors klemmt; das enter einer Welt geht ihr nicht nach
    const szeneDerAdresse = new URLSearchParams(location.search).get("szene");
    if (szeneDerAdresse) {
        sceneBuilt = true;
        try {
            buildScene(JSON.parse(szeneDerAdresse));
        } catch (err) {
            showFallback("Übersetzte Welt: die Szene der Adresse trägt nicht — " + (err && err.message));
        }
    }
})();
