// (Conservado por compatibilidad.) La configuración y las credenciales ahora se leen en Supabase (rs-api).
export function normalizePrivateKey(key) {
    return (key || '').replace(/\\n/g, '\n')
}
