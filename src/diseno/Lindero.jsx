import { LARGO, PASO, PIEZAS_L, POSTES_L, RIELES, suelo } from './lindero'

const V = '#2f7d4a', B = '#1f5a34', F = '#3d4346', G = '#5a6064', num = (v) => v.toFixed(1).replace('.', ',')
const T = ({ x, y, a = 'middle', s = 13, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fill="#1d2328">{children}</text>
// Alzado a escala, en metros por 40. Se mira desde la casa, por eso el tramo bajo queda a la derecha
const E = 40, X = (d) => (LARGO - d) * E, Y = (y) => -y * E
const ds = Array.from({ length: 95 }, (_, i) => i * LARGO / 94)
export function Alzado() { const baja = suelo(0), alta = suelo(LARGO)
    return <div className="dnv-scroll"><svg className="dnv" viewBox={`-30 ${Y(alta) - 125} ${LARGO * E + 60} ${(alta - baja) * E + 190}`} role="img" aria-label="Alzado del tramo a escala, visto desde la casa">
        <path d={`M${ds.map(d => `${X(d).toFixed(1)} ${Y(suelo(d)).toFixed(1)}`).join('L')}V${Y(baja) + 60}H${X(0)}Z`} fill="#e6dcc4" />
        {POSTES_L.map(d => <rect key={d} x={X(d) - 2.6} y={Y(suelo(d)) - 62} width="5.2" height="82" fill="#fff" stroke={G} />)}
        {PIEZAS_L.map((t, i) => <path key={i} d={`M${X(t.d)} ${Y(t.a)}V${Y(t.top)}H${X(t.d + PASO)}V${Y(t.b)}Z`} fill={V} fillOpacity=".88" stroke={B} />)}
        {RIELES.map(h => <path key={h} d={'M' + ds.map(d => `${X(d).toFixed(1)} ${Y(suelo(d) + h).toFixed(1)}`).join('L')} fill="none" stroke="#fff" strokeWidth="1.2" strokeDasharray="5 3" />)}
        <path d={`M0 ${Y(baja) + 36}H${X(0)}M0 ${Y(baja) + 31}v10M${X(0)} ${Y(baja) + 31}v10`} stroke={G} /><T x={LARGO * E / 2} y={Y(baja) + 30} s={16}>{num(LARGO)} m en planta</T>
        <T x={LARGO * E * 0.4} y={Y(-0.65) - 98} s={16}>Junto al asador</T><T x={LARGO * E - 4} y={Y(-0.9) - 98} s={16} a="end">Frente a la terraza</T><T x="120" y={Y(alta) - 70} s={16} a="start">Talud empinado, por medir</T>
    </svg></div> }
export default function Lindero() {
    return <div className="dnv-scroll"><svg className="dnv" viewBox="-20 -262 720 322" role="img" aria-label="Pie de la teja en la pendiente y corte del cerramiento">
        <T x="150" y="-244">En la pendiente, el pie se corta al sesgo</T>
        <g transform="translate(110 0)"><path d="M-110 30L170 -156V60H-110Z" fill="#e6dcc4" />{[0, 1].map(k => <path key={k} d={`M${k * 72 - 32} ${-28 - k * 48}V${-226 + k * -6 + k * 6}H${k * 72 + 40}V${-76 - k * 48}Z`} fill="#4c9a62" stroke={B} />)}<T x="-60" y="52" a="start">72 cm útiles por teja de 80 cm</T></g>
        <g transform="translate(540 0)"><path d="M-130 0H150V60H-130Z" fill="#e6dcc4" /><rect x="-6.5" y="-155" width="13" height="155" fill="#fff" stroke={G} /><path d="M-6.5 0v50h13v-50" fill="none" stroke={G} strokeDasharray="4 3" />
            {RIELES.map(h => <g key={h}><rect x="6.5" y={-h * 100 - 1.3} width="5" height="2.6" fill={F} /><path d={`M-8 ${-h * 100 - 3}H12.5V${-h * 100 + 3}H-8Z`} fill="none" stroke="#c4661f" strokeWidth="1.4" /></g>)}<rect x="11.5" y="-216" width="2.4" height="211" fill={V} />
            <path d="M36 -5V-216M31 -5h10M31 -216h10" stroke={G} fill="none" /><T x="44" y="-106" a="start">2,11 m</T><T x="0" y="-244">Corte en lo plano</T><T x="-18" y="-147" a="end">A 150 cm</T><T x="-18" y="-67" a="end">A 70 cm</T><T x="-60" y="28">Afuera</T><T x="60" y="28">Casa</T></g>
    </svg></div> }
