import { ALTO, EJE_P, MARCOS, VUELO } from './traslado'

// En centímetros: planta arriba y un marco de frente abajo
const F = '#3d4346', G = '#5a6064', T = ({ x, y, a = 'middle', children }) => <text x={x} y={y} textAnchor={a} fontSize="22" fill="#1d2328">{children}</text>
const W = EJE_P * 100, V = VUELO * 100
export default function Traslado() {
    return <div className="dnv-scroll"><svg className="dnv" viewBox="-560 -340 1720 720" role="img" aria-label="Planta de la cubierta en la nueva zona de parqueo y un marco de frente">
        <T x="0" y="-312">Planta</T><rect x="-450" y={-W} width="900" height={2 * W} fill="#e3cf9f" stroke="#6b5a36" />
        <rect x={MARCOS[0] * 100 - V} y={-W - V} width={(MARCOS[2] - MARCOS[0]) * 100 + 2 * V} height={2 * (W + V)} fill="#1d2328" fillOpacity=".22" stroke="#1d2328" strokeDasharray="10 6" />
        {[40, -200].map(y => <rect key={y} x="-120" y={y} width="470" height="185" rx="40" fill="#2b5d8a" fillOpacity=".5" />)}
        {MARCOS.map(u => <g key={u}><path d={`M${u * 100} ${-W - V}V${W + V}`} stroke={F} strokeWidth="10" />{[-1, 1].map(s => <g key={s}><circle cx={u * 100} cy={s * W} r="15" fill="#cfd2cf" stroke={G} /><rect x={u * 100 - 5} y={s * W - 5} width="10" height="10" fill={F} /></g>)}</g>)}
        <path d="M-440 310H350M-440 300v20M-45 300v20M350 300v20" stroke={G} /><T x="-242" y="342">3,95 m</T><T x="152" y="342">3,95 m</T><path d={`M-500 ${-W}V${W}M-510 ${-W}h20M-510 ${W}h20`} stroke={G} /><T x="-500" y={W + 34}>5 m</T><T x="-300" y="8">Entrada</T>
        <g transform="translate(840 210)"><T x="0" y="-522">Un marco de frente</T><path d="M-310 0H310V110H-310Z" fill="#e6dcc4" />{[-1, 1].map(s => <g key={s}><rect x={s * W - 15} y="-10" width="30" height="60" fill="#cfd2cf" stroke={G} /><rect x={s * W - 4} y={-ALTO * 100} width="8" height={ALTO * 100} fill="#fff" stroke={G} /><rect x={s * W - 4} y="0" width="8" height="45" fill="#c4661f" /></g>)}
            <rect x={-W - V} y={-ALTO * 100 - 4} width={2 * (W + V)} height="8" fill="#fff" stroke={G} /><path d={`M${-W - V} ${-ALTO * 100 - 7}H${W + V}`} stroke="#1d2328" strokeWidth="5" />
            <T x="0" y="-120">2,65 m de alto</T><T x="0" y="42">Pie nuevo de 45 cm, soldado</T><T x="0" y="92">Dado redondo de 35 × 70 cm</T><T x="0" y="-292">Polisombra nueva</T></g>
    </svg></div>
}
