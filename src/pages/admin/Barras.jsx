// Una barra por mes, sobre la silueta de la sierra: claro lo pagado y abonado, verde lo que falta. Tocar una barra filtra todo el panel por ese mes.
export default function Barras({ valores, pendientes, etiquetas, elegido, onElegir }) {
    const max = Math.max(...valores, 1), n = valores.length
    return (
        <div className={'tb-barras' + (n > 18 ? ' es-larga' : '') + (elegido != null ? ' hay-elegido' : '')} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            <svg viewBox="0 0 720 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0,70 C70,20 120,30 190,62 S330,8 420,44 560,20 620,52 700,40 720,34 V120 H0 Z" fill="#fff" opacity=".05" /><path d="M0,96 C90,58 170,84 250,88 S420,46 520,82 660,60 720,78 V120 H0 Z" fill="#fff" opacity=".05" /></svg>
            {valores.map((v, i) => (
                <button key={i} type="button" aria-pressed={elegido === i} title={etiquetas[i].largo} aria-label={etiquetas[i].largo} onClick={() => onElegir(elegido === i ? null : i)}>
                    <span className="tb-barras__zona"><small>{v > 0 ? etiquetas[i].valor : ''}</small><i style={{ height: `${v > 0 ? Math.max(2, (v / max) * 100) : 0}%` }}>{pendientes?.[i] > 0 && <u style={{ height: `${(pendientes[i] / v) * 100}%` }} />}</i></span>
                    <span className="tb-barras__mes">{etiquetas[i].corto}</span>
                </button>
            ))}
        </div>
    )
}
