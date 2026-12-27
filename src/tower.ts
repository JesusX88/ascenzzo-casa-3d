import * as T from 'three'
import { group, type Kit } from './geometry'
import { floors, podium, storey, type State } from './model'

export function buildTower(scene: T.Scene, k: Kit) {
  const { box, cyl, palm, glass, paving, wood, water, taper, grass, round, rand } = k
  const tower = group(scene, 'Torre Bahía'),
    site = group(tower, 'Costa'),
    shell = group(tower, 'Fachada'),
    inside = group(tower, 'Departamento'),
    picker = group(tower, 'Disponibilidad')
  const cream = '#f0e4d2',
    black = '#292723'
  box(site, grass, 0, -0.71, -11, 126, 1.4, 74)
  box(site, paving, 0, 0.06, 2, 42, 0.12, 39)
  box(site, water, -7, 0.15, 15, 11, 0.12, 6)
  for (let n = 0; n < 4; n++) {
    box(site, wood, -15, 0.43, 12 + n * 1.9, 2.7, 0.61, 1.17)
    round(site, cream, -15, 0.74, 12 + n * 1.9, 2.7, 0.2, 1.17)
  }
  for (const s of [-1, 1]) {
    for (let i = -2; i < 3; i++) palm(site, s * 18, i * 8, 6 + rand() * 6)
    for (let j = 0; j < 3; j++) {
      const x = s * (29 + rand() * 10),
        z = 13 - j * 22,
        h = j === 0 ? 14 : 37 + rand() * 30
      box(site, '#d4cbbb', x, h / 2, z, 16, h, 15)
      for (let y = 2; y < h; y += 3.35) {
        box(site, '#637481', x, y, z + 7.5, 15, 1.84, 0.055)
        box(site, '#687885', x - s * 8, y, z, 0.07, 1.84, 14.46)
        for (let m = -2; m <= 2; m++) box(site, cream, x - s * 8, y, z + m * 2.7, 0.13, 1.99, 0.36)
      }
    }
  }
  // The view uses the same surroundings as the elevation. Boats and trees provide parallax.
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 17,
      z = 49 + rand() * 75
    box(site, '#ece3d7', x, -1.84, z, 5, 0.64, 1.8)
    cyl(site, cream, x, 0.6, z, 0.085, 5.1, 0.085)
    taper(site, cream, x + 0.67, 0.78, z, 2.93, 4.91, 0.46, 0, 0, 0.27)
  }
  box(shell, glass, 0, podium / 2, 0, 22, podium, 15)
  box(shell, cream, 0, podium, 0.0, 23, 0.42, 16)
  for (const s of [-1, 1]) {
    for (let i = -11; i <= 11; i++) {
      box(shell, black, i, 0.5 * podium, s * 7.55, 0.09, podium, 0.11)
      for (let j = 0; j < 2; j++) box(shell, wood, i + j * 0.43, 5.1, s * 7.8, 0.21, 2.92, 0.43)
    }
    for (let j = -16; j <= 16; j++) box(shell, wood, s * 11.18, 5.1, j * 0.46, 0.42, 2.92, 0.18)
  }
  const hits: T.Mesh<T.BoxGeometry, T.MeshBasicMaterial>[] = []
  const facade = new T.MeshStandardMaterial({ color: '#83a0ae', roughness: 0.29, metalness: 0.16 })
  for (const { base, level } of floors) {
    box(shell, cream, 0, base, 0, 18.84, 0.29, 14.6)
    box(shell, facade, 0, base + 1.64, 0, 16, 3.31, 10.64)
    for (const sign of [-1, 1]) {
      for (let i = -4; i <= 4; i++) box(shell, black, i * 2, base + 1.68, sign * 5.37, 0.09, 3.3, 0.09)
      for (let j = -3; j <= 3; j++) box(shell, black, sign * 8.04, base + 1.68, j * 1.77, 0.09, 3.3, 0.09)
      box(shell, glass, 0, base + 0.67, sign * 7.13, 18.5, 1.08, 0.056)
      box(shell, black, 0, base + 1.23, sign * 7.15, 18.69, 0.055, 0.07)
      box(shell, black, sign * 9.34, base + 1.23, 0, 0.08, 0.062, 14.3)
      for (const x of [-9.3, -4.7, 0, 4.7, 9.3]) box(shell, black, x, base + 0.65, 7.15, 0.055, 1.19, 0.07)
    }
    const slice = new T.Mesh(
      new T.BoxGeometry(18.76, storey - 0.19, 14.43),
      new T.MeshBasicMaterial({ transparent: true, opacity: 0.68 }),
    )
    slice.position.y = base + storey / 2
    slice.userData.level = level
    slice.add(
      new T.LineSegments(
        new T.EdgesGeometry(slice.geometry),
        new T.LineBasicMaterial({ color: '#f7f4e3', transparent: true, opacity: 0.64 }),
      ),
    )
    hits.push(slice)
    picker.add(slice)
  }
  const top = podium + floors.length * storey
  box(shell, cream, 0, top, 0, 19, 0.44, 15)
  box(shell, wood, 0, top + 1, 0, 8, 2.1, 6)
  box(shell, cream, 0, top + 2.29, 0, 10, 0.28, 7)
  const silhouette = new T.Mesh(
    new T.BoxGeometry(19, top - podium, 14.6),
    new T.MeshBasicMaterial({
      color: '#cfebfe',
      transparent: true,
      opacity: 0.1,
      side: T.BackSide,
      depthWrite: false,
    }),
  )
  silhouette.position.y = (top + podium) / 2
  picker.add(silhouette)
  box(inside, paving, 0, 0, 0, 18.84, 0.29, 14.6)
  box(inside, cream, 0, storey, 0, 18.84, 0.29, 14.6)
  box(inside, cream, 0, 1.7, -5.35, 16, storey, 0.16)
  for (let i = -4; i <= 4; i++) box(inside, black, i * 2, 1.68, 5.37, 0.075, 3.32, 0.093)
  for (const x of [-8, 8]) box(inside, cream, x, 1.67, 0, 0.2, 3.2, 10.85)
  box(inside, glass, 0, 1.7, 5.38, 16, 3.13, 0.024)
  box(inside, black, 0, 1.21, 7.16, 18.76, 0.062, 0.07)
  box(inside, glass, 0, 0.7, 7.16, 18.76, 1.07, 0.05)
  for (const x of [-0.04, 2.04]) {
    round(inside, cream, x, 0.65, 6.25, 0.7, 0.15, 0.7)
    round(inside, cream, x, 1, 6.47, 0.69, 0.77, 0.12)
    for (let j = 0; j < 4; j++)
      cyl(inside, black, x + (j % 2 ? -0.25 : 0.25), 0.37, 6.24 + (j < 2 ? 0.22 : -0.22), 0.044, 0.5, 0.044)
  }
  cyl(inside, wood, 1, 0.54, 6.34, 0.115, 0.81, 0.115)
  cyl(inside, cream, 1, 1, 6.34, 0.94, 0.08, 0.94)
  cyl(inside, '#146284', 1, 1.16, 6.34, 0.12, 0.24, 0.12)
  round(inside, cream, -1.58, 0.63, 2.85, 1.4, 1, 3.2)
  round(inside, wood, 3.82, 0.48, 3.71, 1.54, 0.57, 1.08)
  function update(s: State) {
    tower.visible = s.chapter === 3
    shell.visible = s.view === 'site'
    inside.visible = s.view === 'flat'
    picker.visible = s.view === 'inventory'
    inside.position.y = floors[s.level - 1].base
    hits.forEach((m, i) => {
      const f = floors[i],
        active = f.level === (s.hover || s.level)
      m.material.color.set(active ? '#2455ef' : f.available ? '#0d9f70' : '#cb4135')
      m.material.opacity = active ? 0.96 : 0.48
    })
  }
  return { tower, inside, hits, picker, update }
}
