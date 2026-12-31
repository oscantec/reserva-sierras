import { groundY } from './modelo/terrain'

// Etapa 2: estructura de la terraza de 4,88 x 2,44 m con placa de fibrocemento de 20 mm, con productos de Homecenter. Predimensionamiento, sin revisión de ingeniero.
export const REF = -1.0, SUBE = 0.7
// 30 dic: el dueño pidió bajarla, también de tamaño. De 6,10 pasa a 4,88 m: cuatro placas enteras
export const L = 4.88, F = 2.44, TOP = REF + SUBE // 4 placas de 1,22 x 2,44
const A = [-5.55, 5.65], t = [0.333, 0.943], n = [-0.943, 0.333], RY = -Math.atan2(t[1], t[0])
export const at = (s, d) => [A[0] + t[0] * s + n[0] * d, A[1] + t[1] * s + n[1] * d]
// Versión económica del 29 dic: 4 apoyos en vez de 6, sin vigas de amarre (el dueño las descartó), correas cada 61 cm y baranda más liviana
const FILA = [0.4, 2.04], COL = [0.99, 3.89], PILOTE = 2.5, PASO = 0.61, BRAZO = 0.85, yC = TOP - 0.02, yV = yC - 0.1, yP = yV - 0.15
const rep = (k, v) => Array(k).fill(v), num = (v, d = 2) => v.toLocaleString('es-CO', { maximumFractionDigits: d })

export function repartir(P) { // cortes en tubos de 6 m, de mayor a menor
    const T = []; [...P].sort((a, b) => b - a).forEach(c => { const k = T.find(q => q.libre >= c - 1e-9); if (k) { k.c.push(c); k.libre -= c } else T.push({ c: [c], libre: 6 - c }) })
    const tipos = {}; T.forEach(q => { const k = q.c.map(v => v.toFixed(2)).join('+'); (tipos[k] ||= { c: q.c, libre: Math.max(0, q.libre), n: 0 }).n++ })
    return { tubos: T.length, usado: P.reduce((a, b) => a + b, 0), tipos: Object.values(tipos).sort((a, b) => b.n - a.n) }
}

export function terraza() {
    const parts = [], c = { col: [], viga: [], vigaB: [], correa: [], poste: [], liv: [], fino: [] }
    const box = (m, s, d, y, l, h, w) => { const [x, z] = at(s, d); parts.push(b => b.rot(m, l, h, w, x, y, z, 0, RY)) }
    const bar = (m, p, q, e) => { const [x0, z0] = at(p[0], p[1]), [x1, z1] = at(q[0], q[1]), dx = x1 - x0, dy = q[2] - p[2], dz = z1 - z0, D = Math.hypot(dx, dy, dz); parts.push(b => b.bar(m, D, e, (x0 + x1) / 2, (p[2] + q[2]) / 2, (z0 + z1) / 2, Math.atan2(-dz, dx), Math.asin(dy / D))); return D }
    // pilotes de 30 cm y columnas
    const base = [[], []]
    FILA.forEach((d, j) => COL.forEach((s, i) => { const g = groundY(...at(s, d)), y0 = Math.min(yP - 0.12, g + 0.1); base[j][i] = y0
        const [x, z] = at(s, d); parts.push(b => b.cyl('concrete', 0.15, 0.15, PILOTE, x, y0 - PILOTE / 2, z, 16))
        box('acero', s, d, y0 + 0.004, 0.2, 0.008, 0.2); box('acero', s, d, (y0 + yP) / 2, 0.1, yP - y0, 0.1); box('acero', s, d, yP - 0.003, 0.2, 0.006, 0.12); c.col.push(Math.ceil((yP - y0) * 20) / 20) }))
    // dos vigas dobles enteras
    FILA.forEach((d, j) => { for (const o of j ? [0] : [-0.025, 0.025]) { box('acero', L / 2, d + o, yV - 0.075, 4.8, 0.15, 0.049); c[j ? 'vigaB' : 'viga'].push(4.8) } })
    // correas de 2,44 m cada 61 cm. De cada perfil salen dos correas y dos travesaños para la junta larga entre placas
    for (let i = 0; i <= 8; i++) { if (i) { box('galva', Math.min(L - 0.025, i * PASO), F / 2, yC - 0.05, 0.05, 0.1, F); c.correa.push(2.44) } else { box('acero', 0.05, F / 2, yC - 0.05, 0.1, 0.1, 2.4); c.col.push(2.4) } // la primera correa es el sobrante del tubo de las columnas
         if (i < 8) { box('galva', (i + 0.5) * PASO, F / 2, yC - 0.05, 0.56, 0.1, 0.05); c.correa.push(0.555) } }
    // riostras: un diagonal por pórtico, ladera abajo, y una tornapunta a 45° en cada columna de abajo, hacia adentro, que acorta la luz de la viga y traba a lo largo
    COL.forEach((s, i) => c.liv.push(bar('acero', [s, FILA[1], base[1][i] + 0.1], [s, FILA[0], yP - 0.06], 0.04)))
    COL.forEach((s, i) => { for (const u of [i ? -BRAZO : BRAZO]) { bar('acero', [s, FILA[1], yP - BRAZO], [s + u, FILA[1], yP], 0.04); c.liv.push(1.2) } })
    // baranda en los tres lados que dan a la ladera: poste cada 1,22 m, soldado a una correa
    const e = 0.03, lados = [[[e, e], [e, F - e], 2], [[e, F - e], [L - e, F - e], 4], [[L - e, F - e], [L - e, e], 2]]
    c.poste.push(...rep(9, 1.2)); c.liv.push(4.88, 2.4, 2.4); c.fino.push(4.88, 2.4, 2.4, ...rep(72, 1))
    lados.forEach(([p, q, k]) => {
        const D = Math.hypot(q[0] - p[0], q[1] - p[1]), en = (u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], enS = p[1] === q[1]
        for (let i = 0; i <= k; i++) box('acero', ...en(i / k), TOP + 0.5, 0.05, 1.2, 0.05)
        for (let i = 1; i < k * 10; i++) if (i % 10) box('acero', ...en(i / (k * 10)), TOP + 0.57, 0.019, 1, 0.019)
        for (const [y, a] of [[0.07, 0.019], [1.08, 0.04]]) box('acero', ...en(0.5), TOP + y, enS ? D : a, a, enS ? a : D)
    })
    const fila = (uso, ref, cod, k, u, trabajo) => ({ uso, ref, cod, trabajo, u, ...repartir(c[k]) }), otro = (uso, ref, cod, cant) => ({ uso, ref, cod, cant })
    const grupos = [
        fila('Columnas (4) y la primera correa', 'Tubo cuadrado 100 × 100 × 2,0 mm × 6 m', '', 'col', 'tubos', 82),
        fila('Viga de arriba (doble)', 'Perfil C Gr50 150 × 50 × 1,5 mm × 6 m negro', '88259', 'viga', 'perfiles', 64),
        fila('Viga de abajo (sencilla)', 'Perfil C Gr50 150 × 50 × 1,5 mm × 6 m negro', '88259', 'vigaB', 'perfiles', 97),
        fila('Correas cada 61 cm y travesaños', 'Perfil C Gr50 100 × 50 × 1,5 mm × 6 m galvanizado', '185176', 'correa', 'perfiles', 53),
        fila('Postes de la baranda (9)', 'Tubo cuadrado 50 × 50 × 2,0 mm × 6 m', '156251', 'poste', 'tubos', 88),
        fila('Tornapuntas (2), riostras (2) y pasamanos', 'Tubo cuadrado 40 × 40 × 1,5 mm × 6 m', '270003', 'liv', 'tubos'),
        fila('Barrotes (72) y tubo de abajo', 'Tubo cuadrado 3/4 × 3/4 pulg. × 0,8 mm × 6 m', '24435', 'fino', 'tubos'),
    ]
    const otros = [
        otro('Piso', 'Placa de fibrocemento Eterboard 20 mm, 122 × 244 cm', '21447', '4 placas, sin cortes'),
        otro('Fijar las placas', 'Tornillo fibrocemento punta broca 8 × 1-3/4 pulg., caja × 100', '', '2 cajas'),
        otro('Juntas', 'Sellador de poliuretano 300 ml', '694945', '1 cartucho'),
        otro('Pintura', 'Anticorrosiva Corrotec negra y esmalte exterior', '232046', '1 y 1 galón'),
        otro('Pilotes (4)', 'Concreto de 21 MPa, 30 cm × 2,50 m cada uno', '', '0,8 m³'),
        otro('Acero de refuerzo', 'Varilla de 3/8, 1/2 y 1/4 pulg. × 6 m', '', '8, 2 y 8 varillas'),
    ]
    const tubos = grupos.reduce((s, g) => s + g.tubos, 0), usado = grupos.reduce((s, g) => s + g.usado, 0)
    return { dibujar: (b) => parts.forEach(p => p(b)), grupos, otros, tubos, sobra: tubos * 6 - usado, uso: usado / (tubos * 6), columnas: c.col, num }
}

// Piso, muebles y escalones: se pueden esconder para ver la estructura
export function acabado() {
    const parts = [], box = (m, s, d, y, l, h, w) => { const [x, z] = at(s, d); parts.push(b => b.rot(m, l, h, w, x, y, z, 0, RY)) }
    // cuatro placas enteras
    for (const [s, d, l] of [[1.22, 0.61, 2.44], [3.66, 0.61, 2.44], [1.22, 1.83, 2.44], [3.66, 1.83, 2.44]]) box('placa', s, d, TOP - 0.01, l - 0.008, 0.02, 1.212)
    const S0 = 3.45, D0 = F / 2, mb = (m, u, v, y, l, h, w) => box(m, S0 + u, D0 + v, TOP + y, l, h, w)
    mb('wood', 0, 0, 0.73, 2.4, 0.05, 0.8); for (const u of [-1.05, 1.05]) for (const v of [-0.33, 0.33]) mb('acero', u, v, 0.35, 0.06, 0.7, 0.06)
    for (const u of [-0.9, -0.3, 0.3, 0.9]) for (const f of [-1, 1]) { const v = f * 0.56; mb('dark', u, v, 0.43, 0.42, 0.05, 0.42); mb('dark', u, v + f * 0.2, 0.68, 0.42, 0.46, 0.04); mb('dark', u, v, 0.21, 0.32, 0.41, 0.32) }
    for (const s of [0.5, 1.35]) { box('white', s, 1.45, TOP + 0.3, 0.6, 0.07, 1.2); box('white', s, 0.8, TOP + 0.5, 0.6, 0.45, 0.07); box('acero', s, 1.45, TOP + 0.14, 0.45, 0.26, 1) }
    for (const [i, h] of [[1, 0.35], [2, 0.18]]) box('stone', 1.4, -0.17 * i - 0.15 * (i - 1), TOP - 0.7 + h / 2, 1.3, h, 0.32)
    return { dibujar: (b) => parts.forEach(p => p(b)) }
}
