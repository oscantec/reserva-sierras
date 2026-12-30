import * as THREE from 'three'
import { CANADA, VIA, edge, groundY, nearAxis, PAVIMENTO } from './modelo/terrain'
import { BORDE_G, PLACA_G, TUBO, rasanteG } from './empalme'

// Vía pública completa: 182 m desde el borde de la pavimentada hasta 20 m arriba de la piedra de la placa huella. 3 m de ancho, en geocelda y concreto, con geocuneta por los dos lados
export const LARGO = 182, ANCHO_P = 3, SECCION = 9, S_PORTON = 106, S_CAUCE = 123, S_PIEDRA = 162
const P = [...VIA].reverse(), D = [0]
for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]))
const EMPIEZA = Math.max(0, 3.9 - nearAxis(PAVIMENTO, P[0][0], P[0][1])[0]) // borde del pavimento
const eje = (s) => { const d = s + EMPIEZA; let i = 1; while (i < D.length - 1 && D[i] < d) i++; const t = (d - D[i - 1]) / (D[i] - D[i - 1]); return [0, 1, 2].map(k => P[i - 1][k] + (P[i][k] - P[i - 1][k]) * t) }
// lado positivo: el de arriba, hacia la casa
export const pto = (s, o = 0) => { const a = eje(Math.max(0, s - 1.2)), b = eje(Math.min(LARGO, s + 1.2)), n = Math.hypot(b[0] - a[0], b[1] - a[1]), c = eje(s), x = c[0] - (b[1] - a[1]) / n * o, z = c[1] + (b[0] - a[0]) / n * o; return [x, z, z < -4 && z > -17 ? rasanteG(x, z) : c[2]] }
export const VISTA_PU = { p: new THREE.Vector3(-172, 92, 58), t: new THREE.Vector3(-50, -16, 56) }
export const VISTA_PU1 = { p: new THREE.Vector3(-80, 0, 148), t: new THREE.Vector3(-67, -10.5, 122) }
export const VISTA_PU2 = { p: new THREE.Vector3(-49, -8.6, 38), t: new THREE.Vector3(-43, -15.9, 31.5) }
export const VISTA_PU3 = { p: new THREE.Vector3(-56, 3, -2), t: new THREE.Vector3(-36.5, -8.8, -15) }
export const VISTA_PU4 = { p: new THREE.Vector3(-50.5, -14.6, 17), t: new THREE.Vector3(-42.5, -17.7, 23) }
// el cruce del cauce
const CR = (() => { for (let s = 90; s < 140; s += 0.1) { const q = eje(s); if (nearAxis(CANADA, q[0], q[1])[0] < 0.12) return q } return eje(S_CAUCE) })()
export const TUBO_C = (() => { const n = CANADA.findIndex(p => p[0] < CR[0]), a = CANADA[n - 1], b = CANADA[n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-3, 3].map(k => [CR[0] + (b[0] - a[0]) / L * k, CR[1] + (b[1] - a[1]) / L * k]) })()
const CELDAS = [S_PORTON + 4, S_PORTON + 13], LIBRE = (s) => (s > S_PORTON - 3.5 && s < S_PORTON + 3.5) || (s > 154 && s < 166) // entradas: sin bordillo

export const publica = () => ({ dibujar(b) {
    const malla = (mat, v) => { for (let i = 0; i < v.length; i += 9) { const n = (v[i + 5] - v[i + 2]) * (v[i + 6] - v[i]) - (v[i + 3] - v[i]) * (v[i + 8] - v[i + 2]); if (n < 0) for (let k = 0; k < 3; k++) [v[i + 3 + k], v[i + 6 + k]] = [v[i + 6 + k], v[i + 3 + k]] }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); b.add(mat, g) }
    const q = (s, o, h) => { const [x, z, y] = pto(s, o); return [x, y + h, z] }
    const cinta = (mat, a, c, o0, o1, h0, h1 = h0, ds = 0.75, n = 1, salta = () => false) => { const v = [], N = Math.max(1, Math.round((c - a) / ds)); for (let i = 0; i < N; i++) { const s = a + (c - a) * i / N, t = a + (c - a) * (i + 1) / N; if (salta((s + t) / 2)) continue; for (let k = 0; k < n; k++) { const O = (j) => o0 + (o1 - o0) * j / n, H = (j) => h0 + (h1 - h0) * j / n, A = q(s, O(k), H(k)), B = q(t, O(k), H(k)), C = q(s, O(k + 1), H(k + 1)), E = q(t, O(k + 1), H(k + 1)); v.push(...A, ...B, ...C, ...C, ...B, ...E) } } if (v.length) malla(mat, v) }
    const W = ANCHO_P / 2, [c0, c1] = CELDAS
    // terreno de más arriba, que en el modelo del lote no existe
    { const v = [], w = [], X0 = -47, X1 = -26, Z0 = -40, Z1 = -24, e = 0.5, y = (x, z) => groundY(x, z) - (edge(x, z) < 0 ? 0.12 : 0), nx = (X1 - X0) / e, nz = (Z1 - Z0) / e
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = X0 + i * e, z = Z0 + j * e; if (edge(x + e / 2, z + e / 2) < -0.8) continue; const f = (a, c) => [x + a, y(x + a, z + c), z + c]; v.push(...f(0, 0), ...f(e, 0), ...f(0, e), ...f(0, e), ...f(e, 0), ...f(e, e)) }
        malla('verge', v); const pared = (x0, z0, x1, z1) => { const A = [x0, y(x0, z0), z0], B = [x1, y(x1, z1), z1], a = [x0, A[1] - 3, z0], c = [x1, B[1] - 3, z1]; w.push(...A, ...B, ...a, ...a, ...B, ...c, ...A, ...a, ...B, ...a, ...c, ...B) }
        for (let i = 0; i < nx; i++) pared(X0 + i * e, Z0, X0 + (i + 1) * e, Z0); for (let j = 0; j < nz; j++) for (const x of [X0, X1]) if (edge(x, Z0 + j * e) > 0) pared(x, Z0 + j * e, x, Z0 + (j + 1) * e)
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(w, 3)); g.computeVertexNormals(); b.add('caja', g) }
    // bordes en tierra, placa y rayado
    for (const o of [-1, 1]) cinta('dirt', 0, LARGO, o * W, o * (W + (o > 0 ? 1 : 0.7)), 0.13, -0.05, 0.75, 1, (s) => LIBRE(s) && o > 0)
    cinta('placa', 0, c0, -W, W, 0.15, 0.15, 0.5, 4); cinta('placa', c1, LARGO, -W, W, 0.15, 0.15, 0.5, 4)
    { const v = [], f = (s, o) => q(s, o, 0.162); for (let s = 0.2; s < LARGO - 0.2; s += 0.32) { if (s > c0 - 0.1 && s < c1 + 0.05) continue; for (let k = 0; k < 4; k++) { const o = -1.38 + k * 0.69, A = f(s, o), B = f(s + 0.06, o), C = f(s, o + 0.69), E = f(s + 0.06, o + 0.69); v.push(...A, ...B, ...C, ...C, ...B, ...E) } } malla('raya', v) }
    // juntas entre secciones de geocelda, cada 9 m
    for (let s = SECCION; s < LARGO; s += SECCION) cinta('celda', s - 0.02, s + 0.02, -W, W, 0.166, 0.166, 1, 4)
    // una sección sin fundir, para que se vea la geocelda de 18 × 24 cm
    cinta('caja', c0, c1, -W, W, 0.1, 0.1, 0.75, 2)
    { const v = []; for (let k = 0; k * 0.09 <= ANCHO_P + 0.001; k++) { const O = (s) => Math.min(W, Math.max(-W, -W + k * 0.09 + (k % 2 ? 1 : -1) * 0.045 * Math.cos((s - c0) * 2 * Math.PI / 0.24))); for (let s = c0; s < c1 - 0.01; s += 0.06) { const t = s + 0.06, A = q(s, O(s) - 0.009, 0.16), B = q(s, O(s) + 0.009, 0.16), C = q(t, O(t) - 0.009, 0.16), E = q(t, O(t) + 0.009, 0.16); v.push(...A, ...B, ...C, ...C, ...B, ...E) } } malla('celda', v) }
    // geocuneta de 30 cm con bordillo de 20 × 10 cm, por los dos bordes. Las entradas están del lado de arriba
    for (const k of [1, -1]) { const libre = (s) => k > 0 && LIBRE(s); cinta('cuneta', 0, LARGO, k * W, k * (W + 0.15), 0.145, 0.06); cinta('cuneta', 0, LARGO, k * (W + 0.15), k * (W + 0.3), 0.06, 0.145)
    cinta('curb', 0, LARGO, k * (W + 0.3), k * (W + 0.4), 0.3, 0.3, 0.75, 1, libre)
      const v = []; for (let s = 0; s < LARGO; s += 0.75) { const t = Math.min(LARGO, s + 0.75); if (libre((s + t) / 2)) continue; for (const o of [k * (W + 0.3), k * (W + 0.4)]) { const A = q(s, o, 0.3), B = q(t, o, 0.3), C = q(s, o, 0), E = q(t, o, 0); v.push(...A, ...B, ...C, ...C, ...B, ...E, ...A, ...C, ...B, ...C, ...E, ...B) } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); b.add('curb', g) }
    // unión con la piedra de la placa huella: la cuña que abre el giro
    { const v = [], sh = new THREE.ShapeGeometry(new THREE.Shape(PLACA_G.map(([x, z]) => new THREE.Vector2(x, z)))), p = sh.attributes.position, ix = sh.index.array, y = (x, z) => rasanteG(x, z) + 0.142
        const parte = (a, m, c) => { const [l, s, t, w] = [[a, m, c], [m, c, a], [c, a, m]].map(([s, t, w]) => [Math.hypot(s[0] - t[0], s[1] - t[1]), s, t, w]).sort((x, y) => y[0] - x[0])[0]; if (l > 0.4) { const h = [(s[0] + t[0]) / 2, (s[1] + t[1]) / 2]; parte(s, h, w); parte(h, t, w) } else for (const k of [a, m, c]) v.push(k[0], y(...k), k[1]) }
        for (let i = 0; i < ix.length; i += 3) parte(...[0, 1, 2].map(k => [p.getX(ix[i + k]), p.getY(ix[i + k])])); malla('placa', v)
        for (let i = 1; i < BORDE_G.length; i++) { const [a, c] = [BORDE_G[i - 1], BORDE_G[i]], A = new THREE.Vector3(a[0], y(...a), a[1]), C = new THREE.Vector3(c[0], y(...c), c[1]), d = C.clone().sub(A); b.add('curb', new THREE.BoxGeometry(d.length() + 0.04, 0.4, 0.12), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)), 'YZX')).setPosition(A.add(C).multiplyScalar(0.5))) } }
    // tubos: el de 8 pulgadas por el cauce y el de 6 en el empalme
    const tubo = (T, r, y0, y1) => { const A = new THREE.Vector3(T[0][0], y0, T[0][1]), C = new THREE.Vector3(T[1][0], y1, T[1][1]), d = C.clone().sub(A), M = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()))
        b.add('galva', new THREE.CylinderGeometry(r, r, d.length(), 18), M.clone().setPosition(A.clone().add(C).multiplyScalar(0.5))); for (const [p, k] of [[A, -1], [C, 1]]) b.add('celda', new THREE.CylinderGeometry(r * 0.88, r * 0.88, 0.01, 18), M.clone().setPosition(p.clone().addScaledVector(d, k * 0.004 / d.length()))) }
    tubo(TUBO_C, 0.1, CR[2] - 0.38, CR[2] - 0.56); const ya = groundY(...TUBO[0]) + 0.02; tubo(TUBO, 0.084, ya, ya - 0.18)
} })
