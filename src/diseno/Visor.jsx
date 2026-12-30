import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import './visor.css'

// Visor del presupuesto: solo lee. Las cantidades y los precios se cambian en Diseño Nuevo
const GRUPOS = [['Entrada', ['via-parqueo', 'traslado-cubierta', 'portada-parqueadero']], ['Casa', ['piscina-295x630', 'pergola-420x500', 'terraza-610x244']], ['Lote', ['lindero-teja', 'cabana-488x366']]]
const RAMPA = ['empalme-3-geocelda', 'empalme-4-huella', 'via-publica-182m'] // tres opciones de la misma obra: se cuenta una o ninguna
const CAPS = ['Tierra y base', 'Cimientos y anclajes', 'Estructura', 'Cubierta y acabados', 'Baño, cocina y redes', 'Transporte']
const cash = (v) => '$' + Math.round(v).toLocaleString('es-CO'), num = (v) => (+v || 0).toLocaleString('es-CO', { maximumFractionDigits: 2 })
const valor = (r) => (+r.cantidad || 0) * (+r.precio || 0), suma = (l, f = valor) => l.reduce((s, r) => s + f(r), 0)
const cuentas = (p) => { const mat = p.filas.filter(r => r.tipo !== 'Mano de obra'), mo = p.filas.filter(r => r.tipo === 'Mano de obra'), sub = suma(mat), imp = sub * (+p.imprevistos || 0) / 100; return { mat, mo, sub, imp, material: sub + imp, mano: suma(mo), total: sub + imp + suma(mo) } }
const dias = (l, quien) => suma(l.flatMap(x => x.c.mo).filter(r => r.concepto === quien), r => +r.cantidad || 0)

function Lista({ titulo, filas, children }) {
    return <div className="vp-lista"><h4>{titulo}</h4>
        {[...CAPS, null].map(cap => { const l = filas.filter(r => cap ? r.cap === cap : !CAPS.includes(r.cap)); return l.length > 0 && <div key={cap || 'otros'}>
            <p className="vp-cap"><span>{cap || 'Otros'}</span><b>{cash(suma(l))}</b></p>
            <ul>{l.map(r => <li key={r.id}><div><span>{r.concepto}</span>{(r.detalle || r.origen) && <small>{[r.detalle, r.origen].filter(Boolean).join('. ')}</small>}</div><span className="vp-cant">{num(r.cantidad)} {r.unidad} × {cash(+r.precio || 0)}</span><b>{cash(valor(r))}</b></li>)}</ul></div> })}
        {children}</div>
}
function Detalle({ p, c }) {
    return <div className="vp-detalle">
        <Lista titulo="Materiales y transporte" filas={c.mat}>
            <p className="vp-pie"><span>Subtotal</span><b>{cash(c.sub)}</b></p><p className="vp-pie"><span>Imprevistos, {num(p.imprevistos)} %</span><b>{cash(c.imp)}</b></p><p className="vp-pie is-total"><span>Total materiales y transporte</span><b>{cash(c.material)}</b></p>
        </Lista>
        <Lista titulo="Mano de obra, aparte" filas={c.mo}><p className="vp-pie is-total"><span>Total mano de obra</span><b>{cash(c.mano)}</b></p></Lista>
        {p.sobrantes?.length > 0 && <p className="vp-nota"><b>Sobra:</b> {p.sobrantes.map(s => `${s.que}, ${s.queda.charAt(0).toLowerCase() + s.queda.slice(1)}`).join('; ')}.</p>}
        {p.notas && <p className="vp-nota">{p.notas}</p>}
    </div>
}

export default function Visor({ proyectos, ajustes }) {
    const [lista, setLista] = useState(null), [error, setError] = useState(false), [fuera, setFuera] = useState([]), [rampa, setRampa] = useState(''), [abiertos, setAbiertos] = useState([])
    useEffect(() => proyectos.watch(l => { setError(false); setLista(l) }, () => setError(true)), [proyectos])
    useEffect(() => ajustes.watch(l => { const v = l.find(r => r.id === 'visor'); if (v) { setFuera(v.fuera || []); setRampa(v.rampa || '') } }, () => {}), [ajustes])
    const guardar = (f, r) => { setFuera(f); setRampa(r); ajustes.save({ id: 'visor', fuera: f, rampa: r }).catch(() => {}) }

    const grupos = useMemo(() => { if (!lista) return []; const ya = new Set([...GRUPOS.flatMap(g => g[1]), ...RAMPA]), ver = (id) => { const p = lista.find(q => q.id === id); return p && { p, c: cuentas(p) } }
        const otros = lista.filter(p => !ya.has(p.id)).sort((a, b) => (a.orden || 0) - (b.orden || 0)).map(p => p.id)
        return [...GRUPOS, ['Otros', otros]].map(([t, ids]) => [t, ids.map(ver).filter(Boolean)]).filter(g => g[1].length).concat([['Vía pública', RAMPA.map(ver).filter(Boolean)]]) }, [lista])

    if (error) return <div className="vp"><p className="vp-aviso">No se pudo abrir el presupuesto. Revisa la conexión y vuelve a cargar la página.</p></div>
    if (!lista) return <div className="vp"><p className="vp-aviso">Abriendo el presupuesto…</p></div>
    const cuenta = (x) => RAMPA.includes(x.p.id) ? rampa === x.p.id : !fuera.includes(x.p.id), todos = grupos.flatMap(g => g[1]), dentro = todos.filter(cuenta), T = (k) => suma(dentro, x => x.c[k])
    const marcar = (id) => RAMPA.includes(id) ? guardar(fuera, rampa === id ? '' : id) : guardar(fuera.includes(id) ? fuera.filter(q => q !== id) : [...fuera, id], rampa)
    const abrir = (id) => setAbiertos(a => a.includes(id) ? a.filter(q => q !== id) : [...a, id]), todosAbiertos = abiertos.length >= todos.length

    return <div className="vp">
        <section className="vp-total" aria-live="polite">
            <p>Total de {dentro.length} {dentro.length === 1 ? 'proyecto' : 'proyectos'}</p><strong>{cash(T('total'))}</strong>
            <dl><div><dt>Materiales y transporte</dt><dd>{cash(T('material'))}</dd></div><div><dt>Mano de obra</dt><dd>{cash(T('mano'))}</dd></div><div><dt>Jornales</dt><dd>{num(dias(dentro, 'Maestro'))} de maestro, {num(dias(dentro, 'Ayudante'))} de ayudante</dd></div></dl>
        </section>
        <div className="vp-barra"><p>Marca los proyectos que quieres sumar. Toca un nombre para ver el detalle.</p>
            <button type="button" onClick={() => setAbiertos(todosAbiertos ? [] : todos.map(x => x.p.id))}>{todosAbiertos ? 'Cerrar todo' : 'Abrir todo'}</button><button type="button" onClick={() => window.print()}>Imprimir o PDF</button></div>
        {grupos.map(([t, l]) => { const si = l.filter(cuenta); return <section key={t} className="vp-grupo" aria-label={t}>
            <header><h2>{t}</h2>{t === 'Vía pública' && <small>Tres opciones de la misma obra: se suma una sola</small>}<b>{cash(suma(si, x => x.c.total))}</b></header>
            {l.map(x => { const id = x.p.id, on = cuenta(x), ver = abiertos.includes(id), m = x.p.metrica; return <article key={id} className={on ? '' : 'is-fuera'}>
                <div className="vp-fila"><label><input type="checkbox" checked={on} onChange={() => marcar(id)} aria-label={`Sumar ${x.p.nombre}`} /></label>
                    <button type="button" aria-expanded={ver} onClick={() => abrir(id)}><span className="vp-nombre">{x.p.nombre}<small>Materiales {cash(x.c.material)}, mano de obra {cash(x.c.mano)}{m && +m[0] > 1 ? `. A ${cash(Math.round(x.c.total / m[0] / 1000) * 1000)} por ${m[1]}` : ''}</small></span><b>{cash(x.c.total)}</b><i aria-hidden="true" /></button></div>
                {ver && <Detalle {...x} />}</article> })}
        </section> })}
        <p className="vp-fin">Para cambiar cantidades o precios, entra a <Link to="/admin/diseno-nuevo">Diseño Nuevo</Link>, abajo, en Presupuestos.</p>
    </div>
}
