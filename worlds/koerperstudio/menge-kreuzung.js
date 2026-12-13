// DIE REIHE DER KREUZUNG (einbau-menge 13.12., aus dem freien Entwurf artifacts/entwurf/groesse — „die Menge an der Kreuzung“):
// eine dichte Menge auf einer Kreuzung, jeder Mensch EINE Funktion seines Orts, seiner Saat und der Uhr. Das Gesetz des Leibs der
// Menge steht im Kern (menge-core `mensch`: Statur der Population · Jahr · Schwere · Alter aus der Pyramide · Gang aus Froude), die
// Zahl der Menschen aus den Wegen des Tags (menge-core `unterwegs`, koerper TAGES_GESETZ), das Licht ist die Sonne der Bühne der Welt
// (die Hülle: `uhr` 0..1, `jahr` die Phase — keine zweite Uhr, keine zweite Sonne). Die Bühne zeichnet sie hier: der Leib des
// Entwurfs (17 Teile, je Teil eine Form im Maß seiner Glieder) als je EINE Instanz-Reihe je Teil — die Glieder setzt die CPU je Bild
// aus dem Skelett des Entwurfs (`VS_PERSON`, zahlengleich), nur für die Menschen im Blick (die Kosten folgen dem Schirm).
// KEIN GEHALTENER ZUSTAND: der Ort jedes Menschen ist eine Funktion der Zeit t (die Strecke s = s0 + v·t/L je Runde, die Runde trägt
// ihren eigenen Wurf; das Tempo im Gedränge aus der Dichte seiner Strecke — menge-core `schritt`, Weidmann 1993); das Ausweichen
// (menge-core `raum`, Hall 1966) rechnet je Bild neu aus den Orten DIESES Bilds, ohne Gedächtnis — derselbe Ort zur selben Zeit mit
// derselben Saat gibt dieselbe Menge, nach einem Sprung der Uhr steht sie, wie sie kalt stünde.
// NOCH FEST (die Bühne des Entwurfs, benannt): die Wege und Warte-Flächen der Kreuzung (ROUTEN, WARTEN — eine Kreuzung der Welt trägt
// sie aus ihrem Wege-Netz), der Anteil der Gehenden 80/10/10, die Tracht Tokios (TRACHT — der Zwilling von fachwerk `trachtBei` +
// koerper `trachtDesTags`/CLOTH_COLORS), die Haut (HAUT — der Zwilling von `_hautTon` an der Breite der Herkunft), die Häuser als Quader.
// Aufruf: `studio koerperstudio reihe --nach "return reiheDerKreuzung({…})" --mass "return window.__reiheMass" --neben <bild>`
var KREUZUNG = { an: false, t: 0, gr: null, leute: null, teile: null, frustum: null, msTakt: 0, imBlick: 0 };
(function () {
  'use strict';
  var V = THREE;
  // ---------------------------------------------------------------- die Bühne des Entwurfs (Meter, der Entwurf: index.html)
  var ROUTEN = [[-15, -18.5, 13, -18.5, 0.13, 2.3], [-15, 10.5, 13, 10.5, 0.13, 2.3], [-14.5, -19, -14.5, 11, 0.1, 2.3], [12.5, -19, 12.5, 11, 0.1, 2.3], [-13.5, -17.5, 11.5, 9.5, 0.27, 5.5], [11.5, -17.5, -13.5, 9.5, 0.27, 5.5]];
  var WARTEN = [[-24, -12.6, -30, -16.4], [10.4, 24, -30, -16.4], [-26, -12.6, 8.4, 15], [10.4, 22, 8.4, 14]];
  var ANTEIL = [0.8, 0.9]; // gehen · warten · entlang (der Entwurf)
  var TRACHT = {
    oben: [['#121212', 30], ['#e9e9e6', 22], ['#d6cfc0', 6], ['#6a6a6a', 8], ['#1d2537', 9], ['#b49d82', 7], ['#78704f', 3], ['#d4a2ab', 3], ['#9cb3cf', 4], ['#8e2628', 2], ['#4a4e35', 3], ['#5b3f2c', 3]],
    unten: [['#111111', 34], ['#2b3950', 22], ['#38383a', 12], ['#a69276', 10], ['#1b2132', 10], ['#d6d3cc', 4], ['#4a3525', 4], ['#5e7292', 4]],
    rock: [['#111111', 30], ['#b8a184', 18], ['#2a2a2e', 12], ['#1d2440', 10], ['#c9b3b8', 10], ['#8a8f74', 8], ['#e1ddd6', 8]],
  };
  var HAUT = ['#e6c3a6', '#dcb596', '#e9cbb1', '#d2a684', '#c99b78', '#efd2bd'];
  // die Sicht des Entwurfs (CAM0 → TGT, 46° senkrecht) und seine Sonne (die Richtung im Rahmen der Kreuzung: Gegenlicht)
  var KAM = [9, 9.4, 26.5], ZIEL = [-2.5, 0.8, -8.5], FOV = 46, SONNE_ENTWURF = [-0.8, 0.52, -0.3];

  function lin(hex) { var v = parseInt(hex.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(function (c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }); }
  function wahl(r, liste) { var s = 0, i; for (i = 0; i < liste.length; i++) s += liste[i][1]; var x = r() * s; for (i = 0; i < liste.length; i++) { x -= liste[i][1]; if (x <= 0) return liste[i][0]; } return liste[0][0]; }
  function bruch(x) { return x - Math.floor(x); }

  // ---------------------------------------------------------------- die Formen der Teile (buildPerson des Entwurfs, je Teil eine)
  // lokal: x, z in Radius-Einheiten, y in Längen-Einheiten (0 proximal, −1 distal); die Kappe (w im Entwurf, × dm.x) steht hier in
  // Längen-Einheiten zum Verhältnis kc = dm.x ÷ dm.y des Teils am erwachsenen Mittel (1,7 m, Bau 1) — alle Glieder sind k · H
  function form() {
    var A = [], N = [], I = [];
    var vtx = function (x, y, z, nx, ny, nz) { A.push(x, y, z); var l = Math.hypot(nx, ny, nz) || 1; N.push(nx / l, ny / l, nz / l); return A.length / 3 - 1; };
    var strip = function (rings, seg) { for (var r = 0; r < rings.length - 1; r++) for (var s = 0; s < seg; s++) { var a = rings[r] + s, b = rings[r] + (s + 1) % seg, c = rings[r + 1] + s, d = rings[r + 1] + (s + 1) % seg; I.push(a, b, c, b, d, c); } };
    return {
      tube: function (seg, ts, prof, capT, capB, sq, kc, ang0, rad) {
        ang0 = ang0 || 0; rad = rad || 1; var rings = [];
        var ring = function (y, r, w, ny, cs) { var st = A.length / 3; for (var s = 0; s < seg; s++) { var a = ang0 + s / seg * 6.283185; var c = Math.cos(a) * rad, sn = Math.sin(a) * rad; vtx(c * r, y + w * kc, sn * r, Math.cos(a) * cs, ny, Math.sin(a) * cs); } rings.push(st); };
        var k, a;
        for (k = capT; k >= 1; k--) { a = k / capT * Math.PI / 2 * 0.999; ring(-ts[0], prof[0] * Math.cos(a), prof[0] * Math.sin(a) * sq, Math.sin(a), Math.cos(a)); }
        for (var i = 0; i < ts.length; i++) ring(-ts[i], prof[i], 0, 0, 1);
        for (k = 1; k <= capB; k++) { a = k / capB * Math.PI / 2 * 0.999; var r = prof[prof.length - 1]; ring(-ts[ts.length - 1], r * Math.cos(a), -r * Math.sin(a) * sq, -Math.sin(a), Math.cos(a)); }
        strip(rings, seg); return this;
      },
      ell: function (seg, rn, weg) {
        var rings = []; for (var i = 0; i <= rn; i++) { var th = (0.001 + i / rn * 0.998) * Math.PI; var st = A.length / 3;
          for (var s = 0; s < seg; s++) { var a = s / seg * 6.283185; var x = Math.sin(th) * Math.cos(a), z = Math.sin(th) * Math.sin(a), y = Math.cos(th); vtx(x, y, z, x, y, z); } rings.push(st); }
        var I0 = I.length; strip(rings, seg);
        if (weg) { var J = I.splice(I0); for (var t = 0; t < J.length; t += 3) { var m = [0, 1, 2].map(function (k) { return [A[3 * J[t + k]], A[3 * J[t + k] + 1], A[3 * J[t + k] + 2]]; }); var c = [(m[0][0] + m[1][0] + m[2][0]) / 3, (m[0][1] + m[1][1] + m[2][1]) / 3, (m[0][2] + m[1][2] + m[2][2]) / 3]; if (!weg(c)) I.push(J[t], J[t + 1], J[t + 2]); } }
        return this;
      },
      geo: function () { var g = new V.BufferGeometry(); g.setAttribute('position', new V.Float32BufferAttribute(A, 3)); g.setAttribute('normal', new V.Float32BufferAttribute(N, 3)); g.setIndex(I); g.computeBoundingSphere(); return g; },
    };
  }
  // die Kappen-Verhältnisse kc am Mittel (H 1,7 m, Kopf 1/7,6, Hüfte 0,53 — die Glieder des Skeletts unten)
  var KC_RUMPF = 0.444, KC_OBER = 0.215, KC_UNTER = 0.157, KC_FUSS = 0.286, KC_OARM = 0.167, KC_UARM = 0.122, KC_TASCHE = 0.3;
  // das Haar in drei Längen (der Entwurf schnitt es im Pixel: die Stirn frei, der Nacken je Länge) — hier je Länge die Form geschnitten
  var HAAR_L = [0.06, 0.6, 0.9];
  function haarForm(hl, k) {
    k = k || 1; var dm = [0.395, 0.53 + hl * 0.25, 0.475], off = [0, 0.06 - hl * 0.22, -0.06], unten = -0.08 + (-0.95 + 0.08) * hl;
    return form().ell(Math.max(5, Math.round(12 * k)), Math.max(4, Math.round(9 * k)), function (c) { var y = off[1] + c[1] * dm[1], z = off[2] + c[2] * dm[2]; return (z > 0.08 && y < 0.3) || y < unten; }).geo();
  }
  // die Teile: Name, Form, Rauheit (der Entwurf), wie viele je Mensch
  // k: die Stufe der Form (1 der Entwurf; < 1 die ferne Stufe: weniger Ecken je Ring und Ringe je Kappe, dieselben Maße) 
  function teile(k) {
    k = k || 1; var s = function (n) { return Math.max(3, Math.round(n * k)); }, c = function (n) { return n ? Math.max(1, Math.round(n * k)) : 0; };
    var T = [
      ['becken', form().ell(s(10), s(7)).geo(), 0.85, 1], ['rumpf', form().tube(s(12), [0, 0.12, 0.32, 0.58, 0.8, 1], [1, 1, 0.94, 0.82, 0.84, 0.9], c(3), c(0), 0.35, KC_RUMPF).geo(), 0.85, 1],
      ['hals', form().tube(s(8), [0, 1], [1, 1], c(0), c(0), 1, 0).geo(), 0.85, 1], ['kopf', form().ell(s(12), s(9)).geo(), 0.5, 1],
      ['haar0', haarForm(HAAR_L[0], k), 0.42, 1], ['haar1', haarForm(HAAR_L[1], k), 0.42, 1], ['haar2', haarForm(HAAR_L[2], k), 0.42, 1],
      ['ober', form().tube(s(8), [0, 0.45, 1], [1, 0.86, 0.66], c(2), c(2), 1, KC_OBER).geo(), 0.85, 2], ['unter', form().tube(s(8), [0, 0.28, 1], [1, 0.97, 0.56], c(2), c(2), 1, KC_UNTER).geo(), 0.85, 2],
      ['fuss', form().tube(s(6), [0, 1], [1, 0.85], c(2), c(2), 1, KC_FUSS).geo(), 0.45, 2],
      ['oarmA', form().tube(s(7), [0, 0.4, 0.42], [1, 0.9, 0.9], c(2), c(0), 1, KC_OARM).geo(), 0.85, 2], ['oarmB', form().tube(s(7), [0.42, 0.43, 1], [0.9, 0.9, 0.76], c(0), c(2), 1, KC_OARM).geo(), 0.85, 2],
      ['uarm', form().tube(s(7), [0, 0.5, 0.7, 0.72], [1, 0.86, 0.7, 0.767], c(2), c(0), 1, KC_UARM).geo(), 0.85, 2], ['hand', form().tube(s(7), [0.72, 0.73, 1], [0.767, 0.8, 0.62], c(0), c(2), 1, KC_UARM).geo(), 0.6, 2],
      ['rock', form().tube(s(12), [0, 1], [1, 1.38], c(0), c(0), 1, 0).geo(), 0.8, 1], ['tasche', form().tube(4, [0, 1], [1, 1], c(1), c(1), 0.3, KC_TASCHE, Math.PI / 4, 1.4142).geo(), 0.5, 1],
    ];
    var o = {};
    T.forEach(function (t) { o[t[0]] = { geo: t[1], rauh: t[2], je: t[3], tris: t[1].index.count / 3 }; });
    return o;
  }

  // ---------------------------------------------------------------- der Boden (FS_GROUND des Entwurfs, je Pixel auf der CPU)
  function bodenTextur(S, W) {
    var cv = document.createElement('canvas'); cv.width = cv.height = S; var cx = cv.getContext('2d'); var img = cx.createImageData(S, S), d = img.data;
    var h21 = function (x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
    var vn = function (x, y) { var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      var a = h21(ix, iy), b = h21(ix + 1, iy), c = h21(ix, iy + 1), e = h21(ix + 1, iy + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + e) * fx * fy; };
    var fbm = function (x, y) { return 0.5 * vn(x, y) + 0.25 * vn(x * 2.03 + 1.7, y * 2.03 + 9.2) + 0.125 * vn(x * 4.1 + 3, y * 4.1 + 5); };
    var bars = function (x, per, duty) { return Math.abs(bruch(x / per) - 0.5) < duty * 0.5 ? 1 : 0; };
    var box = function (x, z, x0, z0, x1, z1) { return x > x0 && x < x1 && z > z0 && z < z1 ? 1 : 0; };
    var srgb = function (c) { c = Math.max(0, Math.min(1, c)); return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); };
    var mittel = [0, 0, 0], L1 = lin('#5c453d'),L2 = lin('#85786e'), L3 = lin('#4d2e26'), K = [0.62, 0.42, 0.03];
    var dA = [22 / Math.hypot(22, 24), 24 / Math.hypot(22, 24)], dB = [-22 / Math.hypot(22, 24), 24 / Math.hypot(22, 24)];
    for (var j = 0; j < S; j++) {
      var z = W / 2 - (j + 0.5) / S * W; // (die Zeile j = 0 liegt bei v = 0, das ist +z der gedrehten Ebene)
      for (var i = 0; i < S; i++) {
        var x = -W / 2 + (i + 0.5) / S * W, r, g, b;
        var onR1 = z > -16 && z < 8, onR2 = x > -12 && x < 10 && z < 40;
        if (onR1 || onR2) {
          var big = fbm(x * 0.07, z * 0.07), mid = fbm(x * 0.6 + 3, z * 0.6 + 3), fine = h21(Math.floor(x * 40), Math.floor(z * 40));
          var a = 0.078 * (0.78 + 0.45 * big) * (0.86 + 0.28 * mid) + (fine > 0.9 ? 0.05 : 0);
          var pm = bars(x, 0.9, 0.5) * box(x, z, -12, -21, 10, -16.3) + bars(x, 0.9, 0.5) * box(x, z, -12, 8.3, 10, 13) + bars(z, 0.9, 0.5) * box(x, z, -17, -16, -12.3, 8) + bars(z, 0.9, 0.5) * box(x, z, 10.3, -16, 15, 8);
          for (var k = 0; k < 2; k++) { var dd = k ? dB : dA, px = x + 1, pz = z + 4, al = px * dd[0] + pz * dd[1], ac = -px * dd[1] + pz * dd[0]; if (Math.abs(ac) < 2.4 && Math.abs(al) < 13) pm += bars(al, 0.9, 0.5); }
          pm += box(x, z, -12, -22.9, -1, -22.45) + box(x, z, -1, 14.4, 10, 14.85) + box(x, z, -18.9, -16, -18.45, -4) + box(x, z, 16.4, -4, 16.85, 8);
          var gelb = 0, ln = 0;
          if (onR2 && !onR1 && (z < -23 || z > 15)) { if (Math.abs(x + 1) < 0.08) gelb = 1; ln += bars(z, 10, 0.5) * (box(x, 0, -6.6, -1, -6.4, 1) + box(x, 0, 4.4, -1, 4.6, 1)); }
          if (onR1 && !onR2 && (x < -19 || x > 17)) { ln += box(0, z, -1, -4.08, 1, -3.92) + bars(x, 10, 0.5) * (box(0, z, -1, -10.1, 1, -9.9) + box(0, z, -1, 1.9, 1, 2.1)); }
          var wear = Math.max(0, Math.min(1, (fbm(x * 2.3 + 5, z * 2.3 + 5) + 0.25 * vn(x * 14, z * 14) - 0.28) / 0.34));
          pm = Math.min(1, pm) * (0.35 + 0.65 * wear); ln = Math.min(1, ln) * (0.5 + 0.5 * wear); gelb *= 0.5 + 0.5 * wear;
          var p = 0.66 * (0.85 + 0.15 * vn(x * 9, z * 9)), m = Math.min(1, pm + ln);
          r = a + (p - a) * m; g = r; b = a * 1.06 + (p * 0.97 - a * 1.06) * m;
          if (gelb) { r += (0.6 - r) * gelb; g += (0.42 - g) * gelb; b += (0.06 - b) * gelb; }
        } else {
          var bx = x / 0.2, bz = z / 0.1; bx += 0.5 * (Math.floor(bz) & 1); var ix = Math.floor(bx), iz = Math.floor(bz), fx = bx - ix, fz = bz - iz;
          var h = h21(ix, iz), C = [L1[0] + (L2[0] - L1[0]) * h, L1[1] + (L2[1] - L1[1]) * h, L1[2] + (L2[2] - L1[2]) * h];
          if (h21(ix + 3, iz + 3) > 0.82) C = L3.slice();
          var fuge = Math.min(Math.min(fx, 1 - fx) * 0.2, Math.min(fz, 1 - fz) * 0.1) < 0.012 ? 0.5 : 1, sh = (0.8 + 0.35 * vn(x * 1.3, z * 1.3)) * fuge;
          r = C[0] * sh; g = C[1] * sh; b = C[2] * sh;
          var dc = Math.min(Math.abs(z + 16), Math.abs(z - 8), Math.abs(x + 12), Math.abs(x - 10));
          if (dc < 0.2) { var q = 0.33 * (0.8 + 0.4 * vn(x * 4, z * 4)); r = g = q; b = q * 0.97; }
          var tac = box(x, z, -13, -21, -12.6, -16.3) + box(x, z, 10.6, -21, 11, -16.3) + box(x, z, -13, 8.3, -12.6, 13) + box(x, z, 10.6, 8.3, 11, 13) +
            box(x, z, -17, -16.8, -12.3, -16.4) + box(x, z, -17, 8.4, -12.3, 8.8) + box(x, z, 10.3, -16.8, 15, -16.4) + box(x, z, 10.3, 8.4, 15, 8.8);
          if (tac) { r = K[0]; g = K[1]; b = K[2]; }
        }
        var o = 4 * (j * S + i); d[o] = srgb(r); d[o + 1] = srgb(g); d[o + 2] = srgb(b); d[o + 3] = 255; mittel[0] += r; mittel[1] += g; mittel[2] += b;
      }
    }
    cx.putImageData(img, 0, 0);
    var t = new V.CanvasTexture(cv); t.colorSpace = V.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; t.needsUpdate = true;
    t.mittel = mittel.map(function (c) { return c / (S * S); }); // die Albedo des Bodens im Mittel (linear): der Rückstrahl der Welt liest sie
    return t;
  }

  // ---------------------------------------------------------------- die Häuser (bBox des Entwurfs, die Fassade FS_BLD des Entwurfs)
  // FS_BLD je Pixel auf der CPU (wie der Boden): je Stil ein Feld aus Albedo · Rauheit · Spiegel (F0 ÷ 0,3, mit der Tönung des Glases) ·
  // Leuchten (das Innere hinter dem Glas und die Schilder sind unbelichtet, wie im Entwurf `mix(inter, env, F)`). Das Licht, der Himmel
  // im Glas und die Luft davor sind die der Welt (Sonne, Umgebung, `scene.fogNode`) — nie die `shade`/`sky`/`fogit` des Entwurfs daneben.
  // Die Zahlen der Muster sind die des Entwurfs; die Saat sd eines Hauses verschiebt das Feld um ganze Zellen (h21(id + sd)).
  var F_H21 = function (x, y) { x = bruch(x * 123.34); y = bruch(y * 456.21); var d = x * (x + 45.32) + y * (y + 45.32); x += d; y += d; return bruch(x * y); };
  var F_VN = function (x, y) { var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = F_H21(ix, iy), b = F_H21(ix + 1, iy), c = F_H21(ix, iy + 1), e = F_H21(ix + 1, iy + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + e) * fx * fy; };
  var F_FBM = function (x, y) { var s = 0, a = 0.5; for (var i = 0; i < 5; i++) { s += a * F_VN(x, y); var nx = x * 2.03 + 1.7; y = y * 2.03 + 9.2; x = nx; a *= 0.5; } return s; };
  var F_SS = function (a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  var F_BAR = function (x, per, duty) { return Math.abs(bruch(x / per) - 0.5) < duty * 0.5 ? 1 : 0; };
  // die Fassade des Entwurfs an (u, v) in Metern: { a: Albedo, r: Rauheit, s: Spiegel rgb (F0 ÷ 0,3), e: Leuchten }
  function fassadePixel(st, u, v, sock) {
    var sd = 0, o = { a: [0.5, 0.5, 0.5], r: 0.85, s: [0.133, 0.133, 0.133], e: [0, 0, 0] };
    var glas = function (inter, tint, leucht, ton) { // glassC: F = mix(F, .3 + .7 F, tint) bei senkrechtem Blick, das Innere unbelichtet
      var F = 0.04 + (0.3 + 0.7 * 0.04 - 0.04) * tint; ton = ton || [1, 1, 1];
      o.a = leucht ? [0, 0, 0] : inter.slice(); o.e = leucht ? inter.slice() : [0, 0, 0]; o.r = 0.06; o.s = ton.map(function (t) { return Math.min(1, F / 0.3 * t); }); };
    if (st === 'dach') { var k = 0.75 + 0.4 * F_VN(u * 0.7 + sd, v * 0.7 + sd); o.a = [0.27 * k, 0.26 * k, 0.25 * k]; return o; }
    if (st === 3) { var bx = u * 0.07, by = v * 0.1, n1 = F_VN(bx * 1.3, by * 1.3), n2 = F_VN(bx * 2.7 + 4, by * 2.7 + 4), n3 = F_VN(bx * 6 + 9, by * 6 + 9);
      var mix3 = function (p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; };
      var e = mix3([0.95, 0.45, 0.12], [0.08, 0.35, 0.95], F_SS(0.3, 0.7, n1)); e = mix3(e, [0.95, 0.92, 0.88], F_SS(0.55, 0.8, n2)); e = mix3(e, [0.9, 0.1, 0.35], F_SS(0.7, 0.85, n3));
      var px = 2 + 0.4 * 0.5625; o.a = [0.01, 0.01, 0.01]; o.e = e.map(function (c) { return c * px; }); o.r = 0.85; return o; } // (das Pixelraster 2,5 cm im Mittel)
    if (sock) {
      if (v > 3.5) { o.a = [0.05, 0.05, 0.05]; var id = Math.floor(u / 6.4), hs = F_H21(id, sd), sc = hs < 0.3 ? [0.95, 0.2, 0.12] : hs < 0.65 ? [0.95, 0.85, 0.6] : [0.15, 0.45, 0.95], fx = bruch(u / 6.4);
        var inS = fx > 0.12 && fx < 0.78 && v > 3.62 && v < 4.28 && hs >= 0.3 ? 1 : 0; o.e = sc.map(function (c) { return c * 1.4 * inS; }); }
      else if (F_BAR(u, 3.2, 0.06) || v < 0.3) { o.a = [0.09, 0.09, 0.09]; o.r = 0.4; }
      else { var h2 = F_H21(Math.floor(u / 3.2), sd + 1), w = (0.08 + 0.3 * h2) * (0.4 + 0.6 * F_VN(u * 3 + sd, v * 2 + sd)); glas([0.02 + w, 0.02 + 0.78 * w, 0.02 + 0.55 * w], 0.35, true); }
    } else if (st === 0) {
      var gx = u / 1.2, gy = v / 1.2, fxx = bruch(gx), fyy = bruch(gy), ix = Math.floor(gx), iy = Math.floor(gy), ex = Math.min(fxx, 1 - fxx) * 1.2, ey = Math.min(fyy, 1 - fyy) * 1.2;
      var inW = ex > 0.11 && ey > 0.11, slab = bruch(v / 3.6) < 0.09 || ((ix % 7) + 7) % 7 < 0.5;
      if (!inW || slab) { var k0 = 0.68 * (0.9 + 0.12 * F_VN(u * 3, v * 3) + 0.06 * F_VN(u * 0.3 + sd, v * 0.3 + sd)); k0 *= 1 - 0.18 * F_FBM(u * 2.5, v * 0.15) * F_SS(0.6, 0, fyy); k0 *= 0.82 + 0.18 * F_SS(0, 0.06, Math.min(ex, ey));
        o.a = [k0, k0, k0 * 0.97]; o.r = 0.7; }
      else { var r = F_H21(ix + sd, iy + sd), r2 = F_H21(iy + sd * 3, ix + sd * 3), m = 0.85 + 0.3 * r2, inter = [0.06 * m, 0.065 * m, 0.07 * m], leucht = false;
        if (r < 0.05) { inter = [0.45, 0.3825, 0.2925]; leucht = true; } else if (r < 0.3 && fyy > 1 - bruch(r * 7) * 0.6) inter = [0.25, 0.25, 0.24]; // Vorhang
        glas(inter, 0.45, leucht); var g = 0.55 + 0.45 * F_SS(0, 0.07, Math.min(ex, ey) - 0.11); o.a = o.a.map(function (c) { return c * g; }); o.e = o.e.map(function (c) { return c * g; }); o.s = o.s.map(function (c) { return c * g; }); }
    } else if (st === 1) {
      var fy = bruch(v / 4) * 4, mu = F_BAR(u, 1.5, 0.06);
      if (fy < 0.85) { o.a = [0.07, 0.08, 0.09]; o.r = 0.3; o.s = [0.267, 0.267, 0.267]; }
      else if (mu) { o.a = [0.2, 0.21, 0.22]; o.r = 0.35; o.s = [1, 1, 1]; }
      else { var r1 = F_H21(Math.floor(u / 1.5) + sd, Math.floor(v / 4) + sd), l1 = 0.4 * (r1 >= 0.5 ? 1 : 0) * F_SS(3.55, 3.8, fy);
        glas([0.02 + 0.9 * l1, 0.025 + 0.95 * l1, 0.03 + l1], 0.55, true, [0.82, 0.93, 1]); }
    } else {
      var cx = bruch(u / 3), cy = bruch(v / 3.6), jx = Math.floor(u / 3), jy = Math.floor(v / 3.6), inW2 = cx > 0.3 && cx < 0.7 && cy > 0.25 && cy < 0.75;
      if (!inW2) { var k2 = 0.8 + 0.4 * F_VN(u * 1.5 + sd, v * 1.5 + sd); o.a = [0.15 * k2, 0.14 * k2, 0.13 * k2]; o.r = 0.55; }
      else { var rr = F_H21(jx + sd, jy + sd), q = 0.6 + 0.8 * F_H21(jx * 1.7 + sd, jy * 1.7 + sd);
        glas(rr < 0.15 ? [0.5, 0.4, 0.275] : [0.06 * q, 0.065 * q, 0.07 * q], 0.4, rr < 0.15); var g2 = 0.6 + 0.4 * F_SS(0.3, 0.34, cx) * F_SS(0.75, 0.7, cy);
        o.a = o.a.map(function (c) { return c * g2; }); o.e = o.e.map(function (c) { return c * g2; }); o.s = o.s.map(function (c) { return c * g2; }); }
    }
    if (sock) { var fuss = 0.55 + 0.45 * F_SS(0, 2, v); o.a = o.a.map(function (c) { return c * fuss; }); o.e = o.e.map(function (c) { return c * fuss; }); } // c *= mix(.55, 1, smoothstep(0, 2, y))
    return o;
  }
  // das Feld eines Stils als vier Karten (W × H Meter, pm Pixel je Meter, wiederholt in u; der Sockel 0..4,4 m in v)
  function fassadeKarten(st, W, H, pm, sock) {
    var w = Math.round(W * pm), h = Math.round(H * pm), K = ['a', 'r', 's', 'e'].map(function () { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); return { c: c, x: x, img: x.createImageData(w, h) }; });
    var srgb = function (c) { c = Math.max(0, Math.min(1, c)); return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); };
    var lin8 = function (c) { return Math.round(255 * Math.max(0, Math.min(1, c))); };
    var eMax = 0, E = new Float32Array(w * h * 3);
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var u = (i + 0.5) / pm, v = H - (j + 0.5) / pm, o = fassadePixel(st, u, v, sock), p = 4 * (j * w + i), q = 3 * (j * w + i);
      K[0].img.data[p] = srgb(o.a[0]); K[0].img.data[p + 1] = srgb(o.a[1]); K[0].img.data[p + 2] = srgb(o.a[2]);
      K[1].img.data[p + 1] = lin8(o.r); K[2].img.data[p] = srgb(o.s[0]); K[2].img.data[p + 1] = srgb(o.s[1]); K[2].img.data[p + 2] = srgb(o.s[2]);
      E[q] = o.e[0]; E[q + 1] = o.e[1]; E[q + 2] = o.e[2]; eMax = Math.max(eMax, o.e[0], o.e[1], o.e[2]);
      for (var k = 0; k < 4; k++) K[k].img.data[p + 3] = 255;
    }
    var eS = eMax > 0 ? eMax : 1; for (var n = 0; n < w * h; n++) { K[3].img.data[4 * n] = srgb(E[3 * n] / eS); K[3].img.data[4 * n + 1] = srgb(E[3 * n + 1] / eS); K[3].img.data[4 * n + 2] = srgb(E[3 * n + 2] / eS); }
    var T = K.map(function (k, ki) { k.x.putImageData(k.img, 0, 0); var t = new V.CanvasTexture(k.c); t.colorSpace = ki === 1 ? V.NoColorSpace : V.SRGBColorSpace; t.wrapS = V.RepeatWrapping; t.wrapT = sock ? V.ClampToEdgeWrapping : V.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; return t; });
    return { map: T[0], rough: T[1], spec: T[2], emis: T[3], eMax: eS, W: W, H: H };
  }
  // je Stil: Kachel W × H in Metern (ganze Perioden des Musters), Pixel je Meter, die Verschiebung je Saat in ganzen Zellen
  var FASSADE = { 0: [33.6, 36, 24, 1.2 * 7], 1: [24, 36, 24, 1.5], 2: [30, 36, 16, 3], 3: [64, 64, 8, 0], sockel: [51.2, 4.4, 24, 6.4], dach: [64, 64, 4, 0] };
  function haeuser(gr) {
    var L = [];
    var b = function (x0, x1, z0, z1, y0, y1, st, sd) { L.push([x0, x1, z0, z1, y0, y1, st, sd]); };
    b(-50, -15, -72, -34, 0, 27, 0, 1); b(-45, -20, -68, -40, 27, 33, 0, 2); b(13, 62, -68, -32, 0, 30, 1, 3); b(16, 40, -60, -40, 30, 34, 2, 4);
    b(-84, -52, -62, -28, 0, 31, 2, 5); b(-80, -58, -27.9, -27.5, 14, 28, 3, 6); b(-52, -50.5, -34, -33.6, 12, 24, 3, 16);
    b(-90, -26, 18, 70, 0, 24, 2, 7); b(-60, -30, 20, 50, 24, 31, 0, 8); b(25, 80, 16, 70, 0, 22, 0, 9); b(66, 110, -30, -14, 0, 36, 1, 10);
    var rb = KREUZUNG.zufall(99);
    for (var k = 0; k < 46; k++) { var a = rb() * 6.2832, d = 95 + rb() * 160, x = Math.cos(a) * d, z = Math.sin(a) * d - 30;
      if (Math.abs(x + 1) < 16 && z < -60) continue; if (Math.abs(z + 4) < 14 && Math.abs(x) > 60) continue; if (z > 40) continue;
      var w = 14 + rb() * 26, dd = 14 + rb() * 26, hh = 18 + Math.pow(rb(), 2) * 95; b(x - w / 2, x + w / 2, z - dd / 2, z + dd / 2, 0, hh, Math.floor(rb() * 3), 20 + k); }
    b(-12, -2, -160, -140, 0, 70, 1, 80); b(-2, 12, -170, -150, 0, 110, 1, 81);
    // die Flächen je Feld: die Wände über 4,4 m im Stil, darunter der Sockel (Läden, Schilder), die Dächer
    var G = {};
    var feld = function (n) { return G[n] || (G[n] = { P: [], N: [], U: [] }); };
    var SOCK = 4.4;
    L.forEach(function (q) { var x0 = q[0], x1 = q[1], z0 = q[2], z1 = q[3], y0 = q[4], y1 = q[5], st = q[6], sd = q[7];
      var wand = function (A, B, n, ua, ub) { // A, B: die Ecken unten (x, z); ua, ub: u des Entwurfs an ihnen
        var stufen = st !== 3 && y0 < SOCK ? [[y0, Math.min(y1, SOCK), 'sockel'], [SOCK, y1, st]] : [[y0, y1, st]];
        stufen.forEach(function (s) { if (s[1] <= s[0]) return; var f = feld(s[2]), K = FASSADE[s[2]], du = sd * K[3] * 13;
          var p = [[A[0], s[0], A[1]], [B[0], s[0], B[1]], [B[0], s[1], B[1]], [A[0], s[1], A[1]]], uv = [[ua, s[0]], [ub, s[0]], [ub, s[1]], [ua, s[1]]];
          [0, 1, 2, 0, 2, 3].forEach(function (i) { f.P.push(p[i][0], p[i][1], p[i][2]); f.N.push(n[0], n[1], n[2]); f.U.push((uv[i][0] + du) / K[0], s[2] === 'sockel' ? uv[i][1] / SOCK : uv[i][1] / K[1]); }); }); };
      wand([x0, z1], [x1, z1], [0, 0, 1], x0, x1); wand([x1, z0], [x0, z0], [0, 0, -1], -x1, -x0); wand([x1, z1], [x1, z0], [1, 0, 0], -z1, -z0); wand([x0, z0], [x0, z1], [-1, 0, 0], z0, z1);
      var f = feld('dach'), p = [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]; [0, 1, 2, 0, 2, 3].forEach(function (i) { f.P.push(p[i][0], p[i][1], p[i][2]); f.N.push(0, 1, 0); f.U.push((p[i][0] + sd * 7) / 64, (p[i][2] + sd * 5) / 64); }); });
    var n = 0;
    Object.keys(G).forEach(function (name) { var f = G[name], K = FASSADE[name], st = name === 'sockel' || name === 'dach' ? name : +name;
      var M = fassadeKarten(st, K[0], K[1], K[2], name === 'sockel');
      var g = new V.BufferGeometry(); g.setAttribute('position', new V.Float32BufferAttribute(f.P, 3)); g.setAttribute('normal', new V.Float32BufferAttribute(f.N, 3)); g.setAttribute('uv', new V.Float32BufferAttribute(f.U, 2));
      var m = new V.MeshPhysicalMaterial({ map: M.map, roughness: 1, roughnessMap: M.rough, metalness: 0, ior: 1.5, specularColor: new V.Color(7.5, 7.5, 7.5), specularColorMap: M.spec, emissive: new V.Color(M.eMax, M.eMax, M.eMax), emissiveMap: M.emis });
      var me = new V.Mesh(g, m); me.castShadow = me.receiveShadow = true; gr.add(me); n += f.P.length / 9; });
    return n;
  }

  // ---------------------------------------------------------------- die Kulisse (tree · car · signal · Laterne · Bus des Entwurfs; pTri,
  // pBox, pCyl, icosphere, blob zahlengleich — je Stoff m EIN Netz: 3 leuchtet, die übrigen matt mit Farbe je Ecke)
  function kulisse(gr) {
    var P = [[], [], [], [], [], []], NN = [[], [], [], [], [], []], CC = [[], [], [], [], [], []];
    var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, sc = function (a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }, plus = function (a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; };
    var norm = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, kreuz = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
    var h3 = function (x, y, z) { var h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); };
    var vn3 = function (x, y, z) { var ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
      var L = function (a, b, s) { return a + (b - a) * s; }, c = function (a, b, d) { return h3(ix + a, iy + b, iz + d); };
      return L(L(L(c(0, 0, 0), c(1, 0, 0), fx), L(c(0, 1, 0), c(1, 1, 0), fx), fy), L(L(c(0, 0, 1), c(1, 0, 1), fx), L(c(0, 1, 1), c(1, 1, 1), fx), fy), fz); };
    var gauss = function (r) { return Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(6.2832 * r()); };
    var pTri = function (a, b, c, na, nb, nc, col, m, aoa, aob, aoc) { var S = m === 3 ? 3 : m === 1 ? 1 : 0; P[S].push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); NN[S].push(na[0], na[1], na[2], nb[0], nb[1], nb[2], nc[0], nc[1], nc[2]);
      CC[S].push(col[0] * aoa, col[1] * aoa, col[2] * aoa, col[0] * aob, col[1] * aob, col[2] * aob, col[0] * aoc, col[1] * aoc, col[2] * aoc); };
    var pBox = function (cx, cy, cz, sx, sy, sz, col, m, ao) { ao = ao || 1; var x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
      var q = function (a, b, c, d, n) { pTri(a, b, c, n, n, n, col, m, ao, ao, ao); pTri(a, c, d, n, n, n, col, m, ao, ao, ao); };
      q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]); q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
      q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
      q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]); q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]); };
    var pCyl = function (a, b, r0, r1, col, m, seg) { seg = seg || 8; var ax = norm(sub(b, a)), tt = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], u = norm(kreuz(ax, tt)), w = kreuz(ax, u);
      for (var s = 0; s < seg; s++) { var a0 = s / seg * 6.2832, a1 = (s + 1) / seg * 6.2832, n0 = plus(sc(u, Math.cos(a0)), sc(w, Math.sin(a0))), n1 = plus(sc(u, Math.cos(a1)), sc(w, Math.sin(a1)));
        var p0 = plus(a, sc(n0, r0)), p1 = plus(a, sc(n1, r0)), q0 = plus(b, sc(n0, r1)), q1 = plus(b, sc(n1, r1)); pTri(p0, p1, q1, n0, n1, n1, col, m, 1, 1, 1); pTri(p0, q1, q0, n0, n1, n0, col, m, 1, 1, 1); } };
    var ICO = (function () { var t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm);
      var f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
      for (var s = 0; s < 3; s++) { var cache = {}, nf = []; var mid = function (a, b) { var k = a < b ? a + '_' + b : b + '_' + a; if (cache[k] !== undefined) return cache[k]; v.push(norm(sc(plus(v[a], v[b]), 0.5))); return (cache[k] = v.length - 1); };
        f.forEach(function (F) { var ab = mid(F[0], F[1]), bc = mid(F[1], F[2]), ca = mid(F[2], F[0]); nf.push([F[0], ab, ca], [F[1], bc, ab], [F[2], ca, bc], [ab, bc, ca]); }); f = nf; }
      return { v: v, f: f }; })();
    var blob = function (c, R, col, tc, TR, seed) { var v = ICO.v;
      var Pp = v.map(function (d) { var n = vn3(d[0] * 2.2 + seed, d[1] * 2.2, d[2] * 2.2) * 0.55 + vn3(d[0] * 5 + seed, d[1] * 5, d[2] * 5) * 0.25, rr = R * (0.72 + n * 0.6); return [c[0] + d[0] * rr, c[1] + d[1] * rr * 0.82, c[2] + d[2] * rr]; });
      var ao = Pp.map(function (p) { var d = sub(p, tc), l = Math.hypot(d[0], d[1] * 1.2, d[2]) / TR; return Math.max(0.25, Math.min(1, 0.25 + 0.85 * l)) * (0.75 + 0.25 * Math.min(1, (p[1] - tc[1] + TR) / (2 * TR))); });
      ICO.f.forEach(function (F) { pTri(Pp[F[0]], Pp[F[1]], Pp[F[2]], v[F[0]], v[F[1]], v[F[2]], col, 1, ao[F[0]], ao[F[1]], ao[F[2]]); }); };
    var tree = function (x, z, R, th, seed) { var r = KREUZUNG.zufall(seed); pCyl([x, 0, z], [x + 0.2, th + R * 0.5, z - 0.1], R * 0.075, R * 0.04, lin('#3a3129'), 0, 9);
      for (var k = 0; k < 4; k++) { var a = r() * 6.28; pCyl([x, th * 0.8, z], [x + Math.cos(a) * R * 0.55, th + R * 0.55, z + Math.sin(a) * R * 0.55], R * 0.035, R * 0.015, lin('#3a3129'), 0, 6); }
      var tc = [x, th + R * 0.9, z], nb = 14 + Math.floor(R * 2.5);
      for (k = 0; k < nb; k++) { var g; do { g = [gauss(r) * 0.5, gauss(r) * 0.42, gauss(r) * 0.5]; } while (Math.hypot(g[0], g[1], g[2]) > 1.05);
        var c = [tc[0] + g[0] * R, tc[1] + g[1] * R * 0.95, tc[2] + g[2] * R], shade = 0.75 + 0.5 * r(), col = lin(['#2d3d1a', '#34461d', '#3b4a22', '#2a3818'][k % 4]).map(function (v) { return v * shade; });
        blob(c, R * (0.26 + 0.16 * r()), col, tc, R, seed * 7 + k); } };
    var car = function (x, z, alongX, col, taxi) { var L = 4.6, W = 1.72;
      var B = function (u, y, v, su, sy, sv, c, m) { pBox(x + (alongX ? u : v), y, z + (alongX ? v : u), alongX ? su : sv, sy, alongX ? sv : su, c, m); };
      B(0, 0.55, 0, L, 0.42, W, col, 4); B(0, 0.86, 0, L - 0.12, 0.2, W - 0.06, col, 4); B(-0.15, 0.97, 0, L - 0.5, 0.05, W - 0.1, col, 4);
      B(-0.25, 1.22, 0, 2.3, 0.46, W - 0.22, [0.02, 0.022, 0.026], 2); B(-0.25, 1.47, 0, 2.0, 0.05, W - 0.3, col, 4);
      B(L / 2 - 0.02, 0.6, 0, 0.06, 0.16, W - 0.1, [0.025, 0.025, 0.025], 0); B(-L / 2 + 0.02, 0.6, 0, 0.06, 0.16, W - 0.1, [0.025, 0.025, 0.025], 0);
      B(L / 2 - 0.03, 0.82, W / 2 - 0.22, 0.04, 0.08, 0.28, [0.9, 0.9, 0.85], 3); B(L / 2 - 0.03, 0.82, -W / 2 + 0.22, 0.04, 0.08, 0.28, [0.9, 0.9, 0.85], 3);
      [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { var cx = a * 1.38, cv = b * (W / 2 - 0.06), p0 = alongX ? [x + cx, 0.32, z + cv - 0.1] : [x + cv - 0.1, 0.32, z + cx], p1 = alongX ? [x + cx, 0.32, z + cv + 0.1] : [x + cv + 0.1, 0.32, z + cx]; pCyl(p0, p1, 0.32, 0.32, [0.012, 0.012, 0.012], 0, 12); }); });
      if (taxi) B(-0.25, 1.58, 0, 0.25, 0.16, 0.42, [0.95, 0.8, 0.35], 3); };
    var signal = function (x, z, ax, az) { var gy = [0.35, 0.35, 0.36]; pCyl([x, 0, z], [x, 5.4, z], 0.09, 0.08, gy, 5, 8); pCyl([x, 5.2, z], [x + ax * 3.2, 5.25, z + az * 3.2], 0.06, 0.05, gy, 5, 6);
      pBox(x + ax * 3, 5.0, z + az * 3, az ? 1.25 : 0.32, 0.38, ax ? 1.25 : 0.32, [0.04, 0.04, 0.045], 5); pBox(x + ax * 3, 5.0, z + az * 3, az ? 0.25 : 0.34, 0.26, ax ? 0.25 : 0.34, [0.1, 0.9, 0.35], 3);
      pBox(x - ax * 0.25, 2.75, z - az * 0.25, 0.34, 0.75, 0.34, [0.035, 0.035, 0.04], 5); pBox(x - ax * 0.25, 2.95, z - az * 0.25, 0.36, 0.25, 0.36, [0.12, 0.6, 0.4], 3); };
    tree(-22, -25, 5.6, 3.2, 11); tree(-31, -21, 4.2, 2.8, 12); tree(-41, -28, 5, 3, 13); tree(21, -24.5, 5.8, 3.3, 14); tree(31, -26, 4.4, 2.9, 15);
    tree(-19, 12.5, 3.6, 2.6, 16); tree(19, 11.8, 3.0, 2.4, 17); tree(46, -22, 5, 3, 18);
    signal(-12.6, -16.6, 0, 1); signal(10.6, -16.6, -1, 0); signal(-12.6, 8.6, 1, 0); signal(10.6, 8.6, 0, -1);
    [[14.5, 14.5], [-16, -23], [16, -23]].forEach(function (q) { var x = q[0], z = q[1], c = [0.045, 0.055, 0.05]; pCyl([x, 0, z], [x, 0.5, z], 0.2, 0.16, c, 5, 12); pCyl([x, 0.5, z], [x, 5.9, z], 0.1, 0.075, c, 5, 12);
      pCyl([x, 5.75, z], [x, 6.05, z], 0.17, 0.17, [1, 0.92, 0.78], 3, 12); pCyl([x, 6.05, z], [x, 6.55, z], 0.38, 0.12, c, 5, 14); pCyl([x, 6.55, z], [x, 6.85, z], 0.12, 0.02, c, 5, 8); });
    [[-12.9, -21.5], [10.9, 13.6], [-13, 12.8]].forEach(function (q) { var x = q[0], z = q[1]; pCyl([x, 0, z], [x, 2.6, z], 0.04, 0.04, [0.4, 0.4, 0.42], 5, 6); pCyl([x, 2.4, z + 0.02], [x, 2.4, z + 0.06], 0.33, 0.33, [0.1, 0.25, 0.6], 4, 14); });
    car(23, -1.6, true, lin('#e8e8e4'), 0); car(29.5, -1.6, true, lin('#101214'), 1); car(36, -1.6, true, lin('#9ca0a4'), 0); car(24, -7, true, lin('#1c3b2d'), 1);
    car(-25, -6.5, true, lin('#d5d8da'), 0); car(-31.5, -6.5, true, lin('#111111'), 1); car(2, -28, false, lin('#efefea'), 0); car(-5, 22, false, lin('#2b2d30'), 0);
    pBox(3.2, 1.9, -44, 2.5, 3.1, 11, lin('#e7e5df'), 4); pBox(3.2, 2.2, -44, 2.56, 0.9, 10.2, [0.02, 0.02, 0.025], 2); pBox(3.2, 2.0, -38.47, 2.3, 1.6, 0.1, [0.02, 0.02, 0.025], 2);
    var n = 0;
    [[0, 0.7], [1, 0.85], [3, 1]].forEach(function (s) { var S = s[0]; if (!P[S].length) return; var g = new V.BufferGeometry();
      g.setAttribute('position', new V.Float32BufferAttribute(P[S], 3)); g.setAttribute('normal', new V.Float32BufferAttribute(NN[S], 3)); g.setAttribute('color', new V.Float32BufferAttribute(CC[S], 3));
      var m = S === 3 ? new V.MeshBasicMaterial({ vertexColors: true }) : S === 1 ? laub() : new V.MeshStandardMaterial({ vertexColors: true, roughness: s[1] });
      var me = new V.Mesh(g, m); me.castShadow = S !== 3; me.receiveShadow = true; gr.add(me); n += P[S].length / 9; });
    return n;
  }
  // ---------------------------------------------------------------- das Laub (FS_PROP m == 1 des Entwurfs, als Knoten der Welt)
  // die Krone ist durchbrochen (hole = vn3(P·4,3) + ½ vn3(P·11) < 0,42 fällt), ihre Normale zittert je Blattbüschel (N + (vn3(P·6,5) − ½)·1,8),
  // die Albedo fleckt (0,6 + 0,8 vn3(P·13)) und die Sonne scheint durch (0,45 · ((V·−L)·½ + ½)³) — P im Rahmen der Kreuzung (der
  // Entwurf: Meter seiner Welt), die Sonne die der Bühne. Das Licht, der Schatten und die Luft sind die der Welt.
  var _vn3 = null;
  function vn3Knoten() { // vn3 des Entwurfs (h31 Dave Hoskins) als Knoten
    if (_vn3) return _vn3; var L = V.TSL;
    var h31 = L.Fn(function (a) { var p = L.fract(a[0].mul(L.vec3(0.1031, 0.103, 0.0973))).toVar(); p.addAssign(L.dot(p, p.yxz.add(33.33))); return L.fract(p.x.add(p.y).mul(p.z)); });
    return (_vn3 = L.Fn(function (a) { var p = a[0], i = L.floor(p).toVar(), f = L.fract(p).toVar(); f.assign(f.mul(f).mul(L.float(3).sub(f.mul(2))));
      var c = function (x, y, z) { return h31(i.add(L.vec3(x, y, z))); };
      return L.mix(L.mix(L.mix(c(0, 0, 0), c(1, 0, 0), f.x), L.mix(c(0, 1, 0), c(1, 1, 0), f.x), f.y), L.mix(L.mix(c(0, 0, 1), c(1, 0, 1), f.x), L.mix(c(0, 1, 1), c(1, 1, 1), f.x), f.y), f.z); }));
  }
  // der Stoff des Leibs (FS_PERSON / VS_PERSON des Entwurfs): die Albedo × (0,88 + 0,24 vn3(P·38)) (das Gewebe), × vAO = mix(0,42; 1;
  // smoothstep(0; 1,1; y über dem Grund)) (der Schatten der Menge an den Beinen), Rumpf und Becken × 0,95 — die Farbe trägt die Instanz
  function leibStoff(rauh, teil, grundY) {
    var L = V.TSL, vn3 = vn3Knoten(), y = L.positionWorld.y.sub(grundY);
    var ao = L.mix(L.float(0.42), L.float(1), L.smoothstep(0, 1.1, y)).mul(teil === 'rumpf' || teil === 'becken' ? 0.95 : 1);
    var m = new V.MeshStandardNodeMaterial({ roughness: rauh, metalness: 0, side: V.DoubleSide });
    m.colorNode = L.vec4(L.vec3(vn3(L.positionWorld.mul(38)).mul(0.24).add(0.88).mul(ao)), 1);
    return m;
  }
  function laub() {
    var L = V.TSL, So = STUDIO.buehne.sonne, vn3 = vn3Knoten();
    var P = L.positionLocal;
    var m = new V.MeshStandardNodeMaterial({ roughness: 0.9, metalness: 0 });
    m.opacityNode = vn3(P.mul(4.3)).add(vn3(P.mul(11)).mul(0.5)); m.alphaTest = 0.42; // if (hole < .42) discard
    var q = P.mul(6.5), pn = L.vec3(vn3(q), vn3(q.add(17.1)), vn3(q.add(33.7))).sub(0.5).mul(1.8);
    m.normalNode = L.normalize(L.normalView.add(L.cameraViewMatrix.mul(L.vec4(pn, 0)).xyz));
    var alb = L.attribute('color', 'vec3').mul(vn3(P.mul(13)).mul(0.8).add(0.6));
    m.colorNode = L.vec4(alb, 1);
    var licht = L.uniform(new V.Color()), zu = L.uniform(new V.Vector3(0, 1, 0));
    licht.onRenderUpdate(function () { licht.value.copy(So.color).multiplyScalar(So.intensity); });
    zu.onRenderUpdate(function () { zu.value.subVectors(So.position, So.target.position).normalize(); });
    var Vv = L.normalize(L.cameraPosition.sub(L.positionWorld));
    m.emissiveNode = alb.mul(licht).mul(0.45 / Math.PI).mul(L.pow(L.max(L.dot(Vv, zu.negate()).mul(0.5).add(0.5), 0), 3));
    return m;
  }
  // ---------------------------------------------------------------- die Menge: der Ort (Funktion), der Leib (menge-core), die Tracht
  function menge(o) {
    var MC = window.__mengeCore, SC = window.__samenCore, KC = window.__koerperCore;
    var r0 = SC.mulberry32(SC.samenSaat(o.saat, 'kreuzung'));
    var ort = { region: o.region, jahr: o.jahr, g: o.g, g0: KC.LEIB.sprung.refG };
    var leute = [];
    for (var i = 0; i < o.n; i++) {
      var r = SC.mulberry32(SC.samenSaat(o.saat, 'mensch:' + i));
      var p = MC.mensch(r, ort);
      // die Tracht (der Entwurf, Tokio: 30 % der Männer im Hemd, 32 % der Frauen im Rock)
      var biz = !p.frau && !p.kind && !p.alt && r() < 0.3;
      var top = lin(wahl(r, TRACHT.oben)), bot = lin(wahl(r, TRACHT.unten)), sleeve = r() < 0.45 ? 1 : 0, skirt = 0;
      if (biz) { top = lin(r() < 0.85 ? '#ecedea' : '#bfcbe0'); bot = lin(r() < 0.6 ? '#141414' : '#1d2232'); sleeve = r() < 0.6 ? 1 : 0; }
      if (p.frau && r() < 0.32) { skirt = 1; bot = lin(wahl(r, TRACHT.rock)); }
      var shoe = r() < 0.27 ? 0.55 + r() * 0.2 : 0.015 + r() * 0.04, tan = 0.9 + r() * 0.2, sk = lin(HAUT[Math.floor(r() * HAUT.length)]).map(function (c) { return c * tan; });
      var bag = biz ? (r() < 0.8 ? 1 : 0) : r() < (p.frau ? 0.55 : 0.3) ? 1 : r() < 0.14 ? 2 : 0, bagShade = r() < 0.75 ? 0.012 + r() * 0.03 : 0.2 + r() * 0.25;
      var hairLen = p.frau ? 0.45 + r() * 0.55 : r() * 0.12, hairBr = (p.frau ? r() < 0.35 : r() < 0.12) ? 0.4 + r() * 0.6 : 0, phone = !p.kind && r() < 0.09 ? 1 : 0;
      var q = { p: p, fem: p.frau ? 1 : 0, top: top, bot: bot, sleeve: sleeve, skirt: skirt, shoe: shoe, skin: sk, bag: bag, bagShade: bagShade, hairLen: hairLen, hairBr: p.alt ? 2 : hairBr, phone: phone, phase0: r() * 6.2832 };
      // der Weg (der Entwurf: 80 % über die Kreuzung, 10 % warten an der Ecke, 10 % entlang dem Gehweg)
      var w = r0();
      if (w < ANTEIL[0]) {
        var x = r(), acc = 0, ri = 0; for (var k = 0; k < ROUTEN.length; k++) { acc += ROUTEN[k][4]; if (x <= acc) { ri = k; break; } }
        var R = ROUTEN[ri], rev = r() < 0.5;
        Object.assign(q, { mode: 0, route: ri, ax: rev ? R[2] : R[0], az: rev ? R[3] : R[1], bx: rev ? R[0] : R[2], bz: rev ? R[1] : R[3], s0: r(), hw: R[5], wob: MC.normal ? 0 : 0, wurf: SC.samenSaat(o.saat, 'weg:' + i) });
        q.wob = (r() - 0.5) * 0.32; q.curv = (r() - 0.5) * 2.4;
      } else if (w < ANTEIL[1]) {
        var W = WARTEN[Math.floor(r() * 4)], fx = Math.pow(r(), 1.8), fz = Math.pow(r(), 1.8);
        Object.assign(q, { mode: 1 });
        q.x = (W[0] < 0 && W[1] < 0) || W[1] <= -12 ? W[1] - (W[1] - W[0]) * fx : W[0] + (W[1] - W[0]) * fx;
        q.z = W[2] < 0 ? W[3] - (W[3] - W[2]) * fz : W[2] + (W[3] - W[2]) * fz;
        q.yaw = Math.atan2(-1 - q.x, -4 - q.z) + (r() - 0.5) * 1.2;
      } else {
        var W2 = WARTEN[Math.floor(r() * 4)];
        Object.assign(q, { mode: 2, x0: W2[0], x1: W2[1], z: W2[2] + (W2[3] - W2[2]) * r(), u0: r(), dir: r() < 0.5 ? 1 : -1 });
      }
      leute.push(q);
    }
    // das Tempo im Gedränge: je Strecke die Dichte ihres Bands (Gehende ÷ Länge × Breite) — menge-core `schritt` (Weidmann 1993)
    var jeRoute = ROUTEN.map(function () { return 0; });
    leute.forEach(function (q) { if (q.mode === 0) jeRoute[q.route]++; });
    leute.forEach(function (q) {
      if (q.mode === 0) { var R = ROUTEN[q.route], Lr = Math.hypot(R[2] - R[0], R[3] - R[1]); q.L = Lr; q.rho = jeRoute[q.route] / (Lr * 2 * R[5]); q.v = MC.schritt(q.p.v, q.rho); }
      else q.v = q.mode === 1 ? 0 : q.p.v;
      q.amp = q.mode === 1 ? 0 : Math.min(1.25, Math.max(0.55, q.v / 1.3));
      q.takt = q.mode === 1 ? 0 : q.v / (2 * q.p.schritt);
    });
    return leute;
  }
  // der Ort jedes Menschen zur Zeit t — eine Funktion (die Runde k trägt ihren eigenen Seitversatz aus ihrem Wurf), dann EIN Schritt
  // des Ausweichens aus den Orten dieses Bilds (menge-core `raum`), ohne Gedächtnis
  function orte(leute, t) {
    var MC = window.__mengeCore, SC = window.__samenCore, n = leute.length, i;
    for (i = 0; i < n; i++) {
      var q = leute[i];
      if (q.mode === 0) {
        var u = q.s0 + q.v * t / (q.L * 1.08), k = Math.floor(u), s = (u - k) * 1.08 - 0.04;
        var lat = (SC.mulberry32((q.wurf ^ (k * 2654435761)) >>> 0)() * 2 - 1) * q.hw;
        var dx = q.bx - q.ax, dz = q.bz - q.az, ux = dx / q.L, uz = dz / q.L, bow = q.curv * Math.sin(Math.PI * Math.min(1, Math.max(0, s)));
        q.lat = lat + bow; q.x = q.ax + dx * s - uz * q.lat; q.z = q.az + dz * s + ux * q.lat; q.yaw = Math.atan2(ux, uz) + q.wob * 0.5;
      } else if (q.mode === 2) {
        var w = q.x1 - q.x0; q.x = q.x0 + bruch(q.u0 + q.dir * q.v * t / w) * w; q.yaw = q.dir > 0 ? 1.5708 : -1.5708;
      }
      q.ph = q.phase0 + 6.2832 * q.takt * t;
      q.ox = q.x; q.oz = q.z;
    }
    // das Ausweichen: die Nachbarn im Gitter von 1,2 m, die Abstoßung des Entwurfs (Seitversatz für Gehende, Ort für Stehende)
    var grid = new Map(), key = function (a, b) { return a * 100003 + b; };
    for (i = 0; i < n; i++) { var g = key(Math.floor(leute[i].ox / 1.2), Math.floor(leute[i].oz / 1.2)); var c = grid.get(g); if (!c) grid.set(g, (c = [])); c.push(i); }
    for (i = 0; i < n; i++) {
      var p = leute[i], gx = Math.floor(p.ox / 1.2), gz = Math.floor(p.oz / 1.2), fx = 0, fz = 0;
      for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { var C = grid.get(key(gx + a, gz + b)); if (!C) continue;
        for (var j = 0; j < C.length; j++) { if (C[j] === i) continue; var o = leute[C[j]], ex = p.ox - o.ox, ez = p.oz - o.oz, d2 = ex * ex + ez * ez, md = MC.raum(p.p.H, o.p.H);
          if (d2 < md * md && d2 > 1e-6) { var d = Math.sqrt(d2), f = (md - d) / d; fx += ex * f; fz += ez * f; } } }
      p.x = p.ox + fx * 0.25; p.z = p.oz + fz * 0.25;
    }
  }

  // ---------------------------------------------------------------- das Skelett des Entwurfs (VS_PERSON) — je Teil die Matrix
  var M16 = new Float32Array(16);
  // R = Ryaw · rB(b) · rA(a) (rA, rB des Entwurfs), Spalten × dm, dann der Ort O in der Welt
  function setze(arr, off, O, a, b, dm, cy, sy, X, Z) {
    var ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    // rA(e) → (x, y c + z s, −y s + z c); rB → (x cb − y sb, x sb + y cb, z); Ryaw → (x cy + z sy, y, −x sy + z cy)
    var e = [[1, 0, 0], [0, ca, -sa], [0, sa, ca]];
    for (var k = 0; k < 3; k++) { var v = e[k], x = v[0] * cb - v[1] * sb, y = v[0] * sb + v[1] * cb, z = v[2];
      arr[off + 4 * k] = (x * cy + z * sy) * dm[k]; arr[off + 4 * k + 1] = y * dm[k]; arr[off + 4 * k + 2] = (-x * sy + z * cy) * dm[k]; arr[off + 4 * k + 3] = 0; }
    arr[off + 12] = O[0] * cy + O[2] * sy + X; arr[off + 13] = O[1]; arr[off + 14] = -O[0] * sy + O[2] * cy + Z; arr[off + 15] = 1;
  }
  function rA(v, a) { var c = Math.cos(a), s = Math.sin(a); return [v[0], v[1] * c + v[2] * s, -v[1] * s + v[2] * c]; }
  function rB(v, b) { var c = Math.cos(b), s = Math.sin(b); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; }
  function ld(a, b) { return rB(rA([0, -1, 0], a), b); }
  function add(a, b, s) { s = s == null ? 1 : s; return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function leib(q, T) {
    var P = q.p, H = P.H, fem = q.fem, hf = P.hf, gi = P.bau, amp = q.amp, ph = q.ph, hipF = P.hipF, stoop = P.neigung, phone = q.phone;
    var headH = hf * H, child = Math.max(0, Math.min(1, (hf - 0.135) / 0.05));
    var hipY0 = hipF * H, ankH = 0.039 * H, legL = hipY0 - ankH, thL = legL * 0.52, shL = legL * 0.48, neckL = 0.052 * H * (1 - 0.45 * child), shY0 = H - headH - neckL;
    var shW = (0.259 - 0.03 * fem) * H * (1 + (0.86 - 1) * child) * (1 + (gi - 1) * 0.5), hipW = (0.191 + 0.014 * fem) * H * gi;
    var sL = Math.sin(ph), sR = -sL, hL = amp * (0.3 * sL + 0.05), hR = amp * (0.3 * sR + 0.05);
    var kL = 0.05 + amp * 0.95 * Math.pow(Math.max(Math.cos(ph + 0.35), 0), 2), kR = 0.05 + amp * 0.95 * Math.pow(Math.max(-Math.cos(ph + 0.35), 0), 2);
    var aL = hL - kL, aR = hR - kR, yL = thL * Math.cos(hL) + shL * Math.cos(aL), yR = thL * Math.cos(hR) + shL * Math.cos(aR);
    var hipY = Math.max(yL, yR) + ankH, lean = 0.05 * amp + stoop, hipC = [0, hipY, 0];
    var UP = function (v) { return add(hipC, rA(v, -lean)); };
    var Sc = UP([0, shY0 - hipY0, 0]), headA = -(0.6 * lean + phone * 0.5), Hc = UP([0, shY0 - hipY0 + neckL + headH * 0.47, 0.012 * H]);
    var cy = Math.cos(q.yaw), sy = Math.sin(q.yaw), X = q.x, Z = q.z;
    var put = function (name, O, a, b, dm, col) { var t = T[name], n = t.n++; setze(t.arr, 16 * n, O, a, b, dm, cy, sy, X, Z); t.col[3 * n] = col[0]; t.col[3 * n + 1] = col[1]; t.col[3 * n + 2] = col[2]; };
    var skin = q.skin, top = q.top, bot = q.bot, shoe = [q.shoe, q.shoe, q.shoe];
    var hb = q.hairBr, hair = [0.01 + 0.075 * Math.min(hb, 1), 0.009 + 0.039 * Math.min(hb, 1), 0.008 + 0.016 * Math.min(hb, 1)]; if (hb >= 1.5) hair = [0.2, 0.195, 0.19];
    put('becken', UP([0, 0.035 * H, 0]), -lean, 0, [hipW * 0.5, 0.075 * H, 0.07 * H * gi], bot);
    put('rumpf', add(Sc, rA([0, 0.012 * H, 0], -lean)), -lean, 0, [shW * 0.44, shY0 - hipY0 - 0.03 * H, 0.064 * H * gi * (1 + 0.08 * fem)], top);
    put('hals', UP([0, shY0 - hipY0 + neckL + 0.012 * H, 0.004 * H]), -lean, 0, [0.026 * H, neckL + 0.03 * H, 0.029 * H], skin);
    put('kopf', Hc, headA, 0, [0.36 * headH, 0.5 * headH, 0.43 * headH], skin);
    var hl = q.hairLen, hi = hl < 0.3 ? 0 : hl < 0.75 ? 1 : 2, HL = HAAR_L[hi];
    put('haar' + hi, add(Hc, rA([0, 0.06 * headH - HL * 0.22 * headH, -0.06 * headH], headA)), headA, 0, [0.395 * headH, (0.53 + HL * 0.25) * headH, 0.475 * headH], hair);
    for (var s = -1; s <= 1; s += 2) {
      var hh = s < 0 ? hL : hR, aa = s < 0 ? aL : aR, hip = [s * 0.052 * H, hipY, 0], knee = add(hip, ld(hh, s * 0.02), thL), ank = add(knee, ld(aa, s * 0.01), shL);
      put('ober', hip, hh, s * 0.02, [0.055 * H * gi, thL, 0.057 * H * gi], bot);
      put('unter', knee, aa, s * 0.01, [0.037 * H * gi, shL, 0.04 * H * gi], q.skirt ? skin.map(function (c) { return c * 0.8; }) : bot);
      put('fuss', add(ank, [0, -0.015 * H, -0.03 * H]), 1.5708 + 0.9 * Math.min(aa + 0.1, 0), 0, [0.03 * H, 0.105 * H, 0.024 * H], shoe);
      var sw = (s < 0 ? sR : sL) * 0.3 * amp, ph2 = s > 0 ? phone : 0, Sj = UP([s * (shW * 0.5 - 0.026 * H), shY0 - hipY0 - 0.026 * H, 0]);
      var ua = sw + ph2 * 0.3, ub = s * (0.08 + 0.04 * gi), fa = ua + 0.2 + 0.15 * amp + ph2 * 1.2, armD = [0.031 * H * gi, 0.186 * H, 0.033 * H * gi], el = add(Sj, ld(ua, ub), 0.186 * H), uD = [0.025 * H * gi, 0.205 * H, 0.026 * H * gi];
      put('oarmA', Sj, ua, ub, armD, top); put('oarmB', Sj, ua, ub, armD, q.sleeve ? top : skin);
      put('uarm', el, fa, ub * 0.5, uD, q.sleeve ? top : skin); put('hand', el, fa, ub * 0.5, uD, skin);
    }
    if (q.skirt) put('rock', UP([0, 0.06 * H, 0]), -lean, 0, [hipW * 0.56, 0.235 * H, 0.078 * H * gi * 1.15], bot);
    if (q.bag > 1.5) put('tasche', add(Sc, rA([0, -0.03 * H, -(0.064 * H * gi + 0.045 * H)], -lean)), -lean, 0, [0.12 * H, 0.24 * H, 0.05 * H], [q.bagShade, q.bagShade, q.bagShade]);
    else if (q.bag > 0.5) put('tasche', [hipW * 0.5 + 0.03 * H, hipY + 0.09 * H, 0.01 * H], 0, 0, [0.028 * H, 0.15 * H, 0.1 * H], [q.bagShade, q.bagShade, q.bagShade]);
  }

  // ---------------------------------------------------------------- der Takt: Orte zur Zeit, die Menschen im Blick, ihre Glieder
  var _kugel = new V.Sphere(), _pv = new V.Matrix4(), _inv = new V.Matrix4(), _kp = new V.Vector3();
  function takt(dt) {
    var K = KREUZUNG; if (!K.an) return false;
    var t0 = performance.now();
    K.t += dt;
    orte(K.leute, K.t);
    // der Blick ist die Kamera, die zuletzt zeichnete (die Bühne, eine gesetzte Pose der Werkbank) — nie eine gedachte
    var kam = K.kamera || camera; kam.updateMatrixWorld(); K.gr.updateMatrixWorld();
    _pv.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse).multiply(K.gr.matrixWorld); K.frustum.setFromProjectionMatrix(_pv, kam.coordinateSystem);
    var T = K.teile, Tf = K.fern, name; [T, Tf].forEach(function (X) { if (X) for (var nm in X) X[nm].n = 0; });
    // DIE STUFE NACH DER GRÖSSE AM SCHIRM: die Höhe des Menschen in Pixeln (H · f ÷ Abstand, f = halbe Bildhöhe ÷ tan(fov/2)); unter
    // ernPx trägt ihn die ferne Form (dieselben Glieder, weniger Ecken) — die Kosten folgen dem Schirm, nie der Zahl der Menschen
    K.gr.worldToLocal(_kp.setFromMatrixPosition(kam.matrixWorld)); var fPx = 0.5 * STUDIO.buehne.renderer.domElement.height / Math.tan((kam.fov || 46) * Math.PI / 360);
    var sicht = 0, fern = 0;
    for (var i = 0; i < K.leute.length; i++) { var q = K.leute[i]; _kugel.center.set(q.x, q.p.H * 0.5, q.z); _kugel.radius = q.p.H * 1.2;
      if (!K.alle && !K.frustum.intersectsSphere(_kugel)) continue;
      var px = q.p.H * fPx / Math.max(0.1, Math.hypot(q.x - _kp.x, q.p.H * 0.5 - _kp.y, q.z - _kp.z)), weit = Tf && px < K.fernPx; if (weit) fern++; leib(q, weit ? Tf : T);
      if (K.blob) { var ba = K.blob.instanceMatrix.array, bo = 16 * sicht, bs = 0.36 * q.p.H; ba.fill(0, bo, bo + 16); ba[bo] = bs; ba[bo + 5] = 1; ba[bo + 10] = bs; ba[bo + 12] = q.x; ba[bo + 13] = 0.012; ba[bo + 14] = q.z; ba[bo + 15] = 1; }
      sicht++; }
    if (K.blob) { K.blob.count = sicht; K.blob.instanceMatrix.needsUpdate = true; }
    [T, Tf].forEach(function (X) { if (X) for (var nm in X) { var t = X[nm]; t.mesh.count = t.n; t.mesh.instanceMatrix.needsUpdate = true; if (t.mesh.instanceColor) t.mesh.instanceColor.needsUpdate = true; } });
    // der Schatten der Menge folgt ihr: die Karte der Sonne steht still (autoUpdate aus), ein Takt der Menge ist eine Änderung des Schirms
    var So = STUDIO.buehne && STUDIO.buehne.sonne; if (So && So.shadow) So.shadow.needsUpdate = true;
    K.imBlick = sicht; K.imFern = fern; K.msTakt = K.msTakt * 0.9 + (performance.now() - t0) * 0.1;
    return true;
  }

  // ---------------------------------------------------------------- die Reihe
  // o: { saat, region, jahr, einzug (Menschen, deren Wege über den Platz gehen), hoehe (° der Sonne) + seite ('frueh'|'spaet') oder uhr
  // (0..1, die Uhr der Bühne), phase (die Phase des Jahrs), tag (der Tag der Welt → Wochentag), koerper (der Planet: PLANET_ERDE oder ein
  // Körper des Plans), t (s), bilder (die Zahl der gemessenen Bilder) }
  async function reiheDerKreuzung(o) {
    o = Object.assign({ saat: '7', region: 'fernost', jahr: 2026, einzug: 6450, hoehe: 31, seite: 'spaet', wetter: 'sunny', fernStufe: 0.5, fernPx: 140, sicht: 3.912 / 0.0026, tag: 1, t: 12, bilder: 60 }, o || {});
    await STUDIO.steht;
    var MC = window.__mengeCore, PC = window.__planetCore, KC = window.__koerperCore;
    if (!MC || typeof MC.mensch !== 'function' || typeof MC.unterwegs !== 'function') throw new Error('KÖRPERSTUDIO: menge-core `mensch`/`unterwegs` fehlt (die Kreuzung liest das Gesetz der Menge)');
    var _reihe = window.__reiheTeile || []; reiheFort(_reihe); _reihe = window.__reiheTeile = [];
    if (STUDIO.wurzel) STUDIO.wurzel.visible = false; play.on = false; parkGroup.visible = false;
    var B = STUDIO.buehne;
    // DIE UHR UND DIE SONNE DER BÜHNE (die Welt): die Phase des Jahrs, dann die Stunde, zu der die Sonne der Welt `hoehe` Grad steht
    if (o.phase != null) await B.jahr(o.phase);
    // DAS WETTER DES ORTS ist ein Wort der Welt (WEATHER_INTENSITY), nie das der Heimat, die zufällig offen ist: der Entwurf stand unter
    // klarem Himmel (tiefe Sonne, lange Schatten) — ohne Wort erbte die Kreuzung den Sturm der Heimat (Sonne 7,8e-5, kein Schatten)
    if (o.wetter) await B.wetter(o.wetter);
    // DIE SICHT DES ORTS: der Dunst der Straßenschlucht (der Entwurf: Extinktion 0,0026/m, Koschmieder V = 3,912/β = 1 505 m — WMO
    // „Dunst“ 1–5 km), in DERSELBEN Luft der Welt (B.luft → _luftDerWelt), nie ein Nebel des Werks daneben
    if (B.luft) await B.luft(o.sicht);
    var uhr = o.uhr != null ? o.uhr : B.stunden(o.hoehe)[o.seite];
    await B.uhr(uhr);
    var koerper = o.koerper || PC.PLANET_ERDE;
    var stunde = uhr * koerper.tagStunden;
    var wt = ((Math.floor(o.tag) % 7) + 7) % 7;
    var anteil = MC.unterwegs(stunde * 24 / koerper.tagStunden, wt);
    var n = o.n != null ? o.n : Math.round(o.einzug * anteil);
    KREUZUNG.zufall = function (s) { return window.__samenCore.mulberry32(s); };
    // die Kreuzung im Rahmen der Sonne: der Entwurf stand im Gegenlicht (seine Sonne aus −x −z); die Bühne dreht die Kreuzung EINMAL
    // je Ort so, dass die Sonne der Welt zur Stunde des Entwurfs (31°, spät) dort steht — der Ort hält seine Lage, die Sonne wandert
    var s31 = B.stunden(31).spaet, sNow = B.welt.richtung.clone();
    if (Math.abs(uhr - s31) > 1e-6) { await B.uhr(s31); }
    var sE = B.welt.richtung.clone(); if (Math.abs(uhr - s31) > 1e-6) await B.uhr(uhr);
    var dreh = Math.atan2(sE.x, sE.z) - Math.atan2(SONNE_ENTWURF[0], SONNE_ENTWURF[2]);
    var gr = new V.Group(); gr.scale.setScalar(1 / M_E); gr.rotation.y = dreh; labor.add(gr); _reihe.push(gr);
    KREUZUNG.gr = gr;
    // das WERK der Bühne ist die Menge (B.stelle rahmt es: der Schatten der Sonne spannt über die Menge, nie über 800 m Asphalt)
    var werk = new V.Group(); gr.add(werk); window.__g = werk;
    // der Boden: Asphalt weit, die Kreuzung 120 × 120 m als Bild des Gesetzes (FS_GROUND)
    var weit = new V.Mesh(new V.PlaneGeometry(6000, 6000), new V.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.9 })); weit.rotation.x = -Math.PI / 2; weit.position.y = 0.02; weit.receiveShadow = true; gr.add(weit);
    var Wb = 120, bodenT = bodenTextur(o.bodenPx || 3072, Wb), boden = new V.Mesh(new V.PlaneGeometry(Wb, Wb), new V.MeshStandardMaterial({ map: bodenT, roughness: 0.85 }));
    boden.rotation.x = -Math.PI / 2; boden.position.y = 0.03; boden.receiveShadow = true; gr.add(boden);
    // der Rückstrahl der Welt (welt-licht `bodenSetzen`) liest den Boden des Orts — Asphalt, Zebra, Klinker im Mittel —, nie das Gras
    // der Bühne: der grüne Rückstrahl färbte jedes weiße Hemd und jede Fassade gelbgrün (der Entwurf: uGndA 0,36/0,31/0,26 warm-grau)
    if (B.welt && B.welt.bodenSetzen) B.welt.bodenSetzen(bodenT.mittel);
    var trisHaus = haeuser(gr) + kulisse(gr);
    // die Menge
    var leute = menge({ saat: o.saat, region: o.region, jahr: o.jahr, g: koerper.g, n: n });
    // zwei Stufen der Form: der Entwurf (nah) und die ferne (o.fernStufe der Ecken, unter o.fernPx Pixeln Höhe am Schirm)
    var T = teile(), Tf = o.fernStufe > 0 && o.fernStufe < 1 ? teile(o.fernStufe) : null, tris = 0, name;
    gr.updateMatrixWorld(true); var grundY = gr.localToWorld(new V.Vector3(0, 0, 0)).y;
    [T, Tf].forEach(function (X) { if (X) for (var name in X) { var t = X[name], cap = Math.max(1, n * t.je);
      var m = new V.InstancedMesh(t.geo, leibStoff(t.rauh, name, grundY), cap);
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0;
      t.arr = m.instanceMatrix.array; m.instanceColor = new V.InstancedBufferAttribute(new Float32Array(cap * 3), 3); t.col = m.instanceColor.array; t.mesh = m; t.n = 0; werk.add(m); } });
    // der Fleck unter jedem Menschen (FS_BLOB des Entwurfs: a = e^(−3,2 d)·0,62·(1 − d), d = |c|², Halbmesser 0,36 H): Schwarz mit Deckung a
    // ist dst·(1 − a), dasselbe wie das Vielfache des Entwurfs, unabhängig von der Vor-Belichtung der Kette
    var Lt = V.TSL, bg = new V.PlaneGeometry(2, 2); bg.rotateX(-Math.PI / 2);
    var bm = new V.MeshBasicNodeMaterial({ transparent: true, depthWrite: false }), bc = Lt.uv().mul(2).sub(1), bd = Lt.dot(bc, bc);
    bm.colorNode = Lt.vec3(0); bm.opacityNode = Lt.exp(bd.mul(-3.2)).mul(0.62).mul(Lt.float(1).sub(bd)).mul(Lt.step(bd, 1)); bm.fog = false;
    var blob = new V.InstancedMesh(bg, bm, Math.max(1, n)); blob.frustumCulled = false; blob.count = 0; blob.castShadow = blob.receiveShadow = false; werk.add(blob);
    Object.assign(KREUZUNG, { an: true, t: o.t, leute: leute, teile: T, fern: Tf, fernPx: o.fernPx, frustum: new V.Frustum(), msTakt: 0, kamera: null, blob: blob });
    [T, Tf].forEach(function (X) { if (X) X.kopf.mesh.onBeforeRender = function (r, s, kam) { if (kam && kam.isPerspectiveCamera) KREUZUNG.kamera = kam; }; });
    // die Sonne der Bühne über der Kreuzung, ihr Schatten über 100 m
    var S = B.sonne;
    if (S.shadow.mapSize.x < 4096) { S.shadow.mapSize.set(4096, 4096); if (S.shadow.map) { S.shadow.map.dispose(); S.shadow.map = null; } }
    gr.updateMatrixWorld(true); var mitte = gr.localToWorld(new V.Vector3(-1, 0, -5)); KREUZUNG.alle = true; takt(0); KREUZUNG.alle = false; [T, Tf].forEach(function (X) { if (X) for (var nm in X) X[nm].mesh.boundingBox = null; }); if (B.stelle) B.stelle(werk); else B.sonneUeber(mitte.x, 0, mitte.z); S.shadow.needsUpdate = true;
    // die Sicht des Entwurfs (im Rahmen der Kreuzung)
    var kam = gr.localToWorld(new V.Vector3().fromArray(KAM)), ziel = gr.localToWorld(new V.Vector3().fromArray(ZIEL)); // (der Rahmen der Kreuzung im Labor: Ort, Drehung, Maßstab)
    var sicht = function (k, z) { return k.toArray().map(function (v) { return +v.toFixed(2); }).join(',') + '>' + z.toArray().map(function (v) { return +v.toFixed(2); }).join(','); };
    window.__reiheSichten = 'entwurf=' + sicht(kam, ziel);
    if (KREUZUNG.maxAlt == null) KREUZUNG.maxAlt = controls.maxDistance; controls.maxDistance = Infinity; // (die Sicht des Entwurfs steht 35 m vor ihrem Ziel)
    camera.fov = FOV; camera.updateProjectionMatrix(); camera.position.copy(kam); controls.target.copy(ziel); controls.update();
    // die Kosten am Schirm: Bilder der Bühne, je Bild die ms (rAF), Dreiecke und Aufrufe des Renderers
    for (var w = 0; w < 4; w++) await new Promise(function (ok) { requestAnimationFrame(ok); });
    var dts = [], last = performance.now(), info = B.renderer.info, tri = 0, calls = 0, triV = 0, callV = 0;
    for (var f = 0; f < o.bilder; f++) { await new Promise(function (ok) { requestAnimationFrame(ok); }); var jetzt = performance.now(); dts.push(jetzt - last); last = jetzt;
      if (info && info.render) { var t1 = info.render.triangles || 0, c1 = info.render.drawCalls || info.render.calls || 0; if (f > 0 && t1 >= triV) { tri = Math.max(tri, t1 - triV); calls = Math.max(calls, c1 - callV); } triV = t1; callV = c1; } }
    dts.sort(function (a, b) { return a - b; });
    var trisMensch = 0; for (name in T) trisMensch += T[name].tris * (name.indexOf('haar') === 0 ? 1 / 3 : name === 'rock' ? 0.16 : name === 'tasche' ? 0.4 : T[name].je);
    var trisMenschFern = 0; if (Tf) for (name in Tf) trisMenschFern += Tf[name].tris * (name.indexOf('haar') === 0 ? 1 / 3 : name === 'rock' ? 0.16 : name === 'tasche' ? 0.4 : Tf[name].je);
    var trisBlick = 0; [T, Tf].forEach(function (X) { if (X) for (var nm in X) trisBlick += X[nm].tris * X[nm].mesh.count; });
    var H = leute.map(function (q) { return q.p.H; }), Hm = H.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, H.length);
    var erw = leute.filter(function (q) { return !q.p.kind; }), Hmann = erw.filter(function (q) { return !q.p.frau; }), Hfrau = erw.filter(function (q) { return q.p.frau; });
    var mittel = function (L) { return L.length ? +(100 * L.reduce(function (a, q) { return a + q.p.H; }, 0) / L.length).toFixed(1) : null; };
    var mass = {
      ort: { saat: o.saat, region: o.region, population: MC.STATUR.region[o.region] || o.region, jahr: o.jahr, g: koerper.g, tag: o.tag, wochentag: wt, uhr: +uhr.toFixed(4), stunde: +stunde.toFixed(2), sonneGrad: +(Math.asin(B.welt.richtung.y) * 180 / Math.PI).toFixed(1), einzug: o.einzug, unterwegs: +anteil.toFixed(4) },
      menschen: n, imBlick: KREUZUNG.imBlick, kinder: leute.filter(function (q) { return q.p.kind; }).length, alte: leute.filter(function (q) { return q.p.alt; }).length,
      hoeheCm: { mittel: +(100 * Hm).toFixed(1), mann: mittel(Hmann), frau: mittel(Hfrau) },
      dreieckeJeMensch: Math.round(trisMensch), dreieckeJeMenschFern: Math.round(trisMenschFern), imFern: KREUZUNG.imFern, dreieckeMengeImBlick: trisBlick, dreieckeHaeuser: trisHaus, dreieckeBild: tri, aufrufe: calls,
      msBild: { p50: +dts[Math.floor(dts.length * 0.5)].toFixed(1), p95: +dts[Math.floor(dts.length * 0.95)].toFixed(1) }, msTakt: +KREUZUNG.msTakt.toFixed(2),
      selbsttest: MC.selbsttest(), kamera: camera.position.toArray().map(function (v) { return +v.toFixed(2); }).join(","),
      verteilung: (function () { var h = [0, 0, 0, 0, 0, 0], m = [0, 0, 0], x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; leute.forEach(function (q) { m[q.mode]++; if (q.mode === 0) h[q.route]++; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }); return JSON.stringify({ wege: m, routen: h, x: [+x0.toFixed(1), +x1.toFixed(1)], z: [+z0.toFixed(1), +z1.toFixed(1)], labor: [labor.scale.x, M_E, +dreh.toFixed(3)] }); })(),
    };
    mass.ort = JSON.stringify(mass.ort); mass.hoeheCm = JSON.stringify(mass.hoeheCm); mass.msBild = JSON.stringify(mass.msBild); mass.selbsttest = mass.selbsttest.length ? mass.selbsttest.join(" | ") : "heil"; mass.sicht = window.__reiheSichten;
    return (window.__reiheMass = mass);
  }
  KREUZUNG.ruhe = function () { KREUZUNG.an = false; KREUZUNG.kamera = null; if (STUDIO.buehne && STUDIO.buehne.luft) STUDIO.buehne.luft(null); if (KREUZUNG.maxAlt != null) { controls.maxDistance = KREUZUNG.maxAlt; KREUZUNG.maxAlt = null; } };
  window.reiheDerKreuzung = reiheDerKreuzung;
  window.kreuzungTakt = takt;
})();
