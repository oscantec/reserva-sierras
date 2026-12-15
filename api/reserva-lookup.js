import { findReservation } from '../lib/reservas.js'

// Validación pública de UNA reserva (número + código único).
// Reemplaza la descarga de la hoja completa desde el navegador.
export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
    res.setHeader('Cache-Control', 'no-store')
    try {
        const { noReserva, codigo } = req.body || {}
        const reserva = await findReservation(noReserva, codigo)
        if (!reserva) {
            await new Promise((r) => setTimeout(r, 700)) // frena intentos repetidos
            return res.status(404).json({ found: false })
        }
        return res.status(200).json({ found: true, reserva })
    } catch (error) {
        console.error('reserva-lookup:', error.message)
        return res.status(500).json({ error: 'No se pudo verificar la reserva' })
    }
}
