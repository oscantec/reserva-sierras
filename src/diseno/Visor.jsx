import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Flujo from './Flujo'
import './visor.css'

// Presupuesto: se marcan los proyectos, se cambian cantidades y precios, y se reparte la obra por meses. Las filas nuevas se agregan en Diseño Nuevo
const GRUPOS = [['Entrada', ['via-parqueo', 'traslado-cubierta', 'portada-parqueadero']], ['Casa', ['piscina-295x630', 'pergola-420x500', 'terraza-610x244', 'arreglo-casa-grietas']], ['Lote', ['lindero-teja', 'malla-via', 'tanque-australiano']]]
const ABAJO = 'cabana-488x366', ARRIBA = 'cabana-arriba-732x488', SI = ARRIBA + ':si', CABANAS = [ABAJO, ARRIBA] // dos opciones: se construye una. La de arriba solo cuenta si se marca
const RAMPA = ['empalme-3-geocelda', 'empalme-4-huella', 'via-publica-182m'] // tres opciones de la misma obra: se cuenta una o ninguna
const CAPS = ['Licencia', 'Tierra y base', 'Cimientos y anclajes', 'Estructura', 'Cubierta y acabados', 'Baño, cocina y redes', 'Transporte']
const cash = (v) => '$' + Math.round(v).toLocaleString('es-CO'), num = (v) => (+v || 0).toLocaleString('es-CO', { maximumFractionDigits: 2 })
const valor = (r) => (+r.cantidad || 0) * (+r.precio || 0), suma = (l, f = valor) => l.reduce((s, r) => s + f(r), 0)
const cuentas = (p) => { const mat = p.filas.filter(r => r.tipo !== 'Mano de obra'), mo = p.filas.filter(r => r.tipo === 'Mano de obra'), sub = suma(mat), imp = sub * (+p.imprevistos || 0) / 100; return { mat, mo, sub, imp, material: sub + imp, mano: suma(mo), total: sub + imp + suma(mo) } }
const dias = (l, quien) => suma(l.flatMap(x => x.c.mo).filter(r => r.concepto === quien), r => +r.cantidad || 0)

const COLS = [['material', 'Materiales'], ['mano', 'Mano de obra'], ['total', 'Total']]
// las tres cifras, siempre en el mismo orden y alineadas en toda la página
const Cifras = ({ de }) => COLS.map(([k, t]) => <span key={k} className={`vp-cifra is-${k}`}><small>{t}</small><b>{cash(de(k))}</b></span>)

const Dato = ({ r, k, que, editar }) => <input id={`vp-${k}-${r.id}`} type="number" min="0" step="any" inputMode="decimal" aria-label={`${que}, ${r.concepto}`} value={r[k]} onChange={e => editar(r.id, { [k]: e.target.value })} />
function Lista({ titulo, filas, editar, children }) {
    return <div className="vp-lista"><h4>{titulo}</h4>
        <p className="vp-colsd" aria-hidden="true"><span>Concepto</span><span>Cantidad</span><span>Valor unitario</span><span>Valor</span></p>
        {[...CAPS, null].map(cap => { const l = filas.filter(r => cap ? r.cap === cap : !CAPS.includes(r.cap)); return l.length > 0 && <div key={cap || 'otros'}>
            <p className="vp-cap"><span>{cap || 'Otros'}</span><b>{cash(suma(l))}</b></p>
            <ul>{l.map(r => <li key={r.id}><div><span>{r.concepto}</span>{(r.detalle || r.origen) && <small>{[r.detalle, r.origen].filter(Boolean).join('. ')}</small>}</div><span className="vp-cant"><Dato r={r} k="cantidad" que="Cantidad" editar={editar} /> {r.unidad}</span><span className="vp-unit"><i>a </i><Dato r={r} k="precio" que="Valor unitario" editar={editar} /></span><b>{cash(valor(r))}</b></li>)}</ul></div> })}
        {children}</div>
}
function Detalle({ p, c, editar }) {
    return <div className="vp-detalle">
        <Lista titulo="Materiales y transporte" filas={c.mat} editar={editar}>
            <p className="vp-pie"><span>Subtotal</span><b>{cash(c.sub)}</b></p><p className="vp-pie"><span>Imprevistos, {num(p.imprevistos)} %</span><b>{cash(c.imp)}</b></p><p className="vp-pie is-total"><span>Total materiales y transporte</span><b>{cash(c.material)}</b></p>
        </Lista>
        <Lista titulo="Mano de obra, aparte" filas={c.mo} editar={editar}><p className="vp-pie is-total"><span>Total mano de obra</span><b>{cash(c.mano)}</b></p></Lista>
        {p.sobrantes?.length > 0 && <p className="vp-nota"><b>Sobra:</b> {p.sobrantes.map(s => `${s.que}, ${s.queda.charAt(0).toLowerCase() + s.queda.slice(1)}`).join('; ')}.</p>}
        {p.notas && <p className="vp-nota">{p.notas}</p>}
    </div>
}

export default function Visor({ proyectos, ajustes }) {
    const [lista, setLista] = useState(null), [error, setError] = useState(false), [fuera, setFuera] = useState([]), [rampa, setRampa] = useState(''), [abiertos, setAbiertos] = useState([]), [flujo, setFlujo] = useState(false), [estado, setEstado] = useState('ok'), vivos = useRef([]), relojes = useRef({}), enviando = useRef({})
    // lo que se está escribiendo aquí manda sobre lo que llega
    const mandar = useCallback((id) => { if (!relojes.current[id]) return; clearTimeout(relojes.current[id]); delete relojes.current[id]; const p = vivos.current.find(q => q.id === id); if (!p) return; const n = enviando.current; n[id] = (n[id] || 0) + 1; proyectos.save(p).finally(() => { n[id]-- }).then(() => { if (!Object.keys(relojes.current).length) setEstado('ok') }, () => setEstado('error')) }, [proyectos])
    useEffect(() => { const stop = proyectos.watch(l => { setError(false); const n = l.map(p => relojes.current[p.id] || enviando.current[p.id] ? vivos.current.find(q => q.id === p.id) || p : p); vivos.current = n; setLista(n) }, () => setError(true)); return () => { Object.keys(relojes.current).forEach(mandar); stop?.() } }, [proyectos, mandar])
    // al volver a la pestaña trae lo que se haya cambiado en otro lado
    useEffect(() => { const ver = () => { if (document.visibilityState === 'visible') { proyectos.releer?.(); ajustes.releer?.() } else Object.keys(relojes.current).forEach(mandar) }; document.addEventListener('visibilitychange', ver); return () => document.removeEventListener('visibilitychange', ver) }, [proyectos, ajustes, mandar])
    const editar = (id, fila, parte) => { const n = vivos.current.map(p => p.id === id ? { ...p, filas: p.filas.map(r => r.id === fila ? { ...r, ...parte } : r) } : p); vivos.current = n; setLista(n); setEstado('saving'); clearTimeout(relojes.current[id]); relojes.current[id] = setTimeout(() => mandar(id), 700) }
    useEffect(() => ajustes.watch(l => { const v = l.find(r => r.id === 'visor'); if (v) { setFuera(v.fuera || []); setRampa(v.rampa || '') } }, () => {}), [ajustes])
    const guardar = (f, r) => { setFuera(f); setRampa(r); ajustes.save({ id: 'visor', fuera: f, rampa: r }).catch(() => {}) }

    const grupos = useMemo(() => { if (!lista) return []; const ya = new Set([...GRUPOS.flatMap(g => g[1]), ...CABANAS, ...RAMPA]), ver = (id) => { const p = lista.find(q => q.id === id); return p && { p, c: cuentas(p) } }
        const otros = lista.filter(p => !ya.has(p.id)).sort((a, b) => (a.orden || 0) - (b.orden || 0)).map(p => p.id)
        return [...GRUPOS, ['Otros', otros]].map(([t, ids]) => [t, ids.map(ver).filter(Boolean)]).filter(g => g[1].length).concat([['Cabaña', CABANAS.map(ver).filter(Boolean)], ['Vía pública', RAMPA.map(ver).filter(Boolean)]]) }, [lista])

    if (error) return <div className="vp"><p className="vp-aviso">No se pudo abrir el presupuesto. Revisa la conexión y vuelve a cargar la página.</p></div>
    if (!lista) return <div className="vp"><p className="vp-aviso">Abriendo el presupuesto…</p></div>
    const cuenta = (x) => RAMPA.includes(x.p.id) ? rampa === x.p.id : x.p.id === ARRIBA ? fuera.includes(SI) : !fuera.includes(x.p.id) && !(x.p.id === ABAJO && fuera.includes(SI)), todos = grupos.flatMap(g => g[1]), dentro = todos.filter(cuenta), T = (k) => suma(dentro, x => x.c[k])
    const marcar = (id) => CABANAS.includes(id) ? guardar([...fuera.filter(q => q !== ABAJO && q !== SI), ...(todos.some(x => x.p.id === id && cuenta(x)) ? [ABAJO] : id === ARRIBA ? [ABAJO, SI] : [])], rampa) : RAMPA.includes(id) ? guardar(fuera, rampa === id ? '' : id) : guardar(fuera.includes(id) ? fuera.filter(q => q !== id) : [...fuera, id], rampa)
    const abrir = (id) => setAbiertos(a => a.includes(id) ? a.filter(q => q !== id) : [...a, id]), todosAbiertos = abiertos.length >= todos.length
    const verDetalle = (id) => { setFlujo(false); setAbiertos(a => a.includes(id) ? a : [...a, id]); setTimeout(() => document.getElementById('vp-' + id)?.scrollIntoView({ block: 'start' }), 60) }

    return <div className="vp">
        <section className="vp-total" aria-live="polite">
            <p>Total de {dentro.length} {dentro.length === 1 ? 'proyecto' : 'proyectos'}</p><strong>{cash(T('total'))}</strong>
            <dl><div><dt>Materiales</dt><dd>{cash(T('material'))}</dd></div><div><dt>Mano de obra</dt><dd>{cash(T('mano'))}</dd></div><div><dt>Días de trabajo</dt><dd>{num(dias(dentro, 'Maestro'))} de maestro y {num(dias(dentro, 'Ayudante'))} de ayudante</dd></div></dl>
        </section>
        <div className="vp-modos" role="group" aria-label="Qué ver"><button type="button" aria-pressed={!flujo} onClick={() => setFlujo(false)}>Presupuesto</button><button type="button" aria-pressed={flujo} onClick={() => setFlujo(true)}>Flujo por meses</button></div>
        {flujo ? <Flujo {...{ todos, cuenta, marcar, ajustes, proyectos, verDetalle }} marcas={{ fuera, rampa }} aplicar={guardar} rampas={RAMPA} /> : <>
        <div className="vp-barra"><p>Marca lo que quieres sumar. Toca un proyecto para ver y cambiar sus cantidades y precios.{estado !== 'ok' && <b role="status">{estado === 'saving' ? ' Guardando…' : ' No se pudo guardar. Revisa la conexión y vuelve a cambiar el dato.'}</b>}</p>
            <button type="button" onClick={() => setAbiertos(todosAbiertos ? [] : todos.map(x => x.p.id))}>{todosAbiertos ? 'Cerrar todo' : 'Abrir todo'}</button><button type="button" onClick={() => window.print()}>Imprimir o PDF</button></div>
        {grupos.map(([t, l]) => { const si = l.filter(cuenta), via = t === 'Vía pública' ? 'Son tres opciones de la misma obra: se suma una sola' : t === 'Cabaña' ? 'Son dos opciones: se construye una sola' : ''; return <section key={t} className="vp-grupo" aria-label={t}>
            <header><h2>{t}{via && <small>{via}</small>}</h2>{COLS.map(([k, c]) => <span key={k} aria-hidden="true">{c}</span>)}</header>
            <div className="vp-tabla">{l.map(x => { const id = x.p.id, on = cuenta(x), ver = abiertos.includes(id), m = x.p.metrica; return <article key={id} id={'vp-' + id} className={on ? '' : 'is-fuera'}>
                <div className="vp-fila"><label><input type="checkbox" checked={on} onChange={() => marcar(id)} aria-label={`Sumar ${x.p.nombre}`} /></label>
                    <button type="button" aria-expanded={ver} onClick={() => abrir(id)}><span className="vp-nombre">{x.p.nombre}<small>{!on ? 'No se está sumando' : m && +m[0] > 1 ? `${cash(Math.round(x.c.total / m[0] / 1000) * 1000)} por ${m[1]}` : ''}</small></span><Cifras de={k => x.c[k]} /><i aria-hidden="true" /></button></div>
                {ver && <Detalle {...x} editar={(f, d) => editar(id, f, d)} />}</article> })}
                <div className="vp-sub"><span className="vp-nombre">Total {t.toLowerCase()}</span><Cifras de={k => suma(si, x => x.c[k])} /></div></div>
        </section> })}
        <div className="vp-sub is-general"><span className="vp-nombre">Total general</span><Cifras de={T} /></div>
        <p className="vp-fin">Materiales incluye el transporte y los imprevistos.</p>
        <p className="vp-fin">Para agregar o quitar filas de un proyecto, entra a <Link to="/admin/diseno-nuevo">Diseño Nuevo</Link>, abajo, en Presupuestos.</p></>}
    </div>
}
