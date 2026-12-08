// W12 Phase 1 — Skelett-Welt: das "leere Tor-Gerüst", das ein Portal im
// sandboxed iframe lädt. Hier nur der postMessage-Handshake mit der
// Heimat-Welt — die Naht, an die W12 Phase 2 die DSL-Brücke hängt.
(() => {
    "use strict";
    const nameEl = document.getElementById("avatar-name");
    const statusEl = document.getElementById("portal-status");

    // Die Brücke zur Heimat ist die der Hülle (../huelle/huelle.js, K41): ready einmal, nur der Eltern-Rahmen spricht,
    // chain rekursiv, das Einzelwort ganz. Hier lebt nur, was diese Welt TUT.
    let B = null;
    // DIE ERKLÄRUNG DER LEERE (huelle3 7.12., Schöpfer: „heben wir alle aufs selbe niveau“): die Skelett-Welt erklärt sich mit
    // `AnazhHuelle.studio()` wie jedes Studio — ihr Zeichner ist die Seite selbst (der Schein der Leere), ihr EINER Zustand, der
    // Ton der Leere, steht als zwei Regler aus dem Kasten; das Wort skybox_color setzt dieselben Werte. Bis hier trug sie keinen Regler.
    const W = { ton: 229, hell: 13 };
    const leere = () => {
        // HSL → #rrggbb (CSS Color 4, hsl()): der Schein in der Mitte, das Dunkel am Rand wie zuvor
        const s = 0.37;
        const l = W.hell / 100;
        const f = (n) => {
            const k = (n + W.ton / 30) % 12;
            const c = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
            return Math.round(c * 255)
                .toString(16)
                .padStart(2, "0");
        };
        const hex = "#" + f(0) + f(8) + f(4);
        document.body.style.background = "radial-gradient(ellipse at center, " + hex + " 0%, #05060a 78%)";
        W.hex = hex;
    };
    const STUDIO = AnazhHuelle.studio({
        welt: "skeleton",
        buehne: { leinwand: document.body },
        // die Zeile der Bühne (huelle10, `zeileFach`): die Leere trägt sie nicht — beim Namen
        zeile: { ohne: "die Leere des Tor-Gerüsts ist kein Ort unter dem Himmel: ihr Schein ist der Ton der Leere (zwei Regler) — Uhr, Wetter und Jahr hätten keinen Leser" },
        parameter: [
            { id: "ton", lab: "Ton der Leere", min: 0, max: 359, step: 1, def: 229, grp: "LEERE", law: "der Farbton des Scheins (hsl, °)" },
            { id: "hell", lab: "Schein", min: 2, max: 40, step: 1, def: 13, grp: "LEERE", law: "die Helligkeit des Scheins in der Mitte (hsl, %)" },
        ],
        regler: { ort: document.getElementById("regler"), werte: W, ruheMs: 0, bei: leere },
    });
    // W12 Phase 2 — das Wort der Skelett-Welt: skybox_color tönt die Leere (dieselben Werte wie die Regler). Der Rückkanal
    // (B.ereignis) meldet es der Heimat; sie schreibt es als Erinnerung ins Journal (ein Ereignis ist kein Befehl).
    function wort(w, args) {
        if (w === "skybox_color") {
            const m = /^#?([0-9a-fA-F]{6})$/.exec(String(args[0] == null ? "" : args[0]).trim());
            if (m) {
                const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
                const [hi, lo] = [Math.max(r, g, b), Math.min(r, g, b)];
                const d = hi - lo;
                const h = d === 0 ? W.ton : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
                [W.ton, W.hell] = [Math.round(d === 0 ? h : h * 60), Math.round(((hi + lo) / 2) * 100)];
                leere();
                STUDIO.regler.sync();
                B.ereignis("Die Leere der Skelett-Welt nahm eine neue Farbe an.");
            }
        }
    }

    // W14 Phase 2 / W13 V2 — der Vibe-Pass trägt das Schaffen des Reisenden
    // in diese fremde Welt: seine Seele, seine Materialien, seine Werkzeuge.
    // Die Skelett-Welt begrüßt ihn mit dem, was er geschaffen hat. Alles als
    // TEXT (textContent) — der Payload wird ANGEZEIGT, nie ausgeführt;
    // Material-Farben werden auf ein striktes #rrggbb-Hex gesäubert.
    function byId(id) {
        return document.getElementById(id);
    }
    function hexFromColor(n) {
        return "#" + ((Number(n) || 0) & 0xffffff).toString(16).padStart(6, "0");
    }
    function renderBrought(avatar) {
        const vibeLine = byId("vibe-line");
        if (vibeLine && typeof avatar.fingerprint === "string" && avatar.fingerprint) {
            vibeLine.textContent = "Vibe-Pass · " + avatar.fingerprint;
            vibeLine.hidden = false;
        }
        const brought = byId("brought");
        if (!brought) return;
        let any = false;
        const soulEl = byId("brought-soul");
        if (soulEl && avatar.soul && typeof avatar.soul === "object") {
            soulEl.textContent = "Du trägst die Seele ";
            const b = document.createElement("b");
            b.textContent = String(avatar.soul.label || avatar.soul.name || "—");
            soulEl.appendChild(b);
            any = true;
        }
        const mats = Array.isArray(avatar.materials) ? avatar.materials : [];
        const tools = Array.isArray(avatar.tools) ? avatar.tools : [];
        const matWrap = byId("brought-mats");
        if (matWrap) {
            matWrap.textContent = "";
            for (const m of mats.slice(0, 16)) {
                const chip = document.createElement("span");
                chip.className = "brought-chip";
                chip.textContent = String((m && m.name) || "?");
                chip.style.borderColor = hexFromColor(m && m.color);
                matWrap.appendChild(chip);
                any = true;
            }
        }
        const toolWrap = byId("brought-tools");
        if (toolWrap) {
            toolWrap.textContent = "";
            for (const t of tools.slice(0, 16)) {
                const chip = document.createElement("span");
                chip.className = "brought-chip";
                chip.textContent = "⚒ " + String((t && (t.label || t.name)) || "?");
                toolWrap.appendChild(chip);
                any = true;
            }
        }
        // Den Tor-Ring mit einer mitgebrachten Material-Farbe tönen — die
        // fremde Welt nimmt eine Farbe des Schaffens an.
        if (mats.length) {
            const glyph = byId("glyph");
            if (glyph) glyph.style.borderColor = hexFromColor(mats[0] && mats[0].color);
        }
        brought.hidden = !any;
    }

    // Die native Manifest-Stufe (manifest: true): die Hülle liest ./manifest.json und meldet Wörter + Label im ready —
    // die Heimat lernt die Welt-Sprache von der WELT selbst. Esc bringt heim.
    B = AnazhHuelle.bruecke({
        welt: "skeleton",
        // DER TAUSCH (studio 6, 6.12., huelle `tausch`): die Leere liest keinen Kern (ihr Samen-Kern trägt nur die Hülle, gelesen am
        // Namensraum beim Würfeln) — ein neuer Kern steht, die Seite bleibt und lädt nicht
        tausch: () => {},
        // DAS ZIEL-BILD (D8): die Leere malt sich selbst als Panorama — der Schein der Seite (die Ellipse der Leere, ihr Ton) mit
        // dem Tor-Glyph in der Mitte der Öffnung (u = ¼); die Tor-Membran der Heimat zeigt es
        panorama: () => ({
            bild: (ctx, w, h) => {
                // der Ton der Leere aus den Reglern (bis hier las das Panorama `style.background`, das der Browser als
                // rgb(…) zurückgibt — der Ton der Leere kam nie im Ziel-Bild an)
                const ton = W.hex || null;
                const g = ctx.createRadialGradient(w / 4, h / 2, 0, w / 4, h / 2, w * 0.6);
                g.addColorStop(0, ton || "#141a2e");
                g.addColorStop(0.78, "#05060a");
                g.addColorStop(1, "#05060a");
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h);
                const glyph = byId("glyph");
                const rand = glyph ? getComputedStyle(glyph).borderTopColor : "#43c98a";
                ctx.save();
                ctx.shadowColor = rand;
                ctx.shadowBlur = 18;
                ctx.strokeStyle = rand;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.ellipse(w / 4, h / 2, h * 0.11, h * 0.11, 0, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            },
        }),
        manifest: true,
        wort,
        enter: (avatar) => {
            const name = typeof avatar.name === "string" && avatar.name ? avatar.name : "Reisender";
            if (nameEl) nameEl.textContent = name;
            if (statusEl) statusEl.textContent = "verbunden";
            renderBrought(avatar);
        },
    });
})();
