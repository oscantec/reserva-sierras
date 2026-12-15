import { getAdminClient } from './supabase-admin.js'
import { getSecrets, stripSecrets } from './secrets.js'

let cachedConfig = null
let cachedAt = 0
const TTL_MS = 60 * 1000 // 1 minuto de caché para no golpear Supabase en cada request

/** Configuración pública del sitio (tabla site_config, id=1), sin credenciales. */
export async function getPublicConfig() {
    const now = Date.now()
    if (cachedConfig && now - cachedAt < TTL_MS) return cachedConfig
    const { data, error } = await getAdminClient().from('site_config').select('config_data').eq('id', 1).maybeSingle()
    if (error) throw error
    cachedConfig = stripSecrets(data?.config_data || {})
    cachedAt = now
    return cachedConfig
}

/**
 * Configuración para uso exclusivo del servidor: la pública más las credenciales
 * de la bóveda privada. Nunca se envía al navegador.
 */
export async function getServerConfig() {
    const [config, secrets] = await Promise.all([getPublicConfig(), getSecrets()])
    return { ...config, ...secrets }
}

export function invalidateConfigCache() {
    cachedConfig = null
}

/**
 * Normaliza una llave privada de Google: convierte los "\n" literales
 * (como suelen quedar en variables de entorno o JSON) en saltos de línea reales.
 */
export function normalizePrivateKey(key) {
    return (key || '').replace(/\\n/g, '\n')
}
