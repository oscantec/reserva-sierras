import { publicClient, stripSecrets, callRsApi, relay } from '../lib/rs-api.js'

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', 'https://reservadelassierras.com')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    if (req.method === 'OPTIONS') return res.status(200).end()

    if (req.method === 'GET') {
        try {
            res.setHeader('Cache-Control', 'no-store, max-age=0')
            const { data, error } = await publicClient().from('site_config').select('config_data').eq('id', 1).maybeSingle()
            if (error) throw error
            // La configuración pública NUNCA incluye credenciales; solo si están configuradas.
            const config = stripSecrets(data?.config_data || {})
            const status = await callRsApi('secrets-status').catch(() => ({ data: {} }))
            config.secretsStatus = status.data || {}
            return res.status(200).json(config)
        } catch (error) {
            console.error('Error fetching config:', error.message)
            return res.status(500).json({ error: 'Failed to fetch config' })
        }
    }

    if (req.method === 'POST') return relay(res, 'save-config', { config: req.body || {} }, req)

    res.status(405).json({ error: 'Method not allowed' })
}
