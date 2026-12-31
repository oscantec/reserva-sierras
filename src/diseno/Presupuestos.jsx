import { useEffect, useRef, useState } from 'react'

// Todos los presupuestos llevan los mismos capítulos, en este orden
const CAPS = ['Licencia', 'Tierra y base', 'Cimientos y anclajes', 'Estructura', 'Cubierta y acabados', 'Baño, cocina y redes', 'Transporte'], UNIDADES = ['un.', 'm', 'm²', 'm³', 'kg', 'bulto', 'galón', 'hora', 'día', 'viaje', 'juego', 'global']
const cash = (v) => '$' + Math.round(v).toLocaleString('es-CO')
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
const val = (v) => (v === '' || v == null ? 0 : +v)
const line = (r) => val(r.cantidad) * val(r.precio)
const MO = 'Mano de obra', add2 = (l) => l.reduce((s, r) => s + line(r), 0), vacias = (l) => l.filter(r => r.precio === '' || r.cantidad === '').length
// La mano de obra va aparte: no entra en el total de la obra ni en los imprevistos
const sums = (p) => { const obra = p.filas.filter(r => r.tipo !== MO), mano = p.filas.filter(r => r.tipo === MO), base = add2(obra), extra = base * val(p.imprevistos) / 100; return { obra, mano, extra, total: base + extra, manoTotal: add2(mano), faltan: vacias(obra), faltanMano: vacias(mano) } }
const capDe = (r) => (CAPS.includes(r.cap) ? r.cap : r.tipo === 'Transporte' ? 'Transporte' : r.cap === 'Cimentación y anclajes' ? 'Cimientos y anclajes' : r.cap === 'Estructura' ? r.cap : 'Cubierta y acabados')
const rotulo = (n, texto) => (n ? `${texto}, ${n === 1 ? 'falta 1 fila' : `faltan ${n} filas`} por completar` : texto)

export default function Presupuestos({ store }) {
    const [list, setList] = useState([]), [open, setOpen] = useState(null), [ready, setReady] = useState(false), [status, setStatus] = useState('ok'), [asking, setAsking] = useState(false), [abiertos, setAbiertos] = useState({})
    const live = useRef([]), timers = useRef({})
    const put = (l) => { live.current = l; setList(l) }
    const track = (job) => { setStatus('saving'); job.then(() => { if (!Object.keys(timers.current).length) setStatus('ok') }, () => setStatus('error')) }
    const flush = (id) => { if (!timers.current[id]) return; clearTimeout(timers.current[id]); delete timers.current[id]; const p = live.current.find(q => q.id === id); if (p) track(store.save(p)) }

    useEffect(() => {
        const stop = store.watch(rows => {
            const mine = live.current.filter(p => timers.current[p.id]) // lo que se está escribiendo aquí manda
            put([...rows.filter(p => !mine.some(m => m.id === p.id)), ...mine].sort((a, b) => (a.orden || 0) - (b.orden || 0)))
            setReady(true)
        }, () => setStatus('error'))
        return () => { Object.keys(timers.current).forEach(flush); stop?.() }
    }, [store])

    const change = (p, part) => { put(live.current.map(q => (q.id === p.id ? { ...q, ...part } : q))); setStatus('saving'); clearTimeout(timers.current[p.id]); timers.current[p.id] = setTimeout(() => flush(p.id), 600) }
    const add = () => { const p = { id: 'p' + uid(), nombre: '', notas: '', imprevistos: 0, filas: [], orden: Date.now() }; put([...live.current, p]); setOpen(p.id); setAsking(false); track(store.save(p)) }
    const drop = (p) => { clearTimeout(timers.current[p.id]); delete timers.current[p.id]; put(live.current.filter(q => q.id !== p.id)); setOpen(null); setAsking(false); track(store.remove(p.id)) }

    const p = list.find(q => q.id === open) || list[0], t = p && sums(p)
    const row = (id, part) => change(p, { filas: p.filas.map(r => (r.id === id ? { ...r, ...part } : r)) })

    const nueva = (cap, mano) => change(p, { filas: [...p.filas, { id: uid(), cap, concepto: '', tipo: mano ? MO : cap === 'Transporte' ? 'Transporte' : 'Material', cantidad: '', unidad: mano ? 'día' : 'un.', precio: '' }] })
    const fila = (r) => { const n = r.concepto || 'fila nueva'; return <div className="dnq-r" key={r.id}>
        <input className="dnq-c" type="text" placeholder="Concepto" aria-label="Concepto" value={r.concepto} onChange={e => row(r.id, { concepto: e.target.value })} />
        <input type="number" min="0" step="any" inputMode="decimal" placeholder="Cant." aria-label={`Cantidad, ${n}`} value={r.cantidad} onChange={e => row(r.id, { cantidad: e.target.value })} />
        <select aria-label={`Unidad, ${n}`} value={r.unidad} onChange={e => row(r.id, { unidad: e.target.value })}>{UNIDADES.map(x => <option key={x}>{x}</option>)}</select>
        <input type="number" min="0" step="any" inputMode="numeric" placeholder="Precio" aria-label={`Precio unitario, ${n}`} value={r.precio} onChange={e => row(r.id, { precio: e.target.value })} />
        <strong>{r.precio === '' || r.cantidad === '' ? '—' : cash(line(r))}</strong>
        <button type="button" className="dnp-x" aria-label={`Quitar ${n}`} onClick={() => change(p, { filas: p.filas.filter(q => q.id !== r.id) })}>×</button>
    </div> }
    // un renglón por capítulo; al tocarlo se abren sus filas
    const capitulos = (filas, mano) => CAPS.filter(c => !mano || c !== 'Transporte').map(c => { const l = filas.filter(r => capDe(r) === c), k = (mano ? 'm-' : 'o-') + c, ver = !!abiertos[k]
        return <div className="dnq-cap" key={k}><button type="button" aria-expanded={ver} onClick={() => setAbiertos({ ...abiertos, [k]: !ver })}><span>{c}{vacias(l) ? <em>{vacias(l)} por completar</em> : null}</span><b>{l.length ? cash(add2(l)) : '—'}</b></button>
            {ver && <div className="dnq-filas">{l.map(fila)}<button type="button" className="dnq-mas" onClick={() => nueva(c, mano)}>Agregar fila</button></div>}</div> })

    return (
        <section className="dnp" aria-label="Presupuestos">
            <div className="dnp-head"><h2>Presupuestos</h2><button type="button" className="is-main" disabled={!ready} onClick={add}>Nuevo presupuesto</button></div>
            <p className={`dnp-status is-${status}`} role="status">{status === 'error' ? 'No se pudo guardar. Revisa la conexión y vuelve a cambiar el dato.' : !ready ? 'Abriendo…' : status === 'saving' ? 'Guardando…' : `Guardado ${store.where}`}</p>
            {ready && !p && <p className="dnp-empty">Todavía no hay presupuestos. Crea uno por cada cosa que quieras costear.</p>}
            {list.length > 0 && <div className="dnq-lista"><div className="dnq-l dnq-l--top" aria-hidden="true"><span>Obra</span><span>Sin mano de obra</span><span>Mano de obra</span></div>
                {list.map(q => { const x = sums(q); return <button className="dnq-l" key={q.id} type="button" aria-pressed={q === p} onClick={() => { setOpen(q.id); setAsking(false) }}><b>{q.nombre || 'Sin nombre'}</b><span><i>Sin mano de obra </i>{cash(x.total)}</span><span><i>Mano de obra </i>{cash(x.manoTotal)}</span></button> })}</div>}
            {p && <div className="dnp-sheet dnq" key={p.id}>
                <input id="dnp-nombre" className="dnq-n" type="text" aria-label="Qué se va a hacer" placeholder="Qué se va a hacer" value={p.nombre} maxLength={80} onChange={e => change(p, { nombre: e.target.value })} />
                <div className={`dnq-dos${Object.values(abiertos).some(Boolean) ? ' is-abierto' : ''}`}>
                    <section aria-label="Materiales y transporte"><h3>Materiales y transporte</h3>{capitulos(t.obra)}
                        <div className="dnq-cap dnq-imp"><label htmlFor="dnp-imp">Imprevistos <input id="dnp-imp" type="number" min="0" max="100" value={p.imprevistos} onChange={e => change(p, { imprevistos: e.target.value })} /> %</label><b>{cash(t.extra)}</b></div>
                        <p className="dnq-t"><span>{rotulo(t.faltan, 'Total sin mano de obra')}</span><strong>{cash(t.total)}</strong></p></section>
                    <section aria-label="Mano de obra"><h3>Mano de obra, aparte</h3>{capitulos(t.mano, true)}
                        <p className="dnq-t is-mano"><span>{rotulo(t.faltanMano, 'Total mano de obra')}</span><strong>{cash(t.manoTotal)}</strong></p></section>
                </div>
                <details className="dnq-notas"><summary>Notas</summary><textarea id="dnp-notas" aria-label="Medidas y detalles" rows={3} value={p.notas} maxLength={1500} onChange={e => change(p, { notas: e.target.value })} /></details>
                {asking ? <div className="dnp-ask"><span>¿Borrar este presupuesto? No se puede recuperar.</span><button type="button" onClick={() => drop(p)}>Sí, borrar</button><button type="button" onClick={() => setAsking(false)}>Cancelar</button></div>
                    : <button type="button" className="dnp-del" onClick={() => setAsking(true)}>Borrar presupuesto</button>}
            </div>}
        </section>
    )
}
