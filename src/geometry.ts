import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type Paint = string | T.Material
export type XYZ = [number, number, number]
export function group(parent: T.Object3D, name: string, y = 0) {
  const g = new T.Group()
  g.name = name
  g.position.y = y
  parent.add(g)
  return g
}
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
function surface(base: string, kind: 'stone' | 'wood' | 'water' | 'sand' | 'grass' | 'paving') {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const a = c.getContext('2d')!,
    rand = random(329)
  a.fillStyle = base
  a.fillRect(0, 0, 512, 512)
  const wood = kind === 'wood',
    water = kind === 'water'
  for (let i = 0; i < 38000; i++) {
    a.fillStyle = rand() > 0.5 ? 'white' : '#160e07'
    a.globalAlpha = rand() * (kind === 'grass' ? 0.27 : water ? 0.16 : 0.094)
    a.fillRect(
      rand() * 512,
      rand() * 512,
      wood ? 1 : water ? rand() * 26 : rand() * 4,
      wood ? rand() * 85 : water ? 1 : rand() * 5,
    )
  }
  if (['wood', 'paving', 'stone'].includes(kind)) {
    a.globalAlpha = 0.22
    a.strokeStyle = '#463c2e'
    a.lineWidth = 1.5
    const w = wood ? 42.66667 : 128,
      h = wood ? 512 : kind === 'stone' ? 64 : 128
    for (let z = 0; z < 512; z += h)
      for (let x = -w; x < 512; x += w) {
        const u = x + (kind === 'stone' && z % 128 ? 64 : 0)
        a.strokeRect(u, z, w, h)
        a.fillStyle = rand() < 0.5 ? '#7a5839' : '#fff'
        a.globalAlpha = rand() * 0.13
        a.fillRect(u, z, w, h)
      }
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(kind === 'grass' ? 6 : 1, kind === 'grass' ? 6 : 1)
  map.anisotropy = 4
  return new T.MeshStandardMaterial({ map, roughness: water ? 0.22 : 0.88 })
}
export function kit() {
  const matte = new T.MeshStandardMaterial({ roughness: 0.78 })
  const glass = new T.MeshStandardMaterial({
    color: '#92bed2',
    roughness: 0.16,
    transparent: true,
    opacity: 0.19,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const stone = surface('#c4b8a3', 'stone'),
    wood = surface('#996545', 'wood'),
    paving = surface('#e3d6c3', 'paving')
  const water = surface('#30b9c4', 'water'),
    grass = surface('#85a458', 'grass'),
    sand = surface('#c6ae91', 'sand')
  const glow = new T.MeshStandardMaterial({
    color: '#ffedcf',
    emissive: '#ffb050',
    emissiveIntensity: 0.18,
  })
  const cube = new T.BoxGeometry(),
    soft = new RoundedBoxGeometry(1, 1, 1, 2, 0.12),
    ball = new T.SphereGeometry(0.5, 16, 10),
    post = new T.CylinderGeometry(0.5, 0.5, 1, 18)
  const cone = new T.CylinderGeometry(0.045, 0.5, 1, 16),
    leaf = new T.IcosahedronGeometry(0.5, 0)
  const shade = new T.MeshBasicMaterial({
    color: '#251d13',
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  })
  type Part = { geo: T.BufferGeometry; mat: T.Material; matrix: T.Matrix4; color: T.Color }
  const batches = new Map<T.Object3D, Map<string, Part[]>>()
  function add(
    g: T.Object3D,
    geo: T.BufferGeometry,
    c: Paint,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    const mat = typeof c === 'string' ? matte : c
    const key = geo.uuid + mat.uuid
    if (!batches.has(g)) batches.set(g, new Map())
    const map = batches.get(g)!
    if (!map.has(key)) map.set(key, [])
    const matrix = new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')),
      new T.Vector3(w, h, d),
    )
    map.get(key)!.push({ geo, mat, matrix, color: new T.Color(typeof c === 'string' ? c : '#ffffff') })
  }
  function shape(geo: T.BufferGeometry) {
    return (
      g: T.Object3D,
      c: Paint,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      ry = 0,
      rx = 0,
      rz = 0,
    ) => add(g, geo, c, x, y, z, w, h, d, ry, rx, rz)
  }
  const box = shape(cube),
    round = shape(soft),
    sphere = shape(ball),
    cyl = shape(post),
    taper = shape(cone),
    foliage = shape(leaf)
  function bake() {
    for (const [g, map] of batches) {
      for (const parts of map.values()) {
        const { geo, mat } = parts[0]
        const m = new T.InstancedMesh(geo, mat, parts.length)
        parts.forEach(({ matrix, color }, i) => {
          m.setMatrixAt(i, matrix)
          m.setColorAt(i, color)
        })
        m.castShadow = !mat.transparent && g.name !== 'horizon'
        m.receiveShadow = !mat.transparent
        g.add(m)
      }
    }
    batches.clear()
  }
  const rand = random(439)
  function palm(g: T.Group, x: number, z: number, h: number) {
    cyl(g, '#775738', x, h / 2, z, h * 0.039, h, h * 0.039)
    for (let j = 0; j < 10; j++)
      cyl(g, '#654427', x, h * (0.36 + j * 0.065), z, h * 0.042, 0.052, h * 0.042)
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        l = h * (0.24 + rand() * 0.22),
        rise = (i % 4) * 0.18 - 0.22
      const tint = ['#405d34', '#5a803b', '#719447', '#496f32'][i % 4]
      for (let j = 0; j < 4; j++) {
        const t = (j + 0.5) / 4,
          r = t * l
        foliage(
          g,
          tint,
          x + Math.sin(a) * r,
          h + l * (t * rise + 0.38 * Math.sin(t * 2.65) - t * t * 0.16),
          z + Math.cos(a) * r,
          (1.1 - t) * l * 0.32,
          l * 0.06,
          l * 0.54,
          a,
          -rise - 0.9 * Math.cos(t * 2.65) + t * 0.23,
        )
      }
    }
  }
  function shrub(g: T.Group, x: number, z: number, r: number, y = 0) {
    for (let i = 0; i < 10; i++) {
      const t = rand() * Math.PI * 2
      foliage(
        g,
        ['#375232', '#4c703c', '#658745', '#709049'][i % 4],
        x + Math.sin(t) * r * 0.4,
        y + r * rand() * 0.51,
        z + Math.cos(t) * r * 0.41,
        r * 0.85,
        r * (0.71 + rand() * 0.34),
        r * 0.82,
        t,
      )
    }
  }
  return {
    box,
    round,
    sphere,
    cyl,
    taper,
    foliage,
    palm,
    shrub,
    bake,
    wood,
    stone,
    glass,
    water,
    sand,
    grass,
    paving,
    glow,
    shade,
    rand,
  }
}
export type Kit = ReturnType<typeof kit>
export function environment(scene: T.Scene, k: Kit) {
  const { box, taper, rand } = k
  const horizon = group(scene, 'horizon')
  const sea = surface('#5893a7', 'water')
  sea.map!.repeat.set(48, 48)
  box(horizon, sea, 0, -2.2, 0, 840, 0.3, 840)
  for (let i = 0; i < 58; i++) {
    const a = i * 0.435,
      r = 209 + rand() * 46,
      h = 14 + rand() * 33
    taper(
      horizon,
      ['#587685', '#5b786e', '#587687'][i % 3],
      Math.sin(a) * r,
      h / 2 - 10,
      Math.cos(a) * r,
      106 + rand() * 82,
      h,
      77 + rand() * 59,
      a,
    )
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(420, 36, 24),
    new T.ShaderMaterial({
      depthWrite: false,
      side: T.BackSide,
      uniforms: {
        top: { value: new T.Color() },
        bottom: { value: new T.Color() },
        sun: { value: new T.Vector3() },
        strength: { value: 1 },
      },
      vertexShader:
        'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: `varying vec3 v; uniform vec3 top,bottom,sun;uniform float strength;
 void main(){vec3 d=normalize(v);float l=max(dot(d,sun),0.0);
 vec3 col=mix(bottom,top,pow(max(0.,d.y),.55));
 gl_FragColor=vec4(col+strength*vec3(1.,.71,.34)*(.38*pow(l,18.)+.85*pow(l,780.)+smoothstep(.99958,.99972,l)),1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  scene.add(sky)
  return sky.material.uniforms
}
