import { useMemo } from 'react'
import { LOTE, PARQUEADERO, CANADA, PUENTE, PLACA, SENDERO, VIA, groundY } from './modelo/terrain'
import { ANCHO, CARRO, CONTORNO, EJE, PEDIDA, PEDIDA_P, PLAT, abscisas, borde, curvas, huellas, plat, tubo } from './via'

const n1 = (v) => v.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const L = (P) => P.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('')

export default function Via() {
    const niveles = useMemo(() => Object.entries(curvas(-44, -4, -18, 42)).map(([k, s]) => [+k, s.map(L).join('')]), [])
    const pista = [...borde(-ANCHO / 2), ...borde(ANCHO / 2).reverse()], T = tubo(), I0 = 0, s0 = abscisas[I0], fin = abscisas.at(-1) - s0
    const perfil = EJE.map((p, i) => [abscisas[i] - s0, p[2], groundY(p[0], p[1])]).filter(q => q[0] >= -3.1)
    for (let u = 0; u <= 9; u++) perfil.push([fin + u, PLAT.y + 0.08 * u, groundY(...plat(u - 4.5, 0))])
    const W = 640, H = 230, px = (s) => 44 + s * (W - 76) / 46, py = (y) => 18 + (-7.5 - y) * 20
    const cruce = perfil.filter(q => q[0] > 17 && q[0] < 25).reduce((a, q) => (q[1] - q[2] > a[1] - a[2] ? q : a))
    return <>
        <h3 className="dnp-h3">Planta</h3>
        <svg className="dnv" viewBox="-46 -10 39 55" role="img" aria-label="Planta de la vía y la zona de parqueo, con curvas de nivel cada metro">
            {niveles.map(([k, d]) => <path key={k} d={d} fill="none" stroke="#8a7a5f" strokeWidth={k % 5 ? .05 : .12} opacity={k % 5 ? .7 : 1} />)}
            <path d={L(LOTE) + 'Z'} fill="none" stroke="#c4661f" strokeWidth=".2" strokeDasharray="1.2 .6" /><path d={L(CANADA)} fill="none" stroke="#7d6b4c" strokeWidth=".3" strokeDasharray="1.4 .7" />
            <path d={L(VIA)} fill="none" stroke="#a9987c" strokeWidth="3" opacity=".4" /><path d={L(PLACA)} fill="none" stroke="#9aa0a3" strokeWidth="2.4" opacity=".6" /><path d={L(SENDERO)} fill="none" stroke="#8b6f47" strokeWidth=".28" strokeDasharray=".5 .4" /><path d={L(PARQUEADERO) + 'Z'} fill="#9aa0a3" opacity=".5" />
            <path d={L(pista) + 'Z'} fill="#e3cf9f" stroke="#6b5a36" strokeWidth=".08" /><path d={L(CONTORNO) + 'Z'} fill="#c3c5c1" stroke="#6b5a36" strokeWidth=".08" />
            {huellas().map(([A, B], i) => <path key={i} d={L([...A, ...[...B].reverse()]) + 'Z'} fill="#fff" stroke="#4d5559" strokeWidth=".07" />)}
            <path d={L(CARRO) + 'Z'} fill="#2b5d8a" opacity=".8" /><path d={L(PUENTE)} stroke="#8b5e34" strokeWidth="1.2" /><path d={L(T)} stroke="#c97b12" strokeWidth=".35" />
            <path d={L(PEDIDA)} fill="none" stroke="#e0481f" strokeWidth=".16" strokeDasharray=".6 .35" /><path d={L(PEDIDA_P) + 'Z'} fill="none" stroke="#e0481f" strokeWidth=".16" strokeDasharray=".6 .35" />
            <g fontSize="1.05" fill="#1d2328" stroke="#fff" strokeWidth=".32" paintOrder="stroke" fontWeight="600">
                <text x="-40.6" y="33.4">Parqueadero</text><text x="-29.6" y="26.6" textAnchor="end">Tubo</text><text x="-45.6" y="42.6">Portón</text><text x="-22.4" y="25.2">Lindero</text><text x="-16.9" y="11.6">Bahía de reversa</text><text x="-26.2" y="6.2" textAnchor="end">Parqueo 9 × 5 m</text><text x="-19.4" y="18">Huellas</text><text x="-17" y="-7.4">Placa huella</text><text x="-32.6" y="43.4" fill="#e0481f">Línea roja: lo que usted dibujó</text>
            </g>
        </svg>
        <h3 className="dnp-h3">Perfil por el eje</h3>
        <div className="dnv-scroll"><svg className="dnv" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Perfil del terreno y de la rasante">
            {[-8, -10, -12, -14].map(y => <g key={y}><path d={`M44 ${py(y)}H${W - 32}`} stroke="#d9d4c8" /><text x="38" y={py(y) + 4} textAnchor="end" fontSize="11" fill="#5c625f">{y}</text></g>)}
            {[0, 10, 20, 30, 40].map(s => <text key={s} x={px(s)} y={H - 20} textAnchor="middle" fontSize="11" fill="#5c625f">K0+0{String(s).padStart(2, '0')}</text>)}
            <path d={L(perfil.map(q => [px(q[0]), py(q[2])]))} fill="none" stroke="#8a6a3c" strokeWidth="2.2" /><path d={L(perfil.map(q => [px(q[0]), py(q[1])]))} fill="none" stroke="#2b6b4f" strokeWidth="2.8" />
            <circle cx={px(cruce[0])} cy={py(cruce[2]) - 7} r="5" fill="none" stroke="#1d2328" strokeWidth="2" />
            <g fontSize="12" fontWeight="600"><text x={px(28)} y={py(-12.2)} fill="#2b6b4f">Vía, máximo 30 %</text><text x={px(40)} y={py(-10)} fill="#2b6b4f" textAnchor="middle">Zona de parqueo</text><text x={px(34)} y={py(-8.3)} fill="#8a6a3c" textAnchor="end">Terreno de hoy</text><text x={px(cruce[0]) + 12} y={py(cruce[2]) + 6} fill="#1d2328">Tubo</text></g>
            <text x="44" y={H - 4} fontSize="11" fill="#5c625f">Escala vertical aumentada {n1(20 / ((W - 76) / 46))} veces. Cota 0: piso de la sala.</text>
        </svg></div>
    </>
}
