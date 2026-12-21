import { names } from './story'
export const loot = ['Jamu Kuat', 'Minyak Pala', 'Asap Belerang']
export function stats(id: number, lv: number) {
  return {
    max: [102, 84, 122, 130][id] + lv * 10,
    sp: 8 + lv * 2,
    atk: [18, 15, 21, 32][id] + lv * 3,
    def: [4, 3, 5, 6][id] + lv,
    speed: [13, 14, 11, 16][id] + lv,
  }
}
export class Unit {
  hp = 0
  max = 0
  sp = 0
  atk = 0
  def = 0
  speed = 0
  bp = 1
  shield = 0
  weak: string[] = []
  stun = 0
  guard = false
  ready = 0
  heavy = false
  name = ''
  poison = false
  constructor(
    public id: number,
    lv: number,
    public slot: number,
    public enemy = false,
    type = 1,
  ) {
    this.name = names[id]
    if (enemy) {
      this.name = id === 5 ? 'Wirakrama' : type === 2 ? 'Mata-mata' : 'Prajurit'
      this.max = id === 5 ? 560 : [0, 50, 92, 112, 130, 86][type]
      this.atk = id === 5 ? 40 : type * 5 + 14
      this.speed = 10 + slot
      this.shield = id === 5 ? 5 : 2
      this.weak =
        slot % 2 ? ['Panah', 'Api', 'Tombak'] : ['Keris', 'Panah', 'Batin']
    } else Object.assign(this, stats(id, lv))
    this.hp = this.max
    this.ready = 100 / this.speed
  }
  get x() {
    return (this.enemy ? 1 : -1) * (2.65 + this.slot * 0.97)
  }
  get z() {
    return this.slot === 0 ? 0 : this.slot === 1 ? -1.53 : 1.5
  }
}
export type Move = {
  label: string
  kind: string
  power: number
  hits?: number
  all?: boolean
  cost?: number
  heal?: number
  item?: number
  guard?: boolean
  delay?: boolean
  counter?: boolean
}
export class Battle {
  team: Unit[]
  foes: Unit[]
  actor: Unit
  target = 0
  boost = 0
  phase = false
  page = ''
  note = ''
  time = 0
  until = 0
  status = ''
  hit: Unit[] = []
  floats: string[] = []
  wind = 0
  done = false
  action?: Move
  aim?: Unit
  counter = false
  tick = 0
  constructor(
    public type: number,
    public lv: number,
    public bag: number[],
    public easy: boolean,
    public sound: (s: string) => void,
  ) {
    this.team = (type === 1 ? [3] : type === 2 ? [0, 1] : [0, 1, 2]).map(
      (v, i) => new Unit(v, lv, i),
    )
    this.foes = Array.from(
      { length: [0, 1, 2, 3, 2, 1][type] },
      (_, i) => new Unit(type === 5 ? 5 : 4, lv, i, true, type),
    )
    this.actor = this.order[0]
    this.note =
      type === 1
        ? 'Gunakan Fokus, lalu Serang dengan Keris untuk memecah perisai!'
        : type === 2
          ? 'Serang titik lemah untuk memecah perisai. Fokus menambah jumlah serangan.'
          : 'Pilih sasaran dan manfaatkan kelemahannya.'
  }
  get units() {
    return [...this.team, ...this.foes]
  }
  get order() {
    return this.units
      .filter((v) => v.hp > 0)
      .sort((a, b) => a.ready - b.ready || b.speed - a.speed)
  }
  get basic(): Move {
    return {
      label: 'Serang',
      kind: ['Keris', 'Panah', 'Tombak', 'Keris'][this.actor.id],
      power: 1,
    }
  }
  get moves(): Move[] {
    if (this.page === 'Pusaka')
      return [
        { label: loot[0], kind: '+60 HP', heal: 60, item: 0, power: 0 },
        { label: loot[1], kind: '+10 SP', item: 1, power: 0 },
        { label: loot[2], kind: 'Api', item: 2, power: 2, all: true },
      ]
    let id = this.actor.id
    if (id === 1)
      return [
        { label: 'Panah Berapi', kind: 'Api', power: 1.6, cost: 4, all: true },
        {
          label: 'Ramuan Herbal',
          kind: 'Pulih & hidupkan',
          heal: 55,
          cost: 3,
          power: 0,
        },
      ]
    if (id === 2)
      return [
        {
          label: 'Tusukan Tombak',
          kind: 'Tombak',
          power: 1.1,
          hits: 2,
          delay: true,
          cost: 3,
        },
        { label: 'Sapu Jagat', kind: 'Tombak', power: 1.6, cost: 4, all: true },
        { label: 'Sorak Laskar', kind: '+1 BP tim', power: 0, cost: 3 },
      ]
    return [
      { label: 'Pencak Silat', kind: 'Keris', power: 0.78, hits: 3, cost: 3 },
      {
        label: 'Kuda-kuda',
        kind: 'Batin',
        guard: true,
        counter: true,
        power: 0,
        cost: 2,
      },
      ...(this.lv >= 2
        ? [
            {
              label: 'Bayang Pamor',
              kind: 'Batin',
              power: 2.4,
              delay: true,
              cost: 4,
            },
          ]
        : []),
    ]
  }
  get waiting() {
    return !this.status && !this.until && !this.actor.enemy
  }
  get friend() {
    return [...this.team].sort((a, b) => a.hp / a.max - b.hp / b.max)[0]
  }
  use(move: Move) {
    if (!this.waiting) return
    this.start(move, this.foes[this.target])
  }
  start(m: Move, t: Unit) {
    let a = this.actor
    this.page = ''
    this.action = m
    this.aim = t
    this.wind = this.time
    this.until = this.time + (m.guard ? 0.46 : 1.03)
    this.done = false
    this.note = a.name + ' · ' + m.label
    this.sound('move')
  }
  impact() {
    let a = this.actor,
      m = this.action!,
      t = this.aim!,
      b = this.boost
    this.done = true
    a.bp -= b
    a.sp -= m.cost || 0
    if (m.item !== undefined) this.bag[m.item]--
    if (m.guard) {
      a.bp = Math.min(3, a.bp + b)
      a.guard = true
      if (m.counter) this.counter = true
      return
    }
    if (m.heal) {
      let u = this.friend
      u.hp = Math.min(u.max, u.hp + m.heal * (1 + b))
      u.poison = false
      this.hit = [u]
      this.floats = ['+' + m.heal * (1 + b)]
      this.sound('heal')
      return
    }
    if (m.item === 1) {
      a.sp += 10 * (1 + b)
      return
    }
    if (!m.power) {
      this.team.forEach((v) => (v.bp = Math.min(3, v.bp + 1)))
      return
    }
    if (m.label === 'Serang') a.bp = Math.min(3, a.bp + 1)
    let broken = false
    this.hit = m.all
      ? (a.enemy ? this.team : this.foes).filter((v) => v.hp)
      : [t]
    this.floats = this.hit.map((v) => {
      let dmg = 0,
        weak = v.weak.includes(m.kind) || m.label === 'Tusukan Tombak',
        fresh = false
      for (let i = 0; i < (m.hits || 1) + b; i++) {
        let power =
          a.atk *
          m.power *
          (this.easy ? (a.enemy ? 0.55 : 1.5) : 1) *
          (v.guard ? 0.5 : 1) *
          (v.stun ? 2 : 1)
        dmg += Math.max(1, Math.round(power - v.def))
        if (weak && v.shield && !--v.shield) {
          v.stun = 2
          v.heavy = false
          broken = fresh = true
        }
      }
      v.hp = Math.max(v.id === 5 && !this.phase ? 1 : 0, v.hp - dmg)
      if (m.delay) v.ready += 3
      if (a.enemy && this.type === 3 && !v.guard) v.poison = true
      if (a.enemy && v.guard && v.id === 0 && this.counter) {
        a.hp = Math.max(0, a.hp - 42)
        this.counter = false
      }
      return (fresh ? 'PECAH! ' : weak ? 'LEMAH ' : '') + '−' + dmg
    })
    this.sound(broken ? 'break' : 'hit')
    if (broken) this.note = 'PECAH! Dua giliran hilang · Kerusakan ×2'
  }
  step(dt: number) {
    if (this.status) return
    this.time += dt
    if (this.until) {
      if (!this.done && this.time - this.wind > 0.32) this.impact()
      if (this.time < this.until) return
      this.actor.ready +=
        (100 / this.actor.speed) * (this.actor.guard ? 0.7 : 1)
      this.boost = 0
      this.until = 0
      this.hit = []
      this.action = undefined
      let boss = this.foes[0]
      if (this.type === 5 && !this.phase && boss.hp <= 280 && boss.hp) {
        this.phase = true
        boss.shield = 4
        boss.stun = 0
        this.note = 'Wirakrama memanggil bala bantuan!'
        for (let i = 1; i <= 2; i++) {
          let u = new Unit(4, 1, i, true, 5)
          u.ready = boss.ready + i
          this.foes.push(u)
        }
      }
      while (true) {
        if (!this.team.some((v) => v.hp)) {
          this.status = 'lost'
          return
        }
        if (!this.foes.some((v) => v.hp)) {
          this.status = 'won'
          this.sound('win')
          return
        }
        this.actor = this.order[0]
        let a = this.actor
        a.guard = false
        if (a.poison) a.hp = Math.max(1, a.hp - 5)
        if (!a.stun) break
        if (!--a.stun) a.shield = a.id === 5 ? 4 : 2
        a.ready += 100 / a.speed
      }
      this.target = this.foes.findIndex((v) => v.hp > 0)
      this.tick = this.time
      if (this.type === 2 && !this.actor.enemy)
        this.note =
          'Fokus memakai BP. Serang mengisi 1 BP. Musuh PECAH menerima kerusakan ganda.'
    }
    let a = this.actor
    if (a.enemy && this.time - this.tick > 0.38) {
      let t = this.team.filter((v) => v.hp)
      let heavy = a.heavy
      a.heavy = a.id === 5 && !heavy
      this.start(
        {
          label: heavy
            ? 'Gempur Benteng'
            : a.heavy
              ? 'Tebasan · Menyiapkan serangan berat'
              : 'Tusukan',
          kind: 'Tombak',
          power: heavy ? 1.9 : 1,
          all: heavy,
        },
        t[Math.floor(Math.random() * t.length)],
      )
    }
  }
}
