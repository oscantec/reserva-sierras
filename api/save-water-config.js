import { relay } from '../lib/rs-api.js'

// Guarda la configuración de agua (solo administradores; lo verifica rs-api).
export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
    return relay(res, 'save-water-config', { config: req.body || {} }, req)
}
