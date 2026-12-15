import { getAdminClient, requireAdmin } from '../lib/supabase-admin.js'
import { saveSecrets, stripSecrets } from '../lib/secrets.js'
import { invalidateConfigCache } from '../lib/server-config.js'

/**
 * Guarda la configuración de agua (solo administradores).
 * Las credenciales de Tuya van a la bóveda privada; el resto a site_config.
 */
export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
    const user = await requireAdmin(req, res)
    if (!user) return

    try {
        const configData = req.body
        if (!configData || !configData.tankConfigs) return res.status(400).json({ error: 'Invalid config data' })

        await saveSecrets({
            tuyaAccessId: configData.tuyaConfig?.clientId || '',
            tuyaAccessSecret: configData.tuyaConfig?.clientSecret || '',
        })

        const publicPart = stripSecrets({
            ...configData,
            // Formato plano que usa el cron (los ID de dispositivo no son secretos)
            tuyaDeviceIdAbajo: configData.tuyaConfig?.zonaBaja?.deviceId || '',
            tuyaDeviceIdArriba: configData.tuyaConfig?.zonaAlta?.deviceId || '',
            tuyaDeviceIdCasa: configData.tuyaConfig?.zonaCasa?.deviceId || '',
        })

        const admin = getAdminClient()
        const { data: current } = await admin.from('site_config').select('config_data').eq('id', 1).maybeSingle()
        const merged = stripSecrets({ ...(current?.config_data || {}), ...publicPart })
        const { error } = await admin.from('site_config').upsert({ id: 1, config_data: merged, updated_at: new Date().toISOString() })
        if (error) throw error
        invalidateConfigCache()
        return res.status(200).json({ success: true })
    } catch (error) {
        console.error('Error saving water config:', error.message)
        return res.status(500).json({ error: 'No se pudo guardar la configuración' })
    }
}
