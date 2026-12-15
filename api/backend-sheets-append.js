import { relay } from '../lib/rs-api.js'

// Registro de huéspedes: solo para una reserva válida (número + código único), verificado en rs-api.
export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
    const { rowData, codigoUnico } = req.body || {}
    return relay(res, 'append', { rowData, codigoUnico }, req)
}
