import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  Map as MapIcon,
  Backpack,
  Menu,
  X,
  BookOpen,
  Volume2,
  VolumeX,
  Maximize,
  ChevronDown,
  Coins,
  ScrollText,
  Navigation,
  Swords,
  LocateFixed,
  Footprints,
  Hand,
  Save, House, ChevronLeft, ChevronRight, ChevronUp,
} from "lucide-react";
import { World, tiles, terrain, labels, clamp } from "./world";
import { paint } from "./render";
import { acts, codex } from "./story";
import { loot } from "./battle";

function Emblem() {
  return (
    <svg
      viewBox="0 0 80 86"
      className="emblem"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path
        d="M40 1 77 43 40 85 3 43Z M40 8 71 43 40 78 9 43Z"
        fill="#211810b0"
      />
      <path d="M40 13v9m-5-3h10M21 53h38M18 57h44M30 51V39m20 12V39M37 51V39m6 12V39M35 63h10l-5 6z" />
      <path
        fill="currentColor"
        d="M20 39q14-4 17-13h6q3 9 17 13zm11-12 9-7 9 7zm-8 24 4-10 1 10zm34 0-4-10-1 10z"
      />
      <path d="M8 34 1 43l7 9m64-18 7 9-7 9" />
    </svg>
  );
}
function Dialogue({ w }: { w: World }) {
  const ref = useRef<HTMLDivElement>(null),
    p = w.screen(w.anchor),
    text =
      w.dialogue?.[1] ||
      (w.peace
        ? "Dua takhta memberi mereka ruang untuk berdamai. Aku akan menjaga keseimbangan itu, seperti Ayah menjaga gerbang."
        : "Aku mengharapkan satu takhta. Namun, yang harus kujaga adalah rakyat, bukan takhta."),
    width = Math.min(w.width - 28, 480),
    x = clamp(p.x, width / 2 + 14, w.width - width / 2 - 14),
    y = Math.max(
      (ref.current?.offsetHeight || 150) + 40,
      p.y - 154 * w.scale - 28,
    );
  if (w.choices)
    return (
      <div className="overlay">
        <section>
          <h2>Pilih jawaban</h2>
          {w.choices.map((a, i) => (
            <button
              key={i}
              disabled={w.stage === 15 && !i && w.coins < 20}
              onClick={() => w.advance(i)}
            >
              {a}
            </button>
          ))}
        </section>
      </div>
    );
  return (
    <div className="conversation" onClick={() => w.advance()}>
      <div className="bubble" ref={ref} style={{ left: x, top: y, width }}>
        <div className="paper">
          {text}
          <ChevronDown size={21} />
        </div>
        <b>{w.speaker}</b>
        <i style={{ left: clamp(p.x - x + width / 2, 42, width - 42) }} />
      </div>
      <small>Klik atau tekan Enter untuk lanjut</small>
    </div>
  );
}
function Fight({ w }: { w: World }) {
  const b = w.battle!;
  return (
    <div className="overlay combat">
      <section>
        <h2>
          <Swords /> {w.scene.goal}
        </h2>
        <div className="formation">
          {[b.team, b.foes].map((side, i) => (
            <div key={i}>
              {side.map((v, j) => (
                <button
                  key={j}
                  disabled={!v.hp}
                  onClick={() => {
                    if (i && v.hp && b.waiting) b.target = j;
                  }}
                  className={
                    i && b.target === j
                      ? "selected"
                      : v === b.actor
                        ? "turn"
                        : ""
                  }
                >
                  <span style={{ backgroundPosition: `0 -${v.id * 168}px` }} />
                  <div>
                    {v.name} · {v.hp} HP
                    <meter value={v.hp} max={v.max} />
                    <small>
                      {i
                        ? `Perisai ${v.shield} · ${v.weak.join(" / ")}`
                        : `${v.sp} SP · ${v.bp} BP`}
                    </small>
                  </div>
                </button>
              ))}
            </div>
          ))}
        </div>
        <p>{b.note}</p>
        {b.status ? (
          <button onClick={() => w.finishBattle()}>
            {b.status === "won"
              ? "Menang! +25 kepeng · Lanjut"
              : "Kalah · Coba lagi"}
          </button>
        ) : b.waiting ? (
          <>
            <strong>Giliran {b.actor.name}</strong>
            <div className="commands">
              {b.page ? (
                <>
                  {b.moves.map((m, i) => (
                    <button
                      disabled={
                        (m.cost || 0) > b.actor.sp ||
                        (m.item !== undefined && !b.bag[m.item])
                      }
                      key={i}
                      onClick={() => b.use(m)}
                    >
                      {m.label} · {m.kind}{" "}
                      {m.cost
                        ? `(${m.cost} SP)`
                        : m.item !== undefined
                          ? `×${b.bag[m.item]}`
                          : ""}
                    </button>
                  ))}
                  <button onClick={() => (b.page = "")}>Kembali</button>
                </>
              ) : (
                <>
                  <button onClick={() => b.use(b.basic)}>
                    Serang · {b.basic.kind}
                  </button>
                  <button
                    disabled={!b.actor.bp}
                    onClick={() => (b.boost = (b.boost + 1) % (b.actor.bp + 1))}
                  >
                    Fokus ×{b.boost}
                  </button>
                  {["Jurus", "Pusaka"].map((a) => (
                    <button key={a} onClick={() => (b.page = a)}>
                      {a}
                    </button>
                  ))}
                </>
              )}
            </div>
          </>
        ) : (
          <p>Menunggu giliran…</p>
        )}
      </section>
    </div>
  );
}
function Panel({ w, home }: { w: World; home:()=>void }) {
  const [saving,setSaving]=useState(false),[notice,setNotice]=useState('');
  async function save(){
    setSaving(true); const local=w.save();
    try{ const r=await fetch('/api/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(w.snapshot())});if(!r.ok) throw Error();setNotice('Permainan berhasil disimpan.')}catch{setNotice(local?'Hanya tersimpan otomatis di perangkat. Coba simpan manual lagi.':'Gagal menyimpan. Coba lagi.')}finally{setSaving(false)}
  }
  const p = w.panel,
    t = w.target;
  return (
    <div className="overlay" onClick={() => w.menu("")}>
      <section
        className={p === "Peta" ? "mapPanel" : ""}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="close" aria-label="Tutup" onClick={() => w.menu("")}>
          <X />
        </button>
        <h2>{p}</h2>
        {p === "Peta" && (
          <>
            <div className="map">
              {tiles.flat().map((a, i) => (
                <button
                  key={i}
                  style={{ backgroundImage: `url(/${a}.jpg)` }}
                  onClick={() =>
                    w.walk({
                      x: (i % 5) * 1600 + 800,
                      y: Math.floor(i / 5) * 1000 + 500,
                    })
                  }
                >
                  {labels[a]}
                </button>
              ))}
              <Navigation
                fill="white"
                style={{ left: w.x / 80 + "%", top: w.y / 40 + "%" }}
              />
              {t && (
                <b
                  onClick={() => w.walk(t, t)}
                  style={{ left: t.x / 80 + "%", top: t.y / 40 + "%" }}
                >
                  !
                </b>
              )}
            </div>
            <p>Pilih wilayah untuk berjalan ke sana.</p>
            {t && (
              <button onClick={() => w.walk(t, t)}>
                <LocateFixed /> {w.goal}
              </button>
            )}
          </>
        )}
        {p === "Menu" && (
          <>
            <strong>Jejak Sang Pengawal</strong>
            <p>
              {acts[w.scene.act]} · Lv. {w.level}
            </p>
            <button onClick={() => w.menu("Jurnal")}>
              <BookOpen /> Jurnal & Catatan
            </button>
            <button
              onClick={() => {
                w.muted = !w.muted;
                try{localStorage.setItem('mute',w.muted?'1':'0')}catch{}
                w.sound();
                w.save();
              }}
            >
              {w.muted ? <VolumeX /> : <Volume2 />} Suara:{" "}
              {w.muted ? "Mati" : "Aktif"}
            </button>
            {document.fullscreenEnabled && (
              <button
                onClick={() =>
                  document.fullscreenElement
                    ? document.exitFullscreen()
                    : document.documentElement.requestFullscreen()
                }
              >
                <Maximize /> Layar penuh
              </button>
            )}
            <button disabled={saving} onClick={save}><Save/> {saving?'Menyimpan…':'Simpan Permainan'}</button>
            {notice&&<strong role="status">{notice}</strong>}
            <button disabled={saving} onClick={()=>{w.save();home()}}><House/> Menu Utama</button>
            <p>Progres tersimpan otomatis di perangkat ini.</p>
          </>
        )}
        {p === "Tas" && (
          <>
            <strong>
              <Coins size={18} /> {w.coins} kepeng · Level {w.level}
            </strong>
            {loot.map((s, i) => (
              <p key={s}>
                {s} × {w.bag[i]} —{" "}
                {["Pulihkan 60 HP", "Pulihkan 10 SP", "Serang dengan api"][i]}
              </p>
            ))}
            <small>Gunakan melalui Pusaka saat bertarung.</small>
          </>
        )}
        {p === "Jurnal" && (
          <>
            <strong>{acts[w.scene.act]}</strong>
            {t && (
              <button onClick={() => w.walk(t, t)}>
                <Navigation /> {w.goal}
              </button>
            )}
            {codex
              .filter((a) => a[0] <= w.stage)
              .map((a) => (
                <details key={a[1]}>
                  <summary>{a[1]}</summary>
                  <p>{a[2]}</p>
                </details>
              ))}
            <p>Kisah penyelamatan dalam permainan ini adalah fiksi sejarah.</p>
          </>
        )}
        {p === "Tamat" && (
          <>
            <p>
              Perjalanan Raka telah berakhir. Kamu masih bisa menjelajahi dunia
              dan mencari peti yang tersisa.
            </p>
            <button onClick={() => w.menu("")}>Lanjut menjelajah</button>
          </>
        )}
      </section>
    </div>
  );
}
export default function App({w,home}:{w:World;home:()=>void}) {
  const [, refresh] = useState(0),
    ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let frame = 0,
      last = performance.now(),
      ui = 0;
    const loop = (now: number) => {
      w.update(Math.min(0.05, (now - last) / 1000));
      last = now;
      paint(ref.current!, w);
      if (now - ui > 32) {
        refresh((v) => v + 1);
        ui = now;
      }
      frame = requestAnimationFrame(loop);
    };
    loop(last);
    const key = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "tab" || k === " " || k.startsWith("arrow")) e.preventDefault();
      if (w.battle) return;
      if (w.talk) {
        if (!e.repeat && ["enter", "e", " "].includes(k)) w.advance();
        return;
      }
      if (!e.repeat && ["escape", "m", "i", "tab", "j"].includes(k)) {
        w.menu(
          k === "escape"
            ? w.panel
              ? ""
              : "Menu"
            : k === "m"
              ? "Peta"
              : k === "i"
                ? "Tas"
                : "Jurnal",
        );
        return;
      }
      if (w.panel) return;
      if (!e.repeat && ["e", "enter", " "].includes(k)) w.interact();
      else w.keys.add(k);
    };
    const up = (e: KeyboardEvent) => w.keys.delete(e.key.toLowerCase()),
      blur = () => w.stop();
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [w]);
  const click = (e: PointerEvent) => {
    const p = {
        x: (e.clientX - w.width / 2) / w.scale + w.cx,
        y: (e.clientY - w.height / 2) / w.scale + w.cy,
      },
      npc = w.people.find(
        (a) => Math.abs(a.x - p.x) < 55 && p.y < a.y + 25 && p.y > a.y - 205,
      );
    w.walk(npc || p, npc);
  };
  const stick = (e: PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const b = e.currentTarget.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2;
    w.stick = { x: x / 50, y: y / 50 };
  };
  const t = w.target,
    loc = terrain(w.x, w.y),
    near = w.nearby;
  const exits=w.exits;
  return (
    <main>
      <canvas ref={ref} onPointerDown={click} />
      <div className="shade" />
      {!w.talk && !w.battle && !w.panel && (
        <>
          <header>
            <Emblem />
            <div>
              <h1>{labels[loc]}</h1>
              <div className="line" />
              <span>{w.scene.act ? "Cirebon · 1677" : "Prolog · 1662"}</span>
            </div>
          </header>
          <nav>
            {[MapIcon, Backpack, Menu].map((Icon, i) => {
              const name = ["Peta", "Tas", "Menu"][i];
              return (
                <button
                  key={name}
                  title={name}
                  aria-label={name}
                  onClick={() => w.menu(name)}
                >
                  <Icon strokeWidth={1.7} />
                </button>
              );
            })}
          </nav>
          {[ChevronLeft,ChevronRight,ChevronUp,ChevronDown].map((Arrow,i)=>{
            const exit=exits[i];if(!exit)return null;
            return <button key={i} className={`way way${i}`} onClick={()=>w.travel(i)}><Arrow/>{labels[exit.area]}</button>
          })}
          <button className="mission" onClick={() => t?w.walk(t,t):w.menu("Jurnal")}>
            <span className="diamond">
              {t?<Navigation fill="currentColor" style={{transform:`rotate(${Math.atan2(t.y-w.y,t.x-w.x)*180/Math.PI-90}deg)`}}/>:<ScrollText/>}
            </span>
            <div>
              <strong>{t ? "Misi · Ketuk untuk menuju" : "Epilog"}</strong>
              <div>{t ? w.goal : "Jelajahi Cirebon"}</div>
            </div>
          </button>
          <footer>
            <span>
              <kbd>W</kbd>
              <kbd>A</kbd>
              <kbd>S</kbd>
              <kbd>D</kbd> Bergerak
            </span>
            <span>
              <kbd>Shift</kbd> Lari
            </span>
            <button onClick={() => w.interact()}>
              <kbd>E</kbd>{" "}
              {near?.chest !== undefined
                ? "Buka peti"
                : near
                  ? "Bicara"
                  : "Interaksi"}
            </button>
          </footer>
          <div className="touch">
            <div
              className="stick"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                stick(e);
              }}
              onPointerMove={stick}
              onLostPointerCapture={() => (w.stick = { x: 0, y: 0 })}
            >
              <i
                style={{
                  transform: `translate(${clamp(w.stick.x * 31, -32, 32)}px,${clamp(w.stick.y * 31, -32, 32)}px)`,
                }}
              />
            </div>
            <button onClick={() => w.interact()}>
              {near ? <Hand /> : <Footprints />}
            </button>
          </div>
          {w.until > w.time && <aside>{w.message}</aside>}
        </>
      )}
      {w.panel ? (
        <Panel w={w} home={home} />
      ) : w.battle ? (
        <Fight w={w} />
      ) : w.talk ? (
        <Dialogue w={w} />
      ) : null}
    </main>
  );
}
