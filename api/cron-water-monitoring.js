import { relay } from '../lib/rs-api.js'

/**
 * Monitoreo automático de agua. Exige CRON_SECRET (Vercel Cron o GitHub Actions)
 * y delega la lectura de sensores a rs-api, que guarda como máximo una medición por zona y hora.
 */
export default async function handler(req, res) {
    const bearer = (req.headers.authorization || '').replace(/^Bearer /, '')
    const providedSecret = req.query.secret || req.headers['x-cron-secret'] || bearer
    const expectedSecret = process.env.CRON_SECRET
    if (!expectedSecret) return res.status(500).json({ error: 'CRON_SECRET no configurado' })
    if (providedSecret !== expectedSecret) return res.status(401).json({ error: 'Unauthorized' })
    return relay(res, 'cron', {}, null)
}
