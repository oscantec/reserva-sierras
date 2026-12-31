import * as THREE from 'three'
import { groundY, LOTE, sdPoly } from './modelo/terrain'

// Tanque australiano de reserva, justo abajo de los tanques de arriba (pedido del dueño, 31 dic). Todo el plano sale en corte: nada de relleno debajo del agua
export const SITIO = [36, 5.75], R_T = 1.865, H_T = 1.1, PASO = 0.4, R_P = R_T + PASO, TALUD = 0.5, M3 = 12, R_L = 1.95, E_L = 0.07 // placa de concreto: 3,90 m de diámetro y 7 cm
const [CX, CZ] = SITIO, vuelta = (f, n = 64) => Array.from({ length: n }, (_, i) => f(i * 2 * Math.PI / n))
const ORLA = vuelta(a => groundY(CX + R_P * Math.cos(a), CZ + R_P * Math.sin(a)))
export const PISO = Math.min(...ORLA) - 0.05, CORTE_MAX = Math.max(...ORLA) - PISO
export const terminado = (x, z) => { const r = Math.hypot(x - CX, z - CZ); return Math.min(groundY(x, z), PISO + Math.max(0, r - R_P) / TALUD) }
export const CORTE_V = (() => { let V = 0; for (let x = CX - 6; x < CX + 6; x += 0.1) for (let z = CZ - 6; z < CZ + 6; z += 0.1) V += Math.max(0, groundY(x + 0.05, z + 0.05) - terminado(x + 0.05, z + 0.05)) * 0.01; return V })()
export const AL_LINDERO = -sdPoly(LOTE, CX, CZ) - R_T
export const ARRIBA = [44.5, 6.2], DISTANCIA = Math.hypot(ARRIBA[0] - CX, ARRIBA[1] - CZ) - R_T - 0.78 // de borde a borde
const RB = 4.3, RF = 7 // hasta dónde se baja el terreno de hoy y hasta dónde llega la piel nueva
let piel = null
const CORTE = new THREE.Color('#bf8a58'), LISO = new THREE.Color('#d9bd86')
function tierra() { const v = [], c = [], nat = [], n = 96, R = [0, 0.8, 1.6, R_P]; for (let r = R_P + 0.15; r < RF; r += 0.2) R.push(r)
    const P = (r, i) => { const a = i * 2 * Math.PI / n, x = CX + r * Math.cos(a), z = CZ + r * Math.sin(a); return [x, terminado(x, z) + 0.03, z] }
    for (let k = 1; k < R.length; k++) for (let i = 0; i < n; i++) { const a = P(R[k - 1], i), b = P(R[k - 1], i + 1), d = P(R[k], i), e = P(R[k], i + 1)
        for (const q of [a, b, d, b, e, d]) { const h = groundY(q[0], q[2]) - terminado(q[0], q[2]), m = Math.hypot(q[0] - CX, q[2] - CZ) < R_P + 0.02 ? LISO : h > 0.04 ? CORTE : null; if (!m) nat.push(c.length); const w = m || CORTE; v.push(...q); c.push(w.r, w.g, w.b) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals()
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide })); m.receiveShadow = true; m.userData.nat = nat; return m }
const tubo = (b, mat, P, r) => P.slice(1).forEach((q, i) => { const A = new THREE.Vector3(...P[i]), d = new THREE.Vector3(...q).sub(A), l = d.length(); b.add(mat, new THREE.CylinderGeometry(r, r, l, 8), new THREE.Matrix4().compose(A.clone().addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1))) })
export const tanque = () => ({ dibujar(b) {
    const en = new THREE.Matrix4().makeTranslation(CX, PISO, CZ), o = []; for (let y = 0; y <= H_T + 0.001; y += H_T / 56) o.push(new THREE.Vector2(R_T + 0.014 * Math.sin(y / 0.076 * 2 * Math.PI), y + 0.04))
    b.add('concrete', new THREE.CylinderGeometry(R_L, R_L, E_L, 72), new THREE.Matrix4().makeTranslation(CX, PISO + 0.05 - E_L / 2, CZ))
    b.add('galva', new THREE.LatheGeometry(o, 72), en); b.add('acero', new THREE.CylinderGeometry(R_T - 0.02, R_T - 0.02, H_T, 72, 1, true).scale(-1, 1, 1), new THREE.Matrix4().makeTranslation(CX, PISO + H_T / 2 + 0.05, CZ))
    b.add('acero', new THREE.TorusGeometry(R_T, 0.03, 8, 72).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(CX, PISO + H_T + 0.05, CZ))
    b.add('water', new THREE.CylinderGeometry(R_T - 0.03, R_T - 0.03, 0.03, 72), new THREE.Matrix4().makeTranslation(CX, PISO + 1.0, CZ))
    // llenado: de los tanques de arriba, por gravedad, hasta el flotador
    const y = (x, z) => terminado(x, z) + 0.07, L = [], a = [ARRIBA[0] - 0.78, ARRIBA[1] - 0.1], f = [CX + R_T + 0.12, CZ + 0.25]; for (let k = 0; k <= 24; k++) { const x = a[0] + (f[0] - a[0]) * k / 24, z = a[1] + (f[1] - a[1]) * k / 24; L.push([x, y(x, z), z]) }
    tubo(b, 'white', [...L, [f[0], PISO + H_T + 0.17, f[1]], [CX + R_T - 0.35, PISO + H_T + 0.17, f[1]]], 0.03)
    // salida hacia la casa y rebose con desagüe, por el lado de abajo
    const s = []; for (let x = CX - R_T; x > CX - R_T - 6; x -= 0.4) s.push([x, Math.min(PISO + 0.12, y(x, CZ - 0.5)), CZ - 0.5]); tubo(b, 'white', s, 0.03); b.box('acero', CX - R_T - 0.62, CX - R_T - 0.42, PISO + 0.05, PISO + 0.24, CZ - 0.58, CZ - 0.42)
    const w = []; for (let t = 0; t <= 10; t += 0.4) { const x = CX - R_T * 0.8 - t * 0.55, z = CZ + 1.15 + t * 0.28; w.push([x, Math.min(PISO + 0.1, y(x, z)), z]) } tubo(b, 'white', [[w[0][0], PISO + 1.02, w[0][2]], ...w], 0.045)
    const q = w[w.length - 1]; for (let i = 0; i < 7; i++) { const x = q[0] - 0.15 - 0.28 * (i % 3), z = q[2] - 0.35 + 0.3 * Math.floor(i / 2.4); b.add('rock', new THREE.IcosahedronGeometry(0.17 + 0.03 * (i % 3), 0), new THREE.Matrix4().makeRotationY(i).setPosition(x, groundY(x, z) + 0.05, z)) }
    const armar = b.build.bind(b); b.build = (g) => { const r = armar(g); piel = tierra(); g.add(piel); return r }
} })
export const tapaTanque = () => ({ dibujar(b) { b.add('shade', new THREE.ConeGeometry(R_T + 0.04, 0.1, 48, 1, true), new THREE.Matrix4().makeTranslation(CX, PISO + H_T + 0.12, CZ)); vuelta(a => b.add('acero', new THREE.CylinderGeometry(0.008, 0.008, 0.2, 5), new THREE.Matrix4().makeTranslation(CX + (R_T + 0.04) * Math.cos(a), PISO + H_T - 0.02, CZ + (R_T + 0.04) * Math.sin(a))), 24) } })
// el terreno de hoy baja donde va el corte; con "Hoy" vuelve a su sitio
export function rebajeTanque(scene, mats, propio) { const L = [], v = new THREE.Vector3(), t = []; scene.updateMatrixWorld(true)
    scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || propio.includes(o.parent) || o.material.isMeshBasicMaterial || !o.material.vertexColors) return
        const p = o.geometry.attributes.position, col = o.geometry.attributes.color, ed = []
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const r = Math.hypot(v.x - CX, v.z - CZ); if (r > RF + 1) continue; if (col) t.push([v.x, v.z, col.getX(i), col.getY(i), col.getZ(i)]); if (r < RB && Math.abs(v.y - groundY(v.x, v.z)) < 0.8) ed.push([i, p.getY(i)]) }
        if (ed.length) L.push([p, ed]) })
    if (piel && t.length) { const c = piel.geometry.attributes.color, q = piel.geometry.attributes.position; for (const n of piel.userData.nat) { const i = n / 3; let m = 1e9, k; for (const w of t) { const d = (w[0] - q.getX(i)) ** 2 + (w[1] - q.getZ(i)) ** 2; if (d < m) { m = d; k = w } } c.setXYZ(i, k[2], k[3], k[4]) } }
    return (on) => L.forEach(([p, ed]) => { ed.forEach(([i, a]) => p.setY(i, on ? a - 3 : a)); p.needsUpdate = true }) }
const V = (x, y, z) => new THREE.Vector3(CX + x, PISO + y, CZ + z)
export const VISTA_TA = { p: V(-9, 5, 6), t: V(1.6, 1, 0) }, VISTA_TA2 = { p: V(-4.2, 4.6, 3.6), t: V(0.2, 0.7, 0) }, VISTA_TA3 = { p: V(4.9, 6.6, -0.6), t: V(-1.6, 0.2, 0.3) }
