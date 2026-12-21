import { useEffect, useRef, useState } from 'react'
import {
  Swords,
  ScrollText,
  Settings,
  BookOpen,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  ChevronRight,
  X,
  Menu,
  Diamond,
  Shield,
  Flame,
  MapPin,
  ChevronDown,
  Pause,
  Play,
  SkipForward,
  Coins,
  Compass,
  PackageOpen,
  BookMarked,
  Save,
  ArrowLeft,
  Hand,
  TriangleAlert,
} from 'lucide-react'
import { g, init, full } from './game'
import { acts, story, codex, names } from './story'
import { stats, loot } from './battle'
const options = ['Mulai Petualangan', 'Lanjutkan', 'Pengaturan', 'Kredit']
const icons = [Swords, ScrollText, Settings, BookOpen]
const tabs = ['Kelompok', 'Pusaka', 'Misi', 'Catatan', 'Pengaturan']
function Crest() {
  return (
    <svg
      className="crest"
      viewBox="0 0 400 70"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
    >
      <defs>
        <g id="side">
          <path d="M200 2Q197 13 180 30Q161 51 200 63L200 3M197 14Q190 26 183 33Q172 46 197 55Z M200 66Q181 60 170 43Q161 30 148 36Q142 42 151 43Q158 42 153 39M182 56Q165 56 156 48Q145 40 134 44Q126 49 136 51Q142 51 141 48M165 51Q150 54 145 50M124 46H38M118 43H68" />
          <path
            fill="currentColor"
            stroke="none"
            d="M198 57Q175 46 187 34L195 24Q187 40 196 35Q193 38 191 41Q186 47 195 48L192 44L198 40ZM173 53Q165 52 158 42Q174 46 173 53M178 58Q163 63 154 55L166 57ZM144 40Q137 34 120 38Q136 39 139 43ZM130 46L119 49L96 46L119 44ZM36 43l5 3-5 3-7-3Z"
          />
        </g>
      </defs>
      <use href="#side" />
      <use href="#side" transform="translate(400) scale(-1 1)" />
      <path d="M200 23l4 7-4 8-4-8Z" fill="#ffd983" />
    </svg>
  )
}
function Motif() {
  return (
    <svg
      className="motif"
      viewBox="0 0 280 22"
      stroke="currentColor"
      fill="none"
    >
      <path d="M0 11H103L111 7L121 11L111 15L103 11M280 11H177L169 7L159 11L169 15L177 11M118 11H162M129 11L140 2L151 11L140 20Z" />
      <path d="M135 11l5-5 5 5-5 5Z" fill="currentColor" />
    </svg>
  )
}
function pick(i: number) {
  if (!i) {
    if (g.saved) g.open('Petualangan Baru')
    else g.start()
  } else if (i === 1) {
    if (g.saved) g.start(true)
    else g.open('Lanjutkan')
  } else g.open(options[i])
}
function Sound() {
  return (
    <button
      className="round"
      title={g.muted ? 'Aktifkan suara' : 'Bisukan suara'}
      onClick={() => {
        g.muted = !g.muted
        g.sound()
      }}
    >
      {g.muted ? <VolumeX /> : <Volume2 />}
    </button>
  )
}
function Expand() {
  return (
    <button className="round" title="Layar penuh" onClick={full}>
      {document.fullscreenElement ? <Minimize /> : <Maximize />}
    </button>
  )
}
function Title() {
  const active = Math.max(0, g.selection)
  return (
    <main className="titleScene">
      <div className="sky" />
      <div className="ripple" />
      <Motes />
      <section className="front">
        <Crest />
        <h1>
          <span>Jejak Sang</span>
          <strong>Pengawal</strong>
        </h1>
        <div className="sub">
          <i />
          Cirebon – Mataram <b>◆</b> 1677
          <i />
        </div>
        <nav onMouseLeave={() => (g.selection = -1)}>
          {options.map((o, i) => {
            let Icon = icons[i]
            return (
              <button
                key={o}
                className={
                  (i === active ? 'chosen ' : '') +
                  (i === 1 && !g.saved ? 'dim' : '')
                }
                onMouseEnter={() => (g.selection = i)}
                onClick={() => pick(i)}
              >
                <Icon />
                <span>{o}</span>
                {i === active && (
                  <>
                    <em />
                    <em />
                  </>
                )}
              </button>
            )
          })}
        </nav>
        <Motif />
      </section>
      <footer>
        <div className="keys">
          <kbd>↑</kbd>
          <kbd>↓</kbd> Pilih <kbd>Enter</kbd> Konfirmasi
        </div>
        <div>
          <Sound />
          <Expand />
        </div>
      </footer>
    </main>
  )
}
function Motes() {
  return (
    <div className="motes" aria-hidden>
      {Array.from({ length: 57 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 173) % 100) + '%',
            top: ((i * 47) % 100) + '%',
            animationDelay: -i * 0.91 + 's',
            animationDuration: 6 + (i % 8) + 's',
          }}
        />
      ))}
    </div>
  )
}
function Face({ id }: { id: number }) {
  return (
    <i
      className="face"
      style={{ backgroundPosition: `0 ${((id * 3) / 35) * 100}%` }}
    />
  )
}
function SettingsPanel() {
  return (
    <>
      <div className="row">
        <label>Volume</label>
        <Sound />
        <input
          aria-label="Volume"
          type="range"
          value={g.volume}
          onChange={(e) => {
            g.muted = false
            g.volume = +e.target.value
            localStorage.volume1677 = g.volume
          }}
        />
        {g.volume}%
      </div>
      <div className="row">
        Kesulitan{' '}
        <button
          className={g.easy ? 'on' : ''}
          onClick={() => {
            g.easy = true
            localStorage.easy1677 = 1
          }}
        >
          Cerita
        </button>
        <button
          className={!g.easy ? 'on' : ''}
          onClick={() => {
            g.easy = false
            localStorage.easy1677 = 0
          }}
        >
          Normal
        </button>
      </div>
      <p>
        {g.easy
          ? 'Serangan lawan lebih ringan, serangan kelompok lebih kuat.'
          : 'Tantangan seimbang. Perhatikan kelemahan dan perisai lawan.'}{' '}
        Berlaku mulai pertempuran berikutnya.
      </p>
      <div className="row">
        Layar penuh <Expand />
      </div>
      <div className="row">
        Kecepatan permainan{' '}
        {[1, 1.5, 2].map((i) => (
          <button
            key={i}
            className={g.rate === i ? 'on' : ''}
            onClick={() => (g.rate = i)}
          >
            {i}×
          </button>
        ))}
      </div>
    </>
  )
}
function Overlay() {
  let m = g.menu,
    save = g.saved ? JSON.parse(g.saved) : null
  let page = tabs.includes(m) && !g.title
  let members =
    g.index < 5 ? [3] : g.index < 10 ? [0] : g.index < 13 ? [0, 1] : [0, 1, 2]
  return (
    <div className="curtain" onClick={() => g.open('')}>
      <section
        className={'panel box ' + (page ? 'journal' : '')}
        onClick={(e) => e.stopPropagation()}
      >
        <button aria-label="Tutup" className="close" onClick={() => g.open('')}>
          <X />
        </button>
        <h2>{page ? 'Jurnal Pengawal' : m}</h2>
        <Motif />
        {page && (
          <div className="tabs">
            {tabs.map((v) => (
              <button
                key={v}
                className={m === v ? 'on' : ''}
                onClick={() => g.open(v)}
              >
                {v}
              </button>
            ))}
          </div>
        )}
        <div className="body" key={m}>
          {m === 'Pengaturan' && <SettingsPanel />}
          {m === 'Kredit' && (
            <div className="center">
              <h3>Jejak Sang Pengawal</h3>
              <p>
                Petualangan fiksi sejarah yang terinspirasi kisah Cirebon pada
                abad ke-17. Tokoh pengawal, dialog, dan sejumlah peristiwa
                direka untuk permainan ini.
              </p>
              <p>
                Diorama · Godot 4.4
                <br />
                Ilustrasi · Seni digital generatif
                <br />
                Karakter & tata suara · Animasi dan sintesis prosedural
                <br />
                Huruf · Cinzel & Lora &nbsp; / &nbsp; Ikon · Lucide
              </p>
            </div>
          )}
          {m === 'Lanjutkan' && (
            <div className="center">
              <p>Belum ada perjalanan tersimpan.</p>
              <Action label="Mulai Petualangan" fn={() => g.start()} />
            </div>
          )}
          {m === 'Petualangan Baru' && (
            <div className="center">
              <p>
                Ulangi dari prolog? Simpanan di {save?.place} akan diganti saat
                mencapai titik simpan berikutnya.
              </p>
              <Action label="Mulai dari Prolog" fn={() => g.start()} />
              <button onClick={() => g.open('')}>Batal</button>
            </div>
          )}
          {m === 'Kelompok' && (
            <h3>
              Level {g.lv} · {g.xp} EXP
            </h3>
          )}
          {m === 'Kelompok' &&
            members.map((i) => {
              let u = stats(i, g.lv)
              return (
                <div className="row" key={i}>
                  <Face id={i} />
                  <div>
                    <h3>
                      {names[i]} · Lv. {g.lv}
                    </h3>
                    <p>
                      {
                        [
                          'Pengawal Cirebon · Keris Pamor',
                          'Tabib Banten · Busur',
                          'Laskar Trunojoyo · Tombak',
                          'Pengawal senior · Keris',
                        ][i]
                      }
                    </p>
                    HP {u.max} · SP {u.sp} · Serang {u.atk} · Tahan {u.def} ·
                    Cepat {u.speed}
                  </div>
                </div>
              )
            })}
          {m === 'Pusaka' && (
            <>
              <h3>
                <Coins /> {g.coins} Koin Kepeng
              </h3>
              <p>
                {g.index >= 8
                  ? 'Keris Pamor (terpasang) · Surat Wasiat Ki Santang'
                  : 'Pusaka keluarga masih menanti pewarisnya.'}
              </p>
              {loot.map((v, i) => (
                <div className="row" key={v}>
                  {v} ×{g.bag[i]}
                  <span>
                    {
                      [
                        'Pulihkan 60 HP',
                        'Pulihkan 10 SP',
                        'Serang semua lawan dengan api',
                      ][i]
                    }
                  </span>
                </div>
              ))}
            </>
          )}
          {m === 'Misi' && (
            <>
              <h3>
                {acts[g.scene.act]} · {g.chapter}
              </h3>
              <p>{g.scene.goal}</p>
              <p>
                WASD / panah untuk berjalan · Shift untuk berlari · Enter untuk
                mendekat, berbicara, atau berinteraksi. Di dekat lentera atau
                api unggun, beristirahat untuk menyimpan. Ambil persediaan
                bertanda peti untuk menambah bekal. Klik tujuan untuk berjalan
                otomatis.
              </p>
              {story
                .slice(0, g.index)
                .reverse()
                .map((s, i) => (
                  <div key={i}>✓ {s.goal}</div>
                ))}
            </>
          )}
          {m === 'Catatan' &&
            codex.map(
              ([i, name, note]) =>
                i <= g.index && (
                  <article key={i}>
                    <h3>{name}</h3>
                    <p>{note}</p>
                  </article>
                ),
            )}
        </div>
        {page && (
          <div className="tabs bottom">
            {!g.battle && (
              <button
                onClick={() => {
                  g.open('')
                  g.save()
                }}
              >
                <Save /> Simpan
              </button>
            )}
            {save && (
              <button onClick={() => g.start(true)}>Muat · {save.place}</button>
            )}
            <button onClick={() => g.home()}>Menu Utama</button>
          </div>
        )}
      </section>
    </div>
  )
}
function Action({ label, fn }: { label: string; fn: () => void }) {
  return (
    <button className="action" onClick={fn}>
      {label} <ChevronRight />
    </button>
  )
}
function Dialogue() {
  let s = g.scene,
    id = s.lines![g.line][0],
    choices = g.choices && g.letters >= g.text.length
  return (
    <>
      <div
        className="dialog box"
        onClick={() => {
          if (!choices) g.next()
        }}
      >
        {id !== -1 && <Face id={id} />}
        <div>
          <h3>{id === -1 ? g.chapter : names[id]}</h3>
          {g.text.slice(0, g.letters)}
          {!choices && <ChevronDown className="next" />}
        </div>
      </div>
      {choices && (
        <div className="choices">
          {s.choices!.map((o, i) => (
            <Action key={o} label={o} fn={() => g.next(i)} />
          ))}
        </div>
      )}
      <div className="auto">
        <button onClick={() => (g.auto = !g.auto)}>
          {g.auto ? <Pause /> : <Play />} Otomatis
        </button>
        {s.lines!.length > 1 && (
          <button
            onClick={() => {
              g.line = s.lines!.length - 1
              g.letters = 999
            }}
          >
            <SkipForward /> Lewati
          </button>
        )}
      </div>
    </>
  )
}
function Combat() {
  let b = g.battle!,
    a = b.actor
  let won = b.status === 'won'
  if (b.status)
    return (
      <div className="result box center">
        <h2>{won ? 'Kemenangan' : 'Kelompok tumbang'}</h2>
        <Motif />
        <p>{won ? g.reward() : 'Pulihkan kekuatan dan atur ulang siasatmu.'}</p>
        {won && (
          <p>
            Level {g.lv + 1} · Semua atribut meningkat
            {g.lv === 1 ? ' · Jurus baru: Bayang Pamor' : ''}
          </p>
        )}
        <Action label={won ? 'Lanjutkan' : 'Coba Lagi'} fn={() => g.next()} />
      </div>
    )
  return (
    <>
      {!!b.boost && (
        <div
          className="aura"
          style={{ left: 50 + a.x * 5.7 + '%', top: 53 + a.z * 5 + '%' }}
        />
      )}
      <div className="timeline">
        {b.order.map((u, i) => (
          <div key={i} className={u.enemy ? 'foe' : ''}>
            <Face id={u.id} />
          </div>
        ))}
      </div>
      <div className="targets">
        {b.foes.map(
          (u, i) =>
            !!u.hp && (
              <button
                key={i}
                className={i === b.target ? 'on' : ''}
                onClick={() => (b.target = i)}
              >
                <b>
                  {u.name} {i + 1} · {u.hp} HP
                </b>
                <span>
                  <Shield />
                  {u.stun ? 'PECAH' : u.shield} · {u.weak.join(' / ')}
                </span>
                {u.heavy && (
                  <strong>
                    <TriangleAlert /> Serangan berat!
                  </strong>
                )}
              </button>
            ),
        )}
      </div>
      {b.hit.map((u, i) => (
        <div
          key={i}
          className="damage"
          style={{ left: 50 + u.x * 5.7 + '%', top: 37 + u.z * 6 + '%' }}
        >
          {b.floats[i]}
          {Array.from({ length: 13 }, (_, j) => (
            <i
              key={j}
              style={{
                transform: `rotate(${j * 28}deg) translateX(${j % 2 ? 5 : 3}rem)`,
              }}
            />
          ))}
        </div>
      ))}
      <div className="deck">
        <div className="team box">
          {b.team.map((u) => (
            <div key={u.id} className={a === u ? 'active' : ''}>
              <Face id={u.id} />
              <div>
                <b>{u.name}</b> {u.guard ? '🛡' : u.poison ? 'Racun' : ''} ·{' '}
                {u.bp} BP
                <br /> HP {u.hp}/{u.max} · SP {u.sp}
              </div>
            </div>
          ))}
        </div>
        <div className="commands box">
          <div>{b.note}</div>
          {b.waiting ? (
            <div className="moves">
              {b.page ? (
                <>
                  <button onClick={() => (b.page = '')}>
                    <ArrowLeft /> Kembali
                  </button>
                  {b.moves.map((m) => (
                    <button
                      key={m.label}
                      disabled={
                        !!(m.cost && m.cost > a.sp) ||
                        (m.item !== undefined && !g.bag[m.item])
                      }
                      onClick={() => b.use(m)}
                    >
                      {m.label}
                      <small>
                        {m.kind}{' '}
                        {m.cost
                          ? `· ${m.cost} SP`
                          : m.item !== undefined
                            ? ` ×${g.bag[m.item]}`
                            : ''}
                      </small>
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <button onClick={() => b.use(b.basic)}>
                    <Swords /> Serang <small>{b.basic.kind}</small>
                  </button>
                  <button onClick={() => (b.page = 'Jurus')}>
                    <Flame /> Jurus
                  </button>
                  <button
                    className={b.boost ? 'on' : ''}
                    disabled={!a.bp}
                    onClick={() => {
                      g.sound()
                      b.boost = (b.boost + 1) % (a.bp + 1)
                    }}
                  >
                    <Diamond /> Fokus +{b.boost}
                  </button>
                  <button
                    onClick={() =>
                      b.use({
                        label: 'Bertahan',
                        guard: true,
                        power: 0,
                        kind: '',
                      })
                    }
                  >
                    <Shield /> Bertahan
                  </button>
                  <button onClick={() => (b.page = 'Pusaka')}>
                    <Hand /> Pusaka
                  </button>
                  <button
                    disabled={[1, 5].includes(b.type)}
                    onClick={() => g.flee()}
                  >
                    Kabur
                  </button>
                </>
              )}
            </div>
          ) : (
            <h3>Giliran {a.name}…</h3>
          )}
        </div>
      </div>
    </>
  )
}
function Explore() {
  let p = g.scene.target!
  return (
    <>
      {!g.found && (
        <button
          className="supply"
          title="Ambil persediaan"
          style={{
            left: 50 + (g.supply[0] - g.cx) * 7 + '%',
            top: 55 + (g.supply[1] - g.cz) * 6 + '%',
          }}
          onClick={() => (g.dest = g.supply)}
        >
          <PackageOpen />
        </button>
      )}
      <button
        className="marker"
        onClick={() => g.next()}
        style={{
          left: 50 + (p[0] - g.cx) * 6.4 + '%',
          top: 34 + (p[1] - g.cz) * 6 + '%',
        }}
      >
        <Diamond />
      </button>
      <div className="prompt">
        <Action
          label={
            g.near
              ? g.index === 2
                ? 'Hadang'
                : 'Bicara'
              : g.lamp
                ? 'Istirahat & Simpan'
                : 'Dekati ' + names[g.scene.cast[1]]
          }
          fn={() => g.next()}
        />
        <small>WASD / ↑ ↓ ← → · Shift untuk lari · Enter untuk aksi</small>
      </div>
      <div className="pad">
        {['↑', '←', '↓', '→'].map((v, i) => {
          let k = ['w', 'a', 's', 'd'][i]
          return (
            <button
              key={k}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                g.keys.add(k)
              }}
              onLostPointerCapture={() => g.keys.delete(k)}
            >
              {v}
            </button>
          )
        })}
      </div>
    </>
  )
}
function Hud() {
  let s = g.scene
  return (
    <>
      <div className="shade" />
      <Motes />
      <header>
        <button className="goal box" onClick={() => g.open('Misi')}>
          <Compass />
          <span>
            <small>{acts[s.act]}</small>
            {s.goal}
          </span>
        </button>
        <div>
          <button
            className="round"
            title="Catatan sejarah"
            onClick={() => g.open('Catatan')}
          >
            <BookMarked />
          </button>
          <button
            className="round"
            title="Menu (I)"
            onClick={() => g.open('Kelompok')}
          >
            <Menu />
          </button>
        </div>
      </header>
      {g.ending ? (
        <div className="result center box">
          <Crest />
          <h2>Tamat</h2>
          <p>
            {g.balance
              ? 'Dua takhta, satu perdamaian'
              : 'Satu rakyat, dua takhta'}
          </p>
          <Action label="Catatan Sejarah" fn={() => g.open('Catatan')} />
          <button onClick={() => g.home()}>Menu Utama</button>
        </div>
      ) : g.battle ? (
        <Combat />
      ) : g.retreat ? (
        <div className="prompt">
          <Action label="Kembali ke pertempuran" fn={() => g.next()} />
        </div>
      ) : s.target ? (
        <Explore />
      ) : (
        <Dialogue />
      )}
      {g.tip > 0 && !g.battle && (
        <button
          className="term"
          onClick={() => {
            g.tip = 0
            g.open('Catatan')
          }}
        >
          <BookOpen /> {g.term}
        </button>
      )}
      {g.timer > 0 && (
        <div className="toast">
          <MapPin />
          {g.message}
        </div>
      )}
    </>
  )
}
function keydown(e: KeyboardEvent) {
  let k = e.key.toLowerCase()
  if (e.target instanceof HTMLInputElement && k !== 'escape') return
  if (
    [
      'arrowup',
      'arrowdown',
      'arrowleft',
      'arrowright',
      ' ',
      'tab',
      'enter',
    ].includes(k)
  )
    e.preventDefault()
  if (e.repeat) return
  if (g.menu) {
    if (['escape', 'tab', 'i'].includes(k)) g.open('')
    return
  }
  if (g.title) {
    if (k === 'arrowdown' || k === 'arrowup') {
      g.selection = (Math.max(g.selection, 0) + (k === 'arrowup' ? 3 : 1)) % 4
      g.sound()
    }
    if (k === 'enter' || k === ' ') pick(Math.max(0, g.selection))
    return
  }
  if (['i', 'tab', 'escape'].includes(k)) {
    if (g.battle?.page) g.battle.page = ''
    else g.open('Kelompok')
    return
  }
  if (g.ending) {
    if (k === 'enter') g.home()
    return
  }
  if (g.choices && ['1', '2'].includes(k)) {
    g.next(+k - 1)
    return
  }
  if (['enter', ' ', 'e'].includes(k)) {
    if (g.battle?.waiting) g.battle.use(g.battle.basic)
    else g.next()
    return
  }
  g.keys.add(k)
}
export default function App() {
  let canvas = useRef<HTMLCanvasElement>(null)
  const [, render] = useState(0)
  useEffect(() => {
    let prev = performance.now(),
      last = 0,
      frame = 0
    function loop(now: number) {
      if (!g.title) init(canvas.current!)
      g.tick(Math.min(0.07, (now - prev) / 1000))
      prev = now
      if (now - last > 30) {
        render((n) => n + 1)
        last = now
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    let up = (e: KeyboardEvent) => g.keys.delete(e.key.toLowerCase()),
      blur = () => g.keys.clear()
    window.addEventListener('keydown', keydown, true)
    window.addEventListener('keyup', up, true)
    window.addEventListener('blur', blur)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', keydown, true)
      window.removeEventListener('keyup', up, true)
      window.removeEventListener('blur', blur)
    }
  }, [])
  return (
    <>
      <div className="viewport">
        <canvas
          id="canvas"
          ref={canvas}
          width="1280"
          height="720"
          tabIndex={-1}
          style={{ transform: `translateX(${g.shake}px)` }}
        />
        {!g.title && g.ready && <Hud />}
      </div>
      {(g.title || !g.ready) && <Title />}
      {!g.title && !g.ready && (
        <div className="curtain">
          <div className="panel box center">
            <Crest />
            <h2>{g.error ? 'WebGL 2 tidak tersedia' : 'Menyiapkan dunia…'}</h2>
            {g.error ? (
              <Action label="Coba Lagi" fn={() => location.reload()} />
            ) : (
              <Motif />
            )}
          </div>
        </div>
      )}
      {g.menu && <Overlay />}
    </>
  )
}
