import { supabase } from './supabaseClient'

// fetch con la sesión del administrador: el servidor exige este token para guardar cambios.
export async function authFetch(url, options = {}) {
    const { data } = await supabase.auth.getSession()
    const token = data?.session?.access_token
    const headers = { ...(options.headers || {}) }
    if (token) headers.Authorization = `Bearer ${token}`
    return fetch(url, { ...options, headers })
}
