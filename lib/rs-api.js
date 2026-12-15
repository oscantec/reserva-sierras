import { createClient } from '@supabase/supabase-js'

// Puente hacia la función segura "rs-api" de Supabase.
// Las credenciales (Google, Tuya) viven solo dentro de Supabase; Vercel no guarda ninguna.
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || ''
const ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || ''

export const publicClient = () => createClient(SUPABASE_URL, ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } })

export const SECRET_KEYS = ['googlePrivateKey', 'googleServiceAccountEmail', 'tuyaAccessId', 'tuyaAccessSecret', 'sessionSecret']

export function stripSecrets(config) {
    const out = { ...(config || {}) }
    for (const key of SECRET_KEYS) delete out[key]
    delete out.secretsStatus
    if (out.tuyaConfig && typeof out.tuyaConfig === 'object') {
        const { clientId, clientSecret, ...rest } = out.tuyaConfig
        out.tuyaConfig = rest
    }
    return out
}

/** Llama a una acción de rs-api. Pasa el token del administrador cuando existe. */
export async function callRsApi(action, payload = {}, req = null) {
    const headers = { 'Content-Type': 'application/json', apikey: ANON_KEY }
    const auth = req?.headers?.authorization
    headers.Authorization = auth && auth.startsWith('Bearer ') ? auth : `Bearer ${ANON_KEY}`
    const res = await fetch(`${SUPABASE_URL}/functions/v1/rs-api`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ action, ...payload }),
    })
    let data = {}
    try { data = await res.json() } catch (e) { data = {} }
    return { status: res.status, data }
}

/** Atajo: responde con lo mismo que devolvió rs-api. */
export async function relay(res, action, payload, req) {
    try {
        const { status, data } = await callRsApi(action, payload, req)
        return res.status(status).json(data)
    } catch (e) {
        console.error('rs-api', action, e.message)
        return res.status(502).json({ success: false, error: 'Servicio no disponible' })
    }
}
