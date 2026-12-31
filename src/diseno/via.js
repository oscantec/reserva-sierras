import * as THREE from 'three'
import { groundY, CANADA } from './modelo/terrain'

// Vía nueva desde el parqueadero hasta la zona de parqueo que dibujó el dueño el 29 de diciembre. No empalma con la otra. Eje: x, z y rasante, cada metro
export const EJE = [[-41.68, 39.6, -15.3], [-40.7, 39.46, -15.3], [-39.75, 39.19, -15.3], [-38.84, 38.8, -15.3], [-38.0, 38.28, -15.3], [-37.23, 37.65, -15.3], [-36.56, 36.92, -15.3], [-35.99, 36.11, -15.3], [-35.54, 35.23, -15.3], [-35.13, 34.32, -15.3], [-34.72, 33.42, -15.3], [-34.31, 32.52, -15.3], [-33.87, 31.62, -15.26], [-33.35, 30.78, -15.17], [-32.72, 30.0, -15.03], [-32.01, 29.31, -14.85], [-31.24, 28.67, -14.63], [-30.44, 28.08, -14.36], [-29.63, 27.5, -14.06], [-28.82, 26.91, -13.76], [-28.02, 26.32, -13.48], [-27.25, 25.69, -13.18], [-26.51, 25.03, -12.89], [-25.81, 24.32, -12.59], [-25.16, 23.57, -12.29], [-24.54, 22.78, -11.99], [-23.97, 21.96, -11.69], [-23.44, 21.12, -11.39], [-22.95, 20.25, -11.09], [-22.49, 19.37, -10.79], [-22.08, 18.46, -10.49], [-21.72, 17.53, -10.2], [-21.42, 16.58, -9.9], [-21.19, 15.61, -9.6], [-21.05, 14.63, -9.3], [-21.01, 13.63, -9.0]]
const I0 = 0 // arranca en el portón del parqueadero, sobre la vía
export const ANCHO = 2.6, HUELLA = 0.8, I_H = I0, EJE_H = 0.75 // huellas completas, desde el portón del parqueadero
// zona de parqueo: 9 × 5 m, con una bahía de 3,6 × 2 m a la entrada, por el lado de arriba, para dar la vuelta
const GI = -20 * Math.PI / 180
export const PLAT = { c: [-21.52, 9.03], u: [Math.sin(GI), -Math.cos(GI)], w: [Math.cos(GI), Math.sin(GI)], y: -9.0, l: 9, a: 5, bahia: [0.4, 4, 2] }
export const plat = (u, w) => [PLAT.c[0] + u * PLAT.u[0] + w * PLAT.w[0], PLAT.c[1] + u * PLAT.u[1] + w * PLAT.w[1]]
export const yPlat = (u, w) => PLAT.y + 0.08 * (u + PLAT.l / 2) + 0.08 * w
export const CONTORNO = (() => { const l = PLAT.l / 2, a = PLAT.a / 2, [b0, b1, h] = PLAT.bahia; return [[-l, -a], [l, -a], [l, a], [-l + b1, a], [-l + b1, a + h], [-l + b0, a + h], [-l + b0, a], [-l, a]].map(q => plat(...q)) })()
export const CARRO = [[-0.4, -2.3], [4.3, -2.3], [4.3, -0.45], [-0.4, -0.45]].map(q => plat(...q))
export const CRUCE = [-26.87, 25.37], TUBO = 6, REBOSE = 0.6, MURO_X = -29.8
// líneas que dibujó el dueño: la vía y la zona de parqueo
export const PEDIDA = [[-31.9, 31.4], [-30.5, 30.4], [-28.9, 28.4], [-26.5, 27.3], [-24, 26.8], [-22.3, 26.3], [-21.7, 24.6], [-21.2, 22.7], [-21.2, 19.3], [-21.2, 16.3], [-21.3, 13.5], [-22.1, 10.5]]
export const PEDIDA_P = [[-19.9, 9.4], [-20, 7.8], [-20.7, 6.2], [-22.3, 5.5], [-24.1, 5.1], [-25.1, 5.6], [-25.8, 6.6], [-25.9, 7.6], [-25.6, 8.5], [-24.6, 10.6], [-23.5, 12.3], [-22.4, 13.4], [-21.3, 13.7], [-20.5, 12.8], [-19.1, 10.8], [-19.2, 8.9], [-19.7, 7.7]]
export const VISTA_V = { p: new THREE.Vector3(-56, 12, 33), t: new THREE.Vector3(-28, -12, 21) }
export const VISTA_T = { p: new THREE.Vector3(-38, -10.6, 19.5), t: new THREE.Vector3(-28, -13.7, 25.4) }, VISTA_K = { p: new THREE.Vector3(-37, 1.5, 17), t: new THREE.Vector3(-22.6, -9.2, 8.8) }
export const VISTA_G = { p: new THREE.Vector3(-26.5, -5.4, 11.8), t: new THREE.Vector3(-21.6, -8.9, 9) }
export const VISTA_P = { p: new THREE.Vector3(-55, -6, 48), t: new THREE.Vector3(-36.5, -15, 35) }
export const abscisas = (() => { let s = 0; return EJE.map((p, i) => (s += i ? Math.hypot(p[0] - EJE[i - 1][0], p[1] - EJE[i - 1][1]) : 0)) })()
const normalEn = (i) => { const a = EJE[Math.max(0, i - 1)], b = EJE[Math.min(EJE.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L] }
const lado = (i, o) => { const n = normalEn(i); return [EJE[i][0] + n[0] * o, EJE[i][1] + n[1] * o] }
export const borde = (o, a = I0) => EJE.map((_, i) => lado(i, o)).slice(a)
const dirCanada = () => { const n = CANADA.findIndex(p => p[0] < CRUCE[0]), a = CANADA[n - 1], b = CANADA[n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L] }
export const tubo = () => { const d = dirCanada(); return [-2.9, 3.1].map(s => [CRUCE[0] + d[0] * s, CRUCE[1] + d[1] * s]) }
// huellas de geocelda: el centro de cada una a 75 cm del eje
export const huellas = () => [-1, 1].map(s => [s * (EJE_H - HUELLA / 2), s * (EJE_H + HUELLA / 2)].map(o => borde(o, I_H)))

// ¿El tronco queda sobre la vía o la zona de parqueo?
export const enVia = (x, z) => { const a = x - PLAT.c[0], b = z - PLAT.c[1], u = a * PLAT.u[0] + b * PLAT.u[1], w = a * PLAT.w[0] + b * PLAT.w[1]; return EJE.slice(I0).some(p => Math.hypot(p[0] - x, p[1] - z) < ANCHO / 2 + 0.6) || (Math.abs(u) < PLAT.l / 2 + 0.6 && w > -PLAT.a / 2 - 0.6 && w < PLAT.a / 2 + (u < -PLAT.l / 2 + 4 ? PLAT.bahia[2] : 0) + 0.8) }

// Superficie terminada, en una cuadrícula: vía, zona de parqueo y taludes (corte 0,5H:1V, relleno 1,5H:1V)
const X0 = -39, Z0 = -2, S = 0.3, NX = 88, NZ = 133
let hecha = null
export function superficie() {
    if (hecha) return hecha
    const P = [], A = PLAT.a / 2, L = PLAT.l / 2, [b0, b1, h] = PLAT.bahia
    for (let i = I0; i < EJE.length - 1; i++) { const n = normalEn(i), m = normalEn(i + 1); for (let f = 0; f < 1; f += 0.25) for (let o = -ANCHO / 2; o <= ANCHO / 2 + 0.01; o += 0.25) { const q = (k) => EJE[i][k] * (1 - f) + EJE[i + 1][k] * f; P.push([q(0) + (n[0] * (1 - f) + m[0] * f) * o, q(1) + (n[1] * (1 - f) + m[1] * f) * o, q(2)]) } }
    for (let u = -L; u <= L + 0.01; u += 0.25) for (let w = -A; w <= A + h + 0.01; w += 0.25) { if (w > A + 0.01 && (u + L < b0 - 0.1 || u + L > b1 + 0.01)) continue; P.push([...plat(u, w), yPlat(u, w)]) }
    const g = new Float32Array(NX * NZ), y = new Float32Array(NX * NZ), d0 = new Float32Array(NX * NZ)
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i * S, z = Z0 + j * S, k = j * NX + i; let c = 1e9, r = -1e9, m = 1e9
        for (const p of P) { const d = Math.max(0, Math.hypot(p[0] - x, p[1] - z) - 0.18); if (d < m) m = d; const a = p[2] + d / 0.5, b = p[2] - d / 1.5; if (a < c) c = a; if (b > r) r = b }
        g[k] = groundY(x, z); if (x < MURO_X && z > 19 && z < 27) r = -1e9
        y[k] = Math.min(Math.max(g[k], r), c); d0[k] = m }
    return hecha = { g, y, d: d0 }
}
const enRed = (F, x, z) => { const a = (x - X0) / S, b = (z - Z0) / S, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i > NX - 2 || j > NZ - 2) return null; const u = a - i, v = b - j, k = j * NX + i; return (F[k] * (1 - u) + F[k + 1] * u) * (1 - v) + (F[k + NX] * (1 - u) + F[k + NX + 1] * u) * v }
// celdas que toca la obra, con margen
const zona = () => { const s = superficie(); if (s.z) return s; const T = new Uint8Array(NX * NZ), C = new Uint8Array(NX * NZ)
    for (let k = 0; k < NX * NZ; k++) T[k] = Math.abs(s.y[k] - s.g[k]) > 0.04 || s.d[k] < 0.05 ? 1 : 0
    const crece = (F, n) => { const G = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) for (let a = -n; a <= n && !G[j * NX + i]; a++) for (let b = -n; b <= n; b++) if (F[(j + b) * NX + i + a] && i + a >= 0 && i + a < NX) { G[j * NX + i] = 1; break } return G }
    for (let k = 0; k < NX * NZ; k++) C[k] = s.y[k] - s.g[k] < -0.04 ? 1 : 0
    s.t = T; s.baja = crece(C, 3); s.z = crece(s.baja, 4).map((v, k) => v || T[k]); return s }

// zona de parqueo y bahía: u0, u1, w0, w1
const ZONA_G = () => { const l = PLAT.l / 2, a = PLAT.a / 2, [h0, h1, h] = PLAT.bahia; return [[-l, l, -a, a], [-l + h0, -l + h1, a, a + h]] }
// paredes de la geocelda, 18 × 24 cm: cada tira va y viene, y toca a la de al lado cada 24 cm
function celdas() { const v = [], A = 0.045, e = 0.008
    for (const [u0, u1, w0, w1] of ZONA_G()) for (let k = 1; k < (w1 - w0) / 0.09 - 0.5; k++) { const q = (u, s) => { const w = w0 + k * 0.09 + (k % 2 ? 1 : -1) * A * Math.cos((u - u0) * 2 * Math.PI / 0.24), p = plat(u, w + s * e); return [p[0], yPlat(u, w) + 0.072, p[1]] }
        for (let u = u0; u < u1 - 0.01; u += 0.06) { const z = Math.min(u + 0.06, u1), a = q(u, -1), b = q(u, 1), c = q(z, -1), d = q(z, 1); for (const [r, s, t] of [[a, b, c], [c, b, d]]) { const n = (s[2] - r[2]) * (t[0] - r[0]) - (s[0] - r[0]) * (t[2] - r[2]); v.push(...r, ...(n > 0 ? [...s, ...t] : [...t, ...s])) } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g }
const VIA_C = new THREE.Color('#d9bd86'), CORTE = new THREE.Color('#bf8a58'), RELLENO = new THREE.Color('#a8905c')
let piel = null
export const via = () => ({ dibujar(b) { trazo(b); const armar = b.build.bind(b); b.build = (g) => { const r = armar(g); piel = red(); g.add(piel); return r } } })
function red() { const s = zona(), v = [], c = [], nat = []
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const q = [j * NX + i, j * NX + i + 1, (j + 1) * NX + i, (j + 1) * NX + i + 1]; if (!q.every(k => s.z[k])) continue
        for (const k of [q[0], q[2], q[1], q[1], q[2], q[3]]) { const e = s.y[k] - s.g[k], m = e < -0.04 ? CORTE : e > 0.04 || s.d[k] < 0.05 ? RELLENO : null; v.push(X0 + (k % NX) * S, s.y[k] + 0.03, Z0 + Math.floor(k / NX) * S); if (!m) nat.push(c.length); const w = m || RELLENO; c.push(w.r, w.g, w.b) } }
    // vía y zona de parqueo con su borde exacto
    const cara = (P, C0 = VIA_C) => { for (const [A, B, C] of [[P[0], P[1], P[2]], [P[0], P[2], P[3]]]) { const n = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]); for (const q of n > 0 ? [A, B, C] : [A, C, B]) { v.push(q[0], q[1] + 0.06, q[2]); c.push(C0.r, C0.g, C0.b) } } }
    const B0 = borde(-ANCHO / 2), B1 = borde(ANCHO / 2), pp = (u, w) => { const p = plat(u, w); return [p[0], yPlat(u, w), p[1]] }, l = PLAT.l / 2, a = PLAT.a / 2, [h0, h1, h] = PLAT.bahia
    for (let i = 1; i < B0.length; i++) { const y0 = EJE[I0 + i - 1][2], y1 = EJE[I0 + i][2]; cara([[B0[i - 1][0], y0, B0[i - 1][1]], [B1[i - 1][0], y0, B1[i - 1][1]], [B1[i][0], y1, B1[i][1]], [B0[i][0], y1, B0[i][1]]]) }
    // zona de parqueo: triturado gris, en granos de 15 cm
    for (const [u0, u1, w0, w1] of ZONA_G()) { const n = Math.round((u1 - u0) / 0.15), m = Math.round((w1 - w0) / 0.15); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const U = (k) => u0 + (u1 - u0) * k / n, W = (k) => w0 + (w1 - w0) * k / m, t = Math.abs(Math.sin(i * 12.9898 + j * 78.233 + u0) * 43758.5453) % 1; cara([pp(U(i), W(j)), pp(U(i + 1), W(j)), pp(U(i + 1), W(j + 1)), pp(U(i), W(j + 1))], new THREE.Color('#a5a7a3').multiplyScalar(0.84 + t * 0.3)) } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.computeVertexNormals()
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); m.receiveShadow = true; m.userData.nat = nat; return m }
// el terreno de hoy se baja donde hay corte, mientras se ve esta obra; con "Hoy" vuelve a su sitio
export function rebajeVia(scene, mats, propio) { const s = zona(), L = [], v = new THREE.Vector3(), tinte = []
    scene.updateMatrixWorld(true)
    scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || propio.includes(o.parent) || o.material.isMeshBasicMaterial || !(o.material.vertexColors || [mats.path, mats.dirt].includes(o.material))) return
        const p = o.geometry.attributes.position, tierra = o.material.vertexColors, col = o.geometry.attributes.color, ed = []
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const a = Math.round((v.x - X0) / S), b = Math.round((v.z - Z0) / S); if (a < 0 || b < 0 || a >= NX || b >= NZ) continue; const k = b * NX + a
            if (tierra) { if (col) tinte.push([v.x, v.z, col.getX(i), col.getY(i), col.getZ(i)]); if (!s.baja[k]) continue; const y = Math.min(s.g[k], s.y[k]) - 0.35; if (v.y > y && v.y < y + 5) ed.push([i, p.getY(i), p.getY(i) - (v.y - y)]) }
            else if (s.t[k] && Math.abs(v.y - s.g[k]) < 0.6) ed.push([i, p.getY(i), p.getY(i) - 4]) }
        if (ed.length) L.push([p, ed]) })
    if (piel && tinte.length) { const c = piel.geometry.attributes.color, q = piel.geometry.attributes.position; for (const n of piel.userData.nat) { const i = n / 3, x = q.getX(i), z = q.getZ(i); let m = 1e9, t; for (const w of tinte) { const d = (w[0] - x) ** 2 + (w[1] - z) ** 2; if (d < m) { m = d; t = w } } c.setXYZ(i, t[2], t[3], t[4]) } }
    return (on) => L.forEach(([p, ed]) => { ed.forEach(([i, a, b]) => p.setY(i, on ? b : a)); p.needsUpdate = true }) }
function trazo(b) { const R = (x, z) => enRed(superficie().y, x, z)
    const cinta = (mat, A, B, alto) => { const v = []; const q = ([x, z], y) => [x, y + alto, z]; for (let i = 1; i < A.length; i++) { const y0 = EJE[A.i0 + i - 1][2], y1 = EJE[A.i0 + i][2], a = q(A[i - 1], y0), c = q(A[i], y1), d = q(B[i - 1], y0), e = q(B[i], y1), t = [[a, c, d], [d, c, e]]; for (const w of t) { const n = (w[1][2] - w[0][2]) * (w[2][0] - w[0][0]) - (w[1][0] - w[0][0]) * (w[2][2] - w[0][2]); v.push(...w[0], ...(n > 0 ? [...w[1], ...w[2]] : [...w[2], ...w[1]])) } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); b.add(mat, g) }
    const con = (o) => { const P = borde(o, I_H); P.i0 = I_H; return P }
    for (const s of [-1, 1]) { const a = s * (EJE_H - HUELLA / 2), c = s * (EJE_H + HUELLA / 2); cinta('placa', con(a), con(c), 0.09)
        for (let i = I_H; i < EJE.length - 1; i++) for (let f = 0.05; f < 1; f += 0.166) { const m = (o, t) => { const p = lado(i, o), q = lado(i + 1, o); return [p[0] + (q[0] - p[0]) * t, EJE[i][2] + (EJE[i + 1][2] - EJE[i][2]) * t + 0.1, p[1] + (q[1] - p[1]) * t] }, w = [m(a + s * 0.08, f), m(c - s * 0.08, f), m(a + s * 0.08, f + 0.045), m(c - s * 0.08, f + 0.045)], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...(s > 0 ? [w[0], w[1], w[2], w[2], w[1], w[3]] : [w[1], w[0], w[3], w[3], w[0], w[2]])].flat(), 3)); g.computeVertexNormals(); b.add('raya', g) } }
    b.add('celda', celdas())
    // tubo por el fondo del cauce, otro 60 cm más arriba como rebose, y piedra acomodada en la salida
    const T = tubo(), P0 = new THREE.Vector3(T[0][0], groundY(...T[0]) + 0.12, T[0][1]), P1 = new THREE.Vector3(T[1][0], groundY(...T[1]) + 0.12, T[1][1]); P1.addScaledVector(P1.clone().sub(P0).normalize(), 0.4); const d = P1.clone().sub(P0), M = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()))
    for (const sube of [0, REBOSE]) { const S0 = new THREE.Vector3(0, sube, 0); b.add('galva', new THREE.CylinderGeometry(0.1, 0.1, d.length(), 18), M.clone().setPosition(P0.clone().add(P1).multiplyScalar(0.5).add(S0)))
    for (const [p, k] of [[P0, -1], [P1, 1]]) b.add('celda', new THREE.CylinderGeometry(0.09, 0.09, 0.01, 18), M.clone().setPosition(p.clone().add(S0).addScaledVector(d, k * 0.004 / d.length()))) }
    // topes de llantas, por el borde de afuera de la zona de parqueo
    for (const u of [-3.4, -1.2, 1, 3.2]) { const p = plat(u, -PLAT.a / 2 + 0.12); b.add('curb', new THREE.BoxGeometry(1.5, 0.16, 0.16), new THREE.Matrix4().makeRotationY(Math.atan2(-PLAT.u[1], PLAT.u[0])).setPosition(p[0], yPlat(u, -PLAT.a / 2) + 0.15, p[1])) }
    for (let z = 22.6; z < 27; z += 0.27) { const top = R(MURO_X + 0.35, z), y0 = groundY(MURO_X, z); for (let y = y0; y < top - 0.05; y += 0.24) if ([0, REBOSE].every(k => Math.hypot(z - T[1][1], y - P1.y - k) > 0.22)) b.add('stone', new THREE.DodecahedronGeometry(0.17 + ((z * 37 + y * 11) % 1 + 1) % 1 * 0.04), new THREE.Matrix4().setPosition(MURO_X + 0.05, y + 0.06, z)) }
}

// Curvas de nivel del modelo, cada metro
export function curvas(X0, X1, Z0, Z1, S = 1) {
    const out = {}, nx = Math.round((X1 - X0) / S), nz = Math.round((Z1 - Z0) / S), H = []
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) H.push(groundY(X0 + i * S, Z0 + j * S))
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, d]) => [X0 + a * S, Z0 + d * S, H[d * (nx + 1) + a]])
        for (const T of [[P[0], P[1], P[2]], [P[0], P[2], P[3]]]) { const h = T.map(q => q[2]); for (let k = Math.ceil(Math.min(...h)); k < Math.max(...h); k++) {
            const s = []; T.forEach((a, n) => { const d = T[(n + 1) % 3]; if ((a[2] < k) !== (d[2] < k)) { const f = (k - a[2]) / (d[2] - a[2]); s.push([a[0] + (d[0] - a[0]) * f, a[1] + (d[1] - a[1]) * f]) } })
            if (s.length === 2) (out[k] ||= []).push(s)
        } }
    }
    return out
}
