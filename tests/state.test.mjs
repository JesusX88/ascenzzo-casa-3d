import test from 'node:test'
import assert from 'node:assert/strict'
import {
  initial,
  project,
  atStage,
  daylight,
  clock,
  canEnter,
  floors,
  storey,
  blocked,
  stops,
  move,
} from '../src/model.ts'
test('O1–6 / límites de fase y registro de las dos redes', () => {
  for (let i = 0; i <= 6; i++) {
    assert.equal(atStage(i), Math.min(5, i))
    assert.equal(project({ ...initial(), progress: i }).xray, [3, 4].includes(i))
  }
  assert.ok(project({ ...initial(), progress: 0 }).layers.every((x) => !x))
})
test('A1–4 / las 16 combinaciones son independientes', () => {
  for (let i = 0; i < 16; i++) {
    const options = [1, 2, 4, 8].map((b) => !!(i & b))
    assert.deepEqual(project({ ...initial(), options, chapter: 1 }).layers, options)
    assert.deepEqual(project({ ...initial(), options, chapter: 2 }).layers, options)
  }
})
test('R1 / reloj y luz', () => {
  assert.equal(clock(905), '15:05')
  assert.equal(clock(1310), '21:50')
  assert.equal(daylight(905).day, 1)
  assert.equal(daylight(1310).night, 1)
  assert.ok(daylight(1130).warm > 0.65)
})
test('R2–5 / los modos de sección, separación e interior se excluyen', () => {
  for (let tour = 0; tour < 5; tour++) {
    const v = project({ ...initial(), chapter: 2, tour })
    assert.deepEqual([v.spread, v.cut, v.walk], [tour === 1, tour === 2, tour === 4])
  }
})
test('R5 / la ruta guiada cabe en la planta y el paso libre no atraviesa el perímetro', () => {
  for (let r = 0; r < 2; r++)
    for (let i = 0; i <= 100; i++) {
      const [x, z] = stops[r].map((n, j) => n + ((stops[r + 1][j] - n) * i) / 100)
      assert.ok(!blocked(x, z, true))
    }
  assert.ok(move(stops[0], 50, 0, true)[1] >= -3)
  assert.ok(move(stops[0], 0, 50, true)[0] < 1)
  assert.ok(move([2, 2, 0, 0], 0, 50, true)[0] < 8)
  assert.ok(move([2, 2, 0, 0], 0, -50, true)[0] > -1.2)
})
test('E1–4 / niveles y disponibilidad', () => {
  assert.equal(floors.length, 12)
  assert.ok(canEnter(7))
  for (const f of floors) assert.equal(canEnter(f.level), ![3, 6, 9].includes(f.level))
  for (const n of [-1, 0, 13, 4.25, NaN]) assert.ok(!canEnter(n))
  assert.ok(Math.abs(floors[6].base - floors[1].base - 5 * storey) < 1e-8)
})
