import * as THREE from 'three'
import { CANADA, LOTE, groundY, nearAxis } from './modelo/terrain'
import { repartir } from './terraza'

// Malla eslabonada en todo el lindero que da sobre el camino, del portón de arriba al final del lote (pedido del dueño, 31 dic), en el sitio de la cerca de hoy: tubo, malla alta, brazos y púas, como la foto que mandó
export const ALTO_M = 1.8, HUECO = 0.6, SEPARA = 3
const PORTON = [[-41.1, 37], [-42.25, 42.3]], ADENTRO = 0
// arriba arranca en la columna del portón y va por donde queda la cerca, detrás del bordillo de la curva; nunca pisa el camino ni la placa
const P = [[-30.35, -10.95], [-32.33, -10.38], [-33.77, -9.6], [-34.82, -8.39], ...LOTE.slice(4, 13)], D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
const FIN = D[D.length - 1]
export const enM = (d) => { let i = 1; while (i < P.length - 1 && D[i] < d) i++; const k = (d - D[i - 1]) / (D[i] - D[i - 1]), a = P[i - 1], b = P[i], l = D[i] - D[i - 1], u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + (b[0] - a[0]) * k + u[1] * ADENTRO, a[1] + (b[1] - a[1]) * k - u[0] * ADENTRO] }
export const sueloM = (d) => groundY(...enM(d))
const busca = (f, a, b, s = 0.02) => { for (let d = a; s > 0 ? d <= b : d >= b; d += s) if (f(enM(d))) return d }
// dos tramos: del portón de arriba al del parqueadero, y de ahí al final
const ini = 0, g0 = busca(p => p[1] > PORTON[0][1] - 0.15, ini, FIN), g1 = busca(p => p[1] < PORTON[1][1] + 0.15, FIN, ini, -0.02)
export const TRAMOS = [[ini, g0], [g1, FIN]].map(([a, b]) => { const n = Math.ceil((b - a) / SEPARA); return { a, b, n, paso: (b - a) / n, postes: Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n) } })
export const PARALES = TRAMOS.flatMap(t => t.postes)
const porSuelo = (t) => { let s = 0; for (let i = 0; i < 400; i++) { const d = t.a + (t.b - t.a) * i / 400, e = d + (t.b - t.a) / 400; s += Math.hypot(e - d, sueloM(e) - sueloM(d)) } return s }
export const LARGOS = TRAMOS.map(porSuelo), LARGO_M = LARGOS[0] + LARGOS[1]
export const CAUCE_M = busca(p => nearAxis(CANADA, ...p)[0] < 0.1, ini, FIN)

export const BRAZO = 0.4, PUAS = [0.6, 1]
const lado = (d, l) => { const p = enM(Math.max(0, d - 0.3)), q = enM(Math.min(FIN, d + 0.3)), h = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / h * l, (q[0] - p[0]) / h * l] } // hacia el camino
export function malla() {
    const barra = (b, m, p, q, r) => { const A = new THREE.Vector3(...p), v = new THREE.Vector3(...q).sub(A), l = v.length(); b.add(m, new THREE.CylinderGeometry(r, r, l, 8), new THREE.Matrix4().compose(A.clone().addScaledVector(v, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()), new THREE.Vector3(1, 1, 1))) }
    return { dibujar(b) {
        const en = (d, y, f = 0) => { const p = enM(d), k = f * BRAZO * Math.SQRT1_2, n = lado(d, k); return [p[0] + n[0], sueloM(d) + y + k, p[1] + n[1]] }
        PARALES.forEach(d => { barra(b, 'galva', en(d, -0.05), en(d, ALTO_M), 0.03); barra(b, 'galva', en(d, ALTO_M), en(d, ALTO_M, 1), 0.024); const p = en(d, 0); b.add('concrete', new THREE.CylinderGeometry(0.1, 0.1, 0.06, 14), new THREE.Matrix4().makeTranslation(p[0], p[1] + 0.02, p[2])) })
        TRAMOS.forEach(t => t.postes.slice(1).forEach((q, i) => { const d0 = t.postes[i]
            barra(b, 'galva', en(d0, ALTO_M), en(q, ALTO_M), 0.02); for (const f of PUAS) barra(b, 'acero', en(d0, ALTO_M, f), en(q, ALTO_M, f), 0.007)
            for (let k = 0; k < 2; k++) { const a = d0 + (q - d0) * k / 2, z = d0 + (q - d0) * (k + 1) / 2, y0 = en(d0, 0.03)[1], y1 = en(q, 0.03)[1], A = en(a, 0), B = en(z, 0), h = Math.hypot(B[0] - A[0], B[2] - A[2]), ya = y0 + (y1 - y0) * k / 2, yb = y0 + (y1 - y0) * (k + 1) / 2, alto = ALTO_M - 0.03
                b.add('mallaE', new THREE.PlaneGeometry(h, alto), new THREE.Matrix4().makeRotationY(Math.atan2(-(B[2] - A[2]), B[0] - A[0])).setPosition((A[0] + B[0]) / 2, (ya + yb) / 2 + alto / 2, (A[2] + B[2]) / 2).multiply(new THREE.Matrix4().set(1, 0, 0, 0, (yb - ya) / h, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)))
                barra(b, 'galva', [A[0], ya, A[2]], [B[0], yb, B[2]], 0.006) } }))
    } }
}
// la cerca de hoy, postes blancos y alambre, se retira en ese frente
export function quitarCerca(scene, mats, propio) {
    const L = [], v = new THREE.Vector3(), eje = LOTE.slice(2, 13); scene.updateMatrixWorld(true)
    scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || propio.includes(o.parent) || (o.material !== mats.white && o.material !== mats.steel)) return
        const p = o.geometry.attributes.position, ed = [], junto = (i) => { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); return v.z > -13.6 && v.x < -34 && nearAxis(eje, v.x, v.z)[0] < 0.32 && nearAxis(PORTON, v.x, v.z)[0] > 0.45 }
        for (let i = 0; i + 2 < p.count; i += 3) if (junto(i) && junto(i + 1) && junto(i + 2)) for (let k = 0; k < 3; k++) ed.push([i + k, p.getY(i + k)])
        if (ed.length) L.push([p, ed]) })
    return (on) => L.forEach(([p, ed]) => { ed.forEach(([i, a]) => p.setY(i, on ? a - 14 : a)); p.needsUpdate = true })
}
const V = (d, l, y) => { const p = enM(d), q = enM(Math.min(FIN, d + 0.5)), h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return new THREE.Vector3(p[0] - (q[1] - p[1]) / h * l, sueloM(d) + y, p[1] + (q[0] - p[0]) / h * l) }
export const VISTA_M = { p: V(9, 5.2, 5.6), t: V(3.4, 0, 0.6) }, VISTA_M2 = { p: V(70, 4.4, 3), t: V(50, 0.3, 0.9) }, VISTA_M3 = { p: V(CAUCE_M - 6, 3.2, 1.7), t: V(CAUCE_M + 1.5, 0, 0.9) }
export const estructuraM = () => { const par = repartir(PARALES.flatMap(() => [ALTO_M + HUECO, BRAZO])), riel = Math.ceil((TRAMOS[0].b - TRAMOS[0].a + TRAMOS[1].b - TRAMOS[1].a + 1.5) / 6), n = par.tubos + riel
    return { grupos: [{ uso: 'Parales y brazos', ref: 'Tubo de cerramiento galvanizado 1-1/2 × 1,5 mm × 6 m', cod: '24404', trabajo: 75, u: 'tubos', ...par }, { uso: 'Tubo de arriba', ref: 'Tubo de cerramiento galvanizado 1 × 1,5 mm × 6 m', trabajo: 0, u: 'tubos', ...repartir(Array(riel).fill(6)) }],
        otros: [{ uso: 'Malla', ref: 'Malla eslabonada galvanizada calibre 12, 1,80 × 10 m', cod: '3093139', cant: `${Math.ceil(LARGO_M / 10)} rollos` }, { uso: 'Púas, dos hilos', ref: 'El alambre de púas de la cerca de hoy', tienda: 'Se reutiliza', cant: 'Unos 145 m' }, { uso: 'Tensor de abajo y amarres', ref: 'Alambre galvanizado calibre 12', cod: '91669', cant: '8 kg' }, { uso: 'Tubo de arriba a los parales', ref: 'Perno galvanizado de 5/16 × 4 con tuerca', cant: `${PARALES.length} unidades` }], tubos: n, sobra: n * 6 - par.usado - riel * 6, uso: (par.usado + riel * 6) / (n * 6), num: (v, d = 2) => v.toLocaleString('es-CO', { maximumFractionDigits: d }) } }
