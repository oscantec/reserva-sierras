// Terreno del lote. El lindero, la vía, el sendero y el parqueadero salen del archivo de Google Earth;
// las alturas se midieron en las fotos aéreas (metros, 0 = piso de la sala).
const PTS = [2,3,15.00, 9,0,-78.76, 9,12,-72.15, 0,12,31.52, -4,8,-13.51, -5.5,3,1.17, -8.6,3.3,24.48, -16,0.2,31.69, -21,-3.2,31.33, -27,-7.5,39.31, -33,-12.2,-9.11, -11.6,-5,-44.04, -11.5,-9.6,2.30, -6,-11,-6.89, -18,-10,-8.50, -26,-15,-10.98, -31.5,-17,16.47, -26,-4.6,-42.09, -23,3.5,-20.90, -14,8,-16.98, -21.3,14,3.30, -30.5,7.2,20.96, -29.3,13,-3.12, -31.3,18,-24.36, -33.7,22.4,1.55, -36.4,28,1.34, -26,21.5,6.54, -18,23.5,-13.56, -34,41,-16.78, -28,33,14.10, -12,18,8.92, -37.5,-16,-4.17, -38.5,0,-4.37, -40,10,-0.79, -41.5,20,1.83, -42.8,29,4.23, -45,41,6.20, -48,50,4.74, -51,60,0.25, -43.5,54,-3.96, 11.5,11,9.52, 14,11,66.48, 18,11,-29.71, 22,11,25.42, 12,0,52.36, 16,0,-13.57, 22,0,-2.46, 30,1,-3.19, 40,3,0.33, 50,6,2.24, 58,7,0.97, 3,-9,22.44, -8,-15,11.17, -20,-25,-0.16, 5,-25,-4.19, 20,-20,2.09, 40,-15,-2.32, -40,-32,-2.63, 40,-40,-0.84, 70,0,1.46, 70,35,-1.37, 35,25,-2.90, 18,25,-0.38, 4,24,-6.42, -10,28,4.06, -5,42,-4.02, 15,45,0.38, 40,45,0.06, -25,48,6.79, -20,70,-2.49, 30,70,-0.50, -55,0,1.29, -54,21,-5.56, -57,38,-0.54, -55,-20,2.86, -62,62,-2.18, -55,-45,0.53, 0,-45,-1.19, -60,79,-1.52, -66,101,-0.22, -69,120,0.15, -69,131,-6.65, -66,143,-0.85, -112,139.5,0.44, -20,145.5,1.45, -82,129,5.96, -54,128,3.56, -86,108,0.30, -50,104,-0.35, -76,88,-0.89, -46,84,5.35, -65,160,-0.34, -110,160,-0.68, -20,160,-1.75]
const PLANE = [3.9657, 9.1372, -3.4589]
// junto al asador y la carpa el lindero se corrió hasta 2 m hacia afuera: el dueño aclaró que no corta el patio (falta medirlo)
export const LOTE = [[18.9, -3.7], [-6.0, -9.7], [-33.8, -18.4], [-34.5, -11.2], [-35.2, -5.0], [-36.4, 2.6], [-37.9, 10.7], [-38.9, 20.4], [-40.3, 31.1], [-42.3, 39.8], [-45.8, 49.2], [-47.0, 53.7], [-48.9, 59.7], [-44.3, 60.5], [-41.8, 55.2], [-39.7, 51.1], [-38.1, 45.5], [-33.5, 37.4], [-30.4, 32.1], [-24.5, 26.6], [-17.1, 22.2], [-8.7, 18.3], [-2.7, 15.7], [3.0, 14.3], [9.5, 14.0], [12.5, 13.3], [18.6, 12.2], [26.5, 10.6], [33.2, 10.3], [40.6, 9.1], [50.0, 9.5], [57.4, 9.7], [56.9, 4.4]]
// el sendero, como se ve desde arriba en el video: sale de la placa huella, dobla hacia la vía, cruza el puente y baja al parqueadero
export const SENDERO = [[-22.6, -6.9], [-26.6, -5.6], [-25.2, -2.4], [-23.6, 1.6], [-22.2, 6], [-21.2, 10.6], [-21.3, 13.4], [-22.6, 13.9], [-25.4, 11.5], [-28.4, 8.9], [-30.6, 7], [-31.3, 7.4], [-31.2, 9], [-30.3, 11], [-29.4, 13], [-29.9, 15.4], [-31.5, 18.5], [-33.5, 22], [-35.2, 25.2], [-36.4, 28], [-37, 31], [-37.2, 34.4]]
export const PUENTE = [[-33.4, 21.9], [-35.6, 25.9]] // donde el sendero cruza el cauce
// 2 m más largo hacia el cauce (dato del dueño)
export const PARQUEADERO = [[-38.7, 45.1], [-35.9, 40.5], [-32, 32.1], [-36.4, 30.7], [-39.4, 31.4], [-41.8, 40.6], [-42.9, 43.3]]
export const PARQ_Y = -15.3
// ejes con altura: [x, z, y]
// medida con fotos del dueño: la vieja desde el portón (IMG_2305), la del portón cerrado (IMG_8814), la del dron y la tomada desde el patio, que muestra la caída junto a la piscina
export const PLACA = [[-5, 3.5, -1], [-6.6, 3.5, -1.42], [-8.4, 3.35, -2], [-10.6, 2.35, -2.72], [-12.2, 1.1, -3.12], [-15, -2, -3.95], [-17.8, -4.5, -4.72], [-21.2, -7.3, -5.55], [-25.2, -10.8, -6.55], [-29.4, -13.1, -7.4], [-36.4, -15.6, -8.25]] // el portón queda a unos 5,5 m del borde de la vía
const VIA0 = [[-40, -57, -10.4], [-36.4, -36.5, -8.9], [-36.2, -25.8, -8.3], [-35.8, -18.3, -8.2], [-36.4, -11.8, -8.6], [-37.3, -5, -10.4], [-38.3, 0.7, -12.5], [-39.8, 10.7, -15.7], [-40.4, 15.4, -16.8], [-41.1, 20.8, -17.2], [-41.8, 26.9, -16.7], [-43.1, 33.3, -15.9], [-44.6, 39.7, -15.5], [-45.8, 42.8, -15.4], [-48, 49, -15], [-49.7, 55, -14.6], [-51.2, 59.5, -14.3], [-54, 63.5, -13.9], [-60, 78.8, -12.3], [-63.2, 91.7, -10.9], [-65.4, 99, -10.2], [-66.2, 102.8, -9.9], [-67.6, 113.2, -9.6], [-68.9, 121.5, -10.2], [-69.2, 127, -11], [-69, 131, -11.8], [-68, 134.4, -12.5], [-66, 137.6, -13.1], [-64.4, 140.4, -13.4]]
// Rampa (dato del dueño): pendiente constante, sin descanso en la entrada de la placa huella, hasta 2 m después del final del lote
const RAMPA = { pend: 0.3, cruce: -8.25, zCruce: -15.6, zFin: -20.4, abajo: -16.9 }
export const VIA = (() => {
    const L = [0]; for (let i = 1; i < VIA0.length; i++) L.push(L[i - 1] + Math.hypot(VIA0[i][0] - VIA0[i - 1][0], VIA0[i][1] - VIA0[i - 1][1]))
    const en = (s) => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1]); return [0, 1].map(k => VIA0[i - 1][k] + (VIA0[i][k] - VIA0[i - 1][k]) * t) }
    const enZ = (z) => { for (let i = 1; i < VIA0.length; i++) if (VIA0[i - 1][1] <= z && VIA0[i][1] > z) return L[i - 1] + (L[i] - L[i - 1]) * (z - VIA0[i - 1][1]) / (VIA0[i][1] - VIA0[i - 1][1]) }
    const s0 = enZ(RAMPA.zFin), sc = enZ(RAMPA.zCruce), alta = (s) => RAMPA.cruce + (sc - s) * RAMPA.pend, tope = alta(s0), s1 = sc + (RAMPA.cruce - RAMPA.abajo) / RAMPA.pend
    const P = VIA0.map((p, i) => [L[i], p]).filter(([q]) => q < s0 - 1 || q > s1 + 1).map(([q, p]) => [q, q < s0 ? [p[0], p[1], tope + Math.min(0.5, (s0 - q) * 0.03)] : q < s1 + 12 ? [p[0], p[1], Math.min(p[2], RAMPA.abajo + 0.1)] : p])
    for (let q = s0; q < s1; q += 3) P.push([q, [...en(q), alta(q)]])
    P.push([s1, [...en(s1), alta(s1)]])
    return P.sort((a, b) => a[0] - b[0]).map(q => q[1])
})()
// vía pavimentada Bogotá – Anapoima
export const PAVIMENTO = [[-112, 139.5, -16.5], [-90, 141.8, -15], [-66, 143.4, -13.5], [-44, 144.6, -11.8], [-20, 145.4, -9.8]]
// antiguo paso de agua: hoy es una cañada seca que cruza el puente del sendero y la vía
// el dueño lo ubicó más cerca del parqueadero que en el primer modelo: queda a unos 7 m
export const CANADA = [[4, 33.5], [-8, 30.2], [-18, 27.4], [-26, 25.6], [-32.5, 24.2], [-37, 23.9], [-42.8, 22.8], [-50, 23.6], [-64, 26]]
const PATIO = -0.6
// el patio va a nivel junto a la casa y baja suave hacia la piscina
export const patioY = (x) => PATIO - 0.5 * Math.min(1, Math.max(0, (-2.6 - x) / 3.3))
export const BASE = [[-5.9, -5.8], [-1.5, -6.6], [2.7, -3.1], [9.3, -2.9], [9.3, 13.6], [3, 13.9], [-0.6, 12.4], [-3.6, 10.6], [-5.6, 4.4], [-5.9, 0]]
export const PISO_PISCINA = [[-11.3, -9.3], [-5.9, -9.3], [-5.9, 1.4], [-8.6, 1.4], [-11.3, -1.2]]

export const clamp01 = (v) => Math.min(1, Math.max(0, v))
export const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t) }
// distancia a un polígono (negativa por dentro)
export function sdPoly(pts, x, z) {
    let d = Infinity, inside = false
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, az] = pts[j], [bx, bz] = pts[i], ex = bx - ax, ez = bz - az
        const t = clamp01(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))
        d = Math.min(d, (x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2)
        if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside
    }
    return inside ? -Math.sqrt(d) : Math.sqrt(d)
}
// punto más cercano sobre un eje: [distancia, altura]
export function nearAxis(axis, x, z) {
    let best = Infinity, y = 0
    for (let i = 1; i < axis.length; i++) {
        const [ax, az, ay] = axis[i - 1], [bx, bz, by] = axis[i], ex = bx - ax, ez = bz - az
        const t = clamp01(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)), d = (x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2
        if (d < best) { best = d; y = ay + ((by ?? 0) - (ay ?? 0)) * t }
    }
    return [Math.sqrt(best), y]
}
// Ladera entre el patio y la placa huella, frente a la casa: unos 40°, dato del dueño. "extra" es cuánto más baja que en las fotos aéreas, a LADERA_L metros del borde
export const LADERA = { extra: 0 }, LADERA_L = 6, HOMBRO = 0.8, LADERA_GRADOS = 40
function ladera(x, z) {
    if (!LADERA.extra || z < 3 || x > 4) return 0
    const d = sdPoly(BASE, x, z) - HOMBRO; if (d <= 0 || d > 17) return 0
    return LADERA.extra * (d < LADERA_L ? d / LADERA_L : 1 - smooth(LADERA_L, 17, d)) * smooth(3, 5.5, z) * (1 - smooth(-1, 4, x))
}
function natural(x, z) {
    let y = PLANE[0] + (PLANE[1] * x + PLANE[2] * z) / 50
    for (let i = 0; i < PTS.length; i += 3) {
        const r = ((x - PTS[i]) ** 2 + (z - PTS[i + 1]) ** 2) / 2500
        if (r > 0) y += PTS[i + 2] * r * Math.log(r)
    }
    return y
}
// lado de la placa huella que mira a los plátanos y al sendero
const ladoValle = (x, z) => { let i = 1; while (i < PLACA.length - 1 && PLACA[i][0] > x) i++; const a = PLACA[i - 1], b = PLACA[i]; return z > a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) }
export function groundY(x, z) {
    let y = natural(x, z) - ladera(x, z)
    const flat = (d, w, soft, at) => { y += (at - y) * (1 - smooth(w, w + soft, d)) }
    y += (Math.sin(x * 0.55) * Math.cos(z * 0.43) * 0.16 + Math.sin(x * 0.21 + z * 0.3) * 0.18)
    if (z > 120) { const [da, ya] = nearAxis(PAVIMENTO, x, z); flat(da, 4.6, 3, ya) }
    y -= 1.7 * (1 - smooth(0.3, 2.3, nearAxis(CANADA, x, z)[0]))
    flat(sdPoly(PARQUEADERO, x, z), 0.2, 2.2, PARQ_Y)
    const [dv, yv] = nearAxis(VIA, x, z)
    if (z < -4) y += (yv - nearAxis(VIA0, x, z)[1]) * (1 - smooth(4, 16, dv)) * (1 - smooth(-14, -4, z)) // los lados suben con la vía
    flat(dv, 1.8, 2.2, yv)
    flat(sdPoly(BASE, x, z), 0.05, 2.6, patioY(x) - 0.05)
    const [dp, yp] = nearAxis(PLACA, x, z)
    if (x < -8 && x > -29 && ladoValle(x, z)) y -= Math.max(0, y - yp - 0.15) * (1 - smooth(4, 9, dp)) * smooth(-29, -26, x) // hacia los plátanos el terreno no sube: queda a ras del bordillo y baja, como en las fotos
    if (x < -5.4) flat(dp, y > yp && x < -11 ? 2.35 : 1.9, y > yp && x < -14 ? 1.1 : 1.9, yp) // hacia arriba el corte es casi vertical, como en las fotos
    if (z < 0) flat(dv, 1.7, 1.3, yv) // en la entrada manda la vía
    // del portón a la vía la piedra baja pareja, sin escalón, como en la foto del portón
    if (z < -9 && z > -20 && x < -28.5 && x > -36 && dv > 1.6) {
        const [g, q] = PLACA.slice(-2), L = Math.hypot(q[0] - g[0], q[1] - g[1]), a = (q[0] - g[0]) / L, b = (q[1] - g[1]) / L, d = (x - g[0]) * a + (z - g[1]) * b, o = Math.abs(-(x - g[0]) * b + (z - g[1]) * a)
        if (d > 0) y += (g[2] + (yv - g[2]) * d / Math.max(0.01, d + dv - 1.75) - y) * (1 - smooth(2.1, 3.3, o)) * smooth(0, 0.3, d)
    }
    // debajo de la plataforma de la piscina el terreno queda escondido
    const under = smooth(0.45, -0.3, sdPoly(PISO_PISCINA, x, z))
    return y + (Math.min(y, -3.7) - y) * under
}

// Vecindario que se ve en la maqueta: 8 m alrededor del lote, más ancho hacia el bosque
export function edge(x, z) {
    const forest = smooth(9, 14, z) * smooth(-2, 4, x + 26 + (z - 20) * 0.6)
    return sdPoly(LOTE, x, z) - 8 - 7 * forest
}
export const isForest = (x, z) => z > 9 && x > -26 - (z - 20) * 0.6
// lindero izquierdo: cerca viva de limoncillo (swinglea) de punta a punta, y polisombra verde junto a la piscina
export const CERCA_VIVA = [[57, 4], [19, -4.3], [-6, -10.4], [-32.4, -18.6]]
export const POLISOMBRA = [-28, -3]

// Tramo de acceso desde la vía pavimentada: solo se ve en "Cómo llegar"
const TRAMO = VIA.filter(p => p[1] > 54)
export function accessEdge(x, z) {
    const d = Math.min(nearAxis(TRAMO, x, z)[0] - 11, nearAxis(PAVIMENTO.slice(1, 4), x, z)[0] - 9, Math.hypot(x + 80, z - 130) - 10, Math.hypot(x + 44, z - 64) - 19)
    return Math.max(-edge(x, z), d)
}
export const axisLength = (axis) => axis.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - axis[i - 1][0], p[1] - axis[i - 1][1]) : 0), 0)

// Caída promedio de la ladera, medida en LADERA_L metros hacia afuera del bordillo
export const caida = () => { const R = [[-5.4, 5.8], [-4.6, 8], [-3.7, 10.4]].map(([x, z]) => { const u = [-0.9, 0.44], at = (d) => groundY(x + u[0] * d, z + u[1] * d); return at(HOMBRO) - at(HOMBRO + LADERA_L) }); return R.reduce((a, b) => a + b) / R.length }
LADERA.extra = Math.tan((LADERA_GRADOS * Math.PI) / 180) * LADERA_L - caida()
