import { authFetch } from './authFetch'
// Google Sheets API using Server-side Middleware (Vite Plugin)
// This avoids browser CORS and Authenticaiton issues by running the fetch in Node.js

const API_ENDPOINT = '/api/backend-sheets'

export async function fetchSheetData(sheetName) {
    try {
        const response = await authFetch(API_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sheetName: sheetName
            })
        })

        if (!response.ok) {
            throw new Error(`Server Error: ${response.status} ${response.statusText}`)
        }

        const result = await response.json()

        if (!result.success) {
            throw new Error(result.error || 'Unknown server error')
        }

        return result.data
    } catch (error) {
        console.error('Error fetching sheet data via server:', error)
        throw error // Re-throw to show error in UI
    }
}

export async function fetchReservasData() {
    const config = JSON.parse(localStorage.getItem('casacampestre_config') || '{}')
    const sheetName = config.sheetNameReservas || '1. BD'
    return await fetchSheetData(sheetName)
}

export async function fetchHuespedesData() {
    const config = JSON.parse(localStorage.getItem('casacampestre_config') || '{}')
    const sheetName = config.sheetNameHuespedes || '2. BH'
    return await fetchSheetData(sheetName)
}

// Append a new row to the Huespedes sheet (2. BH)
export async function appendHuespedData(data, codigoUnico) {

    try {
        const response = await fetch('/api/backend-sheets-append', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                codigoUnico,
                rowData: [
                    data.noReserva || '',
                    data.plataforma || '',
                    data.nombre || '',
                    data.tipoHuesped || '',
                    data.telefono || '',
                    data.checkIn || '',
                    data.checkOut || '',
                    data.nacionalidad || '',
                    data.edad || '',
                    data.documento || '',
                    data.fechaRegistro || ''
                ]
            })
        })

        if (!response.ok) {
            throw new Error(`Server Error: ${response.status} ${response.statusText}`)
        }

        const result = await response.json()

        if (!result.success) {
            throw new Error(result.error || 'Unknown server error')
        }

        return result.data
    } catch (error) {
        console.error('Error appending huesped data:', error)
        throw error
    }
}

// Verifica UNA reserva en el servidor (número + código único). Devuelve null si no existe.
export async function lookupReserva(noReserva, codigo) {
    const response = await fetch('/api/reserva-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ noReserva, codigo })
    })
    if (response.status === 404) return null
    if (!response.ok) throw new Error(`Server Error: ${response.status}`)
    const result = await response.json()
    return result.found ? result.reserva : null
}
