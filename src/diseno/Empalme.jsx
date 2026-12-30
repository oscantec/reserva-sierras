import { useMemo } from 'react'
import { LOTE, PLACA, VIA } from './modelo/terrain'
import { curvas } from './via'
import { BORDE_G, CENTRO, DESPUES, GIRO, HUELLAS_G, LLANTAS, PIEDRA, PLACA_G, TUBO } from './empalme'

const L = (P) => P.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('')
const T = ({ x, y, children, fin }) => <text x={x} y={y} textAnchor={fin ? 'end' : 'start'}>{children}</text>
export default function Empalme() {
    const niveles = useMemo(() => Object.entries(curvas(-46, -20, -20, 4)).map(([k, s]) => [+k, s.map(L).join('')]), [])
    return <>
        <h3 className="dnp-h3">Planta</h3>
        <svg className="dnv dnv-emp" viewBox="-46 -20 26 24" role="img" aria-label="Planta del empalme de la placa huella con la vía">
            {niveles.map(([k, d]) => <path key={k} d={d} fill="none" stroke="#8a7a5f" strokeWidth=".04" opacity=".8" />)}
            <path d={L(VIA)} fill="none" stroke="#a9987c" strokeWidth="3.5" opacity=".45" /><path d={L(PLACA.slice(0, -1))} fill="none" stroke="#9aa0a3" strokeWidth="3.2" opacity=".75" />
            <path d={L(DESPUES) + 'Z'} fill="#8f9aa0" opacity=".55" />
            <path d={L(CENTRO) + 'Z'} fill="#d8c9a6" /><path d={L(PIEDRA) + 'Z'} fill="#b9ad97" />{[PLACA_G, ...HUELLAS_G].map((P, i) => <path key={i} d={L(P) + 'Z'} fill="#fff" stroke="#6d6a62" strokeWidth=".06" />)}
            <path d={L(LOTE) + 'Z'} fill="none" stroke="#c4661f" strokeWidth=".12" strokeDasharray=".6 .3" />
            <path d={L(BORDE_G)} fill="none" stroke="#8b5e34" strokeWidth=".22" />
            <path d={L(TUBO)} stroke="#c97b12" strokeWidth=".3" />
            {LLANTAS.map((P, i) => <path key={i} d={L(P)} fill="none" stroke="#1d2328" strokeWidth=".1" strokeDasharray=".35 .2" />)}<path d={L(GIRO)} fill="none" stroke="#1d2328" strokeWidth=".07" />
            {[1, -1].map(s => <rect key={s} x="-.25" y="-.25" width=".5" height=".5" fill="#1d2328" transform={`translate(${-29.4 + 0.336 * 2 * s} ${-13.1 - 0.942 * 2 * s}) rotate(19.7)`} />)}
            <g fontSize=".78" fill="#1d2328" stroke="#fff" strokeWidth=".24" paintOrder="stroke" fontWeight="600">
                <T x={-28.6} y={-16.2}>Portón</T><T x={-20.4} y={-5.4} fin>Placa actual</T><T x={-32.4} y={-9.2}>Bordillo y cerca corridos</T><T x={-34.4} y={-3.6}>5 m de placa huella</T><T x={-35.6} y={0.6}>Tramo que se puede sumar después</T><T x={-39.6} y={-17.4} fin>Hacia las casas</T><T x={-45.4} y={2.6}>Al parqueadero</T><T x={-31.2} y={-7.9}>Lindero</T><T x={-34.9} y={-6.2}>Tubo de 6 pulgadas</T>
            </g>
        </svg>
    </>
}
