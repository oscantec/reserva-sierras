import { useEffect, useMemo, useState } from 'react'
import { fetchReservasData, fetchHuespedesData } from '../../utils/googleSheets'
import { MESES, claveDia, corto, dias, fecha, hoy, leerReservas, mapaNoches, momento, ocupacion, pesos, porMes, proximas, resumen, telefono, termino, whatsapp } from '../../utils/tablero'
import Barras from './Barras'
import ImagenWhatsapp from './ImagenWhatsapp'
import fotoCasa from '../../images/medium/Portada 2.webp'
import './dashboard.css'

const Icono = ({ children }) => <span className="material-symbols-outlined" aria-hidden="true">{children}</span>
const MEDIDAS = { ingresos: ['Ingresos', pesos], noches: ['Noches', n => `${n} ${n === 1 ? 'noche' : 'noches'}`], reservas: ['Reservas', n => `${n} ${n === 1 ? 'reserva' : 'reservas'}`] }
const TONOS = { booking: 'rgb(var(--tm))', directa: 'rgb(var(--ta))', airbnb: 'rgb(var(--tc))' }
const tono = (p) => TONOS[Object.keys(TONOS).find(k => p.toLowerCase().includes(k))] || 'rgb(var(--tk))'
const iniciales = (n) => n.split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase()
const dec = (n) => n.toLocaleString('es-CO', { maximumFractionDigits: 1 })
const OCULTO = 'reserva_montos_ocultos'

const Pestanas = ({ nombre, opciones, valor, onCambio }) => (
    <div className="tb-tabs" role="group" aria-label={nombre}>{opciones.map(([id, t]) => <button key={id} type="button" aria-pressed={valor === id} onClick={() => onCambio(id)}>{t}</button>)}</div>
)

function Calendario({ mapa, reservas }) {
    const h = hoy(), [m, setM] = useState([h.getFullYear(), h.getMonth()]), [anio, mes] = m
    const mover = (n) => { const d = new Date(anio, mes + n, 1); setM([d.getFullYear(), d.getMonth()]) }
    const total = new Date(anio, mes + 1, 0).getDate(), hueco = (new Date(anio, mes, 1).getDay() + 6) % 7, o = ocupacion(mapa, reservas, anio, mes)
    return (
        <section className="tb-card">
            <header><h2>Ocupación</h2><div className="tb-nav"><button type="button" aria-label="Mes anterior" onClick={() => mover(-1)}><Icono>chevron_left</Icono></button><b>{MESES[mes]} {anio}</b><button type="button" aria-label="Mes siguiente" onClick={() => mover(1)}><Icono>chevron_right</Icono></button></div></header>
            <div className="tb-ocupa"><strong>{o.pct}%</strong><p>{o.ocupadas} de {o.total} noches ocupadas</p></div>
            <div className="tb-cal">
                {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i} className="tb-cal__d">{d}</span>)}
                {Array.from({ length: hueco }, (_, i) => <span key={'h' + i} />)}
                {Array.from({ length: total }, (_, i) => {
                    const d = new Date(anio, mes, i + 1), r = mapa.get(claveDia(d)), k = (dias(d, h) === 0 ? ' es-hoy' : '') + (r && r.noches && claveDia(r.entra) === claveDia(d) ? ' es-inicio' : '')
                    const letra = r && ({ [TONOS.booking]: 'rgb(var(--th))', [TONOS.directa]: 'rgb(var(--ts))' }[tono(r.plataforma)] || 'rgb(var(--ti))')
                    return <span key={i} className={'tb-cal__n' + k} style={r && { background: tono(r.plataforma), color: letra }} title={r ? `${r.nombre}, ${r.plataforma}` : 'Libre'}>{i + 1}</span>
                })}
            </div>
            <p className="tb-leyenda">{[['Booking', 'rgb(var(--tm))'], ['Directa', 'rgb(var(--ta))'], ['Airbnb', 'rgb(var(--tc))']].map(([n, c]) => <span key={n}><i style={{ background: c }} />{n}</span>)}</p>
        </section>
    )
}

export default function Dashboard() {
    const [reservas, setReservas] = useState([]), [estado, setEstado] = useState('cargando')
    const [anio, setAnio] = useState(() => new Date().getFullYear()), [sel, setSel] = useState(null), [medida, setMedida] = useState('ingresos'), [corte, setCorte] = useState('plataformas'), [cual, setCual] = useState(0)
    const [oculto, setOculto] = useState(() => { try { return localStorage.getItem(OCULTO) === '1' } catch { return false } })

    const cargar = async () => {
        setEstado('cargando')
        try {
            const [filas, huespedes] = await Promise.all([fetchReservasData(), fetchHuespedesData().catch(() => [])])
            const nuevas = leerReservas(filas, huespedes)
            setReservas(nuevas); setEstado('listo'); return nuevas
        } catch (e) { console.error('Error:', e); setEstado('error') }
    }
    useEffect(() => { cargar() }, []) // eslint-disable-line react-hooks/exhaustive-deps
    const ocultar = () => { setOculto(!oculto); try { localStorage.setItem(OCULTO, oculto ? '0' : '1') } catch { /* sin guardado */ } }

    const mapa = useMemo(() => mapaNoches(reservas), [reservas]), { tabla, anios } = useMemo(() => porMes(reservas), [reservas])
    const verAnio = sel ? sel.a : anio, mes = sel ? sel.i : null // el mes tocado en la gráfica puede ser del año siguiente
    const d = useMemo(() => resumen(reservas, verAnio, mes), [reservas, verAnio, mes]), o = useMemo(() => ocupacion(mapa, reservas, verAnio, mes), [mapa, reservas, verAnio, mes])
    const vienen = useMemo(() => proximas(reservas), [reservas]), porCobrar = useMemo(() => reservas.filter(r => r.valida && r.saldo > 0).sort((a, b) => a.entra - b.entra), [reservas])
    const $ = (n) => (oculto ? '$ ••••••' : pesos(n)), $c = (n) => (oculto ? '•••' : corto(n)), ver = (n, k) => (k === 'ingresos' ? $(n) : MEDIDAS[k][1](n))

    // Un año muestra sus 12 meses; "Todo" muestra un punto por mes desde que abrió la casa
    const puntos = useMemo(() => (anio === 'todo' ? anios.flatMap(a => tabla[a].map((x, i) => ({ a, i, x }))) : MESES.map((_, i) => ({ a: anio, i, x: tabla[anio]?.[i] || { ingresos: 0, noches: 0, reservas: 0, saldo: 0 } }))), [anio, anios, tabla])
    // En el año actual se suman los meses del siguiente que ya tienen reservas (ene 27)
    const siguientes = anio === new Date().getFullYear() && tabla[anio + 1] ? tabla[anio + 1].map((x, i) => ({ a: anio + 1, i, x })).filter(p => p.x.reservas) : []
    const tramo = anio === 'todo' ? puntos.slice(puntos.findIndex(p => p.x.reservas), puntos.findLastIndex(p => p.x.reservas) + 1) : [...puntos, ...siguientes]
    const etiquetas = tramo.map(p => { const x = p.x[medida]; return { corto: anio === 'todo' ? (p.i === 0 || p === tramo[0] ? String(p.a) : '') : MESES[p.i].slice(0, 3).toLowerCase() + (p.a !== anio ? ` ${p.a % 100}` : ''), largo: `${MESES[p.i]} ${p.a}: ${ver(x, medida)}${medida === 'ingresos' && p.x.saldo > 0 ? `, falta por pagar ${$(p.x.saldo)}` : ''}`, valor: medida !== 'ingresos' ? x : oculto ? '' : dec(x / 1e6) } })
    const elegir = (i) => setSel(i == null ? null : { a: tramo[i].a, i: tramo[i].i })

    const antes = verAnio !== 'todo' && tabla[verAnio - 1] ? resumen(reservas, verAnio - 1, mes) : null, comparable = antes && antes[medida] > 0 && (mes != null || verAnio - 1 > 2025), cambio = comparable ? Math.round((d[medida] / antes[medida] - 1) * 100) : null
    const periodo = sel ? `${MESES[mes]} de ${verAnio}` : anio === 'todo' ? 'Desde marzo de 2025' : `Todo ${anio}`
    const mejor = tramo.reduce((m, p) => (p.x.ingresos > (m?.x.ingresos || 0) ? p : m), null)
    const r = vienen[Math.min(cual, vienen.length - 1)], lista = d[corte], base = lista.reduce((s, x) => s + (corte === 'estados' ? x.reservas : x.ingresos), 0) || 1
    const tonoLista = (x, i) => (corte === 'estados' ? ['rgb(var(--tm))', 'rgb(var(--ta))', 'rgb(var(--tc))', 'rgb(var(--tk))', 'rgb(var(--tl))'][i % 5] : tono(x.nombre))
    const saldoTotal = porCobrar.reduce((s, x) => s + x.saldo, 0), maxMes = Math.max(1, ...anios.flatMap(a => tabla[a].map(x => x.ingresos)))
    const frase = !vienen.length ? 'No hay llegadas pendientes.' : `${momento(vienen[0])}: ${vienen[0].nombre}. ${vienen.length === 1 ? 'Es la única reserva' : `Hay ${vienen.length} reservas`} por atender.`

    return (
        <div className="tablero">
            <header className="tb-top">
                <div><h1>Panel de la Reserva</h1><p>{estado === 'cargando' ? 'Leyendo las reservas…' : estado === 'error' ? 'No se pudieron leer las reservas.' : frase}</p></div>
                <div className="tb-acciones">
                    <Pestanas nombre="Año" opciones={[['todo', 'Todo'], ...(anios.length ? anios : [anio]).map(a => [a, String(a)])]} valor={anio} onCambio={(a) => { setAnio(a); setSel(null) }} />
                    <button type="button" className="tb-redondo" aria-pressed={oculto} aria-label={oculto ? 'Mostrar montos' : 'Ocultar montos'} title={oculto ? 'Mostrar montos' : 'Ocultar montos'} onClick={ocultar}><Icono>{oculto ? 'visibility_off' : 'visibility'}</Icono></button>
                    <button type="button" className={'tb-redondo' + (estado === 'cargando' ? ' gira' : '')} aria-label="Actualizar" title="Actualizar" onClick={cargar}><Icono>refresh</Icono></button>
                </div>
            </header>
            {estado === 'error' && <p className="tb-error" role="alert">No se pudo leer la hoja de reservas. <button type="button" onClick={cargar}>Intentar de nuevo</button></p>}

            <div className="tb-grid">
                <section className="tb-card tb-principal">
                    <header><h2>{MEDIDAS[medida][0]}{medida === 'ingresos' && anio !== 'todo' && !oculto && <small>en millones</small>}</h2><Pestanas nombre="Qué mostrar" opciones={Object.entries(MEDIDAS).map(([k, x]) => [k, x[0]])} valor={medida} onCambio={setMedida} /></header>
                    {tramo.length > 0 && <Barras valores={tramo.map(p => p.x[medida])} etiquetas={etiquetas} pendientes={medida === 'ingresos' ? tramo.map(p => p.x.saldo) : null} elegido={sel ? tramo.findIndex(p => p.a === sel.a && p.i === sel.i) : null} onElegir={elegir} />}
                    <div className="tb-cifra">
                        <div><p>{periodo}{mes != null && <button type="button" onClick={() => setSel(null)}>{anio === 'todo' ? 'Ver todo' : 'Ver todo el año'}</button>}</p><strong>{ver(d[medida], medida)}</strong></div>
                        {cambio != null && <span className={'tb-cambio' + (cambio < 0 ? ' baja' : '')}><Icono>{cambio < 0 ? 'trending_down' : 'trending_up'}</Icono>{Math.abs(cambio)}% {cambio < 0 ? 'menos' : 'más'} que en {verAnio - 1}</span>}
                    </div>
                    <dl className="tb-tres">
                        <div><dt><i className="es-pagado" />Pagado y abonado</dt><dd>{$(d.abonos)}</dd></div><div><dt><i />Falta por pagar</dt><dd>{$(d.saldo)}</dd></div><div><dt>Ocupación</dt><dd>{o.pct}%</dd></div>
                    </dl>
                </section>

                <section className="tb-estadia" style={{ backgroundImage: `linear-gradient(180deg, rgb(var(--pn) / .12) 20%, rgb(var(--pn) / .93) 66%), url("${fotoCasa}")` }}>
                    {r ? <>
                        <div className="tb-estadia__top"><span>{momento(r)}</span>{vienen.length > 1 && <div className="tb-nav"><button type="button" aria-label="Reserva anterior" disabled={cual <= 0} onClick={() => setCual(cual - 1)}><Icono>chevron_left</Icono></button><b>{Math.min(cual, vienen.length - 1) + 1} de {vienen.length}</b><button type="button" aria-label="Reserva siguiente" disabled={cual >= vienen.length - 1} onClick={() => setCual(cual + 1)}><Icono>chevron_right</Icono></button></div>}</div>
                        <h2>{r.nombre}</h2>
                        <p>{fecha(r.entra)} {r.horaEntra} → {fecha(r.sale)} {r.horaSale}{telefono(r.telefono) && <><br />{telefono(r.telefono)}</>}</p>
                        <dl><div><dt>Noches</dt><dd>{r.noches}</dd></div><div><dt>Huéspedes</dt><dd>{r.huespedes || '-'}</dd></div><div><dt>Saldo</dt><dd>{$c(r.saldo)}</dd></div></dl>
                        <div className="tb-estadia__pie">{whatsapp(r.telefono) ? <a href={whatsapp(r.telefono)} target="_blank" rel="noreferrer"><Icono>chat</Icono>WhatsApp</a> : <span>Sin teléfono</span>}<span><Icono>{r.registrada ? 'how_to_reg' : 'person_alert'}</Icono>{r.registrada ? 'Registrado' : 'Sin registro'}</span><span>{r.plataforma}</span></div>
                    </> : <><div className="tb-estadia__top"><span>Próxima llegada</span></div><h2>{estado === 'cargando' ? 'Cargando…' : 'Nadie por ahora'}</h2><p>Aquí sale la siguiente reserva.</p></>}
                </section>

                <Calendario mapa={mapa} reservas={reservas} />

                <section className="tb-card">
                    <header><h2>De dónde llegan</h2><Pestanas nombre="Ver por" opciones={[['plataformas', 'Plataforma'], ['estados', 'Estado']]} valor={corte} onCambio={setCorte} /></header>
                    <div className="tb-barra">{lista.map((x, i) => { const n = corte === 'estados' ? x.reservas : x.ingresos; return n > 0 && <i key={x.nombre} style={{ flexGrow: n, background: tonoLista(x, i) }} /> })}</div>
                    <ul className="tb-lista tb-lista--llena">{lista.map((x, i) => { const n = corte === 'estados' ? x.reservas : x.ingresos; return <li key={x.nombre}><i style={{ background: tonoLista(x, i) }} /><span><b>{x.nombre}</b><small>{x.reservas} {x.reservas === 1 ? 'reserva' : 'reservas'}{x.noches > 0 && `, ${x.noches} noches`}</small>{corte === 'plataformas' && x.noches > 0 && <small>{$(x.ingresos / x.noches)} por noche</small>}</span><span className="tb-der"><b>{Math.round((n / base) * 100)}%</b><small>{$(x.ingresos)}</small></span></li> })}{!lista.length && <li className="tb-nada">Sin reservas en este periodo.</li>}</ul>
                </section>

                <section className="tb-card">
                    <header><h2>Por cobrar</h2><b className="tb-pill">{$c(saldoTotal)}</b></header>
                    <ul className="tb-lista tb-cobros">{porCobrar.slice(0, 6).map(x => <li key={x.clave}><em>{iniciales(x.nombre)}</em><span><b>{x.nombre}</b><small>{!x.entra || !x.sale ? 'Sin fecha' : termino(x) ? `Salió el ${fecha(x.sale)}` : momento(x)}</small><u><i style={{ width: `${x.total ? Math.min(100, (x.abono / x.total) * 100) : 0}%` }} /></u></span><span className="tb-der"><b>{$(x.saldo)}</b><small>de {$c(x.total)}</small></span></li>)}{!porCobrar.length && <li className="tb-nada">Todo está al día.</li>}</ul>
                </section>
            </div>

            <dl className="tb-indicadores">
                <div><dt>Reservas</dt><dd>{d.reservas}</dd><small>{d.firmes} firmes, {d.canceladas} canceladas</small></div>
                <div><dt>Valor por reserva</dt><dd>{$(d.tarifa)}</dd><small>promedio</small></div>
                <div><dt>Ingreso por noche</dt><dd>{$(d.porNoche)}</dd><small>{d.noches} noches</small></div>
                <div><dt>Estadía</dt><dd>{dec(d.estadia)}</dd><small>noches por reserva</small></div>
                <div><dt>Huéspedes</dt><dd>{dec(d.huespedes)}</dd><small>por reserva</small></div>
                <div><dt>Mejor mes</dt><dd>{mejor ? MESES[mejor.i] : '-'}</dd><small>{mejor ? `${mejor.a}, ${$c(mejor.x.ingresos)}` : ''}</small></div>
            </dl>

            <section className="tb-card tb-detalle">
                <header><h2>Próximas reservas <b className="tb-pill">{vienen.length}</b></h2><ImagenWhatsapp actualizar={async () => { const n = await cargar(); if (!n) throw new Error('sin datos'); return proximas(n) }} /></header>
                <div className="tb-tabla"><table>
                    <thead><tr>{['Huésped', 'Llegada', 'Salida', 'Noches', 'Personas', 'Plataforma', 'Registro', 'Valor', 'Abono', 'Saldo'].map((t, i) => <th key={t} scope="col" className={i > 6 ? 'num' : i === 3 || i === 4 ? 'cen' : ''}>{t}</th>)}</tr></thead>
                    <tbody>{vienen.map(x => <tr key={x.clave}>
                        <td data-l="Huésped"><b>{x.nombre}</b><small>{telefono(x.telefono) || 'Sin teléfono'}</small></td>
                        <td data-l="Llegada">{fecha(x.entra)}<small>{x.horaEntra}</small></td><td data-l="Salida">{fecha(x.sale)}<small>{x.horaSale}</small></td>
                        <td data-l="Noches" className="cen">{x.noches}</td><td data-l="Personas" className="cen">{x.huespedes || '-'}</td>
                        <td data-l="Plataforma"><span className="tb-origen"><i style={{ background: tono(x.plataforma) }} />{x.plataforma}</span></td>
                        <td data-l="Registro">{x.registrada ? 'Registrado' : 'No registrado'}<small>{x.estado}</small></td>
                        <td data-l="Valor" className="num">{$(x.total)}</td><td data-l="Abono" className="num">{$(x.abono)}</td><td data-l="Saldo" className="num"><b className={x.saldo > 0 ? 'es-saldo' : ''}>{$(x.saldo)}</b></td>
                    </tr>)}{!vienen.length && <tr><td colSpan="10" className="tb-nada">No hay reservas próximas.</td></tr>}</tbody>
                </table></div>
            </section>

            <section className="tb-card tb-historia">
                <header><h2>Ingresos por mes</h2><p className="tb-leyenda">{anios.map((a, i) => <span key={a}><i style={{ background: ['rgb(var(--tc))', 'rgb(var(--tm))', 'rgb(var(--ta))'][i % 3] }} />{a}</span>)}</p></header>
                <div className="tb-anios">{MESES.map((m, i) => { const hay = anios.filter(a => tabla[a][i].reservas); return <div key={m}><b>{m}</b><div>{hay.map(a => <button key={a} type="button" onClick={() => { setAnio(a); setSel({ a, i }) }} aria-label={`${m} ${a}: ${$(tabla[a][i].ingresos)}, ${tabla[a][i].reservas} reservas`}><span><i style={{ width: `${Math.max(2, (tabla[a][i].ingresos / maxMes) * 100)}%`, background: ['rgb(var(--tc))', 'rgb(var(--tm))', 'rgb(var(--ta))'][anios.indexOf(a) % 3] }} /></span><em>{$(tabla[a][i].ingresos)}</em></button>)}{!hay.length && <small>Sin reservas</small>}</div></div> })}</div>
            </section>
        </div>
    )
}
