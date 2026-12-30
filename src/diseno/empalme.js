import * as THREE from 'three'
import { groundY, nearAxis, VIA, PLACA } from './modelo/terrain'

// Empalme de la placa huella con la vía. GIRO: recorrido del eje trasero de una camioneta de 4,70 m, con radio de 7,2 m, sin pasar el borde de afuera de la vía ni tocar las columnas del portón. El bordillo de adentro y la cerca se corren
export const GIRO = [[-38.64, -0.96], [-38.54, -1.45], [-38.45, -1.94], [-38.36, -2.43], [-38.27, -2.92], [-38.18, -3.42], [-38.09, -3.91], [-38.01, -4.4], [-37.93, -4.9], [-37.87, -5.39], [-37.8, -5.89], [-37.73, -6.38], [-37.65, -6.88], [-37.55, -7.36], [-37.42, -7.85], [-37.26, -8.32], [-37.07, -8.78], [-36.84, -9.23], [-36.59, -9.66], [-36.3, -10.07], [-35.99, -10.46], [-35.65, -10.83], [-35.29, -11.17], [-34.9, -11.49], [-34.49, -11.78], [-34.07, -12.04], [-33.62, -12.27], [-33.16, -12.47], [-32.69, -12.63], [-32.21, -12.77], [-31.72, -12.87], [-31.23, -12.93], [-30.73, -12.96], [-30.23, -12.96], [-29.73, -12.92], [-29.23, -12.85], [-28.75, -12.75], [-28.26, -12.61], [-27.79, -12.44], [-27.33, -12.24], [-26.89, -12.02], [-26.45, -11.78], [-26.02, -11.53]]
export const LLANTAS = [[[-37.73, -0.81], [-37.64, -1.3], [-37.55, -1.78], [-37.46, -2.27], [-37.37, -2.75], [-37.28, -3.25], [-37.19, -3.75], [-37.1, -4.25], [-37.02, -4.76], [-36.95, -5.27], [-36.89, -5.77], [-36.82, -6.25], [-36.74, -6.72], [-36.65, -7.17], [-36.53, -7.6], [-36.39, -8.01], [-36.22, -8.41], [-36.03, -8.8], [-35.8, -9.17], [-35.55, -9.53], [-35.28, -9.87], [-34.98, -10.19], [-34.67, -10.49], [-34.33, -10.77], [-33.97, -11.02], [-33.6, -11.24], [-33.21, -11.44], [-32.81, -11.62], [-32.4, -11.76], [-31.98, -11.88], [-31.55, -11.96], [-31.12, -12.02], [-30.69, -12.05], [-30.25, -12.04], [-29.81, -12.01], [-29.38, -11.94], [-28.95, -11.85], [-28.53, -11.73], [-28.12, -11.58], [-27.71, -11.4], [-27.3, -11.2], [-26.9, -10.98], [-26.5, -10.74]], [[-39.1, -3.82], [-38.99, -4.31], [-38.89, -4.81], [-38.77, -5.3], [-38.67, -5.8], [-38.58, -6.29], [-38.51, -6.78], [-38.46, -7.26], [-38.44, -7.75], [-38.42, -8.24], [-38.36, -8.73], [-38.25, -9.23], [-38.09, -9.74], [-37.86, -10.25], [-37.56, -10.74], [-37.19, -11.22], [-36.8, -11.67], [-36.38, -12.09], [-35.92, -12.48], [-35.44, -12.84], [-34.94, -13.16], [-34.42, -13.45], [-33.87, -13.7], [-33.32, -13.92], [-32.74, -14.09], [-32.16, -14.22], [-31.57, -14.32], [-30.97, -14.37], [-30.38, -14.38], [-29.78, -14.35], [-29.19, -14.27], [-28.6, -14.16], [-28.02, -14.01], [-27.46, -13.81], [-26.91, -13.59], [-26.37, -13.32], [-25.86, -13.02], [-25.37, -12.69], [-24.9, -12.33], [-24.45, -11.96], [-24.02, -11.59], [-23.6, -11.23], [-23.19, -10.89]]] // las que marcan el ancho: trasera de adentro y delantera de afuera
export const VISTA_E = { p: new THREE.Vector3(-44.5, -1.5, 0.5), t: new THREE.Vector3(-34.6, -9.6, -10.2) }
export const VISTA_H = { p: new THREE.Vector3(-55, 3.5, 7), t: new THREE.Vector3(-37.2, -12.6, -2.2) }
export const VISTA_TB = { p: new THREE.Vector3(-44.2, -8.6, -13.4), t: new THREE.Vector3(-38.6, -11, -8.7) }
const Z0 = -15.6, Z1 = -6.4 // tramo de la vía que ocupa la curva
export const RECTO = 5, ANCHO_V = 3.5, RAMPA_FIN = 19.5 // m de recto por ahora, ancho de la vía, m de recto si se llega abajo
const ejeV = (z) => { for (let i = 1; i < VIA.length; i++) if (VIA[i - 1][1] <= z && VIA[i][1] > z) { const [a, b] = [VIA[i - 1], VIA[i]], t = (z - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * t } return VIA[0][0] }
const enV = (z, o) => [ejeV(z) + o * 0.99, z + o * 0.13]
const tira = (z0, z1, o0, o1) => { const n = 10, A = [], B = []; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; A.push(enV(z, o0)); B.push(enV(z, o1)) } return [...A, ...B.reverse()] }
const [g, q] = PLACA.slice(-2), LG = Math.hypot(q[0] - g[0], q[1] - g[1]), u = [(q[0] - g[0]) / LG, (q[1] - g[1]) / LG], enP = (d, o) => [g[0] + u[0] * d - u[1] * o, g[1] + u[1] * d + u[0] * o]
// eje de la placa: el recorrido del carro, cada 25 cm, desde el remate de abajo hasta el portón. Lado positivo: hacia adentro de la curva
const suave = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
export const S0 = 0.5, S1 = 17.1
const enS = (s) => { const i = Math.min(GIRO.length - 2, Math.floor(s / 0.5)), t = s / 0.5 - i, a = GIRO[i], b = GIRO[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] }
export const punto = (s, o) => { const a = enS(Math.max(0, s - 0.6)), b = enS(Math.min(19.9, s + 0.6)), L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = enS(s); return [c[0] - (b[1] - a[1]) / L * o, c[1] + (b[0] - a[0]) / L * o] }
// huellas de 90 cm. La de afuera se arrima a la vía donde haga falta: nunca pasa de 1,65 m del eje de la vía
const mez = (a, c) => (s) => a + (c - a) * suave(6, 9, s) * (1 - suave(15.5, 17, s)), DE_AFUERA = mez(-1.37, -1.58)
const tope = (s) => { const c = enS(s); let o = DE_AFUERA(s); for (let k = 0; k < 14; k++) { const q = punto(s, o); if (q[0] < ejeV(q[1]) && nearAxis(VIA, ...q)[0] > 1.65) o += 0.05 } return o }
const topeS = (s) => (tope(Math.max(0.5, s - 0.75)) + tope(s) + tope(Math.min(17, s + 0.75))) / 3
export const ADENTRO = [mez(0.47, 0.3), mez(1.37, 1.2)], AFUERA = [topeS, (s) => topeS(s) + 0.9]
const FILO = (s) => 1.62 - 0.3 * suave(15, 17, s) // borde de adentro, donde va el bordillo nuevo
const banda = ([f0, f1], s0 = S0, s1 = S1) => { const A = [], B = []; for (let s = s0; s <= s1 + 1e-6; s += 0.25) { A.push(punto(s, f0(s))); B.push(punto(s, f1(s))) } return [A, B] }
const cierra = ([A, B]) => [...A, ...[...B].reverse()]
export const MEDIO = cierra(banda([AFUERA[1], ADENTRO[0]]))
export const HUELLAS = [cierra(banda(ADENTRO)), cierra(banda(AFUERA))], CENTRO = cierra(banda([(s) => topeS(s) - 0.05, () => 1.42], S0, 7))
export const DESPUES = tira(Z1 + RECTO, Z1 + RAMPA_FIN, -1.72, 0.98)
// dentellón y riostras de cada opción, en metros desde abajo
export const POS = [[0.5, 3.7, 6.9, 10.1, 13.3, 16.8], [0.5, 4.6, 8.7, 12.8, 16.8], [0.5, 4.6, 8.7, 12.8, 16.8]]
const JUNTAS = POS[0]
export const RIOSTRAS = JUNTAS.map(s => [punto(s, AFUERA[0](s)), punto(s, ADENTRO[1](s))])

// curva: la franja de la vía, el andén de piedra que hay que bajar y lo que se gana hacia adentro
export const CURVA = [tira(Z0, Z1, -1.75, 1.75), [enP(0.15, -1.2), enP(5.6, -1.2), enP(5.6, 1.75), enP(0.15, 1.75)], cierra(banda([(s) => -0.2 - 1.3 * suave(9, 11.5, s), FILO], 6, 17.2))]
export const BORDE = (() => { const A = []; for (let s = 6; s <= 17.2; s += 0.4) { const q = punto(s, FILO(s) + 0.08); if (nearAxis(VIA, ...q)[0] > 1.6) A.push(q) } return A })()
// Rasante nueva: sobre la vía sigue la rampa; del borde de la vía al portón sube pareja, sin el escalón de hoy
const plano = (x, z) => {
    const [dv, yv] = nearAxis(VIA, x, z); if (dv < 1.75 || x < ejeV(z)) return yv
    const U = Math.max(0, (x - g[0]) * u[0] + (z - g[1]) * u[1]), t = U / Math.max(0.01, U + dv - 1.75)
    return g[2] + (yv - g[2]) * t
}
// por el eje del carro la pendiente es pareja; hacia el borde de afuera vuelve a la rampa, para no estorbar a los que siguen
const EJE = GIRO.map((q, i) => [q, i * 0.5]), SA = 5, SB = 17.2, YA = plano(...enS(SA)), YB = g[2]
export const PENDIENTE = (YB - YA) / (SB - SA)
const proy = (x, z) => {
    let m = 1e9, s = 0, o = 0
    for (let i = 1; i < EJE.length; i++) { const [a, sa] = EJE[i - 1], [b] = EJE[i], e = [b[0] - a[0], b[1] - a[1]], L2 = e[0] ** 2 + e[1] ** 2, t = Math.min(1, Math.max(0, ((x - a[0]) * e[0] + (z - a[1]) * e[1]) / L2)), px = x - a[0] - e[0] * t, pz = z - a[1] - e[1] * t, d = Math.hypot(px, pz); if (d < m) { m = d; s = sa + t * 0.5; o = Math.sign(e[0] * pz - e[1] * px) * d } }
    return [s, o]
}
// cuánto se corre la cerca (x, z) para quedar 40 cm detrás del bordillo
export const correr = (x, z) => { let k = 0; for (; k < 5; k += 0.05) { const [s, o] = proy(x + 0.6 * k, z + 0.8 * k); if (s < 6.5 || o > FILO(s) + 0.45) break } return k }
export function rasante(x, z) {
    const [s, o] = proy(x, z)
    const y = plano(x, z); if (s <= SA || s >= SB) return y
    const c = enS(s), sube = YA + (s - SA) * PENDIENTE - plano(...c)
    return y + sube * suave(-2.4, -1, o) * (1 - suave(2.2, 3.5, o))
}
const dentro = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k }
// La piedra del portón a la vía se queda. Lo nuevo empieza donde ella termina: la cuña por dentro, que amplía el giro, y el pedazo de vía de la curva. En la recta, dos huellas
export const SG = 8
export const PIEDRA = [[-30.09, -11.17], [-28.71, -15.03], [-34.15, -16.98], [-34.28, -15.91], [-34.37, -14.88], [-34.46, -13.85], [-34.56, -12.77]]
export const PLACA_G = [[-35.94, -8.26], [-35.62, -8.94], [-35.34, -9.35], [-34.8, -9.99], [-34.17, -10.54], [-33.48, -10.99], [-32.73, -11.35], [-31.93, -11.6], [-31.27, -11.72], [-34.55, -12.89], [-34.36, -15], [-35.38, -14.51], [-35.97, -14.16], [-36.6, -13.72], [-37.19, -13.22], [-37.62, -12.77], [-37.85, -12.4], [-38.03, -11.95], [-38.16, -11.46], [-38.24, -10.85], [-38.3, -10.31], [-38.37, -9.8], [-38.41, -9.39]]
export const HUELLAS_G = [cierra(banda(ADENTRO, S0, SG)), cierra(banda(AFUERA, S0, SG))], MEDIO_G = cierra(banda([AFUERA[1], ADENTRO[0]], S0, SG)), FIN_C = 15.2 // hasta dónde sube la cuneta
export const BORDE_G = BORDE.filter(([x, z]) => !dentro(PIEDRA, x, z) && x < -31)
// la pendiente se reparte como una lámina tensada entre la piedra, la vía de abajo y el borde de afuera de la vía
const SG_A = 3.5, LAM = (() => { const X0 = -40.4, Z0 = -17.4, h = 0.2, nx = 56, nz = 76, Y = new Float64Array(nx * nz), F = new Uint8Array(nx * nz) // 0 libre, 1 fijo, 2 por fuera
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = X0 + i * h, z = Z0 + j * h, k = j * nx + i, [s, o] = proy(x, z), piedra = dentro(PIEDRA, x, z); Y[k] = plano(x, z); F[k] = piedra || s < SG_A || o < -2.5 || z < -15.1 ? 1 : o > 2.2 || s > 16.5 ? 2 : 0 }
    for (let n = 0; n < 1200; n++) for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; if (F[k]) continue; let t = 0, c = 0; for (const q of [k - 1, k + 1, k - nx, k + nx]) if (F[q] !== 2) { t += Y[q]; c++ } if (c) Y[k] += 1.7 * (t / c - Y[k]) }
    for (let n = 0; n < 6; n++) { const G = F.slice(); for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; if (F[k] !== 2) continue; let t = 0, c = 0; for (const q of [k - 1, k + 1, k - nx, k + nx]) if (F[q] !== 2) { t += Y[q]; c++ } if (c) { Y[k] = t / c; G[k] = 1 } } F.set(G) }
    return (x, z) => { const a = (x - X0) / h, b = (z - Z0) / h, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i > nx - 2 || j > nz - 2) return plano(x, z); const u = a - i, v = b - j, k = j * nx + i; return (Y[k] * (1 - u) + Y[k + 1] * u) * (1 - v) + (Y[k + nx] * (1 - u) + Y[k + nx + 1] * u) * v } })()
export function rasanteG(x, z) { return dentro(PIEDRA, x, z) ? plano(x, z) : LAM(x, z) }
// Rampa completa, solo huellas: del borde de la piedra hasta abajo. Cada borde sigue el recorrido del carro en la curva y la vía en la recta
export const Z_FIN = Z1 + RAMPA_FIN
const tapaS = (f) => { let a = 10, b = 17; if (!dentro(PIEDRA, ...punto(b, f(b)))) return b; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (dentro(PIEDRA, ...punto(m, f(m)))) b = m; else a = m } return a }
const hastaAbajo = (q) => { const o = q[0] - ejeV(q[1]), A = []; for (let k = 0; k <= 58; k++) { const z = Z_FIN + (q[1] - Z_FIN) * k / 58; A.push([ejeV(z) + o, z]) } return A }
export const linea = (f, fin = tapaS(f)) => { const A = hastaAbajo(punto(S0, f(S0))); for (let k = 1; k <= 60; k++) { const s = S0 + (fin - S0) * k / 60; A.push(punto(s, f(s))) } return A }
const LADO_H = (s) => 2.3 + (FILO(s) + 0.05 - 2.3) * suave(4, 8, s)
export const HUELLAS_H = [ADENTRO, AFUERA].map(H => [linea(H[0]), linea(H[1])]), CENTRO_H = [linea(AFUERA[1]), linea(ADENTRO[0])], LADOS_H = [[linea(ADENTRO[1]), linea(LADO_H, tapaS(ADENTRO[1]))], [linea((s) => AFUERA[0](s) - 0.12), linea(AFUERA[0])]]
// tubo de 6 pulgadas y 6 m, solo: pasa por debajo el agua que baja de vez en cuando de la finca de arriba. Sin caja ni rejilla
export const S_TUBO = 7, TUBO = [punto(S_TUBO, 2.15), punto(S_TUBO, -3.85)]
// el piso de hoy se baja debajo de la placa nueva mientras se ve esta obra; con "Hoy" vuelve a su sitio
const LOMO_G = cierra(banda([(s) => 1, (s) => FILO(s) + 0.1], S0, 15.2)), ZONA_G = [PLACA_G, ...HUELLAS_G, MEDIO_G, LOMO_G], ZONA_H = [...HUELLAS_H, CENTRO_H, ...LADOS_H].map(cierra), ZONA_P = [PLACA_G, LOMO_G, tira(-17.5, -0.5, -1.6, 1.6)]
const cercaG = (Z, x, z, m) => !dentro(PIEDRA, x, z) && Z.some(P => dentro(P, x, z) || P.some((a, i) => { const b = P[(i + 1) % P.length], e = [b[0] - a[0], b[1] - a[1]], t = Math.min(1, Math.max(0, ((x - a[0]) * e[0] + (z - a[1]) * e[1]) / (e[0] ** 2 + e[1] ** 2))); return Math.hypot(x - a[0] - e[0] * t, z - a[1] - e[1] * t) < m }))
export function rebaje(scene, mats, propio) {
    const suelo = ['curb', 'dirt', 'verge'].map(k => mats[k]), L = [[], [], []], v = new THREE.Vector3()
    scene.updateMatrixWorld(true)
    scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || propio.includes(o.parent) || !(suelo.includes(o.material) || (o.material.vertexColors && !o.material.isMeshBasicMaterial))) return
        const p = o.geometry.attributes.position, tierra = o.material.vertexColors
        ;[ZONA_G, ZONA_H, ZONA_P].forEach((Z, k) => { const ed = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.x > -29.35 || v.x < -44 || v.z < -18 || v.z > (k === 1 ? 14 : 0) || !cercaG(Z, v.x, v.z, tierra ? 0.6 : 0.05)) continue; const y = rasanteG(v.x, v.z) - (tierra ? 0.24 : 0.12); if (v.y > y && v.y < y + 1.6) ed.push([i, p.getY(i), p.getY(i) - (v.y - y)]) }
            if (ed.length) L[k].push([p, ed]) }) })
    // la cerca del lindero se corre por detrás del bordillo nuevo
    const M = []
    scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || propio.includes(o.parent) || (o.material !== mats.white && o.material !== mats.steel)) return
        const p = o.geometry.attributes.position, ed = []
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.x > -32 || v.x < -37 || v.z < -13 || v.z > -3) continue; const m = correr(v.x, v.z); if (m > 0) ed.push([i, [p.getX(i), p.getY(i), p.getZ(i)], [p.getX(i) + 0.6 * m, p.getY(i) + groundY(v.x + 0.6 * m, v.z + 0.8 * m) - groundY(v.x, v.z), p.getZ(i) + 0.8 * m]]) }
        if (ed.length) M.push([p, ed]) })
    return (on, rampa) => { for (const [X, si] of [[L[0], false], [L[1], false], [L[2], false], [L[rampa], on]]) X.forEach(([p, ed]) => { ed.forEach(([i, a, b]) => p.setY(i, si ? b : a)); p.needsUpdate = true }); M.forEach(([p, ed]) => { ed.forEach(([i, a, b]) => p.setXYZ(i, ...(on ? b : a))); p.needsUpdate = true }) }
}

// 0 reforzada, 1 ajustada, 2 geocelda: el mismo empalme con distinta placa. 3: rampa completa, solo huellas de geocelda
export const empalmeGeo = () => hecho(2), empalmeHuella = () => hecho(3)
export const CUNETA = [mez(1.42, 1.24), mez(1.82, 1.56)], CUNETA_H = CUNETA.map(f => linea(f))
const hecho = (liviano) => ({ dibujar(b) { const R = (x, z) => rasanteG(x, z) - 0.06, celda = liviano > 1
    const cose = (mat, A, B, alto) => { const v = [], q = ([x, z]) => [x, R(x, z) + alto, z]; for (let i = 1; i < A.length; i++) v.push(...q(A[i - 1]), ...q(A[i]), ...q(B[i - 1]), ...q(B[i - 1]), ...q(A[i]), ...q(B[i])); malla(mat, v) }
    const malla = (mat, v) => { // caras hacia arriba
        for (let i = 0; i < v.length; i += 9) { const n = (v[i + 5] - v[i + 2]) * (v[i + 6] - v[i]) - (v[i + 3] - v[i]) * (v[i + 8] - v[i + 2]); if (n < 0) for (let k = 0; k < 3; k++) [v[i + 3 + k], v[i + 6 + k]] = [v[i + 6 + k], v[i + 3 + k]] }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); b.add(mat, geo) }
    const piso = (P, alto, mat = 'stone') => { const v = [], sh = new THREE.ShapeGeometry(new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, z)))), p = sh.attributes.position, ix = sh.index.array
        const parte = (a, m, c) => { const [l, s, t, w] = [[a, m, c], [m, c, a], [c, a, m]].map(([s, t, w]) => [Math.hypot(s[0] - t[0], s[1] - t[1]), s, t, w]).sort((x, y) => y[0] - x[0])[0]
            if (l > 0.4) { const h = [(s[0] + t[0]) / 2, (s[1] + t[1]) / 2]; parte(s, h, w); parte(h, t, w) } else for (const k of [a, m, c]) v.push(k[0], R(k[0], k[1]) + alto, k[1]) }
        for (let i = 0; i < ix.length; i += 3) parte(...[0, 1, 2].map(k => [p.getX(ix[i + k]), p.getY(ix[i + k])])); malla(mat, v) }
    const hilo = (p, r) => { const n = Math.hypot(r[0] - p[0], r[1] - p[1]), x = -(r[1] - p[1]) / n * 0.012, z = (r[0] - p[0]) / n * 0.012; cose('celda', [[p[0] - x, p[1] - z], [r[0] - x, r[1] - z]], [[p[0] + x, p[1] + z], [r[0] + x, r[1] + z]], 0.17) }
    // tubo abierto por las dos puntas, a la altura del piso de hoy en la entrada
    { const [a, c] = TUBO, ya = groundY(...a) + 0.02, A = new THREE.Vector3(a[0], ya, a[1]), C = new THREE.Vector3(c[0], ya - 0.18, c[1]), d = C.clone().sub(A), n = d.length(), M = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()))
        b.add('galva', new THREE.CylinderGeometry(0.084, 0.084, n, 18), M.clone().setPosition(A.clone().add(C).multiplyScalar(0.5)))
        for (const [p, k] of [[A, -1], [C, 1]]) b.add('celda', new THREE.CylinderGeometry(0.074, 0.074, 0.01, 18), M.clone().setPosition(p.clone().addScaledVector(d, k * 0.004 / n))) }
    if (liviano === 3) {
        const mitad = (A, B, t) => A.map((a, i) => [a[0] + (B[i][0] - a[0]) * t, a[1] + (B[i][1] - a[1]) * t]), tramo = ([A, B], n, mat, alto) => { for (let k = 0; k < n; k++) cose(mat, mitad(A, B, k / n), mitad(A, B, (k + 1) / n), alto) }
        tramo(CENTRO_H, 3, 'dirt', 0.12); LADOS_H.forEach(P => tramo(P, 2, 'dirt', 0.12)); tramo(CUNETA_H, 2, 'cuneta', 0.135); cose('raya', mitad(...CUNETA_H, 0.44), mitad(...CUNETA_H, 0.56), 0.142)
        { const [, F] = LADOS_H[0], v = []; const P = F.slice(74).map((a, i) => { const f = F[74 + i + 1] || a, e = F[74 + i - 1] || a, n = Math.hypot(f[0] - e[0], f[1] - e[1]), c = [a[0] - (f[1] - e[1]) / n, a[1] + (f[0] - e[0]) / n]; return [[a[0], R(...a) + 0.11, a[1]], [c[0], groundY(...c) + 0.1, c[1]]] }); for (let k = 1; k < P.length; k++) v.push(...P[k - 1][0], ...P[k][0], ...P[k - 1][1], ...P[k - 1][1], ...P[k][0], ...P[k][1]); malla('dirt', v) }
        HUELLAS_H.forEach(([A, B], h) => {
            const largo = [0]; for (let i = 1; i < A.length; i++) largo.push(largo[i - 1] + (Math.hypot(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1]) + Math.hypot(B[i][0] - B[i - 1][0], B[i][1] - B[i - 1][1])) / 2)
            const T = largo.at(-1), en = (d, t) => { let i = 1; while (i < largo.length - 1 && largo[i] < d) i++; const k = Math.min(1, Math.max(0, (d - largo[i - 1]) / (largo[i] - largo[i - 1]))), p = (P) => [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k], a = p(A), c = p(B); return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t] }
            tramo([A, B], 3, 'placa', 0.15); const a = h ? 17 : 1e9, z = h ? 22 : 1e9 // pedazo de la huella de afuera sin fundir
            for (let d = 0.2; d < T - 0.15; d += 0.16) if (d < a - 0.05 || d > z) cose('raya', [0.1, 0.37, 0.63, 0.9].map(t => en(d, t)), [0.1, 0.37, 0.63, 0.9].map(t => en(d + 0.045, t)), 0.164)
            if (h) { const n = Math.floor((z - a) / 0.12); for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const d = a + i * 0.12, t = (k) => (0.05 + k * 0.1) / 0.9, c = [en(d, t(j)), en(d + 0.12, t(j)), en(d, t(j + 1)), en(d + 0.12, t(j + 1))], up = (i + j) % 2; cose('caja', [c[0], c[1]], [c[2], c[3]], 0.157); hilo(c[up ? 0 : 2], c[up ? 3 : 1]) } } })
        return
    }
    {
        const EN = (q) => dentro(PLACA_G, ...q), [i0, i1] = ADENTRO, [e0, e1] = AFUERA, ab = celda ? 4.5 : SG, A = celda ? 9.3 : 99, B = 11.1 // A y B: pedazo sin fundir, para que se vean las celdas de 18 × 24 cm
        const fino = (P, n) => P.flatMap((a, i) => { const c = P[i + 1]; return c ? Array.from({ length: n }, (_, k) => [a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n]) : [a] })
        const lomo = [(s) => i1(s), (s) => FILO(s) + 0.1]; cose('dirt', ...banda(lomo, S0, FIN_C), 0.06); piso(MEDIO_G, 0.13, liviano ? 'dirt' : 'stone')
        // talud de tierra por fuera del borde de piedra, donde la placa queda más alta que el lote
        { const v = [], P = []; for (let s = 6; s <= FIN_C; s += 0.25) { const a = punto(s, FILO(s) + 0.05), c = punto(s, FILO(s) + 1.1); P.push([[a[0], R(...a) + 0.1, a[1]], [c[0], groundY(...c) + 0.12, c[1]]]) }
            for (let k = 1; k < P.length; k++) v.push(...P[k - 1][0], ...P[k][0], ...P[k - 1][1], ...P[k - 1][1], ...P[k][0], ...P[k][1]); malla('dirt', v) }
        cose('cuneta', ...banda(CUNETA, S0, FIN_C), 0.1); cose('raya', ...[0.46, 0.54].map(k => banda([(s) => CUNETA[0](s) * (1 - k) + CUNETA[1](s) * k, () => 0], S0, FIN_C)[0]), 0.11)
        const raya = (f0, f1, a, b) => { for (let s = a; s < b; s += 0.16) cose('raya', ...[s, s + 0.045].map(k => [0, 0.34, 0.67, 1].map(t => punto(k, f0(k) + 0.1 + (f1(k) - f0(k) - 0.2) * t))), 0.162) }
        cose('placa', ...banda([i0, i1], S0, SG), 0.15); raya(i0, i1, S0 + 0.2, SG - 0.1); cose('placa', ...banda([e0, e1], S0, ab), 0.15); raya(e0, e1, S0 + 0.2, ab - 0.1); if (celda) cose('caja', ...banda([e0, e1], ab, SG), 0.115)
        const q = (s, j) => punto(s, e0(s) + 0.05 + (e1(s) - e0(s) - 0.1) * j / 8)
        for (let i = 0; ab + (i + 1) * 0.12 < SG; i++) for (let j = 0; j < 8; j++) { const s = ab + i * 0.12, up = (i + j) % 2; hilo(q(s, j + (up ? 0 : 1)), q(s + 0.12, j + (up ? 1 : 0))) }
        piso(PLACA_G, 0.15, 'placa')
        for (let s = SG + 0.12; s < 15.4; s += 0.16) if (s < A - 0.05 || s > B) for (let o = -4.8; o < 1.1; o += 0.2) { const p = punto(s, o), r = punto(s, o + 0.2); if (EN(p) && EN(r) && EN(punto(s, o + 0.3)) && EN(punto(s, o - 0.1))) cose('raya', [p, r], [punto(s + 0.045, o), punto(s + 0.045, o + 0.2)], 0.166) }
        const y0 = 1.15; for (let s = A; s < B; s += 0.12) for (let j = 0; j < 50; j++) { const o = y0 - j * 0.09, i = Math.round((s - A) / 0.12), up = (i + j) % 2, c = [punto(s, o), punto(s + 0.12, o), punto(s, o - 0.09), punto(s + 0.12, o - 0.09)]; if (!c.every(EN)) continue; cose('caja', [c[0], c[1]], [c[2], c[3]], 0.157); hilo(c[up ? 0 : 2], c[up ? 3 : 1]) }
    }
    // borde de la cuña
    const bord = (P) => { for (let i = 1; i < P.length; i++) { const [a, c] = [P[i - 1], P[i]], n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 0.5); for (let k = 0; k < n; k++) { const f = (t) => { const x = a[0] + (c[0] - a[0]) * t, z = a[1] + (c[1] - a[1]) * t; return new THREE.Vector3(x, R(x, z) + 0.12, z) }, p0 = f(k / n), p1 = f((k + 1) / n), m = p0.clone().add(p1).multiplyScalar(0.5), L = p0.distanceTo(p1)
        b.add('curb', new THREE.BoxGeometry(L + 0.04, 0.4, 0.16), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, Math.atan2(-(p1.z - p0.z), p1.x - p0.x), Math.atan2(p1.y - p0.y, Math.hypot(p1.x - p0.x, p1.z - p0.z)), 'YZX')).setPosition(m.x, m.y, m.z)) } } }
    bord(BORDE_G)
} })
