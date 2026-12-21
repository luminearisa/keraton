import type { Game } from './game'
const files = [
  'palace',
  'port',
  'forest',
  'night',
  'stone',
  'wood',
  'silk',
  'brick',
  'actors',
]
export function lightweight() {
  if (location.search.includes('godot')) return false
  try {
    let gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return true
    let ext = gl.getExtension('WEBGL_debug_renderer_info')
    let software =
      !!ext &&
      /swiftshader|software|llvmpipe/i.test(
        gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      )
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return software
  } catch {
    return true
  }
}
export async function software(canvas: HTMLCanvasElement, g: Game) {
  const ctx = canvas.getContext('2d', {
      alpha: false,
      willReadFrequently: true,
    })!,
    im: Record<string, HTMLImageElement> = {}
  await Promise.all(
    files.map(async (name, i) => {
      let pic = new Image()
      pic.src = i === 8 ? 'actors.png' : `maps/${name}.${i < 4 ? 'jpg' : 'png'}`
      await pic.decode()
      im[name] = pic
    }),
  )
  ctx.imageSmoothingEnabled = false
  let cx = 0,
    cz = 0,
    zoom = 1,
    ang = 0,
    last = performance.now()
  let { floor } = Math
  function draw(now: number) {
    requestAnimationFrame(draw)
    if (g.title || now - last < 30) return
    let dt = Math.min(0.5, (now - last) / 240)
    last = now
    cx += (g.cx - cx) * dt
    cz += (g.cz - cz) * dt
    zoom += (g.zoom - zoom) * dt
    ang += ((g.battle ? 0.17 : 0) - ang) * dt
    const zone = g.scene.zone,
      t = g.t,
      port = zone === 1,
      night = zone === 3,
      bridge = zone === 2
    function pos(x: number, z: number, y = 0) {
      let depth = z - cz + (x - cx) * ang
      let s = 80 / (zoom - depth * 0.054)
      return [
        floor(640 + s * (x - cx - (z - cz) * ang)),
        floor(360 + s * (1.03 + 0.46 * depth - y)),
        s,
      ]
    }
    const rect = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c
      ctx.fillRect(x, y, w, h)
    }
    const bottom = pos(0, -4)[1],
      bg = im[files[zone % 4]]
    let width = 1680 - zoom * 200
    ctx.drawImage(
      bg,
      640 - width / 2 - cx * 14,
      bottom - (port ? 324 : 370),
      width,
      390,
    )
    if (port) {
      for (let j = 0; j < 56; j++) {
        let y = bottom - 66 + j
        ctx.drawImage(
          canvas,
          0,
          y,
          1280,
          1,
          Math.floor(Math.sin(j * 15 + t * 2) * 5),
          y,
          1280,
          1,
        )
      }
    }
    rect(
      0,
      bottom - 55,
      1280,
      830,
      port ? '#185d61' : night ? '#1f1d30' : '#614033',
    )
    let tile = port ? 'wood' : 'stone'
    let ground = bridge ? -3.6 : port ? -3.5 : -5.5
    for (let z = ground; z < 8; z += 0.5) {
      for (let x = -16; x < 16; x += 3) {
        let [a, b] = pos(x, z),
          [d, e] = pos(x + 3, z),
          [l, r] = pos(x, z + 0.5)
        ctx.save()
        ctx.transform(
          (d - a + 12) / 192,
          (e - b) / 192,
          (l - a) / 160,
          (r - b + 2) / 160,
          a,
          b,
        )
        ctx.drawImage(
          im[tile],
          0,
          (Math.round((z - ground) * 2) % 3) * 50,
          192,
          50,
          0,
          0,
          192,
          160,
        )
        if (zone === 4 && x >= -3 && x < 3) ctx.drawImage(im.silk, 0, 0)
        ctx.restore()
      }
    }
    rect(
      0,
      Math.min(bottom - 24, pos(-11, ground)[1]),
      1280,
      720,
      night
        ? '#0e123dba'
        : bridge
          ? '#0e334890'
          : zone === 4
            ? '#7b250966'
            : '#94411a41',
    )
    function beam(
      x: number,
      z: number,
      h: number,
      w: number,
      y = 0,
      mat = 'wood',
    ) {
      let [a, b, s] = pos(x, z, y)
      ctx.drawImage(im[mat], a - (w * s) / 2, b - h * s, s * w, s * h)
      rect(a - (w * s) / 2, b - h * s, w * s * 0.25, s * h, '#100c1a80')
      rect(a - (w * s) / 2, b - h * s, w * s, 3, '#ffe4a980')
    }
    function lamp(x: number, z: number, h: number) {
      let [a, b, s] = pos(x, z, h)
      beam(x, z, h, 0.15)
      beam(x, z, 0.58, 0.41, h - 0.26, 'silk')
      beam(x, z, 0.1, 0.53, h + 0.29)
      beam(x, z, 0.1, 0.48, h - 0.31)
      rect(a - s * 0.15, b - s * 0.24, s * 0.3, s * 0.46, '#ffc146')
      let r = s * (1.75 + 0.1 * Math.sin(t * 11 + x))
      let gr = ctx.createRadialGradient(a, b, 0, a, b, r)
      gr.addColorStop(0, '#fff4b3')
      gr.addColorStop(0.17, '#ff8417a9')
      gr.addColorStop(1, '#ff5b0000')
      ctx.fillStyle = gr
      ctx.fillRect(a - r, b - r, r * 2, r * 2)
    }
    if (bridge) {
      beam(-5, -2, 0.29, 1.2)
      lamp(-5, -2, 0.6)
      for (let j = 0; j < 10; j++) {
        let [a, b] = pos(
          -5 + 0.16 * Math.sin(j + t * 3),
          -2,
          0.74 + ((t * 1.7 + j * 0.16) % 1),
        )
        rect(a, b, 4, 4, '#ffbe45')
      }
    }
    for (let side of [-1, 1]) {
      if (port || bridge) {
        for (let i = 1; i <= 11; i += 2) beam(side * i, -3.55, 0.7, 0.29)
        if (bridge) beam(side * 5, -3.55, 0.14, 11, 0.55, 'stone')
      }
      if (night || zone === 4) {
        for (let x of [5, 8]) {
          beam(side * x, -3.35, 4, 0.44)
          beam(side * x, -3.35, 0.5, 0.75, 0, 'stone')
          beam(side * x, -3.32, 2.55, 0.77, 1.9, 'silk')
        }
      }
      if (!port && !bridge && !night) {
        for (let j = 0; j < 5; j++)
          beam(side * 7.5, -4, 0.47, 4.9 - j * 0.3, j * 0.46, 'brick')
      }
      lamp(side * 3, -3.2, 1.9)
      lamp(side * 6.4, -2.9, 2.3)
    }
    for (let [id, x, z, m, flip, f] of [...g.actors].sort(
      (a, b) => a[2] - b[2],
    )) {
      let [a, b, s] = pos(x, z)
      let size = Math.round(s * 2.2)
      ctx.save()
      ctx.translate(a, b)
      if (flip) ctx.scale(-1, 1)
      ctx.fillStyle = '#140c20a0'
      ctx.beginPath()
      ctx.ellipse(-s * 0.12, 0, s * 0.54, s * 0.13, 0, 0, Math.PI * 2)
      ctx.fill()
      if (m === 2 || m === 1) {
        for (let i = 0; i < 5; i++)
          rect(
            -s * (0.3 + ((t * 2 + i * 0.22) % 1)),
            -14 * ((t * 2 + i * 0.22) % 1),
            5,
            5,
            '#ffe4ad88',
          )
      }
      ctx.drawImage(
        im.actors,
        ((m % 4) * 8 + (f % 8)) * 56,
        (id * 3 + floor(m / 4)) * 56,
        56,
        56,
        -size / 2,
        (-size * 52) / 56,
        size,
        size,
      )
      ctx.restore()
    }
    for (let x of [-6.4, 6.4]) lamp(x, 3.85, 1.54)
  }
  requestAnimationFrame(draw)
  ;(window as any).rpgReady = true
}
