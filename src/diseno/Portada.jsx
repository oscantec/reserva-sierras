import { ALTO, AVISO, DADO, EJE_P, LIBRE } from './portada'

// Vista de frente, en centímetros. El piso queda en y = 0 y los cimientos por debajo
const F = '#3d4346', c = EJE_P * 100, H = ALTO * 100, L = LIBRE * 100, P = 271, w = 248
const Cota = ({ x0, x1, y, t }) => <g stroke="#5a6064" strokeWidth="1.2"><path d={`M${x0} ${y}H${x1}M${x0} ${y - 5}v10M${x1} ${y - 5}v10`} fill="none" /><text x={(x0 + x1) / 2} y={y - 6} textAnchor="middle" fontSize="15" fill="#1d2328" stroke="none">{t}</text></g>
const Alto = ({ x, y0, y1, t }) => <g stroke="#5a6064" strokeWidth="1.2"><path d={`M${x} ${y0}V${y1}M${x - 5} ${y0}h10M${x - 5} ${y1}h10`} fill="none" /><text x={x + 8} y={(y0 + y1) / 2 + 5} fontSize="15" fill="#1d2328" stroke="none">{t}</text></g>
export default function Portada() {
    return <div className="dnv-scroll"><svg className="dnv" viewBox="-420 -440 860 580" role="img" aria-label="Portada vista de frente, con medidas">
        <defs><pattern id="malla-p" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 0L9 9M9 0L0 9" stroke="#8b9295" strokeWidth=".7" /></pattern></defs>
        <path d="M-420 0H440V140H-420Z" fill="#e6dcc4" />
        {[-1, 1].map(s => { const x = s * (9 + w / 2) - w / 2, o = s < 0 ? x : x + w; return <g key={s}>
            <rect x={s * c - 35} y="0" width="70" height="90" fill="#cfd2cf" stroke="#5a6064" /><rect x={s * c - 15} y={-DADO * 100} width="30" height={DADO * 100} fill="#cfd2cf" stroke="#5a6064" />
            <rect x={s * c - 5} y={-L} width="10" height={L - DADO * 100} fill={F} />
            <rect x={s * P - 8} y="-195" width="16" height="195" fill="#7b8387" />
            <rect x={x} y="-172" width={w} height="154" fill="url(#malla-p)" stroke="#7b8387" strokeWidth="6" /><path d={`M${x} -150H${x + w}M${o} -122L${o - s * 50} -172`} stroke="#7b8387" strokeWidth="4" fill="none" /></g> })}
        <g fill={F}><rect x="-300" y={-H} width="600" height="5" /><rect x="-300" y={-L - 5} width="600" height="5" />{Array.from({ length: 7 }, (_, i) => <rect key={i} x={-300 + i * 99.6} y={-H} width="2.4" height="55" />)}</g>
        <rect x={-AVISO[0] * 50} y={-H + 5} width={AVISO[0] * 100} height={AVISO[1] * 100} fill="#2f3437" /><rect x={-AVISO[0] * 50} y={-H + 47} width={AVISO[0] * 100} height="3" fill="#f0913a" />
        <text x="0" y={-H + 35} textAnchor="middle" fontSize="24" fontWeight="600" fill="#f6efe0" letterSpacing="3">RESERVA DE LAS SIERRAS</text>
        <Cota x0={-300} x1={300} y={-406} t="6,00 m" /><text x="0" y="-222" textAnchor="middle" fontSize="15" fill="#1d2328">Portón de hoy, pintado</text>
        <Alto x={-215} y0={-L} y1={0} t="" /><text x="-206" y="-255" fontSize="15" fill="#1d2328">3,30 m libres</text>
        <Alto x={350} y0={-H} y1={0} t="3,85 m" /><Alto x={350} y0={0} y1={90} t="0,90 m" /><Cota x0={c - 35} x1={c + 35} y={118} t="0,70 m" />
    </svg></div>
}
