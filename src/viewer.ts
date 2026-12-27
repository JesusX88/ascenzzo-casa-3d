import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { kit, environment, type XYZ } from './geometry'
import { buildHouse } from './house'
import { buildTower } from './tower'
import {
  initial,
  atStage,
  clamp,
  canEnter,
  daylight,
  move,
  project,
  smooth,
  stops,
  type State,
  type Pose,
  type Motion,
} from './model'

type Label = [string, XYZ, string?]
const TAU = Math.PI * 2
export function mount(
  canvas: HTMLCanvasElement,
  labels: HTMLElement,
  publish: (s: State) => void,
  notice: (s: string) => void,
) {
  const context = canvas.getContext('webgl2', {
    alpha: false,
    antialias: true,
    powerPreference: 'high-performance',
  })
  if (!context) throw new Error('Se necesita WebGL 2')
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.localClippingEnabled = true
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(37, 1, 0.065, 700)
  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = false
  controls.enablePan = false
  controls.minPolarAngle = 0.13
  controls.maxPolarAngle = Math.PI * 0.488
  const k = kit(),
    sky = environment(scene, k),
    home = buildHouse(scene, k),
    tower = buildTower(scene, k)
  k.bake()
  home.finish()
  const sun = new T.DirectionalLight(),
    hemi = new T.HemisphereLight(0xfffaff, 0xe5caa5, 1.6)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(devicePixelRatio < 1 ? 768 : 1536)
  sun.shadow.bias = -0.00032
  sun.shadow.normalBias = 0.035
  sun.shadow.camera.near = 1
  sun.shadow.camera.far = 165
  const fill = new T.DirectionalLight(0xfff1d4, 0.51)
  fill.position.set(-6, 7, -6)
  scene.add(sun, hemi, sun.target, fill)
  const lamps = [
    [-3, 2.85, 0.8],
    [4, 2.99, 0],
    [-2, 6, 0.5],
    [2, 6, 0.5],
    [6, 6, 0.5],
    [2, 1.9, 7.5],
  ].map(([x, y, z], i) => {
    const m = new T.PointLight(i === 5 ? 0x45ffff : 0xffbe78, 0, i === 5 ? 7 : 6, 1.8)
    m.position.set(x, y, z)
    scene.add(m)
    return m
  })
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const controller = new AbortController(),
    { signal } = controller
  let state = initial(),
    dirty = true,
    raf = 0,
    elapsed = 0,
    angle = 0,
    spinStart = 0,
    pose: Pose = [...stops[0]],
    viewYaw = 0,
    viewPitch = 0
  let width = 0,
    height = 0,
    aspect = 1,
    pointer: { x: number; y: number; startX: number; startY: number } | null = null
  let last = 0,
    priorLighting = '',
    frameCount = 0
  const held = new Set<string>()
  const v = new T.Vector3()
  const ray = new T.Raycaster()
  const flag = () => {
    dirty = true
    if (!raf) raf = requestAnimationFrame(frame)
  }
  function light() {
    const { tower: high, xray, spread } = project(state)
    const key = [
      high,
      xray,
      spread,
      state.minutes,
      state.chapter === 0 ? state.progress : '',
      state.options.join(),
      state.tour,
      state.view,
      state.level,
    ].join('/')
    if (key === priorLighting) return
    priorLighting = key
    const { sun: alt, day, warm, night } = daylight(high ? 1110 : state.minutes)
    const theta = ((state.minutes - 750) / 780) * Math.PI
    const dir = new T.Vector3(-Math.sin(theta), Math.max(0.055, alt), 0.52).normalize()
    if (high) dir.set(-0.25, 0.23, 0.9).normalize()
    sky.top.value.set('#6cb5df').lerp(new T.Color('#958db1'), warm).lerp(new T.Color('#06132c'), night)
    sky.bottom.value.set('#f7f0df').lerp(new T.Color('#ffb16b'), warm).lerp(new T.Color('#242445'), night)
    sky.sun.value.copy(dir)
    sky.strength.value = day
    scene.getObjectByName('horizon')!.visible = !xray
    if (xray) {
      sky.top.value.set('#0b1f3e')
      sky.bottom.value.set('#193b63')
      sky.strength.value = 0
    }
    scene.fog = new T.FogExp2(sky.bottom.value, high ? 0.0052 : 0.0074)
    sun.position.copy(dir).multiplyScalar(79)
    sun.position.y += high ? 22 : 0
    sun.target.position.set(0, high ? 22 : 0, 0)
    sun.intensity = day * 2.26 + 0.06
    sun.color.set('#fff0d7').lerp(new T.Color('#ff9c5b'), warm)
    hemi.color.set('#eef6ff').lerp(new T.Color('#6275c0'), night)
    hemi.intensity = 1.58 * day + 0.41
    fill.intensity = 0.36 * day + 0.04
    k.glow.emissiveIntensity = 0.39 + night * 2.6
    k.water.emissive.set('#18bdcd').multiplyScalar(night * 0.95)
    lamps.forEach((lamp, i) => {
      lamp.visible = !high && !xray && (state.chapter !== 0 || state.progress > 5.6)
      lamp.intensity = i === 5 ? (state.options[1] ? night * 16 : 0) : 1.38 + night * 17
      if (i > 1 && i < 5) lamp.position.y = 6 + (spread ? 3 : 0)
    })
    const d = high ? 37 : 18
    Object.assign(sun.shadow.camera, { left: -d, right: d, top: d, bottom: -d })
    sun.shadow.camera.updateProjectionMatrix()
    renderer.shadowMap.needsUpdate = true
  }
  function interior() {
    return project(state).walk || (state.chapter === 3 && state.view === 'flat')
  }
  function look() {
    const high = state.chapter === 3
    if (high) {
      camera.position.set(1, tower.inside.position.y + 1.72, 3.52)
      camera.rotation.set(viewPitch - 0.19, Math.PI + viewYaw, 0, 'YXZ')
    } else {
      camera.position.set(pose[0], pose[1] > 4 ? 1.78 : 2.01, pose[1])
      camera.rotation.set(pose[3], pose[2], 0, 'YXZ')
    }
    flag()
  }
  function compose() {
    const { tower: high, spread, cut, xray } = project(state)
    controls.enabled = !interior()
    camera.aspect = aspect
    camera.fov = interior() ? (aspect < 0.86 ? 82 : 64) : 36
    camera.updateProjectionMatrix()
    if (interior()) {
      look()
      return
    }
    let target: XYZ = [0, 2.15, 2.3],
      dir: XYZ = [0.48, 0.385, 1],
      h = 18.5,
      w = 24
    if (high) {
      target = [0, 21.9, 0]
      dir = [0.57, 0.33, 1]
      h = 69
      w = 42
    } else if (xray) {
      target = [0, 3.5, 0]
      dir = [-0.41, 0.32, 1]
      h = 13
      w = 21
      h = 16
    } else if (state.chapter === 0 && state.progress < 1) {
      target = [0, 0.5, 0]
      dir = [0.33, 0.81, 1]
      w = 22
      h = 14
    } else if (spread) {
      target = [0, 6.1, 0]
      h = 23.7
      dir = [0.41, 0.42, 1]
      w = 24
    } else if (cut) {
      target = [0, 3.62, -0.4]
      dir = [0.16, 0.14, 1]
      h = 14.4
      w = 20
    } else if (state.chapter === 1 && state.focus === 3) {
      target = [8.48, 1.28, 6.25]
      dir = [-0.4, 0.43, 1]
      w = 4.7
      h = 3.1
    } else if (state.chapter === 1 && state.focus === 1) {
      target = [1.8, 0.65, 7.6]
      dir = [0.31, 0.65, 1]
      h = 9
      w = 14
    } else if (state.chapter === 1 && state.focus === 2) {
      target = [0, 1.6, 3]
      h = 20
      w = 29
      dir = [-0.36, 0.55, 1]
    } else if (state.chapter === 1 && state.focus === 0) {
      camera.fov = aspect < 0.8 ? 85 : 63
      camera.updateProjectionMatrix()
      controls.target.set(-3.64, 1.26, 0.44)
      camera.position.set(-0.56, 1.93, 2.96)
      controls.minDistance = 0.85
      controls.maxDistance = 5.35
      controls.update()
      flag()
      return
    }
    const distance = Math.max(h, w / aspect) / (2 * Math.tan((Math.PI * camera.fov) / 360))
    controls.minDistance = high ? 16 : 2.3
    controls.maxDistance = distance * 1.65
    controls.target.set(...target)
    camera.position
      .set(...dir)
      .normalize()
      .multiplyScalar(distance)
      .add(controls.target)
    controls.update()
    flag()
  }
  function anchors(): Label[] {
    const { spread, xray } = project(state)
    if (state.chapter === 0) {
      const build: Label[] = [
        ['Cimentación', [-4, 0.17, 3.8], 'Zapatas y vigas'],
        ['Pilares', [4, 1.9, 3.86], 'Concreto armado'],
        ['Piedra natural', [-7.5, 2, 4.1], 'Ala lateral'],
        ['Tuberías', [5, 5, -3], 'Agua y drenaje'],
        ['Electricidad', [-3.75, 5.9, 2], 'Circuito ilustrativo'],
        ['Paneles solares', [-1.15, 7.8, 0.4]],
      ]
      if (
        state.progress < 0.52 ||
        (xray && state.progress < 3.42) ||
        (state.progress >= 5 && state.progress < 5.4)
      )
        return []
      return [build[atStage(state.progress)]]
    }
    if (spread)
      return [
        ['Planta baja', [-7.6, 1.93, 4]],
        ['Planta 1', [-3.99, 8.1, 4]],
        ['Cubierta', [-4.09, 13.4, 4]],
      ]
    if (state.chapter === 3 && state.view === 'inventory') {
      const m = tower.hits[(state.hover || state.level) - 1]
      return [[m.userData.level + 'ª planta', [3, m.position.y, 7.2]]]
    }
    return []
  }
  function label() {
    const list = anchors()
    while (labels.children.length > list.length) labels.lastElementChild?.remove()
    list.forEach(([name, pos, subtitle], i) => {
      let a = labels.children[i] as HTMLElement
      if (!a) {
        a = document.createElement('div')
        a.className = 'marker'
        a.append(document.createElement('b'), document.createElement('small'))
        labels.append(a)
      }
      const p = v.set(...pos).project(camera)
      if (a.children[0].textContent !== name) a.children[0].textContent = name
      if (a.children[1].textContent !== (subtitle || '')) a.children[1].textContent = subtitle || ''
      const x = ((p.x + 1) * width) / 2,
        y = ((1 - p.y) * height) / 2
      a.style.left = x + 'px'
      a.style.top = y + 'px'
      a.classList.toggle('flip', x > width * 0.54)
      a.hidden =
        p.z > 1 ||
        p.z < -1 ||
        x < 6 ||
        x > width - 6 ||
        y < 63 ||
        y > height - 40 ||
        (width < 620 && state.playing === 'spin')
    })
  }
  function show(refit = false, send = true) {
    home.update(state)
    tower.update(state)
    if (refit) compose()
    light()
    flag()
    if (send) publish({ ...state })
  }
  function change(patch: Partial<State>, refit = false) {
    if (patch.playing === undefined) patch.playing = null
    canvas.style.cursor = ''
    state = { ...state, ...patch, hover: 0 }
    held.clear()
    elapsed = 0
    last = 0
    if (refit) {
      viewYaw = 0
      viewPitch = 0
    }
    show(refit)
  }
  function chapter(chapter: number) {
    pose = [...stops[0]]
    change({ chapter, progress: 6, view: 'site', focus: -1, tour: 0, room: 0 }, true)
  }
  function stage(i: number) {
    change({ chapter: 0, progress: i === 5 ? 6 : i + 0.995 }, true)
  }
  function motion(mode: Motion) {
    if (state.playing === mode) {
      change({ playing: null })
      return
    }
    if (mode === 'build')
      change({ progress: state.progress >= 6 ? 0 : state.progress, playing: 'build' }, true)
    if (mode === 'spin') {
      spinStart = controls.getAzimuthalAngle()
      angle = 0
      change({ playing: 'spin' })
    }
    if (mode === 'walk') {
      pose = [...stops[0]]
      change({ playing: 'walk', room: 0 }, true)
    }
  }
  function tour(i: number) {
    pose = [...stops[0]]
    change({ chapter: 2, tour: i, room: 0 }, true)
    if (i === 3 && !media.matches) motion('spin')
    if (i === 4 && !media.matches) motion('walk')
  }
  function room(i: number) {
    pose = [...stops[i]]
    change({ room: i }, true)
  }
  function select(n: number, enter = false) {
    const allowed = canEnter(n)
    change({ level: n, view: allowed && enter ? 'flat' : 'inventory' }, allowed && enter)
  }
  function reset() {
    pose = [...stops[0]]
    angle = 0
    change(initial(), true)
    notice('Vista inicial restaurada')
  }
  function zoom(factor: number) {
    const offset = camera.position.clone().sub(controls.target)
    const len = clamp(offset.length() * factor, controls.minDistance, controls.maxDistance)
    camera.position.copy(controls.target).add(offset.setLength(len))
    controls.update()
    flag()
  }
  function step(dt: number) {
    const mode = state.playing
    const oldStage = atStage(state.progress)
    elapsed += dt
    if (mode === 'build') {
      state.progress = Math.min(6, state.progress + dt / 1.75)
      if (state.progress >= 6) state.playing = null
      const next = atStage(state.progress)
      show(next !== oldStage || state.progress === 6)
    }
    if (mode === 'spin') {
      angle = Math.min(TAU, (elapsed * TAU) / 9)
      const off = camera.position.clone().sub(controls.target)
      const r = Math.hypot(off.z, off.x)
      camera.position
        .set(Math.sin(angle + spinStart) * r, off.y, Math.cos(angle + spinStart) * r)
        .add(controls.target)
      controls.update()
      dirty = true
      if (angle >= TAU) {
        state.playing = null
        publish({ ...state })
      }
    }
    if (mode === 'walk') {
      const j = elapsed >= 4 ? 1 : 0,
        p = smooth((elapsed - j * 4) / 4)
      pose = stops[j].map((n, i) => n + (stops[j + 1][i] - n) * p) as Pose
      const room = elapsed < 2 ? 0 : elapsed < 6 ? 1 : 2
      if (room !== state.room || elapsed >= 8) {
        state.room = room
        if (elapsed >= 8) state.playing = null
        publish({ ...state })
      }
      look()
    }
    if (held.size && project(state).walk) {
      const axis = (p: string, n: string) => Number(held.has(p)) - Number(held.has(n))
      const forward = axis('w', 's') + axis('arrowup', 'arrowdown'),
        right = axis('d', 'a')
      pose[2] += axis('arrowleft', 'arrowright') * dt * 1.85
      pose = move(pose, forward * dt * 2.6, right * dt * 2.6, state.options[0])
      look()
    }
  }
  function frame(time: number) {
    raf = 0
    if (state.playing || held.size) step(last ? clamp((time - last) / 1000, 0, 0.25) : 0)
    last = time
    if (dirty) {
      renderer.render(scene, camera)
      label()
      dirty = false
      frameCount++
    }
    if (!raf && (state.playing || held.size)) raf = requestAnimationFrame(frame)
  }
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    aspect = width / height
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt(2300000 / (width * height))))
    renderer.setSize(width, height, false)
    compose()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas)
  function hit(e: PointerEvent) {
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
      camera,
    )
    return Number(ray.intersectObjects(tower.hits, false)[0]?.object.userData.level || 0)
  }
  function hover(level: number) {
    if (state.hover === level) return
    state.hover = level
    tower.update(state)
    canvas.style.cursor = level ? 'pointer' : ''
    flag()
    publish({ ...state })
  }
  function pause() {
    if (state.playing) change({ playing: null })
  }
  controls.addEventListener('change', flag)
  controls.addEventListener('start', pause)
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      pause()
      canvas.focus({ preventScroll: true })
      pointer = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY }
      if (interior()) canvas.setPointerCapture(e.pointerId)
    },
    { signal },
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!pointer) {
        if (state.chapter === 3 && state.view === 'inventory') hover(hit(e))
        return
      }
      if (interior()) {
        const dx = (e.clientX - pointer.x) * 0.005,
          dy = (e.clientY - pointer.y) * 0.005
        if (state.chapter === 3) {
          viewYaw = clamp(viewYaw + dx, -1.52, 1.52)
          viewPitch = clamp(viewPitch + dy, -0.8, 0.72)
        } else {
          pose[2] += dx
          pose[3] = clamp(pose[3] + dy, -1.28, 1.28)
        }
        look()
      }
      pointer.x = e.clientX
      pointer.y = e.clientY
    },
    { signal },
  )
  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (
        pointer &&
        Math.hypot(e.clientX - pointer.startX, e.clientY - pointer.startY) < 6 &&
        state.chapter === 3 &&
        state.view === 'inventory'
      ) {
        const n = hit(e)
        if (n) select(n, true)
      }
      pointer = null
    },
    { signal },
  )
  canvas.addEventListener('pointercancel', () => (pointer = null), { signal })
  canvas.addEventListener('pointerleave', () => hover(0), { signal })
  function outside() {
    if (state.chapter === 3) change({ view: 'inventory' }, true)
    else if (state.chapter === 1) change({ focus: -1 }, true)
    else tour(0)
  }
  function walk(forward: number, right: number) {
    pause()
    pose = move(pose, forward, right, state.options[0])
    look()
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (document.querySelector('dialog[open]')) return
      if (e.key === 'Escape' && interior()) {
        outside()
        return
      }
      if (e.target instanceof HTMLInputElement || e.altKey || e.ctrlKey || e.metaKey) return
      const key = e.key.toLowerCase()
      if (
        project(state).walk &&
        ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowright', 'arrowleft'].includes(key)
      ) {
        e.preventDefault()
        pause()
        held.add(key)
        flag()
      } else if (e.target === canvas && key.startsWith('arrow')) {
        e.preventDefault()
        pause()
        const a = key === 'arrowleft' ? 1 : key === 'arrowright' ? -1 : 0,
          b = key === 'arrowup' ? 1 : key === 'arrowdown' ? -1 : 0
        if (interior()) {
          viewYaw = clamp(viewYaw + a * 0.17, -1.52, 1.52)
          viewPitch = clamp(viewPitch + b * 0.11, -0.8, 0.72)
          look()
        } else {
          const sph = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
          sph.theta += a * 0.16
          sph.phi = clamp(sph.phi - b * 0.12, 0.13, 1.53)
          camera.position.setFromSpherical(sph).add(controls.target)
          controls.update()
          flag()
        }
      }
    },
    { signal },
  )
  window.addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()), { signal })
  window.addEventListener('blur', () => held.clear(), { signal })
  media.addEventListener(
    'change',
    () => {
      if (media.matches) pause()
    },
    { signal },
  )
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault()
      pause()
      notice('Gráficos interrumpidos. Esperando recuperación…')
    },
    { signal },
  )
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      renderer.shadowMap.needsUpdate = true
      flag()
    },
    { signal },
  )
  resize()
  show(true)
  // Read-only inspection for automated tests. The normal URL does not expose it.
  function snapshot() {
    const projectPoint = (p: T.Vector3) => {
      const v = p.clone().project(camera)
      return [((v.x + 1) * width) / 2, ((1 - v.y) * height) / 2]
    }
    return {
      ...state,
      frameCount,
      angle,
      pose,
      position: camera.position.toArray(),
      dir: camera.getWorldDirection(v).toArray(),
      sun: sun.position.toArray(),
      lamps: lamps.map((l) => l.intensity),
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      heights: [home.lower, home.upper, home.roof].map((g) => g.position.toArray()),
      layers: home.features.map((g) => g.visible),
      bed: home.bedrooms.visible,
      foundation: home.base.visible,
      columns: home.columns.map((g) => (g.visible ? g.scale.y : 0)),
      walls: home.walls.map((g) => g.visible),
      blueprint: home.blueprint.parent?.visible,
      pipes: home.runs.slice(0, home.pipeCount).filter((r) => r.m.visible).length,
      wires: home.runs.slice(home.pipeCount).filter((r) => r.m.visible).length,
      section: home.section.visible,
      clip: [...home.clipMats].filter((m) => m.clippingPlanes?.length).length,
      caps: home.section.children.length,
      pick: tower.hits.map((m) => projectPoint(new T.Vector3(1, m.position.y, 7.2))),
      colors: tower.hits.map((m) => m.material.color.getHexString()),
      flat: tower.inside.visible,
    }
  }
  function dispose() {
    controller.abort()
    resizeObserver.disconnect()
    cancelAnimationFrame(raf)
    controls.dispose()
    const geometries = new Set<T.BufferGeometry>(),
      materials = new Set<T.Material>()
    scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Line) {
        geometries.add(o.geometry)
        materials.add(o.material)
        if (o instanceof T.InstancedMesh) o.dispose()
      }
    })
    for (const v of Object.values(k)) if (v instanceof T.Material) materials.add(v)
    for (const g of geometries) g.dispose()
    for (const m of materials) {
      if (m instanceof T.MeshStandardMaterial) m.map?.dispose()
      m.dispose()
    }
    sun.shadow.dispose()
    renderer.dispose()
    labels.replaceChildren()
  }
  const toggle = (index: number) =>
    change({ options: state.options.map((enabled, i) => (i === index ? !enabled : enabled)) })
  return {
    snapshot,
    toggle,
    dispose,
    zoom,
    chapter,
    stage,
    motion,
    reset,
    tour,
    room,
    select,
    change,
    walk,
    outside,
    pause,
    center: () => {
      pause()
      compose()
    },
  }
}
export type Viewer = ReturnType<typeof mount>
