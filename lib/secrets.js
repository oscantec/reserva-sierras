import { getAdminClient } from './supabase-admin.js'

// Credenciales que nunca deben salir hacia el navegador.
export const SECRET_KEYS = ['googlePrivateKey', 'googleServiceAccountEmail', 'tuyaAccessId', 'tuyaAccessSecret', 'sessionSecret']

let cache = null
let cachedAt = 0
const TTL_MS = 60 * 1000

/** Lee la bóveda privada (tabla site_secrets). Las variables de entorno tienen prioridad. */
export async function getSecrets() {
    const now = Date.now()
    if (!cache || now - cachedAt > TTL_MS) {
        const { data, error } = await getAdminClient().from('site_secrets').select('data').eq('id', 1).maybeSingle()
        if (error) throw error
        cache = data?.data || {}
        cachedAt = now
    }
    return {
        googleServiceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || cache.googleServiceAccountEmail || '',
        googlePrivateKey: process.env.GOOGLE_PRIVATE_KEY || cache.googlePrivateKey || '',
        tuyaAccessId: process.env.TUYA_CLIENT_ID || cache.tuyaAccessId || '',
        tuyaAccessSecret: process.env.TUYA_CLIENT_SECRET || cache.tuyaAccessSecret || '',
        sessionSecret: cache.sessionSecret || '',
    }
}

/** Guarda solo las credenciales que llegan con valor; las vacías no borran las existentes. */
export async function saveSecrets(partial) {
    const clean = {}
    for (const key of SECRET_KEYS) {
        const value = partial?.[key]
        if (typeof value === 'string' && value.trim() !== '') clean[key] = value
    }
    if (!Object.keys(clean).length) return false
    const admin = getAdminClient()
    const { data } = await admin.from('site_secrets').select('data').eq('id', 1).maybeSingle()
    const merged = { ...(data?.data || {}), ...clean }
    const { error } = await admin.from('site_secrets').upsert({ id: 1, data: merged, updated_at: new Date().toISOString() })
    if (error) throw error
    cache = null
    return true
}

/** Quita las credenciales de un objeto de configuración (también las anidadas de Tuya). */
export function stripSecrets(config) {
    const out = { ...(config || {}) }
    for (const key of SECRET_KEYS) delete out[key]
    if (out.tuyaConfig && typeof out.tuyaConfig === 'object') {
        const { clientId, clientSecret, ...rest } = out.tuyaConfig
        out.tuyaConfig = rest
    }
    return out
}

/** Separa un cuerpo recibido en {publicConfig, secrets}. */
export function splitSecrets(body) {
    const secrets = {}
    for (const key of SECRET_KEYS) if (body && key in body) secrets[key] = body[key]
    if (body?.tuyaConfig) {
        if (body.tuyaConfig.clientId) secrets.tuyaAccessId = body.tuyaConfig.clientId
        if (body.tuyaConfig.clientSecret) secrets.tuyaAccessSecret = body.tuyaConfig.clientSecret
    }
    return { publicConfig: stripSecrets(body), secrets }
}

/** Indica qué credenciales están configuradas, sin revelar su valor. */
export async function secretsStatus() {
    try {
        const s = await getSecrets()
        return Object.fromEntries(SECRET_KEYS.map((k) => [k, Boolean(s[k])]))
    } catch (e) {
        return {}
    }
}
