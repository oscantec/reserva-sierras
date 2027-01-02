import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

// Flujo por meses: cada proyecto es una barra. Los valores salen siempre del presupuesto; aquí se guarda el mes, la duración, los aportes y lo que cada obra costó de verdad (real), que manda sobre lo proyectado
const CORTO = { 'via-parqueo': 'Vía y parqueo', 'arreglo-casa-grietas': 'Arreglo casa: grietas', 'traslado-cubierta': 'Techo de los carros', 'cabana-488x366': 'Cabaña de abajo', 'cabana-arriba-732x488': 'Cabaña de arriba', 'terraza-610x244': 'Terraza', 'lindero-teja': 'Lindero', 'malla-via': 'Malla del camino', 'tanque-australiano': 'Tanque de agua', 'pergola-420x500': 'Pérgola', 'portada-parqueadero': 'Portada', 'piscina-295x630': 'Piscina', 'empalme-3-geocelda': 'Vía pública: empalme', 'empalme-4-huella': 'Vía pública: rampa', 'via-publica-182m': 'Vía pública completa' }
const ORDEN = Object.keys(CORTO), CABANA = 'cabana-488x366', ARRIBA = 'cabana-arriba-732x488', esCab = (b) => b.id === CABANA || b.id === ARRIBA, LIC = ':licencia', MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'], LARGO = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const DATOS = [['ini', 'Aporte propio inicial', 25e6, ''], ['casa', 'Aporte casa', 35e5, 'libre al mes'], ['cabana', 'Aporte cabaña', 15e5, 'libre al mes, desde que se alquile']]
const VACIO = { N: 12, d: Object.fromEntries(DATOS.map(x => [x[0], x[2]])), p: {}, de: '' }
const pes = (v) => Math.round(v).toLocaleString('es-CO'), mi = (v) => (Math.round(v / 1e5) / 10 || 0).toLocaleString('es-CO'), mm = (v) => { const a = Math.abs(v); return (v < 0 ? '-$' : '$') + (a < 1e6 ? pes(Math.round(a / 1000) * 1000) : mi(a) + ' millones') }, num = (t) => +String(t).replace(/\D/g, '') || 0
const mesDe = (k) => LARGO[(k - 1) % 12] + (k > 12 ? ' de 2028' : ''), corto = (k) => (k ? MES[(k - 1) % 12] : 'Hoy'), may = (t) => t[0].toUpperCase() + t.slice(1), copia = (o) => JSON.parse(JSON.stringify(o)), firma = (o) => JSON.stringify([o.N, DATOS.map(x => o.d[x[0]]), o.d.mes || 0, (o.extra || []).map(x => [x.nombre, x.v, x.m]), Object.keys(o.p).sort().map(k => [k, o.p[k].m, o.p[k].n])])

// Lo que se puede poner en el calendario. La licencia sale aparte, porque va antes que la obra
function barras(todos) {
    const l = todos.flatMap(({ p, c }) => { const nombre = CORTO[p.id] || p.nombre || 'Sin nombre', lic = c.mat.filter(r => r.cap === 'Licencia').reduce((s, r) => s + (+r.cantidad || 0) * (+r.precio || 0), 0) * (1 + (+p.imprevistos || 0) / 100)
        const obra = { id: p.id, de: p.id, nombre, v: c.total - lic }; return lic > 0 ? [{ id: p.id + LIC, de: p.id, nombre: 'Licencia: ' + nombre.toLowerCase(), v: lic }, obra] : [obra] })
    const lugar = (b) => { const i = ORDEN.indexOf(b.de); return b.id.endsWith(LIC) ? -1 : i < 0 ? 99 : i }
    return l.map((b, i) => [b, i]).sort((a, b) => lugar(a[0]) - lugar(b[0]) || a[1] - b[1]).map(x => x[0])
}
// Un proyecto que todavía no tiene mes queda después del último
function situar(l, plan) { const fin = Math.max(0, ...l.filter(b => plan.p[b.id]).map(b => plan.p[b.id].m + plan.p[b.id].n - 1)); let k = fin
    return l.map(b => { const q = plan.p[b.id] || plan.p[b.id.replace(ARRIBA, CABANA)]; if (!q) { k = Math.min(plan.N, k + 1); return { ...b, m: k, n: 1, nuevo: true } } const m = Math.min(q.m, plan.N); return { ...b, m, n: Math.min(q.n, plan.N + 1 - m) } }) }
function correr(l, plan) { const cab = l.find(esCab), desde = cab ? cab.m + cab.n : 999, d = plan.d, r = [], una = (k) => (k === (d.mes || 0) ? d.ini : 0) + (plan.extra || []).reduce((s, x) => s + (x.m === k ? x.v : 0), 0), hoy = una(0); let c = hoy
    for (let k = 1; k <= plan.N; k++) { const a = k >= desde, i = d.casa + (a ? d.cabana : 0) + una(k), o = l.reduce((s, b) => s + (k >= b.m && k < b.m + b.n ? b.v / b.n : 0), 0); c += i - o; r.push({ k, i, o, c }) }
    return { r, desde, hoy } }

function Diagrama({ r, ini, N }) {
    const ref = useRef(null), [W, setW] = useState(0)
    useLayoutEffect(() => { const mide = () => setW(ref.current?.clientWidth || 0), ro = new ResizeObserver(mide); mide(); ro.observe(ref.current); return () => ro.disconnect() }, [])
    const x0 = W > 700 ? 372 : 0, cw = (W - x0) / (N + 1), X = (k) => x0 + (k + 0.5) * cw, D = [{ k: 0, i: ini, o: 0, c: ini }, ...r]
    const e = Math.min(86 / Math.max(1, ...D.map(x => x.i)), 118 / Math.max(1, ...D.map(x => x.o))), Y = 112, hi = Math.max(1, ...D.map(x => x.c)), lo = Math.min(0, ...D.map(x => x.c)), s = 108 / (hi - lo), B = Y + 100 + Math.max(...D.map(x => x.o)) * e, Z = B + hi * s, alto = B + 108 + 24, w = Math.min(34, cw * 0.66), f = cw < 34 ? 11 : 13
    return <svg ref={ref} className="vf-svg" style={{ height: alto }} role="img" aria-label={'Flujo mes a mes, en millones. ' + D.map(d => `${corto(d.k)}: entra ${mi(d.i)}, obra ${mi(d.o)}, queda ${mi(d.c)}`).join('; ')}>{W > 0 && <>
        <path d={`M${x0} ${Y}H${W}M${x0} ${Z}H${W}`} stroke="rgb(var(--ti))" strokeWidth="1.3" />
        {x0 > 0 ? [['Entra', 66], ['Sale en obra', Y + 54], ['Queda en caja', B + 60]].map(([t, y]) => <text key={t} x="0" y={y} textAnchor="start" fontSize="14">{t}</text>) : <><text x={cw * 1.3} y="13" textAnchor="start" fontSize="13">Verde entra, naranja sale</text><text x="0" y={B - 26} textAnchor="start" fontSize="13">Queda en caja</text></>}
        {D.map(d => { const x = X(d.k), u = Y - Math.max(8, d.i * e), b = Y + 21, z = b + Math.max(12, d.o * e), v = Math.abs(d.c) * s; return <g key={d.k} fontSize={f} textAnchor="middle">
            {d.i > 0 && <><path d={`M${x} ${Y}V${u + 5}`} stroke="rgb(var(--tv))" strokeWidth="3" /><path d={`M${x - 6} ${u + 8}L${x} ${u - 2}L${x + 6} ${u + 8}Z`} fill="rgb(var(--tv))" /><text x={x} y={u - 7}>{mi(d.i)}</text></>}<text x={x} y={Y + 16} fill="rgb(var(--tl))">{corto(d.k)}</text>
            {d.o > 0 && <><path d={`M${x} ${b + 1}V${z - 6}`} stroke="rgb(var(--ta))" strokeWidth="3" /><path d={`M${x - 6} ${z - 8}L${x} ${z + 2}L${x + 6} ${z - 8}Z`} fill="rgb(var(--ta))" /><text x={x} y={z + 17}>{mi(d.o)}</text></>}
            <rect x={x - w / 2} y={d.c < 0 ? Z : Z - v} width={w} height={Math.max(2, v)} fill={d.c < 0 ? 'var(--color-error-text)' : 'rgb(var(--tm))'} /><text x={x} y={d.c < 0 ? Z + v + 15 : Z - v - 6} fill={d.c < 0 ? 'var(--color-error-text)' : 'rgb(var(--ti))'}>{mi(d.c)}</text></g> })}</>}</svg>
}

const Mes = ({ id, que, N, hoy, m, poner }) => <select id={id} aria-label={`${que}, cuándo entra`} value={m} onChange={e => poner(+e.target.value)}>{hoy && <option value="0">Entra hoy</option>}{Array.from({ length: N }, (_, i) => <option key={i} value={i + 1}>En {mesDe(i + 1)}</option>)}</select>

export default function Flujo({ todos, cuenta, marcar, marcas, aplicar, ajustes, proyectos, verDetalle, rampas }) {
    const [doc, setDoc] = useState(null), [estado, setEstado] = useState('ok'), [hist, setHist] = useState([]), [mueve, setMueve] = useState(null), [nombrar, setNombrar] = useState(null), [borrar, setBorrar] = useState(false), [nuevo, setNuevo] = useState(null), [campo, setCampo] = useState(null)
    const vivo = useRef(null), timer = useRef(0), enviando = useRef(0), arr = useRef(null)
    const mandar = () => { clearTimeout(timer.current); timer.current = 0; const d = vivo.current; if (!d) return; enviando.current++; ajustes.save({ id: 'flujo', ...d }).then(() => { enviando.current--; if (!timer.current) setEstado('ok') }, () => { enviando.current--; setEstado('error') }) }
    useEffect(() => { const stop = ajustes.watch(l => { if (timer.current || enviando.current || arr.current) return; const { id, ...f } = l.find(r => r.id === 'flujo') || {}; const d = { actual: { ...VACIO, ...f.actual, d: { ...VACIO.d, ...f.actual?.d } }, opciones: f.opciones || [], real: f.real || {} }; vivo.current = d; setDoc(d) }, () => setEstado('error')); return () => { if (timer.current) mandar(); stop?.() } }, [ajustes]) // eslint-disable-line
    const poner = (d, ya) => { vivo.current = d; setDoc(d); setEstado('saving'); clearTimeout(timer.current); if (ya) mandar(); else timer.current = setTimeout(mandar, 600) }
    const plan = doc?.actual, visibles = useMemo(() => todos.filter(x => !rampas.includes(x.p.id) || cuenta(x)), [todos, cuenta, rampas])
    const real = doc?.real, todas = useMemo(() => plan ? situar(barras(visibles), plan).map(b => ({ ...b, pro: b.v, v: real[b.id] ?? b.v, hecho: real[b.id] != null })) : [], [visibles, plan, real])
    if (!plan) return <p className="vp-aviso">{estado === 'error' ? 'No se pudo abrir el flujo. Revisa la conexión y vuelve a cargar la página.' : 'Abriendo el flujo…'}</p>

    const si = new Set(visibles.filter(cuenta).map(x => x.p.id)), l = todas.filter(b => si.has(b.de)), { r, desde, hoy } = correr(l, plan), N = plan.N, col = 100 / (N + 1)
    const recordar = (antes = plan) => setHist(h => [...h.slice(-49), copia(antes)])
    const cambiar = (parte, sinHist) => { if (!sinHist) recordar(); poner({ ...vivo.current, actual: { ...vivo.current.actual, ...parte } }) }
    // al mover una barra se fijan también las que estaban sin mes, para que no brinquen
    const fijar = (id, m, n) => { n = Math.max(1, Math.min(N, n)); m = Math.max(1, Math.min(N + 1 - n, m)); return { p: { ...Object.fromEntries(todas.map(b => [b.id, { m: b.m, n: b.n }])), ...vivo.current.actual.p, [id]: { m, n } } } }
    const extra = plan.extra || [], otro = (id, x, sinHist) => cambiar({ extra: (vivo.current.actual.extra || []).map(q => q.id === id ? { ...q, ...x } : q) }, sinHist)
    const ponerReal = (id, t) => { const x = { ...vivo.current.real }; if (/\d/.test(t)) x[id] = num(t); else delete x[id]; poner({ ...vivo.current, real: x }) }
    const mover = (b, m, n) => cambiar(fijar(b.id, m, n))
    const baja = (e, b) => { if (e.button) return; e.preventDefault(); e.currentTarget.focus({ preventScroll: true }); e.currentTarget.setPointerCapture(e.pointerId); arr.current = { x: e.clientX, m: b.m, n: b.n, id: b.id, largo: e.target.tagName === 'I', w: e.currentTarget.parentNode.clientWidth / (N + 1), antes: copia(plan) }; setMueve(b.id) }
    const arrastra = (e) => { const a = arr.current; if (!a) return; const k = Math.round((e.clientX - a.x) / a.w), v = a.largo ? fijar(a.id, a.m, Math.min(N + 1 - a.m, a.n + k)) : fijar(a.id, a.m + k, a.n); if (JSON.stringify(v.p[a.id]) !== JSON.stringify(vivo.current.actual.p[a.id])) { a.si = 1; vivo.current = { ...vivo.current, actual: { ...vivo.current.actual, ...v } }; setDoc(vivo.current) } }
    const suelta = () => { const a = arr.current; if (!a) return; arr.current = null; setMueve(null); if (a.si) { recordar(a.antes); poner(vivo.current) } }
    const tecla = (e, b) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return; e.preventDefault(); if (e.shiftKey) mover(b, b.m, Math.min(N + 1 - b.m, b.n + k)); else mover(b, b.m + k, b.n) }

    const op = doc.opciones.find(o => o.id === plan.de), igual = op && firma(op.plan) === firma(plan) && [...(op.fuera || [])].sort().join() === [...marcas.fuera].sort().join() && (op.rampa || '') === marcas.rampa
    const pack = () => ({ plan: { ...copia(plan), p: fijar('', 1, 1).p }, fuera: marcas.fuera, rampa: marcas.rampa, cuando: new Date().toISOString() })
    const limpio = (o) => { delete o.plan.p['']; return o }
    const guardarNueva = (e) => { e.preventDefault(); const nombre = nombrar.trim(); if (!nombre) return; const id = 'o' + Date.now().toString(36), o = limpio({ id, nombre, ...pack() }); poner({ ...doc, actual: { ...o.plan, de: id }, opciones: [...doc.opciones, { ...o, plan: { ...o.plan, de: id } }] }, true); setNombrar(null) }
    const guardarEn = () => { const o = limpio({ id: op.id, nombre: op.nombre, ...pack() }); poner({ ...doc, opciones: doc.opciones.map(q => q.id === op.id ? o : q) }, true) }
    const abrir = (id) => { const o = doc.opciones.find(q => q.id === id); setBorrar(false); if (!o) return; recordar(); aplicar(o.fuera || [], o.rampa || ''); poner({ ...doc, actual: { ...copia(o.plan), de: id } }, true) }
    const agregar = (e) => { e.preventDefault(); const nombre = nuevo.nombre.trim(), v = num(nuevo.v); if (!nombre || !v) return; const id = 'p' + Date.now().toString(36); setEstado('saving')
        proyectos.save({ id, nombre, notas: 'Agregado desde el flujo como valor global.', imprevistos: 0, orden: Date.now(), metrica: [1, 'global'], sobrantes: [], filas: [{ id: 'o00', cap: 'Cubierta y acabados', concepto: nombre + ', valor global', cantidad: '1', unidad: 'global', precio: String(v), detalle: 'Materiales y mano de obra juntos, por separar', origen: 'Valor dado por el dueño', tipo: 'Material' }] }).then(() => { setNuevo(null); setEstado('ok') }, () => setEstado('error')) }

    const pro = l.reduce((s, b) => s + b.pro, 0), dif = l.reduce((s, b) => s + b.v - b.pro, 0), hechos = l.filter(b => b.hecho).length, fin = Math.max(0, ...l.map(b => b.m + b.n - 1)), low = r.reduce((a, x) => x.c < a.c ? x : a), neg = r.find(x => x.c < 0), ult = r[N - 1], cab = l.find(esCab), lic = l.find(b => b.id.endsWith(LIC)), hueco = cab && lic ? cab.m - (lic.m + lic.n - 1) : 9
    return <div className="vf">
        <div className="vf-op">
            {doc.opciones.length > 0 && <label>Opción<select id="vf-opcion" value={op ? op.id : ''} onChange={e => abrir(e.target.value)}>{!op && <option value="">Sin guardar</option>}{doc.opciones.map(o => <option key={o.id} value={o.id}>{o.nombre}{o === op && !igual ? ' (con cambios)' : ''}</option>)}</select></label>}
            {op && !igual && <><button type="button" className="is-main" onClick={guardarEn}>Guardar cambios</button><button type="button" onClick={() => abrir(op.id)}>Descartar cambios</button></>}
            {nombrar == null ? <button type="button" onClick={() => setNombrar('')}>Guardar como opción nueva</button> : <form onSubmit={guardarNueva}><input id="vf-nombre" autoFocus aria-label="Nombre de la opción" placeholder="Nombre de la opción" maxLength={60} value={nombrar} onChange={e => setNombrar(e.target.value)} /><button className="is-main" disabled={!nombrar.trim()}>Guardar</button><button type="button" onClick={() => setNombrar(null)}>Cancelar</button></form>}
            <button type="button" disabled={!hist.length} onClick={() => { const h = hist[hist.length - 1]; setHist(hist.slice(0, -1)); poner({ ...doc, actual: h }) }}>Deshacer</button>
            {op && (borrar ? <><button type="button" className="is-mal" onClick={() => { poner({ ...doc, actual: { ...plan, de: '' }, opciones: doc.opciones.filter(q => q.id !== op.id) }, true); setBorrar(false) }}>Sí, borrar esta opción</button><button type="button" onClick={() => setBorrar(false)}>No</button></> : <button type="button" onClick={() => setBorrar(true)}>Borrar opción</button>)}
            <span className={estado === 'error' ? 'is-mal' : ''} role="status">{estado === 'saving' ? 'Guardando…' : estado === 'error' ? 'No se pudo guardar. Revisa la conexión y vuelve a mover algo.' : 'Guardado'}</span>
        </div>
        <div className="vf-datos">{DATOS.map(([k, t, , nota]) => <div key={k}><label htmlFor={'vf-d-' + k}>{t}</label><span>$<input id={'vf-d-' + k} inputMode="numeric" value={campo === k && !plan.d[k] ? '' : pes(plan.d[k])} onFocus={() => { setCampo(k); recordar() }} onBlur={() => setCampo(null)} onChange={e => cambiar({ d: { ...plan.d, [k]: num(e.target.value) } }, true)} /></span>{k === 'ini' ? <Mes id="vf-mes-ini" que={t} N={N} hoy m={plan.d.mes || 0} poner={m => cambiar({ d: { ...plan.d, mes: m } })} /> : <small>{nota}</small>}</div>)}</div>
        <div className="vf-otros"><h3>Otros ingresos, una sola vez</h3>
            {extra.map((x, i) => <div key={x.id}><input id={'vf-en-' + x.id} type="text" aria-label={`Nombre del ingreso ${i + 1}`} placeholder="De dónde sale" maxLength={60} value={x.nombre} onFocus={() => recordar()} onChange={e => otro(x.id, { nombre: e.target.value }, true)} /><span>$<input id={'vf-ev-' + x.id} inputMode="numeric" aria-label={`Valor del ingreso ${i + 1}, en pesos`} placeholder="Valor" value={x.v ? pes(x.v) : ''} onFocus={() => recordar()} onChange={e => otro(x.id, { v: num(e.target.value) }, true)} /></span><Mes id={'vf-em-' + x.id} que={x.nombre || `Ingreso ${i + 1}`} N={N} m={Math.min(N, x.m)} poner={m => otro(x.id, { m })} /><button type="button" aria-label={`Quitar ${x.nombre || 'este ingreso'}`} onClick={() => cambiar({ extra: extra.filter(q => q.id !== x.id) })}>×</button></div>)}
            {extra.length < 3 && <button type="button" className="vf-mas" onClick={() => cambiar({ extra: [...extra, { id: 'i' + Date.now().toString(36), nombre: '', v: 0, m: 1 }] })}>Agregar ingreso</button>}</div>
        <dl className="vf-kpi"><div><dt>Todo listo</dt><dd>{fin ? may(mesDe(fin)) : 'Sin obras'}</dd></div><div><dt>La cabaña se alquila desde</dt><dd>{!cab ? 'No está incluida' : desde <= N ? may(mesDe(desde)) : 'Después de ' + mesDe(N)}</dd></div><div><dt>Lo más bajo de la caja</dt><dd className={low.c < 0 ? 'is-mal' : ''}>{mm(low.c)}, {mesDe(low.k)}</dd></div><div><dt>Queda en {mesDe(N)}</dt><dd className={ult.c < 0 ? 'is-mal' : ''}>{mm(ult.c)}</dd></div></dl>
        <p className={`vf-aviso${neg || hueco <= 0 ? ' is-mal' : ''}`} role="status">{neg ? `No alcanza: en ${mesDe(neg.k)} la caja queda en ${mm(neg.c)}. Corre o alarga algún proyecto.` : 'La plata alcanza todos los meses.'}{hueco <= 0 ? ' La cabaña quedó antes de tener la licencia.' : hueco < 3 ? ' Ojo: la licencia puede demorarse más de lo que dejaste antes de la cabaña.' : ''}</p>
        {hechos > 0 && <p className="vf-real">Con {hechos === 1 ? 'un valor real' : hechos + ' valores reales'}, las obras cuestan <b>${pes(pro + dif)}</b>{dif ? <>: <b>${pes(Math.abs(dif))} {dif < 0 ? 'menos' : 'más'}</b> que lo proyectado</> : ', igual que lo proyectado'}.</p>}
        <div className="vf-ancho"><div style={{ minWidth: (N + 1) * 25, '--col': col + '%' }}>
            <div className="vf-fila is-meses"><span className="vf-tit"><span>Proyectado</span><span>Real</span></span><div style={{ gridTemplateColumns: `repeat(${N + 1}, 1fr)` }}>{Array.from({ length: N + 1 }, (_, k) => <span key={k}>{corto(k)}</span>)}</div></div>
            {todas.map(b => { const on = si.has(b.de); return <div key={b.id} className={`vf-fila${on ? '' : ' is-fuera'}`}>
                <div className="vf-rot"><input type="checkbox" id={'vf-' + b.id} checked={on} onChange={() => marcar(b.de)} aria-label={`Incluir ${b.nombre}`} /><label htmlFor={'vf-' + b.id}>{b.nombre}{b.nuevo && <em>Nuevo, sin mes</em>}</label>
                    <span className="vf-dur"><button type="button" aria-label={`${b.nombre}, un mes menos`} disabled={!on || b.n < 2} onClick={() => mover(b, b.m, b.n - 1)}>−</button><span>{b.n} {b.n > 1 ? 'meses' : 'mes'}</span><button type="button" aria-label={`${b.nombre}, un mes más`} disabled={!on || b.m + b.n > N} onClick={() => mover(b, b.m, b.n + 1)}>+</button></span>
                    <button type="button" className="vf-val" title="Ver y cambiar el presupuesto" onClick={() => verDetalle(b.de)}>{pes(b.pro)}</button>
                    <input type="text" className={`vf-r${b.hecho ? ' is-si' : ''}`} id={'vf-r-' + b.id} inputMode="numeric" placeholder="Real" aria-label={`Valor real de ${b.nombre}, en pesos`} value={b.hecho ? pes(b.v) : ''} onChange={e => ponerReal(b.id, e.target.value)} /></div>
                <div className="vf-via" onClick={e => { if (on && e.target === e.currentTarget) mover(b, Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left) / (e.currentTarget.clientWidth / (N + 1))), b.n) }}>
                    {esCab(b) && on && desde <= N && <div className="vf-renta" style={{ left: desde * col + '%', width: (N + 1 - desde) * col + '%' }} />}
                    {on && <button type="button" className={`vf-bar${mueve === b.id ? ' is-mueve' : ''}`} style={{ left: `calc(${b.m * col}% + 1px)`, width: `calc(${b.n * col}% - 1px)` }} aria-label={`${b.nombre}: ${mesDe(b.m)}${b.n > 1 ? ' a ' + mesDe(b.m + b.n - 1) : ''}, ${mm(b.v)}`} onPointerDown={e => baja(e, b)} onPointerMove={arrastra} onPointerUp={suelta} onPointerCancel={suelta} onKeyDown={e => tecla(e, b)}>{mi(b.v)}<i /></button>}
                </div></div> })}
            <h3>Lo que entra, lo que sale y lo que queda, en millones</h3>
            <Diagrama r={r} ini={hoy} N={N} />
        </div></div>
        <div className="vf-op">{nuevo ? <form onSubmit={agregar}><input id="vf-nuevo" autoFocus aria-label="Nombre del proyecto" placeholder="Nombre del proyecto" maxLength={80} value={nuevo.nombre} onChange={e => setNuevo({ ...nuevo, nombre: e.target.value })} /><input id="vf-valor" inputMode="numeric" aria-label="Valor del proyecto, en pesos" placeholder="Valor en pesos" value={nuevo.v} onChange={e => setNuevo({ ...nuevo, v: num(e.target.value) ? pes(num(e.target.value)) : '' })} /><button className="is-main" disabled={!nuevo.nombre.trim() || !num(nuevo.v)}>Agregar</button><button type="button" onClick={() => setNuevo(null)}>Cancelar</button></form>
            : <button type="button" className="is-main" onClick={() => setNuevo({ nombre: '', v: '' })}>Agregar proyecto</button>}
            <label>Hasta<select id="vf-hasta" value={N} onChange={e => cambiar({ N: +e.target.value })}><option value="12">Diciembre de 2027</option><option value="18">Junio de 2028</option><option value="24">Diciembre de 2028</option></select></label></div>
        <p className="vp-fin">Arrastra la barra al mes que quieras, o toca el mes. Para que dure más, estira el borde derecho o usa + y −: el valor se reparte por igual entre los meses. Toca el valor proyectado para ver y cambiar su presupuesto.</p>
        <p className="vp-fin">En Real escribe lo que de verdad costó: el flujo se calcula con ese valor y el presupuesto no cambia. Si lo borras, vuelve el proyectado.</p>
        <p className="vp-fin">Los aportes de la casa y de la cabaña ya van libres de gastos. La cabaña empieza a aportar el mes siguiente de quedar lista. Los valores de las obras salen del presupuesto: si cambias uno, o agregas un proyecto, el flujo se actualiza solo.</p>
    </div>
}
