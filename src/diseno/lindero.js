import * as THREE from 'three'
import { LOTE, groundY } from './modelo/terrain'
import { along } from './modelo/lotModel'
import { repartir } from './terraza'

// Cerramiento del lindero junto al asador, desde arriba hasta el poste que queda al frente de la terraza (el dueño lo recortó el 29 dic): teja verde parada sobre dos tubos amarrados a los postes de hoy
const EJE = [[-2.2, 15.58], [3, 14.3], [9.5, 14], [11.97, 13.42]]
export const RIELES = [0.7, 1.5], POSTE = 2.4
const TR = []; EJE.slice(1).forEach((q, i) => { const p = EJE[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; TR.push({ p, l, u, n: [u[1], -u[0]], d0: i ? TR[i - 1].d0 + TR[i - 1].l : 0 }) })
export const LARGO = TR.reduce((s, t) => s + t.l, 0)
const en = (d, v = 0) => { const t = [...TR].reverse().find(q => d >= q.d0 - 1e-6) || TR[0], k = d - t.d0; return { x: t.p[0] + t.u[0] * k + t.n[0] * v, z: t.p[1] + t.u[1] * k + t.n[1] * v, giro: Math.atan2(-t.u[1], t.u[0]) } }
export const suelo = (d) => { const p = en(d); return groundY(p.x, p.z) }
// tejas enteras de 80 cm, con una onda montada: 72 cm útiles. Todas de 2,11 m; en la pendiente, con el pie cortado al sesgo
export const N_PIEZAS = 20, PASO = LARGO / N_PIEZAS
export const PIEZAS_L = Array.from({ length: N_PIEZAS }, (_, i) => { const d = i * PASO, a = suelo(d) + 0.05, b = suelo(d + PASO) + 0.05, h = 2.11; return { d, a, b, h, top: Math.min(a, b) + h } })
const RING = [...LOTE, LOTE[0]]
export const POSTES_L = along(RING, POSTE).map(p => { let best = null; TR.forEach(t => { const x = p[0] - t.p[0], z = p[1] - t.p[1], k = x * t.u[0] + z * t.u[1], v = Math.abs(x * t.u[1] - z * t.u[0]); if (k >= -0.06 && k <= t.l + 0.06 && v < 0.2) best = t.d0 + k }); return best }).filter(d => d != null)
export function lindero() {
    return { dibujar(b) {
        const M = Math.round(LARGO / 0.6)
        for (let i = 0; i < M; i++) { const d0 = i * LARGO / M, d1 = d0 + LARGO / M, p = en(d0 + 1e-4, 0.09), q = en(d1 - 1e-4, 0.09), y0 = suelo(d0), y1 = suelo(d1), h = Math.hypot(q.x - p.x, q.z - p.z)
            for (const r of RIELES) b.add('marco', new THREE.BoxGeometry(Math.hypot(h, y1 - y0) + 0.02, 0.025, 0.05), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, Math.atan2(-(q.z - p.z), q.x - p.x), Math.atan2(y1 - y0, h), 'YZX')).setPosition((p.x + q.x) / 2, (y0 + y1) / 2 + r, (p.z + q.z) / 2)) }
        PIEZAS_L.forEach(t => { for (let k = 0; k < 6; k++) { const f = (k + 0.5) / 6, y = t.a + (t.b - t.a) * f, p = en(t.d + f * PASO, k % 2 ? 0.122 : 0.14); b.add('verde', new THREE.BoxGeometry(PASO / 6 + 0.004, t.top - y, 0.012), new THREE.Matrix4().makeRotationY(p.giro).setPosition(p.x, (t.top + y) / 2, p.z)) } })
    } }
}
const V3 = (...a) => new THREE.Vector3(...a)
export const VISTA_L = { p: V3(-6.2, 2.6, 10.2), t: V3(1.2, -1.2, 14) }, VISTA_L2 = { p: V3(-1.6, 0.9, 10.4), t: V3(-1.2, -1.9, 15.1) }, VISTA_L3 = { p: V3(0.2, 1.1, 10.6), t: V3(7.5, -0.1, 12.6) }
export function estructuraL() {
    const otro = (uso, ref, cod, cant, tienda) => ({ uso, ref, cod, cant, tienda })
    const grupos = [{ uso: 'Rieles (2 hileras)', ref: 'Tubo rectangular 50 × 25 × 1,1 mm × 6 m', cod: '183864', trabajo: 95, u: 'tubos', ...repartir(Array(6).fill(6)) }]
    return { grupos, otros: [otro('Teja', 'Ruralita Perfil 3 verde, 7 pies, 2,11 × 0,80 m', '', '20 tejas', 'Tus Techos, Bogotá'), otro('Tornillos', 'Autoperforante 12 × 1 con arandela de caucho', '612938', '1 caja de 100'), otro('Amarres', 'Alambre galvanizado calibre 12, doble vuelta en cada cruce', '91669', '1 kg')], tubos: 6, sobra: 0, uso: 1, num: (v, d = 2) => v.toLocaleString('es-CO', { maximumFractionDigits: d }) }
}
