import * as T from 'three'
import { group, type Kit, type XYZ } from './geometry'
import { project, type State, smooth } from './model'

const ivory = '#f4eee3',
  black = '#27292b',
  white = '#fff9ec',
  brass = '#b08a55',
  clay = '#b5593d',
  olive = '#58705b'
const L = 3.45
export function buildHouse(scene: T.Scene, k: Kit) {
  const {
    box,
    round,
    cyl,
    sphere,
    taper,
    palm,
    shrub,
    foliage,
    glass,
    paving,
    stone,
    wood,
    sand,
    grass,
    shade,
    glow,
    water,
    rand,
  } = k
  const house = group(scene, 'Casa del Sol')
  const lot = group(house, 'Parcela'),
    neighborhood = group(house, 'Entorno'),
    base = group(house, 'Cimentación')
  const lower = group(house, 'Planta baja'),
    upper = group(house, 'Planta 1', L),
    roof = group(house, 'Cubierta', 2 * L)
  const columns = [group(lower, 'Pilares PB'), group(upper, 'Pilares PA')]
  const decks = [group(lower, 'Losa PB'), group(upper, 'Losa PA'), group(roof, 'Losa de cubierta')]
  const walls = [group(lower, 'Muros PB'), group(upper, 'Muros PA')]
  const finishes = [group(lower, 'Cancelería PB'), group(upper, 'Cancelería PA'), group(roof, 'Azotea')]
  const living = group(lower, 'Sala y cocina'),
    bedrooms = group(upper, 'Recámaras')
  const pool = group(house, 'Piscina'),
    garden = group(house, 'Jardín'),
    bbq = group(house, 'Barbacoa')
  const terrace = group(house, 'Terraza'),
    section = group(house, 'Perfil de corte')
  const technical = group(house, 'Instalaciones')
  const pipes = group(technical, 'Agua y drenaje'),
    wires = group(technical, 'Electricidad')
  const blueprint = group(technical, 'Rayos X')
  const plane = new T.Plane(new T.Vector3(0, 0, -1), 0)
  const structural = [...columns, ...decks, ...walls]
  const clipMats = new Set<T.Material>()
  // The continuous surface below the switches closes the deck when the pool is hidden.
  box(lot, sand, 0, -0.36, 1, 27, 0.56, 26)
  box(garden, grass, 0, -0.078, -1, 26.55, 0.05, 29.9)
  box(neighborhood, '#93a877', 0, -0.79, -10, 90, 0.28, 90)
  for (const x of [-13.45, 13.45]) box(lot, ivory, x, 0.47, 1, 0.16, 1.16, 26)
  box(lot, ivory, 0, 0.51, -11.96, 27, 1.2, 0.18)
  box(neighborhood, '#535961', 0, -0.23, -16.3, 87, 0.16, 7)
  for (let i = -12; i <= 12; i++) box(neighborhood, ivory, i * 3, -0.14, -16, 1.34, 0.01, 0.09)
  for (let i = -2; i <= 2; i++) {
    const x = i * 15 + 1.5,
      z = -25 - rand() * 3,
      h = 4 + rand() * 3
    box(neighborhood, i % 2 === 0 ? '#e4d7c3' : '#efebe0', x, h / 2 - 0.56, z, 12, h, 9)
    box(neighborhood, '#9c5942', x, h - 0.55, z, 12.6, 0.23, 9.5)
    for (let j = -1; j <= 1; j++)
      box(neighborhood, '#4a5554', x + j * 3.5, h - 2.25, z + 4.51, 2.1, 1.6, 0.09)
    palm(neighborhood, x - 6, z + 6, h + 1)
  }
  for (let side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const x = side * (15.1 + rand() * 4),
        z = -14 + i * 3,
        h = 3 + rand() * 4
      cyl(neighborhood, '#614a35', x, h * 0.36, z, 0.29, h, 0.29)
      for (let n = 0; n < 13; n++)
        foliage(
          neighborhood,
          ['#547343', '#375639', '#789158'][n % 3],
          x + rand() * 3 - 1.5,
          h * 0.76 + rand() * 2,
          z + rand() * 2.4,
          3,
          3,
          3,
          rand(),
        )
    }
  }
  const gridX = [-7.85, -4, 0, 4, 7.85]
  for (const x of gridX) {
    box(base, '#96704f', x, 0.025, 0, 0.27, 0.18, 8.3)
    for (const z of [-3.86, 0, 3.86]) box(base, '#b79b7b', x, 0.045, z, 0.94, 0.24, 0.92)
  }
  for (const z of [-3.86, 0, 3.86]) box(base, '#b38e69', 0, 0.04, z, 16.25, 0.18, 0.27)
  function windowBank(
    g: T.Group,
    x: number,
    z: number,
    width: number,
    count: number,
    y = 1.87,
    h = 2.94,
    side = false,
  ) {
    const frame = (
      a: number,
      b: number,
      c: number,
      w: number,
      H: number,
      d: number,
      m: string | T.Material,
    ) => box(g, m, x + (side ? c : a), b, z + (side ? a : c), side ? d : w, H, side ? w : d)
    frame(0, y, 0, width, h, 0.028, glass)
    for (let j = 0; j <= count; j++) frame(width * (j / count - 0.5), y, 0, 0.065, h, 0.11, black)
    for (let s of [-1, 1]) frame(0, y + s * h * 0.49, 0, width, 0.082, 0.11, black)
  }
  for (let f = 0; f < 2; f++) {
    const [s, w, g] = [columns[f], walls[f], finishes[f]]
    const width = f ? 12 : 16,
      mid = f ? 2 : 0
    box(decks[f], f ? '#e5d2bb' : paving, mid, 0.2, 0, width + 0.28, 0.36, 8.43)
    for (const x of gridX.slice(f))
      for (const z of [-3.86, 3.86]) if (f || x !== 0 || z < 0) box(s, ivory, x, 1.86, z, 0.28, 3.18, 0.3)
    if (f) for (const x of [-4, 4]) box(s, ivory, x, 1.86, 0, 0.22, 3.18, 0.22)
    for (const z of [-3.89, 3.89]) box(s, ivory, mid, 3.34, z, width, 0.26, 0.28)
    // Openings in rear wall align to the kitchen and its counter.
    box(w, ivory, mid, 0.96, -3.96, width, 1.25, 0.2)
    box(w, ivory, mid, 2.99, -3.96, width, 1.04, 0.2)
    for (const x of gridX.slice(f)) box(w, ivory, x, 2.04, -3.96, 0.47, 1.1, 0.2)
    for (let i = f; i < 4; i++) windowBank(g, -6 + i * 4, -3.95, 3.55, 2, 2.04, 0.93)
    for (const x of [f ? -3.96 : -7.96, 7.96]) {
      box(w, x < 0 ? stone : ivory, x, 1.85, -2.68, 0.22, 3.22, 2.65)
      box(w, ivory, x, 3.18, 1.28, 0.22, 0.48, 5.4)
      windowBank(g, x, 1.28, 5.28, 3, 1.65, 2.58, true)
    }
    if (f) {
      for (const x of [0, 4]) box(w, ivory, x, 1.88, 1, 0.14, 3.1, 5.94)
      for (const x of [-2, 2, 6]) box(w, ivory, x - 0.55, 1.92, -1.9, 2.86, 3.12, 0.12)
      windowBank(g, 2, 3.96, 11.82, 9)
    } else {
      // A clear central doorway admits the walkthrough camera.
      windowBank(g, -4.56, 3.96, 6.76, 5)
      windowBank(g, 4.56, 3.96, 6.76, 5)
      box(w, stone, -7.49, 1.86, 4.05, 1, 3.15, 0.28)
      box(w, stone, -4, 1.86, 3.96, 0.43, 3.15, 0.34)
      box(w, stone, -4, 1.86, -2.06, 5, 3.15, 0.18)
    }
  }
  box(decks[2], white, 2, 0.21, 0, 12.88, 0.43, 8.91)
  box(decks[1], ivory, -6, 0.17, 0, 4.4, 0.34, 8.42)
  const top = finishes[2]
  box(top, '#343941', 2, 0.45, 0, 12.28, 0.07, 8.34)
  for (const z of [-4.28, 4.28]) box(top, white, 2, 0.49, z, 12.77, 0.22, 0.2)
  for (const x of [-4.27, 8.27]) box(top, white, x, 0.49, 0, 0.2, 0.22, 8.71)
  for (let j = 0; j < 3; j++) {
    for (let n = 0; n < 2; n++) {
      const x = -2.9 + j * 1.65,
        z = -0.5 + n * 1.6
      box(top, '#698096', x, 0.78, z, 1.62, 0.09, 1.58, 0, 0.18)
      for (let a = -1; a <= 1; a++) box(top, '#1b3451', x + a * 0.525, 0.84, z, 0.5, 0.05, 1.51, 0, 0.18)
    }
    const x = 4 + j * 1.08
    box(top, '#d8d6ce', x, 0.95, 1, 0.97, 0.91, 0.59)
    cyl(top, '#414851', x, 0.96, 1.31, 0.68, 0.025, 0.68, 0, Math.PI / 2)
    cyl(top, '#879093', x, 0.96, 1.33, 0.18, 0.04, 0.18, 0, Math.PI / 2)
  }
  const balcony = finishes[1]
  for (const x of [-7.8, -4.3])
    for (const z of [-2.4, 3.6]) box(balcony, black, x, 1.68, z, 0.09, 2.72, 0.09)
  for (let i = 0; i < 17; i++) box(balcony, wood, -6, 3.08, -2.6 + i * 0.41, 4.32, 0.14, 0.19)
  box(balcony, glass, -6, 1, 4.04, 4, 0.98, 0.055)
  box(balcony, black, -6, 1.5, 4.04, 4, 0.055, 0.065)
  function artwork(g: T.Group, x: number, y: number, z: number) {
    box(g, black, x, y, z, 1.84, 1.38, 0.06)
    box(g, '#e9d6ba', x, y, z + 0.04, 1.76, 1.31, 0.045)
    for (let j = 0; j < 3; j++)
      cyl(
        g,
        [olive, clay, '#d29e55'][j],
        x + (j - 1) * 0.38,
        y + (j === 1 ? -0.12 : 0.13),
        z + 0.067 + j * 0.012,
        0.83,
        0.015,
        0.83,
        0,
        Math.PI / 2,
      )
  }
  for (const x of [-2, 2, 6]) {
    box(bedrooms, wood, x, 0.95, -1.77, 2.7, 1.12, 0.09)
    round(bedrooms, wood, x, 0.61, -0.34, 2.39, 0.47, 2.72)
    round(bedrooms, white, x, 0.89, -0.34, 2.33, 0.26, 2.69)
    round(bedrooms, x === 2 ? olive : x === 6 ? clay : '#6e879c', x, 1.01, 0.56, 2.37, 0.18, 1.15)
    for (const s of [-1, 1]) {
      round(bedrooms, white, x + s * 0.54, 1.15, -1.17, 0.99, 0.28, 0.67)
      box(bedrooms, wood, x + s * 1.53, 0.65, -1.17, 0.56, 0.54, 0.58)
      sphere(bedrooms, glow, x + s * 1.53, 1.11, -1.18, 0.32, 0.36, 0.32)
    }
    artwork(bedrooms, x, 2.29, -1.76)
    cyl(bedrooms, glow, x, 3.4, 1, 0.32, 0.045, 0.32)
  }
  function plant(g: T.Group, x: number, z: number, y = 0.38) {
    cyl(g, '#ded2bc', x, y + 0.28, z, 0.52, 0.55, 0.52)
    for (let i = 0; i < 11; i++)
      foliage(
        g,
        i % 2 ? olive : '#3e6546',
        x + Math.sin(i * 2.4) * 0.21,
        y + 0.91 + rand() * 0.34,
        z + Math.cos(i * 2.4) * 0.21,
        0.24,
        1.05,
        0.14,
        i * 2.4,
        0.49,
      )
  }
  plant(living, -6.9, 2.99)
  plant(living, 7.22, 2.98)
  artwork(living, -3.18, 2.14, -1.93)
  box(living, '#c3b29a', -3.88, 0.404, 0.52, 5.05, 0.032, 3.6)
  box(living, wood, -4.18, 0.65, -1.63, 3.68, 0.56, 0.52)
  box(living, black, -5.22, 1.72, -1.81, 1.91, 1.09, 0.08)
  round(living, ivory, -3.83, 0.69, 1.93, 4.12, 0.56, 1.11)
  round(living, '#e5d6c2', -3.83, 1.04, 2.31, 4.13, 0.96, 0.31)
  for (let j = 0; j < 3; j++) round(living, white, -5.1 + j * 1.26, 0.98, 1.76, 1.24, 0.23, 0.84)
  for (const x of [-5.58, -2.1])
    round(living, x < -3 ? clay : olive, x, 1.26, 1.97, 0.64, 0.62, 0.27, 0, -0.24, 0.09)
  for (const x of [-6, -1.9]) {
    round(living, olive, x, 0.75, -0.57, 1.03, 0.53, 0.91)
    round(living, olive, x, 1.14, -0.91, 1.04, 0.87, 0.24)
  }
  cyl(living, wood, -4, 0.68, 0.39, 1.43, 0.45, 1.43)
  cyl(living, ivory, -4, 0.93, 0.39, 1.53, 0.09, 1.53)
  cyl(living, brass, -5.98, 1.45, 1.65, 0.055, 2.06, 0.055)
  taper(living, brass, -5.98, 2.49, 1.65, 0.72, 0.31, 0.72)
  box(living, wood, 4, 0.89, -3.41, 6.25, 1.03, 0.87)
  box(living, white, 4, 1.41, -3.41, 6.33, 0.084, 0.91)
  box(living, black, 4, 1.46, -3.4, 1.06, 0.032, 0.53)
  cyl(living, brass, 4, 1.63, -3.69, 0.058, 0.43, 0.058)
  box(living, wood, 4.24, 0.9, -0.64, 3.54, 1.06, 1.26)
  box(living, white, 4.24, 1.45, -0.64, 3.75, 0.12, 1.56)
  box(living, black, 5.1, 1.52, -0.64, 1.25, 0.03, 0.78)
  for (const x of [3.05, 4.23, 5.4]) {
    cyl(living, black, x, 0.81, 0.56, 0.074, 0.85, 0.074)
    cyl(living, black, x, 0.43, 0.56, 0.55, 0.08, 0.55)
    cyl(living, wood, x, 1.21, 0.56, 0.59, 0.105, 0.59)
    cyl(living, black, x, 3.12, -0.72, 0.023, 0.69, 0.023)
    sphere(living, glow, x, 2.69, -0.72, 0.37, 0.37, 0.37)
  }
  for (let i = 0; i < 5; i++)
    sphere(
      living,
      i % 2 ? clay : olive,
      3.1 + Math.sin(i) * 0.21,
      1.64,
      -0.54 + Math.cos(i) * 0.2,
      0.22,
      0.22,
      0.22,
    )
  for (let i = 0; i < 5; i++) box(living, brass, 1.43 + 1.26 * i, 0.96, -2.962, 0.03, 0.88, 0.018)
  box(terrace, paving, 0, 0.025, 7.23, 21, 0.19, 6.42)
  for (let n = 0; n < 2; n++) box(terrace, ivory, 0, 0.17 + 0.09 * n, 4.32 - n * 0.25, 16.32, 0.12, 0.76)
  box(pool, ivory, 2.26, 0.16, 7.68, 8.8, 0.12, 3.91)
  box(pool, water, 2.26, 0.23, 7.68, 8.42, 0.035, 3.57)
  for (let i = 0; i < 3; i++) {
    let x = -4.53 + i * 0.97
    box(pool, wood, x, 0.31, 7.73, 0.83, 0.27, 2.5)
    round(pool, white, x, 0.49, 8.02, 0.83, 0.14, 1.85)
    round(pool, white, x, 0.72, 6.77, 0.83, 0.14, 0.96, 0, 0.51)
  }
  cyl(pool, wood, -5.43, 1.51, 8.8, 0.077, 2.85, 0.077)
  taper(pool, white, -5.43, 2.92, 8.8, 3.34, 0.68, 3.34)
  for (const [x, z, w, d] of [
    [0, -8, 26.6, 7.7],
    [0, 12.21, 26.6, 3.46],
    [-11.92, 3.2, 2.77, 14.5],
    [11.92, 3.2, 2.77, 14.5],
    [-9.27, 0, 2.36, 8],
    [9.27, 0, 2.36, 8],
  ])
    box(garden, grass, x, -0.028, z, w, 0.09, d)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 35; i++) shrub(garden, 12.48 * s, -10 + i * 0.69, 0.67 + rand() * 0.46)
    palm(garden, 11.14 * s, -2, 7.7)
    palm(garden, 11.81 * s, 6.6, s < 0 ? 5.9 : 4.7)
    for (let n = 0; n < 4; n++) {
      const z = 1 + n * 3.34
      cyl(garden, black, s * 10.92, 0.35, z, 0.125, 0.71, 0.125)
      cyl(garden, glow, s * 10.92, 0.76, z, 0.13, 0.16, 0.13)
    }
  }
  for (let n = 0; n < 4; n++) box(garden, ivory, -6.8, 0.047, 10.94 + n * 0.82, 1.23, 0.067, 0.57)
  for (let i = 0; i < 24; i++) shrub(garden, -12 + i * 0.98, -10.9, 0.91)
  box(bbq, stone, 8.72, 0.69, 6.22, 3.33, 1.12, 1)
  box(bbq, white, 8.72, 1.3, 6.22, 3.5, 0.13, 1.17)
  for (let i = 0; i < 3; i++) box(bbq, black, 7.65 + i * 1.07, 0.72, 6.735, 0.97, 0.81, 0.04)
  box(bbq, black, 8.32, 1.39, 6.22, 1.53, 0.1, 0.85)
  for (let i = 0; i < 12; i++) box(bbq, '#9c9d99', 7.65 + i * 0.123, 1.46, 6.22, 0.047, 0.03, 0.83)
  for (let i = 0; i < 4; i++)
    cyl(bbq, brass, 7.81 + i * 0.34, 1.08, 6.79, 0.11, 0.081, 0.11, 0, Math.PI / 2)
  round(bbq, '#454748', 8.32, 1.87, 5.82, 1.57, 0.92, 0.22, 0, -0.18)
  box(bbq, wood, 9.62, 1.39, 6.34, 0.86, 0.06, 0.58)
  for (let i = 0; i < 3; i++)
    round(bbq, i === 1 ? '#b95326' : '#82372b', 7.94 + i * 0.39, 1.53, 6.29, 0.3, 0.09, 0.45)
  // Service network. Each run is independent so its progressive reveal follows the axis of the pipe.
  const runs: { m: T.Mesh; start: T.Vector3; end: T.Vector3 }[] = []
  function route(parent: T.Group, color: string, points: XYZ[]) {
    const mat = new T.MeshBasicMaterial({ color })
    for (let i = 1; i < points.length; i++) {
      const start = new T.Vector3(...points[i - 1]),
        end = new T.Vector3(...points[i]),
        axis = end.clone().sub(start)
      const m = new T.Mesh(new T.CylinderGeometry(0.059, 0.059, 1, 8), mat)
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())
      parent.add(m)
      runs.push({ m, start, end })
    }
  }
  route(pipes, '#46e9ff', [
    [-8, 0.35, 1],
    [5, 0.35, 1],
    [5, 0.35, -3],
    [5, 6.21, -3],
    [-3, 6.21, -3],
    [-3, 4.52, -3],
  ])
  route(pipes, '#ff6d75', [
    [6, 1, -3],
    [6, 6.5, -3],
    [-3.3, 6.5, -3],
    [-3.3, 4.4, -3],
  ])
  route(pipes, '#bc9cff', [
    [4, 1.5, -3],
    [4, 0.37, -3],
    [4, 0.37, 2],
    [-8, 0.37, 2],
  ])
  const pipeCount = runs.length
  route(wires, '#ffcc4f', [
    [-7.95, 1.7, 2],
    [-7.95, 3.14, 2],
    [6.8, 3.14, 2],
    [6.8, 3.14, -0.7],
    [3, 3.14, -0.7],
    [3, 2.69, -0.7],
  ])
  route(wires, '#ffea75', [
    [-3.75, 3.14, 2],
    [-3.75, 6.78, 2],
    [6, 6.78, 2],
    [6, 6.78, 1],
    [6, 5.12, 1],
  ])
  const geo = new T.EdgesGeometry(new T.BoxGeometry())
  const blue = new T.MeshBasicMaterial({ color: '#386cff', side: T.DoubleSide })
  function finish() {
    for (const g of [lower, upper, roof])
      g.traverse((m) => {
        if (!(m instanceof T.InstancedMesh)) return
        // Clone per batch to keep clipping local to the building.
        m.material = m.material.clone()
        clipMats.add(m.material)
        if (!structural.includes(m.parent as T.Group)) return
        for (let i = 0; i < m.count; i++) {
          const a = new T.Matrix4()
          m.getMatrixAt(i, a)
          const outline = new T.LineSegments(
            geo,
            new T.LineBasicMaterial({ color: '#add9ff', transparent: true, opacity: 0.29 }),
          )
          a.decompose(outline.position, outline.quaternion, outline.scale)
          outline.position.y += g.position.y
          blueprint.add(outline)
          const p = outline.position,
            s = outline.scale
          if (Math.abs(p.z) < s.z / 2) {
            const cap = new T.Mesh(new T.PlaneGeometry(s.x, s.y), blue)
            cap.position.set(p.x, p.y, 0.002)
            section.add(cap)
          }
        }
      })
  }
  let cut = false
  function update(s: State) {
    const { t, xray, tower, spread, cut: nextCut, layers } = project(s)
    house.visible = !tower
    if (cut !== nextCut) {
      cut = nextCut
      for (const mat of clipMats) {
        mat.clippingPlanes = cut ? [plane] : null
        mat.needsUpdate = true
      }
    }
    for (const g of [lot, neighborhood, lower, upper, roof]) g.visible = !xray
    technical.visible = xray
    section.visible = nextCut
    upper.position.y = L + (spread ? 3 : 0)
    roof.position.y = 2 * upper.position.y
    base.visible = !xray && t > 0.12 && t < 1.58
    base.scale.y = Math.max(0.001, smooth((t - 0.12) / 0.68))
    runs.forEach(({ m, start, end }, i) => {
      const a = i < pipeCount ? t - 3 : t - 4
      const n = i < pipeCount ? pipeCount : runs.length - pipeCount
      const pct = smooth(a * n * 1.09 - (i < pipeCount ? i : i - pipeCount))
      m.visible = xray && pct > 0
      m.scale.y = Math.max(0.001, pct * start.distanceTo(end))
      m.position.lerpVectors(start, end, pct / 2)
    })
    function raise(g: T.Group, a: number) {
      g.visible = a > 0
      g.scale.y = Math.max(0.001, smooth(a))
    }
    decks.forEach((g, i) => raise(g, (t - 0.95 - 0.43 * i) * 6))
    columns.forEach((g, i) => raise(g, (t - 1.07 - 0.44 * i) * 3.28))
    walls.forEach((g, i) => raise(g, (t - 2 - 0.36 * i) * 1.94))
    finishes.forEach((g, i) => raise(g, (t - 5 - 0.12 * i) * 3.9))
    terrace.visible = t >= 5.36
    ;[living, bedrooms, pool, garden, bbq].forEach((g, i) =>
      raise(g, layers[Math.max(0, i - 1)] ? (t - 5.55 - i * 0.066) * 6 : 0),
    )
  }
  return {
    house,
    finish,
    update,
    lower,
    upper,
    roof,
    columns,
    walls,
    base,
    blueprint,
    section,
    clipMats,
    features: [living, pool, garden, bbq],
    bedrooms,
    runs,
    pipeCount,
  }
}
