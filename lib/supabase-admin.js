import { createClient } from '@supabase/supabase-js'

// Clientes de Supabase para el servidor (funciones de /api).
// - getAdminClient(): usa la clave de servicio (SUPABASE_SERVICE_ROLE_KEY). Nunca llega al navegador.
// - requireAdmin(req): verifica que la petición venga de un administrador con sesión iniciada.

const SUPABASE_URL = () => process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || ''
const ANON_KEY = () => process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || ''

let adminClient = null
export function getAdminClient() {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
    if (!key) throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY en las variables de entorno del servidor')
    if (!adminClient) {
        adminClient = createClient(SUPABASE_URL(), key, { auth: { persistSession: false, autoRefreshToken: false } })
    }
    return adminClient
}

/**
 * Devuelve el usuario administrador si la petición trae un token de sesión válido
 * y su correo está en la tabla site_admins. Si no, responde 401/403 y devuelve null.
 */
export async function requireAdmin(req, res) {
    const header = req.headers.authorization || req.headers.Authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : ''
    if (!token) {
        res.status(401).json({ error: 'Inicia sesión como administrador' })
        return null
    }
    try {
        const anon = createClient(SUPABASE_URL(), ANON_KEY(), { auth: { persistSession: false, autoRefreshToken: false } })
        const { data, error } = await anon.auth.getUser(token)
        if (error || !data?.user?.email) {
            res.status(401).json({ error: 'Sesión no válida o vencida' })
            return null
        }
        const email = data.user.email.toLowerCase()
        const { data: admin } = await getAdminClient().from('site_admins').select('email').eq('email', email).maybeSingle()
        if (!admin) {
            res.status(403).json({ error: 'Esta cuenta no tiene permisos de administrador' })
            return null
        }
        return data.user
    } catch (e) {
        console.error('requireAdmin:', e.message)
        res.status(500).json({ error: 'No se pudo verificar la sesión' })
        return null
    }
}
