const B = window.__lueckeBilder || []; if (!B.length) return JSON.stringify({ n: 0 });
const W = 640, H = 360, nach = [...B].sort((x, y) => y.luecke - x.luecke), mitte = B[Math.floor(B.length / 2)];
const wahl = [nach[0], mitte === nach[0] ? B[Math.floor(B.length / 2) - 1] : mitte];
const bild = (x) => { const c = document.createElement("canvas"); c.width = 3 * W; c.height = H; const g = c.getContext("2d");
  const m = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { const d = [0, 1, 2].some((k) => Math.abs(x.a[i * 4 + k] - x.b[i * 4 + k]) > 32); m[i * 4] = d ? 255 : x.b[i * 4] * 0.35; m[i * 4 + 1] = d ? 0 : x.b[i * 4 + 1] * 0.35; m[i * 4 + 2] = d ? 0 : x.b[i * 4 + 2] * 0.35; m[i * 4 + 3] = 255; }
  const put = (u, o) => { const id = new ImageData(new Uint8ClampedArray(u.slice ? u.slice(0, W * H * 4) : u), W, H); for (let i = 3; i < W * H * 4; i += 4) id.data[i] = 255; g.putImageData(id, o, 0); };
  put(x.a, 0); put(x.b, W); put(m, 2 * W);
  g.strokeStyle = "#ff0"; g.lineWidth = 2; const [kx, ky] = x.kachel.split("/").map(Number); for (const o of [0, W, 2 * W]) g.strokeRect(o + kx * W / 8, ky * H / 6, W / 8, H / 6);
  return c.toDataURL("image/png").split(",")[1]; };
return JSON.stringify({ n: B.length, liste: B.map((x) => [x.n, x.weg, +(100 * x.luecke).toFixed(1), x.kachel, +(100 * x.mittel).toFixed(2)]), wahl: wahl.map((x) => ({ n: x.n, weg: x.weg, luecke: x.luecke, kachel: x.kachel, png: bild(x) })) });
