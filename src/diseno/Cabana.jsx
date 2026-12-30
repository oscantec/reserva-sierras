import { APOYOS, BANO, CAJA, CORRE, CUM, DA, DC, DESC, DIV, E0, E1, FC, FILAS, HC, HUELLA, LC, M, MIR, N, PIE, PILOTES, PISO, PUERTA, at, pies, techo } from './cabana'
import { groundY } from './modelo/terrain'

const L = (P) => P.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(''), R = (x, y, w, h, o) => <rect x={x} y={y} width={w} height={h} {...o} />
const T = ({ x, y, children, a = 'middle', g }) => <text x={x} y={y} textAnchor={a} fontSize=".2" fill="#1d2328" transform={g ? `rotate(${g} ${x} ${y})` : undefined}>{children}</text>
const Cota = ({ x0, x1, y, t }) => <g stroke="#6b6f6a" strokeWidth=".012"><path d={`M${x0} ${y}H${x1}M${x0} ${y - 0.06}v.12M${x1} ${y - 0.06}v.12`} /><g stroke="none"><T x={(x0 + x1) / 2} y={y - 0.08}>{t}</T></g></g>
const CotaV = ({ y0, y1, x, t }) => <g stroke="#6b6f6a" strokeWidth=".012"><path d={`M${x} ${y0}V${y1}M${x - 0.06} ${y0}h.12M${x - 0.06} ${y1}h.12`} /><g stroke="none"><T x={x - 0.08} y={(y0 + y1) / 2} g={-90}>{t}</T></g></g>
const ACE = '#33383a', CRE = '#dcddb0', VER = '#4c9a62', VID = '#7d8a90', MUE = { fill: '#fff', stroke: '#8a857a', strokeWidth: 0.02, rx: 0.04 }, MAD = { ...MUE, fill: '#e3caa2' }
// los dibujos se ven como parado ladera abajo: la x va al revés de s
export default function Cabana() {
    const X = (s) => LC - s, sue = (s, d) => groundY(...at(s, d)) - PISO, seq = (a, b, k) => Array.from({ length: Math.round((b - a) / k) + 1 }, (_, i) => a + i * k), P = pies().map(f => f.map(v => v - PISO)), [bs, bd] = BANO, m = (v) => v.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    const barr = (a, b, y) => seq(a, b, 0.12).map(x => `M${x.toFixed(2)} ${y}v-1`).join('')
    return <>
        <h3 className="dnp-h3">Planta</h3>
        <svg className="dnv" viewBox="-1.5 -1.5 7.6 7.55" role="img" aria-label="Planta de la cabaña del cuidador">
            {R(0, 0, LC, FC, { fill: '#f8f7ec', stroke: ACE, strokeWidth: 0.08 })}{R(0.075, 0.075, LC - 0.15, FC - 0.15, { fill: 'none', stroke: ACE, strokeWidth: 0.02 })}{R(0, -DA, LC, DA, { fill: '#e7e4da', stroke: ACE, strokeWidth: 0.04 })}{R(0, FC, LC, DC, { fill: '#e7e4da', stroke: ACE, strokeWidth: 0.04 })}{R(X(0.8), 0.04, 0.76, FC - 0.08, { fill: VER, opacity: 0.16 })}<path d={`M${X(CAJA)} .04V${FC - 0.04}`} stroke="#c4661f" strokeWidth=".025" strokeDasharray=".12 .08" />
            {R(X(E1), DESC[0], E1 - E0, PIE - DESC[0], { fill: '#fff', stroke: ACE, strokeWidth: 0.03 })}<path d={seq(DESC[1], PIE, HUELLA).map(d => `M${X(E1)} ${d}h${E1 - E0}`).join('')} stroke={ACE} strokeWidth=".015" /><path d={`M${X((E0 + E1) / 2)} ${PIE - 0.1}V1.75m-.08 .14l.08 -.14l.08 .14`} fill="none" stroke="#c4661f" strokeWidth=".03" />
            <g fill="none" stroke={ACE} strokeWidth=".06"><path d={`M${X(bs)} 0v.62M${X(bs)} 1.38V${bd}H0M${X(0.06)} ${DIV}H${X(1.75)}`} /></g>
            <path d={`M${X(PUERTA[0])} 0H${X(PUERTA[1])}M${X(CORRE[0])} ${FC}H${X(CORRE[1])}`} stroke="#f8f7ec" strokeWidth=".1" /><path d={`M${X(PUERTA[1])} 0v.8A.8 .8 0 0 0 ${X(PUERTA[0])} 0M${X(bs) + 0.07} .66v.72`} fill="none" stroke={ACE} strokeWidth=".02" />
            <path d={`M${X(CORRE[0])} ${FC - 0.03}h-.85M${X(CORRE[1])} ${FC + 0.03}h.85M${X(1.25)} 0H${X(2.1)}M${X(0.05)} ${FC}H${X(2.4)}M0 .5V1.1M0 2.2V3.3`} stroke={VID} strokeWidth=".06" />
            {R(X(2.17), 0.1, 1.8, 0.8, MUE)}{R(X(2.22), 2.2, 1.9, 1.4, MUE)}{R(X(1.12), 1, 0.52, 1, MAD)}{R(0.02, 1.89, 0.6, 1.75, MAD)}{R(X(3.02), 1.9, 0.6, 0.9, MAD)}{[[3.36, 1.94], [3.36, 2.44], [2.88, 1.52]].map(([s, d]) => <g key={s + '-' + d}>{R(X(s), d, 0.32, 0.32, MUE)}</g>)}
            {R(0.06, 0.05, 1.1, 0.7, { fill: '#dfe7ea', stroke: '#8a857a', strokeWidth: 0.02 })}{R(0.06, 0.82, 0.62, 0.38, MUE)}{R(0.03, 1.34, 0.36, 0.42, MUE)}
            {FILAS.map(d => APOYOS.map(s => <circle key={s + '-' + d} cx={X(s)} cy={d} r=".15" fill="none" stroke="#c4661f" strokeWidth=".025" strokeDasharray=".06 .04" />))}
            <T x={X(1.27)} y=".56">Hijo, 80 cm</T><T x={X(1.27)} y="2.97">Pareja, 1,40 m</T><T x=".64" y=".46">Ducha</T><T x=".38" y="2.8" g={-90}>Cocina</T><T x={X(2.72)} y="2.42">Mesa</T><T x="2.44" y="4.35">Deck, 6 m²</T><T x={X(3)} y="-.14">Entrada</T><T x={X(1.1)} y="-.23">Pasillo</T><T x={X(0.8)} y="1.5" g={-90}>Clóset</T><T x={X(2.05)} y="1.6">Paso</T><T x={X(E1) + 0.37} y={PIE + 0.26}>Sube</T>
            <Cota x0={0} x1={LC} y={5.4} t="4,88" /><CotaV y0={0} y1={FC} x={5.45} t="3,66" /><CotaV y0={FC} y1={FC + DC} x={5.45} t="1,22" /><CotaV y0={-DA} y1={0} x={5.45} t="0,61" /><T x="2.44" y="-1.15">Ladera arriba, hacia el patio</T><T x="2.44" y="5.75">Ladera abajo</T><T x="5.85" y="1.8" g={-90}>Lado del lindero</T>
        </svg>
        <p className="dnp-status">La línea punteada naranja es el borde del mirador, que queda encima del baño, la cocina y la mesa.</p>
        <h3 className="dnp-h3">Frente</h3>
        <svg className="dnv" viewBox="-1.5 -3.9 7.6 7.9" role="img" aria-label="Frente de la cabaña del cuidador">
            <path d={L([[X(-1), 4], ...seq(-1, 6, 0.2).map(s => [X(s), -sue(s, 3.6)]), [X(6), 4]]) + 'Z'} fill="#cbd3a4" />{APOYOS.map((s, i) => <g key={s}>{R(X(s) - 0.15, -P[1][i], 0.3, 1, { fill: '#c9c6bd' })}{R(X(s) - 0.035, 0.3, 0.07, -P[1][i] - 0.3, { fill: ACE })}</g>)}
            <path d={L([[X(0.05), -P[1][0] - 0.1], [X(2.44), 0.34], [X(4.83), -P[1][2] - 0.1]])} fill="none" stroke={ACE} strokeWidth=".04" />{R(0, -HC, LC - CAJA, HC, { fill: CRE })}<path d={L([[X(CAJA), 0], [X(CAJA), -2.48], [X(M), -CUM]]) + 'Z'} fill={CRE} /><path d={L([[X(0), 0], [X(M), -CUM], [X(CAJA), 0]]) + 'Z'} fill={VID} /><path d={`M${X(0.82)} 0V-1.8M${X(1.62)} 0V-1.8`} stroke={ACE} strokeWidth=".04" />
            {[CORRE[0], CORRE[0] + 0.82].map(s => <g key={s}>{R(X(s + 0.85), -2.12, 0.85, 2.09, { fill: VID, stroke: ACE, strokeWidth: 0.04 })}</g>)}{R(0, -MIR, LC - CAJA, 0.17, { fill: ACE })}<path d={L([[X(-0.05), 0.04], [X(M), -CUM - 0.09], [X(CAJA), 0]])} fill="none" stroke={VER} strokeWidth=".13" /><path d={L([[X(M), -CUM - 0.06], [X(CAJA), -2.53]])} stroke={VER} strokeWidth=".09" />
            {R(0.05, -2.22, 2.3, 0.05, { fill: ACE })}{R(0.05, -2.2, 0.05, 2.2, { fill: ACE })}{R(2.29, -2.2, 0.05, 2.2, { fill: ACE })}{R(0, 0, LC, 0.17, { fill: ACE })}{R(0, 0.17, LC, 0.15, { fill: '#4b5154' })}<path d={barr(0, LC, 0) + barr(0, LC - CAJA, -MIR)} stroke={ACE} strokeWidth=".018" /><path d={`M0 -1H${LC}M0 ${-MIR - 1}H${LC - CAJA}`} stroke={ACE} strokeWidth=".04" />
            <path d={seq(1, N, 1).map(i => `M${X(E1)} ${(-i * MIR / (N + 1)).toFixed(2)}h${E1 - E0}`).join('') + `M${X(E1)} 0V${-MIR - 1}M${X(E0)} 0V${-MIR}`} stroke={ACE} strokeWidth=".035" /><CotaV y0={-CUM} y1={0} x={5.6} t="2,74" /><CotaV y0={0.32} y1={-P[1][0]} x={5.6} t={m(-P[1][0] - 0.32)} /><CotaV y0={-MIR} y1={0} x={-1} t="2,47" />
        </svg>
        <h3 className="dnp-h3">Corte por la caja</h3>
        <svg className="dnv" viewBox="-1.9 -3.8 8.2 8.5" role="img" aria-label="Corte de la cabaña por la ladera">
            <path d={L([[-1.6, 4.6], ...seq(-1.6, 6, 0.2).map(d => [d, -sue(2.44, d)]), [6, 4.6]]) + 'Z'} fill="#cbd3a4" />{FILAS.map((d, j) => <g key={d}>{R(d - 0.15, -P[j][1], 0.3, PILOTES[j], { fill: '#c9c6bd', stroke: '#8a857a', strokeWidth: 0.015 })}{R(d - 0.035, 0.32, 0.07, Math.max(0, -P[j][1] - 0.32), { fill: ACE })}{R(d - 0.05, 0.17, 0.1, 0.15, { fill: ACE })}<T x={d + 0.22} y={-P[j][1] + PILOTES[j] - (j ? 1.4 : 0.15)} a="start">{PILOTES[j].toLocaleString('es-CO', { minimumFractionDigits: 2 })} m</T></g>)}
            <path d={`M3.6 ${-P[1][1] - 0.12}L.06 .35`} stroke={ACE} strokeWidth=".04" />{R(-DA, 0, FC + DC + DA, 0.17, { fill: '#8d9496' })}{R(0, -MIR, FC, 0.17, { fill: '#8d9496' })}{R(0, -HC, 0.05, HC, { fill: CRE, stroke: ACE, strokeWidth: 0.01 })}{R(FC - 0.05, -2.15, 0.05, 2.15, { fill: VID })}<path d={`M${FC} -2.2H${FC + DC - 0.05}V0`} fill="none" stroke={ACE} strokeWidth=".05" />
            <path d={`M.03 ${-MIR}v-1H${FC - 0.03}v1M${FC + DC - 0.03} 0v-1`} fill="none" stroke={ACE} strokeWidth=".04" /><g stroke={ACE} strokeWidth=".04" fill="none"><circle cx="2.7" cy="-1.55" r=".11" /><path d="M2.7 -1.44V-.75M2.7 -1.25l-.2 .35M2.7 -1.25l.2 .35M2.7 -.75l-.16 .73M2.7 -.75l.16 .73" /></g><CotaV y0={-HC} y1={0} x={1.3} t="2,30" /><CotaV y0={0.32} y1={-P[1][1]} x={4.5} t={m(-P[1][1] - 0.32)} /><T x="-1.75" y={-sue(2.44, -1.2) + 0.45} a="start">Hacia el patio</T><T x="1.8" y={-MIR - 0.4}>Mirador</T><T x="4.27" y="-.35">Deck</T><T x="-.4" y="-.15">Pasillo</T>
        </svg>
    </>
}
