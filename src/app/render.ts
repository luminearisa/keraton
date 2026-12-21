import { World, tiles, W, H, dist, type Person } from "./world";
const images: Record<string, HTMLImageElement> = {};
for (const name of [
  ...Object.keys(Object.fromEntries(tiles.flat().map((t) => [t, 1]))),
  "0",
  "1",
  "2",
  "3",
  "actors",
  "tree0",
  "tree1",
  "road",
]) {
  const im = new Image();
  im.src =
    "/" + name + (/^[0-3]$|actors|tree|road/.test(name) ? ".png" : ".jpg");
  images[name] = im;
}
function poly(
  c: CanvasRenderingContext2D,
  points: number[],
  color: string,
  line: string,
  width = 2,
) {
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  c.strokeStyle = line;
  c.lineWidth = width;
  c.stroke();
}
export function paint(canvas: HTMLCanvasElement, w: World) {
  const c = canvas.getContext("2d")!,
    dpr = Math.min(devicePixelRatio, 2),
    width = canvas.clientWidth,
    height = canvas.clientHeight;
  if (
    canvas.width !== Math.round(width * dpr) ||
    canvas.height !== Math.round(height * dpr)
  ) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  w.width = width;
  w.height = height;
  const s = (w.scale =
    w.zoom *
    Math.max(
      width / 1470,
      height / (width < height * 0.75 ? 1230 : 925),
      Math.min(0.72, width / 590),
    ));
  const time = w.time;
  c.setTransform(
    dpr * s,
    0,
    0,
    dpr * s,
    (width / 2 - w.cx * s) * dpr,
    (height / 2 - w.cy * s) * dpr,
  );
  c.fillStyle = "#192218";
  c.fillRect(0, 0, 8000, 4000);
  tiles.forEach((row, j) =>
    row.forEach((t, i) => {
      const x = i * W,
        y = j * H,
        im = images[t];
      if (
        Math.abs(w.cx - x - 800) > 800 + width / s / 2 ||
        Math.abs(w.cy - y - 500) > 500 + height / s / 2 ||
        !im.naturalWidth
      )
        return;
      c.drawImage(im, x, y, W + 1, H + 1);
      for (const horizontal of [false, true]) {
        const l = horizontal ? H : W,
          g = c.createLinearGradient(
            x,
            y,
            x + (horizontal ? 0 : l),
            y + (horizontal ? l : 0),
          );
        g.addColorStop(0, "#140e0b69");
        g.addColorStop(0.055, "#24170b00");
        g.addColorStop(0.945, "#24170b00");
        g.addColorStop(1, "#140e0b69");
        c.fillStyle = g;
        c.fillRect(x, y, W, H);
      }
    }),
  );
  // Border greenery and connecting stone paths share world coordinates with the player.
  function border(x: number, y: number, vertical: boolean, open = true) {
    const len = vertical ? H : W;
    if (
      Math.abs(x - w.cx) > width / s / 2 + 170 + (vertical ? 0 : len / 2) ||
      Math.abs(y - w.cy) > height / s / 2 + 170 + (vertical ? len / 2 : 0)
    )
      return;
    const road = images.road;
    c.save();
    c.translate(x, y);
    if (open && road.naturalWidth) {
      c.save();
      if (!vertical) c.rotate(Math.PI / 2);
      c.drawImage(road, -108, vertical ? -55 : -74, 216, vertical ? 127 : 148);
      c.restore();
    }
    for (let k = -Math.ceil(len / 240); k <= Math.ceil(len / 240); k++) {
      if (!k && open) continue;
      const seed = Math.sin(x * 0.19 + y * 0.21 + k * 13),
        size = 219 + seed * 48,
        offset = (Math.abs(k) - 1) * 120 + size * 0.46 + (vertical ? 62 : 85),
        pos = k ? Math.sign(k) * offset : 0;
      if (Math.abs(pos) > len / 2 + 90) continue;
      const a = vertical ? seed * 28 : pos,
        b = vertical ? pos : seed * 25,
        tree = images["tree" + (Math.abs(k) % 2)];
      if (tree.naturalWidth) {
        c.save();
        c.translate(a, b);
        if (seed < 0) c.scale(-1, 1);
        c.drawImage(tree, -size / 2, -size / 2, size, size);
        c.restore();
      }
    }
    c.restore();
  }
  for (let i = 1; i < 5; i++)
    for (let j = 0; j < 4; j++) border(i * W, j * H + 500, true);
  for (let i = 0; i < 5; i++)
    for (let j = 1; j < 4; j++)
      border(i * W + 800, j * H, false, j === 3 || (i !== 2 && (i !== 3 || j === 2)));
  if (w.route.length && !w.talk) {
    c.fillStyle = "#fff4b5bb";
    w.route.forEach((p, i) => {
      if (i % 3 === 0) {
        c.beginPath();
        c.arc(p.x, p.y, i ? 3 : 9, 0, Math.PI * 2);
        c.fill();
      }
    });
  }
  const people = w.people.filter((p) => !(w.talk && dist(w.talk, p) < 1));
  if (w.talk) people.push(...w.cast);
  people.push({ x: w.x, y: w.y, id: 0 });
  people.sort((a, b) => a.y - b.y);
  function actor(p: Person) {
    const hero = p.id === 0,
      walk = hero && w.walking,
      foot = walk ? Math.sin(w.stride) : 0,
      breath = Math.sin(time * 2.8 + p.x),
      h =
        (hero ? 134 : p.id === 4 ? 126 : 119) +
        (walk ? Math.abs(foot) * 6 : breath * 1.6),
      flip = hero ? w.left : p.id === 1 ? p.x > w.x : p.x < w.x;
    c.save();
    c.translate(p.x, p.y);
    c.save();
    c.scale(1, 0.32);
    const sh = c.createRadialGradient(0, 0, 2, 0, 0, 63);
    sh.addColorStop(0, "#180d08dd");
    sh.addColorStop(1, "#20150900");
    c.fillStyle = sh;
    c.fillRect(-64, -64, 128, 128);
    c.restore();
    if (p.id === -2) {
      c.fillStyle = "#492315";
      c.fillRect(-32, -46, 64, 46);
      c.fillStyle = "#c37131";
      c.fillRect(-29, -43, 58, 16);
      c.fillStyle = "#ffce67";
      for (const x of [-25, 19]) c.fillRect(x, -45, 6, 44);
      c.fillRect(-30, -26, 60, 4);
      c.fillRect(-5, -27, 10, 12);
      c.fillStyle = "white";
      c.font = "28px serif";
      c.fillText("✦", -9, -60 + breath * 5);
      c.restore();
      return;
    }
    c.save();
    if (flip) c.scale(-1, 1);
    if (walk) {
      c.translate(2 * Math.sin(w.stride * 2), 0);
      c.rotate(0.045 + 0.018 * Math.cos(w.stride * 2));
    }
    if (p.id === 7)
      c.filter = "hue-rotate(161deg) saturate(1.3) brightness(.83)";
    const art =
      images[
        p.id === 0 ? 0 : p.id === 1 ? 2 : p.id === 3 || p.id === 7 ? 1 : 3
      ];
    c.imageSmoothingEnabled = true;
    if ([0, 1, 3, 4, 7].includes(p.id) && art.naturalWidth) {
      const a = (h * art.width) / art.height,
        x = -a * (hero ? 0.62 : 0.5);
      if (walk) {
        const cut = art.height * 0.76,
          scarf = art.width * 0.27;
        for (let n = 0; n < 9; n++) {
          const dx = (scarf * n) / 9;
          c.drawImage(
            art,
            dx,
            0,
            scarf / 9 + 0.7,
            cut,
            x + (dx / art.width) * a,
            -h + Math.sin(w.stride + n * 0.3) * (9 - n) * 0.63,
            (a * 0.27) / 9 + 0.6,
            h * 0.76 + 0.5,
          );
        }
        c.drawImage(
          art,
          scarf,
          0,
          art.width - scarf,
          cut,
          x + a * 0.27,
          -h,
          a * 0.73,
          h * 0.76 + 0.5,
        );
        for (let i = 0; i < 2; i++) {
          const k = i ? 1 : -1,
            split = art.width * 0.63,
            from = i ? split : 0,
            len = i ? art.width - split : split;
          c.save();
          c.translate(x + (from / art.width) * a, -h * 0.24);
          c.transform(1, 0, -foot * k * 0.47, 1, 0, 0);
          c.drawImage(
            art,
            from,
            cut,
            len,
            art.height - cut,
            0,
            -1,
            (a * len) / art.width,
            h * 0.24 - Math.max(0, k * foot) * 6,
          );
          c.restore();
        }
      } else c.drawImage(art, x, -h, a, h);
    } else if (images.actors.naturalWidth) {
      c.imageSmoothingEnabled = false;
      c.scale(-1, 1);
      c.drawImage(
        images.actors,
        (Math.floor(time * 6) % 8) * 56,
        p.id * 168,
        56,
        56,
        -69,
        -129,
        138,
        138,
      );
    }
    c.restore();
    if (!w.talk && !w.battle && !w.panel) {
      c.translate(0, -h - 31 + Math.sin(time * 3) * 4);
      c.shadowColor = "#281706";
      c.shadowBlur = 5;
      if (hero) {
        poly(c, [-15, -5, 0, 1, 15, -5, 0, 11], "#fff3a7", "#6a3d0b", 2);
      } else if (p.quest) {
        c.translate(0, -8);
        poly(c, [0, -34, 27, 0, 0, 34, -27, 0], "#42240b", "#ffde85", 3);
        poly(c, [0, -27, 21, 0, 0, 27, -21, 0], "#ffc948", "#ffed9a", 2);
        c.shadowBlur = 0;
        c.font = "bold 38px Georgia";
        c.textAlign = "center";
        c.fillStyle = "#4b240b";
        c.fillText("!", 0, 13);
      } else if (p.id !== 4 || dist(p, w) < 150) {
        poly(
          c,
          [
            -27, -16, 26, -16, 33, -8, 33, 8, 26, 15, 7, 15, 0, 24, -4, 15, -27,
            15, -33, 8, -33, -8,
          ],
          "#fff8de",
          "#432913",
          2.5,
        );
        c.shadowBlur = 0;
        c.fillStyle = "#382517";
        for (const x of [-13, 0, 13]) {
          c.beginPath();
          c.arc(x, 0, 3.5, 0, 7);
          c.fill();
        }
      }
    }
    c.restore();
  }
  people.forEach(actor);
  for (let i = 0; i < 65; i++) {
    const x =
        ((i * 619 + time * 22 + 18 * Math.sin(i + time)) % 1800) - 900 + w.cx,
      y = ((i * 301 + time * (i % 3 ? 13 : 38)) % 1200) - 600 + w.cy;
    c.save();
    c.translate(x, y);
    c.rotate(i + time);
    c.fillStyle = i % 3 ? "#fff6a6" : "#ffb637";
    c.globalAlpha = 0.55 + 0.4 * Math.sin(i + time);
    c.shadowColor = "#ffd24c";
    c.shadowBlur = 7;
    c.fillRect(-2, -1, i % 3 ? 4 : 10, i % 3 ? 4 : 5);
    c.restore();
  }
}
