import { lightweight, software } from './software'
import { Battle, loot } from './battle'
import { story, areas, codex } from './story'
export const w = window as any
export type Actor = [number, number, number, number, boolean, number]
const clamp = (x: number, l: number, r: number) => Math.max(l, Math.min(r, x))
const key = 'pengawal-1677-v1'
let audio: AudioContext, ambient: GainNode
export function full() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen?.().catch(() => {})
}
export class Game {
  title = true
  menu = ''
  selection = -1
  volume = Number(localStorage.volume1677 ?? 65)
  muted = false
  easy = localStorage.easy1677 === '1'
  saved = localStorage.getItem(key)
  ready = false
  error = false
  index = 0
  line = 0
  letters = 0
  t = 0
  elapsed = 0
  x = 0
  z = 0
  left = false
  dist = 0
  dest: number[] = []
  keys = new Set<string>()
  balance = false
  lv = 1
  coins = 0
  bag = [3, 2, 1]
  battle?: Battle
  retreat = false
  message = ''
  timer = 0
  actors: Actor[] = []
  zoom = 1
  cx = 0
  cz = 0
  run = false
  walking = false
  shake = 0
  ending = false
  auto = false
  rate = 1
  camp = false
  term = ''
  tip = 0
  nextBird = 0
  xp = 0
  found = false
  get scene() {
    return story[this.index]
  }
  get text() {
    return (
      this.scene.lines?.[this.line]?.[1] ||
      (this.balance
        ? 'Dua takhta memberi mereka ruang untuk berdamai. Aku akan menjaga keseimbangan itu, seperti Ayah menjaga gerbang.'
        : 'Aku masih merindukan satu Cirebon. Jika mahkota tak dapat disatukan, biarlah rakyatnya tetap bersaudara.')
    )
  }
  get choices() {
    return this.scene.choices && this.line === this.scene.lines!.length - 1
  }
  get near() {
    let p = this.scene.target
    return !!p && Math.hypot(this.x - p[0], this.z - p[1]) < 1.5
  }
  get supply() {
    return [this.scene.target?.[0]! > 0 ? -1.65 : 1.65, 2.3]
  }
  get lamp() {
    return (
      !!this.scene.target &&
      ((Math.abs(Math.abs(this.x) - 3) < 1.45 && this.z < -1.45) ||
        (this.index === 11 && Math.hypot(this.x + 5, this.z + 2) < 1.35))
    )
  }
  get chapter() {
    return areas[this.scene.zone]
  }
  sound = (id = 'click') => {
    if (this.muted || !this.volume || !window.AudioContext) return
    if (!audio) {
      audio = new AudioContext()
      ambient = audio.createGain()
      ambient.connect(audio.destination)
      let n = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate)
      let v = 0
      let data = n.getChannelData(0)
      for (let i = 0; i < data.length; i++) {
        v = 0.975 * v + 0.025 * (Math.random() * 2 - 1)
        data[i] = v
      }
      let water = audio.createBufferSource()
      water.buffer = n
      water.loop = true
      water.connect(ambient)
      water.start()
    }
    if (audio.state === 'suspended') audio.resume()
    let notes: Record<string, number[]> = {
      cricket: [3600, 3810, 3680],
      win: [392, 494, 587, 784, 988, 1175],
      hit: [1710, 320, 2070],
      break: [140, 90, 55, 880],
      heal: [494, 659, 988],
      step: [this.scene.zone === 1 ? 132 : this.scene.zone === 2 ? 73 : 105],
      move: [220],
      story: [294, 440, 587],
      click: [659, 988],
    }
    ;(notes[id] || notes.click).forEach((hz, i) => {
      let o = audio.createOscillator(),
        g = audio.createGain(),
        start =
          audio.currentTime +
          i * (id === 'win' || id === 'story' ? 0.16 : 0.039)
      o.frequency.value = hz
      o.type = id === 'hit' ? 'triangle' : 'sine'
      g.gain.value =
        this.volume *
        (id === 'step' ? 0.00055 : id === 'cricket' ? 0.000055 : 0.001)
      g.gain.setValueAtTime(g.gain.value, start)
      g.gain.exponentialRampToValueAtTime(
        0.0001,
        start +
          (id === 'step'
            ? 0.085
            : id === 'win' || id === 'story' || id === 'break'
              ? 0.9
              : 0.24),
      )
      o.connect(g)
      g.connect(audio.destination)
      o.start(start)
      o.stop(start + 1)
    })
  }
  info(s: string) {
    this.message = s
    this.timer = 2.6
  }
  open(p: string) {
    this.keys.clear()
    this.menu = p
    this.sound()
  }
  home() {
    this.title = true
    w.rpgFrame = ''
    this.menu = ''
    this.selection = -1
    this.ending = false
    this.battle = undefined
    this.keys.clear()
  }
  start(load = false) {
    this.title = false
    this.menu = ''
    this.ending = false
    this.balance = false
    this.bag = [3, 2, 1]
    this.coins = 0
    this.xp = 0
    this.lv = 1
    this.x = 0
    this.z = 0
    this.index = 0
    this.auto = false
    this.camp = false
    this.timer = 0
    this.sound('story')
    if (load && this.saved) {
      let save = JSON.parse(this.saved)
      Object.assign(this, save)
      this.enter(save.index, true)
    } else this.enter(0)
  }
  save() {
    let {
      index,
      line,
      x,
      z,
      balance,
      lv,
      coins,
      bag,
      easy,
      retreat,
      xp,
      camp,
      found,
    } = this
    let data = JSON.stringify({
      index,
      line,
      x,
      z,
      balance,
      lv,
      coins,
      bag,
      easy,
      retreat,
      xp,
      camp,
      found,
      place: this.chapter,
    })
    try {
      localStorage.setItem(key, data)
      this.saved = data
      this.info('Perjalanan tersimpan · ' + this.chapter)
    } catch {
      this.info('Penyimpanan tidak tersedia.')
    }
  }
  enter(i: number, load = false) {
    this.battle = undefined
    this.menu = ''
    this.timer = 0
    this.index = i
    this.letters = 0
    this.elapsed = 0
    this.dest = []
    this.tip = 0
    if (!load) {
      this.retreat = false
      this.line = 0
      if (this.scene.target) {
        this.found = false
        this.camp = false
        this.x = this.scene.target[0] > 0 ? -3 : 3
        this.z = 1.2
        this.left = this.x > 0
      }
    }
    if (this.scene.battle && !this.retreat)
      this.battle = new Battle(
        this.scene.battle,
        this.lv,
        this.bag,
        this.easy,
        this.sound,
      )
    if (!load && this.scene.target) this.save()
    let note = codex.find(([num]) => num === i)
    if (note) {
      this.term = note[1]
      this.tip = 5
    }
    if (!load && [1, 5, 19, 20, 21].includes(i)) this.sound('story')
  }
  next(option = 0) {
    if (this.title || this.menu || !this.ready) return
    let scene = this.scene,
      b = this.battle
    this.sound()
    if (this.retreat) {
      this.enter(this.index)
      return
    }
    if (b) {
      if (!b.status) return
      if (b.status === 'lost') {
        this.enter(this.index)
        return
      }
      this.coins += b.type * 10
      this.xp += b.type * 50
      this.lv++
      this.bag[(b.type - 1) % 3]++
      this.enter(this.index + 1)
      return
    }
    if (scene.target) {
      if (this.near) this.enter(this.index + 1)
      else if (this.lamp) this.rest()
      else this.dest = scene.target
      return
    }
    if (this.letters < this.text.length) {
      this.letters = this.text.length
      return
    }
    if (this.line + 1 < scene.lines!.length) {
      this.line++
      this.letters = 0
      return
    }
    if (this.index === 9) this.balance = !!option
    if (this.index === 15 && !option) {
      this.coins -= 20
      this.enter(17)
      return
    }
    if (this.index === 21) {
      this.ending = true
      this.sound('win')
      return
    }
    this.enter(this.index + 1)
  }
  rest() {
    if (!this.camp) {
      this.bag[0]++
      this.camp = true
    }
    this.save()
    this.info('Beristirahat · Persediaan diperiksa & disimpan')
  }
  flee() {
    this.battle = undefined
    this.retreat = true
    this.x = -3
    this.z = 0
    this.elapsed = 0
  }
  tick(dt: number) {
    this.ready = !!w.rpgReady
    if (ambient)
      ambient.gain.value = this.muted
        ? 0
        : this.volume * (this.scene.zone === 1 ? 0.0018 : 0.00055)
    this.t += dt
    if (this.title) return
    dt = this.menu || !this.ready || this.ending ? 0 : dt * this.rate
    this.elapsed += dt
    this.timer -= dt
    this.tip -= dt
    if (dt && this.t > this.nextBird && audio) {
      this.nextBird = this.t + 3 + Math.random() * 6
      if (this.scene.zone === 3 || this.scene.zone === 2) this.sound('cricket')
    }
    let s = this.scene,
      b = this.battle,
      t = this.t,
      e = this.elapsed
    let arr: Actor[] = []
    let push = (
      id: number,
      x: number,
      z: number,
      m = 0,
      flip = x > 0,
      f = t * 5 + id,
    ) => arr.push([id, x, z, m, flip, Math.max(0, Math.floor(f))])
    this.shake = 0
    this.walking = false
    if (b) {
      b.step(dt)
      let phase = b.time - b.wind
      this.cx = 0
      this.cz = 0.25
      this.zoom = 1.08 - (b.until ? 0.07 : 0)
      b.units.forEach((u) => {
        let active = u === b.actor && b.until,
          hit = b.hit.includes(u) && phase < 0.57,
          lunging =
            active &&
            b.action?.power &&
            b.action.kind !== 'Api' &&
            b.action.kind !== 'Panah'
        let p = lunging
          ? clamp(Math.min(phase * 3.5, (0.94 - phase) * 2.6), 0, 1)
          : 0
        let m = hit
          ? 7
          : !u.hp
            ? 8
            : b.status === 'won'
              ? 9
              : u.guard
                ? 6
                : active
                  ? lunging
                    ? p > 0.93
                      ? 4
                      : 2
                    : 5
                  : 3
        let x =
          u.x +
          p * ((b.aim?.x || 0) + (u.enemy ? 1 : -1) - u.x) +
          (hit ? (u.enemy ? 0.28 : -0.28) : 0)
        push(
          u.id,
          x,
          u.z + p * ((b.aim?.z || 0) - u.z),
          m,
          u.enemy,
          t * (m === 2 ? 24 : 6) + u.slot,
        )
      })
      if (b.hit.length && phase < 0.48 && b.action?.power)
        this.shake = Math.sin(t * 161) * 5
    } else if (s.target) {
      let [tx, tz] = s.target
      let h = (a: string, b: string) =>
        Number(this.keys.has(a) || this.keys.has(b))
      let dx = h('d', 'arrowright') - h('a', 'arrowleft'),
        dz = h('s', 'arrowdown') - h('w', 'arrowup')
      if (dx || dz) this.dest = []
      else if (this.dest.length) {
        dx = this.dest[0] - this.x
        dz = this.dest[1] - this.z
        if (Math.hypot(dx, dz) < (this.dest === s.target ? 1 : 0.12)) {
          this.dest = []
          dx = dz = 0
        }
      }
      this.run = this.keys.has('shift') || this.dest.length > 0
      let len = Math.hypot(dx, dz)
      if (len && dt) {
        let speed = dt * (this.run ? 4.6 : 2.55)
        let x = clamp(this.x + (dx / len) * speed, -6.2, 6.2),
          z = clamp(this.z + (dz / len) * speed, -2.6, 2.6)
        let delta = Math.hypot(x - this.x, z - this.z)
        if (
          Math.floor((this.dist + delta) * 1.85) !==
          Math.floor(this.dist * 1.85)
        )
          this.sound('step')
        this.dist += delta
        this.walking = delta > 0
        if (dx) this.left = dx < 0
        this.x = x
        this.z = z
      }
      if (
        !this.found &&
        Math.hypot(this.x - this.supply[0], this.z - this.supply[1]) < 0.75
      ) {
        this.found = true
        const item = this.index % 3
        this.bag[item]++
        this.sound('heal')
        this.info('Ditemukan: ' + loot[item] + ' ×1')
      }
      this.cx = this.x * 0.58
      this.cz = this.z * 0.54
      this.zoom = 0.94
      push(
        s.cast[0],
        this.x,
        this.z,
        this.walking
          ? Math.abs(dz) > Math.abs(dx)
            ? dz < 0
              ? 11
              : 10
            : this.run
              ? 2
              : 1
          : 0,
        this.left,
        this.walking ? this.dist * 7.4 : t * 5,
      )
      push(s.cast[1], tx, tz, 0, tx > this.x)
      s.cast.slice(2).forEach((id, i) => {
        if (this.index === 2 && i === 0) {
          push(id, -1 - e * 3, -1, 2, true, e * 18)
          return
        }
        if (id < 3)
          push(
            id,
            this.x + (this.left ? 1 : -1) * (i + 1),
            this.z - 0.57,
            this.walking ? 1 : 0,
            this.left,
            this.walking ? this.dist * 7.4 : t * 5,
          )
        else push(id, (i - 1.4) * 1.6, -2.05)
      })
    } else {
      this.cx =
        (this.index === 0 ? -2.8 : 1.2) * Math.exp(-e * 0.72) +
        Math.sin(e * 0.44) * 0.56
      this.cz = -0.2
      this.zoom =
        0.84 +
        0.27 * Math.exp(-e * 0.55) +
        0.035 * Math.sin(e * 0.53) +
        (this.index === 21 ? Math.min(0.25, e * 0.016) : 0)
      let cast = this.retreat ? [0, 1] : s.cast
      cast.forEach((id, i) => {
        let x = [-1.25, 1.2, -2.7, 2.75, -0.1, 4.3, -4.3][i],
          z = [0.64, 0.64, -0.45, -0.45, -1.28, -1, -1][i],
          walk = Math.max(0, 2.25 - e * 1.55)
        if (this.index === 19) {
          x = (i - 2.5) * 1.48 + Math.min(4, e * 0.44) - 1.5
          walk = 0
          z = Math.sin(i) * 0.68
        }
        let exit = this.index === 4 && id === 6
        let move = exit || walk > 0 || (this.index === 19 && e < 9.1)
        push(
          id,
          exit ? 1 - e * 3.4 : x + Math.sign(x) * walk * 0.72,
          z,
          id === 3 && this.index === 4 && this.line
            ? 8
            : exit
              ? 2
              : move
                ? 1
                : id === 4
                  ? 3
                  : 0,
          exit || (this.index !== 19 && x > 0),
          move ? e * (exit ? 23 : this.index === 19 ? 3.4 : 8.3) : t * 5 + i,
        )
      })
      if (!this.retreat) {
        this.letters += dt * 41
        if (
          this.auto &&
          !this.choices &&
          this.letters > this.text.length + 104 &&
          !this.ending
        )
          this.next()
      }
    }
    this.actors = arr
    w.rpgFrame = JSON.stringify({
      actors: arr,
      x: this.cx,
      z: this.cz,
      zoom: this.zoom,
      battle: !!b,
      zone: s.zone,
    })
  }
  reward() {
    let type = this.battle!.type
    return `+${type * 50} EXP   ·   +${type * 10} Kepeng   ·   ${loot[(type - 1) % 3]} ×1`
  }
}
export const g = new Game()
export function init(canvas: HTMLCanvasElement) {
  if (w.rpgLoaded) return
  w.rpgLoaded = true
  if (lightweight()) {
    software(canvas, g).catch(() => (g.error = true))
    return
  }
  let script = document.createElement('script')
  script.src = 'play/game.js'
  script.onerror = () => (g.error = true)
  script.onload = async () => {
    try {
      if (!w.Engine.isWebGLAvailable(2)) throw Error('WebGL 2')
      let engine = new w.Engine({
        canvas,
        executable: 'play/game',
        mainPack: 'play/game.pck',
        canvasResizePolicy: 0,
        focusCanvas: false,
        ensureCrossOriginIsolationHeaders: false,
      })
      await engine.startGame()
    } catch (e) {
      console.error(e)
      g.error = true
    }
  }
  document.body.append(script)
}
