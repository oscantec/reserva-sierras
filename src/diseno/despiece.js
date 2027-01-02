import { APOYOS, BANO, CAJA, CORRE, CUM, DA, DC, DESC, DIV, E0, E1, FC, FILAS, LC, M, PASO, PIE, PILOTES, PISO, PUERTA, P_BANO, P_HIJO, P_PAR, TAB, pies } from './cabana'

// Despiece de la cabaña para el maestro: cada pieza con marca, sitio y largo. Los dibujos y la lista de corte salen de aquí
const VB = -0.32, HP = 2.3, HF = 2.23, // el mirador cae 7 cm hacia el frente
    alto = (d) => HP - (HP - HF) * d / FC, r2 = (v) => Math.round(v * 100) / 100, hip = (...a) => Math.hypot(...a)
export const TUBOS = { col: 'Tubo 70 × 70 × 1,5', viga: 'Perfil C 150 × 50 × 2', vig: 'Perfil C 150 × 50 × 1,5', bas: 'Tubo 50 × 25 × 1,1', liv: 'Tubo 40 × 40 × 1,5', pos: 'Tubo 50 × 50 × 2', bar: 'Tubo 3/4 × 0,8' }
export const COMPRA = { col: 6, viga: 8, vig: 13, bas: 30, liv: 14, pos: 5, bar: 32 }
export const techo = (s) => s < M ? 2.70 * s / M : s < CAJA ? 2.70 - 0.24 * (s - M) / (CAJA - M) : HP
const L = [], pz = (paso, m, uso, t, largo, n = 1, nota) => L.push({ paso, m, uso, t, largo: r2(largo), n, nota })

// 2 y 3. Columnas cortas, vigas, viguetas y diagonales
export const CAB = pies().map(f => f.map(v => v - PISO)) // cabeza de cada pilote, bajo el piso
pz(3, 'C1', 'Columna corta, fila de arriba', 'col', VB - CAB[0][0], 3, 'Medir en el sitio')
;['C2', 'C3', 'C4'].forEach((m, i) => pz(3, m, `Columna corta, fila de abajo, pilote ${i + 4}`, 'col', VB - CAB[1][i], 1, 'Medir en el sitio'))
pz(3, 'V1', 'Viga doble: dos perfiles boca con boca', 'viga', LC, 4); pz(3, 'G1', 'Vigueta de piso, deck y pasillo', 'vig', DA + FC + DC, 8); pz(3, 'G3', 'Vigueta del centro, a 2,44 m, de 2 mm: carga la división de los cuartos', 'viga', DA + FC + DC)
const dh = VB - 0.03, q = CAB[1].map(v => v + 0.12), D = [hip(2.39, dh - q[0]), hip(2.39, dh - q[2]), ...q.map(v => hip(3.54, dh - v))]
pz(3, 'X1', 'Diagonal del frente, pilote 4 al 5', 'liv', D[0]); pz(3, 'X2', 'Diagonal del frente, pilote 6 al 5', 'liv', D[1]); ['X3', 'X4', 'X5'].forEach((m, i) => pz(3, m, `Diagonal de abajo a arriba, pilote ${i + 4} al ${i + 1}`, 'liv', D[i + 2]))
// 4. Marcos
pz(4, 'A1', 'Pata de la A, lado del lindero', 'col', 2.99, 4, 'Puntas a 66°'); pz(4, 'A2', 'Pata de la A, lado de la caja', 'col', 2.99, 2, 'Puntas a 66°'); pz(4, 'A3', 'De la punta de la A a la caja', 'col', 1.25, 3); pz(4, 'A4', 'Paral de atrás de la caja', 'col', HP + 0.02, 2); pz(4, 'A5', 'Paral del frente de la caja, 7 cm más corto', 'col', HF + 0.02, 2)
pz(4, 'V2', 'Viga de la caja, adelante y atrás', 'viga', LC - CAJA, 2); pz(4, 'G2', 'Vigueta del mirador', 'vig', FC - 0.1, 5)

// 6. Bastidores: [marca, x0, y0, x1, y1]. Las piezas iguales llevan la misma marca
const [p0, p1] = PUERTA, [c0, c1] = CORRE, [bs, bd] = BANO
const panel = (id, t, vista, paso, ancho, contorno, ejes, lineas, huecos) => { const g = {}; lineas.forEach(([x0, y0, x1, y1]) => { const l = r2(hip(x1 - x0, y1 - y0)), k = l.toFixed(2); (g[k] ||= { l, n: 0 }).n++ })
    const orden = Object.values(g).sort((a, b) => b.l - a.l); orden.forEach((o, i) => { o.m = id + (i + 1); pz(paso, o.m, t, 'bas', o.l, o.n) })
    return { id, t: t + '. ' + vista, vista, ancho, contorno, ejes, huecos, lineas: lineas.map(([x0, y0, x1, y1]) => ({ m: g[r2(hip(x1 - x0, y1 - y0)).toFixed(2)].m, x0, y0, x1, y1 })) } }
const v = (x, a, b) => [x, a, x, b], h = (y, a, b) => [a, y, b, y]
const invF = (l) => l.map(([a, b, c, d]) => [r2(LC - a), b, r2(LC - c), d])
export const PANELES = [
    panel('F', 'Muro de atrás', 'Visto desde afuera, por el lado del patio', 6, LC, [[0, 0], [LC, 0], [LC, HP], [CAJA, HP], [CAJA, 2.46], [M, 2.70]], [CAJA, LC - 0.04], [
        v(0.61, 0, 1.3), v(1.22, 0, 2.62), v(1.67, 0, 0.95), v(1.67, 1.9, 2.5), v(2.13, 0, 2.42), v(p0 - 0.03, 0, HP), v(p1 + 0.03, 0, HP), v(3.66, 0, HP), v(4.27, 0, HP),
        h(0.025, 0.1, p0 - 0.05), h(0.025, p1 + 0.05, LC - 0.08), h(0.97, 1.24, 2.11), h(1.88, 1.24, 2.11), h(2.08, p0, p1)], [[p0, 0, p1, 2.05, 'Puerta'], [1.25, 1, 2.1, 1.85, 'Ventana 1']]),
    panel('T', 'Muro del frente', 'Visto desde afuera, por el lado de abajo', 6, LC, [[LC - CAJA, 2.46], [LC - CAJA, HF], [0, HF], [0, 0], [LC - CAJA, 0], [LC - M, 2.70]], [LC - CAJA, 0.04], invF([
        v(1.83, 1.4, 2.5), v(c0 - 0.03, 0, HF), v(c1 + 0.03, 0, HF), h(2.18, c0, c1), h(0.025, c1 + 0.05, LC - 0.08)]), [[LC - c1, 0, LC - c0, 2.15, 'Corrediza']]),
    panel('L', 'Muro del lado de la escalera', 'Visto desde afuera', 6, FC, [[0, 0], [FC, 0], [FC, HF], [0, HP]], [0.05, FC - 0.05], [
        ...[0.48, 1.22, 1.7, 2.18, 3.32].map(x => v(x, 0, alto(x))), v(2.75, 0, 1), v(2.75, 1.83, alto(2.75)),
        h(0.025, 0.09, FC - 0.09), h(1.58, 0.5, 1.2), h(2.02, 0.5, 1.2), h(1.02, 2.2, 3.3), h(1.82, 2.2, 3.3)], [[0.5, 1.6, 1.1, 2, 'Ventana 3'], [2.2, 1.05, 3.3, 1.8, 'Ventana 2']]),
    panel('B', 'División del baño, con la puerta', 'Vista desde el baño', 6, bd, [[0, 0], [bd, 0], [bd, 2.2], [0, 2.2]], [], [v(0.05, 0, 2.15), v(0.6, 0, 2.15), v(P_BANO[0] - 0.02, 0, 2.15), v(1.8, 0, 2.15), h(2.175, 0.02, bd), h(0.025, 0.07, 1.09), h(1.995, 1.13, 1.78)], [[P_BANO[0], 0, P_BANO[1], 1.98, 'Puerta baño']]),
    panel('K', 'División del baño y la cocina', 'Vista desde el baño', 6, LC - bs, [[0, 0], [LC - bs, 0], [LC - bs, 2.2], [0, 2.2]], [], [v(0.61, 0, 2.15), v(1.17, 0, 2.15), h(2.175, 0.03, LC - bs - 0.03), h(0.025, 0.03, LC - bs - 0.03)], []),
    panel('H', 'División de los dormitorios', 'Vista desde el lado del hijo', 6, 2.41, [[0.06, 0], [2.41, 0], [2.41, 2.42], [M, 2.58], [1.16, 2.56]], [], [v(2.38, 0, 2.38), v(1.83, 0.05, 2.45), v(1.22, 0.05, 2.5), v(0.61, 0.05, 1.2), [1.22, 2.54, 2.38, 2.4], h(0.025, 0.1, 2.35), [0.1, 0.05, 1.15, 2.47]], []),
    panel('E', 'División de los cuartos y la sala, con las dos puertas', 'Vista desde la sala', 6, FC, [[0, 0], [FC, 0], [FC, HF], [0, HP]], [0.05, FC - 0.05], [
        v(0.45, 0, 2.24), v(P_HIJO[0] - 0.02, 0, 2.24), v(P_HIJO[1] + 0.02, 0, 2.24), v(P_PAR[0] - 0.02, 0, 2.24), v(P_PAR[1] + 0.02, 0, 2.22), v(2.9, 0, 2.21), h(2.255, 0.09, FC - 0.09), h(0.025, 0.09, 0.82), h(0.025, 2.32, FC - 0.09), h(1.995, ...P_HIJO), h(1.995, ...P_PAR)],
        [[P_HIJO[0], 0, P_HIJO[1], 1.98, 'Cuarto hijo'], [P_PAR[0], 0, P_PAR[1], 1.98, 'Cuarto pareja']]),
]
// 5. Correas y tiras que sostienen la cara de adentro de la pared inclinada
pz(5, 'R1', 'Correa del lado largo de la A', 'bas', 4.58, 4); pz(5, 'R2', 'Correa entre la A y la caja', 'bas', 3.92, 2); pz(5, 'R4', 'Correa de la teja que cubre el otro lado del alero', 'bas', 0.72, 4); pz(5, 'U1', 'Apoyo del forro del alero, entre el marco del frente y el del alero', 'bas', 0.6, 10); pz(5, 'R3', 'Tira por dentro de la pared inclinada', 'bas', FC - 0.1, 4)
// 9. Puertas y ventanas: [marca, nombre, ancho, alto, travesaños, hojas, relleno]
export const MARCOS = [['Corrediza', 0.85, 2.09, 2, 2, 'Policarbonato'], ['Puerta de entrada', 0.80, 2.03, 3, 1, 'Los recortes de la puerta: 8 mm afuera y 6 mm adentro'], ['Ventana 4, cuarto de la pareja', 0.76, 0.80, 2, 1, 'Policarbonato, del que sobra'], ['Ventana 1, atrás', 0.85, 0.85, 2, 1, 'Policarbonato'], ['Ventana 2, cocina', 1.10, 0.75, 2, 1, 'Policarbonato'], ['Ventana 3, baño', 0.60, 0.40, 2, 1, 'Policarbonato']]
    .map(([t, a, b, k, n, r], i) => { const m = 'N' + (i + 1); pz(9, m + 'a', t + ', parales', 'liv', b, 2 * n); pz(9, m + 'b', t + ', travesaños', 'liv', a - 0.08, k * n); return { m, t, a, b, k, n, r } })
pz(9, 'N7', 'Parales del frente de la A', 'liv', 1.75, 2); pz(9, 'N8', 'Tubo de abajo del frente de la A', 'liv', 2.3); pz(9, 'N9', 'Travesaño fijo de la ventana 4', 'liv', 0.76, 2); pz(9, 'Y1', 'Soporte del riel de los cuartos, atornillado a los parales', 'bas', 2.86); pz(9, 'Y2', 'Soporte del riel del baño', 'liv', 1.4)
// 8. Escalera, barandas y marco del deck
export const ZANCA = r2(hip(PIE + 0.05 - DESC[1], 2.40) + 0.56)
pz(8, 'V3', 'Zanca de la escalera, con el tramo del descanso', 'viga', ZANCA, 2); pz(8, 'S1', 'Apoyo de peldaños y descanso', 'bas', 0.73, 22); pz(8, 'S2', 'Arranque de la escalera, al borde del deck', 'bas', 0.73, 2)
export const BARANDAS = [['Deck, adelante', 4.82, 5], ['Deck, lado del lindero', 1.16, 1], ['Mirador, adelante', 2.38, 3], ['Mirador, atrás', 2.38, 3], ['Mirador, sobre la A', 3.60, 2], ['Mirador, de atrás a la escalera', 1.47, 1], ['Mirador, de la escalera al frente', 1.57, 1], ['Escalera, inclinada', 3.50, 2], ['Descanso, de lado', 0.56, 1], ['Descanso, atrás', 0.72, 1]].map(([t, l, p], i) => { const b = [39, 9, 19, 19, 29, 11, 12, 21, 4, 5][i], m = 'J' + (i + 1); pz(8, m, 'Pasamanos: ' + t.toLowerCase(), 'liv', l); pz(8, m + 'b', 'Tubo de abajo: ' + t.toLowerCase(), 'bar', l); return { m, t, l, p: i === 0 ? 4 : p, b } })
pz(8, 'P1', 'Poste de baranda', 'pos', 1.1, BARANDAS.reduce((s, b) => s + b.p, 0)); pz(8, 'P2', 'Paral del marco del deck. El de la escalera hace de poste', 'pos', 2.2, 2); pz(8, 'P3', 'Travesaño de adelante del marco', 'pos', 2.3); pz(8, 'P4', 'Travesaño de atrás del marco', 'liv', 2.3); pz(8, 'P5', 'Unión del marco con la caja', 'liv', 1.15, 3); pz(8, 'J11', 'Barrote', 'bar', 0.92, BARANDAS.reduce((s, b) => s + b.b, 0))
export const PIEZAS = L

// Reparto en tubos de 6 m, con 3 mm de disco por corte
export function cortar(t) { const T = []; L.filter(p => p.t === t).flatMap(p => Array(p.n).fill(p)).sort((a, b) => b.largo - a.largo).forEach(p => { let k = null; for (const q of T) if (q.libre >= p.largo - 1e-9 && (!k || q.libre < k.libre)) k = q; if (!k) T.push(k = { c: [], libre: 6 }); k.c.push(p); k.libre -= p.largo + 0.003 })
    const g = {}; T.forEach(q => { const k = q.c.map(p => p.m).join('+'); (g[k] ||= { c: q.c, libre: Math.max(0, q.libre), n: 0 }).n++ }); return { n: T.length, tipos: Object.values(g) } }

// 7. Láminas de 1,22 × 2,44. [nombre, contorno] en cada una
const R = (x, y, a, b) => [[x, y], [x + a, y], [x + a, y + b], [x, y + b]]
const DOCE = 2.32
export const LAM = {
    ocho: [[3, [['Q1, muro de la escalera', R(0, 0, 1.22, DOCE)]]], [1, [['Q2, atrás, con la puerta', R(0, 0, 1.22, DOCE)]]], [1, [['Q3, atrás, la esquina', R(0, 0, 1.22, DOCE)]]], [1, [['Q4, atrás, con la ventana 1', R(0, 0, 1.22, 2.44)]]],
        [1, [['Q5, atrás', [[0, 0], [1.22, 0], [1.22, 2.44], [1.1, 2.44]]], ['Q6, frente', [[0, 0], [1.1, 2.44], [0, 2.44]]]]], [1, [['Q7', R(0, 0, 0.68, DOCE)], ['Q8', R(0.68, 0, 0.11, DOCE)], ['Q9', R(0.79, 0, 0.17, 1.65)], ['Cuñas', R(0.96, 0, 0.26, 2.44)]]]],
    seis: [['Muro de la escalera, atrás y frente', 8, 'Iguales a las ocho de 8 mm'], ['Pared inclinada', 4, 'Tres enteras paradas y una partida en dos tiras de 50 cm para completar arriba'], ['División del baño, con la puerta', 2, 'Una por cara: una tira de 1,13 m y otra de 5 cm, de 2,20 m. El cabezal sale del recorte de arriba'], ['División del baño y la cocina', 2, 'Una por cara, de 1,22 × 2,20 m'], ['División de los dormitorios', 3, 'Una partida en diagonal da el triángulo de las dos caras. Las otras dos van paradas, una por cara. La cuña de arriba sale del recorte'], ['División de los cuartos y la sala', 4, 'Dos por cara: una tira de 86 cm y las dos angostas de 12, y una entera. Los cabezales de 65 × 30 salen de los recortes de las ventanas 1 y 2']],
    veinte: [['Piso', 6, 'Enteras'], ['Deck', 2, 'Enteras'], ['Mirador', 3, 'Enteras'], ['Pasillo', 1, 'Dos tiras de 61 cm × 2,44 m'], ['Peldaños y descanso', 1, 'Diez de 29 × 75 cm y el descanso de 56 × 75']],
    alero: [['Placa Cedar de 8 mm, veta de madera', '1', 'Dos tiras de 61 cm × 2,44 m, con la veta a lo largo. Una por cada lado, desde la cumbrera hacia abajo'], ['Zócalo de 8 mm', 'Sin comprar', 'Dos pedazos de 61 × 51 cm, de los recortes de las ventanas 1 y 2. Van al pie, pintados gris oscuro'], ['Tira de luz cálida para exterior', '5 m', 'Una sola, sin cortar: sube por un lado y baja por el otro, 4,88 m. Va en la esquina entre el forro y el marco del alero']],
}
export { APOYOS, BANO, FILAS, PILOTES, PASO, LC, FC, DC, DA, CAJA, M, DIV, E0, E1, CUM }

// Herrajes y remates
export const HERRAJES = [['Ventanas 1 y 3', 'Abren hacia afuera, con las bisagras arriba, para que no entre la lluvia. El angeo va por dentro'], ['Ventana 2, cocina', 'Abre hacia adentro, porque afuera está la escalera. El angeo va por fuera'], ['Ventana 4, cuarto de la pareja', 'Queda entre los dos parales del frente de la A, de 90 cm a 1,70 m de alto. Abre hacia el deck, con las bisagras arriba y el angeo por dentro'], ['Puertas de los cuartos y del baño', 'Tres hojas de triplex de 70 × 200 cm, Homecenter 170153, cada una con su kit corredizo de 2 m, 877646. Cuelgan por fuera del cuarto y tapan 2,5 cm a cada lado del hueco. Los tres rieles se cortan: 1,43 m cada uno en los cuartos y 1,40 en el baño. Pintar las dos caras y los seis cantos antes de colgarlas'], ['Por ventana', 'Dos bisagras de 3 pulgadas, un brazo para dejarla abierta y un pasador'], ['Corrediza', 'Cerradura de embutir con llave, en el paral donde se encuentran las hojas'], ['Remates', 'De una lámina galvanizada calibre 22 salen seis tiras de 20 cm × 2,44 m: van encima de las tres ventanas y de la puerta de entrada, y donde la teja se une con el mirador'], ['Canal del mirador', 'Va en el borde del frente, 2,44 m, con el bajante en la esquina de la escalera, hasta el terreno']]
// la tabla de piezas de la cabaña usa estos mismos cortes
export const conDespiece = (k) => { const T = Object.keys(TUBOS), grupos = k.grupos.map((g, i) => { const c = cortar(T[i]); return { ...g, tubos: c.n, usado: L.filter(p => p.t === T[i]).reduce((a, p) => a + p.largo * p.n, 0), tipos: c.tipos.map(q => ({ ...q, c: q.c.map(p => p.largo) })).sort((a, b) => b.n - a.n) } }), tubos = grupos.reduce((a, g) => a + g.tubos, 0), usado = grupos.reduce((a, g) => a + g.usado, 0); return { ...k, grupos, tubos, sobra: tubos * 6 - usado, uso: usado / (tubos * 6) } }
