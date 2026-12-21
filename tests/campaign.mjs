// Run with node tests/campaign.mjs after npm ci.
import { build } from 'esbuild'
import assert from 'node:assert/strict'
const { outputFiles } = await build({
  entryPoints: ['src/game.ts'],
  bundle: true,
  format: 'esm',
  write: false,
})
globalThis.window = { rpgReady: true }
const storage = new Map()
globalThis.localStorage = {
  getItem: (k) => storage.get(k),
  setItem: (k, v) => storage.set(k, v),
}
const { Game } = await import(
  'data:text/javascript;base64,' +
    Buffer.from(outputFiles[0].text).toString('base64')
)
for (const option of [0, 1]) {
  const game = new Game()
  game.ready = true
  game.start()
  game.easy = !option
  const stages = new Set()
  let checkpoints = 0,
    phase = false,
    broken = false
  for (let step = 0; step < 20000 && !game.ending; step++) {
    if (!stages.has(game.index)) {
      stages.add(game.index)
      if (game.scene.target) {
        const saved = game.index
        game.home()
        game.start(true)
        assert.equal(game.index, saved)
        checkpoints++
      }
    }
    const b = game.battle
    if (!b) {
      if (!game.dest.length) game.next(option)
    } else {
      if (b.phase && b.foes.length === 3) phase = true
      if (b.foes.some((v) => v.stun > 0)) broken = true
      if (b.status) {
        assert.equal(b.status, 'won')
        game.next()
      } else if (b.waiting) {
        b.boost = b.actor.bp
        let move = b.moves[0]
        b.use(move.cost > b.actor.sp ? b.basic : move)
      }
    }
    game.tick(0.05)
  }
  assert(game.ending)
  assert.equal(game.balance, !!option)
  assert.equal(stages.has(16), !!option)
  assert.equal(checkpoints, 5)
  assert(phase)
  assert(broken)
  console.log(
    'Ending',
    option,
    'passed:',
    stages.size,
    'stages,',
    checkpoints,
    'reloads, break and reinforcements',
  )
}
