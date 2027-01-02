import { createPortal } from 'react-dom'
import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import Modelo3D from './modelo/Modelo3D'
import { Bin, ROOMS, FLOOR_H } from './modelo/houseModel'
import { LADERA, LADERA_L, caida, groundY } from './modelo/terrain'
import { CAMBIOS } from './cambios3d'
import Presupuestos from './Presupuestos'
import { REF, terraza } from './terraza'
import { MEDIDAS, VISTA, estructura } from './pergola'
import { MEDIDAS_P, VISTA_P } from './piscina'
import Portada from './Portada'
import { VISTA_PO, VISTA_PO2, estructuraP, quitarPorton } from './portada'
import { VISTA_K, VISTA_G, VISTA_P as VISTA_E0, VISTA_T, VISTA_V, rebajeVia } from './via'
import Lindero, { Alzado } from './Lindero'
import { DetalleM, PerfilM } from './Malla'
import { CorteT, PlantaT } from './Tanque'
import CajaD from './Caja'
import { ALTO_COL, AL_LINDERO_J, VISTA_J, VISTA_J2, VISTA_J3, VISTA_J4 } from './caja'
import { AL_LINDERO, CORTE_MAX, CORTE_V, DISTANCIA, VISTA_TA, VISTA_TA2, VISTA_TA3, rebajeTanque } from './tanque'
import { VISTA_M, VISTA_M2, VISTA_M3, estructuraM, quitarCerca } from './malla'
import { VISTA_L, VISTA_L3, estructuraL } from './lindero'
import Traslado from './Traslado'
import { VISTA_Q, VISTA_Q2, quitarCubierta } from './traslado'
import Via from './Via'
import Publica from './Publica'
import Cabana from './Cabana'
import Taller from './Taller'
import { conDespiece } from './despiece'
import { VISTA_C, VISTA_C2, VISTA_C3, VISTA_C4, VISTA_C5, VISTA_C6, VISTA_C7, cabana } from './cabana'
import { VISTA_PU, VISTA_PU1, VISTA_PU2, VISTA_PU3, VISTA_PU4 } from './publica'
import Empalme from './Empalme'
import Ficha, { useEmpalmes, Tabla } from './Ficha'
import { VISTA_E, VISTA_H, VISTA_TB, rebaje } from './empalme'
const VISTA_S = { p: new THREE.Vector3(-11.5, -1.9, 12.8), t: new THREE.Vector3(-5.6, -1.4, 9.2) }
const VISTAS = { pergola: VISTA, piscina: VISTA_P, via: VISTA_V, portada: VISTA_PO, empalme: VISTA_E, huella: VISTA_H, lindero: VISTA_L, malla: VISTA_M2, tanque: VISTA_TA, caja: VISTA_J, traslado: VISTA_Q, publica: VISTA_PU, cabana: VISTA_C }, num1 = (v) => v.toLocaleString('es-CO', { maximumFractionDigits: 1 })
import './diseno.css'

// Trabaja sobre una copia propia del 3D (carpeta modelo): lo que cambie aquí no toca la página pública
const TOOLS = {
    punto: ['Punto', 'Toca el 3D donde va.', 1],
    linea: ['Línea', 'Toca donde empieza y donde termina. Puedes seguir tocando para doblar.', 2],
    area: ['Área', 'Toca cada esquina, en orden. Se cierra sola.', 3],
    mano: ['A mano', 'Arrastra sobre el 3D para dibujar. Puedes hacer varios trazos. Al terminar, toca Listo para guardarlo.', 2],
}
const num = (v) => v.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
// marcas hechas antes de poder ajustar la pendiente: estaban en el terreno si coinciden con el original
const seen = new WeakMap()
const onGround = (q) => { if (q.suelo) return true; if (q.aire) return false; if (!seen.has(q)) { const e = LADERA.extra; LADERA.extra = 0; seen.set(q, Math.abs(groundY(q.x, q.z) - q.y) < 0.2); LADERA.extra = e } return seen.get(q) }
const vec = (q) => new THREE.Vector3(q.x, onGround(q) ? groundY(q.x, q.z) + 0.03 : q.y, q.z) // lo marcado en el terreno sigue la pendiente
const EXTRA0 = LADERA.extra, BASE_CAIDA = caida(), GRADOS0 = Math.round(Math.atan(BASE_CAIDA / LADERA_L) * 180 / Math.PI)
const fall = (g) => Math.tan((g * Math.PI) / 180) * LADERA_L
const DRAFT = 'reserva_diseno_borrador', readDraft = () => { try { return JSON.parse(localStorage.getItem(DRAFT)) } catch (e) { return null } }
const edges = (m) => { const P = m.pts, out = []; for (let i = 1; i < P.length; i++) if (!P[i].nuevo) out.push([P[i - 1], P[i]]); if (m.tipo === 'area' && P.length > 2) out.push([P[P.length - 1], P[0]]); return out }
const length = (m) => edges(m).reduce((s, [a, b]) => s + vec(a).distanceTo(vec(b)), 0)
const surface = (m) => { const o = vec(m.pts[0]), n = new THREE.Vector3(); for (let i = 2; i < m.pts.length; i++) n.add(vec(m.pts[i - 1]).sub(o).cross(vec(m.pts[i]).sub(o))); return n.length() / 2 }
const center = (m) => m.pts.reduce((s, q) => s.add(vec(q)), new THREE.Vector3()).divideScalar(m.pts.length)
const size = (m) => m.tipo === 'area' ? `${num(surface(m))} m², borde de ${num(length(m))} m` : m.tipo === 'punto' ? 'Punto' : `${num(length(m))} m de largo`
// Nombre del espacio donde cae la marca
function place(m) {
    const c = center(m), up = m.piso2 ? 1 : 0
    const room = ROOMS.find(r => r.r && r.name && r.floor === up && c.x > r.r[0] && c.x < r.r[1] && c.z > r.r[2] && c.z < r.r[3] && c.y < 3.2)
    if (room) return `${room.name}, piso ${up + 1}`
    if (up) return 'Piso 2'
    const near = ROOMS.filter(r => r.name && !['pavimento', 'acceso'].includes(r.id) && (r.site || r.id === 'jacuzzi')).map(r => [r, Math.hypot(r.at[0] - c.x, r.at[1] - c.z)]).sort((a, b) => a[1] - b[1])[0]
    return `Afuera, cerca de: ${near[0].name.toLowerCase()}`
}

export default function DisenoNuevo({ store, ajustes, proyectos }) {
    const empalmes = useEmpalmes(proyectos)
    const [taller, setTaller] = useState(false), cam = useRef(null), nivel = useRef(null), onRef = useRef(true), [aire, setAire] = useState(null), [obra, setObra] = useState('empalme'), [opcion, setOpcion] = useState('geo'), cual = useRef({ obra: 'empalme', opcion: 'geo', rampa: 'empalme' }), [vista, setVista] = useState('fachadas'), [grados, setGrados] = useState(null)
    const model = useRef(null), overlay = useRef(null), tap = useRef(null), frame = useRef(null), live = useRef([]), draftRef = useRef(readDraft()), timers = useRef({}), borrador = useRef(0)
    const [list, setList] = useState([]), [ready, setReady] = useState(false), [status, setStatus] = useState('ok')
    const [draft, setDraft] = useState(draftRef.current), [open, setOpen] = useState(null), [asking, setAsking] = useState(null), [on, setOn] = useState(true), [msg, setMsg] = useState('')

    // ---- dibujo de las marcas sobre el modelo ----
    const paint = () => {
        const m = model.current; if (!m) return
        m.malla.visible = nivel.current != null && !!draftRef.current; m.malla.position.y = REF + (nivel.current ?? 0)
        ;[m.down, m.up].forEach(g => { g.traverse(o => o.geometry?.dispose()); g.clear() })
        overlay.current.textContent = ''; m.tags = []
        const tag = (el, at, piso2, dy) => { overlay.current.appendChild(el); m.tags.push({ el, at, piso2, dy }) }
        const all = draftRef.current ? [...live.current, draftRef.current] : live.current
        all.forEach((d, i) => {
            if (!d.pts.length) return
            const g = d.piso2 ? m.up : m.down, now = d === draftRef.current
            edges(d).forEach(([a, b]) => {
                const A = vec(a), B = vec(b), L = A.distanceTo(B); if (L < 0.005) return
                const t = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, L, 6), m.line); t.position.copy(A).lerp(B, 0.5); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); t.renderOrder = 8; g.add(t)
                if (d.tipo !== 'mano' && L > 0.15) { const el = document.createElement('span'); el.className = 'dns-cota'; el.textContent = num(L) + ' m'; tag(el, t.position.clone(), d.piso2, 0) }
            })
            if (d.tipo === 'area' && d.pts.length > 2) { const c = center(d), v = []; edges(d).forEach(([a, b]) => v.push(c.x, c.y, c.z, a.x, a.y, a.z, b.x, b.y, b.z)); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const f = new THREE.Mesh(q, m.fill); f.renderOrder = 7; g.add(f) }
            if (d.tipo !== 'mano') d.pts.forEach(p => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), m.line); s.position.copy(vec(p)); s.renderOrder = 8; g.add(s) })
            if (!now) { const el = document.createElement('button'); el.type = 'button'; el.className = 'dns-pin'; el.textContent = i + 1; el.setAttribute('aria-label', `Sitio ${i + 1}`); el.onclick = () => { setOpen(d.id); document.getElementById('dns-' + d.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }; tag(el, vec(d.pts[0]), d.piso2, -26) }
        })
        m.redraw()
    }
    frame.current = () => {
        const m = model.current; if (!m?.tags) return
        m.lejos(cual.current.obra === 'publica')
        const W = m.dom.clientWidth, H = m.dom.clientHeight, p = new THREE.Vector3()
        m.tags.forEach(t => {
            p.copy(t.at); if (t.piso2) p.y += m.G.p2.position.y; p.project(m.camera)
            const see = (!t.piso2 || m.G.p2.visible) && p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1
            t.el.style.visibility = see ? 'visible' : 'hidden'
            t.el.style.transform = `translate(${(p.x * 0.5 + 0.5) * W}px, ${(-p.y * 0.5 + 0.5) * H + t.dy}px) translate(-50%, -50%)`
        })
    }
    // Dos vistas: "Hoy", con solo la obra que se toque, o ninguna; y "Todo implementado", con todas a la vez. El empalme y la rampa en huellas son la misma obra: se ve la última que se abrió
    const RAMPA = ['empalme', 'huella', 'publica'], vive = (o) => onRef.current ? (o !== 'caja' || o === cual.current.obra) && (!RAMPA.includes(o) || o === cual.current.rampa) : o === cual.current.obra
    const seVe = (c) => vive(c.obra) && (!c.opcion || c.opcion === (c.obra === cual.current.obra ? cual.current.opcion : c.obra === 'empalme' ? 'geo' : 'completa')), tapa = (q) => vive(q.userData.obra) || (q.userData.otra && vive(q.userData.otra))
    const onScene = useCallback((api) => {
        const { scene, G, mats, controls, dom, camera } = api
        const groups = CAMBIOS.map(c => { const b = new Bin({ ...mats, caja: new THREE.MeshStandardMaterial({ color: '#7a6244', roughness: 1 }), celda: new THREE.MeshStandardMaterial({ color: '#15181a', roughness: 0.7 }), galva: new THREE.MeshStandardMaterial({ color: '#b3b9ba', roughness: 0.45, metalness: 0.4 }), acero: new THREE.MeshStandardMaterial({ color: '#33383a', roughness: 0.5, metalness: 0.3 }), placa: new THREE.MeshStandardMaterial({ color: '#c4c1b8', roughness: 0.9 }), cuneta: new THREE.MeshStandardMaterial({ color: '#a9adab', roughness: 0.95 }), raya: new THREE.MeshStandardMaterial({ color: '#8f8c84', roughness: 1 }), marco: new THREE.MeshStandardMaterial({ color: '#43494c', roughness: 0.7 }), glassGris: new THREE.MeshStandardMaterial({ color: '#4a5055', roughness: 0.25, transparent: true, opacity: 0.66, depthWrite: false, side: THREE.DoubleSide }), verde: new THREE.MeshStandardMaterial({ color: '#4c9a62', roughness: 0.6 }), tabla: new THREE.MeshStandardMaterial({ color: '#9a6a43', roughness: 0.8 }) }); c.hacer().dibujar(b); const g = b.build(new THREE.Group()); g.visible = seVe(c); (c.piso2 ? G.p2 : scene).add(g); return g })
        api.quitar.forEach(q => { q.visible = !tapa(q) })
        const quitaM = quitarCerca(scene, mats, groups), bajaT = rebajeTanque(scene, mats, groups); bajaT(vive('tanque'))
        const ie = groups.filter((x, i) => RAMPA.includes(CAMBIOS[i].obra)), rebaja = rebaje(scene, mats, ie); rebaja(vive(cual.current.rampa), RAMPA.indexOf(cual.current.rampa))
        const rebajaV = rebajeVia(scene, mats, groups); rebajaV(vive('via'))
        const quitaP = quitarPorton(scene, mats, groups); quitaP(vive('portada'))
        const quitaC = quitarCubierta(scene, mats, groups); quitaC(vive('traslado')); quitaM(vive('malla'))
        const malla = new THREE.GridHelper(14, 14, '#ff7a1a', '#ffffff'); malla.material.transparent = true; malla.material.opacity = 0.55; malla.position.set(-8, 0, 8.5); malla.rotation.y = -1.231; malla.visible = false; scene.add(malla)
        const down = new THREE.Group(), up = new THREE.Group(); scene.add(down); G.p2.add(up)
        const look = { color: '#ff7a1a', depthTest: false, transparent: true, toneMapped: false }
        model.current = { ...api, rebaja, rebajaV, quitaP, quitaC, quitaM, bajaT, malla, groups, down, up, line: new THREE.MeshBasicMaterial(look), fill: new THREE.MeshBasicMaterial({ ...look, opacity: 0.35, side: THREE.DoubleSide }) }
        // Punto del modelo que queda debajo del dedo o del mouse
        const ray = new THREE.Raycaster(), ptr = new THREE.Vector2()
        const hit = (e) => {
            const b = dom.getBoundingClientRect(); ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ptr, camera); ray.far = 260
            if (nivel.current != null) { // en el aire: el punto cae en un plano horizontal
                const o = ray.ray.origin, v = ray.ray.direction, y = REF + nivel.current, k = (y - o.y) / v.y, r = (q) => Math.round(q * 100) / 100
                return k > 0 && k < 90 ? { piso2: false, p: { x: r(o.x + v.x * k), y: r(y), z: r(o.z + v.z * k), aire: true } } : null
            }
            const meshes = []; scene.traverseVisible(o => { if (o.isMesh && !o.isInstancedMesh && o.material.visible !== false && o.parent !== down && o.parent !== up && !o.material.isMeshBasicMaterial) meshes.push(o) })
            const h = ray.intersectObjects(meshes, false)[0]; if (!h) return null
            let piso2 = false; for (let o = h.object; o; o = o.parent) if (o === G.p2) piso2 = true
            const r = (v) => Math.round(v * 100) / 100, suelo = !!h.object.material.vertexColors
            return { piso2, p: { x: r(h.point.x), y: r(h.point.y - (piso2 ? G.p2.position.y : 0)), z: r(h.point.z), ...(suelo && { suelo }) } }
        }
        const addPoint = (h, nuevo) => {
            const d = draftRef.current; if (!d || !h) return false
            if (d.pts.length && d.piso2 !== h.piso2) { setMsg('Ese punto queda en otro piso. Marca cada piso por separado.'); return false }
            setMsg(''); change({ ...d, piso2: h.piso2, pts: [...(d.tipo === 'punto' ? [] : d.pts), nuevo ? { ...h.p, nuevo: true } : h.p] }); return true
        }
        tap.current = (e) => { const d = draftRef.current; if (!d) return false; if (d.tipo !== 'mano') { const h = hit(e); if (h) addPoint(h); else setMsg('Ahí no hay nada. Toca el piso, un muro o el terreno.') } return true }
        dom.addEventListener('dblclick', (e) => { if (draftRef.current) return; const h = hit(e); if (h) api.look(new THREE.Vector3(h.p.x, h.p.y + (h.piso2 ? G.p2.position.y : 0), h.p.z), Math.max(7, camera.position.distanceTo(controls.target) * 0.6)) })
        // trazo a mano: mientras se dibuja, la cámara se queda quieta
        let stroke = null, busy = false
        const start = (e) => { if (draftRef.current?.tipo !== 'mano' || !e.isPrimary || e.button) return; controls.enabled = false; dom.setPointerCapture?.(e.pointerId); stroke = [e.clientX, e.clientY]; addPoint(hit(e), true) }
        const move = (e) => { if (!stroke || busy || !e.isPrimary || Math.hypot(e.clientX - stroke[0], e.clientY - stroke[1]) < 7) return; busy = true; stroke = [e.clientX, e.clientY]; requestAnimationFrame(() => { busy = false; if (draftRef.current?.pts.length < 600) addPoint(hit(e)) }) }
        const end = () => { if (stroke) { stroke = null; controls.enabled = true } }
        dom.addEventListener('pointerdown', start, true); dom.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end)
        model.current.stop = () => { window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end) }
        if (!cam.current && VISTAS[cual.current.obra]) { const v = VISTAS[cual.current.obra]; cam.current = { p: v.p.clone(), t: v.t.clone() } }
        if (cam.current) { camera.position.copy(cam.current.p); controls.target.copy(cam.current.t); controls.update() }
        paint()
    }, [])
    useEffect(() => () => model.current?.stop?.(), [])

    // el dibujo sin terminar también se guarda, para no perderlo si no se toca Listo
    const guardaBorrador = (d) => { clearTimeout(borrador.current); borrador.current = setTimeout(() => ajustes.save({ id: 'borrador', dibujo: d ? JSON.stringify(d) : '' }).catch(() => {}), 700) }
    useEffect(() => { if (draftRef.current?.pts?.length) guardaBorrador(draftRef.current) }, [])
    const change = (d) => { guardaBorrador(d); draftRef.current = d; setDraft(d); paint(); try { d ? localStorage.setItem(DRAFT, JSON.stringify(d)) : localStorage.removeItem(DRAFT) } catch (e) { /* sin borrador */ } }
    const put = (l) => { live.current = l; setList(l); paint() }

    // ---- guardado ----
    const track = (job) => { setStatus('saving'); job.then(() => { if (!Object.keys(timers.current).length) setStatus('ok') }, () => setStatus('error')) }
    const flush = (id) => { if (!timers.current[id]) return; clearTimeout(timers.current[id]); delete timers.current[id]; const m = live.current.find(q => q.id === id); if (m) track(store.save(m)) }
    useEffect(() => {
        const stop = store.watch(rows => {
            const mine = live.current.filter(m => timers.current[m.id])
            put([...rows.filter(m => m.pts?.length && !mine.some(q => q.id === m.id)), ...mine].sort((a, b) => (a.orden || 0) - (b.orden || 0))); setReady(true)
        }, () => setStatus('error'))
        return () => { Object.keys(timers.current).forEach(flush); stop?.() }
    }, [store])
    const note = (id, nota) => { live.current = live.current.map(m => (m.id === id ? { ...m, nota } : m)); setList(live.current); setStatus('saving'); clearTimeout(timers.current[id]); timers.current[id] = setTimeout(() => flush(id), 600) }

    const begin = (tipo) => { setMsg(''); setOpen(null); change({ tipo, pts: [], piso2: false }) }
    const level = (v) => {
        const m = model.current; if (v != null && aire == null && m) { m.controls.target.set(-7.5, REF + v, 8.5); m.camera.position.set(-15, 14, 13); m.controls.update() } // desde arriba, para ver la cuadrícula
        nivel.current = v; setAire(v); paint()
    }
    const cancel = () => { setMsg(''); change(null) }
    const back = () => { const P = draft.pts; let n = P.length - 1; if (draft.tipo === 'mano') while (n > 0 && !P[n].nuevo) n--; change({ ...draft, pts: P.slice(0, Math.max(0, n)) }) }
    const finish = () => {
        const m = { ...draft, id: 's' + Date.now().toString(36), nota: '', orden: Date.now() }; m.lugar = place(m); m.medida = size(m)
        change(null); setMsg(''); put([...live.current, m]); setOpen(m.id); track(store.save(m))
        setTimeout(() => document.getElementById('dns-nota-' + m.id)?.focus(), 60)
    }
    const drop = (id) => { clearTimeout(timers.current[id]); delete timers.current[id]; put(live.current.filter(m => m.id !== id)); setAsking(null); track(store.remove(id)) }
    const see = (m) => { const at = center(m); if (m.piso2) at.y += model.current.G.p2.visible ? model.current.G.p2.position.y : FLOOR_H; setOpen(m.id); model.current?.look(at, Math.max(9, length(m) * 1.6)); document.querySelector('.diseno')?.scrollIntoView({ behavior: 'smooth' }) }
    // ---- pendiente de la ladera: se rehace el modelo y la cámara queda donde estaba ----
    const slope = (g) => {
        const extra = EXTRA0 + (g === GRADOS0 ? 0 : fall(g) - BASE_CAIDA)
        if (Math.abs(LADERA.extra - extra) > 0.001) { const m = model.current; if (m) { cam.current = { p: m.camera.position.clone(), t: m.controls.target.clone() }; m.stop() } LADERA.extra = extra }
        setGrados(g)
    }
    useEffect(() => ajustes.watch(rows => slope(rows.find(r => r.id === 'ladera')?.grados ?? GRADOS0), () => slope(GRADOS0)), [ajustes])
    const g = grados
    const deLado = () => { const m = model.current; if (!m) return; m.controls.target.set(-8.5, -2.4, 8.5); m.camera.position.set(-10.5, 0.6, 24); m.controls.update(); m.redraw() }

    const vista3d = () => { const m = model.current; if (!m) return; m.groups.forEach((x, i) => { x.visible = seVe(CAMBIOS[i]) }); m.rebajaV(vive('via')); m.rebaja(vive(cual.current.rampa), RAMPA.indexOf(cual.current.rampa)); m.lejos(cual.current.obra === 'publica'); m.quitaP(vive('portada')); m.quitaC(vive('traslado')); m.quitaM(vive('malla')); m.bajaT(vive('tanque')); m.quitar.forEach(q => { q.visible = !tapa(q) }); m.redraw() }
    const show = (v) => { setOn(v); onRef.current = v; vista3d() }
    const elegir = (o, v) => { cual.current = { obra: o, opcion: v, rampa: RAMPA.includes(o) ? o : cual.current.rampa }; setObra(o); setOpcion(v); vista3d() }
    const hoy = () => { cual.current = { ...cual.current, obra: '', opcion: '' }; setObra(''); setOpcion(''); show(false) }
    const abrir = (o) => { if (!on && obra === o) return hoy(); elegir(o, o === 'empalme' ? 'geo' : 'completa'); if (o === 'terraza') return deLado(); const m = model.current, v = VISTAS[o]; if (m) { m.controls.target.copy(v.t); m.camera.position.copy(v.p); m.controls.update(); m.redraw() } }

    const mirar = (v) => { const m = model.current; if (!m) return; m.controls.target.copy(v.t); m.camera.position.copy(v.p); m.controls.update(); m.redraw(); document.querySelector('.diseno')?.scrollIntoView({ behavior: 'smooth' }) }

    return (
        <div className={`diseno${draft ? ' is-drawing' : ''}`}>
            <div className="dn-grupos" role="group" aria-label="Qué obra ver">{[['Entrada', [['via', 'Vía y parqueo'], ['traslado', 'Cubierta del parqueo'], ['portada', 'Portada']]], ['Vía pública, opciones', [['empalme', 'Empalme'], ['huella', 'Rampa en huellas'], ['publica', 'Vía completa']]], ['Casa', [['piscina', 'Piscina'], ['pergola', 'Pérgola'], ['terraza', 'Terraza']]], ['Lote', [['lindero', 'Lindero'], ['malla', 'Malla del camino'], ['cabana', 'Cabaña de abajo'], ['tanque', 'Tanque de agua']]], ['Para evaluar', [['caja', 'Cabaña de arriba']]]].map(([gr, l]) => <div key={gr}><span>{gr}</span><div className="diseno-compara dn-obras">{l.map(([id, t]) => <button key={id} type="button" aria-pressed={obra === id} onClick={() => abrir(id)}>{t}</button>)}</div></div>)}</div>
            {CAMBIOS.length > 0 && <div className="diseno-compara" role="group" aria-label="Comparar"><button type="button" aria-pressed={!on} onClick={hoy}>Hoy</button><button type="button" aria-pressed={on} onClick={() => show(true)}>Todo implementado</button></div>}
            <p className="dn-solo" role="status">{on ? 'Se ven todos los proyectos a la vez.' : obra ? 'Se ve solo este proyecto sobre lo de hoy. Tócalo otra vez para quitarlo.' : 'Así está hoy. Toca un proyecto para ver solo ese.'}</p>
            {grados == null ? <p className="dnp-empty">Abriendo el 3D…</p> : <Lienzo key={grados} vista={vista} onView={setVista} onScene={onScene} onTap={tap} onFrame={frame} overlay={overlay} />}
            <div className="dns-bar" role="toolbar" aria-label="Marcar en el 3D">
                {Object.entries(TOOLS).map(([id, [t]]) => <button key={id} type="button" disabled={!ready} aria-pressed={draft?.tipo === id} onClick={() => begin(id)}>{t}</button>)}
                <p role="status">{msg || (draft ? TOOLS[draft.tipo][1] : 'Elige una herramienta y señala en el 3D dónde quieres algo.')}{draft && draft.tipo !== 'punto' && draft.pts.length > 1 && !msg ? ` Van ${size(draft)}.` : ''}</p>
                {draft && <><button type="button" disabled={!draft.pts.length} onClick={back}>Deshacer</button><button type="button" onClick={cancel}>Cancelar</button><button type="button" className="is-main" disabled={draft.pts.length < TOOLS[draft.tipo][2]} onClick={finish}>Listo</button></>}
            </div>
            <div className="dns-slope">
                <div><b>Dibujar sobre</b><span>{aire == null ? 'Las líneas se pegan al terreno, los muros o los pisos.' : 'Las líneas quedan planas en el aire, sobre la cuadrícula. Cada cuadro mide 1 m.'}</span></div>
                <div className="dns-nivel"><button type="button" aria-pressed={aire == null} onClick={() => level(null)}>Terreno</button><button type="button" aria-pressed={aire != null} onClick={() => level(aire ?? 0.7)}>En el aire</button>
                    {aire != null && <label>a <input id="dns-alto" type="number" step="0.05" min="-6" max="8" value={aire} onChange={e => { if (e.target.value !== '') level(+e.target.value) }} /> m sobre la placa huella del patio</label>}</div>
            </div>
            {g != null && obra === 'terraza' && <div className="dns-slope">
                <div><b>Ladera entre el patio y la placa huella</b><span>Terreno fijo en {g}°: baja {num(fall(g))} m en {LADERA_L} m</span></div>
                <button type="button" onClick={deLado}>Ver de lado</button>
            </div>}
            {g != null && obra === 'empalme' && <section className="dnp dnt" aria-label="Empalme de la placa huella">
                <div className="dnp-head"><h2>Empalme en geocelda: curva y 5 m de rampa</h2><span className="dnt-tag">Prediseño</span></div>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" onClick={() => mirar(VISTA_E)}>Ver empalme</button><button type="button" onClick={() => mirar(VISTA_TB)}>Ver tubo de paso</button></div>
                <p className="dnp-status">En el modelo 3D de arriba, los pedazos de celdas negras están sin fundir para que se vea la geocelda. En la obra, todo va lleno de concreto.</p>
                <Ficha k={0} empalmes={empalmes} />
                <h3 className="dnp-h3">Tránsito y cantidades</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Tránsito</td><td>6 livianos y 15 motos al día, y un camión de 2 ejes al mes</td></tr>
                    <tr><td>Carga que manda</td><td>Camión de 11 t en el eje trasero, unas 240 pasadas en 20 años</td></tr>
                    <tr><td>Trabaja al</td><td>75 % en la curva y cerca de 100 % en las huellas, con el camión</td></tr>
                    <tr><td>Concreto</td><td>4,2 m³, con la cuneta: 29 bultos de cemento y unos 6 m³ de arena y triturado</td></tr>
                    <tr><td>Tiempo</td><td>Unos 5,5 días con un maestro y dos ayudantes. Aparte, 28 días de curado antes de que pase el camión</td></tr>
                    <tr><td>Cuidado</td><td>Si se mueve la base, se hunde o fisura por partes. La tierra del centro de la recta se lava con la lluvia y toca repararla</td></tr>
                </tbody></table>
                <p className="dnp-status">La geocelda se revisó con AASHTO 93: 1,05 de número estructural requerido y 1,40 disponible, con CBR de 4 % supuesto. Al deslizamiento, con el camión frenando, da un factor de 1,2 con fricción de 30° y 0,5 kN por estaca, supuestos. El fabricante da de 20 a 40 t/m² de carga vertical y la llanta de un camión aprieta unas 70: por eso va llena de concreto, no de gravilla. No lleva geotextil debajo, porque sobre 31 % de pendiente ayuda a que la placa resbale. La cuneta recibe unos 9 L/s con un aguacero de 150 mm/h y le caben unos 60; al tubo de 6 pulgadas, unos 30. Las motos no cuentan para el espesor, pero las juntas y la piedra deben quedar a ras.</p>
                <h3 className="dnp-h3">Costo según el largo</h3>
                <table className="dnt-tabla dnt-emp dnt-dos3"><thead><tr><th></th><th>Materiales y transporte</th><th>Mano de obra</th></tr></thead><tbody>
                    <tr><td>Solo la curva</td><td>$3,2 millones</td><td>$0,9 millones</td></tr>
                    <tr><td>Curva y 5 m</td><td>$3,9 millones</td><td>$1,1 millones</td></tr>
                    <tr><td>Curva y 10 m</td><td>$4,7 millones</td><td>$1,3 millones</td></tr>
                    <tr><td>Hasta abajo, 19,5 m</td><td>$6,1 millones</td><td>$1,8 millones</td></tr>
                </tbody></table>
                <p className="dnp-status">Los largos distintos de 5 m son una proporción del presupuesto, no un cálculo aparte.</p>
                <h3 className="dnp-h3">Trazado</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Curva</td><td>Radio de 7,2 m en el eje trasero, contra 4,2 m de hoy. Una camioneta de 4,70 m entra de una vez, con holgura</td></tr>
                    <tr><td>Borde de afuera</td><td>No se sale de la vía: la llanta pasa a 19 cm del borde y la huella termina 8 cm antes</td></tr>
                    <tr><td>Lado de adentro</td><td>Cuña nueva entre la piedra y la cerca, con cuneta y borde. La cerca se corre unos 4,5 m de su largo. Se toman unos 5 m² del lote</td></tr>
                    <tr><td>Pendiente</td><td>31 a 36 % por el eje y 38 % en lo más parado, por la llanta de adentro. La piedra actual manda los niveles</td></tr>
                    <tr><td>Nivelación</td><td>La piedra no se toca. El borde de adentro de la vía sube hasta 50 cm, en recebo compactado, y la cuña baja hasta 60 cm</td></tr>
                    <tr><td>Largo en la vía</td><td>La curva ocupa 9 m de vía. Con los 5 m rectos son 14 m. De ahí hasta abajo quedan 14,5 m</td></tr>
                </tbody></table>
                <Empalme />
            </section>}
            {g != null && obra === 'huella' && <section className="dnp dnt" aria-label="Rampa completa en huellas de geocelda">
                <div className="dnp-head"><h2>Rampa completa, solo huellas de geocelda</h2><span className="dnt-tag">Prediseño</span></div>
                <p className="dnp-status">Dos huellas desde la piedra actual hasta abajo, con recebo al centro y a los lados. Geocelda de 7 cm y cuneta de concreto por el lado de adentro. No lleva placa ancha en la curva. En el 3D, el pedazo de celdas negras está sin fundir para que se vea la geocelda.</p>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" onClick={() => mirar(VISTA_H)}>Ver toda la rampa</button><button type="button" onClick={() => mirar(VISTA_TB)}>Ver tubo de paso</button></div>
                <Ficha k={1} empalmes={empalmes} />
                <h3 className="dnp-h3">Frente al empalme llevado hasta abajo</h3>
                <table className="dnt-tabla dnt-emp dnt-dos3"><thead><tr><th></th><th>Solo huellas</th><th>Empalme, hasta abajo</th></tr></thead><tbody>
                    <tr><td>Curva</td><td>Dos huellas y recebo</td><td>Placa continua, para maniobrar</td></tr>
                    <tr><td>Centro y lados</td><td>Recebo de 5 cm</td><td>Tierra apisonada</td></tr>
                    <tr><td>Agua</td><td>Cuneta y tubo de paso</td><td>Lo mismo</td></tr>
                    <tr><td>Materiales y transporte</td><td>$4,6 millones</td><td>$6,1 millones</td></tr>
                    <tr><td>Mano de obra</td><td>$1,6 millones</td><td>$1,8 millones</td></tr>
                </tbody></table>
                <p className="dnp-status">El recebo suelto en 30 % de pendiente se lava con los aguaceros: hay que reponerlo. Con 6 % de cemento aguanta más. El empalme hasta abajo es una proporción, no un cálculo aparte.</p>
            </section>}
            {g != null && obra === 'publica' && <section className="dnp dnt" aria-label="Vía pública completa">
                <div className="dnp-head"><h2>Vía completa en geocelda, 182 m</h2><span className="dnt-tag">Prediseño</span></div>
                <p className="dnp-status">Va por la vía de hoy, desde la pavimentada hasta 20 m arriba de la piedra de la placa huella. Reemplaza al empalme y a la rampa en huellas: son opciones de la misma obra y no se suman.</p>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" onClick={() => mirar(VISTA_PU)}>Ver todo</button><button type="button" onClick={() => mirar(VISTA_PU1)}>Ver pavimentada</button><button type="button" onClick={() => mirar(VISTA_PU2)}>Ver geocelda</button><button type="button" onClick={() => mirar(VISTA_PU4)}>Ver tubo</button><button type="button" onClick={() => mirar(VISTA_PU3)}>Ver subida</button></div>
                <Tabla p={empalmes[9]} />
                <h3 className="dnp-h3">Diseño</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Recorrido</td><td>182 m: 106 m de la pavimentada al portón del parqueadero, 17 m más al cauce, 39 m hasta la piedra y 20 m hacia arriba</td></tr>
                    <tr><td>Ancho</td><td>3 m de placa. En la entrada de la casa se abre con una cuña para dar la curva; la piedra se queda</td></tr>
                    <tr><td>Placa</td><td>Concreto de 21 MPa, mezcla 1:2:3, rayado a lo ancho. 7 cm a ras de la geocelda en lo plano y 8 cm en los 49 m de arriba</td></tr>
                    <tr><td>Geocelda</td><td>7 cm de alto, 21 secciones de 3 × 9 m. Alcanzan para 189 m. En el 3D hay una sección sin fundir para que se vean las celdas</td></tr>
                    <tr><td>Geocuneta</td><td>364 m, 182 por cada borde: 23 secciones de 16 m, con bordillo de 20 × 10 cm. El bordillo se corta en las dos entradas. El ancho del canal, 30 cm, es supuesto</td></tr>
                    <tr><td>Base</td><td>En lo plano, geotextil sobre la vía de hoy, nivelada y apisonada. En la subida, 5 cm de recebo y estacas, sin geotextil, para que la placa no se deslice</td></tr>
                    <tr><td>Agua</td><td>Un tubo de 8 pulgadas y 6 m por el cauce, con mínimo 30 cm de recebo encima, y uno de 6 pulgadas en el empalme</td></tr>
                </tbody></table>
                <Publica />
                <p className="dnp-status">Las medidas salen del modelo: hay que confirmarlas con cinta. El tramo de más arriba tiene pocos datos de alturas. Falta comprobar que la vía plana esté firme y tramitar el permiso de obra en la vía.</p>
            </section>}
            {g != null && obra === 'via' && <section className="dnp dnt" aria-label="Vía y zona de parqueo">
                <div className="dnp-head"><h2>Vía desde el parqueadero hasta la nueva zona de parqueo</h2><span className="dnt-tag">Prediseño</span></div>
                <p className="dnp-status">Sigue la línea que usted dibujó el 29 de diciembre. No empalma con la otra placa huella. Está pensada para carros particulares, no para el camión. La curva queda corrida hacia adentro, porque el dibujo tocaba el lindero.</p>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" onClick={() => mirar(VISTA_V)}>Ver todo</button><button type="button" onClick={() => mirar(VISTA_E0)}>Ver portón</button><button type="button" onClick={() => mirar(VISTA_K)}>Ver parqueo</button><button type="button" onClick={() => mirar(VISTA_G)}>Ver geocelda</button><button type="button" onClick={() => mirar(VISTA_T)}>Ver tubo</button></div>
                <Tabla p={empalmes[2]} />
                <p className="dnp-status">No incluye el trámite ante la CAR, si lo exigen.</p>
                <h3 className="dnp-h3">Diseño</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Vía</td><td>35 m desde el portón del parqueadero: 11 m planos por el parqueadero y 24 m de subida. 2,60 m de ancho. Radio de 7,2 m en la curva</td></tr>
                    <tr><td>Pendiente</td><td>Máximo 30 %, como la rampa pública</td></tr>
                    <tr><td>Huellas</td><td>Dos de 80 cm, completas, desde el portón: 34,7 m la de adentro y 36,7 m la de afuera. Caja excavada a mano, geocelda de 7 cm y 7 cm de concreto, directo sobre el piso apisonado. Son 4 rollos y medio de 0,80 × 16 m. Dentro del parqueadero hay que dejar libre ese paso. Al centro y a los lados, tierra apisonada</td></tr>
                    <tr><td>Zona de parqueo</td><td>9 × 5 m en geocelda de 7 cm llena de triturado de 3/4, sin concreto, con 8 % de caída. Debajo va geotextil sobre el piso apisonado. Son 2 secciones de 3 × 9 m; la tira que sobra cubre la bahía. En el 3D se ven las celdas; en la obra quedan tapadas por 2 cm de triturado</td></tr>
                    <tr><td>Topes</td><td>Cuatro de 1,50 m por el borde de afuera, para que ningún carro se pase al talud</td></tr>
                    <tr><td>Reversa</td><td>Bahía de 3,6 × 2 m a la entrada. Una camioneta de 4,70 m da la vuelta con cuatro cambios de sentido, con la zona vacía. Con otro carro parqueado hay que salir en reversa</td></tr>
                    <tr><td>Paso de agua</td><td>Un tubo de 8 pulgadas y 6 m por el fondo del cauce y otro igual 60 cm más arriba, como rebose por si el de abajo se tapa. Encima, tierra compactada, recebo y la huella encima. La vía queda 1,9 m sobre el fondo. Piedra de la finca, acomodada a la salida, para que el relleno no caiga sobre el puente</td></tr>
                    <tr><td>Agua que pasa</td><td>Unos 80 L/s por el tubo de abajo; el rebose lleva otro tanto. Alcanza para media hectárea de ladera con un aguacero fuerte. Falta saber cuánta finca le cae al cauce</td></tr>
                    <tr><td>Tierra</td><td>Una pajarita de la zona, 9 horas, para la vía, la zona de parqueo y la explanada de la cabaña. También abre la caja de las huellas y riega el relleno por capas; a mano solo se afina. Corte de 67 m³ y relleno de 55 m³, y unos 7 m³ más en la cabaña: casi toda la tierra que sale se usa en el relleno. Corte máximo de 2,2 m, arriba de la zona de parqueo</td></tr>
                    <tr><td>Qué tan cerca queda</td><td>Entre 7 y 8 m más abajo que el patio. Hoy, desde el parqueadero, son 14 m. Quedan unos 14 m de sendero hasta la placa huella de la casa, en vez de 66</td></tr>
                    <tr><td>Sendero</td><td>La obra ocupa 26 m. La vía hace de paso y se rehacen unos 10 m para volver a unirlo</td></tr>
                </tbody></table>
                <Via />
                <p className="dnp-status">Taludes supuestos: corte 0,5H:1V, en suelo firme, y relleno 1,5H:1V. Las alturas salen de fotos: hay que confirmarlas con nivel antes de empezar. El fondo del cauce es supuesto. Junto al cauce, el corte llega hasta el lindero.</p>
            </section>}
            {g != null && obra === 'traslado' && <section className="dnp dnt" aria-label="Traslado de la cubierta del parqueadero">
                <div className="dnp-head"><h2>Traslado de la cubierta del parqueadero</h2><span className="dnt-tag">Prediseño</span></div>
                <p className="dnp-status">La estructura metálica del parqueadero de hoy se levanta, se sube a la nueva zona de parqueo y se vuelve a soldar, con polisombra nueva. Va junto con la vía: hoy la estructura queda sobre su recorrido. No se compra tubo.</p>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" onClick={() => mirar(VISTA_Q)}>Ver desde afuera</button><button type="button" onClick={() => mirar(VISTA_Q2)}>Ver la entrada</button></div>
                <Tabla p={empalmes[8]} />
                <h3 className="dnp-h3">Diseño</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Estructura</td><td>La de hoy. En la foto se ven tres marcos de dos postes con su viga, de unos 5 m, y un paral suelto. Medidas por confirmar</td></tr>
                    <tr><td>Desmonte</td><td>Se corta a ras de piso y se separan vigas y postes, para subirlos a mano</td></tr>
                    <tr><td>Pies</td><td>El paral suelto, de unos 2,70 m, se corta en seis pedazos de 45 cm. Reemplazan lo que queda enterrado, y la soldadura queda dentro del concreto</td></tr>
                    <tr><td>Sitio</td><td>Zona de parqueo de 9 × 5 m. Marcos cada 3,95 m, con los postes en el borde, sin tapar la bahía de reversa</td></tr>
                    <tr><td>Dados</td><td>Seis, redondos, de 35 cm × 70 cm: 60 enterrados y 10 por encima del piso. Pesan unos 950 kg entre todos, contra el viento que levanta la tela. Concreto con 40 % de piedra de la finca</td></tr>
                    <tr><td>Polisombra</td><td>Negra del 80 %, rollo de 4 × 10 m: dos tiras de 5 m, que se unen sobre el marco del centro. Cubre 8 × 5 m, sin sobrantes. Para quedar a la sombra, los carros se parquean 1 m antes del fondo. Se amarra con alambre</td></tr>
                    <tr><td>Entrada</td><td>Un carro pasa a unos 30 cm del poste de abajo</td></tr>
                </tbody></table>
                <h3 className="dnp-h3">Planta y marco</h3>
                <Traslado />
                <p className="dnp-status">Hay que hacerlo antes de fundir las huellas del parqueadero de hoy, y poner los dados cuando la zona de parqueo ya esté nivelada. Falta medir postes y vigas, y ver si el óxido deja reutilizarlos. En el lado del relleno, el dado debe llegar a suelo firme. El valor supone que el maestro suelda con su equipo, que hay corriente en el sitio y que se trabaja un día completo. Las soldaduras se retocan con anticorrosivo. Los materiales van en el mismo viaje de la vía.</p>
            </section>}
            {g != null && obra === 'portada' && <section className="dnp dnt" aria-label="Portada del parqueadero">
                <div className="dnp-head"><h2>Portada en la entrada del parqueadero</h2><span className="dnt-tag">Prediseño</span></div>
                <p className="dnp-status">El portón de hoy y sus postes se quedan, pintados de gris oscuro. Lo nuevo es un pórtico liviano con el nombre de la reserva. Las huellas de la vía nueva arrancan justo aquí; se ven en el 3D, pero su costo va aparte, en Vía y parqueo.</p>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" onClick={() => mirar(VISTA_PO)}>Ver de frente</button><button type="button" onClick={() => mirar(VISTA_PO2)}>Ver de lado</button></div>
                <Tabla p={empalmes[3]} />
                <h3 className="dnp-h3">Diseño</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Portón</td><td>Se reutiliza completo: hojas, bisagras y postes. Solo se lija y se pinta</td></tr>
                    <tr><td>Parales</td><td>Dos de 3 m en tubo de 100 × 100 mm, que salen de un solo tubo de 6 m. Van por fuera de los postes de hoy, sobre dados de concreto de 30 cm</td></tr>
                    <tr><td>Aviso</td><td>4,88 × 0,45 m, en placa de fibrocemento pintada, entre dos tubos enteros de 6 m. El nombre va pintado con plantilla, en letras de 24 cm</td></tr>
                    <tr><td>Altura</td><td>3,30 m libres por debajo del aviso. Pasan camionetas; un camión o una volqueta, no siempre. Si se hace la vía, la pajarita debe entrar antes de montarla</td></tr>
                    <tr><td>Cimientos</td><td>Uno por paral, de 0,80 × 0,70 × 0,90 m, en concreto con 40 % de piedra</td></tr>
                </tbody></table>
                <h3 className="dnp-h3">Vista de frente</h3>
                <Portada />
                <h3 className="dnp-h3">Piezas</h3>
                <Piezas k={estructuraP()} />
                <p className="dnp-status">Predimensionamiento con viento supuesto de 0,80 kN/m². "Trabaja al" es la demanda sobre la resistencia de la pieza. Falta medir en el sitio el ancho del portón y revisar que sus postes estén firmes.</p>
            </section>}
            {g != null && obra === 'cabana' && <section className="dnp dnt" aria-label="Cabaña del cuidador">
                <div className="dnp-head"><h2>Cabaña de abajo, 4,88 × 3,66 m</h2><span className="dnt-tag">Prediseño</span></div>
                <p className="dnp-status">Con la forma de la foto: la A con frente de vidrio, la caja con mirador, la escalera por fuera y el deck. Adentro caben tres personas, en 17,9 m². Queda en la marca nueva, en la parte casi plana, sobre columnas cortas y sin aplanar. Se corrió 80 cm para no tocar el corte de la zona de parqueo.</p>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" onClick={() => { elegir('cabana', 'completa'); mirar(VISTA_C) }}>Ver frente</button><button type="button" onClick={() => { elegir('cabana', 'abierta'); mirar(VISTA_C2) }}>Ver adentro</button><button type="button" onClick={() => { elegir('cabana', 'abierta'); mirar(VISTA_C7) }}>Ver cuartos</button><button type="button" onClick={() => { elegir('cabana', 'completa'); mirar(VISTA_C6) }}>Ver alero</button><button type="button" onClick={() => { elegir('cabana', 'completa'); mirar(VISTA_C3) }}>Ver por atrás</button><button type="button" onClick={() => { elegir('cabana', 'completa'); mirar(VISTA_C4) }}>Ver estructura</button><button type="button" onClick={() => { elegir('cabana', 'completa'); mirar(VISTA_C5) }}>Ver tanques</button></div>
                <div className="diseno-compara" role="group" aria-label="Qué ver de la cabaña" style={{ margin: '14px 0' }}><button type="button" aria-pressed={!taller} onClick={() => setTaller(false)}>Presupuesto y diseño</button><button type="button" aria-pressed={taller} onClick={() => setTaller(true)}>Para el maestro</button></div>
                {taller ? <Taller /> : <>
                <Tabla p={empalmes[10]} />
                <Cabana />
                <h3 className="dnp-h3">Diseño</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Cuartos</td><td>Dos cuartos cerrados: el de la pareja, de 2,38 × 2,00 m con cama de 1,40, y el del hijo, de 2,38 × 1,47 con cama de 80 cm. Cada uno con clóset bajo donde cae el techo, puerta y ventana que abre</td></tr>
                    <tr><td>Puertas de adentro</td><td>Tres de Homecenter, en triplex de 70 × 200 cm, pintadas de verde como la de entrada: dos en los cuartos y una en el baño. Corren por fuera del cuarto, porque al abrir hacia adentro pegarían con las camas</td></tr>
                    <tr><td>Baño</td><td>1,22 × 1,83 m, con ducha, sanitario, lavamanos y ventana alta</td></tr>
                    <tr><td>Cocina y mesa</td><td>Mesón de 1,75 m con lavaplatos y estufa, pegado al baño para que toda el agua quede en un solo muro. Mesa para tres</td></tr>
                    <tr><td>Deck</td><td>4,88 × 1,22 m, a todo lo ancho, con el marco metálico adelante y baranda de barrotes cada 12 cm, por el niño</td></tr>
                    <tr><td>Pasillo de atrás</td><td>4,88 × 0,61 m, a todo lo largo de la entrada. Va sobre las mismas viguetas del piso, que se alargan 61 cm. No lleva baranda porque queda a menos de 50 cm del terreno</td></tr>
                    <tr><td>Mirador</td><td>2,44 × 3,66 m sobre la caja, con baranda. Se sube por fuera: 11 pasos de 22,5 cm y 75 cm de ancho</td></tr>
                    <tr><td>Entrada</td><td>Por el pasillo de atrás, por el lado alto, con un solo escalón. El sendero pasa a menos de 2 m</td></tr>
                    <tr><td>Agua</td><td>Dos tanques de 500 litros bajo la terraza, entre sus columnas, sobre una base de concreto propia. Se llenan de la subida de agua de la casa y bajan solos a la cabaña por tubo de 1 pulgada: 3,50 m de altura hasta la ducha. Es una presión suave</td></tr>
                    <tr><td>Aguas negras</td><td>Al foso séptico de la casa, en tubo de 4 pulgadas. Baja solo si el tubo de entrada del foso está al menos 40 cm por debajo del piso de la cabaña. Falta medirlo</td></tr>
                    <tr><td>Módulo</td><td>De la placa de 1,22 × 2,44 m salen el piso (6), el deck (2) y el mirador (3), sin cortar. Una partida en dos tiras da el pasillo. Otra da los 10 peldaños y el descanso</td></tr>
                    <tr><td>Techo</td><td>Teja verde Ruralita en la A, que sale 60 cm sobre el deck, y entre la A y el mirador. El mirador es el techo de la caja: cae 7 cm hacia el frente, a una canal con bajante en la esquina de la escalera, y lleva las juntas selladas. Debajo de la teja va aislante térmico</td></tr>
                    <tr><td>Alero</td><td>Forrado por debajo con placa de fibrocemento de veta de madera, pintada color madera, y una tira de luz cálida por el borde. No le entra comején, no se pudre con la humedad y es el mismo material de los muros</td></tr>
                    <tr><td>Luz</td><td>Acometida enterrada desde la casa, en tubo de 3/4 con tres hilos 10 AWG, hasta 33 m de recorrido</td></tr>
                    <tr><td>Muros</td><td>Dobles, en Superboard o Eterboard: 8 mm por fuera y 6 mm por dentro, sobre bastidor de tubo de 50 mm. Quedan de 6,4 cm, con cámara de aire. Las divisiones llevan 6 mm por las dos caras y la pared inclinada, teja por fuera y 6 mm por dentro</td></tr>
                    <tr><td>Placas</td><td>Piso, deck, pasillo, mirador y peldaños en Superboard o Eterboard de 20 mm, con apoyo cada 61 cm</td></tr>
                    <tr><td>Fachadas</td><td>En el crema de la casa, con la estructura gris oscuro. El frente de la A, las ventanas y la corrediza van en policarbonato gris: deja pasar luz, pero no se ve a través</td></tr>
                    <tr><td>Ventanas</td><td>Las cuatro abren y llevan angeo. La de la cocina abre hacia adentro, por la escalera. La corrediza lleva cerradura con llave, y sobre ventanas y puerta van remates de lámina</td></tr>
                    <tr><td>Estructura</td><td>La A y la caja en tubo de 70 × 70 mm: de cada tubo salen dos patas de la A. Viguetas cada 61 cm; la del centro es de 2 mm porque carga la división de los cuartos. Calculada con 200 kg/m² adentro y 250 en deck y mirador</td></tr>
                    <tr><td>Cimientos</td><td>Seis pilotes de 30 cm y 1,50 m, hechos a mano y sin vigas de amarre. Son más cortos que antes porque el terreno es casi plano</td></tr>
                    <tr><td>Vecino</td><td>La A queda del lado del lindero, a unos 2,40 m y sin ventana hacia allá, y el mirador a más de 4,50 m. Por eso está al revés de la foto</td></tr>
                </tbody></table>
                <h3 className="dnp-h3">Piezas</h3>
                <Piezas k={conDespiece(cabana())} />
                <p className="dnp-status">Es un predimensionamiento. Falta medir en sitio la pendiente y la distancia al lindero, ubicar y medir el foso séptico, medir el recorrido de la luz, y revisar viento, sismo, uniones y el empuje de la ladera.</p></>}
            </section>}
            {g != null && obra === 'caja' && <section className="dnp dnt" aria-label="Cabaña de arriba, para evaluar">
                <div className="dnp-head"><h2>Cabaña de arriba, 7,32 × 4,88 m</h2><span className="dnt-tag">Para evaluar</span></div>
                <p className="dnp-status">La idea de la foto, optimizada para que cueste menos y con los colores de la casa: muros crema, teja y puerta verdes, acero oscuro. Es una de las dos opciones de cabaña: en el presupuesto se suma esta o la de abajo, nunca las dos.</p>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" onClick={() => { elegir('caja', 'completa'); mirar(VISTA_J) }}>Ver frente</button><button type="button" onClick={() => { elegir('caja', 'abierta'); mirar(VISTA_J2) }}>Ver adentro</button><button type="button" onClick={() => { elegir('caja', 'completa'); mirar(VISTA_J3) }}>Ver por atrás</button><button type="button" onClick={() => { elegir('caja', 'completa'); mirar(VISTA_J4) }}>Ver desde la galería</button></div>
                <Tabla p={empalmes[13]} />
                <CajaD />
                <h3 className="dnp-h3">Diseño optimizado</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Tamaño</td><td>26,8 m² cerrados y 8,9 de galería cubierta. Tres placas de largo por dos de fondo: el piso sale en 12 placas enteras, sin recortes</td></tr>
                    <tr><td>Adentro</td><td>Un solo espacio con cocina, mesa para dos, sofá cama y cama doble. El baño y el clóset van atrás</td></tr>
                    <tr><td>Columnas</td><td>Ocho, metidas 1,22 m bajo la galería. Así las de adelante bajan a {num1(Math.min(...ALTO_COL[1]))} a {num1(Math.max(...ALTO_COL[1]))} m y las viguetas trabajan con menos luz. Adelante en tubo de 100 × 100 × 2 mm y atrás de 70 × 70 × 1,5</td></tr>
                    <tr><td>Piso</td><td>Trece viguetas C 150 × 50 cada 61 cm, una por perfil de 6 m, sobre dos vigas dobles C 150 × 50 × 2. Las siete que cargan los parales de la baranda van de 2 mm y las demás de 1,5</td></tr>
                    <tr><td>Techo</td><td>Una sola agua en teja verde, con 12 % de caída hacia atrás y canal. El marco de lámina doblada la tapa por el frente y los lados</td></tr>
                    <tr><td>Ventanas</td><td>En policarbonato gris, de 2,10 m de alto: todas salen de una lámina. Corrediza, vidrio fijo, ventana en cinta y una angosta</td></tr>
                    <tr><td>Muros</td><td>Dobles: 8 mm por fuera y 6 por dentro. Los costados de la galería van en color madera, con pintura</td></tr>
                    <tr><td>Lindero</td><td>La esquina más cercana queda a {num1(AL_LINDERO_J)} m</td></tr>
                    <tr><td>Agua</td><td>Baja sola desde los tanques de arriba: no lleva tanques propios. El desagüe se supuso hasta una caja de la casa, a unos 15 m</td></tr>
                </tbody></table>
                <h3 className="dnp-h3">Trabajo de las piezas</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Viguetas de piso</td><td>81 % en el voladizo de la galería, y 93 % en las que además reciben el empuje de la baranda</td></tr><tr><td>Vigas dobles</td><td>89 %</td></tr><tr><td>Vigas del techo, C 150 × 50 × 1,5</td><td>86 %</td></tr><tr><td>Correas</td><td>87 %</td></tr>
                </tbody></table>
                <p className="dnp-status">Predimensionamiento con carga viva de 1,8 kN/m² adentro y 3,5 en la galería. Faltan viento, sismo, uniones y suelo; medir la pendiente y el lindero; y confirmar los árboles: en el modelo hay dos en el sitio.</p>
            </section>}
            {g != null && obra === 'tanque' && <section className="dnp dnt" aria-label="Tanque australiano de reserva de agua">
                <div className="dnp-head"><h2>Tanque australiano de reserva, 12.000 litros</h2><span className="dnt-tag">Prediseño</span></div>
                <p className="dnp-status">Justo abajo de los tanques de arriba. Se llena solo desde ellos y baja solo a la casa, sin bomba. Lámina corrugada galvanizada por fuera y geomembrana por dentro.</p>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" onClick={() => { elegir('tanque', 'completa'); mirar(VISTA_TA) }}>Ver desde abajo</button><button type="button" onClick={() => { elegir('tanque', 'abierta'); mirar(VISTA_TA2) }}>Ver sin la tapa</button><button type="button" onClick={() => { elegir('tanque', 'completa'); mirar(VISTA_TA3) }}>Ver desde arriba</button></div>
                <Tabla p={empalmes[12]} />
                <h3 className="dnp-h3">Corte del terreno</h3>
                <CorteT />
                <h3 className="dnp-h3">Diseño</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Tanque</td><td>3,73 m de diámetro y 1,10 m de alto, un anillo, según la cotización CR-000255. Lámina calibre 18 y geomembrana HDPE calibre 40. Llegan por piezas y se arman con tornillos en el sitio. Con esas medidas caben 12.000 litros llenos hasta el borde, y unos 10.900 con el agua a 1 m</td></tr>
                    <tr><td>Sitio</td><td>A unos {num1(DISTANCIA)} m de los tanques de arriba y a {num1(AL_LINDERO)} m del lindero</td></tr>
                    <tr><td>Plano</td><td>Redondo, de 4,53 m: el tanque y 40 cm de paso, lo justo para apretar los tornillos. Todo en corte, unos {Math.round(CORTE_V)} m³, porque lleno y con la placa pesa unas 15 toneladas y no puede quedar sobre relleno. El corte de atrás llega a {num1(CORTE_MAX)} m y sigue inclinado</td></tr>
                    <tr><td>Placa</td><td>De concreto, redonda, de 3,90 m de diámetro y 7 cm, con una malla electrosoldada de 4 mm partida en dos. Va sobre el piso apisonado y se afina bien lisa. Encima, geotextil para cuidar la geomembrana. Son 0,85 m³ de concreto</td></tr>
                    <tr><td>Llenado</td><td>Tubo de 1 pulgada desde los tanques de arriba, con registro y flotador: cuando se llena, se cierra solo</td></tr>
                    <tr><td>Salida</td><td>Tubo de 1 pulgada, con registro y cheque, unido a la tubería que baja a la casa</td></tr>
                    <tr><td>Rebose</td><td>Tubo de 2 pulgadas que recibe también el desagüe, y suelta el agua sobre piedra, lejos del plano</td></tr>
                    <tr><td>Tapa</td><td>Polisombra del 80 % doble, amarrada al borde: menos algas, hojas y zancudos. No aguanta el peso de una persona</td></tr>
                </tbody></table>
                <h3 className="dnp-h3">Planta</h3>
                <PlantaT />
                <p className="dnp-status">Falta medir en sitio la pendiente, por dónde baja hoy la tubería a la casa y el camino para subir las láminas. La tierra del corte se riega en capas delgadas, lejos del borde de abajo del plano, para que no ruede hacia la casa. El agua guardada así no es para tomar sin tratarla.</p>
            </section>}
            {g != null && obra === 'malla' && <section className="dnp dnt" aria-label="Malla eslabonada sobre el camino">
                <div className="dnp-head"><h2>Cerramiento en malla eslabonada sobre el camino, 72 m</h2><span className="dnt-tag">Prediseño</span></div>
                <p className="dnp-status">Como la foto: parales de tubo, malla alta, tubo arriba y brazos inclinados con púas. Reemplaza la cerca de hoy en el mismo sitio, en todo el lindero que da sobre el camino. No pisa el camino ni la placa.</p>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" onClick={() => mirar(VISTA_M2)}>Ver el frente</button><button type="button" onClick={() => mirar(VISTA_M)}>Ver la curva</button><button type="button" onClick={() => mirar(VISTA_M3)}>En el cauce</button></div>
                <Tabla p={empalmes[11]} />
                <h3 className="dnp-h3">Perfil visto desde el camino</h3>
                <PerfilM />
                <h3 className="dnp-h3">Diseño</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Tramos</td><td>53 m de la columna del portón de arriba al portón del parqueadero, y 18 m de ahí al final del lote. Son medidas por el terreno y sin los portones</td></tr>
                    <tr><td>Altura</td><td>1,80 m de malla, y unos 2,10 m con los brazos</td></tr>
                    <tr><td>Parales</td><td>27 en tubo galvanizado de 1-1/2, cada 3 m o menos, de 2,40 m: 1,80 por encima y 60 cm fundidos en un hueco de 20 cm; en las cuatro puntas, de 30 cm</td></tr>
                    <tr><td>Brazos</td><td>40 cm del mismo tubo, a 45° hacia el camino. Se sueldan en el taller, antes de plantar. De cada tubo de 6 m salen dos parales y tres brazos</td></tr>
                    <tr><td>Tubo de arriba</td><td>Galvanizado de 1 pulgada, de paral a paral, con un perno en cada uno. Sostiene la malla y reparte el templado, por eso no lleva tornapuntas</td></tr>
                    <tr><td>Malla</td><td>Eslabonada, galvanizada, calibre 12. Ocho rollos de 1,80 × 10 m, tejidos uno con otro. Abajo, un alambre templado</td></tr>
                    <tr><td>Púas</td><td>Dos hilos sobre los brazos, con el mismo alambre de púas de la cerca de hoy</td></tr>
                    <tr><td>Cerca de hoy</td><td>Se retiran los postes de ese frente. El alambre de púas se suelta con cuidado para volverlo a usar</td></tr>
                    <tr><td>Curva de arriba</td><td>Sigue la cerca corrida, detrás del bordillo del empalme. Si el empalme no se hace, va por la cerca de hoy</td></tr>
                    <tr><td>Cauce</td><td>Ahí la malla no se amarra abajo, para que ceda si baja agua con ramas</td></tr>
                </tbody></table>
                <h3 className="dnp-h3">Cómo va</h3>
                <DetalleM />
                <h3 className="dnp-h3">Piezas</h3>
                <Piezas k={estructuraM()} />
                <p className="dnp-status">Con viento supuesto de 0,40 kN/m² los parales trabajan cerca del 75 %, con la malla limpia. Si se deja cubrir de enredaderas, no aguantan. El largo sale del modelo: falta medirlo en sitio. Si son 70 m o menos, alcanza con siete rollos.</p>
            </section>}
            {g != null && obra === 'lindero' && <section className="dnp dnt" aria-label="Lindero en teja verde">
                <div className="dnp-head"><h2>Lindero en teja verde, 14,4 m</h2><span className="dnt-tag">Prediseño</span></div>
                <p className="dnp-status">Teja plástica verde, parada, sobre dos tubos livianos amarrados con alambre a los postes de concreto de hoy. Sin soldadura, sin perforar los postes y sin cimientos nuevos.</p>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" onClick={() => mirar(VISTA_L)}>Ver todo</button><button type="button" onClick={() => mirar(VISTA_L3)}>Junto a la carpa</button></div>
                <Tabla p={empalmes[7]} />
                <h3 className="dnp-h3">Diseño</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Tramo</td><td>De la parte de arriba, junto a la carpa y el asador, hasta el poste que queda al frente de donde empieza la terraza: 14,4 m en planta y 17,2 m por el terreno. Pasa por fuera del patio, del asador y del murete</td></tr>
                    <tr><td>Teja</td><td>Ruralita Perfil 3 verde, de Tus Techos, de 2,11 × 0,80 m. Montando una onda quedan 72 cm útiles: 20 tejas, enteras en lo plano y con el pie cortado al sesgo en la pendiente</td></tr>
                    <tr><td>Rieles</td><td>Dos hileras de tubo de 50 × 25 × 1,1 mm, a 70 y 150 cm del piso, con los 50 mm contra el viento. Tubos enteros de 6 m, traslapados 20 cm y amarrados con alambre, sin soldar</td></tr>
                    <tr><td>Amarre</td><td>Doble vuelta de alambre galvanizado calibre 12 en cada cruce</td></tr>
                    <tr><td>Postes</td><td>Los de hoy, sin alargues. Se supone uno cada 2,40 m y 1,55 m por encima del piso</td></tr>
                    <tr><td>Tornillos</td><td>En cada riel, uno por traslapo, que coge las dos tejas, y uno al centro. Las puntas se amarran con alambre</td></tr>
                    <tr><td>Altura</td><td>2,16 m desde el piso en lo plano: tapa a una persona de pie. En la pendiente, la esquina más baja queda en 1,57 m, y menos en los últimos 2 m, junto al talud</td></tr>
                </tbody></table>
                <h3 className="dnp-h3">Alzado desde la casa</h3>
                <Alzado />
                <h3 className="dnp-h3">Cómo se corta y se amarra</h3>
                <Lindero />
                <h3 className="dnp-h3">Piezas</h3>
                <Piezas k={estructuraL()} />
                <p className="dnp-status">El peso no manda, manda el viento. Con 0,40 kN/m² supuestos, cerca de 80 km/h, los rieles trabajan al 95 % y no admiten postes más separados y cada poste recibe 2,2 kN·m en la base. Los postes son lo crítico y falta comprobarlos: cada uno debe aguantar 150 kg halados de lado desde arriba, sin moverse ni fisurarse. El que no aguante necesita un pie de amigo, que no está en el presupuesto. Los 66 cm de arriba quedan libres: con viento fuerte la punta se mueve cerca de 15 cm, calculado con teja de 1,8 mm. Falta medir la separación y el alto reales de los postes, y los últimos 2 m junto al talud.</p>
            </section>}
            {g != null && obra === 'piscina' && <section className="dnp dnt" aria-label="Cubierta de la piscina">
                <div className="dnp-head"><h2>Cubierta de la piscina, 2,95 × 6,30 m</h2><span className="dnt-tag">Prediseño</span></div>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" aria-pressed={opcion === 'completa'} onClick={() => elegir('piscina', 'completa')}>Completa</button><button type="button" aria-pressed={opcion !== 'completa'} onClick={() => elegir('piscina', 'estructura')}>Solo estructura</button></div>
                <Tabla p={empalmes[4]} />
                <h3 className="dnp-h3">Diseño</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Tamaño</td><td>2,95 m de ancho × 6,30 m a lo largo de la piscina: {num(MEDIDAS_P.area)} m²</td></tr>
                    <tr><td>Voladizos</td><td>2,20 m hacia la piscina y solo 75 cm hacia el valle, contados desde las columnas. Cubre toda la franja de las sillas y 80 cm de agua</td></tr>
                    <tr><td>Cubierta</td><td>Policarbonato gris de 6 mm: una lámina de 2,10 × 5,90 m partida en dos y otra de 2,10 × 2,95 m. Sin sobrantes</td></tr>
                    <tr><td>Agua</td><td>Cae 5 % hacia el valle y sale por fuera de la baranda. No lleva canal ni bajante</td></tr>
                    <tr><td>Altura libre</td><td>{num(MEDIDAS_P.libre)} m bajo el marco y 2,40 m bajo los brazos, en el lado de la baranda</td></tr>
                    <tr><td>Apoyos</td><td>Tres, sobre la placa de la piscina: dos junto a la baranda y el tercero en la esquina del lindero, entre la piscina y el muro blanco</td></tr>
                    <tr><td>Columnas</td><td>Tubo 100 × 100 × 2,5 mm: cuatro piezas de 3 m, exactas en dos tubos. Solo la del lado libre es doble</td></tr>
                    <tr><td>Brazos</td><td>Dos brazos dobles C 150 × 50 × 1,5 mm: cuatro piezas de 2,95 m, exactas en dos perfiles</td></tr>
                    <tr><td>Correas</td><td>Seis tubos 50 × 50 × 2 mm de 6 m, enteros, cada 58 cm</td></tr>
                    <tr><td>Anclaje</td><td>Las dos bases junto a la baranda, con pernos pasantes de 1/2 y contraplatina. El tercer paral, con cuñas. Hay que medir el espesor de la placa</td></tr>
                    <tr><td>Marco</td><td>Lámina galvanizada calibre 22, doblada en C y pintada de gris oscuro: 30,5 cm a la vista y pestañas de 5 cm, por los cuatro lados. Son ocho tiras de 2,44 m; de tres láminas salen nueve. Del lado del valle la pestaña de abajo es de 2 cm, para que salga el agua</td></tr>
                </tbody></table>
                <p className="dnp-status">Las medidas salen del modelo: hay que confirmarlas en el sitio. Perfiles tentativos; el cálculo va en la etapa de estructura.</p>
            </section>}
            {g != null && obra === 'pergola' && <section className="dnp dnt" aria-label="Pérgola">
                <div className="dnp-head"><h2>Pérgola pegada a la casa, 4,20 × 5 m</h2><span className="dnt-tag">Prediseño</span></div>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" aria-pressed={opcion === 'completa'} onClick={() => elegir('pergola', 'completa')}>Completa</button><button type="button" aria-pressed={opcion !== 'completa'} onClick={() => elegir('pergola', 'estructura')}>Solo estructura</button></div>
                <Tabla p={empalmes[5]} />
                <h3 className="dnp-h3">Diseño</h3>
                <table className="dnt-tabla dnt-dos"><tbody>
                    <tr><td>Tamaño</td><td>Un solo rectángulo de 4,20 m de ancho × 5,00 m hacia afuera: {num(MEDIDAS.area)} m²</td></tr>
                    <tr><td>Apoyos</td><td>En la casa, debajo del balcón. Afuera, solo dos columnas a {num(MEDIDAS.columna)} m del muro y 35 cm adentro de cada lado. Las vigas pasan por encima del cabezal y vuelan 75 cm</td></tr>
                    <tr><td>Altura libre</td><td>{num(MEDIDAS.frente)} m sobre el patio y {num(MEDIDAS.atras)} m sobre el andén, medida bajo el marco. El cabezal queda 13 cm más abajo, a 75 cm del borde</td></tr>
                    <tr><td>Marco</td><td>Horizontal, de 40 cm de alto, por los tres lados que se ven. Tapa la caída del 5 %. Lámina galvanizada calibre 22 doblada en C, con pestañas de 5 cm: seis tiras de 2,44 m, exactas en tres láminas</td></tr>
                    <tr><td>Amarre a la casa</td><td>El muro es de bloque. Ocho pernos pasantes de 1/2 con platina por fuera y por dentro, y las celdas de cada perno rellenas de mortero. El perfil contra el muro pasa entero sobre la puerta de la Habitación 4</td></tr>
                    <tr><td>Agua</td><td>Cae 5 % hacia afuera y sale por debajo del marco, al borde del patio. No lleva canal ni bajante, igual que la piscina</td></tr>
                </tbody></table>
                <h3 className="dnp-h3">Piezas</h3>
                <Piezas k={estructura()} />
                <p className="dnp-status">Predimensionamiento: muerta 0,12 kN/m², viva 0,50 kN/m² y succión de viento 0,80 kN/m² supuesta. "Trabaja al" es la demanda sobre la resistencia de la pieza más exigida. Las tres vigas son sencillas. Falta destapar un punto del muro para ver el ancho del bloque. Faltan las uniones y las medidas tomadas en el sitio.</p>
            </section>}
            {g != null && obra === 'terraza' && (() => { const k = terraza(); return <section className="dnp dnt" aria-label="Terraza">
                <div className="dnp-head"><h2>Terraza de 4,88 × 2,44 m</h2><span className="dnt-tag">Prediseño</span></div>
                <div className="dns-nivel" style={{ margin: '12px 0' }}><button type="button" aria-pressed={opcion === 'completa'} onClick={() => elegir('terraza', 'completa')}>Completa</button><button type="button" aria-pressed={opcion !== 'completa'} onClick={() => elegir('terraza', 'estructura')}>Solo estructura</button><button type="button" onClick={() => { elegir('terraza', 'estructura'); mirar(VISTA_S) }}>Ver soporte de cerca</button></div>
                <Tabla p={empalmes[6]} />
                <h3 className="dnp-h3">Diseño</h3>
                <table className="dnt-tabla dnt-dos"><tbody><tr><td>Tamaño</td><td>4,88 × 2,44 m: 11,9 m², a 70 cm sobre la placa huella del patio</td></tr><tr><td>Piso</td><td>Cuatro placas de fibrocemento de 20 mm, enteras. Sin cortes ni sobrantes</td></tr><tr><td>Pilotes</td><td>Cuatro de 30 cm × 2,50 m, excavados a mano, sin vigas de amarre</td></tr><tr><td>Columnas</td><td>Cuatro de 100 × 100 × 2 mm, con platina abajo y otra arriba, donde se asienta la viga. Las de arriba van atornilladas a la viga, sin empotrar</td></tr><tr><td>Tornapuntas</td><td>Una a 45° en cada columna de abajo, hacia adentro, de 1,20 m. Acortan la luz de la viga y traban la terraza a lo largo</td></tr><tr><td>Riostras</td><td>Una diagonal por pórtico, del pie de la columna de abajo a la cabeza de la de arriba</td></tr><tr><td>Vigas</td><td>Dos vigas de 4,80 m. C 150 × 50 × 1,5 mm: doble, soldada en cajón, la de arriba, y sencilla la de abajo, que lleva tornapuntas</td></tr><tr><td>Correas</td><td>Ocho C 100 × 50 × 1,5 mm galvanizadas y una hecha con el sobrante del tubo de las columnas, cada 61 cm. Ocho travesaños en la junta larga</td></tr><tr><td>Baranda</td><td>En los tres lados que dan a la ladera: postes cada 1,22 m, pasamanos de 40 × 40 mm y 72 barrotes, con 10 cm libres</td></tr></tbody></table>
                <h3 className="dnp-h3">Piezas</h3>
                <Piezas k={k} />
                <p className="dnp-status">Predimensionamiento de la estructura: viva 5,0 kN/m², muerta 0,8 kN/m², combinación 1,2D + 1,6L. La placa de piso con apoyos cada 61 cm llega a 200 kg/m² según la tabla de Eterboard: unas 2,4 toneladas repartidas. Baranda con empuje supuesto de 0,75 kN/m. "Trabaja al" es la demanda sobre la resistencia de la pieza más exigida. Las columnas, los pilotes y las riostras vienen de la revisión de la terraza de 6,10 m, con más área y 10 kN de empuje horizontal supuesto. Cada pilote recibe unos 17 kN; a 2,50 m aguanta con suelo supuesto de 40 kPa. Faltan el cálculo de viento y sismo, el empuje de la ladera sobre los pilotes y uniones. No incluye los dos escalones de piedra.</p>
            </section> })()}
            <div id="presupuesto" style={{ marginTop: 26 }}><Presupuestos store={proyectos} /></div>
            <section className="dnp" style={{ marginTop: 22 }} aria-label="Sitios marcados">
                <div className="dnp-head"><h2>Sitios marcados</h2></div>
                <p className={`dnp-status is-${status}`} role="status">{status === 'error' ? 'No se pudo guardar. Revisa la conexión y vuelve a intentarlo.' : !ready ? 'Abriendo…' : status === 'saving' ? 'Guardando…' : `Guardado ${store.where}. Las medidas salen del modelo y son aproximadas.`}</p>
                {ready && !list.length && <p className="dnp-empty">Todavía no has marcado nada.</p>}
                <ul className="dns-list">{list.map((m, i) => <li key={m.id} id={'dns-' + m.id} className={open === m.id ? 'is-open' : ''}>
                    <div className="dns-top"><span>{i + 1}</span><div><b>{m.lugar || place(m)}</b><small>{size(m)}</small></div></div>
                    <label className="dnp-field">Qué quieres aquí<textarea id={'dns-nota-' + m.id} rows={3} maxLength={1500} value={m.nota || ''} onChange={e => note(m.id, e.target.value)} /></label>
                    {asking === m.id ? <div className="dnp-ask"><span>¿Quitar este sitio?</span><button type="button" onClick={() => drop(m.id)}>Sí, quitar</button><button type="button" onClick={() => setAsking(null)}>Cancelar</button></div>
                        : <div className="dns-acts"><button type="button" onClick={() => see(m)}>Ver en el 3D</button><button type="button" className="is-danger" onClick={() => setAsking(m.id)}>Quitar</button></div>}
                </li>)}</ul>
            </section>
        </div>
    )
}

// Las etiquetas van dentro del marco del 3D, encima del dibujo
function Lienzo({ vista, onView, onScene, onTap, onFrame, overlay }) {
    const box = useRef(null), ctl = useRef(null), [modo, setModo] = useState('mover'), [marco, setMarco] = useState(null)
    // un dedo o el botón izquierdo hacen lo del botón escogido; dos dedos o el botón derecho, lo otro
    const poner = (m) => { const c = ctl.current, mv = m === 'mover'; setModo(m); if (c) { c.mouseButtons = { LEFT: mv ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: mv ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN }; c.touches = { ONE: mv ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE, TWO: mv ? THREE.TOUCH.DOLLY_ROTATE : THREE.TOUCH.DOLLY_PAN } } }
    const ready = useCallback((api) => { const d = document.createElement('div'); d.className = 'dns-pins'; box.current.querySelector('.dn3d__canvas').appendChild(d); overlay.current = d; ctl.current = api.controls; poner('mover'); setMarco(d.parentNode); onScene(api) }, [])
    return <div className="diseno-lienzo" ref={box}><Modelo3D embedded start={vista} onView={onView} onScene={ready} onTap={onTap} onFrame={onFrame} />{marco && createPortal(<div className="dns-modo" role="group" aria-label="Al arrastrar">{[['mover', 'Mover'], ['girar', 'Girar']].map(([m, t]) => <button key={m} type="button" aria-pressed={modo === m} onClick={() => poner(m)}>{t}</button>)}</div>, marco)}</div>
}

// Productos con su código y cómo se corta cada tubo
function Piezas({ k }) {
    const m = k.num, enlace = (z) => z.cod ? <><a href={`https://www.homecenter.com.co/homecenter-co/product/${z.cod}/producto/${z.cod}/`} target="_blank" rel="noopener noreferrer">{z.ref}</a><small>Código {z.cod}</small></> : <>{z.ref}<small>{z.tienda || 'En Homecenter, buscar por nombre'}</small></>
    return <>
                <table className="dnt-tabla"><thead><tr><th>Uso</th><th>Producto en Homecenter</th><th>Cantidad</th><th>Trabaja al</th></tr></thead><tbody>
                    {k.grupos.map(z => <tr key={z.uso}><td>{z.uso}</td><td>{enlace(z)}</td><td>{z.tubos} {z.tubos === 1 ? 'tubo' : z.u}</td><td>{z.trabajo ? `${z.trabajo} %` : '—'}</td></tr>)}
                    {k.otros.map(z => <tr key={z.uso}><td>{z.uso}</td><td>{enlace(z)}</td><td>{z.cant}</td><td>—</td></tr>)}
                </tbody></table>
                <div className="dnk"><h3>Cómo se corta cada tubo de 6 m</h3>
                    {k.grupos.map(x => <div className="dnk-g" key={x.uso}><p><b>{x.uso}</b><span>{x.tubos} {x.tubos === 1 ? 'tubo' : x.u}</span></p>
                        {x.tipos.map((q, i) => <div className="dnk-f" key={i}><em>{q.n} ×</em><div>{q.c.map((v, n) => <i key={n} style={{ width: `${v / 6 * 100}%` }}>{m(v)}</i>)}{q.libre > 0.01 && <i className="is-libre" style={{ width: `${q.libre / 6 * 100}%` }}>{q.libre > 0.3 ? m(q.libre) : ''}</i>}</div></div>)}</div>)}
                    <p className="dnk-r">Total: {k.tubos} tubos o perfiles de 6 m. Se aprovecha el {Math.round(k.uso * 100)} % y sobran {m(k.sobra, 1)} m.</p></div>
    </>
}
