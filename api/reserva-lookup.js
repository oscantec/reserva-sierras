import { relay } from '../lib/rs-api.js'

// Valida UNA reserva (número + código único) sin exponer la hoja completa.
export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
    res.setHeader('Cache-Control', 'no-store')
    const { noReserva, codigo } = req.body || {}
    return relay(res, 'lookup', { noReserva, codigo }, req)
}
