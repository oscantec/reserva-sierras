import { fetchSheetData } from './sheets-utils.js'
import { getServerConfig, normalizePrivateKey } from './server-config.js'

const norm = (v) => String(v ?? '').trim().toUpperCase()
const pick = (row, keys) => { for (const k of keys) if (row[k] !== undefined && row[k] !== '') return row[k]; return '' }
const findKey = (headers, terms) => headers.find((h) => terms.some((t) => h.toLowerCase().includes(t)))
const money = (v) => parseFloat(String(v || '0').replace(/[^0-9.-]/g, '')) || 0

/**
 * Busca UNA reserva por número y código único, en el servidor.
 * Devuelve solo los datos mínimos que necesita el huésped, nunca la hoja completa.
 */
export async function findReservation(noReserva, codigo) {
    const ref = norm(noReserva)
    const code = norm(codigo)
    if (!ref || !code) return null

    const config = await getServerConfig()
    const rows = await fetchSheetData(
        config.googleSheetsId,
        config.sheetNameReservas || '1. BD',
        config.googleServiceAccountEmail,
        normalizePrivateKey(config.googlePrivateKey)
    )
    if (!rows?.length) return null

    const headers = Object.keys(rows[0])
    const idKey = findKey(headers, ['no reserva', 'id', 'referencia', 'reserva'])
    const codeKey = findKey(headers, ['código único', 'codigo unico', 'codigounico', 'códigounico', 'codigo_unico', 'único', 'unico'])

    const row = rows.find((r) => {
        const id = norm(pick(r, ['No Reserva', 'no_reserva', 'ID', 'id']) || r[idKey])
        const c = norm(pick(r, ['Código Único', 'Codigo Unico', 'codigo_unico', 'CodigoUnico']) || r[codeKey])
        return id === ref && c === code
    })
    if (!row) return null

    const fecha = String(row['Fecha Reserva'] || '')
    const partes = fecha.split('→')
    const clienteKey = findKey(headers, ['cliente', 'nombre', 'huesped', 'huésped'])
    const totalKey = findKey(headers, ['total', 'valor'])
    const abonoKey = findKey(headers, ['abono', 'pago', 'anticipo', 'deposito', 'depósito'])
    const estadoKey = findKey(headers, ['estado', 'status'])

    return {
        noReserva: pick(row, ['No Reserva', 'no_reserva', 'ID', 'id']) || row[idKey] || noReserva,
        checkIn: partes[0]?.trim() || row['Fecha Inicio'] || '-',
        checkOut: partes[1]?.trim() || row['Fecha Salida'] || '-',
        plataforma: row['Plataforma'] || 'Directa',
        huespedes: parseInt(pick(row, ['Huéspedes', 'Huespedes', 'Personas', 'No Personas', 'Guests', 'guests']) || '1', 10) || 1,
        cliente: row['Nombre'] || row[clienteKey] || '',
        total: money(row[totalKey]),
        abono: money(row[abonoKey]),
        estado: row[estadoKey] || 'Pendiente',
    }
}
