import { relay } from '../lib/rs-api.js'

// Lectura completa de la hoja de Google: SOLO administradores (lo verifica rs-api).
export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
    return relay(res, 'sheets', { sheetName: req.body?.sheetName }, req)
}
