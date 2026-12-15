import { relay } from '../lib/rs-api.js'

// Estado de los sensores Tuya: solo administradores (lo verifica rs-api).
export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ success: false, error: 'Método no permitido' })
    return relay(res, 'tuya', {}, req)
}
