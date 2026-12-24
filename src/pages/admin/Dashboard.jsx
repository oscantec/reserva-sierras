import { useState, useEffect, Fragment } from 'react'
import { fetchReservasData, fetchHuespedesData } from '../../utils/googleSheets'

export default function Dashboard() {
    const [config, setConfig] = useState(null)
    const [selectedMonth, setSelectedMonth] = useState('all')
    const [selectedStatus, setSelectedStatus] = useState('all')
    const [reservasData, setReservasData] = useState([])
    const [loading, setLoading] = useState(true)
    const [siteColors, setSiteColors] = useState({
        platformAirbnb: '#2f4858',
        platformBooking: '#006076',
        platformGoogle: '#0094a8',
        platformDirecta: '#00a658'
    })

    const monthOrder = ['Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre', 'Enero.26']
    const months = [
        { value: 'all', label: 'Todos los meses' },
        { value: 'Marzo', label: 'Marzo' },
        { value: 'Abril', label: 'Abril' },
        { value: 'Mayo', label: 'Mayo' },
        { value: 'Junio', label: 'Junio' },
        { value: 'Julio', label: 'Julio' },
        { value: 'Agosto', label: 'Agosto' },
        { value: 'Septiembre', label: 'Septiembre' },
        { value: 'Octubre', label: 'Octubre' },
        { value: 'Noviembre', label: 'Noviembre' },
        { value: 'Diciembre', label: 'Diciembre' },
        { value: 'Enero.26', label: 'Enero 2026' },
    ]

    useEffect(() => {
        const loadConfig = async () => {
            let configData = null
            // 1. Try API first (Supabase)
            try {
                const response = await fetch('/api/config')
                if (response.ok) {
                    const data = await response.json()
                    if (Object.keys(data).length > 0) {
                        configData = data
                        localStorage.setItem('casacampestre_config', JSON.stringify(data))
                    }
                }
            } catch (e) {
                console.log('API not available, using localStorage')
            }
            // 2. Fallback to localStorage
            if (!configData) {
                const saved = localStorage.getItem('casacampestre_config')
                if (saved) configData = JSON.parse(saved)
            }
            // 3. Apply config
            if (configData) {
                setConfig(configData)
                if (configData.siteColors) {
                    setSiteColors(prev => ({
                        ...prev,
                        platformAirbnb: configData.siteColors.platformAirbnb || prev.platformAirbnb,
                        platformBooking: configData.siteColors.platformBooking || prev.platformBooking,
                        platformGoogle: configData.siteColors.platformGoogle || prev.platformGoogle,
                        platformDirecta: configData.siteColors.platformDirecta || prev.platformDirecta
                    }))
                }
            }
        }
        loadConfig()
        loadData()
    }, [])

    const parseCurrency = (value) => {
        if (!value) return 0
        if (typeof value === 'number') return value
        let str = value.toString().replace(/[$\s]/g, '').replace(/,/g, '')
        return parseFloat(str) || 0
    }

    const getCol = (row, ...variants) => {
        const keys = Object.keys(row)
        for (const variant of variants) {
            if (row[variant] !== undefined) return row[variant]
            const found = keys.find(k => k.toLowerCase().trim() === variant.toLowerCase().trim())
            if (found) return row[found]
            const partial = keys.find(k => k.toLowerCase().includes(variant.toLowerCase()))
            if (partial) return row[partial]
        }
        return ''
    }

    const parseSpanishDate = (dateStr) => {
        if (!dateStr) return null
        const monthMap = { enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5, julio: 6, agosto: 7, septiembre: 8, octubre: 9, noviembre: 10, diciembre: 11 }
        const match = dateStr.toString().match(/(\d{1,2})\s+de\s+(\w+)\s+de\s+(\d{4})/)
        if (!match) return null
        return new Date(parseInt(match[3]), monthMap[match[2].toLowerCase()], parseInt(match[1]))
    }

    const calculateNights = (dateRangeStr) => {
        if (!dateRangeStr) return 0
        const parts = dateRangeStr.toString().split('→')
        if (parts.length < 2) return 0
        const start = parseSpanishDate(parts[0]), end = parseSpanishDate(parts[1])
        if (!start || !end) return 0
        return Math.max(Math.ceil((end - start) / (1000 * 60 * 60 * 24)), 0)
    }

    const formatCurrency = (num) => '$' + num.toLocaleString('es-CO')
    const formatShortDate = (dateStr) => {
        const d = parseSpanishDate(dateStr)
        if (!d) return dateStr?.slice(0, 15) || '-'
        return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
    }
    const formatTime = (timeStr) => {
        if (!timeStr) return '-'
        const value = timeStr.toString().trim()
        const match = value.match(/^(\d{1,2}:\d{2})(?::\d{2})?$/)
        return match ? match[1] : value
    }

    const loadData = async () => {
        setLoading(true)
        try {
            const [data, guests] = await Promise.all([
                fetchReservasData(),
                fetchHuespedesData()
            ])
            
            const registeredIds = new Set()
            if (guests?.length > 0) {
                guests.forEach(row => {
                    const noRes = getCol(row, 'No Reserva', 'NO RESERVA', 'No_Reserva', 'NoReserva', 'ID')?.toString().trim()
                    if (noRes) {
                        registeredIds.add(noRes)
                    }
                })
            }

            if (data?.length > 0) {
                const normalized = data.map(row => {
                    const fechaReservaStr = getCol(row, 'Fecha Reserva')
                    const parts = fechaReservaStr?.toString().split('→') || []
                    const fechaInicioStr = getCol(row, 'Fecha Inicio') || (parts[0]?.trim() || '')
                    const fechaSalidaStr = getCol(row, 'Fecha Salida') || (parts[1]?.trim() || '')
                    const horaInicioStr = getCol(row, 'Hora Inicio', 'Hora Entrada', 'Hora Llegada', 'Hora Check-in')
                    const horaSalidaStr = getCol(row, 'Hora Salida', 'Hora Check-out', 'Hora Checkout')
                    const id = getCol(row, 'No Reserva', 'ID') || 'N/A'

                    return {
                        id: id,
                        cliente: getCol(row, 'Nombre') || 'Desconocido',
                        telefono: getCol(row, 'Telefono', 'Teléfono', 'Tel', 'Celular') || '-',
                        estado: getCol(row, 'Estado').toString().trim() || 'Pendiente',
                        total: parseCurrency(getCol(row, 'Valor Reserva')),
                        fuente: getCol(row, 'Plataforma').toString().trim() || 'Directo',
                        noches: calculateNights(fechaReservaStr),
                        mes: getCol(row, 'Mes').toString().trim(),
                        abonos: parseCurrency(getCol(row, 'Abonos', 'Abono', 'Deposito')),
                        saldoPendiente: parseCurrency(getCol(row, 'Valor Pendiente', 'Saldo')),
                        huespedes: parseInt(getCol(row, 'Huespedes')) || 0,
                        fechaInicio: fechaInicioStr,
                        fechaInicioDate: parseSpanishDate(fechaInicioStr),
                        horaInicio: horaInicioStr,
                        fechaSalida: fechaSalidaStr,
                        fechaSalidaDate: parseSpanishDate(fechaSalidaStr),
                        horaSalida: horaSalidaStr,
                        tiempo: getCol(row, 'Tiempo').toString().trim().toLowerCase(),
                        isRegistered: registeredIds.has(id.toString().trim())
                    }
                })
                setReservasData(normalized)
            }
        } catch (error) { console.error('Error:', error) }
        setLoading(false)
    }

    const filteredData = reservasData.filter(r => {
        const statusMatch = selectedStatus === 'all' || r.estado.toLowerCase().includes(selectedStatus.toLowerCase())
        const monthMatch = selectedMonth === 'all' || r.mes.toLowerCase().includes(selectedMonth.toLowerCase())
        return monthMatch && statusMatch
    })

    const validStatus = (e) => !e.toLowerCase().includes('cancelada')
    const isConfirmed = (e) => e.toLowerCase().includes('realizada') || e.toLowerCase().includes('abonada')

    const totalIngresos = filteredData.filter(r => validStatus(r.estado)).reduce((s, r) => s + r.total, 0)
    const totalAbonos = filteredData.filter(r => validStatus(r.estado)).reduce((s, r) => s + r.abonos, 0)
    const totalSaldoPendiente = filteredData.filter(r => validStatus(r.estado)).reduce((s, r) => s + r.saldoPendiente, 0)
    const totalReservas = filteredData.length
    const reservasConfirmadas = filteredData.filter(r => isConfirmed(r.estado)).length
    const totalNoches = filteredData.filter(r => validStatus(r.estado)).reduce((s, r) => s + r.noches, 0)
    const tarifaPromedio = totalReservas > 0 ? Math.round(totalIngresos / totalReservas) : 0

    // Calculate correct occupancy rate
    // From first reservation (March 19, 2025) to the last reserved night
    const calculateOccupancyRate = () => {
        const validReservations = filteredData.filter(r => validStatus(r.estado) && r.fechaSalidaDate)
        if (validReservations.length === 0) return 0

        const firstOperationDate = new Date(2025, 2, 19) // March 19, 2025
        const lastReservedDate = validReservations.reduce((max, r) =>
            r.fechaSalidaDate > max ? r.fechaSalidaDate : max, firstOperationDate)

        const totalPossibleNights = Math.max(Math.ceil((lastReservedDate - firstOperationDate) / (1000 * 60 * 60 * 24)), 1)
        return Math.min(((totalNoches / totalPossibleNights) * 100), 100).toFixed(0)
    }
    const occupancyRate = calculateOccupancyRate()

    const bySource = filteredData.reduce((a, r) => { if (validStatus(r.estado) && r.fuente) a[r.fuente] = (a[r.fuente] || 0) + r.total; return a }, {})
    const byStatus = filteredData.reduce((a, r) => { if (r.estado) a[r.estado] = (a[r.estado] || 0) + 1; return a }, {})
    const byMonthRaw = filteredData.reduce((a, r) => {
        const m = r.mes || 'Sin Fecha'
        if (m && validStatus(r.estado)) { if (!a[m]) a[m] = { ingresos: 0, reservas: 0 }; a[m].ingresos += r.total; a[m].reservas += 1 }
        return a
    }, {})
    // "MARZO" = 2025, "MARZO.26" = 2026, "ENERO.27" = 2027. Lo más reciente va arriba.
    const MONTHS_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
    const parseMes = (raw) => {
        const txt = String(raw || '').trim().toLowerCase()
        const m = MONTHS_ES.findIndex(n => txt.startsWith(n.slice(0, 3)))
        const yy = txt.match(/[.\-/\s](\d{2,4})\s*$/)
        const year = yy ? (yy[1].length === 2 ? 2000 + Number(yy[1]) : Number(yy[1])) : 2025
        if (m === -1) return { key: -1, year: null, label: raw || 'Sin fecha' }
        return { key: year * 12 + m, year, label: `${MONTHS_ES[m][0].toUpperCase()}${MONTHS_ES[m].slice(1)} ${year}` }
    }
    const byMonthSorted = Object.entries(byMonthRaw)
        .map(([mes, data]) => [mes, { ...data, ...parseMes(mes) }])
        .sort((a, b) => b[1].key - a[1].key)

    const upcomingReservations = [...filteredData]
        .filter(r => ['activa', 'futura', 'si'].some(t => r.tiempo.includes(t)))
        .sort((a, b) => (a.fechaInicioDate || 0) - (b.fechaInicioDate || 0))
        .slice(0, 8)

    const recentReservations = [...filteredData].slice(0, 10)

    const getInitials = (name) => name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    const getBadgeStyle = (estado) => {
        const l = estado?.toLowerCase() || ''
        if (l.includes('realizada') || l.includes('confirmada')) return 'bg-gray-100 text-gray-800 border border-gray-300'
        if (l.includes('abonada') || l.includes('pendiente pago')) return 'bg-gray-200 text-gray-700 border border-gray-300'
        if (l.includes('cancelada')) return 'bg-gray-300 text-gray-600 border border-gray-400'
        return 'bg-gray-50 text-gray-600 border border-gray-200'
    }
    const getPlatformColor = (fuente) => {
        const f = fuente?.toLowerCase() || ''
        if (f.includes('airbnb')) return siteColors.platformAirbnb
        if (f.includes('booking')) return siteColors.platformBooking
        if (f.includes('google')) return siteColors.platformGoogle
        return siteColors.platformDirecta
    }

    return (
        <div className="admin-dashboard flex-1 flex flex-col overflow-y-auto min-w-0 w-full max-w-full" style={{ background: 'transparent' }}>
            {/* Header - Same style as Reservas */}
            <header className="bg-white border-b border-border-card px-3 md:px-6 py-3 md:py-4">
                <div className="flex flex-col gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                            <h1 className="text-xl md:text-2xl font-black text-gray-900">Panel de Control</h1>
                            <p className="text-text-subtitle dark:text-text-subtitle-dark text-sm">Bienvenido de nuevo, aquí está el resumen de hoy.</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={loadData} className={`p-2 rounded-lg hover:bg-[#ebedea] text-text-muted ${loading ? 'animate-spin' : ''}`}>
                                <span className="material-symbols-outlined text-lg md:text-xl">refresh</span>
                            </button>
                            <div className="flex items-center gap-1 px-2 md:px-3 py-1.5 md:py-2 bg-white border border-border-card rounded-lg text-xs md:text-sm">
                                <span className="material-symbols-outlined text-text-muted text-base md:text-lg">calendar_today</span>
                                <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="bg-transparent border-none outline-none text-text-main-light font-medium text-xs md:text-sm">
                                    {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="p-3 md:p-6 min-w-0 w-full max-w-full">
                {/* KPI Cards - Mobile optimized: 2x2 grid on mobile */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4 mb-4 md:mb-6">
                    <div className="bg-white rounded-lg md:rounded-xl p-3 md:p-5 shadow-sm border-l-4 border-l-green-500 border border-border-card">
                        <p className="text-[10px] md:text-xs text-text-muted font-medium mb-0.5 md:mb-1">Ingresos Totales</p>
                        <p className="text-base md:text-2xl font-bold text-gray-900">{formatCurrency(totalIngresos)}</p>
                        <div className="flex items-center gap-1 mt-1 md:mt-2">
                            <span className="material-symbols-outlined text-icon-color text-xs md:text-sm">trending_up</span>
                            <span className="text-[10px] md:text-xs text-success-text font-medium">{totalIngresos > 0 ? `${Math.round((totalAbonos / totalIngresos) * 100)}% abonado` : "Sin ingresos"}</span>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg md:rounded-xl p-3 md:p-5 shadow-sm border-l-4 border-l-green-500 border border-border-card">
                        <p className="text-[10px] md:text-xs text-text-muted font-medium mb-0.5 md:mb-1">Abonos</p>
                        <p className="text-base md:text-2xl font-bold text-gray-900">{formatCurrency(totalAbonos)}</p>
                        <div className="flex items-center gap-1 mt-1 md:mt-2">
                            <span className="material-symbols-outlined text-icon-color text-xs md:text-sm">check_circle</span>
                            <span className="text-[10px] md:text-xs text-success-text font-medium">{reservasConfirmadas} conf.</span>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg md:rounded-xl p-3 md:p-5 shadow-sm border-l-4 border-l-primary border border-border-card">
                        <p className="text-[10px] md:text-xs text-text-muted font-medium mb-0.5 md:mb-1">Saldo Pendiente</p>
                        <p className="text-base md:text-2xl font-bold text-primary">{formatCurrency(totalSaldoPendiente)}</p>
                        <div className="flex items-center gap-1 mt-1 md:mt-2">
                            <span className="material-symbols-outlined text-icon-color text-xs md:text-sm">pending</span>
                            <span className="text-[10px] md:text-xs text-primary font-medium">Por cobrar</span>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg md:rounded-xl p-3 md:p-5 shadow-sm border-l-4 border-l-green-500 border border-border-card">
                        <p className="text-[10px] md:text-xs text-text-muted font-medium mb-0.5 md:mb-1">Tarifa Prom.</p>
                        <p className="text-base md:text-2xl font-bold text-gray-900">{formatCurrency(tarifaPromedio)}</p>
                        <div className="flex items-center gap-1 mt-1 md:mt-2">
                            <span className="material-symbols-outlined text-text-muted text-xs md:text-sm">hotel</span>
                            <span className="text-[10px] md:text-xs text-text-muted font-medium">{totalNoches} noches</span>
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    {/* Chart Section - 2 cols */}
                    <div className="lg:col-span-2 bg-white rounded-lg md:rounded-xl p-3 md:p-6 shadow-sm border border-border-card">
                        <div className="flex items-center justify-between mb-3 md:mb-4">
                            <div>
                                <h3 className="text-sm md:text-base font-bold text-gray-900">Ingresos por Mes</h3>
                                <p className="text-xs text-text-muted">Del más reciente al más antiguo</p>
                            </div>
                        </div>
                        <div className="max-h-[520px] overflow-y-auto pr-1">
                            <div className="grid grid-cols-[6.5rem_1fr_auto] md:grid-cols-[8rem_1fr_7.5rem_4.5rem] items-center gap-x-2 md:gap-x-3 gap-y-1.5 text-xs md:text-sm">
                                <span className="text-text-muted">Mes</span>
                                <span></span>
                                <span className="text-right text-text-muted">Ingresos</span>
                                <span className="hidden md:block text-right text-text-muted">Reservas</span>
                                {(() => {
                                    const max = Math.max(...byMonthSorted.map(([, d]) => d.ingresos), 1)
                                    let lastYear = null
                                    return byMonthSorted.map(([mes, data]) => {
                                        const showYear = data.year !== lastYear
                                        lastYear = data.year
                                        return (
                                            <Fragment key={mes}>
                                                {showYear && (
                                                    <div className="col-span-full mt-3 first:mt-0 pb-1 border-b border-[#dfe1dd] text-sm font-semibold text-[#1b1d1c]">{data.year || 'Sin año'}</div>
                                                )}
                                                <span className="font-medium text-[#1b1d1c] truncate">{data.label}</span>
                                                <div className="h-5 md:h-6 rounded-md bg-[#f0f1ef] overflow-hidden">
                                                    <div className="h-full rounded-md bg-[#afe051]" style={{ width: `${Math.max((data.ingresos / max) * 100, 2)}%` }}></div>
                                                </div>
                                                <span className="text-right font-semibold text-[#1b1d1c] tabular-nums">{formatCurrency(data.ingresos)}</span>
                                                <span className="hidden md:block text-right text-text-muted tabular-nums">{data.reservas}</span>
                                            </Fragment>
                                        )
                                    })
                                })()}
                            </div>
                        </div>
                    </div>

                    {/* Resumen de próximas reservas - 1 col */}
                    <div className="admin-upcoming-summary bg-white rounded-lg md:rounded-xl p-3 md:p-6 shadow-sm border border-border-card">
                        <div className="flex items-center justify-between mb-3 md:mb-4">
                            <h3 className="text-sm md:text-base font-bold">Próximas</h3>
                            <span className="text-[10px] md:text-xs text-text-muted">{upcomingReservations.length} reservas</span>
                        </div>
                        <div className="admin-upcoming-summary__table-wrap">
                            <table className="admin-upcoming-summary__table">
                                <thead>
                                    <tr>
                                        <th scope="col">Nombre</th>
                                        <th scope="col">Teléfono</th>
                                        <th scope="col">Huéspedes</th>
                                        <th scope="col">Noches</th>
                                        <th scope="col">Fecha</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {upcomingReservations.map((r, i) => (
                                        <tr key={i}>
                                            <td title={r.cliente}>{r.cliente}</td>
                                            <td title={r.telefono}>{r.telefono}</td>
                                            <td className="text-center">{r.huespedes || '-'}</td>
                                            <td className="text-center">{r.noches}</td>
                                            <td>{formatShortDate(r.fechaInicio)}</td>
                                        </tr>
                                    ))}
                                    {upcomingReservations.length === 0 && (
                                        <tr><td colSpan="5" className="admin-upcoming-summary__empty">No hay próximas reservas</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Stats Row - Mobile optimized */}
                <div className="grid grid-cols-4 gap-2 md:gap-4 mb-4 md:mb-6">
                    <div className="bg-white rounded-lg md:rounded-xl p-2 md:p-4 shadow-sm border border-border-card text-center">
                        <p className="text-lg md:text-3xl font-bold text-primary">{totalReservas}</p>
                        <p className="text-[9px] md:text-xs text-text-muted mt-0.5 md:mt-1">Reservas</p>
                    </div>
                    <div className="bg-white rounded-lg md:rounded-xl p-2 md:p-4 shadow-sm border border-border-card text-center">
                        <p className="text-lg md:text-3xl font-bold text-primary">{reservasConfirmadas}</p>
                        <p className="text-[9px] md:text-xs text-text-muted mt-0.5 md:mt-1">Conf.</p>
                    </div>
                    <div className="bg-white rounded-lg md:rounded-xl p-2 md:p-4 shadow-sm border border-border-card text-center">
                        <p className="text-lg md:text-3xl font-bold text-primary">{totalNoches}</p>
                        <p className="text-[9px] md:text-xs text-text-muted mt-0.5 md:mt-1">Noches</p>
                    </div>
                    <div className="bg-white rounded-lg md:rounded-xl p-2 md:p-4 shadow-sm border border-border-card text-center">
                        <p className="text-lg md:text-3xl font-bold text-primary">{occupancyRate}%</p>
                        <p className="text-[9px] md:text-xs text-text-muted mt-0.5 md:mt-1">Ocupación</p>
                    </div>
                </div>


                {/* Detailed Próximas Reservas Table */}
                <div className="admin-upcoming-detail bg-white rounded-xl shadow-sm border border-border-card overflow-hidden mt-6 min-w-0 w-full max-w-full">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 p-4 md:p-5 border-b border-border-card">
                        <h3 className="text-base font-bold">Próximas Reservas - Detalle Completo</h3>
                        <span className="text-xs text-text-muted">{upcomingReservations.length} reservas próximas</span>
                        <p className="admin-upcoming-detail__scroll-hint">Desliza horizontalmente para ver todas las columnas</p>
                    </div>
                    <div className="admin-upcoming-detail__table-wrap">
                        <table className="admin-upcoming-detail__table w-full text-sm">
                            <thead className="bg-surface-light">
                                <tr>
                                    <th scope="col" className="text-left">Nombre</th>
                                    <th scope="col" className="text-left">Teléfono</th>
                                    <th scope="col" className="text-left">Entrada</th>
                                    <th scope="col" className="text-center">Noches</th>
                                    <th scope="col" className="text-left">Salida</th>
                                    <th scope="col" className="text-center">Huéspedes</th>
                                    <th scope="col" className="text-left">Plataforma</th>
                                    <th scope="col" className="text-left">Registro</th>
                                    <th scope="col" className="text-right">Valor</th>
                                    <th scope="col" className="text-right">Abono</th>
                                    <th scope="col" className="text-right">Saldo</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {upcomingReservations.map((r, i) => (
                                    <tr key={i}>
                                        <td className="py-3 px-4 whitespace-nowrap">
                                            <span className="font-semibold text-gray-900">{r.cliente}</span>
                                        </td>
                                        <td className="py-3 px-4 text-text-muted whitespace-nowrap">{r.telefono}</td>
                                        <td className="py-3 px-4 text-text-main-light whitespace-nowrap">
                                            <span className="admin-upcoming-detail__date-value">{formatShortDate(r.fechaInicio)}</span>
                                            <span className="admin-upcoming-detail__time-value">{formatTime(r.horaInicio)}</span>
                                        </td>
                                        <td className="py-3 px-4 text-center whitespace-nowrap">
                                            <span className="px-2 py-1 bg-primary text-white rounded-full text-xs font-bold">{r.noches}</span>
                                        </td>
                                        <td className="py-3 px-4 text-text-main-light whitespace-nowrap">
                                            <span className="admin-upcoming-detail__date-value">{formatShortDate(r.fechaSalida)}</span>
                                            <span className="admin-upcoming-detail__time-value">{formatTime(r.horaSalida)}</span>
                                        </td>
                                        <td className="py-3 px-4 text-center font-medium text-text-main-light whitespace-nowrap">{r.huespedes || '-'}</td>
                                        <td className="py-3 px-4 whitespace-nowrap">
                                            <span className="px-2 py-1 rounded text-xs font-medium bg-primary text-white">
                                                {r.fuente}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 whitespace-nowrap text-gray-900 font-medium">
                                            {r.isRegistered ? 'Registrado' : 'No registrado'}
                                        </td>
                                        <td className="py-3 px-4 text-right font-bold text-gray-900 whitespace-nowrap">{formatCurrency(r.total)}</td>
                                        <td className="py-3 px-4 text-right font-medium text-success-text whitespace-nowrap">{formatCurrency(r.abonos)}</td>
                                        <td className="py-3 px-4 text-right font-medium text-primary whitespace-nowrap">{formatCurrency(r.saldoPendiente)}</td>
                                    </tr>
                                ))}
                                {upcomingReservations.length === 0 && (
                                    <tr><td colSpan="11" className="py-8 text-center text-text-muted">No hay reservas próximas</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Platform Distribution */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-border-card">
                        <h3 className="text-base font-bold text-gray-900 mb-4">Ingresos por Plataforma</h3>
                        <div className="space-y-3">
                            {Object.entries(bySource).map(([fuente, total]) => {
                                const percentage = totalIngresos > 0 ? ((total / totalIngresos) * 100).toFixed(1) : 0
                                return (
                                    <div key={fuente} className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xs bg-primary">
                                            {fuente.slice(0, 3).toUpperCase()}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between mb-1">
                                                <span className="text-sm font-medium text-gray-900">{fuente}</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-medium text-text-muted">({percentage}%)</span>
                                                    <span className="text-sm font-bold text-gray-900">{formatCurrency(total)}</span>
                                                </div>
                                            </div>
                                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-primary"
                                                    style={{ width: `${percentage}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-border-card">
                        <h3 className="text-base font-bold text-gray-900 mb-4">Indicadores Clave</h3>
                        <div className="grid grid-cols-2 gap-3">
                            {/* Promedio de estadía */}
                            <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="material-symbols-outlined text-primary text-lg">hotel</span>
                                    <span className="text-xs font-medium text-text-muted">Estadía Prom.</span>
                                </div>
                                <p className="text-2xl font-bold text-primary">{totalReservas > 0 ? (totalNoches / totalReservas).toFixed(1) : 0}</p>
                                <p className="text-xs text-text-muted">noches por reserva</p>
                            </div>
                            {/* Huéspedes promedio */}
                            <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="material-symbols-outlined text-primary text-lg">groups</span>
                                    <span className="text-xs font-medium text-text-muted">Huéspedes Prom.</span>
                                </div>
                                <p className="text-2xl font-bold text-primary">
                                    {totalReservas > 0 ? (filteredData.filter(r => validStatus(r.estado)).reduce((s, r) => s + r.huespedes, 0) / totalReservas).toFixed(1) : 0}
                                </p>
                                <p className="text-xs text-text-muted">por reserva</p>
                            </div>
                            {/* Mejor mes */}
                            <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="material-symbols-outlined text-primary text-lg">emoji_events</span>
                                    <span className="text-xs font-medium text-text-muted">Mejor Mes</span>
                                </div>
                                <p className="text-2xl font-bold text-primary">
                                    {byMonthSorted.length > 0 ? byMonthSorted.reduce((max, curr) => curr[1].ingresos > max[1].ingresos ? curr : max)[1].label : '-'}
                                </p>
                                <p className="text-xs text-text-muted">
                                    {byMonthSorted.length > 0 ? formatCurrency(byMonthSorted.reduce((max, curr) => curr[1].ingresos > max[1].ingresos ? curr : max)[1].ingresos) : '-'}
                                </p>
                            </div>
                            {/* Ingreso por noche */}
                            <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="material-symbols-outlined text-primary text-lg">payments</span>
                                    <span className="text-xs font-medium text-text-muted">Ingreso/Noche</span>
                                </div>
                                <p className="text-2xl font-bold text-primary">
                                    {totalNoches > 0 ? formatCurrency(Math.round(totalIngresos / totalNoches)) : '-'}
                                </p>
                                <p className="text-xs text-text-muted">promedio</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
