import { getAdminClient, requireAdmin } from '../lib/supabase-admin.js'
import { stripSecrets, splitSecrets, saveSecrets, secretsStatus } from '../lib/secrets.js'
import { invalidateConfigCache } from '../lib/server-config.js'

/**
 * Hace merge profundo de dos objetos.
 * Solo actualiza los campos que se envían, sin borrar los existentes.
 * Los valores null/undefined NO sobrescriben valores existentes.
 */
function deepMerge(target, source) {
    if (!target) return source
    if (!source) return target
    const result = { ...target }
    for (const key in source) {
        const sourceValue = source[key]
        const targetValue = result[key]
        if (sourceValue === null || sourceValue === undefined) continue
        if (typeof sourceValue === 'object' && !Array.isArray(sourceValue)) {
            result[key] = (typeof targetValue === 'object' && targetValue !== null && !Array.isArray(targetValue))
                ? deepMerge(targetValue, sourceValue)
                : sourceValue
        } else {
            result[key] = sourceValue
        }
    }
    return result
}

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', 'https://reservadelassierras.com')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    if (req.method === 'OPTIONS') return res.status(200).end()

    if (req.method === 'GET') {
        try {
            res.setHeader('Cache-Control', 'no-store, max-age=0')
            const { data, error } = await getAdminClient().from('site_config').select('config_data').eq('id', 1).maybeSingle()
            if (error) throw error
            // La configuración pública NUNCA incluye credenciales; solo si están configuradas.
            const config = stripSecrets(data?.config_data || {})
            config.secretsStatus = await secretsStatus()
            return res.status(200).json(config)
        } catch (error) {
            console.error('Error fetching config:', error.message)
            return res.status(500).json({ error: 'Failed to fetch config' })
        }
    }

    if (req.method === 'POST') {
        const user = await requireAdmin(req, res)
        if (!user) return
        try {
            const body = req.body || {}
            delete body.secretsStatus
            const { publicConfig, secrets } = splitSecrets(body)
            await saveSecrets(secrets)

            const admin = getAdminClient()
            const { data: current, error: fetchError } = await admin.from('site_config').select('config_data').eq('id', 1).maybeSingle()
            if (fetchError) throw fetchError
            const merged = stripSecrets(deepMerge(current?.config_data || {}, publicConfig))
            const { error: saveError } = await admin.from('site_config').upsert({ id: 1, config_data: merged, updated_at: new Date() })
            if (saveError) throw saveError
            invalidateConfigCache()
            return res.status(200).json({ success: true })
        } catch (error) {
            console.error('Error saving config:', error.message)
            return res.status(500).json({ error: 'Failed to save config' })
        }
    }

    res.status(405).json({ error: 'Method not allowed' })
}
