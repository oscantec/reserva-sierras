// Cálculos del Dashboard. Solo leen los datos de la hoja; no cambian nada.
export const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const DIA = 86400000
const INICIO = new Date(2025, 2, 19) // primera reserva de la casa

export const hoy = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()) }
export const dias = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DIA)
const masDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

export const pesos = (n) => '$' + Math.round(n || 0).toLocaleString('es-CO')
export const corto = (n) => (n >= 1e6 ? `$${(n / 1e6).toLocaleString('es-CO', { maximumFractionDigits: 1 })} M` : pesos(n))
export const fecha = (d) => (d ? d.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\.|,| de/g, '') : '-')

const dinero = (v) => (typeof v === 'number' ? v : parseFloat(String(v || '').replace(/[$\s,]/g, '')) || 0)
const leerFecha = (s) => {
    const m = String(s || '').toLowerCase().match(/(\d{1,2})\s+de\s+([a-zé]+)\s+de\s+(\d{4})/)
    const i = m ? MESES.findIndex(x => x.toLowerCase() === m[2]) : -1
    return i < 0 ? null : new Date(+m[3], i, +m[1])
}
const col = (row, ...names) => {
    const keys = Object.keys(row)
    for (const n of names) {
        const k = keys.find(x => x.toLowerCase().trim() === n.toLowerCase()) ?? keys.find(x => x.toLowerCase().includes(n.toLowerCase()))
        if (k !== undefined && row[k] !== undefined) return row[k]
    }
    return ''
}
const texto = (v) => String(v ?? '').trim()

export function leerReservas(filas, huespedes) {
    const registradas = new Set((huespedes || []).map(r => texto(col(r, 'No Reserva', 'NoReserva', 'No_Reserva'))).filter(Boolean))
    return (filas || []).map((row, i) => {
        const [a, b] = texto(col(row, 'Fecha Reserva')).split('→')
        const entra = leerFecha(a) || leerFecha(col(row, 'Fecha Inicio')), sale = leerFecha(b) || leerFecha(col(row, 'Fecha Salida'))
        const id = texto(col(row, 'No Reserva')), estado = texto(col(row, 'Estado')) || 'Pendiente', mes = texto(col(row, 'Mes')).toLowerCase()
        // El mes sale de la fecha de llegada; la columna "Mes" solo se usa si no hay fecha
        let anio = entra?.getFullYear(), m = entra?.getMonth()
        if (!entra) { m = MESES.findIndex(x => mes.startsWith(x.toLowerCase())); const y = mes.match(/(\d{2})\s*$/); anio = y ? 2000 + +y[1] : 2025 }
        return {
            clave: id || `fila-${i}`, id, nombre: texto(col(row, 'Nombre')) || 'Sin nombre', telefono: texto(col(row, 'Telefono', 'Teléfono', 'Celular')),
            estado, valida: !/cancelada/i.test(estado), firme: /realizada|abonada|confirmada/i.test(estado) && !/sin confirmar/i.test(estado),
            plataforma: texto(col(row, 'Plataforma')) || 'Directa', huespedes: parseInt(col(row, 'Huespedes', 'Huéspedes')) || 0,
            total: dinero(col(row, 'Valor Reserva')), abono: dinero(col(row, 'Valor Abono', 'Abono', 'Deposito')), saldo: dinero(col(row, 'Valor Pendiente', 'Saldo')),
            entra, sale, horaEntra: texto(col(row, 'Hora Inicio')), horaSale: texto(col(row, 'Hora Salida')),
            noches: entra && sale ? Math.max(dias(entra, sale), 0) : 0, anio, mes: m, registrada: registradas.has(id),
        }
    })
}

const vacio = () => ({ ingresos: 0, noches: 0, reservas: 0, saldo: 0 })

// Noches ocupadas por día: 'aaaa-m-d' -> reserva
export const claveDia = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
export function mapaNoches(reservas) {
    const mapa = new Map()
    reservas.filter(r => r.valida && r.entra && r.sale).forEach(r => { for (let i = 0; i < r.noches; i++) mapa.set(claveDia(masDias(r.entra, i)), r) })
    return mapa
}

export function ocupacion(mapa, reservas, anio, mes) {
    const ultima = reservas.filter(r => r.valida && r.sale).reduce((m, r) => (r.sale > m ? r.sale : m), hoy())
    let desde = anio === 'todo' ? INICIO : new Date(anio, mes ?? 0, 1), hasta = anio === 'todo' ? ultima : mes == null ? new Date(anio + 1, 0, 1) : new Date(anio, mes + 1, 1)
    if (desde < INICIO) desde = INICIO
    if (mes == null && hasta > ultima) hasta = ultima
    const n = dias(desde, hasta); if (n <= 0) return { ocupadas: 0, total: 0, pct: 0 }
    let ocupadas = 0; for (let i = 0; i < n; i++) if (mapa.has(claveDia(masDias(desde, i)))) ocupadas++
    return { ocupadas, total: n, pct: Math.round((ocupadas / n) * 100) }
}

export function resumen(reservas, anio, mes) {
    const enPeriodo = reservas.filter(r => (anio === 'todo' || r.anio === anio) && (mes == null || r.mes === mes))
    const v = enPeriodo.filter(r => r.valida), suma = (k) => v.reduce((s, r) => s + r[k], 0)
    const porPlataforma = {}, porEstado = {}
    v.forEach(r => { const p = (porPlataforma[r.plataforma] ||= vacio()); p.ingresos += r.total; p.noches += r.noches; p.reservas++ })
    enPeriodo.forEach(r => { const e = (porEstado[r.estado] ||= vacio()); e.ingresos += r.valida ? r.total : 0; e.noches += r.valida ? r.noches : 0; e.reservas++ })
    const orden = (o) => Object.entries(o).map(([nombre, d]) => ({ nombre, ...d })).sort((a, b) => b.ingresos - a.ingresos || b.reservas - a.reservas)
    const conGente = v.filter(r => r.huespedes)
    return {
        ingresos: suma('total'), abonos: suma('abono'), saldo: suma('saldo'), noches: suma('noches'), reservas: v.length, canceladas: enPeriodo.length - v.length, firmes: v.filter(r => r.firme).length,
        tarifa: v.length ? suma('total') / v.length : 0, porNoche: suma('noches') ? suma('total') / suma('noches') : 0, estadia: v.length ? suma('noches') / v.length : 0,
        huespedes: conGente.length ? conGente.reduce((s, r) => s + r.huespedes, 0) / conGente.length : 0, plataformas: orden(porPlataforma), estados: orden(porEstado),
    }
}

// Tabla de meses por año, y los años que tienen reservas
export function porMes(reservas) {
    const t = {}
    reservas.filter(r => r.valida && r.mes >= 0).forEach(r => { const f = ((t[r.anio] ||= Array.from({ length: 12 }, vacio))[r.mes]); f.ingresos += r.total; f.saldo += Math.min(r.saldo, r.total); f.noches += r.noches; f.reservas++ })
    return { tabla: t, anios: Object.keys(t).map(Number).sort((a, b) => a - b) }
}

// Una reserva deja de ser próxima cuando pasa su hora de salida (1:00 p. m. si la hoja no la dice)
export const termino = (r) => { const [h, m] = (r.horaSale.match(/^(\d{1,2}):(\d{2})/) || [0, 13, 0]).slice(1).map(Number); return new Date(r.sale.getFullYear(), r.sale.getMonth(), r.sale.getDate(), h, m) <= new Date() }
export const proximas = (reservas) => { return reservas.filter(r => r.valida && r.entra && r.sale && !termino(r)).sort((a, b) => a.entra - b.entra) }

export const momento = (r) => {
    const h = hoy(), n = dias(h, r.entra)
    if (n <= 0) return dias(h, r.sale) === 0 ? 'Sale hoy' : n === 0 ? 'Llega hoy' : 'En la casa ahora'
    return n === 1 ? 'Llega mañana' : `Llega en ${n} días`
}
// En la hoja los teléfonos vienen escritos de muchas formas: aquí quedan todos iguales
export const telefono = (t) => {
    const n = String(t || '').replace(/\D/g, ''), c = n.length === 12 && n.startsWith('57') ? n.slice(2) : n
    return c.length === 10 ? `${c.slice(0, 3)} ${c.slice(3, 6)} ${c.slice(6)}` : c.length > 10 ? `+${c}` : c
}
export const whatsapp = (tel) => { const n = String(tel).replace(/\D/g, ''); return n.length < 10 ? null : `https://wa.me/${n.length === 10 ? '57' + n : n}` }
