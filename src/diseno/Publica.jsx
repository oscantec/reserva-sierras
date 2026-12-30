import { useMemo } from 'react'
import { LOTE, PAVIMENTO, PARQUEADERO, PLACA, CANADA } from './modelo/terrain'
import { ANCHO_P, LARGO, SECCION, S_CAUCE, S_PIEDRA, S_PORTON, pto } from './publica'

// planta girada: la pavimentada queda a la izquierda y la subida a la derecha
const g = ([x, z]) => [145 - z, -x], L = (P) => P.map((p, i) => { const q = g(p); return `${i ? 'L' : 'M'}${q[0].toFixed(2)} ${q[1].toFixed(2)}` }).join('')
const MARCAS = [[0, 'Pavimentada'], [S_PORTON, 'Portón'], [S_CAUCE, 'Cauce'], [S_PIEDRA, 'Piedra'], [LARGO, 'Final']]
export default function Publica() {
    const S = useMemo(() => Array.from({ length: 92 }, (_, i) => i * 2), []), via = [...S.map(s => pto(s, -ANCHO_P / 2)), ...[...S].reverse().map(s => pto(s, ANCHO_P / 2))]
    const juntas = []; for (let s = SECCION; s < LARGO; s += SECCION) juntas.push([pto(s, -1.5), pto(s, 1.5)])
    const px = (s) => 40 + s * 580 / LARGO, py = (y) => 150 - (y + 18) * 10
    return <>
        <h3 className="dnp-h3">Planta</h3>
        <svg className="dnv" viewBox="-6 22 194 54" role="img" aria-label="Planta de la vía completa, desde la pavimentada hasta 20 metros arriba de la placa huella">
            <path d={L(LOTE) + 'Z'} fill="#e6ecd9" stroke="#c4661f" strokeWidth=".3" strokeDasharray="1.6 .8" /><path d={L(PAVIMENTO)} fill="none" stroke="#6d7376" strokeWidth="7.8" /><path d={L(PARQUEADERO) + 'Z'} fill="#9aa0a3" opacity=".6" /><path d={L(PLACA)} fill="none" stroke="#9aa0a3" strokeWidth="2.6" /><path d={L(CANADA)} fill="none" stroke="#7a6a45" strokeWidth=".5" strokeDasharray="1.6 1" />
            <path d={L(via) + 'Z'} fill="#fff" stroke="#1d2328" strokeWidth=".25" />{juntas.map((j, i) => <path key={i} d={L(j)} stroke="#1d2328" strokeWidth=".2" />)}{[1.7, -1.7].map(o => <path key={o} d={L(S.map(s => pto(s, o)))} fill="none" stroke="#2b6b4f" strokeWidth=".5" />)}
            <g fontSize="3" fontWeight="600" fill="#1d2328" stroke="#faf8f3" strokeWidth=".9" paintOrder="stroke" textAnchor="middle">{MARCAS.map(([s, t], i) => { const q = g(pto(s, -1.5)); return <g key={s}><path d={`M${q[0]} ${q[1]}v3`} stroke="#1d2328" strokeWidth=".25" /><text x={q[0] + (i ? 0 : 7)} y={q[1] + 6}>{t}</text><text x={q[0] + (i ? 0 : 7)} y={q[1] + 9.4} fontWeight="400">{s} m</text></g> })}</g>
        </svg>
        <p className="dnp-status">Cada raya es el empate entre dos secciones de 9 m. Las líneas verdes son la geocuneta, una por cada borde.</p>
        <h3 className="dnp-h3">Perfil</h3>
        <svg className="dnv" viewBox="0 0 640 190" role="img" aria-label="Perfil de la vía completa">
            <path d={S.map((s, i) => `${i ? 'L' : 'M'}${px(s).toFixed(1)} ${py(pto(s)[2]).toFixed(1)}`).join('') + `L${px(LARGO)} ${py(pto(LARGO)[2])}`} fill="none" stroke="#1d2328" strokeWidth="2.5" />
            {MARCAS.map(([s, t], i) => <g key={s} fontSize="12" textAnchor={i === 4 ? 'end' : i ? 'middle' : 'start'}><path d={`M${px(s)} ${py(pto(s)[2])}V160`} stroke="#8a857a" strokeWidth=".8" strokeDasharray="3 3" /><text x={px(s)} y="173">{t}</text><text x={px(s)} y="187">{s} m</text></g>)}
        </svg>
    </>
}
