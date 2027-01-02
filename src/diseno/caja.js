import * as THREE from 'three'
import { groundY, LOTE, sdPoly } from './modelo/terrain'

// Cabaña de arriba, solo para evaluar (pedido del dueño, 1 ene 2027): caja alargada sobre columnas, con marco saliente y ventana en cinta, como la de la foto, con los colores de la casa. Versión optimizada: tres placas de largo, columnas metidas bajo el piso, techo de una sola agua y policarbonato
export const LJ = 7.32, FJ = 3.66, GJ = 1.22, DJ = FJ + GJ, HB = 2.2, PEND = 0.12, EP = 0.19, ET = 0.34, EM = 0.1
const MARCA = [22.1, 4.9], GI = 20 * Math.PI / 180, t = [-Math.sin(GI), Math.cos(GI)], n = [-Math.cos(GI), -Math.sin(GI)], RY = -Math.atan2(t[1], t[0])
const O = [MARCA[0] - t[0] * LJ / 2 - n[0] * DJ / 2, MARCA[1] - t[1] * LJ / 2 - n[1] * DJ / 2]
// s: a lo largo, de izquierda a derecha mirando el frente. d: ladera abajo
export const atJ = (s, d) => [O[0] + t[0] * s + n[0] * d, O[1] + t[1] * s + n[1] * d]
export const sueJ = (s, d) => groundY(...atJ(s, d))
// ¿El árbol queda dentro o pegado?
export const enCaja = (x, z) => { const a = x - O[0], b = z - O[1], s = a * t[0] + b * t[1], d = a * n[0] + b * n[1]; return s > -2 && s < LJ + 2 && d > -2 && d < DJ + 2 }
const borde = (d) => Array.from({ length: 41 }, (_, i) => sueJ(i * LJ / 40, d))
export const PISO_J = Math.max(...borde(0)) + EP + 0.12
export const altoJ = (d) => HB + PEND * d, HJ = altoJ(DJ)
export const COL_S = [0.4, 2.57, 4.75, 6.92], COL_D = [0.6, 3.66]
export const ALTO_COL = COL_D.map(d => COL_S.map(s => PISO_J - EP - 0.15 - sueJ(s, d)))
export const AL_LINDERO_J = Math.min(...[[0, 0], [LJ, 0], [LJ, DJ], [0, DJ]].map(q => -sdPoly(LOTE, ...atJ(...q))))
// frente, de izquierda a derecha: cerrado, vidrio fijo, corrediza, cerrado con ventana en cinta, vidrio angosto, cerrado
export const HV = 2.1, FRENTE = { v1: [0.95, 2.17], v2: [2.33, 4.16], cinta: [4.4, 6.23, 1.42, 1.78], v3: [6.42, 7.03] }, BANO_J = [5.2, 7.22, 1.6], PUERTA_J = [2.75, 3.65], ATRAS = [[0.9, 2.1], [5.8, 6.6]]
const V = (s, d, y) => { const p = atJ(s, d); return new THREE.Vector3(p[0], PISO_J + y, p[1]) }
export const VISTA_J = { p: V(1.9, 13.2, 2), t: V(3.7, 3, 0.1) }, VISTA_J2 = { p: V(3.66, 6.4, 7.2), t: V(3.66, 2.1, 0) }, VISTA_J3 = { p: V(-3.2, -6.2, 4), t: V(3.9, 2.5, 0.6) }, VISTA_J4 = { p: V(0.45, 4.05, 1.65), t: V(7.5, 10.5, -0.9) }
function taller(b) { const box = (m, s, d, y, l, h, w) => { const [x, z] = atJ(s, d); b.rot(m, l, h, w, x, PISO_J + y, z, 0, RY) }
    const barra = (m, p, q, g) => { const A = V(p[0], p[1], p[2]), v = V(q[0], q[1], q[2]).sub(A), l = v.length(); b.add(m, new THREE.BoxGeometry(g, l, g), new THREE.Matrix4().compose(A.clone().addScaledVector(v, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()), new THREE.Vector3(1, 1, 1))) }
    const muro = (m, s0, s1, d, y0, y1, e = EM) => box(m, (s0 + s1) / 2, d, (y0 + y1) / 2, s1 - s0, y1 - y0, e)
    const vidrio = (s0, s1, d, y0, y1, k = 1) => { muro('glassGris', s0, s1, d, y0, y1, 0.01); for (const y of [y0 + 0.02, y1 - 0.02]) box('dark', (s0 + s1) / 2, d, y, s1 - s0, 0.05, 0.07); for (let i = 0; i <= k; i++) box('dark', s0 + (s1 - s0) * i / k, d, (y0 + y1) / 2, 0.05, y1 - y0, 0.07) }
    return { box, barra, muro, vidrio } }
export const caja = () => ({ dibujar(b) { const { box, barra, muro, vidrio } = taller(b), z = LJ - EM, F = FRENTE, [c0, c1, h0, h1] = F.cinta, HF = altoJ(FJ)
    COL_D.forEach((d, j) => COL_S.forEach((s, i) => { const h = ALTO_COL[j][i], w = j ? 0.1 : 0.07, [x, zz] = atJ(s, d); box('acero', s, d, -EP - 0.15 - h / 2, w, h, w); b.cyl('concrete', 0.15, 0.15, 0.5, x, sueJ(s, d) - 0.15, zz, 16) }))
    for (const d of COL_D) box('acero', LJ / 2, d, -EP - 0.075, LJ - 0.06, 0.15, 0.1); for (let i = 0; i <= 12; i++) box('acero', Math.min(LJ - 0.03, Math.max(0.03, i * 0.61)), DJ / 2, -0.1, 0.05, 0.15, DJ)
    const y0 = (i) => sueJ(COL_S[i], COL_D[1]) - PISO_J + 0.3, yt = -EP - 0.15
    for (const [i, k] of [[0, 1], [3, 2]]) barra('acero', [COL_S[i], COL_D[1], y0(i)], [COL_S[k], COL_D[1], yt], 0.04); COL_S.forEach((s, i) => barra('acero', [s, COL_D[1], y0(i)], [s, COL_D[0], yt], 0.04))
    box('placa', LJ / 2, DJ / 2, -0.01, LJ, 0.02, DJ)
    // costados: siguen la pendiente del techo; la parte saliente va por dentro en color madera
    const lado = (m, s, d0, d1, g) => { const P = [[d0, 0], [d1, 0], [d1, altoJ(d1)], [d0, altoJ(d0)]], v = [], f = (k) => P.map(([d, y]) => V(s + k * g / 2, d, y)); const A = f(-1), B = f(1), q = (a, c, e, h) => v.push(a, c, e, a, e, h); q(...A); q(B[3], B[2], B[1], B[0]); for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; q(A[k], A[i], B[i], B[k]) }
        const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(v.flatMap(p => [p.x, p.y, p.z]), 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(v.length * 2).fill(0), 2)); G.computeVertexNormals(); b.add(m, G, new THREE.Matrix4()) }
    lado('wall', EM / 2, 0, DJ, EM); lado('wall', LJ - EM / 2, 0, DJ, EM); lado('cedro', EM + 0.01, FJ + 0.05, DJ - 0.01, 0.016); lado('cedro', LJ - EM - 0.01, FJ + 0.05, DJ - 0.01, 0.016); lado('inner', EM + 0.01, 0.1, FJ - 0.05, 0.016); lado('inner', LJ - EM - 0.01, 0.1, FJ - 0.05, 0.016)
    // frente
    const sobre = (a, c) => muro('wall', a, c, FJ, HV, HF)
    muro('wall', EM, F.v1[0], FJ, 0, HF); vidrio(...F.v1, FJ, 0, HV); sobre(...F.v1); muro('wall', F.v1[1], F.v2[0], FJ, 0, HF); vidrio(...F.v2, FJ, 0, HV, 2); sobre(...F.v2)
    muro('wall', F.v2[1], F.v3[0], FJ, 0, h0); muro('wall', F.v2[1], F.v3[0], FJ, h1, HF); muro('wall', F.v2[1], c0, FJ, h0, h1); muro('wall', c1, F.v3[0], FJ, h0, h1); vidrio(c0, c1, FJ, h0, h1, 3); vidrio(...F.v3, FJ, 0, HV); sobre(...F.v3); muro('wall', F.v3[1], z, FJ, 0, HF)
    // atrás: puerta verde y dos ventanas altas
    const [p0, p1] = PUERTA_J, [[a0, a1], [a2, a3]] = ATRAS, tira = (a, c) => muro('wall', a, c, 0.05, 0, HB); tira(EM, a0); tira(a1, p0); tira(p1, a2); tira(a3, z); for (const [a, c] of ATRAS) { muro('wall', a, c, 0.05, 0, 1.4); muro('wall', a, c, 0.05, 1.95, HB); vidrio(a, c, 0.05, 1.4, 1.95, 2) } muro('wall', p0, p1, 0.05, 2.05, HB); box('verde', (p0 + p1) / 2, 0.02, 1.02, p1 - p0 - 0.03, 2.04, 0.05)
    // dos pasos de concreto por el lado alto
    { const g = sueJ(3.2, -0.5) - PISO_J, e = Math.min(-0.16, g + 0.18); box('concrete', 3.2, -0.2, (e + g - 0.3) / 2, 1, e - g + 0.3, 0.36); if (g < -0.36) box('concrete', 3.2, -0.55, g + 0.02, 1, 0.24, 0.34) }
    // baranda de barrotes
    { const a = EM + 0.03, c = LJ - EM - 0.03, d = DJ - 0.04; for (let i = 0; i <= 6; i++) box('acero', a + i * (c - a) / 6, d, 0.5, 0.05, 1, 0.05); for (let i = 1; i < 59; i++) box('acero', a + i * (c - a) / 59, d, 0.53, 0.019, 0.9, 0.019); for (const [y, h] of [[0.08, 0.02], [1, 0.04]]) box('acero', LJ / 2, d, y, c - a, h, 0.04) }
    // adentro: un solo espacio, con el baño y el clóset atrás
    const [b0, b1, bd] = BANO_J, al = 2.15; box('inner', b0, 0.45, al / 2, 0.06, al, 0.7); box('inner', b0, 1.55, al / 2, 0.06, al, 0.1); box('inner', (b0 + b1) / 2, bd, al / 2, b1 - b0, al, 0.06); muro('inner', 0.12, LJ - 0.12, 0.11, 0, 1.4, 0.02)
    box('wood', 0.42, 1.95, 0.44, 0.6, 0.88, 2.4); box('slab', 0.43, 1.95, 0.9, 0.64, 0.04, 2.45); box('steel', 0.42, 2.6, 0.925, 0.42, 0.02, 0.5); box('dark', 0.42, 1.5, 0.925, 0.45, 0.02, 0.55); box('white', 0.44, 0.42, 0.8, 0.62, 1.6, 0.58)
    box('wood', 1.95, 1.3, 0.73, 0.8, 0.04, 0.9); box('acero', 1.95, 1.3, 0.36, 0.07, 0.72, 0.5); for (const s of [1.32, 2.58]) { box('dark', s, 1.3, 0.44, 0.36, 0.04, 0.36); box('dark', s, 1.3, 0.21, 0.24, 0.42, 0.24) }
    box('fabric', 4.25, 2.6, 0.22, 0.8, 0.44, 1.7); box('fabric', 4.6, 2.6, 0.5, 0.16, 0.5, 1.7); box('wood', 4.85, 0.85, 1.05, 0.55, 2.1, 1.4)
    box('wood', 6.2, 2.6, 0.14, 1.95, 0.28, 1.42); box('white', 6.2, 2.6, 0.38, 1.95, 0.2, 1.42); for (const d of [2.25, 2.95]) box('white', 6.93, d, 0.52, 0.35, 0.1, 0.55)
    box('slab', 6.75, 0.6, 0.03, 0.85, 0.06, 0.9); box('white', 6, 0.42, 0.2, 0.38, 0.4, 0.55); box('white', 6, 0.2, 0.55, 0.4, 0.4, 0.16); box('white', 5.75, 1.35, 0.78, 0.45, 0.12, 0.35)
    for (const s of [1.3, 2.3]) { box('wood', s, FJ + 0.62, 0.42, 0.55, 0.06, 0.55); box('wood', s, FJ + 0.38, 0.68, 0.55, 0.5, 0.05); box('dark', s, FJ + 0.62, 0.2, 0.45, 0.4, 0.45) }
} })
// techo de una sola agua, teja verde que cae hacia atrás, con canal; el marco de lámina doblada la tapa por el frente y los lados
export const techoCaja = () => ({ dibujar(b) { const { box, barra } = taller(b), y = (d) => altoJ(d)
    for (const s of COL_S) barra('acero', [s, 0, y(0) + 0.06], [s, DJ - 0.05, y(DJ) + 0.06], 0.1)
    const plano = (m, s0, s1, d0, d1, dy, g) => { const L = Math.hypot(d1 - d0, PEND * (d1 - d0)), A = atJ((s0 + s1) / 2, (d0 + d1) / 2); b.add(m, new THREE.BoxGeometry(s1 - s0, g, L), new THREE.Matrix4().makeRotationY(RY).multiply(new THREE.Matrix4().makeRotationX(signo * Math.atan(PEND))).setPosition(A[0], PISO_J + y((d0 + d1) / 2) + dy, A[1])) }
    const signo = (-Math.sin(RY) * n[0] * -1 + Math.cos(RY) * n[1]) > 0 ? -1 : 1
    for (let i = 0; i < 82; i++) { const s = 0.03 + i * (LJ - 0.06) / 82; plano('verde', s, s + 0.089, -0.15, DJ - 0.03, i % 2 ? 0.185 : 0.205, 0.012) }
    plano('inner', EM, LJ - EM, 0.1, FJ - 0.05, 0, 0.012); plano('inner', EM, LJ - EM, FJ + 0.05, DJ - 0.05, 0.02, 0.012)
    box('acero', LJ / 2, DJ + 0.01, y(DJ) + 0.13, LJ + 0.04, ET, 0.03); for (const s of [-0.01, LJ + 0.01]) { const A = atJ(s, DJ / 2), L = Math.hypot(DJ, PEND * DJ); b.add('acero', new THREE.BoxGeometry(0.03, ET, L), new THREE.Matrix4().makeRotationY(RY).multiply(new THREE.Matrix4().makeRotationX(signo * Math.atan(PEND))).setPosition(A[0], PISO_J + y(DJ / 2) + 0.13, A[1])) }
    box('acero', LJ / 2, -0.2, y(0) + 0.09, LJ, 0.1, 0.12); box('acero', LJ - 0.05, -0.18, (y(0) - 0.4) / 2, 0.06, y(0) + 0.45, 0.06)
} })
