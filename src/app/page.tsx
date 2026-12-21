"use client";
import dynamic from 'next/dynamic';
import {useEffect,useState} from 'react';
import {Play,BookOpen,FolderOpen,Volume2,VolumeX,Maximize,Minimize,X,ChevronRight,Feather,Save} from 'lucide-react';
import {World,slot,terrain,labels} from './world';
import {acts} from './story';
const Game=dynamic(()=>import('./App'),{ssr:false});
type State=ReturnType<World['snapshot']>;
type Backup={state:State;saved:string};
function Crest(){return <svg className="crest" viewBox="0 0 320 80" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
<defs><g id="wing"><path d="M155 71H62L13 66l55 2h38c-26-5-24-27-43-20 15-2 13 18 1 15-11-2-5-14 1-10 3 2 1 5-1 4M112 65Q92 57 90 43c15 1 18 20 34 21M101 44q12 0 20 17M48 60l-16-5 14 9 10 1z"/><path fill="currentColor" d="M94 61Q84 41 58 44q26-8 36 17M117 54l-11-17q10 5 11 17M53 52q-6-10-23-6l14 2zM82 76l57-2 5 2z"/></g></defs>
<use href="#wing"/><use href="#wing" transform="translate(320 0) scale(-1 1)"/>
<path fill="currentColor" stroke="none" d="M160 0l3 10-2 5c6 8 14 12 25 13l-6 4h-40l-6-4q16-2 25-13l-2-5zM144 34h32q9 9 25 7l-8 6h-66l-8-6q16 2 25-7M133 50h54v3h-54zM136 55h5v11h-5zm10 0h4v11h-4zm24 0h4v11h-4zm9 0h5v11h-5zm-24 11v-8l5-4 5 4v8zM128 67h64v3h-64zM160 72l6 4-6 4-6-4z"/>
<path d="M138 39h44M143 23l10-9m29 9-15-9M128 55l3 9h-5l2-9zm64 0 3 9h-5l2-9z"/></svg>}
export default function Home(){
 const [game,setGame]=useState<World|null>(null),[panel,setPanel]=useState(''),[audio]=useState(()=>new World(false)),[muted,mute]=useState(false),[full,setFull]=useState(false),[backup,setBackup]=useState<Backup|null>(null),[status,setStatus]=useState(''),[auto,setAuto]=useState<State|null>(null);
 useEffect(()=>{
 const sync=()=>setFull(!!document.fullscreenElement);const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setPanel('')};
 document.addEventListener('fullscreenchange',sync);window.addEventListener('keydown',key);
 try{audio.muted=localStorage.getItem('mute')==='1'; mute(audio.muted)}catch{}
 return ()=>{document.removeEventListener('fullscreenchange',sync);window.removeEventListener('keydown',key)};
 },[audio]);
 useEffect(()=>{if(game)return;
 try{setAuto(JSON.parse(localStorage.getItem(slot)||'null'))}catch{}
 setStatus('Memeriksa simpanan…');setBackup(null);
 fetch('/api/save',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(b=>{setBackup(b);setStatus('')}).catch(()=>setStatus('Simpanan manual tidak dapat diakses.'));
 },[game]);
 function open(p:string){audio.sound();setPanel(p)}
 function start(data?:State){audio.sound('win');const w=new World(false);if(data)Object.assign(w,data);w.cx=w.x;w.cy=w.y-100;w.muted=audio.muted;w.save();setPanel('');setGame(w)}
 if(game)return <Game w={game} home={()=>{audio.muted=game.muted;mute(game.muted);setGame(null)}}/>;
 function load(s:State,name:string){return <button onClick={()=>start(s)}><Save/><span><strong>{name}</strong><br/>{labels[terrain(s.x,s.y)]} · Lv. {s.level}<br/><small>{s.stage>=22?'Tamat':acts[Object.assign(new World(false),s).scene.act]}</small></span></button>}
 return <main className="titleScreen">
 <div className="embers" aria-hidden>{Array.from({length:34},(_,i)=><i key={i} style={{left:(i*47%100)+'%',bottom:(i*i*13%64)+'%',animationDelay:`-${i*1.3}s`}}/>)}</div>
 <div className="utilities">
 <button aria-label={muted?'Aktifkan suara':'Matikan suara'} onClick={()=>{audio.muted=!muted;mute(!muted);audio.sound();try{localStorage.setItem('mute',!muted?'1':'0')}catch{}}}>{muted?<VolumeX/>:<Volume2/>}</button>
 <button aria-label={full?'Keluar layar penuh':'Layar penuh'} onClick={async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{open('Layar penuh')}}}>{full?<Minimize/>:<Maximize/>}</button>
 </div>
 <div className="titleStack">
 <Crest/><h1>KERATON</h1>
 <div className="tagline"><i/>Jejak Sang Pengawal<i/></div>
 <div className="selections">
 <button onClick={()=>open('Prolog')}><Play fill="currentColor"/>Mulai Baru</button>
 <button onClick={()=>open('Lanjutkan')}><FolderOpen/>Lanjutkan</button>
 <button onClick={()=>open('Panduan')}><BookOpen/>Panduan</button>
 </div>
 <div className="flourish"><i/>✦<i/></div>
 </div>
 <div className="edition">v1.1.0</div>
 {panel&&<div className="overlay" onClick={()=>open('')}><section role="dialog" aria-label={panel} onClick={e=>e.stopPropagation()}>
 <button className="close" aria-label="Tutup" onClick={()=>open('')}><X/></button><h2>{panel}</h2>
 {panel==='Layar penuh'&&<p>Mode layar penuh tidak tersedia di tampilan ini. Buka permainan di tab tersendiri atau gunakan layar penuh peramban.</p>}
 {panel==='Prolog'&&<><strong><Feather size={17}/> Cirebon, 1662</strong><p>Namaku Raka. Saat aku kecil, ayahku, Ki Santang, bertugas menjaga keluarga penguasa Cirebon.</p><p>Suatu sore, Ayah pergi ke Plered untuk mengawal tiga pangeran. Aku menunggu di gerbang sampai gelap. Ayah tak pernah pulang.</p><p>Lima belas tahun kemudian, sepucuk surat darinya sampai ke tanganku. Untuk memahami pesannya, mari kembali ke sore terakhir kami bersama.</p><p><strong>Temui Ki Santang di halaman keraton.</strong></p>{auto&&<small>Memulai lagi akan mengganti simpanan otomatis. Simpanan manual tetap ada.</small>}<button className="begin" onClick={()=>start()}>Mulai Perjalanan <ChevronRight/></button></>}
 {panel==='Panduan'&&<><p><strong>Berjalan</strong><br/>Ketuk jalan, geser tuas di layar, atau gunakan WASD / tombol panah. Tahan Shift untuk berlari.</p><p><strong>Menemukan tujuan</strong><br/>Ikuti tanda seru emas. Ketuk misi untuk berjalan otomatis atau buka Peta (M) dan pilih wilayah. Panah di tepi layar menuju wilayah tetangga.</p><p><strong>Berinteraksi</strong><br/>Ketuk tokoh atau peti, atau tekan E di dekatnya. Ketuk layar atau tekan Enter untuk melanjutkan dialog.</p><p><strong>Bertarung</strong><br/>Cocokkan jenis serangan dengan kelemahan lawan untuk memecah perisai. Gunakan Pusaka untuk memulihkan tenaga.</p><p><strong>Menyimpan</strong><br/>Saat menjelajah, buka Menu (Esc) lalu Simpan Permainan. Progres juga tersimpan otomatis di peramban saat berhenti berjalan.</p></>}
 {panel==='Lanjutkan'&&<>{auto&&load(auto,'Otomatis')}{backup&&load(backup.state,'Manual · '+new Date(backup.saved).toLocaleString('id-ID'))}{status&&<p>{status}</p>}{!auto&&!backup&&!status&&<><p>Belum ada perjalanan yang tersimpan di peramban ini.</p><button onClick={()=>open('Prolog')}><Play/> Mulai Baru</button></>}</>}
 </section></div>}
 </main>
}
