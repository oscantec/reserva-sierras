import * as THREE from 'three'

// Etapa 1: concepto de la cubierta de la piscina: 2,95 m de ancho x 6,30 m de largo, con láminas giradas (2,95 a lo ancho): una y media, sin cortes sobrantes.
// Tres apoyos sobre la placa: dos columnas junto a la baranda (x = -11,22) y un tercer paral en la esquina del lindero, entre la piscina y el muro blanco.
// Vuela 2,20 m hacia la piscina y 0,75 m hacia el valle (el dueño pidió menos voladizo atrás). Cae 5 % hacia el valle: el agua sale por fuera de la baranda, sin canal.
const DECK = -1.4, XB = -11.1, X0 = XB - 0.75, X1 = X0 + 2.95, Z0 = -9.08, LARGO = 6.3, ALTO = DECK + 2.75, CAIDA = 0.05, MARCO = 0.305
const D = [2, 5], XL = X1 - 0.06, DL = 0.23, RZ = Math.atan(CAIDA)
const yX = (x) => ALTO - CAIDA * (X1 - x) // cara de arriba de las correas
export const MEDIDAS_P = { libre: 2.76 - MARCO, area: 2.95 * LARGO }
const cruz = (b, m, x0, x1, h, w, z, baja) => { const x = (x0 + x1) / 2; b.rot(m, (x1 - x0) / Math.cos(RZ), h, w, x, yX(x) - baja - h / 2, z, 0, 0, RZ) } // pieza a lo ancho, con la caída

export function soporte() {
    return { dibujar(b) {
        for (let i = 0; i <= 5; i++) { const x = X0 + 0.03 + i * 0.578; b.box('acero', x - 0.025, x + 0.025, yX(x) - 0.05, yX(x), Z0 + 0.15, Z0 + 6.15) } // seis correas enteras de 6 m
        D.forEach(d => { const z = Z0 + d, a = d > 3 ? 0.1 : 0.05
            cruz(b, 'acero', X0, X1, 0.15, 0.1, z, 0.05) // brazo doble
            b.box('acero', XB - a, XB + a, DECK, yX(XB) - 0.2, z - 0.05, z + 0.05); b.box('acero', XB - a - 0.1, XB + a + 0.1, DECK, DECK + 0.012, z - 0.14, z + 0.14) })
        b.box('acero', XL - 0.05, XL + 0.05, DECK, yX(XL) - 0.05, Z0 + DL - 0.05, Z0 + DL + 0.05); b.box('acero', XL - 0.12, XL + 0.12, DECK, DECK + 0.01, Z0 + DL - 0.12, Z0 + DL + 0.12) // tercer paral
    } }
}
export function techoPiscina() {
    return { dibujar(b) {
        for (let i = 0; i < 3; i++) cruz(b, 'glassGris', X0 + 0.05, X1, 0.006, 2.09, Z0 + 1.05 + i * 2.1, -0.01)
        for (const z of [2.1, 4.2]) cruz(b, 'alu', X0 + 0.05, X1, 0.012, 0.05, Z0 + z, -0.02)
        const y1 = ALTO + 0.02, y0 = y1 - MARCO, za = Z0 - 0.01, zb = Z0 + LARGO + 0.01
        // lámina galvanizada cal. 22 doblada en C: 30,5 cm a la vista y pestañas de 5 cm. Del lado del valle la de abajo es de 2 cm, para que salga el agua
        for (const x of [X0 - 0.012, X1 + 0.005]) b.box('marco', x, x + 0.012, y0, y1, za, zb)
        for (const z of [za - 0.012, zb]) b.box('marco', X0 - 0.012, X1 + 0.017, y0, y1, z, z + 0.012)
        for (const y of [y0, y1 - 0.003]) {
            b.box('marco', X0, X0 + (y === y0 ? 0.02 : 0.05), y, y + 0.003, za, zb); b.box('marco', X1 - 0.045, X1 + 0.005, y, y + 0.003, za, zb)
            b.box('marco', X0, X1, y, y + 0.003, za, za + 0.05); b.box('marco', X0, X1, y, y + 0.003, zb - 0.05, zb)
        }
    } }
}
export const VISTA_P = { p: new THREE.Vector3(-3, 1.7, 0.4), t: new THREE.Vector3(-10.2, -0.4, -6) }
