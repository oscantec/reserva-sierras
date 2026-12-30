import * as THREE from 'three'
import { PARQ_Y } from './modelo/terrain'
import { repartir } from './terraza'

// Portada económica en la entrada del parqueadero: se dejan el portón y sus postes de hoy, pintados, y se agrega un pórtico con el aviso
const A = [-41.1, 37], B = [-42.25, 42.3], W0 = Math.hypot(B[0] - A[0], B[1] - A[1]), GIRO = Math.atan2(-(B[1] - A[1]), B[0] - A[0]), U = [(B[0] - A[0]) / W0, (B[1] - A[1]) / W0]
export const PARAL = 3, DADO = 0.3, EJE_P = 2.86, AVISO = [4.88, 0.45], LIBRE = PARAL + DADO, ALTO = LIBRE + 0.55
const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], Y0 = PARQ_Y + 0.06, N = [Math.sin(GIRO), Math.cos(GIRO)] // N mira a la vía
const pos = (u, y, v) => [M[0] + U[0] * u + N[0] * v, Y0 + y, M[1] + U[1] * u + N[1] * v]
export function portada() {
    return { dibujar(b) {
        const caja = (m, w, h, d, u, y, v = 0, giro = 0) => b.add(m, new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, GIRO, giro, 'YZX')).setPosition(...pos(u, y, v)))
        for (const s of [-1, 1]) { // de un solo tubo de 6 m salen los dos parales
            caja('curb', 0.3, DADO + 0.3, 0.3, s * EJE_P, DADO / 2 - 0.15); caja('marco', 0.2, 0.012, 0.2, s * EJE_P, DADO + 0.006); caja('marco', 0.1, PARAL, 0.1, s * EJE_P, DADO + PARAL / 2)
            // portón de hoy: mismos postes y hojas, pintados
            caja('marco', 0.16, 2.1, 0.16, s * W0 / 2, 0.9)
            const w = W0 / 2 - 0.23, um = s * (0.09 + w / 2), out = um + s * w / 2
            for (const y of [0.18, 1.72]) caja('marco', w, 0.07, 0.07, um, y); for (const k of [-1, 1]) caja('marco', 0.07, 1.6, 0.07, um + k * w / 2, 0.95)
            caja('marco', w - 0.3, 0.045, 0.045, um, 1.5); caja('marco', 0.045, 1.3, 0.045, out - s * 0.18, 0.85); caja('marco', 0.62, 0.05, 0.05, out - s * 0.26, 1.5, 0, -s * 0.72); caja('glassMesh', w, 1.5, 0.012, um, 0.95)
        }
        caja('acero', 0.1, 0.14, 0.12, 0, 1.05)
        for (const y of [LIBRE + 0.025, ALTO - 0.025]) caja('marco', 6, 0.05, 0.05, 0, y)
        for (let i = 0; i < 7; i++) caja('marco', 0.019, 0.45, 0.019, -2.98 + i * 5.96 / 6, LIBRE + 0.275)
        const armar = b.build.bind(b); b.build = (g) => { const r = armar(g); g.add(aviso()); return r }
    } }
}
function aviso() {
    const k = document.createElement('canvas'); k.width = 2440; k.height = 225; const g = k.getContext('2d')
    g.fillStyle = '#2f3437'; g.fillRect(0, 0, 2440, 225); g.fillStyle = '#f0913a'; g.fillRect(0, 209, 2440, 16)
    g.fillStyle = '#f6efe0'; g.font = '600 118px Archivo, "Helvetica Neue", Arial, sans-serif'; g.textBaseline = 'middle'
    const t = 'RESERVA DE LAS SIERRAS', e = 14, a = [...t].reduce((s, c) => s + g.measureText(c).width + e, -e); let x = (2440 - a) / 2; for (const c of t) { g.fillText(c, x, 106); x += g.measureText(c).width + e }
    const tx = new THREE.CanvasTexture(k); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8
    const q = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(...AVISO), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 })), c = new THREE.Mesh(new THREE.BoxGeometry(AVISO[0], AVISO[1], 0.008), new THREE.MeshStandardMaterial({ color: '#2f3437', roughness: 0.9 }))
    for (const [o, v] of [[c, 0.03], [m, 0.036]]) { o.position.set(...pos(0, LIBRE + 0.275, v)); o.rotation.y = GIRO; q.add(o) } return q }
// el portón de hoy se esconde mientras se ve la portada
export function quitarPorton(scene, mats, propio) {
    const L = [], v = new THREE.Vector3(); scene.updateMatrixWorld(true)
    scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || propio.includes(o.parent) || ![mats.white, mats.steel, mats.glassMesh].includes(o.material)) return
        const p = o.geometry.attributes.position, ed = []
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const x = v.x - A[0], z = v.z - A[1], u = x * U[0] + z * U[1], w = x * N[0] + z * N[1]; if (u > -0.25 && u < W0 + 0.25 && Math.abs(w) < 0.25 && v.y < PARQ_Y + 2.4) ed.push([i, p.getY(i)]) }
        if (ed.length) L.push([p, ed]) })
    return (on) => L.forEach(([p, ed]) => { ed.forEach(([i, a]) => p.setY(i, on ? a - 12 : a)); p.needsUpdate = true }) }
export const VISTA_PO = { p: new THREE.Vector3(-50.6, -12.7, 42.6), t: new THREE.Vector3(-41.7, -13.5, 39.5) }, VISTA_PO2 = { p: new THREE.Vector3(-49.5, -11, 33), t: new THREE.Vector3(-41.2, -13.8, 39.4) }
export function estructuraP() {
    const rep = (k, v) => Array(k).fill(v), fila = (uso, ref, cod, P, trabajo) => ({ uso, ref, cod, trabajo, u: 'tubos', ...repartir(P) }), otro = (uso, ref, cod, cant) => ({ uso, ref, cod, cant })
    const grupos = [fila('Parales (2)', 'Tubo cuadrado 100 × 100 × 2 mm × 6 m', '', [3, 3], 80), fila('Marco del aviso', 'Tubo cuadrado 50 × 50 × 1,5 mm × 6 m', '156250', [6, 6], 90), fila('Soportes del aviso (7)', 'Tubo cuadrado 3/4 × 1,1 mm × 6 m', '183861', rep(7, 0.45))]
    const tubos = grupos.reduce((s, g) => s + g.tubos, 0), usado = grupos.reduce((s, g) => s + g.usado, 0)
    return { grupos, otros: [otro('Portón', 'El de hoy, con sus postes, pintado de gris oscuro', '', 'Se reutiliza'), otro('Fondo del aviso', 'Placa de fibrocemento 8 mm, 122 × 244 cm, dos tiras de 45 cm', '21443', '1 placa'), otro('Pintura', 'Esmalte exterior gris oscuro', '447584', '1 galón'), otro('Cimientos (2)', 'Cemento gris 50 kg, para 0,6 m³ de concreto y 0,4 m³ de piedra', '354581', '5 bultos')], tubos, sobra: tubos * 6 - usado, uso: usado / (tubos * 6), num: (v, d = 2) => v.toLocaleString('es-CO', { maximumFractionDigits: d }) }
}
