import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import './modelo3d.css'
import { groundY, LOTE } from './terrain'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { SHOTS, AIR } from './shots'
import { buildHouse, ROOMS, FLOOR_H, LIFT } from './houseModel'
import fotoEntrada from '../../images/Entrada via principal.webp'
import fotoParqueadero from '../../images/medium/garaje.webp'
import fotoSendero from '../../images/medium/Sendero 2.webp'
import fotoPlaca from '../../images/medium/PlacaH.webp'


export function setupLights(scene, renderer) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.shadowMap.autoUpdate = false
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    scene.background = new THREE.Color('#d3e6ee')
    scene.fog = new THREE.Fog('#d3e6ee', 48, 95)
    const sky = new THREE.HemisphereLight('#f3f8ff', '#8a8f62', 1.75), fill = new THREE.DirectionalLight('#fff6e6', 0)
    fill.position.set(-9, 5, 6); scene.add(sky, fill)
    // adentro la luz rebota en pisos y paredes: cielos rasos claros y sombras suaves
    scene.userData.indoor = (on) => { sky.groundColor.set(on ? '#cfc6b8' : '#8a8f62'); sky.intensity = on ? 2.3 : 1.75; fill.intensity = on ? 0.9 : 0 }
    const sun = new THREE.DirectionalLight('#fff0d6', 2.9)
    sun.position.set(-20, 26, 17)
    sun.target.position.set(-1, 0, 2)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.04
    Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 5, far: 75 })
    scene.add(sun, sun.target)
    scene.userData.sun = sun
}

// El lote completo necesita una sombra más amplia y sin neblina
export function setRange(scene, lot, far = false) {
    const { sun } = scene.userData, c = sun.shadow.camera, k = lot ? 66 : 20
    Object.assign(c, { left: -k, right: k, top: k, bottom: -k, near: 5, far: lot ? 230 : 75 })
    c.updateProjectionMatrix()
    if (lot) { sun.position.set(-62, 96, 44); sun.target.position.set(3, -2, 18) } else { sun.position.set(-20, 26, 17); sun.target.position.set(-1, 0, 2) }
    if (far) { sun.position.x -= 66; sun.target.position.x -= 66; sun.position.z += 82; sun.target.position.z += 82; sun.position.y -= 8; sun.target.position.y -= 8 }
    sun.target.updateMatrixWorld()
    sun.shadow.normalBias = lot ? 0.14 : 0.04
    scene.fog.near = lot ? 400 : 48
    scene.fog.far = lot ? 900 : 95
}

// Qué partes se muestran en cada vista
export function applyView(G, v) {
    const out = v === 'fachadas' || isLot(v)
    G.around.visible = !isLot(v)
    G.lote.visible = isLot(v)
    G.acceso.visible = v === 'llegar'
    G.p1Full.visible = out || v === 'p2'
    G.p1Cut.visible = v === 'p1' || v === 'todo'
    G.p2.visible = v !== 'p1'
    G.p2Full.visible = out
    G.p2Cut.visible = !out
    G.roof.visible = out
    G.jacRoof.visible = out || v === 'p2'
    G.inside.visible = false
}

const isLot = (v) => v === 'lote' || v === 'llegar'
const UP = 'M12 3l9 4.5-9 4.5-9-4.5z', DOWN = 'M12 12l9 4.5-9 4.5-9-4.5z'
// Cada vista con su dibujo: [id, nombre, trazo, parte rellena]
const VIEWS = [
    ['fachadas', 'Casa', 'M4 20V5h11v15M15 11h5v9M2 20h20M7.5 9h4M7.5 14h4', ''],
    ['lote', 'El lote', 'M12 9l10 5.5L12 20 2 14.5z', 'M8.5 13V6.5L12 4l3.5 2.5V13L12 15z'],
    ['todo', 'Dos pisos', '', UP + DOWN],
    ['p1', 'Piso 1', UP, DOWN],
    ['p2', 'Piso 2', DOWN, UP],
]
// Cámara de cada vista: hacia dónde mira, desde qué dirección y cuántos metros deben caber a lo ancho y a lo alto
// Paso a paso para llegar: a qué punto mira la cámara, desde dónde, a qué distancia y qué ruta se dibuja
const STEPS = [
    { title: 'Entra desde la vía Bogotá – Anapoima', text: 'Viniendo de Bogotá, la entrada queda a la derecha, unos 5 km antes de Anapoima. Abre Waze y te lleva hasta aquí.', link: { href: 'https://waze.com/ul/hd2g40b20f', label: 'Abrir en Waze' }, photo: fotoEntrada, alt: 'Entrada a la vía de acceso, vista desde la vía pavimentada', at: [-67, -11.5, 136], dir: [4, 7, 13], d: 36, on: ['via'], far: true },
    { title: 'Sigue la vía de acceso', text: 'Es una vía destapada, apta para cualquier carro. Sigue derecho hasta ver el portón blanco de malla.', facts: ['Unos 100 m hasta el parqueadero'], at: [-57, -12, 90], dir: [-13, 11, 7], d: 92, on: ['via'], far: true },
    { title: 'Deja el carro en el parqueadero', text: 'Queda sobre la vía, antes de la bajada, y tiene sombra. Es la opción que recomendamos.', photo: fotoParqueadero, alt: 'Parqueadero con cubierta de polisombra', at: [-38, -14.4, 38.5], dir: [-13, 9, 3], d: 27, on: ['via'] },
    { title: 'Sube a pie por el sendero', text: 'Desde el parqueadero, baja hasta el puente del antiguo paso de agua, sube por las losas y termina por la placa huella.', facts: ['15 m al puente', '50 m a la placa huella', '25 m a la casa'], photo: fotoSendero, alt: 'Escaleras y puente del sendero', at: [-28, -11, 14], dir: [-13, 13, 3], d: 50, on: ['pie'] },
    { title: 'En carro hasta la casa: no lo recomendamos', text: 'La subida hasta el portón es muy pendiente y la curva para tomar la placa huella es muy cerrada. Solo para conductores con mucha experiencia.', facts: ['60 m al portón', '35 m de placa huella'], warn: true, photo: fotoPlaca, alt: 'Portón y subida por la placa huella', at: [-28, -9, 1], dir: [-13, 7, 2], d: 50, on: ['carro'] },
    { title: 'Llegaste a la casa', text: 'El camino termina en el patio, entre la casa y la piscina.', facts: ['A pie: unos 90 m en total', 'Subida: unos 15 m'], at: [-2.5, 0.6, 1], dir: [-13, 7.5, 5], d: 30, on: ['pie'] },
]
const CAMS = {
    llegar: { at: [-10, -6, 18], dir: [-13, 9.6, 4.2], w: 104, h: 80, max: 230 },
    lote: { at: [-10, -6, 18], dir: [-13, 9.6, 4.2], w: 104, h: 80, max: 230 },
    fachadas: { at: [-1.8, 0.8, 1.2], dir: [-13, 7.6, 5], w: 21, h: 14.5 },
    p1: { at: [2.6, 0, 3.6], dir: [-5.5, 13, 6], w: 14, h: 12.5 },
    p2: { at: [3.8, 3, 3.9], dir: [-5.5, 13, 6], w: 12, h: 10.5 },
    todo: { at: [3.4, 3.6, 3.8], dir: [-9, 8.5, 7.5], w: 14.5, h: 15.5 },
}

const Icon = ({ d }) => <svg className="dn3d__icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>

export default function Modelo3D({ onOpenSpace, onClose, start = 'fachadas', embedded = false, home = false, onScene, onTap, onFrame, onView, shot = '', name = '', veil = '', onReady, views = ['lote', 'fachadas', 'p1', 'p2', 'todo'] }) {
    const mountRef = useRef(null)
    const labelsRef = useRef(null)
    const api = useRef({})
    const [view, setView] = useState(shot && !home ? 'foto' : start)
    const [clear, setClear] = useState(false)
    const [step, setStep] = useState(0)
    const [zoom, setZoom] = useState(false)
    const zoomRef = useRef(false)
    const clearRef = useRef(false)
    zoomRef.current = zoom
    const [picked, setPicked] = useState(null)
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        const mount = mountRef.current
        let renderer
        try { renderer = new THREE.WebGLRenderer({ antialias: true }) } catch (e) { setFailed(true); return }
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        mount.prepend(renderer.domElement)

        const scene = new THREE.Scene()
        setupLights(scene, renderer)
        const { G, pick, clearView, routes, mats, quitar } = buildHouse(scene)
        const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 420), normal = () => (camera.aspect < 0.8 ? 50 : 38)
        const controls = new OrbitControls(camera, renderer.domElement)
        // dentro de una página, la rueda del mouse sigue bajando la página (con Ctrl acerca)
        const onWheel = (e) => { if (embedded && !onScene && !e.ctrlKey && !e.metaKey) e.stopPropagation() }
        mount.addEventListener('wheel', onWheel, { capture: true, passive: true })
        if (embedded && !onScene) renderer.domElement.style.touchAction = 'pan-y'
        Object.assign(controls, { enableDamping: true, minDistance: 5, maxDistance: 46, maxPolarAngle: Math.PI * 0.485, enablePan: false })
        // En Diseño Nuevo la cámara se desplaza por todo el lote: el punto que se mira va pegado al terreno y no se sale de la finca
        const libre = !!onScene, xs = LOTE.map(p => p[0]), zs = LOTE.map(p => p[1]), LIM = [Math.min(...xs) - 18, Math.max(...xs) + 18, Math.min(...zs) - 18, Math.max(...zs) + 18]
        let antes = null
        if (libre) { Object.assign(controls, { enablePan: true, screenSpacePanning: false, minDistance: 2, maxDistance: 230, keyPanSpeed: 45 }); renderer.domElement.tabIndex = 0; renderer.domElement.setAttribute('aria-label', 'Modelo 3D. Con las flechas del teclado se desplaza'); controls.listenToKeyEvents(renderer.domElement); renderer.domElement.addEventListener('pointerdown', () => renderer.domElement.focus({ preventScroll: true })) }
        const pegar = () => {
            const t = controls.target, c = camera.position, d = antes ? Math.hypot(t.x - antes.x, t.z - antes.z) : 0
            if (antes && !tween && d > 1e-5 && d < 30) {
                const x = Math.min(LIM[1], Math.max(G.acceso.visible ? -88 : LIM[0], t.x)), z = Math.min(G.acceso.visible ? 150 : LIM[3], Math.max(LIM[2], t.z)), y = groundY(x, z) - antes.g
                c.x += x - t.x; c.z += z - t.z; c.y += y; t.set(x, t.y + y, z)
            }
            const piso = groundY(c.x, c.z) + 0.6; if (!tween && c.y < piso) c.y = piso
            antes = { x: t.x, z: t.z, g: groundY(t.x, t.z) }
        }

        let photo = null, current = start, focused = false, selected = null, raf = 0, dirty = true, tween = null
        const wake = () => { dirty = true; if (!raf) raf = requestAnimationFrame(loop) }

        const frame = (v) => {
            const c = CAMS[v], th = Math.tan((camera.fov * Math.PI) / 360), aspect = camera.aspect
            const d = Math.max(c.h / 2 / th, c.w / 2 / (th * aspect))
            const at = new THREE.Vector3(...c.at)
            return { at, pos: at.clone().addScaledVector(new THREE.Vector3(...c.dir).normalize(), Math.min(d * (shot && !home ? 1.25 : 1), c.max ?? 45)), y: FLOOR_H + (v === 'todo' ? LIFT : 0) }
        }
        // Cámara de una foto: el modelo se ve exactamente desde donde se tomó
        const fovOf = (q) => 2 * Math.atan(Math.tan((q[7] * Math.PI) / 360) * Math.min(1, q[9] / camera.aspect)) * 180 / Math.PI
        const setLens = (near, fov) => { camera.near = near; camera.fov = fov; camera.updateProjectionMatrix() }
        const goShot = (id) => {
            const q = SHOTS[id] || SHOTS.portada2, r = ROOMS.find(k => k.id === q[0]), lot = !!r?.lot, inside = !!r && !r.site
            const eye = new THREE.Vector3(...q.slice(1, 4)), dir = new THREE.Vector3(...q.slice(4, 7)).sub(eye).normalize(), far = AIR.test(id)
            photo = { q, inside, far }; current = 'foto'
            applyView(G, lot ? 'lote' : 'fachadas'); setRange(scene, lot)
            G.inside.visible = inside; scene.userData.indoor(inside); G.p2.position.y = FLOOR_H
            Object.values(routes).forEach(k => { k.visible = false })
            // de cerca se mira alrededor, parado en el mismo punto; las aéreas giran sobre la casa
            Object.assign(controls, { minDistance: 0.001, maxDistance: 230, enableZoom: far, rotateSpeed: far ? 1 : -0.42, minPolarAngle: far ? 0 : 0.35, maxPolarAngle: far ? Math.PI * 0.485 : 2.5 })
            camera.position.copy(eye); controls.target.copy(eye).addScaledVector(dir, far ? 40 : 0.02)
            camera.up.set(0, 1, 0).applyAxisAngle(dir, (q[8] * Math.PI) / 180)
            setLens(far ? 0.5 : 0.05, fovOf(q))
            renderer.shadowMap.needsUpdate = true
            wake()
        }
        const settle = () => { // después de fundirse: endereza la cámara y abre un poco el ángulo si la foto quedó muy recortada
            if (!photo) return
            tween = { t0: performance.now(), ms: reduce ? 1 : 1300, lens: [camera.fov, photo.inside ? Math.max(camera.fov, 50) : camera.fov], up: camera.up.clone() }
            wake()
        }
        const go = (v, instant, ms) => {
            const was = photo
            photo = null
            if (was) {
                G.inside.visible = false; scene.userData.indoor(false)
                Object.assign(controls, { minDistance: 5, enableZoom: true, rotateSpeed: 1, minPolarAngle: 0, maxPolarAngle: Math.PI * 0.485 })
                camera.near = 0.5
            }
            current = v
            applyView(G, v)
            setRange(scene, isLot(v))
            controls.maxDistance = libre || isLot(v) ? 230 : 46
            focused = false
            Object.values(routes).forEach(q => { q.visible = false })
            const to = frame(v)
            if (instant || reduce) {
                camera.position.copy(to.pos); controls.target.copy(to.at); G.p2.position.y = to.y; tween = null; camera.up.set(0, 1, 0); setLens(0.5, normal())
            } else tween = { t0: performance.now(), p0: camera.position.clone(), a0: controls.target.clone(), y0: G.p2.position.y, to, ms: ms || (was ? 1500 : 850), ...(was && { lens: [camera.fov, normal()], up: camera.up.clone() }) }
            renderer.shadowMap.needsUpdate = true
            wake()
        }

        const select = (r) => {
            selected = r || null
            // en la vista del lote, tocar un sitio acerca la cámara hasta allá
            if (r && isLot(current)) {
                focused = true
                const at = new THREE.Vector3(r.at[0], (r.y ?? 0) + 1, r.at[1]), near = r.id === 'casa' ? 34 : 25
                tween = { t0: performance.now() - (reduce ? 1000 : 0), p0: camera.position.clone(), a0: controls.target.clone(), y0: FLOOR_H, to: { at, pos: at.clone().addScaledVector(new THREE.Vector3(-13, 9, 5.5).normalize(), near * (camera.aspect < 0.8 ? 1.15 : 1)), y: FLOOR_H } }
            }
            pick.forEach(m => { if (m.material.emissive) { m.material.emissive.set(m.userData.room === selected ? '#f0913a' : '#000000'); m.material.emissiveIntensity = 0.55 } })
            setPicked(selected)
            wake()
        }

        const goStep = (i, instant) => {
            const s = STEPS[i], at = new THREE.Vector3(...s.at), k = camera.aspect < 0.8 ? 1.12 : 1
            if (instant && !reduce) { camera.position.copy(frame('llegar').pos); controls.target.copy(frame('llegar').at) }
            focused = true
            setRange(scene, true, s.far)
            for (const [k2, q] of Object.entries(routes)) q.visible = s.on.includes(k2)
            tween = { t0: performance.now() - (reduce ? 2000 : 0), ms: 1400, p0: camera.position.clone(), a0: controls.target.clone(), y0: FLOOR_H, to: { at, pos: at.clone().addScaledVector(new THREE.Vector3(...s.dir).normalize(), s.d * k), y: FLOOR_H } }
            renderer.shadowMap.needsUpdate = true
            wake()
        }

        const labels = ROOMS.filter(r => r.name).map(r => {
            const el = document.createElement('button')
            el.type = 'button'
            el.className = `dn3d__label${r.space ? ' has-photos' : ''}`
            el.textContent = r.name
            el.addEventListener('click', () => select(r))
            labelsRef.current.appendChild(el)
            return { r, el, w: el.offsetWidth, h: el.offsetHeight }
        })
        // Los espacios con fotos se rotulan primero; si dos nombres chocan, se esconde el menos importante
        labels.sort((a, b) => (b.r.space ? 1 : 0) - (a.r.space ? 1 : 0))
        const shown = (r) => {
            if (current === 'foto') return false
            if (current === 'llegar') return ['casa', 'porton', 'sendero', 'puente', 'parqueadero', 'piscina', 'pavimento', 'acceso'].includes(r.id)
            if (current === 'lote') return (r.lot && r.id !== 'pavimento' && r.id !== 'acceso') || r.id === 'piscina'
            if (r.lot) return false
            if (current === 'fachadas') return ['piscina', 'jacuzzi', 'bbq', 'carpa'].includes(r.id)
            if (current === 'p1') return r.floor === 0 && !r.site
            if (current === 'p2') return r.floor === 1
            return !r.site
        }
        const p3 = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0)
        const placeLabels = () => {
            const W = mount.clientWidth, H = mount.clientHeight, used = []
            const order = selected ? [...labels].sort((a, b) => (b.r === selected) - (a.r === selected)) : labels
            order.forEach(({ r, el, w, h }) => {
                const base = r.floor ? G.p2.position.y : (r.y ?? 0)
                const lift = current === 'fachadas' || isLot(current) ? (r.labelY ?? 0.4) : 0.4
                p3.set(r.at[0], base + lift, r.at[1]).project(camera)
                let x = (p3.x * 0.5 + 0.5) * W, y = (-p3.y * 0.5 + 0.5) * H
                // en el lote los nombres van un poco arriba del sitio, para no taparlo, y no se salen por los lados
                if (isLot(current)) { y -= selected ? 6 : 14; if (x > 0 && x < W) x = Math.min(W - w / 2 - 6, Math.max(w / 2 + 6, x)) }
                const box = [x - w / 2 - 2, y - h / 2 - 1, x + w / 2 + 2, y + h / 2 + 1]
                const ok = shown(r) && p3.z < 1 && x > 0 && x < W && y > 0 && y < H &&
                    !used.some(u => box[0] < u[2] && box[2] > u[0] && box[1] < u[3] && box[3] > u[1])
                el.style.visibility = ok ? 'visible' : 'hidden'
                if (!ok) return
                used.push(box)
                el.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px)`
                el.classList.toggle('is-selected', r === selected)
            })
        }

        // Solo dibuja cuando algo cambia: así no gasta batería
        function loop(now) {
            raf = 0
            if (tween) {
                const t = Math.min(1, (now - tween.t0) / (tween.ms || 850)), k = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
                if (tween.to) {
                    camera.position.lerpVectors(tween.p0, tween.to.pos, k)
                    controls.target.lerpVectors(tween.a0, tween.to.at, k)
                    G.p2.position.y = tween.y0 + (tween.to.y - tween.y0) * k
                }
                if (tween.lens) setLens(camera.near, tween.lens[0] + (tween.lens[1] - tween.lens[0]) * k)
                if (tween.up) camera.up.copy(tween.up).lerp(Y, k).normalize()
                renderer.shadowMap.needsUpdate = true
                dirty = true
                if (t >= 1) tween = null
            }
            if (controls.update()) dirty = true
            if (libre) pegar()
            if (dirty) { clearView(camera.position, controls.target, !photo && (!isLot(current) || focused)); renderer.render(scene, camera); placeLabels(); onFrame?.current?.() }
            const again = dirty || tween
            dirty = false
            if (again && !raf) raf = requestAnimationFrame(loop)
        }
        controls.addEventListener('change', wake)
        controls.addEventListener('start', () => { if (tween?.lens && tween.to) { setLens(0.5, normal()); camera.up.copy(Y) } if (tween?.up && !tween.to) camera.up.copy(Y); tween = null; wake() })

        const resize = () => {
            const w = mount.clientWidth, h = mount.clientHeight
            if (!w || !h) return
            renderer.setSize(w, h)
            camera.aspect = w / h
            camera.fov = photo ? (clearRef.current && photo.inside ? Math.max(fovOf(photo.q), 50) : fovOf(photo.q)) : normal()
            camera.updateProjectionMatrix()
            wake()
        }
        resize()
        if (shot) goShot(shot); else go(start, true)
        // la foto se quita cuando el modelo ya está dibujado debajo
        let t1 = 0
        const reveal = () => { clearRef.current = true; setClear(true); onReady?.(); t1 = setTimeout(() => { if (!photo) return; if (home) go(start, false, 2400); else settle() }, home ? 700 : 1100) }
        if (shot) document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(reveal)))
        if (start === 'llegar') goStep(0, true)
        const ro = new ResizeObserver(resize)
        ro.observe(mount)
        document.fonts?.ready.then(() => { labels.forEach(l => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight }); wake() })

        // Tocar un espacio
        const ray = new THREE.Raycaster(), ptr = new THREE.Vector2()
        let down = null
        const seen = (m) => { for (let o = m; o; o = o.parent) if (!o.visible) return false; return true }
        const onDown = (e) => { down = [e.clientX, e.clientY] }
        const onUp = (e) => {
            if (photo) return
            if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return
            if (onTap?.current?.(e)) return
            const b = renderer.domElement.getBoundingClientRect()
            ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1)
            ray.setFromCamera(ptr, camera)
            const list = pick.filter(m => seen(m) && (isLot(current) ? m.userData.room.lot || m.userData.room.id === 'piscina' : !m.userData.room.lot) && (current !== 'fachadas' || m.userData.room.out) && (current !== 'p2' || m.userData.room.floor === 1))
            const hit = ray.intersectObjects(list, false)[0]?.object.userData.room
            select(hit?.name ? hit : null)
        }
        renderer.domElement.addEventListener('pointerdown', onDown)
        renderer.domElement.addEventListener('pointerup', onUp)
        const zoomBy = (f) => {
            if (photo && !photo.far) { tween = { t0: performance.now(), ms: reduce ? 1 : 260, lens: [camera.fov, THREE.MathUtils.clamp(camera.fov * f, 18, 85)] }; wake(); return }
            const at = controls.target.clone(), d = THREE.MathUtils.clamp(camera.position.distanceTo(at) * f, controls.minDistance, controls.maxDistance)
            tween = { t0: performance.now(), ms: reduce ? 1 : 260, p0: camera.position.clone(), a0: at.clone(), y0: G.p2.position.y, to: { at, pos: at.clone().addScaledVector(camera.position.clone().sub(at).normalize(), d), y: G.p2.position.y } }
            wake()
        }
        api.current = { go, select, goStep, zoomBy }
        const look = (at, d = 12) => { tween = { t0: performance.now(), p0: camera.position.clone(), a0: controls.target.clone(), y0: G.p2.position.y, to: { at, pos: at.clone().addScaledVector(camera.position.clone().sub(controls.target).normalize(), d), y: G.p2.position.y } }; wake() }
        // la vía completa se sale del lote: se ve con el terreno grande, hasta la pavimentada, y sin neblina
        const lejos = (on) => { if (current !== 'fachadas' && current !== 'lote') return; if (G.acceso.visible === on) return; applyView(G, on ? 'llegar' : current); setRange(scene, on || isLot(current)); renderer.shadowMap.needsUpdate = true; wake() }
        onScene?.({ lejos, scene, G, mats, quitar, camera, controls, look, dom: renderer.domElement, redraw: () => { antes = null; renderer.shadowMap.needsUpdate = true; wake() } })
        // rueda del mouse: parado en un punto, acerca con el lente
        const onZoom = (e) => { if (photo && !photo.far && !embedded) { e.preventDefault(); tween = null; setLens(camera.near, THREE.MathUtils.clamp(camera.fov * (1 + e.deltaY * 0.001), 18, 85)); wake() } }
        renderer.domElement.addEventListener('wheel', onZoom, { passive: false })

        return () => {
            clearTimeout(t1)
            cancelAnimationFrame(raf)
            raf = -1
            ro.disconnect()
            mount.removeEventListener('wheel', onWheel, { capture: true })
            controls.dispose()
            scene.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => { m.map?.dispose(); m.dispose() }) })
            renderer.dispose(); renderer.forceContextLoss()
            labels.forEach(l => l.el.remove())
            renderer.domElement.remove()
        }
    }, [])

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') { if (zoomRef.current) setZoom(false); else onClose?.() } }
        window.addEventListener('keydown', onKey)
        if (!embedded) document.body.style.overflow = 'hidden'
        return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
    }, [onClose])

    const change = (v) => { setView(v); onView?.(v); api.current.select?.(null); api.current.go?.(v); if (v === 'llegar') { setStep(0); api.current.goStep?.(0) } }
    const place = shot && ROOMS.find(r => r.id === (SHOTS[shot] || [])[0])
    const fromAbove = () => { change(!place ? 'fachadas' : place.lot ? 'lote' : place.site ? 'fachadas' : place.floor ? 'p2' : 'p1'); if (place && !place.lot) api.current.select?.(place) }
    const Title = embedded ? 'h2' : 'p'
    const toStep = (i) => { setStep(i); api.current.select?.(null); api.current.goStep?.(i) }

    return (
        <div className={`dn3d${embedded ? ' dn3d--embedded' : ''}${home ? ' dn3d--home' : ''}${shot && !home ? ' dn3d--full' : ''}`} {...(embedded ? { role: 'region', 'aria-label': home ? 'La Reserva en 3D' : 'Recorrido 3D para llegar' } : { role: 'dialog', 'aria-modal': true, 'aria-label': 'Plano 3D de la casa' })}>
            {!home && <div className="dn3d__top">
                <div>
                    <p className="dn3d__eyebrow">{embedded ? 'Recorrido en 3D' : 'Plano 3D'}</p>
                    <Title className="dn3d__title">{view === 'foto' ? name : view === 'llegar' ? 'Cómo llegar a la casa' : view === 'lote' ? 'Así es la reserva' : view === 'fachadas' ? 'Así es la casa' : 'La casa por dentro'}</Title>
                </div>
                {!embedded && <button type="button" className="galeria-viewer__btn" onClick={onClose} aria-label="Cerrar el plano 3D">
                    <span className="material-symbols-outlined">close</span>
                </button>}
            </div>}
            {views.length > 1 && <div className="dn3d__floors" role="group" aria-label="Vista">
                {VIEWS.filter(q => views.includes(q[0])).map(([id, label, line, fill]) => (
                    <button key={id} type="button" aria-pressed={view === id} onClick={() => change(id)}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={line} /><path d={fill} className="is-fill" /></svg>
                        {label}
                    </button>
                ))}
            </div>}
            <div className="dn3d__canvas" ref={mountRef}>
                {veil && <img src={veil} alt="" className={`dn3d__veil${clear ? ' is-gone' : ''}`} />}
                {failed && <p className="dn3d__failed">Este dispositivo no puede mostrar el plano 3D. Las fotos de cada espacio están en la galería.</p>}
                <div className="dn3d__labels" ref={labelsRef}></div>
                <div className="dn3d__zoombtns">
                    <button type="button" aria-label="Acercar" onClick={() => api.current.zoomBy?.(0.72)}><Icon d="M12 5v14M5 12h14" /></button>
                    <button type="button" aria-label="Alejar" onClick={() => api.current.zoomBy?.(1.38)}><Icon d="M5 12h14" /></button>
                </div>
            </div>
            {zoom && STEPS[step].photo && (
                <div className="dn3d__zoom" onClick={() => setZoom(false)}>
                    <img src={STEPS[step].photo} alt={STEPS[step].alt} />
                    <button type="button" className="galeria-viewer__btn" aria-label="Cerrar foto"><span className="material-symbols-outlined">close</span></button>
                </div>
            )}
            <div className="dn3d__bottom">
                {view === 'llegar' ? (
                    <div className="dn3d__step">
                        <div className="dn3d__step-main">
                            <div className="dn3d__step-text" aria-live="polite">
                                <p className="dn3d__step-count">Paso {step + 1} de {STEPS.length}</p>
                                <p className={`dn3d__picked-name${STEPS[step].warn ? ' is-warn' : ''}`}>{STEPS[step].warn && <span className="material-symbols-outlined" aria-hidden="true">warning</span>}{STEPS[step].title}</p>
                                <p className="dn3d__step-body">{STEPS[step].text}</p>
                            </div>
                            {STEPS[step].photo && (
                                <button type="button" className="dn3d__step-photo" onClick={() => setZoom(true)} aria-label={`Ampliar foto: ${STEPS[step].alt}`}>
                                    <img src={STEPS[step].photo} alt="" />
                                    <span>Ver foto</span>
                                </button>
                            )}
                        </div>
                        {STEPS[step].facts && <ul className="dn3d__step-facts">{STEPS[step].facts.map(f => <li key={f}>{f}</li>)}</ul>}
                        {STEPS[step].link && <a className="dn3d__step-link" href={STEPS[step].link.href} target="_blank" rel="noopener noreferrer"><span className="material-symbols-outlined" aria-hidden="true">navigation</span>{STEPS[step].link.label}</a>}
                        <div className="dn3d__step-nav">
                            <button type="button" disabled={step === 0} onClick={() => toStep(step - 1)}>Atrás</button>
                            {step < STEPS.length - 1
                                ? <button type="button" className="is-main" onClick={() => toStep(step + 1)}>Siguiente</button>
                                : <button type="button" className="is-main" onClick={() => toStep(0)}>Ver otra vez</button>}
                        </div>
                    </div>
                ) : view === 'foto' ? (
                    <div className="dn3d__picked">
                        <p className="dn3d__picked-floor">{AIR.test(shot) ? 'Arrastra para girar' : 'Arrastra para mirar alrededor'}</p>
                        <button type="button" className="dn3d__photos" onClick={fromAbove}>{place ? 'Ver desde arriba' : 'Ver de cerca'}</button>
                    </div>
                ) : picked ? (
                    <div className="dn3d__picked">
                        <div>
                            <p className="dn3d__picked-name">{picked.name}</p>
                            <p className="dn3d__picked-floor">{picked.site ? 'Zona exterior' : picked.floor === 0 ? 'Primer piso' : 'Segundo piso'}</p>
                        </div>
                        {picked.space && onOpenSpace && (
                            <button type="button" className="dn3d__photos" onClick={() => onOpenSpace(picked.space, picked.photo ?? 0)}>
                                <Icon d="M8 4h12v12H8zM4 8v12h12M8 13l3-3 3 3 2-2 4 4" />
                                Ver fotos
                            </button>
                        )}
                    </div>
                ) : (
                    <p className="dn3d__hint">{onScene ? 'Con Mover, arrastra para ir a cualquier parte. Con Girar, das la vuelta. Dos toques seguidos te llevan a ese punto.' : view === 'lote' ? 'La línea amarilla es el lindero. Gira con el dedo y toca un nombre para acercarte.' : 'Gira con el dedo o el mouse, acerca y toca un nombre para ubicarte.'}</p>
                )}
            </div>
        </div>
    )
}
