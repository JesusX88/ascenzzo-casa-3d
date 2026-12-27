export const stages = ['Terreno', 'Pilares', 'Paredes', 'Tuberías', 'Electricidad', 'Casa equipada']
export const extras = ['Muebles', 'Piscina', 'Jardín', 'Barbacoa']
export const tours = ['Hora del día', 'Por plantas', 'Corte', 'Giro 360°', 'Interior']
export const rooms = ['Entrada', 'Sala', 'Cocina']
export const chapters = ['Obra', 'Acabados', 'Recorrido', 'Edificio']
export const storey = 3.35
export const podium = 6.8
export const floors = [true, true, false, true, true, false, true, true, false, true, true, true].map(
  (available, i) => ({ level: i + 1, available, base: podium + i * storey }),
)
export const floorAt = (level: number) => floors.find((f) => f.level === level)
export const canEnter = (level: number) => floorAt(level)?.available === true
export const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n))
export const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n))
export const clock = (minutes: number) =>
  [Math.floor(minutes / 60), minutes % 60].map((n) => String(n).padStart(2, '0')).join(':')
export function daylight(min: number) {
  const sun = Math.sin(((min - 390) * Math.PI) / 780)
  const day = smooth((sun + 0.13) / 0.38)
  return { sun, day, warm: smooth(1 - Math.abs(sun - 0.08) * 2.5), night: 1 - day }
}
export const atStage = (t: number) => Math.min(Math.floor(clamp(t, 0, 6)), 5)
export const technical = (t: number) => t >= 3 && t < 5
export type View = 'site' | 'inventory' | 'flat'
export type Motion = 'build' | 'spin' | 'walk' | null
export type State = {
  chapter: number
  progress: number
  options: boolean[]
  focus: number
  tour: number
  minutes: number
  room: number
  view: View
  level: number
  hover: number
  playing: Motion
}
export const initial = (): State => ({
  chapter: 0,
  progress: 6,
  options: [true, true, true, true],
  focus: -1,
  tour: 0,
  minutes: 905,
  room: 0,
  view: 'site',
  level: 7,
  hover: 0,
  playing: null,
})
export function project(s: State) {
  const t = s.chapter === 0 ? s.progress : 6
  const tour = s.chapter === 2 ? s.tour : -1
  return {
    tower: s.chapter === 3,
    xray: technical(t),
    t,
    tour,
    spread: tour === 1,
    cut: tour === 2,
    walk: tour === 4,
    layers: s.options.map((v) => v && t > 5.55),
  }
}
export type Pose = [number, number, number, number] // x, z, yaw (0 faces -Z), pitch
export const stops: Pose[] = [
  [0, 5.65, 0, -0.09],
  [-0.55, 2.9, 1.05, -0.16],
  [1, 1.95, -0.97, -0.15],
]
// Open circulation between the two furniture zones, through the front door.
export function blocked(x: number, z: number, furnished: boolean) {
  if (x < -7.64 || x > 7.64 || z < -3.65 || z > 6.4) return true
  if (z > 3.65 && Math.abs(x) > 0.91) return true
  if (z < -2.99 || (x < -6.35 && z < 0.25)) return true
  if (x > -6.76 && x < -1.23 && Math.abs(z + 2.06) < 0.32) return true
  if (!furnished) return false
  return (
    (x > 2.28 && x < 6.18 && z > -1.42 && z < 1.2) ||
    (x < -1.14 && x > -6.7 && z > -2.78 && z < 2.58) ||
    (x > 6.8 && z < 1.7) ||
    (x < -6.9 && z > 0)
  )
}
export function move(p: Pose, forward: number, right: number, furnished: boolean): Pose {
  let [x, z, a, b] = p
  const steps = Math.max(1, Math.ceil(Math.hypot(forward, right) / 0.09))
  for (let i = 0; i < steps; i++) {
    const X = x + (right * Math.cos(a) - forward * Math.sin(a)) / steps
    const Z = z - (forward * Math.cos(a) + right * Math.sin(a)) / steps
    if (!blocked(X, z, furnished)) x = X
    if (!blocked(x, Z, furnished)) z = Z
  }
  return [x, z, a, b]
}
