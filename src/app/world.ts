import { Battle } from "./battle";
import { areas, names, story } from "./story";
export const W = 1600,
  H = 1000;
export const tiles = [
  ["forest", "hall", "forest", "forest", "candi"],
  ["port", "palace", "river", "fort", "pasar"],
  ["forest", "village", "forest", "village", "sawah"],
  ["sawah", "pasar", "candi", "sawah", "forest"],
];
export const labels: Record<string, string> = {
  pasar: "Pasar Wetan", sawah: "Sawah Hijau", candi: "Taman Candi",
  palace: areas[0],
  port: areas[1],
  river: areas[2],
  fort: areas[3],
  hall: areas[4],
  forest: "Hutan Jati",
  village: "Desa Pesisir",
};
export type Point = { x: number; y: number };
export type Person = Point & {
  id: number;
  text?: string;
  quest?: boolean;
  chest?: number;
};
const goals: Record<number, [number, number, number, string]> = {
  0: [2590, 1490, 3, "Temui Ki Santang"],
  1: [5020, 1500, 6, "Susuri jalan timur ke Plered"],
  2: [5820, 1500, 4, "Hadang prajurit di gerbang"],
  5: [1030, 1520, 6, "Ke barat menuju Muara Jati"],
  6: [690, 1430, 7, "Temui Ki Wira di dermaga"],
  8: [2350, 3500, 1, "Temui Nyi Laras di pasar selatan"],
  11: [3910, 1500, 2, "Cari pengintai di jembatan"],
  14: [5410, 1520, 4, "Dekati penjaga pesanggrahan"],
  20: [2400, 420, 10, "Hadiri penobatan di balai"],
  21: [740, 1570, 1, "Kembali ke dermaga"],
};
export const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export function terrain(x: number, y: number) {
  return tiles[Math.floor(y / H)]?.[Math.floor(x / W)];
}
export function allowed(x: number, y: number) {
  if (x < 65 || x > 7935 || y < 110 || y > 3920) return false;
  const t = terrain(x, y),
    a = Math.abs((x % W) - 800),
    b = y % H;
  switch (t) {
    case "palace":
      return a < 62 || (b > 500 && b < 575) || (a < 288 && b > 330 && b < 745);
    case "port":
      return a < 101 || (b > 435 && b < 538) || (a < 160 && b > 350 && b < 638);
    case "river":
      return b > 455 && b < 536;
    case "fort":
      return (
        (b > 445 && b < 541) ||
        (a < 265 && b > 325 && b < 718) ||
        (a < 98 && b > 500)
      );
    case "hall":
      return (
        (b > 458 && b < 560) ||
        (a < 345 && b > 380 && b < 730) ||
        (a < 110 && b > 500)
      );
    default:
      return (
        (a < 95 &&
          !(y < 1000 && x >= 3200 && x < 6400 && b > 590) &&
          !(y >= 2000 && y < 3000 && x >= 3200 && x < 4800 && b < 420)) ||
        (b > 435 && b < 583) ||
        (a < 320 && b > 328 && b < 704)
      );
  }
}
// Route through the connected walkable surface, not through scenery.
function findPath(start: Point, end: Point) {
  const stride = 400,
    key = (p: Point) => Math.round(p.y / 20) * stride + Math.round(p.x / 20),
    xy = (k: number) => ({
      x: (k % stride) * 20,
      y: Math.floor(k / stride) * 20,
    });
  const root = key(start),
    q = [root],
    prev = new Map([[root, -1]]);
  let best = root,
    d = Infinity;
  for (let i = 0; i < q.length; i++) {
    const k = q[i],
      p = xy(k),
      delta = dist(p, end);
    if (delta < d) {
      best = k;
      d = delta;
    }
    if (d < 15) break;
    for (const off of [
      1,
      -1,
      stride,
      -stride,
      stride + 1,
      stride - 1,
      -stride + 1,
      -stride - 1,
    ]) {
      const n = k + off;
      if (prev.has(n)) continue;
      const v = xy(n);
      if (allowed(v.x, v.y) && allowed((v.x + p.x) / 2, (v.y + p.y) / 2)) {
        q.push(n);
        prev.set(n, k);
      }
    }
  }
  const route: Point[] = [];
  for (let n = best; n !== root; n = prev.get(n)!) route.push(xy(n));
  return route;
}
export const slot = "keraton-open-v2";
let audio: AudioContext | undefined;
export class World {
  x = 2380;
  y = 1600;
  cx = 2400;
  cy = 1500;
  scale = 1;
  zoom = 1;
  width = 0;
  height = 0;
  time = 0;
  stride = 0;
  walking = false;
  left = false;
  keys = new Set<string>();
  stick = { x: 0, y: 0 };
  route: Point[] = [];
  pending?: Person;
  crossing = 0;
  stage = 0;
  coins = 0;
  level = 1;
  bag = [3, 2, 1];
  found: number[] = [];
  peace = false;
  muted = false;
  panel = "";
  line = -1;
  talk?: Person;
  battle?: Battle;
  message = "";
  until = 0;
  dirty = 0;
  constructor(load = true) {
    if(!load) return;
    try {
      const data = JSON.parse(localStorage.getItem(slot) || "null");
      if (data) {
        Object.assign(this, data);
        this.cx = this.x;
        this.cy = this.y - 100;
      }
    } catch {}
  }
  snapshot() {
    const { x, y, stage, coins, level, bag, found, peace, muted } = this;
    return { x, y, stage, coins, level, bag, found, peace, muted };
  }
  save(){
    try { localStorage.setItem(slot,JSON.stringify(this.snapshot())); return true } catch {return false}
  }
  sound = (s = "tap") => {
    if (this.muted || !window.AudioContext) return;
    audio ??= new AudioContext();
    const o = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime;
    o.frequency.value = s === "win" ? 880 : s === "move" ? 196 : 587;
    o.connect(g);
    g.connect(audio.destination);
    g.gain.setValueAtTime(0.045, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.start();
    o.stop(t + 0.3);
  };
  get scene() {
    return story[this.stage] || story[21];
  }
  get target(): Person | undefined {
    const g = goals[this.stage];
    if (g) return { x: g[0], y: g[1], id: g[2], quest: true };
  }
  get goal() {
    return goals[this.stage]?.[3] || this.scene.goal;
  }
  get people() {
    const list: Person[] = [
      {
        x: 2200,
        y: 1550,
        id: 1,
        text: "Gerbang utara menuju balai. Kalau ingin ke dermaga, ikuti jalan ke barat.",
      },
      {
        x: 2230,
        y: 2510,
        id: 7,
        text: "Peti di hutan menyimpan bekal untuk perjalananmu. Coba telusuri jalan ke timur.",
      },
      {
        x: 870,
        y: 1620,
        id: 6,
        text: "Angin dari laut membawa kabar dari Banten.",
      },
      {x:7130,y:1510,id:7,text:"Di utara ada taman candi. Coba cari peti di dekat jalan setapak."},
      {x:720,y:3500,id:6,text:"Ikuti jalan ke timur untuk sampai di pasar. Nyi Laras sering lewat sana."},
    ];
    [
      [640, 500],
      [4200, 2500],
      [760, 2570],
      [5470, 470],
      [2600, 2390],
      [4130, 565], [7330, 490], [7050, 2590], [4110, 3450], [5490, 3500], [7260, 3510],
    ].forEach(([x, y], chest) => {
      if (!this.found.includes(chest)) list.push({ x, y, id: -2, chest });
    });
    if (this.target) list.unshift(this.target);
    return list;
  }
  get nearby() {
    return this.people
      .filter((v) => dist(this, v) < 162)
      .sort((a, b) => dist(this, a) - dist(this, b))[0];
  }
  get dialogue() {
    if (this.talk?.text) return [this.talk.id, this.talk.text] as const;
    return this.scene.lines?.[this.line];
  }
  get choices() {
    return this.talk && !this.dialogue ? this.scene.choices : undefined;
  }
  get speaker() {
    const id = this.dialogue?.[0] ?? -1;
    return id < 0 ? "Kisah Cirebon" : names[id];
  }
  get cast(): Person[] {
    if (!this.talk) return [];
    const home = this.talk,
      ids = Array.from(
        new Set([
          home.id,
          ...(home.text
            ? []
            : this.scene.lines?.map((line) => line[0]).filter((id) => id > 0) ||
              []),
        ]),
      );
    return ids.map((id, i) => {
      if (!i) return home;
      const dir = this.x < home.x ? 1 : -1;
      return {
        id,
        x:
          home.x + dir * (85 + Math.floor((i - 1) / 2) * 84) * (i % 2 ? 1 : -1),
        y: home.y - (i % 2 ? 0 : 74),
      };
    });
  }
  get anchor(): Point {
    const id = this.dialogue?.[0];
    return id === 0
      ? this
      : this.cast.find((p) => p.id === id) || this.talk || this;
  }
  notify(text: string) {
    this.message = text;
    this.until = this.time + 2.4;
  }
  stop() {
    this.crossing=0;
    this.keys.clear();
    this.route = [];
    this.pending = undefined;
    this.stick = { x: 0, y: 0 };
    this.walking = false;
  }
  menu(p: string) {
    this.stop();
    this.panel = this.panel === p ? "" : p;
    this.sound();
  }
  get exits(){
    const col=Math.floor(this.x/W),row=Math.floor(this.y/H);
    return [[-1,0],[1,0],[0,-1],[0,1]].map(([dx,dy])=>{
      const x=col+dx,y=row+dy;
      if(dy && ((col===2 && y>=0 && Math.max(row,y)<=2)||(col===3 && Math.max(row,y)===1)))return null;
      if(tiles[y]?.[x])return {area:tiles[y][x],center:{x:x*W+800,y:y*H+500}};
      // The throne room has no northern road.
      if(dy && col===1)return null;
      const center={x:((x+5)%5)*W+800,y:((y+4)%4)*H+500};
      const gate={x:dx<0?80:dx>0?7920:center.x,y:dy<0?120:dy>0?3900:center.y};
      const arrival={x:dx<0?7790:dx>0?210:center.x,y:dy<0?3780:dy>0?220:center.y};
      return {area:terrain(center.x,center.y),center,gate,arrival};
    });
  }
  travel(i:number){
    const exit=this.exits[i];if(!exit)return;
    this.walk(exit.gate??exit.center);
    if(exit.gate)this.crossing=i+1;
  }
  cross(i:number){
    const exit=this.exits[i];if(!exit?.arrival)return;
    this.stop();this.x=this.cx=exit.arrival.x;this.y=this.cy=exit.arrival.y;
    this.notify(labels[exit.area]);this.sound('move');this.save();
  }
  walk(p: Point, npc?: Person) {
    this.crossing=0;
    if (this.battle || this.talk) return;
    this.panel = "";
    this.route = findPath(this, p);
    this.pending = npc;
    if (npc && dist(this, npc) < 150) this.interact(npc);
  }
  interact(npc = this.nearby) {
    if (this.panel || this.battle) return;
    if (this.talk) {
      this.advance();
      return;
    }
    if (!npc) {
      if (this.target) this.walk(this.target, this.target);
      return;
    }
    this.stop();
    this.sound();
    if (npc.chest !== undefined) {
      this.found.push(npc.chest);
      this.coins += 15;
      this.bag[0]++;
      this.notify("+15 kepeng · +1 Jamu Kuat");
      this.save();
      return;
    }
    this.talk = npc;
    this.left = npc.x < this.x;
    this.line = 0;
    if (npc.quest && this.scene.target) this.next();
  }
  next(skip = 1) {
    this.stage += skip;
    this.line = 0;
    if (this.stage >= story.length) {
      this.talk = undefined;
      this.panel = "Tamat";
      this.save();
      return;
    }
    if (this.scene.battle) {
      this.talk = undefined;
      this.battle = new Battle(
        this.scene.battle,
        this.level,
        [...this.bag],
        true,
        this.sound,
      );
    } else if (this.target) {
      this.talk = undefined;
      this.save();
    } else if (!this.talk)
      this.talk = {
        x: this.x + 115,
        y: this.y - 10,
        id: this.scene.cast[1] ?? 3,
        quest: true,
      };
  }
  advance(choice?: number) {
    if (!this.talk || (this.choices && choice === undefined)) return;
    this.sound();
    if (this.talk.text) {
      this.talk = undefined;
      return;
    }
    if (choice !== undefined) {
      if (this.stage === 9) this.peace = choice === 1;
      if (this.stage === 15 && choice === 0) {
        if (this.coins < 20) return;
        this.coins -= 20;
        this.next(2);
        return;
      }
    }
    this.line++;
    if (!this.dialogue && (!this.scene.choices || choice !== undefined))
      this.next();
  }
  finishBattle() {
    const b = this.battle!;
    if (b.status === "lost") {
      this.battle = new Battle(
        b.type,
        this.level,
        [...this.bag],
        true,
        this.sound,
      );
      return;
    }
    this.bag = b.bag;
    this.bag[0]++;
    this.coins += 25;
    this.level++;
    this.battle = undefined;
    this.next();
  }
  screen(p: Point) {
    return {
      x: (p.x - this.cx) * this.scale + this.width / 2,
      y: (p.y - this.cy) * this.scale + this.height / 2,
    };
  }
  update(dt: number) {
    this.time += dt;
    if (this.panel) return;
    if (this.battle) {
      this.battle.step(dt);
      return;
    }
    const key = (a: string, b: string) =>
      +(this.keys.has(a) || this.keys.has(b));
    let dx = key("d", "arrowright") - key("a", "arrowleft") + this.stick.x,
      dy = key("s", "arrowdown") - key("w", "arrowup") + this.stick.y;
    if (this.talk) {
      dx = dy = 0;
    } else if (dx || dy) {
      this.crossing=0;
      if (dx<0 && this.x<90) return this.cross(0);
      if (dx>0 && this.x>7910) return this.cross(1);
      if (dy<0 && this.y<136) return this.cross(2);
      if (dy>0 && this.y>3890 && Math.floor(this.x/W)!==1) return this.cross(3);
      this.route = [];
      this.pending = undefined;
    } else if (this.route.length) {
      const p = this.route[this.route.length - 1];
      dx = p.x - this.x;
      dy = p.y - this.y;
    }
    const len = Math.hypot(dx, dy),
      speed = (this.keys.has("shift") || this.pending ? 425 : 245) * dt,
      step = Math.min(speed, this.route.length ? len : speed),
      ox = this.x,
      oy = this.y;
    if (len) {
      dx *= step / len;
      dy *= step / len;
      if (Math.abs(dx) > 0.25) this.left = dx < 0;
      if (allowed(this.x + dx, this.y)) this.x += dx;
      if (allowed(this.x, this.y + dy)) this.y += dy;
    }
    if (Math.floor(ox/W)!==Math.floor(this.x/W)||Math.floor(oy/H)!==Math.floor(this.y/H)) {
      this.notify(labels[terrain(this.x,this.y)]);
      this.save();
    }
    const moved = Math.hypot(this.x - ox, this.y - oy);
    this.walking = moved > 0.01;
    if (this.walking) {
      this.stride += moved * 0.052;
      this.dirty = 1;
    }
    if (this.route.length && (len <= speed || !moved)) this.route.pop();
    if (
      this.pending &&
      (dist(this, this.pending) < 125 || !this.route.length)
    ) {
      if (dist(this, this.pending) < 160) this.interact(this.pending);
      else this.pending = undefined;
    }
    if(this.crossing&&!this.route.length)return this.cross(this.crossing-1);
    if (this.dirty && !this.walking && !this.talk && !this.battle) {
      this.save();
      this.dirty = 0;
    }
    const ease = 1 - Math.exp(-dt * 7),
      a = this.talk ? this.anchor : this;
    this.zoom +=
      ((this.talk && this.width > 760 && this.height > 580 ? 1.35 : 1) -
        this.zoom) *
      ease;
    this.cx +=
      (clamp(
        a.x,
        this.width / 2 / this.scale,
        8000 - this.width / 2 / this.scale,
      ) -
        this.cx) *
      ease;
    this.cy +=
      (clamp(
        a.y -
          (this.talk ? Math.min(165, (this.height / this.scale) * 0.24) : 100),
        this.height / 2 / this.scale,
        4000 - this.height / 2 / this.scale,
      ) -
        this.cy) *
      ease;
  }
}
