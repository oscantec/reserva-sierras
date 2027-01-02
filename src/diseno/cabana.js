import * as THREE from 'three'
import { groundY } from './modelo/terrain'
import { at as atT, repartir } from './terraza'

// Cabaña del cuidador, con la forma de la foto del dueño: la A con frente de vidrio, la caja con mirador encima, escalera por fuera, deck a todo lo ancho y marco metálico adelante. 4,88 × 3,66 m para tres personas. Modulada a la placa de 1,22 × 2,44 y al tubo de 6 m. Predimensionamiento
export const LC = 4.88, FC = 3.66, DC = 1.22, DA = 0.61, M = 1.22, PASO = 0.61, PISO = -7.24, CUM = 2.74, MIR = 2.47, CAJA = 2.44, VUELO = 0.62, HC = 2.3
const O = [-13.00, 17.67], GI = 20 * Math.PI / 180, n = [-Math.cos(GI), Math.sin(GI)], t = [-Math.sin(GI), -Math.cos(GI)], RY = -Math.atan2(t[1], t[0])
// s: a lo largo, desde el lado del lindero. d: ladera abajo
export const at = (s, d) => [O[0] + t[0] * s + n[0] * d, O[1] + t[1] * s + n[1] * d]
// ¿El tronco queda debajo o pegado a la cabaña?
export const enCabana = (x, z) => { const a = x - O[0], b = z - O[1], s = a * t[0] + b * t[1], d = a * n[0] + b * n[1]; return s > -0.7 && s < 6.2 && d > -1.1 && d < 5.4 }
export const techo = (s) => s < M ? CUM * s / M : s < CAJA ? CUM - (CUM - 2.5) * (s - M) / (CAJA - M) : HC
// escalera al mirador
export const E0 = 4.9, E1 = 5.65, N = 10, HUELLA = 0.26, PIE = 4.66, DESC = [1.5, 2.06]
export const APOYOS = [0.05, 2.44, 4.83], FILAS = [0.06, 3.6], PILOTES = [1.5, 1.5], PUERTA = [2.6, 3.4], CORRE = [2.55, 4.2], BANO = [3.66, 1.83], DIV = 1.58,
    // tabique de los cuartos, sobre la vigueta de 2,44. Puertas de Homecenter de 70 × 200 que corren por fuera del cuarto: [desde, hasta]
    TAB = 2.44, P_HIJO = [0.86, 1.51], P_PAR = [1.63, 2.28], P_BANO = [1.13, 1.78], HOJA = 0.7, VPAR = [0.84, 1.6, 0.9, 1.7]
const V = (x, y, z) => new THREE.Vector3(x, y, z), vis = (s, d, y, s1, d1, y1) => { const a = at(s, d), b = at(s1, d1); return { p: V(a[0], PISO + y, a[1]), t: V(b[0], PISO + y1, b[1]) } }
export const VISTA_C = vis(5.6, 11.4, 4.6, 2.75, 2.4, 1), VISTA_C2 = vis(5.4, 3.4, 7, 2.5, 2.05, 0), VISTA_C3 = vis(8.6, -3.4, 3.4, 2.6, 0.9, 0.9), VISTA_C7 = vis(2.2, 2.6, 7.2, 1.75, 1.8, 0), VISTA_C6 = vis(2.6, 6.6, 1.25, 0.75, 3.9, 1.65), VISTA_C4 = vis(0.6, 10.2, 0.1, 2.6, 2.2, 0)
// tanques de reserva bajo la terraza, entre sus columnas: dos de 500 L sobre una base de concreto. El agua baja sola a la cabaña
export const TANQUES = { s: [1.88, 3], d: 1.4, y: -1.75, r: 0.465, h: 0.93 }
export const VISTA_C5 = (() => { const a = atT(2.2, 6.6), c = atT(3.05, 1.3); return { p: V(a[0], -0.9, a[1]), t: V(c[0], -1.4, c[1]) } })()
const V0 = PISO - 0.17, VB = V0 - 0.15 // debajo de las viguetas y debajo de las vigas

function taller() {
    const parts = [], alto = [], sitio = { a: parts }, box = (m, s, d, y, l, h, w) => { const [x, z] = at(s, d); sitio.a.push(b => b.rot(m, l, h, w, x, PISO + y, z, 0, RY)) }
    const barra = (m, p, q, h, w = h) => { const [x0, z0] = at(p[0], p[1]), [x1, z1] = at(q[0], q[1]), dx = x1 - x0, dy = q[2] - p[2], dz = z1 - z0, D = Math.hypot(dx, dy, dz)
        sitio.a.push(b => b.add(m, new THREE.BoxGeometry(D, h, w), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, Math.atan2(-dz, dx), Math.asin(dy / D), 'YZX')).setPosition((x0 + x1) / 2, PISO + (p[2] + q[2]) / 2, (z0 + z1) / 2))); return D }
    // lámina con forma y huecos, en el plano de la fachada
    const forma = (m, P, d, huecos = [], e = 0.012) => { const v = ([s, y]) => new THREE.Vector2(s, y), sh = new THREE.Shape(P.map(v)); huecos.forEach(h => sh.holes.push(new THREE.Path(h.map(v)))); const g = new THREE.ExtrudeGeometry(sh, { depth: e, bevelEnabled: false }), [x, z] = at(0, d), X = new THREE.Matrix4().makeBasis(V(t[0], 0, t[1]), V(0, 1, 0), V(-n[0], 0, -n[1])).setPosition(x, PISO, z); sitio.a.push(b => b.add(m, g, X)) }
    return { parts, alto, sitio, box, barra, forma }
}
const rect = (a, b, y0, y1) => [[a, y0], [b, y0], [b, y1], [a, y1]]
// apoyos: cada pilote con su cabeza justo por encima del terreno
export const pies = () => FILAS.map(d => APOYOS.map(s => Math.min(VB - 0.06, groundY(...at(s, d)) + 0.08)))

export function cabana() {
    const { parts, alto, sitio: destino, box, barra, forma } = taller(), arriba = (f) => { destino.a = alto; f(); destino.a = parts }, c = { col: [], viga: [], vigueta: [], fino: [], liv: [], poste: [], barr: [] }, W = 0.07, P = pies()
    FILAS.forEach((d, j) => APOYOS.forEach((s, i) => { const p = P[j][i], [x, z] = at(s, d); parts.push(b => b.cyl('concrete', 0.15, 0.15, PILOTES[j], x, p - PILOTES[j] / 2, z, 16)); box('acero', s, d, p - PISO + 0.004, 0.2, 0.008, 0.2); box('acero', s, d, (p + VB) / 2 - PISO, W, VB - p, W); c.col.push(Math.ceil((VB - p) * 20) / 20) }))
    // dos vigas dobles y viguetas cada 61 cm, que siguen 1,22 m adelante para el deck y 61 cm atrás para el pasillo
    for (const d of FILAS) { box('acero', LC / 2, d, V0 - 0.075 - PISO, LC, 0.15, 0.1); c.viga.push(LC, LC) }
    for (let i = 0; i <= 8; i++) { box('acero', Math.min(LC - 0.025, Math.max(0.025, i * PASO)), (FC + DC - DA) / 2, -0.095, 0.05, 0.15, FC + DC + DA); c[i === 4 ? 'viga' : 'vigueta'].push(FC + DC + DA) } // la de 2,44 va de 2 mm, porque carga el tabique
    // la A: patas izquierdas en cuatro marcos y derechas en los dos de adelante. De cada tubo salen dos
    const F1 = FC - 0.05, F2 = FC + VUELO
    for (const d of [0.05, FC / 2, F1, F2]) { barra('acero', [0.02, d, 0], [M, d, CUM - 0.05], W); c.col.push(3) }
    for (const d of [F1, F2]) { barra('acero', [CAJA, d, 0], [M, d, CUM - 0.05], W); c.col.push(3) }
    for (const d of [0.05, FC / 2, F1]) { barra('acero', [M, d, CUM - 0.05], [CAJA, d, 2.45], W); c.col.push(1.25) }
    // la caja: cuatro parales, vigas adelante y atrás y viguetas del mirador
    for (const d of [0.05, F1]) { for (const s of [CAJA, LC - 0.04]) { box('acero', s, d, HC / 2, W, HC, W); c.col.push(HC) } box('acero', (CAJA + LC) / 2, d === F1 ? FC - 0.025 : 0.025, MIR - 0.095, LC - CAJA + 0.06, 0.15, 0.05); c.viga.push(LC - CAJA) }
    arriba(() => { for (let i = 0; i <= 4; i++) { box('acero', Math.min(LC - 0.025, CAJA + i * PASO), FC / 2, MIR - 0.095, 0.05, 0.15, FC - 0.1); c.vigueta.push(3.56) } })
    // canal del mirador, con el bajante en la esquina de la escalera
    box('acero', (CAJA + LC) / 2, FC + 0.06, MIR - 0.15, LC - CAJA, 0.09, 0.1); box('acero', LC - 0.04, FC + 0.06, (MIR - 0.2 - 0.75) / 2, 0.06, MIR + 0.55, 0.06)
    // diagonales de abajo
    { const h = VB - PISO - 0.03, q = (i) => P[1][i] - PISO + 0.12; barra('acero', [0.05, 3.6, q(0)], [2.44, 3.6, h], 0.04); barra('acero', [4.83, 3.6, q(2)], [2.44, 3.6, h], 0.04); APOYOS.forEach((s, i) => c.liv.push(Math.round(barra('acero', [s, 3.6, q(i)], [s, 0.06, h], 0.04) * 20) / 20)); c.liv.push(3.4, 3.4) }
    // piso: 6 placas; deck: 2; mirador: 3; pasillo de atrás: una partida en dos tiras
    for (const s of [1.22, 3.66]) box('placa', s, -DA / 2, -0.01, 2.434, 0.02, 0.604)
    for (const d of [0.61, 1.83, 3.05, 4.27]) for (const s of [1.22, 3.66]) box('placa', s, d, -0.01, 2.434, 0.02, 1.214)
    arriba(() => { for (const d of [0.61, 1.83, 3.05]) box('placa', (CAJA + LC) / 2, d, MIR - 0.01, 2.434, 0.02, 1.214) })
    // barandas: poste cada 1,22 m y barrotes cada 12 cm
    const baranda = (p, q, k, y, dy = 0) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), en = (u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], Y = (u) => y + dy * u
        for (let i = 0; i <= k; i++) box('acero', ...en(i / k), Y(i / k) + 0.5, 0.05, 1, 0.05); c.poste.push(...Array(k).fill(1.1)); const m = Math.max(1, Math.round(L / 0.12)); for (let i = 1; i < m; i++) { box('acero', ...en(i / m), Y(i / m) + 0.53, 0.019, 0.92, 0.019); c.barr.push(0.92) }
        for (const [h, a, l] of [[0.07, 0.019, 'barr'], [1, 0.04, 'liv']]) c[l].push(Math.round(barra('acero', [...en(0), Y(0) + h], [...en(1), Y(1) + h], a) * 100) / 100) }
    const e = 0.03, D1 = FC + DC - e
    baranda([e, D1], [LC - e, D1], 4, 0); baranda([e, FC + e], [e, D1], 1, 0)
    destino.a = alto
    baranda([CAJA + e, FC - e], [LC - e, FC - e], 2, MIR); baranda([CAJA + e, e], [LC - e, e], 2, MIR); baranda([CAJA + e, e], [CAJA + e, FC - e], 3, MIR); baranda([LC - e, e], [LC - e, DESC[0]], 1, MIR); baranda([LC - e, DESC[1]], [LC - e, FC - e], 1, MIR)
    // escalera: 11 pasos de 22,5 cm; las 10 huellas y el descanso salen de una placa
    { const sc = (E0 + E1) / 2, Rr = MIR / (N + 1); for (let i = 1; i <= N; i++) { const d = PIE - (i - 0.5) * HUELLA; box('placa', sc, d, i * Rr - 0.01, 0.75, 0.02, 0.29); for (const k of [-0.09, 0.09]) box('acero', sc, d + k, i * Rr - 0.045, 0.73, 0.05, 0.025) }
        const dm = (DESC[0] + DESC[1]) / 2; box('placa', sc, dm, MIR - 0.01, 0.75, 0.02, 0.56); for (const k of [-0.2, 0.2]) box('acero', sc, dm + k, MIR - 0.045, 0.73, 0.05, 0.025); c.fino.push(...Array(24).fill(0.73))
        for (const s of [E0 + 0.03, E1 - 0.03]) { barra('acero', [s, PIE + 0.05, -0.06], [s, DESC[1], MIR - 0.13], 0.15, 0.05); box('acero', s, dm, MIR - 0.095, 0.05, 0.15, 0.56); c.viga.push(4.2) }
        for (const d of [4, 4.6]) box('acero', 5.25, d, -0.12, 0.86, 0.1, 0.05)
        baranda([E1 - e, PIE], [E1 - e, DESC[1]], 2, 0.12, MIR - 0.12); baranda([E1 - e, DESC[1]], [E1 - e, DESC[0]], 1, MIR); baranda([E1 - e, DESC[0]], [E0, DESC[0]], 1, MIR) }
    // marco metálico sobre el deck, sin techo, como en la foto
    { const y = HC - 0.08, d1 = FC + DC - 0.06, s0 = CAJA + 0.1, s1 = LC - 0.05; for (const s of [s0, s1]) { box('acero', s, d1, y / 2, 0.05, y, 0.05); c.poste.push(2.2) } barra('acero', [s0, d1, y], [s1, d1, y], 0.05); c.poste.push(2.3); barra('acero', [s0, FC + 0.55, y], [s1, FC + 0.55, y], 0.04); c.liv.push(2.3); for (const s of [s0, (s0 + s1) / 2, s1]) { barra('acero', [s, FC, y], [s, d1, y], 0.04); c.liv.push(1.15) } }
    destino.a = parts
    // muros crema con sus huecos
    const PE = [[0.03, 0], [LC, 0], [LC, HC + 0.02], [CAJA, HC + 0.02], [CAJA, 2.46], [M, CUM - 0.04]], [p0, p1] = PUERTA, [r0, r1] = CORRE
    forma('wall', PE, 0, [rect(p0, p1, 0.01, 2.05), rect(1.25, 2.1, 1, 1.85)]); forma('wall', [[M + 0.05, CUM - 0.08], [CAJA, 0], [LC, 0], [LC, HC + 0.02], [CAJA, HC + 0.02], [CAJA, 2.46]], FC + 0.012, [rect(r0, r1, 0.01, 2.15)])
    // cara de adentro del muro doble
    forma('inner', PE, 0.07, [rect(p0, p1, 0.01, 2.05), rect(1.25, 2.1, 1, 1.85)]); forma('inner', [[M + 0.05, CUM - 0.08], [CAJA, 0], [LC, 0], [LC, HC + 0.02], [CAJA, HC + 0.02], [CAJA, 2.46]], FC - 0.055, [rect(r0, r1, 0.01, 2.15)])
    const lado = (d0, d1, y0, y1) => { for (const [m, x] of [['wall', LC + 0.004], ['inner', LC - 0.056]]) box(m, x, (d0 + d1) / 2, (y0 + y1) / 2, 0.012, y1 - y0, d1 - d0) }, H = HC + 0.02; lado(0, 0.5, 0, H); lado(0.5, 1.1, 0, 1.6); lado(0.5, 1.1, 2, H); lado(1.1, 2.2, 0, H); lado(2.2, 3.3, 0, 1.05); lado(2.2, 3.3, 1.8, H); lado(3.3, FC, 0, H)
    // puerta de entrada, corrediza y ventanas
    { const g = groundY(...at((p0 + p1) / 2, -DA - 0.2)) - PISO; box('concrete', (p0 + p1) / 2, -DA - 0.19, g / 2 - 0.1, 0.9, -g + 0.1, 0.32) } box('verde', (p0 + p1) / 2, -0.01, 1.025, p1 - p0 - 0.02, 2.03, 0.03); box('acero', p0 + 0.1, -0.04, 1, 0.03, 0.14, 0.04)
    const marco = (s0, s1, y0, y1, d) => { for (const s of [s0, s1]) box('acero', s, d, (y0 + y1) / 2, 0.04, y1 - y0 + 0.04, 0.05); for (const y of [y0, y1]) box('acero', (s0 + s1) / 2, d, y, s1 - s0, 0.04, 0.05); box('glassGris', (s0 + s1) / 2, d, (y0 + y1) / 2, s1 - s0, y1 - y0, 0.006) }
    marco(1.25, 2.1, 1, 1.85, 0); marco(r0 + 0.02, r0 + 0.87, 0.03, 2.12, FC - 0.02); marco(r0 + 0.35, r0 + 1.2, 0.03, 2.12, FC + 0.035)
    // frente de la A: vidrio de piso a cumbrera, con dos parales
    forma('glassGris', [[0.08, 0.02], [CAJA - 0.08, 0.02], [M, CUM - 0.12]], FC - 0.02, [], 0.006); for (const s of [0.82, 1.62]) box('acero', s, FC - 0.02, Math.min(techo(s), CUM * (CAJA - s) / M) / 2 - 0.03, 0.04, Math.min(techo(s), CUM * (CAJA - s) / M) - 0.08, 0.04); box('acero', M, FC - 0.02, 0.03, CAJA - 0.1, 0.05, 0.05)
    for (const [d0, d1, y0, y1] of [[0.5, 1.1, 1.6, 2], [2.2, 3.3, 1.05, 1.8]]) { box('glassGris', LC, (d0 + d1) / 2, (y0 + y1) / 2, 0.006, y1 - y0, d1 - d0); for (const d of [d0, d1]) box('acero', LC, d, (y0 + y1) / 2, 0.05, y1 - y0 + 0.04, 0.04); for (const y of [y0, y1]) box('acero', LC, (d0 + d1) / 2, y, 0.05, 0.04, d1 - d0) }
    // divisiones: baño y cuarto
    const [bs, bd] = BANO; box('inner', bs, P_BANO[0] / 2 + 0.03, 1.1, 0.062, 2.2, P_BANO[0] - 0.06); box('inner', bs, 1.805, 1.1, 0.062, 2.2, 0.05); box('inner', bs, 1.455, 2.09, 0.062, 0.22, 0.65); box('inner', (bs + LC) / 2, bd, 1.1, LC - bs, 2.2, 0.062)
    forma('inner', [[0.06, 0], [TAB, 0], [TAB, 2.42], [M, 2.58], [1.16, 2.56]], DIV + 0.02, [], 0.062)
    for (const [a, b] of [[0.06, P_HIJO[0]], [P_HIJO[1], P_PAR[0]], [P_PAR[1], FC - 0.06]]) box('inner', TAB, (a + b) / 2, 1.15, 0.062, 2.3, b - a); for (const [a, b] of [P_HIJO, P_PAR]) box('inner', TAB, (a + b) / 2, 2.14, 0.062, 0.32, b - a)
    // puertas corredizas de los cuartos y del baño, con su riel a la vista
    const hoja = (s, d, k) => { box('verde', s, d, 1.005, 0.035, 1.99, HOJA); box('acero', s + k * 0.03, d + (k > 0 ? 0.27 : -0.27), 1, 0.02, 0.16, 0.03) }; hoja(TAB + 0.06, 0.72, 1); hoja(TAB + 0.06, 2.5, -1); hoja(bs - 0.06, 0.92, -1)
    box('acero', TAB + 0.06, 1.57, 2.04, 0.05, 0.06, 2.86); box('acero', bs - 0.06, 1.12, 2.04, 0.05, 0.06, 1.4)
    { const [a, b, y0, y1] = VPAR; for (const y of [y0, y1]) box('acero', (a + b) / 2, FC - 0.02, y, b - a, 0.05, 0.05); for (const s of [a + 0.02, b - 0.02]) box('acero', s, FC - 0.01, (y0 + y1) / 2, 0.04, y1 - y0, 0.05) }
    // muebles
    const cama = (s, d, l, w, cab) => { box('wood', s, d, 0.13, l, 0.26, w); box('white', s, d, 0.35, l, 0.18, w); box('white', s + (cab ? l / 2 - 0.2 : 0), d, 0.48, 0.32, 0.1, w * 0.75) }
    cama(1.27, 0.5, 1.8, 0.8, true); cama(1.27, 2.9, 1.9, 1.4, true); box('wood', 0.86, 1.28, 0.53, 0.5, 1.05, 0.5); box('wood', 0.86, 1.82, 0.53, 0.5, 1.05, 0.42)
    box('wood', 4.54, 2.76, 0.43, 0.55, 0.86, 1.7); box('slab', 4.52, 2.76, 0.88, 0.6, 0.04, 1.75); box('steel', 4.58, 2.35, 0.905, 0.4, 0.02, 0.45); box('dark', 4.58, 3.2, 0.91, 0.45, 0.02, 0.5)
    box('wood', 2.87, 2.9, 0.73, 0.58, 0.04, 0.8); box('acero', 2.87, 2.9, 0.36, 0.06, 0.72, 0.5); for (const [s, d] of [[3.35, 2.7], [3.35, 3.14], [2.87, 3.46]]) box('dark', s, d, 0.44, 0.32, 0.04, 0.32), box('dark', s, d, 0.21, 0.22, 0.42, 0.22)
    box('white', 4.48, 1, 0.2, 0.55, 0.4, 0.36); box('white', 4.73, 1, 0.55, 0.16, 0.4, 0.4); box('white', 4.63, 1.55, 0.78, 0.36, 0.12, 0.42); box('slab', 4.27, 0.44, 0.03, 1.08, 0.06, 0.72); box('steel', 4.74, 0.44, 1.95, 0.12, 0.04, 0.12)
    // bastidor de muros y divisiones
    c.fino.push(4.6, 4.6, 4.6, 4.6, 4.3, 4.3, 4.3, 0.7, 0.7, 0.7, ...[0.61, 1.83, 2.44, 3.05].map(s => Math.round(techo(s) * 10) / 10), ...[1.83, 2.44, 4.27].map(s => Math.round(techo(s) * 10) / 10), 2.2, 2.2, 2.2, 2.2, 3.66, 3.66, 4.8, 4.0, 2.2, 2.2, 2.2, 2.2, 1.22, 1.22, 1.83, 1.7, 1.7, 3.56, 3.56, 3.56, 3.56) // las cuatro últimas sostienen la cara de adentro de la pared inclinada
    c.liv.push(2.05, 2.05, 0.85, 0.85, 2.05, 2.05, 0.85, 0.85, 2.05, 2.05, 0.8, 0.8, 1.05, 1.05, 0.7, 0.85, 0.85, 0.85, 0.85, 1.1, 1.1, 0.75, 0.75, 1.75, 1.75, 2.4)
    { const Q = TANQUES, [c0, c1] = [atT(2.44, Q.d), atT(3.44, Q.d)], ry = -Math.atan2(c1[1] - c0[1], c1[0] - c0[0]); parts.push(b => b.rot('concrete', 2.3, 0.4, 1.1, c0[0], Q.y - 0.2, c0[1], 0, ry))
        for (const s of Q.s) { const [x, z] = atT(s, Q.d); parts.push(b => { b.cyl('dark', Q.r, Q.r * 0.93, Q.h - 0.1, x, Q.y + (Q.h - 0.1) / 2, z, 28); b.cyl('dark', 0.24, 0.42, 0.1, x, Q.y + Q.h - 0.05, z, 20) }) }
        // tubo de 1" a ras de suelo, de los tanques al baño
        const A = atT(2.44, Q.d + 0.7), B = at(4.75, 0.9), P = Array.from({ length: 25 }, (_, i) => { const x = A[0] + (B[0] - A[0]) * i / 24, z = A[1] + (B[1] - A[1]) * i / 24; return V(x, groundY(x, z) + 0.03, z) })
        parts.push(b => b.add('steel', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 60, 0.03, 8))) }
    const fila = (uso, ref, cod, k, u, trabajo) => ({ uso, ref, cod, trabajo, u, ...repartir(c[k]) }), otro = (uso, ref, cod, cant) => ({ uso, ref, cod, cant })
    const grupos = [fila('Columnas, la A y parales de la caja', 'Tubo cuadrado 70 × 70 × 1,5 mm × 6 m', '156252', 'col', 'tubos', 80), fila('Vigas y zancas de la escalera', 'Perfil C 150 × 50 × 2,0 mm × 6 m', '88262', 'viga', 'perfiles', 86), fila('Viguetas de piso y de mirador', 'Perfil C 150 × 50 × 1,5 mm × 6 m negro', '88259', 'vigueta', 'perfiles', 80),
        fila('Correas, bastidor de muros y peldaños', 'Tubo 50 × 25 × 1,1 mm × 6 m', '183864', 'fino', 'tubos'), fila('Puertas, ventanas, diagonales y pasamanos', 'Tubo cuadrado 40 × 40 × 1,5 mm × 6 m', '270003', 'liv', 'tubos'), fila('Postes de baranda y marco del deck', 'Tubo cuadrado 50 × 50 × 2,0 mm × 6 m', '156251', 'poste', 'tubos', 88), fila('Barrotes', 'Tubo cuadrado 3/4 × 0,8 mm × 6 m', '24435', 'barr', 'tubos')]
    const T = { tienda: 'Tus Techos' }, otros = [otro('Piso, deck, pasillo, mirador y peldaños', 'Placa de fibrocemento 20 mm, 122 × 244 cm', '21447', '13 placas'), otro('Muros, cara de afuera', 'Placa de fibrocemento 8 mm, 122 × 244 cm', '21443', '8 placas'), otro('Muros, cara de adentro, y divisiones por ambas caras', 'Placa de fibrocemento 6 mm, 122 × 244 cm', '21442', '23 placas'), otro('Cuartos y baño', 'Puerta triplex okume 70 × 200 cm', '170153', '3 puertas'), otro('Puertas de adentro', 'Kit de puerta corrediza, riel de 2 m', '877646', '3 kits'), { ...otro('Techo de la A', 'Teja Ruralita Perfil 3 verde, 3,05 m', '', '8 tejas'), ...T }, { ...otro('Entre la A y el mirador', 'Teja Ruralita Perfil 3 verde, 1,52 m', '', '6 tejas'), ...T }, otro('Frente de la A, ventanas y corrediza', 'Policarbonato gris 6 mm, 2,10 × 5,90 m', '608154', '1 lámina')]
    const tubos = grupos.reduce((s, g) => s + g.tubos, 0), usado = grupos.reduce((s, g) => s + g.usado, 0)
    return { dibujar: (b) => parts.forEach(p => p(b)), dibujarAlto: (b) => alto.forEach(p => p(b)), grupos, otros, tubos, sobra: tubos * 6 - usado, uso: usado / (tubos * 6), num: (v, d = 2) => v.toLocaleString('es-CO', { maximumFractionDigits: d }), pie: P }
}
// techo, mirador, escalera y marco aparte, para poder quitarlos y ver adentro
export function cabanaTecho() {
    const { parts, barra } = taller()
    const agua = (p, q, ks, x0, x1, a0, a1) => { const N = Math.round((a1 - a0) / 0.09), L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], o = [-u[1], u[0]], f = (k, e, d) => [p[0] + u[0] * k + o[0] * e, d, p[1] + u[1] * k + o[1] * e]
        for (const k of ks) barra('acero', f(k * L, 0.05, a0 + 0.05), f(k * L, 0.05, a1 - 0.05), 0.05, 0.025)
        for (let i = 0; i < N; i++) { const d = a0 + (i + 0.5) * 0.09, e = i % 2 ? 0.085 : 0.105; barra('verde', f(-x0, e, d), f(L + x1, e, d), 0.012, 0.094) } }
    const F = FC + VUELO + 0.1; agua([0, 0], [M, CUM - 0.02], [0.05, 0.35, 0.66, 0.96], 0.02, 0.06, -0.3, F); agua([M, CUM - 0.02], [CAJA, 2.48], [0.06, 0.92], 0.02, 0.06, -0.3, FC + 0.06)
    agua([M, CUM - 0.02], [CAJA, 0], [], 0.06, -0.02, FC + 0.03, F); barra('verde', [M, -0.3, CUM + 0.1], [M, F, CUM + 0.1], 0.05, 0.2)
    // forro del alero con veta de madera, 61 cm a cada lado, zócalo al pie y tira de luz cálida contra el marco
    { const dF = FC + 0.315, sx = [[0.02, M, 1], [CAJA, M, -1]], Y = CUM - 0.05, P = (a, b, q, u, d) => [a + (b - a) * u + q * 0.05, d, Y * u - 0.02]
        for (const [a, b, q] of sx) { barra('acero', P(a, b, q, 0.01, dF), P(a, b, q, 0.173, dF), 0.01, 0.61); barra('cedro', P(a, b, q, 0.173, dF), P(a, b, q, 0.985, dF), 0.01, 0.61); for (let i = 1; i < 6; i++) barra('teak', P(a, b, q * 1.12, 0.173, dF - 0.305 + i * 0.1), P(a, b, q * 1.12, 0.985, dF - 0.305 + i * 0.1), 0.004, 0.008); barra('led', P(a, b, q * 1.3, 0.173, dF + 0.29), P(a, b, q * 1.3, 0.975, dF + 0.29), 0.02, 0.025) } }
    barra('inner', [0.07, FC / 2, 0.01], [M - 0.03, FC / 2, CUM - 0.13], 0.006, FC - 0.14)
    const k = cabana(); return { dibujar: (b) => { parts.forEach(p => p(b)); k.dibujarAlto(b) } }
}
