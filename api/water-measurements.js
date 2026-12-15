import { getAdminClient, requireAdmin } from '../lib/supabase-admin.js'

export default async function handler(req, res) {
    // CORS
    res.setHeader('Access-Control-Allow-Credentials', true)
    res.setHeader('Access-Control-Allow-Origin', 'https://reservadelassierras.com')
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

    if (req.method === 'OPTIONS') {
        return res.status(200).end()
    }

    const supabase = getAdminClient()

    if (req.method === 'POST') {
        // Guardar nueva medición (solo administradores)
        const user = await requireAdmin(req, res)
        if (!user) return
        try {
            const { zone, volume_m3, percentage, tuya_percent, level_cm, timestamp: requestTimestamp } = req.body

            if (!zone || volume_m3 === undefined) {
                return res.status(400).json({
                    success: false,
                    error: 'Faltan parámetros requeridos'
                })
            }

            // Redondear timestamp al intervalo de 5 minutos cerrado más cercano (hacia abajo)
            // Ejemplo: 2:07:32 -> 2:05:00, 2:13:45 -> 2:10:00
            const now = requestTimestamp ? new Date(requestTimestamp) : new Date()
            const minutes = now.getMinutes()
            now.setMinutes(0)
            now.setSeconds(0)
            now.setMilliseconds(0)
            const roundedTimestamp = now.toISOString()

            const { data, error } = await supabase
                .from('water_measurements')
                .insert([{
                    zone,
                    volume_m3,
                    percentage, // Porcentaje de Tuya directo
                    level_cm,
                    timestamp: roundedTimestamp
                }])

            if (error) throw error

            return res.status(200).json({
                success: true,
                data
            })

        } catch (error) {
            console.error('Error saving measurement:', error)
            return res.status(500).json({
                success: false,
                error: error.message
            })
        }
    }

    if (req.method === 'GET') {
        // Obtener mediciones históricas
        try {
            const days = Math.min(Math.max(parseInt(req.query.days || '7', 10) || 7, 1), 90)
            const since = new Date()
            since.setDate(since.getDate() - days)

            const { data, error } = await supabase
                .from('water_measurements')
                .select('*')
                .gte('timestamp', since.toISOString())
                .order('timestamp', { ascending: true })
                .limit(3000)

            if (error) throw error

            return res.status(200).json({
                success: true,
                measurements: data || []
            })

        } catch (error) {
            console.error('Error fetching measurements:', error)
            return res.status(500).json({
                success: false,
                error: error.message
            })
        }
    }

    return res.status(405).json({ success: false, error: 'Método no permitido' })
}
