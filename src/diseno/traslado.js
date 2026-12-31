import * as THREE from 'three'
import { PARQ_Y } from './modelo/terrain'
import { PLAT, plat, yPlat } from './via'

// La cubierta del parqueadero de hoy se sube a la nueva zona de parqueo: tres marcos con sus postes, sin el paral suelto, y polisombra nueva
export const MARCOS = [-4.4, -0.45, 3.5], EJE_P = 2.5, VUELO = 0.05, ALTO = 2.65
const RY = -Math.atan2(PLAT.w[1], PLAT.w[0])
const pt = (u, w, h) => { const [x, z] = plat(u, w); return new THREE.Vector3(x, yPlat(u, w) + h, z) }
export function traslado() {
    return { dibujar(b) {
        for (const u of MARCOS) {
            for (const s of [-1, 1]) { const p = pt(u, s * EJE_P, 0); b.add('concrete', new THREE.CylinderGeometry(0.175, 0.175, 0.7, 14), new THREE.Matrix4().makeTranslation(p.x, p.y - 0.25, p.z)); b.add('white', new THREE.BoxGeometry(0.08, ALTO + 0.4, 0.08), new THREE.Matrix4().makeRotationY(RY).setPosition(p.x, p.y + (ALTO - 0.4) / 2, p.z)) }
            const A = pt(u, -EJE_P - VUELO, ALTO), B = pt(u, EJE_P + VUELO, ALTO), d = B.clone().sub(A)
            b.add('white', new THREE.BoxGeometry(d.length(), 0.08, 0.08), new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.clone().normalize())).setPosition(A.add(B).multiplyScalar(0.5)))
        }
        // la tela cuelga un poco entre marco y marco
        const v = [], U0 = MARCOS[0] - VUELO, U1 = MARCOS[2] + VUELO, n = 24, m = 6, W = EJE_P + VUELO
        const q = (i, j) => { const u = U0 + (U1 - U0) * i / n, w = -W + 2 * W * j / m, f = Math.abs(((u - MARCOS[0]) / 3.95) % 1); return pt(u, w, ALTO + 0.05 - (u > MARCOS[0] && u < MARCOS[2] ? 0.16 * Math.sin(Math.PI * f) : 0)).toArray() }
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = q(i, j), c = q(i + 1, j), d = q(i, j + 1), e = q(i + 1, j + 1); v.push(...a, ...d, ...c, ...c, ...d, ...e) }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); b.add('shade', g)
    } }
}
// la cubierta de hoy desaparece del parqueadero cuando se ve la obra
const S = [[-39.4, 32.6], [-33.4, 33.9], [-36.4, 40.4], [-41, 40.2]]
export function quitarCubierta(scene, mats, propio) {
    const L = [], v = new THREE.Vector3(); scene.updateMatrixWorld(true)
    scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || propio.includes(o.parent) || ![mats.white, mats.shade].includes(o.material)) return
        const p = o.geometry.attributes.position, r = o.material === mats.shade ? 0.05 : 0.09, ed = []
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.y > PARQ_Y - 0.1 && v.y < PARQ_Y + 3.2 && S.some(q => Math.hypot(v.x - q[0], v.z - q[1]) < r)) ed.push([i, p.getY(i)]) }
        if (ed.length) L.push([p, ed]) })
    return (on) => L.forEach(([p, ed]) => { ed.forEach(([i, a]) => p.setY(i, on ? a - 14 : a)); p.needsUpdate = true }) }
export const VISTA_Q = { p: new THREE.Vector3(-37, -1.2, 18.5), t: new THREE.Vector3(-22, -8, 9) }, VISTA_Q2 = { p: new THREE.Vector3(-20.9, -7.6, 18.6), t: new THREE.Vector3(-21.6, -8.1, 8) }
