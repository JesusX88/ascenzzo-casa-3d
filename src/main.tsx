import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Button } from '@base-ui/react/button'
import { Toaster, toast } from 'sonner'
import NumberFlow from '@number-flow/react'
import {
  HardHat,
  Armchair,
  Footprints,
  Building2,
  RotateCcw,
  CircleHelp,
  Plus,
  Minus,
  Scan,
  Pause,
  Play,
  Repeat2,
  Sun,
  Sunset,
  Moon,
  Layers,
  Slice,
  Orbit,
  Maximize2,
  Minimize2,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Eye,
  ChevronRight,
  X,
  Check,
  Waves,
  Trees,
  Flame,
  House,
  LandPlot,
  Columns3,
  BrickWall,
  Waypoints,
  Zap,
} from 'lucide-react'
import { mount, type Viewer } from './viewer'
import {
  atStage,
  initial,
  chapters,
  clock,
  extras,
  stages,
  tours,
  rooms,
  floors,
  project,
  type State,
} from './model'
import './ui.css'
const chapterIcons = [HardHat, Armchair, Footprints, Building2]
const phaseIcons = [LandPlot, Columns3, BrickWall, Waypoints, Zap, House]
const optionIcons = [Armchair, Waves, Trees, Flame]
const tourIcons = [Sun, Layers, Slice, Orbit, Footprints]
function Icon({ name, children, run }: { name: string; children: ReactNode; run: () => void }) {
  return (
    <Button className="icon" title={name} aria-label={name} onClick={run}>
      {children}
    </Button>
  )
}
function Controls({ s, api }: { s: State; api: Viewer }) {
  const { chapter, progress, playing, view, level, tour, options, minutes, focus } = s
  const active = floors[(s.hover || level) - 1]
  if (chapter === 0)
    return (
      <>
        <div className="row build">
          <Button className="primary" onClick={() => api.motion('build')}>
            {playing ? <Pause /> : progress === 6 ? <Repeat2 /> : <Play />}
            {playing ? 'Pausar' : progress === 6 ? 'Ver construcción' : 'Reproducir'}
          </Button>
          <div className="phases">
            {stages.map((name, i) => {
              const G = phaseIcons[i]
              return (
                <Button
                  key={name}
                  className="phase"
                  aria-pressed={i === atStage(progress)}
                  onClick={() => api.stage(i)}
                >
                  <G />
                  {name}
                </Button>
              )
            })}
          </div>
        </div>
        <div className="line" aria-hidden="true">
          <div style={{ width: (progress / 6) * 100 + '%' }} />
        </div>
      </>
    )
  if (chapter === 1)
    return (
      <div className="custom">
        <div className="row options">
          {extras.map((name, i) => {
            const G = optionIcons[i]
            return (
              <Button key={name} className="chip" aria-pressed={options[i]} onClick={() => api.toggle(i)}>
                <G />
                {name}
                <span className="tick">{options[i] && <Check />}</span>
              </Button>
            )
          })}
        </div>
        <div className="row detail">
          <span>Ver de cerca</span>
          {['Sala', 'Piscina', 'Jardín', 'Parrilla', 'Conjunto'].map((label, i) => (
            <Button
              key={label}
              aria-pressed={focus === (i === 4 ? -1 : i)}
              onClick={() => api.change({ focus: i === 4 ? -1 : i }, true)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
    )
  if (chapter === 2)
    return (
      <>
        <div className="row modes">
          {tours.map((name, i) => {
            const G = tourIcons[i]
            return (
              <Button key={name} className="chip" aria-pressed={i === tour} onClick={() => api.tour(i)}>
                <G />
                {name}
              </Button>
            )
          })}
        </div>
        {tour === 0 ? (
          <div className="row time">
            <Sun />
            <input
              type="range"
              min={360}
              max={1380}
              step={1}
              aria-label="Hora"
              aria-valuetext={clock(minutes)}
              value={minutes}
              onChange={(e) => api.change({ minutes: +e.target.value })}
            />
            <Moon />
            <output>{clock(minutes)}</output>
          </div>
        ) : tour === 4 ? (
          <div className="row detail">
            <Button onClick={() => api.motion('walk')}>
              {playing ? <Pause /> : <Play />}
              {playing ? 'Pausar' : 'Visita guiada'}
            </Button>
            {rooms.map((n, i) => (
              <Button key={n} aria-pressed={s.room === i} onClick={() => api.room(i)}>
                {n}
              </Button>
            ))}
          </div>
        ) : tour === 3 ? (
          <div className="row detail">
            <Button onClick={() => api.motion('spin')}>
              {playing ? <Pause /> : <Play />}
              {playing ? 'Pausar' : 'Dar una vuelta'}
            </Button>
          </div>
        ) : (
          <div className="row detail">
            <span>{tour === 1 ? 'Niveles separados' : 'Sección central'}</span>
            <Button onClick={api.outside}>
              <RotateCcw />
              Reensamblar
            </Button>
          </div>
        )}
      </>
    )
  if (view === 'site')
    return (
      <div className="row tower">
        <div>
          <strong>12 plantas residenciales</strong>
          <small>Disponibilidad simulada</small>
        </div>
        <Button className="primary" onClick={() => api.change({ view: 'inventory' }, true)}>
          <Layers />
          Elegir piso
          <ChevronRight />
        </Button>
      </div>
    )
  if (view === 'flat')
    return (
      <div className="row tower">
        <Button onClick={api.outside}>
          <ArrowLeft />
          Volver a pisos
        </Button>
        <span>
          Vista desde el piso <b>{level}</b>
        </span>
        <Eye />
      </div>
    )
  return (
    <>
      <div className="row tower status">
        <span className="floor">
          Piso <NumberFlow value={active.level} />
        </span>
        <strong className={active.available ? 'green' : 'red'}>
          {active.available ? 'Disponible' : 'Vendido'}
        </strong>
        <span className="legend">
          <i />
          Disponible
          <i />
          Vendido
        </span>
        <Button
          className="primary"
          disabled={!floors[level - 1].available}
          onClick={() => api.select(level, true)}
        >
          Entrar al {level}°<ArrowRight />
        </Button>
      </div>
      <div className="row floors">
        {floors.map((f) => (
          <Button
            className={f.available ? 'free' : 'sold'}
            aria-label={'Piso ' + f.level + (f.available ? ' disponible' : ' vendido')}
            aria-pressed={f.level === level}
            key={f.level}
            onClick={() => api.select(f.level)}
          >
            {f.level}
          </Button>
        ))}
      </div>
    </>
  )
}
function App() {
  const ref = useRef<HTMLCanvasElement>(null),
    markers = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null)
  const [api, ready] = useState<Viewer>(),
    [s, sync] = useState(initial),
    [failed, fail] = useState(false),
    [full, setFull] = useState(false)
  useEffect(() => {
    let instance: Viewer
    try {
      instance = mount(ref.current!, markers.current!, sync, (t) => toast(t))
      ready(instance)
    } catch (e) {
      console.error(e)
      fail(true)
      return
    }
    const inspect = location.hash === '#qa'
    if (inspect)
      Object.defineProperty(window, 'readModel', { value: instance.snapshot, configurable: true })
    const onFull = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFull)
    return () => {
      if (inspect) Reflect.deleteProperty(window, 'readModel')
      instance.dispose()
      document.removeEventListener('fullscreenchange', onFull)
    }
  }, [])
  const { tower, xray, walk } = project(s)
  const flat = tower && s.view === 'flat'
  const Light = s.minutes > 1200 ? Moon : s.minutes > 1030 ? Sunset : Sun
  const name = tower ? 'Torre Bahía' : 'Casa del Sol'
  const sub = tower
    ? flat
      ? 'Vista interior · Piso ' + s.level
      : s.view === 'site'
        ? '12 plantas · Modelo 3D'
        : 'Inventario simulado'
    : s.chapter === 0
      ? stages[atStage(s.progress)]
      : s.chapter === 1
        ? 'Acabados'
        : tours[s.tour]
  const toggleFull = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      toast('El navegador no admite pantalla completa.')
    }
  }
  return (
    <main className={xray ? 'blue' : !tower && (s.minutes > 1170 || s.minutes < 400) ? 'evening' : ''}>
      <header>
        <div className="logo">
          <svg width="37" height="33" viewBox="0 0 40 34" aria-hidden="true">
            <path
              d="M2 30 18 3l16 27M11 30l11-19M20 30l7-11M29 30h9"
              stroke="#ad8247"
              strokeWidth="2.9"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
          ASCENZZO
        </div>
        <nav aria-label="Capítulos">
          {chapters.map((name, i) => {
            const G = chapterIcons[i]
            return (
              <Button key={name} aria-pressed={i === s.chapter} onClick={() => api?.chapter(i)}>
                <G />
                {name}
              </Button>
            )
          })}
        </nav>
        <div className="actions">
          <Icon name="Restablecer" run={() => api?.reset()}>
            <RotateCcw />
          </Icon>
          <Icon
            name="Cómo usar"
            run={() => {
              api?.pause()
              dialog.current?.showModal()
            }}
          >
            <CircleHelp />
          </Icon>
          {document.fullscreenEnabled && (
            <Icon name={full ? 'Salir de pantalla completa' : 'Pantalla completa'} run={toggleFull}>
              {full ? <Minimize2 /> : <Maximize2 />}
            </Icon>
          )}
        </div>
      </header>
      <section className="stage" aria-label="Modelo interactivo">
        <canvas
          ref={ref}
          tabIndex={0}
          aria-label={name + '. Arrastra para mirar. Usa las flechas con el visor enfocado.'}
        />
        <div className="labels" ref={markers} />
        {failed ? (
          <div role="alert" className="error">
            No se pudo iniciar el visor. Usa un navegador con WebGL 2 y aceleración gráfica.
          </div>
        ) : (
          api && (
            <>
              <div className="caption">
                <small>
                  <span /> {tower ? 'EDIFICIO' : 'RESIDENCIA'} / {tower ? '02' : '01'}
                </small>
                <h1>{name}</h1>
                <p aria-live="polite">
                  {sub}
                  {xray ? ' · Esquema ilustrativo' : ''}
                </p>
              </div>
              {!xray && !tower && !walk && (
                <Button className="clock" aria-label="Cambiar hora" onClick={() => api.tour(0)}>
                  <Light />
                  {clock(s.minutes)}
                </Button>
              )}
              {tower && s.view === 'inventory' && (
                <Button className="clock" onClick={() => api.chapter(3)}>
                  <Building2 />
                  Fachada
                </Button>
              )}
              {walk || flat ? (
                <Button className="clock back" onClick={api.outside}>
                  <ArrowLeft />
                  Salir
                </Button>
              ) : (
                <aside>
                  <Icon name="Acercar" run={() => api.zoom(0.8)}>
                    <Plus />
                  </Icon>
                  <Icon name="Alejar" run={() => api.zoom(1.25)}>
                    <Minus />
                  </Icon>
                  <Icon name="Centrar" run={api.center}>
                    <Scan />
                  </Icon>
                </aside>
              )}
              {walk && (
                <div className="pad">
                  {[ArrowUp, ArrowLeft, ArrowDown, ArrowRight].map((G, i) => (
                    <Icon
                      key={i}
                      name={['Avanzar', 'Izquierda', 'Retroceder', 'Derecha'][i]}
                      run={() => api.walk([0.56, 0, -0.56, 0][i], [0, -0.56, 0, 0.56][i])}
                    >
                      <G />
                    </Icon>
                  ))}
                </div>
              )}
              <div className="dock">
                <Controls s={s} api={api} />
              </div>
            </>
          )
        )}
      </section>
      <dialog ref={dialog}>
        <div className="row">
          <strong>Cómo explorar</strong>
          <Icon name="Cerrar" run={() => dialog.current?.close()}>
            <X />
          </Icon>
        </div>
        <p>
          Arrastra para girar. Acerca con dos dedos o con la rueda. Enfoca el modelo y usa las flechas para
          cambiar el ángulo.
        </p>
        <p>
          <b>Obra.</b> Reproduce la construcción o elige una etapa. En la vista técnica, azul y rojo indican
          agua, violeta indica drenaje y amarillo indica electricidad.
        </p>
        <p>
          <b>Acabados.</b> Activa los cuatro elementos por separado. Elige un detalle para verlo de cerca.
        </p>
        <p>
          <b>Recorrido.</b> Prueba la hora, los niveles y el corte. En el interior, mueve la cámara con el
          dedo y avanza con los botones o W A S D. Pulsa Esc para salir.
        </p>
        <p>
          <b>Edificio.</b> Selecciona un piso por número o toca directamente la torre. El azul señala tu
          selección.
        </p>
        <small>
          Geometría, instalaciones, luz solar, paisaje e inventario ilustrativos. Prototipo de visualización
          de ASCENZZO.
        </small>
      </dialog>
      <Toaster position="top-center" offset={96} mobileOffset={110} duration={1800} />
    </main>
  )
}
const root = createRoot(document.getElementById('app')!)
root.render(<App />)
window.addEventListener('pagehide', (e) => {
  if (!e.persisted) root.unmount()
})
