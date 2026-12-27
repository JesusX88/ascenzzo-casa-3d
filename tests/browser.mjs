import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import { mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const url = pathToFileURL(resolve('dist/index.html')).href + '#qa'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--disable-dev-shm-usage',
  ],
})
const dir = 'artifacts'
await mkdir(dir, { recursive: true })
const checks = [],
  errors = [],
  shots = []
const mark = (id, details) => {
  console.log(id, details)
  checks.push({ id, details })
}
const diff = (a, b) => {
  assert.equal(a.width, b.width)
  let n = 0
  // Only sample the model viewport, excluding the dock, header and side controls.
  for (let y = Math.floor(0.28 * a.height); y < 0.78 * a.height; y++) {
    for (let x = Math.floor(0.09 * a.width); x < 0.91 * a.width; x++) {
      const i = 4 * (y * a.width + x)
      if (
        Math.abs(a.data[i] - b.data[i]) +
          Math.abs(a.data[i + 1] - b.data[i + 1]) +
          Math.abs(a.data[i + 2] - b.data[i + 2]) >
        29
      )
        n++
    }
  }
  return n
}
async function exercise(mobile) {
  const width = mobile ? 390 : 1440,
    height = mobile ? 844 : 900
  const p = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: mobile ? 1 : Number(process.env.DESKTOP_SCALE || 0.5),
    hasTouch: mobile,
    reducedMotion: 'reduce',
    locale: 'es-MX',
  })
  p.setDefaultTimeout(90000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  p.on('requestfailed', (r) => errors.push('Request failed ' + r.url().slice(0, 70)))
  await p.route(/^https?:/, (route) => {
    errors.push('external')
    return route.abort()
  })
  const read = () => p.evaluate(() => window.readModel())
  const btn = (name) => p.getByRole('button', { name, exact: true })
  const click = async (name) => {
    console.log(width, name)
    if (mobile) await btn(name).tap()
    else await btn(name).click()
  }
  const wait = async () =>
    await p.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(1)))),
    )
  async function fit() {
    const issues = await p.evaluate(() =>
      Array.from(
        document.querySelectorAll('header button, .dock button, aside button,.pad button,.clock,input'),
      )
        .filter((b) => {
          const r = b.getBoundingClientRect()
          return (
            r.left < -0.5 ||
            r.right > innerWidth + 0.5 ||
            r.top < 0 ||
            r.bottom > innerHeight + 0.5 ||
            !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
          )
        })
        .map((b) => b.textContent || b.getAttribute('aria-label')),
    )
    assert.deepEqual(issues, [])
  }
  const shot = async (name) => {
    await wait()
    await fit()
    const path = dir + '/' + width + '-' + name + '.png'
    const png = PNG.sync.read(await p.screenshot({ path }))
    shots.push(path)
    return png
  }
  const finished = () => p.waitForFunction(() => !window.readModel().playing)
  await p.goto(url)
  await p.waitForFunction(() => window.readModel?.().frameCount > 0)
  const original = await shot('casa')
  const first = await read()
  assert.ok(first.triangles > 1000)
  assert.equal(first.progress, 6)
  await click('Cómo usar')
  await p.keyboard.press('Escape')
  await p.locator('canvas').focus()
  await p.keyboard.press('ArrowLeft')
  assert.notDeepEqual((await read()).position, first.position)
  await click('Centrar')
  await click('Terreno')
  const foundation = await read()
  assert.ok(
    foundation.foundation && foundation.columns.every((n) => n === 0) && foundation.walls.every((x) => !x),
  )
  assert.ok(diff(original, await shot('cimiento')) > 300)
  await click('Pilares')
  assert.ok((await read()).columns.every((n) => n > 0.99))
  await click('Paredes')
  assert.ok((await read()).walls.every(Boolean))
  await click('Tuberías')
  const piping = await read()
  assert.ok(piping.blueprint && piping.pipes > 0 && !piping.wires)
  const water = await shot('agua')
  await click('Electricidad')
  const circuit = await read()
  assert.ok(circuit.blueprint && circuit.wires > 0 && circuit.pipes === piping.pipes)
  const wiring = diff(water, await shot('redes'))
  assert.ok(wiring > 12)
  await click('Casa equipada')
  assert.ok(!(await read()).blueprint)
  mark(width + ' O1–6', { wiring, triangles: first.triangles })
  if (!mobile) {
    await click('Ver construcción')
    await p.waitForFunction(() => window.readModel().progress > 0.28)
    await click('Pausar')
    const paused = await read()
    await wait()
    assert.equal(paused.progress, (await read()).progress)
    await click('Reproducir')
    await finished()
    const end = await read()
    assert.equal(end.progress, 6)
    assert.equal(end.triangles, first.triangles)
    mark('O · reproducción y pausa', end.progress)
  }
  await click('Acabados')
  const extras = ['Muebles', 'Piscina', 'Jardín', 'Barbacoa']
  let prev = await shot('acabados')
  const pixels = []
  for (let n = 0; n < 4; n++) {
    await p.locator('.options button').nth(n).click()
    const expected = extras.map((_, i) => n !== i)
    const off = await read()
    assert.deepEqual(off.layers, expected)
    assert.equal(off.bed, expected[0])
    const current = await shot('sin-' + n)
    const count = diff(prev, current)
    assert.ok(count > 10, 'sin cambio en ' + extras[n] + ': ' + count)
    pixels.push(count)
    await p.locator('.options button').nth(n).click()
  }
  if (!mobile) {
    for (let i = 0; i < 16; i++) {
      const options = [1, 2, 4, 8].map((v) => !!(i & v))
      const before = (await read()).options
      await p.evaluate(
        ({ options, before }) => {
          const buttons = Array.from(document.querySelectorAll('.options button'))
          options.forEach((v, j) => {
            if (v !== before[j]) buttons[j].click()
          })
        },
        { options, before },
      )
      await wait()
      assert.deepEqual((await read()).layers, options)
    }
  }
  await click('Parrilla')
  assert.ok(diff(prev, await shot('parrilla')) > 400)
  await click('Conjunto')
  await p.locator('.options button').nth(2).click()
  await click('Recorrido')
  assert.equal((await read()).layers[2], false)
  await click('Acabados')
  await p.locator('.options button').nth(2).click()
  mark(width + ' A1–4', pixels)
  await click('Recorrido')
  const day = await shot('dia'),
    sun = await read()
  const time = async (t) => {
    await p.locator('input').evaluate((el, value) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(value))
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }, t)
    await p.waitForFunction((t) => window.readModel().minutes === t, t)
  }
  await time(1110)
  await shot('tarde')
  await time(1310)
  const night = await read(),
    nightDiff = diff(day, await shot('noche'))
  assert.deepEqual(sun.position, night.position)
  assert.ok(night.lamps[0] > sun.lamps[0] && night.lamps[5] > 0 && nightDiff > 1000)
  assert.notDeepEqual(sun.sun, night.sun)
  await time(905)
  assert.equal(diff(day, await shot('dia-restaurado')), 0)
  await click('Por plantas')
  const split = await read()
  assert.ok(
    split.heights[2][1] > sun.heights[2][1] + 5 && split.heights.every((v) => v[0] === 0 && v[2] === 0),
  )
  assert.ok(diff(day, await shot('separacion')) > 300)
  await click('Corte')
  const cut = await read()
  assert.ok(cut.clip > 0 && cut.section && cut.caps > 5)
  assert.deepEqual(cut.heights, sun.heights)
  assert.ok(diff(day, await shot('corte')) > 300)
  await click('Reensamblar')
  assert.equal((await read()).clip, 0)
  mark(width + ' R1–3', { nightDiff, clippedMaterials: cut.clip })
  await click('Giro 360°')
  assert.equal((await read()).playing, null)
  if (!mobile) {
    const from = await read()
    await click('Dar una vuelta')
    await p.waitForFunction(() => window.readModel().angle > 1.6)
    const mid = await read()
    assert.ok(mid.position[2] < from.position[2] - 5)
    await finished()
    const to = await read()
    assert.ok(
      Math.abs(to.angle - 2 * Math.PI) < 1e-7 &&
        to.position.every((n, i) => Math.abs(n - from.position[i]) < 1e-5),
    )
    mark('R4 · giro', (to.angle * 180) / Math.PI)
  }
  await click('Interior')
  await click('Avanzar')
  const step = await read()
  assert.ok(step.position[2] < 5.65)
  if (!mobile) {
    await p.keyboard.down('w')
    await p.waitForFunction((z) => window.readModel().position[2] < z, step.position[2])
    await p.keyboard.up('w')
    await click('Visita guiada')
    await finished()
    assert.equal((await read()).room, 2)
  }
  await click('Sala')
  const lounge = await shot('sala')
  await click('Cocina')
  assert.ok(diff(lounge, await shot('cocina')) > 800)
  await click('Salir')
  assert.equal((await read()).tour, 0)
  mark(width + ' R5', step.position)
  await click('Edificio')
  const site = await shot('torre')
  await click('Elegir piso')
  const inventory = await shot('inventario')
  assert.ok(diff(site, inventory) > 600)
  await click('Piso 3 vendido')
  assert.ok(await btn('Entrar al 3°').isDisabled())
  const selected = await read()
  assert.equal(selected.colors[2], '2455ef')
  const box = await p.locator('canvas').boundingBox()
  const choose = async (n) => {
    const [u, v] = (await read()).pick[n - 1]
    if (mobile) await p.touchscreen.tap(box.x + u, box.y + v)
    else await p.mouse.click(box.x + u, box.y + v)
  }
  await choose(6)
  assert.equal((await read()).view, 'inventory')
  assert.equal((await read()).level, 6)
  await choose(7)
  const seventh = await read()
  assert.ok(seventh.flat && seventh.level === 7)
  const view = await shot('piso-7')
  await click('Volver a pisos')
  await click('Piso 2 disponible')
  await click('Entrar al 2°')
  const second = await read(),
    viewsDiff = diff(view, await shot('piso-2'))
  assert.ok(Math.abs(seventh.position[1] - second.position[1] - 16.75) < 1e-6)
  assert.deepEqual(second.dir, seventh.dir)
  assert.ok(viewsDiff > 150)
  await click('Salir')
  assert.equal((await read()).level, 2)
  await click('Restablecer')
  assert.equal((await read()).chapter, 0)
  mark(width + ' E1–4', { viewsDiff, deltaY: seventh.position[1] - second.position[1] })
  await p.close()
}
try {
  await exercise(false)
  await exercise(true)
  const plain = await browser.newPage({ javaScriptEnabled: false })
  await plain.goto(url)
  assert.ok(await plain.locator('noscript').isVisible())
  mark('Sin JavaScript', 'Instrucciones visibles')
  assert.deepEqual(errors, [])
} finally {
  console.log('Consola y red', errors)
  await writeFile(
    dir + '/checks.json',
    JSON.stringify({ browser: browser.version(), checks, shots, errors }, null, 2),
  )
  await browser.close()
}
