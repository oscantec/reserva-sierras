import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { LOTE, SENDERO, PUENTE, BASE, PISO_PISCINA, PARQUEADERO, PARQ_Y, PLACA, VIA, groundY, sdPoly, nearAxis, clamp01, smooth, edge, CANADA, POLISOMBRA, PAVIMENTO, accessEdge } from './terrain'

const lerp = (a, b, t) => a + (b - a) * t
// reparte puntos cada `step` metros sobre un eje; devuelve [x, z, ángulo]
export function along(axis, step, from = 0) {
    const out = []
    let left = from
    for (let i = 1; i < axis.length; i++) {
        const [ax, az] = axis[i - 1], [bx, bz] = axis[i], L = Math.hypot(bx - ax, bz - az), a = Math.atan2(-(bz - az), bx - ax)
        while (left <= L) { out.push([lerp(ax, bx, left / L), lerp(az, bz, left / L), a]); left += step }
        left -= L
    }
    return out
}
// cinta que sigue un eje, entre dos distancias laterales
function ribbon(b, mat, axis, o0, o1, y, lift, keep = () => true) {
    if (o1 - o0 > 1) { // se parte a lo ancho para que siga el terreno
        for (let i = 0; i < 5; i++) ribbon(b, mat, axis, lerp(o0, o1, i / 5), lerp(o0, o1, (i + 1) / 5), y, lift, keep)
        return
    }
    const P = along(axis, 0.8), v = []
    const at = ([x, z, a], o) => { const px = x + Math.sin(a) * o, pz = z + Math.cos(a) * o; return [px, y(px, pz) + lift, pz] }
    for (let i = 1; i < P.length; i++) {
        if (!keep(P[i][0], P[i][1]) || !keep(P[i - 1][0], P[i - 1][1])) continue
        const A = at(P[i - 1], o0), B = at(P[i - 1], o1), C = at(P[i], o0), D = at(P[i], o1)
        v.push(...A, ...B, ...C, ...C, ...B, ...D)
    }
    if (!v.length) return
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); b.add(mat, g)
}

// extremos del portón del parqueadero, sobre la vía
const PORTON_PARQ = [[-41.1, 37], [-42.25, 42.3]]

// Color del suelo: pasto, tierra en los cortes y suelo de bosque
const C = Object.fromEntries(Object.entries({ grass: '#b3ad66', green: '#6b8a45', earth: '#b98a5c', bed: '#a08a68', wood: '#5d7440', path: '#a99a68' }).map(([k, v]) => [k, new THREE.Color(v)]))
const col = new THREE.Color()
export function groundColor(x, z, sd, r) {
    col.copy(C.grass).lerp(C.green, clamp01(0.45 + 0.5 * Math.sin(x * 0.5 + Math.cos(z * 0.45) * 2) * 0.8 + (r - 0.5) * 0.35))
    if (sd > 0) col.lerp(C.wood, 0.25 + 0.55 * smooth(0, 4, sd))
    const bank = smooth(1, 3, x) * (1 - smooth(4.5, 8, -z)) * smooth(2.4, 3.4, -z) * (1 - smooth(9, 14, x)) + smooth(9.2, 9.8, x) * (1 - smooth(12, 16, x)) * (1 - smooth(14, 17, z)) * smooth(-5, -3, z)
        + smooth(-3, -5.5, x) * (1 - smooth(-15, -19, x)) * smooth(-7, -10, z) * (1 - smooth(-12, -15, z))
        + (1 - smooth(1, 4.5, sdPoly(PARQUEADERO, x, z))) + 0.7 * (1 - smooth(1.6, 3.6, nearAxis(VIA, x, z)[0]))
    col.lerp(C.earth, clamp01(bank) * (0.6 + r * 0.3))
    return col.lerp(C.bed, 0.85 * (1 - smooth(0.6, 2, nearAxis(CANADA, x, z)[0])))
}

// Maqueta: el terreno recortado alrededor del lote, con el corte de tierra a la vista
function cutLand(group, random, field, [X0, X1, Z0, Z1]) {
    const S = 1, nx = (X1 - X0) / S, nz = (Z1 - Z0) / S, W = nx + 1
    const sd = new Float32Array(W * (nz + 1)), H = new Float32Array(sd.length)
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + i * S, z = Z0 + j * S, k = j * W + i; sd[k] = field(x, z); if (sd[k] < 2) H[k] = groundY(x, z) }
    const pos = [], colr = [], skirt = [], DEEP = 5
    const put = (p) => { pos.push(p[0], p[1], p[2]); const c = groundColor(p[0], p[2], sdPoly(LOTE, p[0], p[2]), random()); colr.push(c.r, c.g, c.b) }
    const clip = (tri) => {
        const out = [], cut = []
        for (let i = 0; i < 3; i++) {
            const p = tri[i], q = tri[(i + 1) % 3], a = p[3], c = q[3]
            if (a <= 0) out.push(p)
            if ((a <= 0) !== (c <= 0)) { const t = a / (a - c), m = p.map((v, n) => lerp(v, q[n], t)); out.push(m); cut.push([m, a <= 0]) }
        }
        for (let i = 2; i < out.length; i++) { put(out[0]); put(out[i - 1]); put(out[i]) }
        if (cut.length === 2) { const [A, B] = cut[0][1] ? [cut[0][0], cut[1][0]] : [cut[1][0], cut[0][0]]; skirt.push(...A.slice(0, 3), A[0], A[1] - DEEP, A[2], ...B.slice(0, 3), ...B.slice(0, 3), A[0], A[1] - DEEP, A[2], B[0], B[1] - DEEP, B[2]) }
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const k = j * W + i, q = [k, k + 1, k + W, k + W + 1]
        if (q.every(n => sd[n] > 0)) continue
        const v = q.map((n, m) => [X0 + (i + (m & 1)) * S, H[n], Z0 + (j + (m >> 1)) * S, sd[n]])
        clip([v[0], v[2], v[1]]); clip([v[1], v[2], v[3]])
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.computeVertexNormals()
    const land = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); land.receiveShadow = true; group.add(land)
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(skirt, 3)); s.computeVertexNormals()
    group.add(new THREE.Mesh(s, new THREE.MeshStandardMaterial({ color: '#9a7350', roughness: 1, side: THREE.DoubleSide })))
}

// Lo que se ve siempre: vía, placa huella, portón, sendero, parqueadero y cerca
export function lotDetails(b) {
    const inside = (x, z) => edge(x, z) < -0.6
    // vía destapada con sus dos huellas y pasto en el centro
    ribbon(b, 'dirt', VIA, -1.75, -0.38, groundY, 0.07, inside); ribbon(b, 'dirt', VIA, 0.38, 1.75, groundY, 0.07, inside); ribbon(b, 'verge', VIA, -0.42, 0.42, groundY, 0.06, (x, z) => inside(x, z) && Math.hypot(x + 36.4, z + 15.6) > 2.6)
    // placa huella: piedra, dos huellas de concreto rayado y bordillo
    const drive = PLACA.slice(0, -1)
    // junto a la piscina el terreno no baja: la placa llega a su nivel y entre el bordillo y el muro queda una franja de tierra
    const placaY = (x, z) => (sdPoly(PISO_PISCINA, x, z) < 0.6 ? Math.max(groundY(x, z), nearAxis(PLACA, x, z)[1]) : groundY(x, z)), huellas = drive.slice(2)
    ribbon(b, 'stone', drive, -1.55, 1.55, placaY, 0.08)
    ribbon(b, 'concrete', huellas, -1.45, -0.55, placaY, 0.15); ribbon(b, 'concrete', huellas, 0.55, 1.45, placaY, 0.15)
    const alMuro = ([x, z, a]) => { if (x > -6.6) return x < -5.5 ? z - 1.25 : 0; for (let o = 1.55; o < 3.6; o += 0.05) if (sdPoly(PISO_PISCINA, x + Math.sin(a) * o, z + Math.cos(a) * o) < -0.12) return o; return 0 }
    { const F = along(drive, 0.4).map(p => [p, alMuro(p)]), v = []
        for (let i = 1; i < F.length; i++) if (F[i][1] && F[i - 1][1]) {
            const at = ([[x, z, a], o], k) => { const w = 1.55 + (o - 1.55) * k, px = x + Math.sin(a) * w, pz = z + Math.cos(a) * w; const y = nearAxis(PLACA, px, pz)[1] + 0.12; return [px, lerp(y, Math.min(y, -1.65), Math.min(1, k * 1.5)), pz] } // contra el muro queda por debajo del piso de la piscina
            for (let k = 0; k < 3; k++) { const A = at(F[i - 1], k / 3), B = at(F[i - 1], (k + 1) / 3), C = at(F[i], k / 3), D = at(F[i], (k + 1) / 3); v.push(...A, ...B, ...C, ...C, ...B, ...D) }
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); b.add('dirt', g) }
    for (const [x, z, a] of along(drive, 0.55, 1)) for (const o of [-1.62, 1.62]) {
        const px = x + Math.sin(a) * o, pz = z + Math.cos(a) * o
        if (sdPoly(PISO_PISCINA, px, pz) > 0.05 && (o > 0 || x < -6.2)) { // el bordillo sigue la pendiente
            const y = (k) => nearAxis(PLACA, x + Math.cos(a) * k, z - Math.sin(a) * k)[1], t = Math.atan2(y(0.25) - y(-0.25), 0.5)
            b.add('curb', new THREE.BoxGeometry(0.6, 0.34, 0.16), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, a, t, 'YZX')).setPosition(px, y(0) + 0.08, pz))
        }
    }
    // del portón a la vía la placa sigue en piedra, con borde de concreto, y termina pegada a la vía
    { const [p, q] = PLACA.slice(-2), L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = (L - 1.95) / L, fin = [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], t2 = (L - 1.65) / L
        ribbon(b, 'stone', [p, fin], -1.9, 1.9, groundY, 0.08); for (const o of [-2.05, 1.8]) ribbon(b, 'concrete', [p, fin], o, o + 0.25, groundY, 0.1)
        ribbon(b, 'concrete', [fin, [lerp(p[0], q[0], t2), lerp(p[1], q[1], t2)]], -2.05, 2.05, groundY, 0.1) }

    // portón: columnas blancas, techo rojo en cercha y dos hojas de madera abiertas
    const [gx, gz, gy] = PLACA[PLACA.length - 2], [hx, hz] = PLACA[PLACA.length - 1], ga = Math.atan2(-(hz - gz), hx - gx)
    const G = (u, w) => [gx + Math.cos(ga) * u + Math.sin(ga) * w, gz - Math.sin(ga) * u + Math.cos(ga) * w]
    for (const w of [-2, 2]) {
        const [x, z] = G(0, w), y = groundY(x, z)
        b.rot('white', 0.5, 2.6 + gy - y + 0.6, 0.5, x, (gy + 2.6 + y - 0.6) / 2, z, 0, ga)
        for (const u of [-0.18, 0.18]) { const [px, pz] = G(u, w); b.rot('dark', 0.06, 1.1, 0.06, px, gy + 3.1, pz, 0, ga) }
        const s = Math.sign(w), [lx, lz] = G(-0.95, w - s * 0.2), la = ga + s * 0.18
        b.rot('gate', 1.75, 2, 0.07, lx, gy + 1.25, lz, 0, la); for (const v of [0.3, 1.25, 2.2]) b.rot('dark', 1.8, 0.07, 0.1, lx, gy + v, lz, 0, la)
    }
    const [rx, rz] = G(0, 0), roof = new THREE.BoxGeometry(1.9, 0.07, 5.2)
    b.add('redroof', roof, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, ga, 0.2, 'YXZ')).setPosition(rx, gy + 3.75, rz))
    for (let i = 0; i <= 13; i++) b.add('redroof', new THREE.BoxGeometry(1.92, 0.05, 0.05), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, ga, 0.2, 'YXZ')).setPosition(...(() => { const [x, z] = G(0, -2.55 + i * 0.392); return [x, gy + 3.8, z] })()))

    // sendero en losas de concreto; donde la bajada es fuerte quedan como escalones
    const [p0, p1] = PUENTE, onBridge = (x, z) => { const ex = p1[0] - p0[0], ez = p1[1] - p0[1], k = ((x - p0[0]) * ex + (z - p0[1]) * ez) / (ex * ex + ez * ez); return k > -0.04 && k < 1.04 && Math.abs((x - p0[0]) * ez - (z - p0[1]) * ex) / Math.hypot(ex, ez) < 0.5 }
    along(SENDERO, 0.52).forEach(([x, z, a]) => { if (!onBridge(x, z) && z < 29.6) b.rot('path', 0.42, 0.2, 1.05, x, groundY(x, z) + 0.03, z, 0, a) })
    ribbon(b, 'dirt', SENDERO.slice(-3), -0.6, 0.6, groundY, 0.05)
    // puente con barandas
    const ends = [[p0, -1], [p1, 1]].map(([p, s]) => { const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), x = p[0] + ((p1[0] - p0[0]) / L) * s * 0.4, z = p[1] + ((p1[1] - p0[1]) / L) * s * 0.4; return groundY(x, z) + 0.1 })
    { const [y0, y1] = ends, L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), a = Math.atan2(-(p1[1] - p0[1]), p1[0] - p0[0]), tilt = Math.atan2(y1 - y0, L), n = 4
        const put = (mat, w, h, d, u, dy, side) => { const x = lerp(p0[0], p1[0], u) + Math.sin(a) * side, z = lerp(p0[1], p1[1], u) + Math.cos(a) * side; b.add(mat, new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, a, tilt, 'YZX')).setPosition(x, lerp(y0, y1, u) + dy, z)) }
        put('path', L + 0.9, 0.2, 1.2, 0.5, 0, 0)
        for (const s of [-0.58, 0.58]) { for (let i = 0; i <= n; i++) put('alu', 0.06, 0.95, 0.06, i / n, 0.5, s); for (const h of [0.35, 0.65, 0.96]) put('alu', L, 0.05, 0.05, 0.5, h, s) }
    }
    // bordillo del patio hacia el jardín, y los dos curvos junto a la piscina
    const curbs = (pts, h = 0.22) => along(pts, 0.5).forEach(([x, z, a]) => b.rot('curb', 0.52, h + 0.25, 0.16, x, Math.max(groundY(x, z), -1.2) + h / 2 - 0.06, z, 0, a))
    curbs([[-5.4, 5.6], [-3.6, 10.7], [-0.6, 12.5], [2.8, 14]])
    const arc = (cx, cz, r, a0, a1) => [...Array(9)].map((_, i) => { const a = a0 + ((a1 - a0) * i) / 8; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r] })
    curbs(arc(-7.1, -9.4, 1.9, -0.1, -1.75), 0.3)
    // polisombra verde: el borde de arriba va a nivel, así que entre más baja el terreno, más alta es
    const [s0, s1] = POLISOMBRA, line = (x) => -10.4 + (x + 6) * 0.31 - 1.25, slopeA = Math.atan2(-0.31, 1), top = groundY(s1, line(s1)) + 2.5
    for (let x = s0; x < s1 - 0.1; x += 2.5) {
        const xa = x, xb = x + 2.5, v = [], n = 5
        for (let i = 0; i < n; i++) {
            const p = lerp(xa, xb, i / n), q = lerp(xa, xb, (i + 1) / n), A = [p, groundY(p, line(p)) - 0.1, line(p)], B = [q, groundY(q, line(q)) - 0.1, line(q)], C = [q, top, line(q)], D = [p, top, line(p)]
            v.push(...A, ...B, ...C, ...A, ...C, ...D)
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); b.add('screen', g)
        for (const p of x + 2.6 > s1 ? [xa, xb] : [xa]) { const y = groundY(p, line(p)); b.cyl('steel', 0.05, 0.05, top - y + 0.15, p, (top + y) / 2, line(p) + 0.05, 6) }
        for (let y = top; y > groundY(xb, line(xb)); y -= 1.9) b.rot('steel', 2.62, 0.05, 0.05, (xa + xb) / 2, y, line((xa + xb) / 2) + 0.05, 0, slopeA)
    }
    // tanques de agua en la parte alta, bajo su cubierta de polisombra
    for (const [x, z] of [[44.5, 6.2], [46.3, 6.5]]) { const y = groundY(x, z); b.cyl('dark', 0.72, 0.78, 1.5, x, y + 0.75, z, 18); b.cyl('dark', 0.3, 0.72, 0.28, x, y + 1.64, z, 18) }
    { const c = [[43, 4.7], [47.8, 5.3], [47.5, 8], [42.7, 7.4]], top = groundY(47, 6.5) + 2.5, v = c.map(([x, z], i) => [x, top + (i % 2 ? 0.25 : 0), z])
        c.forEach(([x, z]) => { const y = groundY(x, z); b.box('white', x - 0.05, x + 0.05, y - 0.2, top + 0.1, z - 0.05, z + 0.05) })
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...v[0], ...v[2], ...v[1], ...v[0], ...v[3], ...v[2]], 3)); g.computeVertexNormals(); b.add('shade', g) }
    // piedras de la cañada seca
    along(CANADA, 0.75).forEach(([x, z, a], i) => {
        if (sdPoly(LOTE, x, z) > 0 || nearAxis(VIA, x, z)[0] < 2.2) return // en el bosque no se ve: lo tapan los árboles
        const o = Math.sin(i * 12.9) * 0.85, s = 0.16 + 0.2 * Math.abs(Math.sin(i * 7.3)), px = x + Math.sin(a) * o, pz = z + Math.cos(a) * o
        b.add('rock', new THREE.IcosahedronGeometry(s, 0).scale(1.3, 0.7, 1), new THREE.Matrix4().makeRotationY(i).setPosition(px, groundY(px, pz) + s * 0.25, pz))
    })

    // parqueadero: piso afirmado, polisombra negra sobre parales, puerta de malla y un carro
    const sh = new THREE.Shape(PARQUEADERO.map(([x, z]) => new THREE.Vector2(x, -z)))
    b.add('dirt', new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), new THREE.Matrix4().makeTranslation(0, PARQ_Y + 0.05, 0))
    const S = [[-39.4, 32.6], [-33.4, 33.9], [-36.4, 40.4], [-41, 40.2]]
    S.forEach(([x, z]) => b.cyl('white', 0.05, 0.05, 2.7, x, PARQ_Y + 1.35, z, 8))
    const h = [2.65, 3.05, 2.95, 2.55], q = S.map(([x, z], i) => [x, PARQ_Y + h[i], z]), sg = new THREE.BufferGeometry()
    sg.setAttribute('position', new THREE.Float32BufferAttribute([...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2]], 3)); sg.computeVertexNormals(); b.add('shade', sg)
    car(b, -37, 36.8, PARQ_Y + 0.05, 0.16)
// portón del parqueadero: dos hojas de tubo blanco con malla y refuerzos en las esquinas
    { const [[ax, az], [bx, bz]] = PORTON_PARQ, W = Math.hypot(bx - ax, bz - az), a = Math.atan2(-(bz - az), bx - ax), y0 = PARQ_Y + 0.08
        const put = (mat, w, h, d, u, y, tilt = 0) => b.add(mat, new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, a, tilt, 'YZX')).setPosition(ax + ((bx - ax) * u) / W, y0 + y, az + ((bz - az) * u) / W))
        for (const u of [0, W]) put('white', 0.16, 2.1, 0.16, u, 0.9)
        for (const s of [0, 1]) { const u0 = 0.14 + s * (W / 2 - 0.05), w = W / 2 - 0.23, um = u0 + w / 2, out = s ? u0 + w : u0, dir = s ? -1 : 1
            for (const y of [0.18, 1.72]) put('white', w, 0.07, 0.07, um, y); for (const u of [u0, u0 + w]) put('white', 0.07, 1.6, 0.07, u, 0.95)
            put('white', w - 0.3, 0.045, 0.045, um, 1.5); put('white', 0.045, 1.3, 0.045, out + dir * 0.18, 0.85)
            put('white', 0.62, 0.05, 0.05, out + dir * 0.26, 1.5, dir * 0.72); put('glassMesh', w, 1.5, 0.012, um, 0.95) }
        put('steel', 0.1, 0.14, 0.12, W / 2, 1.05)
    }

    // cerca del lindero: postes blancos con alambre
    const ring = [...LOTE, LOTE[0]], free = ([x, z]) => nearAxis(PLACA, x, z)[0] > 2.4 && sdPoly(PARQUEADERO, x, z) > -0.3 && !(x > -12 && x < -5 && z > -10 && z < -8) && nearAxis(PORTON_PARQ, x, z)[0] > 0.7
    const posts = along(ring, 2.4)
    posts.forEach(p => { if (free(p)) b.rot('white', 0.13, 1.7, 0.13, p[0], groundY(p[0], p[1]) + 0.7, p[1], 0, p[2]) })
    for (let i = 1; i < posts.length; i++) {
        const p = posts[i - 1], n = posts[i]; if (!free(p) || !free(n)) continue
        const y0 = groundY(p[0], p[1]), y1 = groundY(n[0], n[1]), L = Math.hypot(n[0] - p[0], n[1] - p[1]), a = Math.atan2(-(n[1] - p[1]), n[0] - p[0])
        for (const k of [0.6, 1.05, 1.45]) b.add('steel', new THREE.BoxGeometry(Math.hypot(L, y1 - y0), 0.02, 0.02), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, a, Math.atan2(y1 - y0, L), 'YZX')).setPosition((p[0] + n[0]) / 2, (y0 + y1) / 2 + k, (p[1] + n[1]) / 2))
    }
}
function car(b, x, z, y, a) {
    const put = (m, w, h, d, u, v, s = 0) => b.rot(m, w, h, d, x + Math.sin(a) * u + Math.cos(a) * s, y + v, z + Math.cos(a) * u - Math.sin(a) * s, 0, a)
    put('white', 1.85, 0.62, 4.6, 0, 0.72); put('white', 1.7, 0.1, 2.5, -0.35, 1.72); put('dark', 1.66, 0.62, 2.7, -0.35, 1.35)
    for (const u of [-1.45, -0.35, 0.85]) put('white', 1.72, 0.64, 0.12, u, 1.36)
    for (const u of [-1.45, 1.45]) for (const s of [-0.85, 0.85]) b.add('dark', new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14).rotateZ(Math.PI / 2).rotateY(a), new THREE.Matrix4().makeTranslation(x + Math.sin(a) * u + Math.cos(a) * s, y + 0.36, z + Math.cos(a) * u - Math.sin(a) * s))
}

// Solo en la vista del lote: terreno recortado y línea del lindero
export function buildLot(group, random) {
    cutLand(group, random, edge, [-72, 80, -36, 90])
    const ring = [...LOTE, LOTE[0]], v = []
    const P = along(ring, 0.7); P.push(P[0])
    for (let i = 1; i < P.length; i++) {
        const [ax, az] = P[i - 1], [bx, bz] = P[i], a = Math.atan2(-(bz - az), bx - ax), ox = Math.sin(a) * 0.22, oz = Math.cos(a) * 0.22
        const ya = groundY(ax, az), yb = groundY(bx, bz), q = [[ax - ox, ya, az - oz], [ax + ox, ya, az + oz], [bx - ox, yb, bz - oz], [bx + ox, yb, bz + oz]].map(p => [p[0], p[1] + 0.3, p[2]])
        v.push(...q[0], ...q[1], ...q[2], ...q[2], ...q[1], ...q[3])
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
    group.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffb43a', side: THREE.DoubleSide, toneMapped: false })))
}

// Desde la vía pavimentada hasta el lote
export function buildAccess(group, b, random) {
    cutLand(group, random, accessEdge, [-110, -24, 34, 158])
    const inside = (x, z) => accessEdge(x, z) < -0.5, flatY = (x, z) => groundY(x, z)
    const old = (x, z) => inside(x, z) && z < 119, neu = (x, z) => inside(x, z) && z >= 118 && nearAxis(PAVIMENTO, x, z)[0] > 3.6
    ribbon(b, 'dirt', VIA, -1.75, -0.38, flatY, 0.08, old); ribbon(b, 'dirt', VIA, 0.38, 1.75, flatY, 0.08, old); ribbon(b, 'verge', VIA, -0.42, 0.42, flatY, 0.07, old)
    ribbon(b, 'stone', VIA, -1.9, 1.9, flatY, 0.09, neu)
    ribbon(b, 'asphalt', PAVIMENTO, -3.9, 3.9, flatY, 0.1, inside)
    for (const o of [-0.22, 0.12]) ribbon(b, 'yellow', PAVIMENTO, o, o + 0.12, flatY, 0.14, inside)
    for (const o of [-3.55, 3.43]) ribbon(b, 'white', PAVIMENTO, o, o + 0.12, flatY, 0.14, inside)
    // sardinel, seto y muro de piedra a los lados de la entrada
    along(PAVIMENTO, 0.8).forEach(([x, z, a]) => { const px = x - Math.sin(a) * 4.1, pz = z - Math.cos(a) * 4.1; if (inside(px, pz) && (px < -70 || px > -60)) b.rot('concrete', 0.8, 0.45, 0.2, px, groundY(x, z) + 0.12, pz, 0, a) })
    along([[-62.6, 137.2], [-65, 133.6], [-66.4, 129.5]], 0.6).forEach(([x, z, a]) => b.rot('stone', 0.62, 1.5, 0.35, x, groundY(x, z) + 0.45, z, 0, a))
    // finca vecina con portón de madera, poste de luz y señal amarilla: las referencias de la foto
    const gx = -74.6, gz = 130.8, gy = groundY(gx, gz), ga = 0.35, at = (u, v) => [gx + Math.cos(ga) * u + Math.sin(ga) * v, gz - Math.sin(ga) * u + Math.cos(ga) * v]
    for (const u of [-1.7, 1.7]) { const [x, z] = at(u, 0); b.rot('ocre', 0.8, 3.6, 0.8, x, gy + 1.3, z, 0, ga) }
    { const [x, z] = at(0, 0); b.rot('gate', 2.7, 2.7, 0.12, x, gy + 1.35, z, 0, ga); b.rot('dark', 0.1, 2.7, 0.18, x, gy + 1.35, z, 0, ga); b.rot('dark', 2.7, 0.1, 0.18, x, gy + 1.5, z, 0, ga); b.rot('brownroof', 5, 0.16, 1.9, x, gy + 3.25, z, 0.18, ga) }
    const hx = -83, hz = 128.6, hy = groundY(hx, hz)
    b.rot('ocre', 8, 4, 5.5, hx, hy + 0.9, hz, 0, 0.1); b.add('brownroof', new THREE.ConeGeometry(6.6, 1.7, 4, 1).rotateY(Math.PI / 4).scale(1.05, 1, 0.8), new THREE.Matrix4().makeRotationY(0.1).setPosition(hx, hy + 3.7, hz))
    for (const u of [-2, 1.6]) b.rot('dark', 1.3, 1.1, 0.1, hx + u, hy + 1.6, hz + 2.8, 0, 0.1)
    const px = -76.5, pz = 137.4, py = groundY(px, pz); b.cyl('concrete', 0.13, 0.2, 9, px, py + 4.4, pz, 8); b.box('steel', px - 0.9, px + 0.9, py + 8.2, py + 8.3, pz - 0.05, pz + 0.05)
    const sx = -88, sz = 137, sy = groundY(sx, sz); for (const d of [-0.35, 0.35]) b.cyl('white', 0.04, 0.04, 2, sx + d, sy + 1, sz, 6)
    b.add('yellow', new THREE.BoxGeometry(1.1, 1.1, 0.06).rotateZ(Math.PI / 4), new THREE.Matrix4().makeTranslation(sx, sy + 2.3, sz)); b.add('dark', new THREE.BoxGeometry(0.6, 0.18, 0.08).rotateZ(-0.5), new THREE.Matrix4().makeTranslation(sx, sy + 2.3, sz + 0.01))
}

// Rutas del recorrido "Cómo llegar": cinta con flechas, en el sentido en que se camina o se maneja
export function buildRoutes(group) {
    const flip = (axis) => [...axis].reverse().map(p => [p[0], p[1]]), drive = PLACA.map(p => [p[0], p[1]])
    // por la vía pavimentada se viene de Bogotá por el carril derecho, el mismo lado de la entrada
    const via = flip(VIA).filter(p => edge(p[0], p[1]) < -1.5)
    const toPark = [[-40, 143], [-50, 142.5], [-57, 142.1], [-60.5, 141.5], [-63.2, 140]].concat(flip(VIA).filter(p => p[1] > 42 && p[1] < 137.5)).concat([[-43.4, 40.6], [-41.6, 39.6], [-39.6, 39.1]]), toGate = via.filter(p => p[1] < 45 && p[1] > -13).concat([[-36, -15]])
    const routes = {
        via: [toPark, '#f0791f'], carro: [toGate.concat(flip(drive).slice(1), [[-3.2, 3.4]]), '#d63a2a'],
        pie: [[[-37.4, 36]].concat(flip(SENDERO).slice(1), drive.filter(p => p[0] > -22).reverse(), [[-3, 3]]), '#f0791f'],
    }
    const out = {}
    for (const [k, [axis, color]] of Object.entries(routes)) {
        const list = { r: [], w: [] }, b = { add: (m, g) => list[m].push(g) }
        const y = (x, z) => { const ex = PUENTE[1][0] - PUENTE[0][0], ez = PUENTE[1][1] - PUENTE[0][1], q = clamp01(((x - PUENTE[0][0]) * ex + (z - PUENTE[0][1]) * ez) / (ex * ex + ez * ez)); return Math.hypot(x - PUENTE[0][0] - ex * q, z - PUENTE[0][1] - ez * q) < 0.9 ? Math.max(groundY(x, z), lerp(groundY(PUENTE[0][0] + 0.2, PUENTE[0][1] - 0.4), groundY(PUENTE[1][0] - 0.2, PUENTE[1][1] + 0.4), q) + 0.15) : groundY(x, z) }
        const wide = k === 'pie' ? 0.36 : 0.5
        ribbon(b, 'r', axis, -wide, wide, y, 0.42)
        for (const [x, z, a] of along(axis, 2.6, 1.4)) {
            const dir = [Math.cos(a), -Math.sin(a)], n = [Math.sin(a), Math.cos(a)], P = (f, s) => { const px = x + dir[0] * f + n[0] * s, pz = z + dir[1] * f + n[1] * s; return [px, y(px, pz) + 0.5, pz] }, w = wide * 0.7
            const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...P(-0.3, -w), ...P(-0.3, w), ...P(0.45, 0)], 3)); list.w.push(g)
        }
        const g = new THREE.Group()
        list.r.forEach(q => q.deleteAttribute('normal')); for (const [m, c, o] of [['r', color, 3], ['w', '#ffffff', 4]]) { const mesh = new THREE.Mesh(mergeGeometries(list[m]), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, toneMapped: false })); mesh.renderOrder = o; g.add(mesh) }
        group.add(g); out[k] = g
    }
    return out
}
