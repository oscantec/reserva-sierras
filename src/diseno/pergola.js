import * as THREE from 'three'
import { repartir } from './terraza'

// Etapa 2: estructura de la pérgola (concepto aprobado el 24 dic, en gris oscuro) pegada a la casa, en policarbonato: un solo rectángulo de 4,20 x 5,00 m (dos láminas), con 5 % de caída.
// El muro de la casa es de bloque (dato del dueño): se amarra con pernos pasantes, celdas rellenas y contraplatina por dentro.
// Un marco horizontal de 40 cm en lámina galvanizada doblada (el dueño: los marcos siempre van en lámina doblada) esconde el desnivel.
// Va sobre la salida y el muro de la Habitación 4 (z = 7,34). El balcón baja hasta y = 2,50. La cerca limita el borde de afuera.
// El dueño descartó el ala frente a la cocina y el alero: no quiere parales en la mitad ni secciones irregulares.
const PATIO = -0.6, MURO = 7.34, X0 = 3.98, LARGO = 5, ALTO = 2.38, CAIDA = 0.05, MARCO = 0.405, LAMINA = LARGO - 0.16, COL = 4.25, ADENTRO = 0.35, CABEZAL = 0.15
const VIGAS = [X0 + 0.05, X0 + 2.1, X0 + 4.15]
const RX = Math.atan(CAIDA), yT = (d) => ALTO - CAIDA * d // cara de arriba de las vigas a una distancia d del muro
export const MEDIDAS = { atras: ALTO + 0.01 - MARCO + 0.34, frente: ALTO + 0.01 - MARCO - PATIO, columna: COL, area: 4.2 * LARGO }
const barra = (b, m, x, w, h, d0, d1, sube = 0) => { const d = (d0 + d1) / 2; b.rot(m, w, h, (d1 - d0) / Math.cos(RX), x, yT(d) - h / 2 + sube, MURO + d, RX) }
const columna = (b, x, d, h) => { b.box('acero', x - 0.035, x + 0.035, PATIO, yT(d) - h, MURO + d - 0.035, MURO + d + 0.035); b.box('acero', x - 0.1, x + 0.1, PATIO, PATIO + 0.01, MURO + d - 0.1, MURO + d + 0.1) }
const correa = (b, x, d) => barra(b, 'acero', x, 2, 0.05, d - 0.0125, d + 0.0125)

export function pergola() {
    return { dibujar(b) {
        VIGAS.forEach((x, i) => {
            const d0 = i ? 0.01 : 0.73 // la de la izquierda arranca en el muro de la cocina, que sale más
            barra(b, 'acero', x, 0.05, 0.15, d0, LARGO - 0.02)
            if (!i) b.box('acero', x - 0.1, x + 0.1, yT(d0) - 0.2, yT(d0), MURO + d0 - 0.01, MURO + d0)
        })
        barra(b, 'acero', X0 + 2.1, 4.05, 0.15, COL - 0.025, COL + 0.025, -CABEZAL) // cabezal: las tres vigas se apoyan encima y vuelan 75 cm
        for (const x of [X0 + ADENTRO, X0 + 4.2 - ADENTRO]) columna(b, x, COL, 0.15 + CABEZAL)
        b.box('acero', X0 + 1, X0 + 4.2, ALTO - 0.16, ALTO - 0.01, MURO, MURO + 0.05) // solera contra el muro
        for (let i = 0; i <= 8; i++) for (const x of [X0 + 1.075, X0 + 3.125]) correa(b, x, 0.02 + i * (LAMINA - 0.04) / 8)
    } }
}
// marco horizontal por los tres lados que se ven, canal 
export function marco() {
    return { dibujar(b) {
        const y1 = ALTO + 0.01, y0 = y1 - MARCO, Z = MURO + LARGO, xa = X0 - 0.01, xb = X0 + 4.2 + 0.01
        b.box('marco', xa - 0.012, xa, y0, y1, 8.07, Z); b.box('marco', xb, xb + 0.012, y0, y1, MURO, Z); b.box('marco', xa - 0.012, xb + 0.012, y0, y1, Z, Z + 0.012)
        for (const y of [y0, y1 - 0.003]) { // pestañas de 5 cm; la de abajo al frente es de 2 cm, para que salga el agua
            b.box('marco', xa, xa + 0.05, y, y + 0.003, 8.07, Z); b.box('marco', xb - 0.05, xb, y, y + 0.003, MURO, Z); b.box('marco', xa, xb, y, y + 0.003, Z - (y === y0 ? 0.02 : 0.05), Z)
        }
    } }
}
// Productos, cortes y uso de cada pieza. Predimensionamiento: muerta 0,12, viva 0,50 y succión de viento 0,80 kN/m2 (supuesta)
export function estructura() {
    const rep = (k, v) => Array(k).fill(v), fila = (uso, ref, cod, P, u, trabajo) => ({ uso, ref, cod, trabajo, u, ...repartir(P) }), otro = (uso, ref, cod, cant) => ({ uso, ref, cod, cant })
    const grupos = [
        fila('Columnas (2)', 'Tubo cuadrado 70 × 70 × 1,5 mm × 6 m', '156252', rep(2, 2.47), 'tubos', 62),
        fila('Vigas, cabezal y solera', 'Perfil C Gr50 150 × 50 × 1,5 mm × 6 m negro', '88259', [4.98, 4.98, 4.28, 4.05, 1.95, 1.25], 'perfiles', 94),
        fila('Correas cada 60 cm (18)', 'Tubo rectangular 50 × 25 × 1,1 mm × 6 m', '183864', rep(18, 2), 'tubos', 80),
        fila('Ménsulas del marco', 'Tubo cuadrado 3/4 × 3/4 pulg. × 1,1 mm × 6 m', '183861', rep(12, 0.4), 'tubos'),
    ]
    const otros = [
        otro('Cubierta', 'Policarbonato alveolar gris 6 mm, 2,10 × 5,90 m', '608154', '2 láminas'),
        otro('Marco', 'Lámina galvanizada calibre 22, 122 × 244 cm, doblada en C', '', '3 láminas, seis tiras'),
        otro('Anclaje al muro', 'Perno pasante de 1/2 pulg., celdas rellenas y contraplatina por dentro', '', '8'),
        otro('Pintura', 'Anticorrosivo Corrotec gris y esmalte gris oscuro', '64808', '1 y 1,25 galones'),
        otro('Dados (2)', 'Concreto de 21 MPa, 50 × 50 × 70 cm cada uno', '', '0,35 m³'),
    ]
    const tubos = grupos.reduce((s, g) => s + g.tubos, 0), usado = grupos.reduce((s, g) => s + g.usado, 0)
    return { grupos, otros, tubos, sobra: tubos * 6 - usado, uso: usado / (tubos * 6), num: (v, d = 2) => v.toLocaleString('es-CO', { maximumFractionDigits: d }) }
}
// policarbonato alveolar; cada unión cae sobre una viga
const laminas = (m) => () => ({ dibujar(b) {
    const hoja = (x, d0, d1) => barra(b, m, x, 2.09, 0.006, d0, d1, 0.008), union = (x, d0, d1) => barra(b, 'alu', x, 0.05, 0.012, d0, d1, 0.018)
    hoja(X0 + 1.05, 0.02, LAMINA); hoja(X0 + 3.15, 0.02, LAMINA)
    union(X0 + 0.01, 0.02, LAMINA); union(X0 + 2.1, 0.02, LAMINA); union(X0 + 4.18, 0.02, LAMINA)
} })
export const cubierta = laminas('glassGris')
export const VISTA = { p: new THREE.Vector3(-0.8, 3.2, 15.2), t: new THREE.Vector3(5.6, 0.7, 9.8) }
