import * as THREE from 'three'
import { enVia } from '../via'
import { enCabana } from '../cabana'
import { enCaja } from '../caja'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { patioY, BASE, LOTE, SENDERO, PARQUEADERO, PLACA, VIA, groundY, sdPoly, nearAxis, clamp01, edge, isForest, CANADA, CERCA_VIVA, PAVIMENTO, accessEdge } from './terrain'
import { along, buildLot, buildRoutes, buildAccess, lotDetails, groundColor } from './lotModel'

// Modelo de la casa. Medidas en metros; x crece hacia el cerro, z hacia la cocina, y = 0 es el piso de la sala.
// La distribución sale de los planos A01-A03. Las posiciones de afuera (piscina, andenes, ventanas, asador)
// se midieron sobre las fotos aéreas "Portada 1" y "Portada 2".
export const FLOOR_H = 2.73
const C = 8.36, B = 4.95, S = 8.06, S2 = 7.34 // bordes: atrás, eje B, costado cocina, costado alcobas
const PATIO = -0.6, DECK = -1.4
export const LIFT = 5.2 // cuánto se levanta el segundo piso en la vista "Los dos pisos"

export const ROOMS = [
    { id: 'sala', name: 'Sala', floor: 0, r: [0, 3.25, 0, 5.6], at: [1.5, 2.9], space: 'salas' },
    { id: 'hall', name: 'Pasillo', floor: 0, r: [3.25, B, 2.2, 7.25], at: [4.4, 5.4] },
    { id: 'cocina', name: 'Cocina', floor: 0, r: [0, 3.85, 5.6, S], at: [1.7, 7.1], space: 'cocina' },
    { id: 'bano1', name: 'Baño', floor: 0, r: [5.98, C, 2.49, 4.03], at: [7.1, 3.25], space: 'banos' },
    { id: 'alcoba1', name: 'Habitación 4', floor: 0, r: [B, C, 4.03, S2], at: [6.6, 5.7], space: 'habitaciones', photo: 5 },
    { id: 'auxiliar', name: 'Habitación 5', floor: 0, r: [B, 7, 0, 2.49], at: [6, 1.2], space: 'habitaciones', photo: 7 },
    { id: 'ropas', name: 'Zona de ropas', floor: 0, r: [7, C, 0, 2.49], at: [7.7, 1.2] },
    { id: 'jacuzzi', name: 'Jacuzzi', floor: 0, r: [0, 2.6, -2.35, -0.15], y: -0.45, at: [1.3, -1.25], space: 'jacuzzi', out: true, labelY: 2.6 },
    { id: 'salatv', name: 'Sala TV', floor: 1, r: [0, 2.37, 0, 4.03], at: [1.2, 1.9], space: 'salas', photo: 1 },
    { id: 'pasillo', floor: 1, r: [2.37, B, 3.1, 4.03] }, { id: 'vest1', floor: 0, r: [B, 5.98, 2.49, 4.03] }, { id: 'vest2', floor: 1, r: [B, 5.98, 2.49, 4.03] },
    { id: 'balcon1', name: 'Balcón', floor: 1, r: [-0.81, 0, -0.13, 4.21], at: [-0.45, 2.6], space: 'salas', photo: 3, out: true },
    { id: 'balcon2', name: 'Balcón', floor: 1, r: [0, 1.36, 4.03, S], at: [0.65, 5.9], space: 'salas', photo: 4, out: true },
    { id: 'principal', name: 'Habitación principal', floor: 1, r: [1.36, B, 4.03, S], at: [3.1, 6], space: 'habitaciones', photo: 0 },
    { id: 'bano2', name: 'Baño', floor: 1, r: [5.98, C, 2.49, 4.03], at: [7.1, 3.25], space: 'banos' },
    { id: 'alcoba2', name: 'Habitación 2', floor: 1, r: [B, C, 4.03, S2], at: [6.6, 5.7], space: 'habitaciones', photo: 2 },
    { id: 'balcon3', name: 'Balcón', floor: 1, r: [5, 6.6, S2, 8.1], at: [5.8, 7.8], out: true },
    { id: 'hab2p', name: 'Habitación 3', floor: 1, r: [B, C, 0, 2.49], at: [6.6, 1.2], space: 'habitaciones', photo: 4 },
    { id: 'piscina', name: 'Piscina', floor: 0, at: [-8.2, -5.3], y: DECK, space: 'piscina', out: true, site: true },
    { id: 'bbq', name: 'Asador', floor: 0, at: [2.1, 12.2], y: PATIO, space: 'bbq', out: true, site: true, labelY: 1.2 },
    { id: 'carpa', name: 'Carpa', floor: 0, at: [6.4, 11], y: PATIO, space: 'bbq', out: true, site: true, labelY: 3 },
    // solo se rotulan en la vista "Todo el lote"
    { id: 'casa', name: 'La casa', floor: 0, at: [3.5, 3.8], y: 0, lot: true, site: true, labelY: 7.6 },
    { id: 'porton', name: 'Portón', floor: 0, at: [-29.4, -13.1], y: -7.4, lot: true, site: true, space: 'entorno', photo: 8, labelY: 4.6 },
    { id: 'placa', name: 'Placa huella', floor: 0, at: [-15, -2], y: -3.5, lot: true, site: true, space: 'entorno', photo: 8 },
    { id: 'sendero', name: 'Sendero', floor: 0, at: [-30.6, 8], y: -11, lot: true, site: true, space: 'naturaleza', photo: 2, labelY: 1 },
    { id: 'parqueadero', name: 'Parqueadero', floor: 0, at: [-37.4, 37.8], y: -15.3, lot: true, site: true, space: 'entorno', photo: 10, labelY: 3.6 },
    { id: 'frutales', name: 'Frutales', floor: 0, at: [36, 4.5], y: 15, lot: true, site: true, space: 'naturaleza', photo: 1, labelY: 4 },
    { id: 'pavimento', name: 'Vía Bogotá – Anapoima', floor: 0, at: [-52, 144.2], y: -12.4, lot: true, site: true, labelY: 0.5 },
    { id: 'acceso', name: 'Vía de acceso', floor: 0, at: [-61.5, 85], y: -11.6, lot: true, site: true, labelY: 0.5 },
    { id: 'puente', name: 'Puente', floor: 0, at: [-34.8, 24.4], y: -15.2, lot: true, site: true, space: 'naturaleza', photo: 3, labelY: 1.2 },
]

// ---------- Texturas dibujadas en código (no pesan nada) ----------
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647 } }
function canvasTexture(size, metres, draw) {
    const c = document.createElement('canvas'); c.width = c.height = size
    draw(c.getContext('2d'), size)
    const t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.colorSpace = THREE.SRGBColorSpace
    t.repeat.set(1 / metres, 1 / metres)
    t.anisotropy = 4
    return t
}
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString()
const tiles = (cols, rows, tones, grout, seed, stagger) => (g, n) => {
    const r = rng(seed); g.fillStyle = grout; g.fillRect(0, 0, n, n)
    const w = n / cols, h = n / rows
    for (let j = 0; j < rows; j++) for (let i = -1; i < cols; i++) {
        g.fillStyle = shade(tones[Math.floor(r() * tones.length)], 0.92 + r() * 0.16)
        g.fillRect(i * w + (stagger ? (j % 2) * w / 2 : 0) + 1, j * h + 1, w - 2, h - 2)
    }
}
const stones = (tones, grout, seed) => (g, n) => {
    const r = rng(seed), k = 9, u = n / k
    g.fillStyle = grout; g.fillRect(0, 0, n, n)
    const P = Array.from({ length: k * k }, () => [r() * 0.5 - 0.25, r() * 0.5 - 0.25])
    const p = (i, j) => { const q = P[((j + k) % k) * k + ((i + k) % k)]; return [(i + q[0]) * u, (j + q[1]) * u] }
    for (let j = -1; j <= k; j++) for (let i = -1; i <= k; i++) {
        const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]
        const cx = q.reduce((a, b) => a + b[0], 0) / 4, cy = q.reduce((a, b) => a + b[1], 0) / 4
        const t = P[((j + k) % k) * k + ((i + k) % k)]
        g.fillStyle = shade(tones[Math.floor(Math.abs(t[0] * 997)) % tones.length], 0.94 + Math.abs(t[1]) * 0.4)
        g.beginPath(); q.forEach(([x, y], m) => g[m ? 'lineTo' : 'moveTo'](cx + (x - cx) * 0.93, cy + (y - cy) * 0.93)); g.closePath(); g.fill()
    }
}

function makeMaterials() {
    const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o })
    const tex = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.8, ...o })
    return {
        wall: std('#dcddb0'), inner: std('#f6f4ee'), cap: std('#2c4033'), white: std('#f7f6f1', { side: THREE.DoubleSide }), slab: std('#e6e3d6'),
        alu: std('#f1f3f1', { roughness: 0.5, metalness: 0.1 }), dark: std('#26282a', { roughness: 0.6 }), steel: std('#8d9294', { roughness: 0.35, metalness: 0.5 }),
        glass: std('#39474b', { roughness: 0.12, transparent: true, opacity: 0.6, depthWrite: false }),
        glassClear: std('#cfe6ea', { roughness: 0.1, transparent: true, opacity: 0.3, depthWrite: false }),
        wood: std('#b78d5f'), teak: std('#9a5b33'), cane: std('#a87c4e', { roughness: 1 }), awn: std('#b9beb9'), brick: tex(canvasTexture(128, 0.5, tiles(2, 7, ['#9c5a41', '#8a4d3a', '#ad6b4e'], '#c9bdae', 5, true))),
        floor: tex(canvasTexture(256, 2.4, tiles(2, 7, ['#6f635a', '#63584f', '#7a6e64'], '#8f857b', 3, true))),
        tile: tex(canvasTexture(256, 2, tiles(5, 5, ['#9aa0a6', '#8a9198', '#aab0b4'], '#dcdcd8', 9))),
        poolTile: tex(canvasTexture(256, 2.4, tiles(4, 8, ['#c9b8a4', '#b8aa9a', '#d6cbbb', '#a5a09a', '#ddd1c0'], '#ebe5da', 11, true))),
        stone: tex(canvasTexture(512, 6, stones(['#d8cdb9', '#cbbda6', '#e2d9c8', '#c4b7a3'], '#a99c86', 21)), { roughness: 1 }),
        marble: tex(canvasTexture(256, 1.9, (g, n) => { const r = rng(13); g.fillStyle = '#17181a'; g.fillRect(0, 0, n, n); for (let i = 0; i < 46; i++) { const x = r() * n, y = r() * n, a = (r() < 0.5 ? 0.6 : -0.75) + (r() - 0.5) * 0.4, l = 40 + r() * 190; g.strokeStyle = i % 4 ? 'rgba(214,190,160,.35)' : 'rgba(226,165,110,.9)'; g.lineWidth = i % 4 ? 0.6 : 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke() } }), { roughness: 0.25 }),
        bathTile: tex(canvasTexture(256, 1.6, tiles(3, 8, ['#8b8d8c', '#7c7f80', '#9a9b99'], '#a9aaa8', 31, true))),
        mosaic: tex(canvasTexture(128, 0.35, tiles(9, 14, ['#1f2a2c', '#6e8f8f', '#b9c7c5', '#3b4c50'], '#dfe3e1', 8))),
        head: tex(canvasTexture(128, 0.5, (g, n) => { g.fillStyle = '#7b8385'; g.fillRect(0, 0, n, n); const u = n / 4, h = u * 0.5; for (let j = -1; j < 9; j++) for (let i = -1; i < 5; i++) { const x = i * u + (j % 2 ? u / 2 : 0), y = j * h * 1.0; g.fillStyle = j % 2 ? '#6c7476' : '#8a9294'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + u / 2, y - h); g.lineTo(x + u, y); g.lineTo(x + u / 2, y + h); g.fill() } })),
        granite: tex(canvasTexture(128, 0.7, (g, n) => { const r = rng(4); g.fillStyle = '#b8b0a1'; g.fillRect(0, 0, n, n); for (let i = 0; i < 1500; i++) { g.fillStyle = ['#cfc8ba', '#978f82', '#a9a092'][i % 3]; g.fillRect(r() * n, r() * n, 2, 2) } })),
        base: std('#5a5049'), sofa: std('#6f6467', { roughness: 1 }), vessel: std('#6d5b4b'), redwood: std('#7d3f28'), pot: std('#d8482a'),
        concrete: std('#c9c3b6', { roughness: 1 }), rust: std('#8a4a2c', { roughness: 1 }),
        water: std('#1f8fe0', { roughness: 0.08, emissive: '#0a5fb0', emissiveIntensity: 0.35 }), led: std('#ffd58a', { emissive: '#ffb040', emissiveIntensity: 1.1 }), cedro: std('#c98a4b', { side: THREE.DoubleSide }), waterLight: std('#5db8f2', { roughness: 0.1, emissive: '#1b7cc9', emissiveIntensity: 0.3 }),
        bed: std('#fbfaf7'), fabric: std('#8b9091'), cushion: std('#33363a', { roughness: 1 }), canvas: std('#f4f2ea', { side: THREE.DoubleSide }),
        mallaE: new THREE.MeshStandardMaterial({ map: canvasTexture(128, 0.24, (g, n) => { g.strokeStyle = '#aab1b3'; g.lineWidth = 7; const u = n / 2; for (let i = -2; i <= 4; i++) { g.beginPath(); g.moveTo(i * u, 0); g.lineTo(i * u + n, n); g.moveTo(i * u, n); g.lineTo(i * u + n, 0); g.stroke() } }), transparent: true, side: THREE.DoubleSide, depthWrite: false }),
        glassMesh: new THREE.MeshStandardMaterial({ map: canvasTexture(128, 0.5, (g, n) => { g.strokeStyle = '#eef0ee'; g.lineWidth = 3; const u = n / 4; for (let i = -4; i <= 8; i++) { g.beginPath(); g.moveTo(i * u, 0); g.lineTo(i * u + n, n); g.moveTo(i * u, n); g.lineTo(i * u + n, 0); g.stroke() } }), transparent: true, side: THREE.DoubleSide, depthWrite: false }), rock: std('#b5aa98', { roughness: 1, flatShading: true }), rooftile: std('#b4694a', { roughness: 1 }), asphalt: std('#6f7174', { roughness: 1, side: THREE.DoubleSide }), yellow: std('#f2b02e', { side: THREE.DoubleSide }), hedge: std('#4f7a38', { roughness: 1 }), ocre: std('#d9a877'), brownroof: std('#7a4a3c'), verge: std('#7f9a4e', { roughness: 1, side: THREE.DoubleSide }), screen: std('#cbd8a0', { roughness: 1, side: THREE.DoubleSide }), dirt: std('#c6ad86', { roughness: 1, side: THREE.DoubleSide }), path: std('#d6d2c6', { roughness: 1 }), curb: std('#a08f7c', { roughness: 1 }), gate: std('#6f5038'), redroof: std('#c8323f', { roughness: 0.6 }), shade: std('#23272a', { roughness: 1, side: THREE.DoubleSide }),
        trunk: std('#6b5640', { roughness: 1 }), leaf: std('#ffffff', { roughness: 1, flatShading: true }), banana: std('#7fb04a', { roughness: 0.8, side: THREE.DoubleSide }),
    }
}

// ---------- Acumulador: junta todas las piezas del mismo material en una sola malla ----------
export class Bin {
    constructor(mats) { this.m = mats; this.g = {} }
    add(mat, geo, matrix) {
        let g = geo.index ? geo.toNonIndexed() : geo
        if (matrix) g.applyMatrix4(matrix)
        const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2)
        for (let i = 0; i < p.count; i++) {
            const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i))
            uv[i * 2] = ax > ay && ax > az ? p.getZ(i) : p.getX(i)
            uv[i * 2 + 1] = ay >= ax && ay >= az ? p.getZ(i) : p.getY(i)
        }
        g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
        ;(this.g[mat] ||= []).push(g)
    }
    // caja por límites
    box(mat, x0, x1, y0, y1, z0, z1) {
        this.add(mat, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    }
    // caja centrada con giros
    rot(mat, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
        this.add(mat, new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z))
    }
    // barra entre dos puntos: giro en planta (ry) e inclinación (rz)
    bar(mat, L, e, x, y, z, ry, rz) { this.add(mat, new THREE.BoxGeometry(L, e, e), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, ry, rz, 'YZX')).setPosition(x, y, z)) }
    cyl(mat, r0, r1, h, x, y, z, seg = 14) { this.add(mat, new THREE.CylinderGeometry(r0, r1, h, seg), new THREE.Matrix4().makeTranslation(x, y, z)) }
    build(group, cast = true) {
        for (const [k, list] of Object.entries(this.g)) {
            const mesh = new THREE.Mesh(mergeGeometries(list), this.m[k])
            const see = k.startsWith('glass')
            mesh.castShadow = cast && !see; mesh.receiveShadow = !see
            if (see) mesh.renderOrder = 2
            group.add(mesh)
        }
        return group
    }
}

// Baranda metálica: postes y tubos horizontales entre puntos [x, z]
function rail(b, pts, y, h = 0.95, mat = 'alu') {
    for (let k = 0; k < pts.length - 1; k++) {
        const [x0, z0] = pts[k], [x1, z1] = pts[k + 1], len = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0)
        for (let i = 1; i <= 5; i++) b.rot(mat, len, i === 5 ? 0.05 : 0.025, i === 5 ? 0.05 : 0.025, (x0 + x1) / 2, y + (h * i) / 5, (z0 + z1) / 2, 0, a)
        const n = Math.max(1, Math.round(len / 1.1))
        for (let i = 0; i <= n; i++) b.rot(mat, 0.04, h, 0.04, x0 + ((x1 - x0) * i) / n, y + h / 2, z0 + ((z1 - z0) * i) / n)
    }
}

/**
 * Muro recto con vanos. dir 'x' corre en x (z fijo), 'z' corre en z (x fijo).
 * vanos: [desde, hasta, y0, y1, tipo, paños] tipo: 'louver' (persiana), 'slide' (puerta corrediza abierta), 'open', 'door'
 */
function wall(b, dir, at, a0, a1, y0, y1, holes = [], { cut = null, mat = 'wall', t = 0.15, side } = {}) {
    // cara interior blanca de los muros de fachada: hacia dónde queda el interior
    const inn = mat !== 'wall' ? 0 : side ?? (at < 1.4 && at !== 1.24 ? 1 : at > 7.1 || at === 2.6 || at === 4.03 ? -1 : 0)
    const top = cut == null ? y1 : Math.min(y1, cut)
    const put = (m, u0, u1, v0, v1, w = t, off = 0) => {
        if (u1 - u0 < 0.005 || v1 - v0 < 0.005) return
        if (dir === 'x') b.box(m, u0, u1, v0, v1, at - w / 2 + off, at + w / 2 + off)
        else b.box(m, at - w / 2 + off, at + w / 2 + off, v0, v1, u0, u1)
    }
    const solid = (u0, u1, v0, v1) => {
        if (v0 >= top) return
        put(mat, u0, u1, v0, Math.min(v1, top))
        if (inn) put('inner', u0, u1, Math.max(v0, y0 > -0.4 ? 0 : y0), Math.min(v1, top), 0.012, inn * (t / 2 + 0.006))
        if (mat === 'inner' && v0 <= 0.001) put('base', u0, u1, 0, 0.09, t + 0.025) // guardaescoba
        if (cut != null && v1 >= top) put('cap', u0, u1, top, top + 0.025, t + 0.004)
    }
    let u = a0
    for (const [h0, h1, v0, v1, kind, panes = 1, frameMat = 'alu'] of [...holes].sort((p, q) => p[0] - q[0])) {
        solid(u, h0, y0, y1); solid(h0, h1, y0, v0); solid(h0, h1, v1, y1)
        u = h1
        if (v0 >= top || kind === 'open') continue
        const vt = Math.min(v1, top), f = 0.05
        if (kind === 'door') { put('wood', h0, h1, v0, vt, 0.05); continue }
        put(frameMat, h0, h1, v0, v0 + f, 0.09); if (vt === v1) put(frameMat, h0, h1, v1 - f, v1, 0.09)
        for (let i = 0; i <= panes; i++) { const c = h0 + ((h1 - h0) * i) / panes; put(frameMat, Math.max(h0, c - f / 2 - (i === panes ? f / 2 : 0)), Math.min(h1, c + f / 2 + (i === 0 ? f / 2 : 0)), v0, vt, 0.09) }
        for (let i = 0; i < panes; i++) {
            if (kind === 'slide' && i === (panes === 4 ? 2 : 1)) continue // hoja abierta
            const c0 = h0 + ((h1 - h0) * i) / panes, c1 = h0 + ((h1 - h0) * (i + 1)) / panes
            put('glass', c0, c1, v0, vt, 0.015)
            for (let v = v0 + 0.19; v < vt - 0.05; v += 0.19) put(frameMat, c0, c1, v - 0.022, v + 0.022, 0.07)
        }
    }
    solid(u, a1, y0, y1)
}

// Cama: base negra con patas blancas, colchón blanco y almohadas. head: lado de la cabecera; board: espaldar gris
const bed = (b, x0, x1, z0, z1, y, head, board = true) => {
    const alongX = head === 'x1', p = 0.4
    for (const x of [x0 + 0.12, x1 - 0.12]) for (const z of [z0 + 0.12, z1 - 0.12]) b.cyl('white', 0.035, 0.03, 0.1, x, y + 0.05, z, 8)
    b.box('cushion', x0 + 0.03, x1 - 0.03, y + 0.1, y + 0.36, z0 + 0.03, z1 - 0.03)
    b.box('bed', x0, x1, y + 0.36, y + 0.56, z0 + 0.03, z1 - 0.03); b.box('bed', x0 + 0.04, x1 - 0.04, y + 0.56, y + 0.6, z0 + 0.07, z1 - 0.07)
    const w = alongX ? z1 - z0 : x1 - x0, n = w > 1.25 ? 2 : 1, pw = (w - 0.2) / n
    for (let i = 0; i < n; i++) {
        const c = (alongX ? z0 : x0) + 0.1 + pw * (i + 0.5), t = i ? 0.06 : -0.05
        if (alongX) { b.rot('white', p, 0.11, pw - 0.06, x1 - 0.3, y + 0.65, c, 0, t, 0.12); b.rot('white', p - 0.1, 0.06, pw - 0.16, x1 - 0.3, y + 0.71, c, 0, t, 0.12) }
        else { const s = head === 'z1' ? -1 : 1, zc = head === 'z1' ? z1 - 0.3 : z0 + 0.3; b.rot('white', pw - 0.06, 0.11, p, c, y + 0.65, zc, 0.12 * s, t); b.rot('white', pw - 0.16, 0.06, p - 0.1, c, y + 0.71, zc, 0.12 * s, t) }
    }
    if (!board) return
    if (alongX) b.box('head', x1, x1 + 0.05, y + 0.45, y + 1.15, z0 - 0.04, z1 + 0.04)
    if (head === 'z0') b.box('head', x0 - 0.04, x1 + 0.04, y + 0.45, y + 1.15, z0 - 0.05, z0)
}
const bin = (b, x, z, y) => { b.cyl('white', 0.13, 0.11, 0.3, x, y + 0.15, z); b.cyl('white', 0.05, 0.135, 0.1, x, y + 0.35, z) }
const bath = (b, y) => {
    b.box('wood', 6.12, 6.82, y + 0.35, y + 0.8, 3.52, 3.96); b.box('concrete', 6.08, 6.86, y + 0.8, y + 0.86, 3.47, 3.97); b.box('vessel', 6.2, 6.74, y + 0.86, y + 0.99, 3.54, 3.92); b.box('dark', 6.25, 6.69, y + 0.985, y + 0.993, 3.59, 3.87); b.cyl('steel', 0.02, 0.02, 0.3, 6.47, y + 1, 3.94, 6)
    b.box('white', 7.02, 7.38, y + 0.38, y + 0.8, 3.78, 3.96); b.box('white', 7.02, 7.38, y, y + 0.42, 3.32, 3.78)
    b.box('glassClear', 7.52, 7.54, y, y + 1.2, 2.57, 3.95); b.box('bathTile', 7.54, 8.27, y, y + 0.03, 2.56, 3.96); b.box('bathTile', 8.25, 8.29, y, y + 1.34, 2.56, 3.96); b.box('mosaic', 8.235, 8.25, y + 1.05, y + 1.3, 2.75, 3.25)
    b.box('steel', 7.5, 7.56, y + 1.2, y + 1.24, 2.57, 3.95); b.box('steel', 7.51, 7.55, y, y + 1.2, 3.22, 3.26); b.cyl('white', 0.19, 0.17, 0.05, 7.2, y + 0.44, 3.5); b.box('white', 6.95, 7.45, y + 1.15, y + 1.19, 3.82, 3.96)
}

// ---------- Primer piso ----------
function firstFloor(b, cut) {
    const o = { cut }, i = { cut, mat: 'inner', t: 0.12 }, H = FLOOR_H - 0.18, E = FLOOR_H - 0.001
    wall(b, 'z', -0.045, -0.12, 7.45, -0.1, E, [[0.25, 3.91, 0, 2.31, 'slide', 4], [5.34, 6, 0.09, 2.17, 'louver']], o)
    wall(b, 'z', 0.095, 7.45, S, -0.36, E, [], o)
    wall(b, 'x', -0.045, -0.12, C, -0.1, E, [[3.54, 4.72, 1.54, 2.45, 'louver'], [5.25, 6.8, 1.6, 2.3, 'louver', 2]], o)
    wall(b, 'z', C - 0.075, 0, S2, -0.1, E, [[2.65, 3.45, 1.75, 2.3, 'louver'], [4.9, 6.35, 1.75, 2.35, 'louver', 2]], o)
    wall(b, 'x', S - 0.075, 0.02, 3.92, -0.36, E, [[0.9, 2.6, 1.08, 1.55, 'louver', 2]], o)
    wall(b, 'z', 3.85, 3.9, 7.2, 0, H, [], i); wall(b, 'z', 3.85, 7.2, S, -0.1, E, [], o)
    wall(b, 'x', 7.2, 3.92, B - 0.07, -0.1, E, [[3.98, 4.84, 0, 2.15, 'louver']], o)
    wall(b, 'x', S2 - 0.075, B, C, -0.1, E, [[5.65, 6.3, 0.3, 2.3, 'louver']], o)
    wall(b, 'z', B, 7.2, S, -0.36, E, [], o)
    // interiores
    wall(b, 'z', B, 0, 7.2, 0, H, [[2.75, 3.65, 0, 2.1, 'open']], i)
    wall(b, 'x', 2.49, B, C - 0.1, 0, H, [[5.1, 5.85, 0, 2.1, 'open']], i)
    wall(b, 'x', 4.03, B, C - 0.1, 0, H, [[5.1, 5.85, 0, 2.1, 'open']], i)
    wall(b, 'z', 5.98, 2.49, 4.03, 0, H, [[2.66, 3.38, 0, 2.1, 'open']], i)
    wall(b, 'z', 7, 0, 2.49, 0, H, [[1.6, 2.3, 0, 2.1, 'open']], i)
    b.box('inner', 5.01, 5.4, 0, cut ?? H, 6.3, S2 - 0.15); if (cut) b.box('cap', 5.01, 5.4, cut, cut + 0.025, 6.3, S2 - 0.15) // closet de la alcoba
    // puertas en madera, abiertas; la auxiliar es plegable blanca
    const d = cut ?? 2.08
    b.box('wood', 6.06, 6.76, 0, d, 2.6, 2.64); b.box('wood', 5.08, 5.12, 0, d, 4.1, 4.84); b.box('steel', 5.12, 5.16, 0.98, 1.02, 4.72, 4.8)
    for (let k = 0; k < 4; k++) b.rot('white', 0.2, d, 0.02, 5.13 + k * 0.045, d / 2, 2.38, 0, k % 2 ? 1.2 : -1.2)
}
function firstFurniture(b) {
    // sala: banca blanca en L con cojines negros y mesita esquinera
    b.box('wood', 0.4, 2.3, 0, 0.09, 0.1, 0.74); b.box('white', 0.35, 2.3, 0.09, 0.36, 0.05, 0.8); b.box('white', 0.3, 0.42, 0.09, 0.56, 0.05, 0.8)
    b.box('white', 2.3, 2.95, 0.09, 0.56, 0.05, 0.75); b.box('wood', 2.34, 2.9, 0, 0.09, 0.1, 1.3); b.box('white', 2.3, 2.95, 0.09, 0.36, 0.75, 1.35)
    for (let k = 0; k < 3; k++) { const x = 0.45 + k * 0.615; b.box('cushion', x, x + 0.595, 0.36, 0.5, 0.2, 0.8); b.rot('cushion', 0.595, 0.5, 0.14, x + 0.2975, 0.72, 0.17, -0.16) }
    b.box('cushion', 2.33, 2.8, 0.36, 0.5, 0.78, 1.32); b.rot('cushion', 0.13, 0.5, 0.54, 2.83, 0.72, 1.05, 0, 0, -0.16)
    // escalera en U: 5 escalones, descanso y 9 más
    const h = FLOOR_H / 15
    for (let i = 0; i < 5; i++) { b.box('white', 3.3, 4.08, 0, h * (i + 1) - 0.04, 1.85 - i * 0.25, 2.1 - i * 0.25); b.box('granite', 3.28, 4.08, h * (i + 1) - 0.04, h * (i + 1), 1.85 - i * 0.25, 2.12 - i * 0.25) }
    b.box('white', 3.3, 4.88, 0, h * 6 - 0.05, 0.06, 0.85); b.box('granite', 3.28, 4.88, h * 6 - 0.05, h * 6, 0.06, 0.87)
    for (let i = 0; i < 9; i++) { const y = h * (i + 7), z = 0.85 + i * 0.25; b.box('white', 4.1, 4.88, Math.max(0, y - 0.42), y - 0.04, z, z + 0.25); b.box('granite', 4.08, 4.88, y - 0.04, y, z - 0.02, z + 0.25) }
    b.box('white', 4.08, 4.16, 0, h * 6 + 0.12, 0.85, 2.1)
    // cocina: barra con ladrillo, mesón y nevera
    b.box('brick', 1.85, 3.78, 0, 0.98, 5.9, 6.1); b.box('white', 1.65, 3.78, 0.98, 1.06, 5.62, 6.28); b.box('white', 1.65, 1.85, 0, 0.98, 5.7, 6.2)
    b.box('steel', 3.2, 3.68, 1.06, 1.34, 5.78, 6.14)
    for (const x of [2.25, 2.95]) { b.cyl('steel', 0.03, 0.03, 0.68, x, 0.34, 5.35); b.cyl('steel', 0.17, 0.19, 0.03, x, 0.02, 5.35); b.box('dark', x - 0.18, x + 0.18, 0.68, 0.74, 5.17, 5.53) }
    b.box('wood', 0.2, 2.75, 0.08, 0.88, 7.35, 7.95); b.box('white', 0.18, 2.78, 0.88, 0.94, 7.32, 7.97); b.box('dark', 0.45, 1.05, 0.94, 0.97, 7.42, 7.88); b.box('steel', 1.75, 2.35, 0.93, 0.955, 7.45, 7.85); b.cyl('steel', 0.018, 0.018, 0.26, 2.05, 1.07, 7.9, 6)
    for (const x of [0.85, 1.45, 1.95, 2.35]) b.box('base', x, x + 0.012, 0.1, 0.86, 7.342, 7.35)
    b.box('base', 0.2, 1.45, 0.5, 0.512, 7.342, 7.35); b.cyl('pot', 0.13, 0.11, 0.11, 1.5, 0.995, 7.62); b.cyl('steel', 0.13, 0.13, 0.12, 0.6, 1.03, 7.6); b.cyl('steel', 0.1, 0.1, 0.09, 0.9, 1.015, 7.72); b.cyl('glassClear', 0.07, 0.05, 0.22, 0.3, 1.13, 7.6); b.cyl('dark', 0.07, 0.08, 0.1, 0.3, 0.99, 7.6)
    b.box('dark', 3.12, 3.78, 0, 1.75, 6.55, 7.25); b.box('steel', 3.06, 3.12, 0.03, 1.73, 6.56, 7.24); b.box('dark', 3.03, 3.06, 0.3, 1.6, 6.62, 6.66)
    // alcobas y baño
    bed(b, 6.35, 7.8, 4.16, 6.05, 0, 'z0') // alcoba 1: cabecera contra el muro del baño
    b.cyl('dark', 0.2, 0.2, 0.03, 5.68, 0.02, 6.85); b.cyl('dark', 0.015, 0.015, 1, 5.68, 0.5, 6.85, 6); b.add('dark', new THREE.TorusGeometry(0.2, 0.018, 6, 18), new THREE.Matrix4().makeRotationY(-0.6).setPosition(5.7, 1.12, 6.8)); b.cyl('dark', 0.06, 0.06, 0.1, 5.7, 1.12, 6.8)
    bed(b, 5.05, 6.15, 0.1, 1.95, 0, 'z0', false); bin(b, 6.6, 0.3, 0) // auxiliar
    bath(b, 0)
    b.box('white', 7.55, 8.2, 0, 0.88, 0.12, 0.75); b.cyl('steel', 0.2, 0.2, 0.02, 7.87, 0.9, 0.43); b.box('white', 7.6, 8.2, 0, 0.9, 0.95, 1.55)
}
function firstRails(b) {
    b.rot('steel', 0.04, 0.05, 1.55, 3.32, 1.35, 1.45, 0.62); for (let i = 0; i < 5; i++) b.box('steel', 3.3, 3.33, (FLOOR_H / 15) * (i + 1), (FLOOR_H / 15) * (i + 1) + 0.85, 1.96 - i * 0.25, 1.99 - i * 0.25)
}

// ---------- Segundo piso (y relativo a su propio piso) ----------
function secondFloor(b, cut) {
    const o = { cut }, i = { cut, mat: 'inner', t: 0.12 }, H = 2.78
    wall(b, 'z', -0.045, -0.12, 4.21, 0, H, [[0.3, 3.75, 0.03, 2.42, 'slide', 4]], o)
    wall(b, 'x', -0.045, -0.12, B, 0, H, [[3.54, 4.72, 0.28, 2.6, 'louver']], o)
    wall(b, 'z', C - 0.075, 2.49, S2, 0, H, [[2.65, 3.45, 1.75, 2.3, 'louver'], [4.9, 6.35, 1.8, 2.45, 'louver', 2]], o)
    wall(b, 'x', S - 0.075, 1.36, B, 0, H, [[1.95, 2.15, 0.75, 2.35, 'louver'], [3.45, 3.65, 0.75, 2.35, 'louver']], o)
    wall(b, 'z', B, S2, S, 0, H, [], { ...o, side: -1 })
    wall(b, 'x', S2 - 0.075, B, C, 0, H, [[5.15, 6.45, 0.03, 2.4, 'louver', 2]], o)
    wall(b, 'x', 4.03, 0, 1.36, 0, H, [], o)
    wall(b, 'z', 1.36, 4.03, S, 0, H, [[4.65, 6.62, 0.03, 2.35, 'slide', 2]], o)
    wall(b, 'z', 1.24, 6.66, 7.6, 0.03, 2.33, [[6.66, 7.6, 0.03, 2.33, 'louver']], o) // hoja abierta contra el muro
    b.box('wall', -0.15, 0.17, 0, cut ?? H - 0.4, 7.2, 7.48); if (cut) b.box('cap', -0.15, 0.17, cut, cut + 0.025, 7.2, 7.48)
    // habitación de atrás, sobre la auxiliar
    const h2 = 2.45
    wall(b, 'x', -0.045, B, C, 0, h2, [[5.9, 7.4, 0.9, 2.05, 'louver', 2]], o)
    wall(b, 'z', C - 0.075, 0, 2.49, 0, h2, [], o)
    // interiores
    wall(b, 'z', B, 0, S2, 0, H, [[3.12, 3.95, 0, 2.1, 'open']], i)
    wall(b, 'x', 4.03, 1.36, B, 0, H, [[4.05, 4.85, 0, 2.1, 'open']], i)
    wall(b, 'x', 2.49, B, C - 0.1, 0, H, [[5.1, 5.85, 0, 2.1, 'open']], i)
    wall(b, 'x', 4.03, B, C - 0.1, 0, H, [[5.1, 5.85, 0, 2.1, 'open']], i)
    wall(b, 'z', 5.98, 2.49, 4.03, 0, H, [[2.66, 3.38, 0, 2.1, 'open']], i)
    b.box('inner', 6.55, 6.75, 0, cut ?? H, 6.75, S2 - 0.15); if (cut) b.box('cap', 6.55, 6.75, cut, cut + 0.025, 6.75, S2 - 0.15)
    const d = cut ?? 2.08 // puertas en madera, abiertas como en las fotos
    b.box('wood', 6.06, 6.76, 0, d, 2.6, 2.64); b.box('wood', 5.08, 5.12, 0, d, 4.1, 4.84); b.box('wood', 5.08, 5.12, 0, d, 1.66, 2.42); b.box('wood', 4.82, 4.86, 0, d, 4.1, 4.88)
    b.box('steel', 5.12, 5.17, 0.98, 1.02, 4.72, 4.8); b.box('steel', 5.12, 5.17, 0.98, 1.02, 1.7, 1.78); b.box('steel', 4.77, 4.82, 0.98, 1.02, 4.76, 4.84)
}
function secondFixed(b) {
    // placa (con el vacío de la escalera) y balcones
    const y0 = -0.18, y1 = -0.02
    b.box('slab', 0.1, 2.37, y0, y1, 0, S - 0.1); b.box('slab', 2.37, B, y0, y1, 3.1, S - 0.1); b.box('slab', B, C - 0.1, y0, y1, 0, S2 - 0.1)
    b.box('wall', 2.37, B, y0, 0, -0.12, 0.03)
    b.box('wall', -0.83, -0.72, -0.23, 0.17, -0.13, 4.21); b.box('wall', -0.83, 0, -0.23, 0.17, -0.13, 0); b.box('wall', -0.83, 0, -0.23, 0.17, 4.1, 4.21); b.box('slab', -0.8, 0, -0.23, -0.02, -0.1, 4.2)
    b.box('wall', -0.12, 0.03, -0.2, 0.06, 4.21, 7.45); b.box('wall', 0.02, 0.17, -0.2, 0.06, 7.45, S); b.box('wall', 0.02, B, -0.2, 0.001, S - 0.15, S)
    b.box('slab', 5, 6.6, -0.18, -0.02, S2, 8.1); b.box('wall', 5, 6.6, -0.23, 0.12, 8.02, 8.12); b.box('wall', 6.52, 6.62, -0.23, 0.12, S2, 8.12)
    rail(b, [[0, -0.08], [-0.78, -0.08], [-0.78, 4.16], [0, 4.16]], 0.17, 0.85)
    rail(b, [[-0.05, 4.25], [-0.05, 7.18]], 0.05, 0.95); rail(b, [[0.1, 7.5], [0.1, S - 0.06], [1.28, S - 0.06]], 0.05, 0.95)
    rail(b, [[5.04, 8.07], [6.57, 8.07], [6.57, S2]], 0.12, 0.88)
    rail(b, [[2.4, 0.05], [2.4, 3.07], [4.05, 3.07]], 0, 0.95, 'steel')
    // muebles
    // sala TV: sofá cama capitoneado y televisor en brazo junto al ventanal
    for (const x of [0.6, 2.1]) for (const z of [0.25, 0.9]) b.cyl('steel', 0.02, 0.015, 0.16, x, 0.08, z, 6)
    for (let k = 0; k < 3; k++) { const x = 0.45 + k * 0.6; b.box('sofa', x, x + 0.59, 0.16, 0.3, 0.2, 1.05); for (let q = 0; q < 2; q++) { b.box('sofa', x + 0.01, x + 0.58, 0.3, 0.42, 0.24 + q * 0.41, 0.63 + q * 0.41); b.rot('sofa', 0.57, 0.26, 0.13, x + 0.295, 0.55 + q * 0.27, 0.2 - q * 0.07, -0.25) } }
    b.rot('dark', 1, 0.56, 0.05, 0.75, 1.06, 3.72, 0, 0.22); b.rot('steel', 0.05, 0.05, 0.25, 0.75, 1.06, 3.86)
    // alcoba principal: cabecera contra el muro de la alcoba 2, repisas en la esquina
    bed(b, 2.95, 4.84, 5.35, 6.85, 0, 'x1'); bin(b, 1.65, 4.3, 0); for (const [y, x0, x1] of [[0.85, 1.45, 2.1], [1.2, 1.45, 2]]) b.box('wood', x0, x1, y, y + 0.04, 4.1, 4.34)
    // alcoba 2: cabecera contra el muro del baño, repisas en el nicho
    bed(b, 6.35, 7.8, 4.16, 6.05, 0, 'z0'); for (const [y, x0, x1] of [[0.7, 6.76, 7.2], [0.95, 7.7, 8.2], [1.2, 6.76, 7.2]]) b.box('wood', x0, x1, y, y + 0.04, 6.95, 7.19)
    // habitación de atrás: cama contra el muro, sin espaldar
    bed(b, 6.3, 8.2, 1.18, 2.41, 0, 'x1', false)
    bath(b, 0)
}
// Lo que solo se ve parado adentro: cielos rasos, gabinetes, lámparas y enchapes completos
function insideParts(b) {
    const F = FLOOR_H, c1 = F - 0.19, c2 = F + 2.77
    b.box('inner', 0.03, 2.37, c1, c1 + 0.01, 0.03, S - 0.15); b.box('inner', 2.37, B, c1, c1 + 0.01, 3.1, S - 0.15); b.box('inner', B, C - 0.15, c1, c1 + 0.01, 0.03, S2 - 0.15)
    b.box('inner', 0.03, B, c2, c2 + 0.01, 0.03, 4); b.box('inner', 1.43, C - 0.15, c2, c2 + 0.01, 2.55, S2 - 0.15); b.box('inner', 1.43, B, c2, c2 + 0.01, S2 - 0.15, S - 0.15); b.box('inner', B, C - 0.15, F + 2.4, F + 2.41, 0.03, 2.43)
    // gabinetes de la cocina con la puerta levantada, campana y loza
    b.box('white', 0.2, 2.9, 1.66, 2.1, 7.94, 7.96); for (const y of [1.64, 2.1]) b.box('wood', 0.2, 2.9, y, y + 0.03, 7.62, 7.97); for (const x of [0.2, 1.05, 1.68, 2.3, 2.87]) b.box('wood', x, x + 0.03, 1.64, 2.12, 7.62, 7.97)
    b.rot('wood', 1.85, 0.02, 0.42, 1.98, 2.16, 7.43, -0.16); b.box('dark', 0.35, 1.02, 1.5, 1.62, 7.5, 7.95); b.cyl('dark', 0.07, 0.08, 0.24, 0.6, 1.79, 7.8)
    for (let i = 0; i < 9; i++) b.cyl('bed', 0.035, 0.03, 0.09, 1.15 + i * 0.13 + (i > 3 ? 0.5 : 0), 1.72, 7.75, 8)
    for (let i = 0; i < 8; i++) b.rot('white', 0.02, 0.2, 0.2, 1.78 + i * 0.05, 1.8, 7.8, 0, 0, 0.12)
    b.box('steel', 2.35, 3.05, c1 - 0.03, c1, 5.9, 5.98); for (const x of [2.42, 2.7, 2.98]) { b.box('steel', x - 0.004, x + 0.004, 1.95, c1, 5.936, 5.944); b.cyl('glassClear', 0.055, 0.055, 0.24, x, 1.86, 5.94); b.cyl('bed', 0.03, 0.03, 0.12, x, 1.9, 5.94) }
    // luces redondas del cielo raso
    for (const [x, z, y] of [[1.2, 2, c1], [1.2, 4.2, c1], [1.9, 6.8, c1], [6.6, 5.7, c1], [1.2, 2, c2], [3.2, 6, c2], [6.6, 5.7, c2]]) b.cyl('bed', 0.08, 0.08, 0.012, x, y - 0.006, z, 18)
    // mármol completo del jacuzzi
    b.box('marble', 2.465, 2.52, 0.3, 1.5, -2.22, -0.33)
    // baños: enchape hasta arriba y división de vidrio
    for (const y of [0, F]) {
        b.box('bathTile', 8.17, 8.19, y, y + 1.75, 2.56, 3.96); b.box('bathTile', 8.17, 8.19, y + 1.75, y + 2.3, 3.46, 3.96); b.box('bathTile', 8.17, 8.19, y + 2.3, y + 2.52, 2.56, 3.96); b.box('mosaic', 8.16, 8.17, y + 1.05, y + 1.3, 2.75, 3.25)
        b.box('glassClear', 7.52, 7.54, y + 1.24, y + 1.95, 2.57, 3.95); b.box('steel', 7.5, 7.56, y + 1.95, y + 2, 2.57, 3.95); b.box('steel', 7.51, 7.55, y + 1.2, y + 1.95, 3.22, 3.26)
        b.cyl('steel', 0.05, 0.03, 0.05, 7.95, y + 1.9, 3.8); b.rot('steel', 0.02, 0.02, 0.2, 7.95, y + 1.95, 3.87)
    }
}
function roofParts(b) {
    const y = FLOOR_H + 2.78, P = 6.2, P2 = 6.55
    // cubierta y muro alto alrededor (la cubierta no se ve desde abajo)
    b.box('white', 0, B, y, y + 0.12, 0, 4.03); b.box('white', 1.3, C, y + 0.05, y + 0.18, 2.49, S2); b.box('white', 1.3, B, y + 0.05, y + 0.18, S2, S)
    // teja ondulada
    const waves = (x0, x1, z0, z1, h) => { for (let z = z0 + 0.1; z < z1; z += 0.2) b.box('awn', x0, x1, h, h + 0.07, z - 0.055, z + 0.055) }
    waves(0.1, B - 0.1, 0.1, 3.9, y + 0.12); waves(1.5, C - 0.2, 4.15, S2 - 0.2, y + 0.18); waves(B + 0.1, C - 0.2, 2.6, 3.95, y + 0.18)
    const w = (x0, x1, z0, z1, t) => b.box('wall', x0, x1, y, t, z0, z1)
    w(-0.12, 0.03, -0.12, 4.1, P); w(-0.12, B, -0.12, 0.03, P); w(B - 0.08, B + 0.08, 0.03, 2.49, P)
    w(1.29, 1.44, 4.0, S, P2); w(1.29, C, 3.95, 4.1, P2); w(1.29, B + 0.075, S - 0.15, S, P2); w(B - 0.075, B + 0.075, S2, S, P2)
    w(B, C, S2 - 0.15, S2, P2); w(C - 0.15, C, 2.42, S2, P2); w(B, C, 2.42, 2.57, P2)
    // viga del balcón esquinero
    b.box('wall', -0.12, 0.1, y - 0.4, y + 0.1, 4.1, S); b.box('wall', 0.1, 1.3, y - 0.4, y + 0.1, S - 0.15, S)
    // aleros inclinados con guadua por debajo, uno más salido que el otro
    const awning = (x0, z0, z1, d, yb) => {
        const s = 0.2, a = Math.atan2(s, d), L = Math.hypot(d, s), zc = (z0 + z1) / 2
        b.rot('awn', L, 0.035, z1 - z0, x0 - d / 2, yb - s / 2 + 0.05, zc, 0, 0, a); b.rot('cane', L - 0.05, 0.03, z1 - z0 - 0.06, x0 - d / 2, yb - s / 2 + 0.01, zc, 0, 0, a)
        for (let i = 0; i <= 5; i++) b.rot('steel', L, 0.05, 0.04, x0 - d / 2, yb - s / 2 - 0.02, z0 + ((z1 - z0) * i) / 5, 0, 0, a)
        b.box('steel', x0 - d - 0.02, x0 - d + 0.03, yb - s - 0.03, yb - s + 0.06, z0, z1)
    }
    awning(-0.12, -0.15, 4.2, 1.25, y + 0.3); awning(1.3, 4.2, S - 0.05, 2.1, y + 0.42)
    // cubierta liviana sobre la habitación de atrás
    b.rot('awn', C - B + 0.7, 0.05, 2.95, (B + C) / 2 + 0.15, FLOOR_H + 2.52, 1.05, -0.05)
    b.rot('cane', C - B + 0.6, 0.04, 2.85, (B + C) / 2 + 0.15, FLOOR_H + 2.47, 1.05, -0.05)
    // antenas
    b.cyl('dark', 0.025, 0.025, 1.3, 0, P + 0.55, -0.02, 6); b.rot('white', 0.05, 0.28, 0.32, -0.05, P + 1.15, -0.02, 0, 0.4, 0.2)
    b.cyl('dark', 0.025, 0.025, 0.6, 4.6, P2 + 0.3, S - 0.3, 6)
    b.add('white', new THREE.SphereGeometry(0.38, 14, 6, 0, Math.PI * 2, 0, 0.75), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.9, 0, 0.7)).setPosition(4.6, P2 + 0.35, S - 0.35))
}
function jacuzziRoom(b, cut) {
    const y = -0.45, o = { cut }
    wall(b, 'x', -2.35, 0, 2.6, y, 1.95, [[0.2, 1, y, 1.65, 'open']], o)
    wall(b, 'z', 0, -2.35, -0.12, y, 1.95, [[-1.6, -0.5, 0.2, 1.65, 'louver', 2, 'redwood']], o)
    wall(b, 'z', 2.6, -2.35, -0.12, y, 1.95, [], o)
}
function jacuzziTub(b) {
    const y = -0.42
    b.box('teak', 1.2, 2.5, y, y + 0.6, -2.2, -0.35); b.box('white', 1.16, 2.52, y + 0.6, y + 0.68, -2.24, -0.31); b.box('waterLight', 1.34, 2.36, y + 0.62, y + 0.69, -2.05, -0.5)
    b.box('teak', 0.85, 1.18, y, y + 0.28, -1.65, -0.95)
    for (const [x, z] of [[1.55, -2.12], [2.1, -2.12], [1.55, -0.42], [2.1, -0.42]]) b.box('dark', x - 0.14, x + 0.14, y + 0.68, y + 0.86, z - 0.05, z + 0.05)
    b.box('marble', 2.47, 2.52, y + 0.68, y + 1.32, -2.22, -0.33)
    for (const z of [-1.75, -0.8]) { b.box('dark', 1.2, 1.25, y + 0.77, y + 0.81, z - 0.17, z + 0.17); b.box('steel', 1.2, 1.25, y + 0.68, y + 0.79, z - 0.22, z - 0.17); b.box('steel', 1.2, 1.25, y + 0.68, y + 0.79, z + 0.17, z + 0.22) }
    for (const h of [0.2, 0.4]) b.box('redwood', 1.19, 1.2, y + h, y + h + 0.012, -2.2, -0.35)
}

// ---------- Afuera ----------
function site(group, mats, around, lote, acceso) {
    const b = new Bin(mats), r = rng(77)
    // terreno amplio: es el fondo de las vistas de la casa
    const land0 = new THREE.PlaneGeometry(130, 124, 108, 103).rotateX(-Math.PI / 2).translate(3, 0, 10), p = land0.attributes.position, col = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i); p.setY(i, groundY(x, z))
        const c = groundColor(x, z, sdPoly(LOTE, x, z), r()); col.set([c.r, c.g, c.b], i * 3)
    }
    land0.setAttribute('color', new THREE.BufferAttribute(col, 3)); land0.computeVertexNormals()
    const land = new THREE.Mesh(land0, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); land.receiveShadow = true; around.add(land)
    // cordillera al fondo, del lado del valle
    for (const [R, h, tone] of [[230, 15, '#a9c3cf'], [185, 7, '#8fb0a8']]) {
        const n = 90, v = [], ix = []
        for (let i = 0; i <= n; i++) { const t = i / n, a = Math.PI * (0.3 + 1.4 * t), y = h * (0.45 + 0.3 * Math.sin(t * 17 + R) + 0.2 * Math.sin(t * 41 + h) + 0.08 * Math.sin(t * 97)); v.push(R * Math.cos(a), y, R * Math.sin(a), R * Math.cos(a), -70, R * Math.sin(a)); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix)
        around.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: tone, fog: false, side: THREE.DoubleSide })))
    }
    buildLot(lote, r)
    const routes = buildRoutes(lote)
    { const q = new Bin(mats); buildAccess(acceso, q, r); q.build(acceso) }
    // patio de piedra
    const flat = (mat, pts, y, depth) => { const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); b.add(mat, new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }).rotateX(-Math.PI / 2), new THREE.Matrix4().makeTranslation(0, y - depth, 0)) }
    flat('stone', [[-2.6, -6.4], [-1.5, -6.6], [2.7, -3.1], [9.3, -2.9], [9.3, 13.6], [3, 13.9], [-0.6, 12.4], [-2.6, 11.2]], PATIO, 0.35)
    const slope = new THREE.ExtrudeGeometry(new THREE.Shape([[-5.9, -5.8], [-2.6, -6.4], [-2.6, 11.2], [-3.6, 10.6], [-5.6, 4.4], [-5.9, 0]].map(([x, z]) => new THREE.Vector2(x, -z))), { depth: 0.35, bevelEnabled: false }).rotateX(-Math.PI / 2), sp = slope.attributes.position
    for (let i = 0; i < sp.count; i++) sp.setY(i, sp.getY(i) - 0.35 + patioY(sp.getX(i)))
    slope.computeVertexNormals(); b.add('stone', slope)
    lotDetails(b)
    // andenes: el alto frente a la sala, el bajo frente a la cocina, y el del costado
    b.box('wall', -2.5, -0.1, PATIO - 0.1, -0.06, -0.2, 4.05); b.box('tile', -2.53, -0.1, -0.06, 0, -0.23, 4.08)
    b.box('wall', -1.25, 0.1, PATIO - 0.1, -0.39, 4.05, 9.15); b.box('tile', -1.28, 0.1, -0.39, -0.34, 4.08, 9.18); b.box('wall', 0.1, 9, PATIO - 0.1, -0.39, S2, 9.15); b.box('tile', 0.1, 9.03, -0.39, -0.34, S2, 9.18)
    b.box('tile', 3.92, B - 0.07, -0.34, -0.16, 7.28, 7.75)
    for (let i = 0; i < 3; i++) b.box(i % 2 ? 'poolTile' : 'poolTile', -2.5, -0.1, PATIO - 0.1, -0.15 * (i + 1), -0.23 - 0.3 * (i + 1), -0.2 - 0.3 * i)
    // escalones del costado, junto al jacuzzi, hacia la parte de atrás
    for (let i = 0; i < 4; i++) b.box('tile', 3 + i * 0.32, 8.4, PATIO - 0.1, PATIO + 0.15 * (i + 1), -1.35, -0.13)

    // piscina: plataforma con cuarto por debajo
    const deck = [[-11.3, -9.3], [-5.9, -9.3], [-5.9, 1.4], [-8.6, 1.4], [-11.3, -1.2]]
    const pool = [[-9.2, -8.5], [-7, -8.5], [-6.6, -8.1], [-6.6, -3.2], [-7, -2.7], [-7.7, -2.7], [-8, -2.2], [-9.2, -2.2], [-9.6, -2.7], [-9.6, -8.1]]
    const shape = (pts) => new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)))
    const holed = shape(deck); holed.holes.push(new THREE.Path(pool.map(([x, z]) => new THREE.Vector2(x, -z))))
    b.add('poolTile', new THREE.ExtrudeGeometry(holed, { depth: 0.14, bevelEnabled: false }).rotateX(-Math.PI / 2), new THREE.Matrix4().makeTranslation(0, DECK - 0.14, 0))
    const inset = [[-11, -9.1], [-5.95, -9.1], [-5.95, 1.2], [-8.5, 1.2], [-11, -1.1]]
    flat('wall', inset, DECK - 0.14, 3.4)
    b.box('dark', -11.03, -10.97, -3.75, -2.05, -5.45, -4.75); b.box('alu', -11.05, -11, -2.05, -1.98, -5.52, -4.68)
    const rim = shape(pool), grow = pool.map(([x, z]) => [x + Math.sign(x + 8.1) * 0.12, z + Math.sign(z + 5.4) * 0.12]), rg = shape(grow); rg.holes.push(new THREE.Path(pool.map(([x, z]) => new THREE.Vector2(x, -z))))
    b.add('white', new THREE.ExtrudeGeometry(rg, { depth: 0.05, bevelEnabled: false }).rotateX(-Math.PI / 2), new THREE.Matrix4().makeTranslation(0, DECK, 0))
    const water = new THREE.Mesh(new THREE.ShapeGeometry(rim).rotateX(-Math.PI / 2), mats.water); water.position.y = DECK - 0.07; water.receiveShadow = true; water.userData.room = ROOMS.find(q => q.id === 'piscina'); group.add(water)
    b.box('waterLight', -7.62, -7.45, DECK - 0.1, DECK - 0.055, -7.9, -3); b.box('waterLight', -9.3, -8.1, DECK - 0.1, DECK - 0.06, -3.1, -2.5)
    // muro blanco en L con la cascada, y murete enchapado hacia el patio
    b.box('white', -6.05, -5.85, DECK, DECK + 1.35, -9.3, -6.6); b.box('white', -10.8, -5.85, DECK, DECK + 1.35, -9.35, -9.15); b.box('concrete', -6.12, -6.05, DECK, DECK + 1.36, -7.9, -7.3); b.box('steel', -6.25, -6.05, DECK + 0.72, DECK + 0.77, -7.88, -7.32)
    const PE = patioY(-5.9)
    b.box('poolTile', -6, -5.8, DECK, PE + 0.04, -6.6, -1.6); b.box('wall', -6.15, -5.45, PE - 0.1, PE + 0.8, -5.95, -5.35); b.box('wall', -6.22, -5.38, PE + 0.8, PE + 0.9, -6.02, -5.28); b.box('dark', -6.17, -6.1, PE + 0.25, PE + 0.55, -5.78, -5.52)
    for (let i = 0; i < 2; i++) b.box('poolTile', -6.4 + i * 0.35, -5.8, DECK, DECK + 0.15 * (i + 1) + (i ? 0.02 : 0), -1.6, 1.1)
    rail(b, [[-10.85, -9.2], [-11.22, -9.2], [-11.22, -1.22], [-8.57, 1.33], [-5.9, 1.33], [-5.9, 0.95]], DECK, 0.95)
    // asoleadora, sillas y parasol en el borde que mira al valle
    const ps = new Bin(mats), parasol = new THREE.Group() // suelto, para poder esconderlo
    ps.cyl('steel', 0.025, 0.025, 2.3, -10.45, DECK + 1.15, -5.2, 6); ps.add('canvas', new THREE.ConeGeometry(1.15, 0.42, 10, 1, true), new THREE.Matrix4().makeTranslation(-10.45, DECK + 2.3, -5.2))
    const chair = (x, z, a, m) => { const f = (lx, lz) => [x + lx * Math.cos(a) + lz * Math.sin(a), z - lx * Math.sin(a) + lz * Math.cos(a)]; return (y) => { let [u, v] = f(0, 0); b.rot(m, 0.5, 0.06, 0.5, u, y + 0.4, v, 0, a);[u, v] = f(-0.27, 0); b.rot(m, 0.06, 0.55, 0.5, u, y + 0.68, v, 0, a, 0.2); for (const [i, j] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) { [u, v] = f(i, j); b.rot(m, 0.05, 0.4, 0.05, u, y + 0.2, v, 0, a) } } }
    chair(-10.45, -6.2, 1.57, 'white')(DECK); chair(-10.45, -4.2, -1.57, 'white')(DECK); b.box('white', -10.7, -10.2, DECK + 0.38, DECK + 0.43, -5.75, -5.35)
    b.box('dark', -10.75, -10.1, DECK + 0.25, DECK + 0.32, -8.5, -7); b.rot('dark', 0.65, 0.06, 0.7, -10.42, DECK + 0.5, -8.75, -0.65); b.box('dark', -10.7, -10.65, DECK, DECK + 0.25, -8.4, -7.1); b.box('dark', -10.2, -10.15, DECK, DECK + 0.25, -8.4, -7.1)

    // asador en ladrillo y concreto, al borde del bosque: parrilla del lado del valle y lavadero del otro
    { const k = (m, x0, x1, ...q) => b.box(m, 4.16 - x1, 4.16 - x0, ...q)
        for (const x of [0.4, 1.55, 2.72, 3.75]) k('brick', x - 0.09, x + 0.09, PATIO, PATIO + (x > 2 ? 0.62 : 0.8), 12, 12.65)
        k('brick', 0.4, 3.75, PATIO, PATIO + 0.62, 12.6, 12.7); k('concrete', 0.3, 2.78, PATIO + 0.8, PATIO + 0.9, 11.95, 12.72); k('concrete', 2.66, 3.86, PATIO + 0.62, PATIO + 0.7, 11.95, 12.72)
        for (const x of [2.66, 3.74]) k('concrete', x, x + 0.12, PATIO + 0.7, PATIO + 1.08, 11.95, 12.72)
        k('rust', 2.78, 3.74, PATIO + 0.7, PATIO + 0.72, 12, 12.7)
        for (let i = 0; i < 9; i++) k('dark', 2.7, 3.82, PATIO + 1.08, PATIO + 1.1, 12.02 + i * 0.08, 12.04 + i * 0.08)
        for (const z of [11.97, 12.6]) k('concrete', 0.3, 0.95, PATIO + 0.9, PATIO + 1.02, z, z + 0.1) }
    // carpa con cuatro sillas y muro de contención detrás
    const T = [4.9, 7.9, 9.65, 12.35], tb = new Bin(mats), carpa = new THREE.Group() // la carpa va suelta, para poder esconderla
    for (const x of [T[0], T[1]]) for (const z of [T[2], (T[2] + T[3]) / 2, T[3]]) tb.box('dark', x - 0.025, x + 0.025, PATIO, PATIO + 2.05, z - 0.025, z + 0.025)
    const hip = (x0, x1, z0, z1, y0, y1, k) => { const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, a = (x1 - x0) / 2 * k, d = (z1 - z0) / 2 * k, B0 = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], U = [[xm - a, y1, zm - d], [xm + a, y1, zm - d], [xm + a, y1, zm + d], [xm - a, y1, zm + d]], v = []
        for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; v.push(...B0[i], ...U[j], ...B0[j], ...B0[i], ...U[i], ...U[j]) } if (k < 0.1) { /* punta */ } const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); gg.computeVertexNormals(); tb.add('canvas', gg) }
    hip(T[0] - 0.15, T[1] + 0.15, T[2] - 0.15, T[3] + 0.15, PATIO + 2.05, PATIO + 2.6, 0.32); hip(5.75, 7.05, 10.4, 11.6, PATIO + 2.62, PATIO + 2.85, 0.02)
    ps.build(parasol); parasol.userData.obra = 'piscina'; group.add(parasol)
    tb.build(carpa); carpa.userData.obra = 'pergola'; group.add(carpa)
    chair(5.6, 10.3, -0.5, 'dark')(PATIO); chair(5.6, 11.6, 0.5, 'dark')(PATIO); chair(7.2, 10.3, 3.6, 'dark')(PATIO); chair(7.2, 11.6, 2.7, 'dark')(PATIO)
    b.box('wall', 9.15, 9.35, PATIO, PATIO + 0.85, 8.9, 13.7); b.box('wall', 7.6, 9.3, PATIO, PATIO + 0.85, 13.5, 13.7); b.box('concrete', 8.8, 9.15, PATIO, PATIO + 0.42, 9.2, 13.5)
    b.build(group)

    // ---- vegetación ----
    const lumps = [[0, 0, 0, 0.8]]
    for (let i = 0; i < 13; i++) { const u = 1 - (i + 0.5) / 13 * 1.45, a = i * 2.4, q = Math.sqrt(1 - u * u); lumps.push([Math.cos(a) * q * 0.74, u * 0.62, Math.sin(a) * q * 0.74, 0.4 + (i % 4) * 0.05]) }
    const makeCrown = (list, detail) => { const g = mergeGeometries(list.map(([x, y, z, s]) => {
        const s1 = new THREE.IcosahedronGeometry(s, detail), a = s1.attributes.position
        for (let i = 0; i < a.count; i++) { const k = 1 + 0.2 * Math.sin(a.getX(i) * 23 + x * 9) * Math.cos(a.getZ(i) * 19 + y * 11 + a.getY(i) * 17); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k) }
        return s1.translate(x, y, z)
    })); g.computeVertexNormals(); return g }
    const near = makeCrown(lumps, 1), far = makeCrown(lumps.map(([x, y, z, q]) => [x, y, z, q * 1.06]), 0)
    const T1 = [], tones = ['#5f8f3e', '#4d7d35', '#76a548', '#3f6e33', '#88b553', '#567f3a']
    const busy = (x, z, m) => (x > -6.5 - m && x < 9.5 + m && z > -3.2 - m && z < 13.8 + m) || (x > -12 - m && x < -5 && z > -10 - m && z < 2 + m) ||
        nearAxis(PLACA, x, z)[0] < 1.9 + m || nearAxis(VIA, x, z)[0] < 1.8 + m || nearAxis(SENDERO, x, z)[0] < 0.6 + m * 0.75 || sdPoly(PARQUEADERO, x, z) < 0.3 + m * 0.8 || sdPoly(BASE, x, z) < 0.3 + m || (sdPoly(LOTE, x, z) < 0 && nearAxis(CANADA, x, z)[0] < 0.9 + m * 0.45) ||
        nearAxis(CERCA_VIVA, x, z)[0] < 1.6 + m * 0.8 || (x > 42 && x < 48.5 && z > 4 && z < 8.6)
    const free = (x, z, s, k = 0.72) => !busy(x, z, s * 0.95) && !T1.some(t => t[3] !== 'seto' && Math.hypot(t[0] - x, t[1] - z) < (t[2] + s) * k)
    // cerca viva de limoncillo a lo largo del lindero izquierdo: tupida y pareja, más baja frente a la polisombra
    along(CERCA_VIVA, 0.95).forEach(([x, z, a], i) => { const low = x < -3.5 && x > -28.5, o = (i % 2 ? 0.32 : -0.2) + (low ? 0.75 : 0.35); T1.push([x - Math.sin(a) * o, z - Math.cos(a) * o, (low ? 0.85 : 1.35) + r() * 0.16, 'seto']) })
    // los mangos grandes junto al asador
    T1.push([0.5, 16.2, 2.9], [5.2, 17, 3.2], [10.8, 15.6, 2.7], [13.5, 14.8, 2.4])
    const enCamino = [] // lo que queda sobre la vía propuesta se esconde al verla
    // mangos dentro del lote: junto a la placa huella y entre el sendero y el parqueadero, como en la foto aérea
    for (const t of [[-12.5, 10.8, 1.9], [-16.8, 12.6, 2.1], [-35, 14.6, 2.6], [-25.4, 17.4, 2.5], [-27.6, 22.6, 2.4], [-17.6, 16.8, 2], [-31.8, 27.4, 2.3], [-36.9, 21.2, 1.7], [-16.2, 8, 1.9], [-13.2, 13.6, 1.8], [-42.5, 48.2, 1.7], [-44.5, 53, 1.5], [-24, -9.6, 1.5, true], [-29, -13.6, 1.4, true], [-31.5, -3.5, 1.1, true], [15, 4.2, 1.7], [19.5, -0.8, 1.9], [24.5, 1.6, 2.6], [31, 1.2, 2.3], [38.5, 2.4, 2.2], [51.5, 6.6, 2.1]]) if (enVia(t[0], t[1]) || enCabana(t[0], t[1]) || enCaja(t[0], t[1])) enCamino.push(t); else if (free(t[0], t[1], t[2], 0.6)) T1.push(t)
    // el costado derecho es bosque cerrado: primero los árboles grandes pegados al lindero y luego matas entre ellos
    for (let i = 0; i < 9000; i++) {
        const x = -46 + r() * 112, z = 9 + r() * 62, sd = sdPoly(LOTE, x, z), e = edge(x, z)
        if (!isForest(x, z) || sd < 0.5 || e > 0) continue
        const s = i < 5000 ? 1.7 + r() * 1.5 : 0.8 + r() * 0.7
        if (sd < s * 0.5 || e > -s * 0.76) continue
        if (free(x, z, s, i < 5000 ? 0.44 : 0.4)) T1.push([x, z, s, i >= 5000])
    }
    const base = T1.length
    for (let i = 0; i < 6000 && T1.length < base + 380; i++) {
        const x = -58 + r() * 122, z = -46 + r() * 114, sd = sdPoly(LOTE, x, z)
        const forest = isForest(x, z), left = z < 0 && x > -34 && x < 20 // del lado de las casas hay pocos árboles
        const road = x < -34 + (z > 20 ? -(z - 20) * 0.35 : 0) // del otro lado de la vía, matas bajas para que se vea el lote
        if ((sd < 0 && r() < 0.93) || (left && r() < 0.6)) continue
        const s = sd < 0 ? 0.45 + r() * 0.35 : road ? 0.7 + r() * 0.6 : forest ? 1.8 + r() * 1.7 : 1.2 + r() * 1.2
        if (sd > 0 && sd < s * 0.75) continue
        if (free(x, z, s, forest ? 0.5 : 0.78)) T1.push([x, z, s, sd < 0 || road])
    }
    // árboles por grupos: cerca o lejos de la casa (más o menos detalle), y dentro o fuera de la maqueta del lote
    const trunk = new THREE.CylinderGeometry(0.1, 0.17, 1, 6).translate(0, 0.5, 0), o = new THREE.Object3D(), sets = {}
    T1.forEach(t => { const k = (t[3] !== 'seto' && (Math.hypot(t[0], t[1] - 4) < 24 || sdPoly(LOTE, t[0], t[1]) < 0) ? 'near' : 'far') + (edge(t[0], t[1]) < -t[2] * 0.75 ? 'In' : 'Out'); (sets[k] ||= []).push(t) })
    // árboles del tramo de acceso: tupido a la derecha, más abierto a la izquierda
    sets.farAcc = []
    for (const pts of [[[-71.4, 137.2], [-72.6, 133.4]], [[-71.8, 127.5], [-71.4, 118], [-70, 107]], [[-66.3, 127], [-66.2, 118], [-65, 107]]]) along(pts, 0.75).forEach(([x, z]) => sets.farAcc.push([x, z, 0.75 + r() * 0.12, 'seto']))
    for (let i = 0; i < 5000; i++) {
        const x = -108 + r() * 76, z = 50 + r() * 108, e = accessEdge(x, z), dv = nearAxis(VIA, x, z)[0], right = x > nearAxis(VIA.map(p => [p[0], p[1], p[0]]), x, z)[1]
        const s = z > 148 ? 0.7 + r() * 0.5 : right ? 1.5 + r() * 1.3 : 0.9 + r() * 0.9
        if (e > -s * 0.8 || dv < 2.6 + s || nearAxis(PAVIMENTO, x, z)[0] < 4.8 + s || (x < -70 && x > -92 && z > 122) || (!right && r() < 0.5)) continue
        if (edge(x, z) < 1.5 || sets.farAcc.some(t => Math.hypot(t[0] - x, t[1] - z) < (t[2] + s) * (right ? 0.5 : 0.8))) continue
        sets.farAcc.push([x, z, s, z > 148])
    }
    const items = []
    for (const [k, list] of Object.entries(sets)) {
        const cm = new THREE.InstancedMesh(k.startsWith('near') ? near : far, mats.leaf, list.length), tm = new THREE.InstancedMesh(trunk, mats.trunk, list.length)
        list.forEach(([x, z, s, low], i) => {
            const y = groundY(x, z), h = low === 'seto' ? s * 0.85 : low ? s * 0.55 : s * (isForest(x, z) && sdPoly(LOTE, x, z) > 0 ? 1.05 : 1.35)
            o.rotation.set(0, r() * 6, 0); o.position.set(x, y + h, z); o.scale.setScalar(s); o.updateMatrix(); cm.setMatrixAt(i, o.matrix); cm.setColorAt(i, new THREE.Color(low === 'seto' ? ['#4c7b33', '#568a39', '#4a7434'][i % 3] : tones[Math.floor(r() * tones.length)]).multiplyScalar(0.9 + r() * 0.25))
            const a = o.matrix.clone()
            o.position.set(x, y - 0.2, z); o.scale.set(s, h + 0.2, s); o.updateMatrix(); tm.setMatrixAt(i, o.matrix)
            items.push({ s, i, cm, tm, a, b: o.matrix.clone(), off: false })
        })
        cm.castShadow = tm.castShadow = true; cm.receiveShadow = true; cm.frustumCulled = tm.frustumCulled = false; (k.endsWith('In') ? group : k.endsWith('Acc') ? acceso : around).add(cm, tm)
    }
    // Oculta los árboles que quedan entre la cámara y lo que se está mirando
    const zero = new THREE.Matrix4().makeScale(0, 0, 0), ab = new THREE.Vector3(), ap = new THREE.Vector3()
    const clearView = (eye, at, on = true) => {
        ab.subVectors(at, eye)
        items.forEach(q => {
            ap.setFromMatrixPosition(q.a).sub(eye)
            const t = clamp01(ap.dot(ab) / ab.lengthSq()), hide = on && ap.addScaledVector(ab, -t).length() < q.s * 1.2 + 2.6 * t + 0.8 && t < 0.97
            if (hide === q.off) return
            q.off = hide; q.cm.setMatrixAt(q.i, hide ? zero : q.a); q.tm.setMatrixAt(q.i, hide ? zero : q.b); q.cm.instanceMatrix.needsUpdate = q.tm.instanceMatrix.needsUpdate = true
        })
    }
    // plátanos: hojas largas y arqueadas
    const leaf = (a, tilt, len) => { const s = new THREE.PlaneGeometry(0.72, len, 2, 6).translate(0, len / 2, 0), q2 = s.attributes.position
        for (let i = 0; i < q2.count; i++) { const t = q2.getY(i) / len, w = Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08)); q2.setXYZ(i, q2.getX(i) * w * 1.25, q2.getY(i) - t * t * len * 0.3, t * t * len * 0.55 + Math.abs(q2.getX(i)) * 0.35) }
        return s.rotateX(tilt).rotateY(a).translate(0, 0.95, 0) }
    const plant = mergeGeometries([...Array(8)].map((_, i) => leaf(i * 0.82, 0.08 + (i % 3) * 0.24, 2 + (i % 2) * 0.6))); plant.computeVertexNormals()
    // plantas que quedan debajo de la terraza propuesta: se pueden esconder
    const quitar = [[-8, 8.6, 1.1], [-6.4, 10.2, 0.9]].map(([x, z, s], i) => { const g = new THREE.Group(), l = new THREE.Mesh(plant, mats.banana), k = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 1.1, 7).translate(0, 0.52, 0), mats.trunk); l.castShadow = true; g.add(l, k); g.position.set(x, groundY(x, z) - 0.05, z); g.rotation.y = i * 1.3 + 1.3; g.scale.setScalar(s); group.add(g); return g })
    const BP0 = [[-10.6, 6.2, 1.35], [-14.6, 5, 1.3], [-14.2, -4.6, 0.7], [-19.6, 2.4, 1.3], [-25.6, 3.4, 1.35], [-29.6, -2.2, 1.6], [-26.8, 0.4, 1.2], [-2.5, 14.8, 1], [-34.9, 26.2, 1.4], [-38.3, 27.4, 1.2], [-34, 30.6, 1.1]], BP = BP0.filter(q => !enVia(q[0], q[1]))
    const bm = new THREE.InstancedMesh(plant, mats.banana, BP.length), bt = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.17, 1.1, 7).translate(0, 0.52, 0), mats.trunk, BP.length)
    BP.forEach(([x, z, s], i) => { o.position.set(x, groundY(x, z) - 0.05, z); o.rotation.set(0, i * 1.3, 0); o.scale.setScalar(s); o.updateMatrix(); bm.setMatrixAt(i, o.matrix); bt.setMatrixAt(i, o.matrix) })
    bm.castShadow = true; group.add(bm, bt)
    quitar.forEach(q => { q.userData.obra = 'terraza' }); quitar.push(carpa, parasol)
    const tallo = new THREE.CylinderGeometry(0.1, 0.17, 1.1, 7).translate(0, 0.52, 0), hoja = mats.leaf.clone(); hoja.color.set('#5f8f3e')
    BP0.filter(q => enVia(q[0], q[1])).forEach(([x, z, s], i) => { const g = new THREE.Group(); g.add(new THREE.Mesh(plant, mats.banana), new THREE.Mesh(tallo, mats.trunk)); g.position.set(x, groundY(x, z) - 0.05, z); g.rotation.y = i * 1.3; g.scale.setScalar(s); g.userData.obra = 'via'; group.add(g); quitar.push(g) })
    enCamino.forEach(([x, z, s]) => { const g = new THREE.Group(), y = groundY(x, z), copa = new THREE.Mesh(near, hoja), tr = new THREE.Mesh(trunk, mats.trunk); copa.position.y = s * 1.35; copa.scale.setScalar(s); tr.position.y = -0.2; tr.scale.set(s, s * 1.35 + 0.2, s); copa.castShadow = true; g.add(copa, tr); g.position.set(x, y, z); g.userData.obra = enVia(x, z) ? 'via' : enCaja(x, z) ? 'caja' : 'cabana'; g.userData.otra = enCabana(x, z) ? 'cabana' : ''; group.add(g); quitar.push(g) })
    return { clearView, routes, quitar }
}

export function buildHouse(scene) {
    const mats = makeMaterials(), CUT = 1.35
    const G = Object.fromEntries(['site', 'around', 'lote', 'acceso', 'p1Full', 'p1Cut', 'p1Base', 'p2', 'p2Full', 'p2Cut', 'roof', 'jacRoof', 'inside'].map(k => [k, new THREE.Group()]))
    const make = (g, fn, ...a) => { const b = new Bin(mats); fn(b, ...a); b.build(g) }
    const { clearView, routes, quitar } = site(G.site, mats, G.around, G.lote, G.acceso)
    make(G.p1Full, firstFloor, null); make(G.p1Full, jacuzziRoom, null); make(G.p1Cut, firstFloor, CUT); make(G.p1Cut, jacuzziRoom, 0.9)
    make(G.p1Base, firstFurniture); make(G.p1Base, firstRails); make(G.p1Base, jacuzziTub)
    make(G.p1Base, b => { b.box('concrete', -0.1, C, -0.7, -0.06, -0.1, S2); b.box('concrete', 0.05, 3.9, -0.7, -0.06, S2, S - 0.05) })
    make(G.p2Full, secondFloor, null); make(G.p2Cut, secondFloor, CUT); make(G.p2, secondFixed)
    make(G.roof, roofParts); make(G.jacRoof, b => { b.rot('awn', 3, 0.05, 2.6, 1.3, 2.08, -1.3, 0, 0, 0.04); b.rot('cane', 2.9, 0.04, 2.5, 1.3, 2.03, -1.3, 0, 0, 0.04) })
    make(G.inside, insideParts)
    G.p2.add(G.p2Full, G.p2Cut); G.p2.position.y = FLOOR_H
    // pisos de cada espacio: sirven para tocarlos y resaltarlos
    const pick = []
    ROOMS.filter(r => r.r).forEach(r => {
        const [x0, x1, z0, z1] = r.r, g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, r.y ?? (r.floor ? 0 : 0), (z0 + z1) / 2)
        const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i))
        const m = new THREE.Mesh(g, (r.tile || /bano|ropas|jacuzzi/.test(r.id) ? mats.tile : mats.floor).clone()); m.receiveShadow = true; m.userData.room = r
        if (r.floor) m.position.y = 0.002
        ;(r.floor ? G.p2 : G.p1Base).add(m); pick.push(m)
    })
    const invisible = new THREE.MeshBasicMaterial({ visible: false })
    ;[['porton', 2.4, 5, 4.2, [-29.4, -5.6, -13.1]], ['parqueadero', 9, 9, 3.4, [-37.2, -13.7, 37.6]], ['piscina', 5.4, 9.5, 0.4, [-8.6, DECK, -4.6]], ['bbq', 3.8, 1.2, 1.4, [2.1, PATIO + 0.6, 12.3]], ['carpa', 3.2, 3, 2.7, [6.4, PATIO + 1.3, 11]]].forEach(([id, w, d, h, at]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), invisible); m.position.set(...at); m.userData.room = ROOMS.find(r => r.id === id); G.site.add(m); pick.push(m) })
    scene.add(G.site, G.around, G.lote, G.acceso, G.p1Full, G.p1Cut, G.p1Base, G.p2, G.roof, G.jacRoof, G.inside)
    return { G, pick, clearView, routes, mats, quitar }
}
