import { getAdminClient, requireAdmin } from '../lib/supabase-admin.js'

/**
 * API endpoint para guardar y obtener datos históricos de agua
 * GET: Obtiene histórico de mediciones
 * POST: Guarda nueva medición
 */

export default async function handler(req, res) {
    const supabase = getAdminClient()
    if (req.method === 'GET') {
        // Obtener histórico de mediciones
        try {
            const { zone } = req.query
            const days = Math.min(Math.max(parseInt(req.query.days || '7', 10) || 7, 1), 90)

            const startDate = new Date()
            startDate.setDate(startDate.getDate() - days)

            let query = supabase
                .from('water_measurements')
                .select('*')
                .gte('timestamp', startDate.toISOString())
                .order('timestamp', { ascending: true })

            if (zone) {
                query = query.eq('zone', zone)
            }

            const { data, error } = await query

            if (error) throw error

            return res.status(200).json({
                success: true,
                data,
                count: data.length
            })

        } catch (error) {
            console.error('Error obteniendo datos:', error)
            return res.status(500).json({
                success: false,
                error: error.message
            })
        }

    } else if (req.method === 'POST') {
        // Guardar nueva medición (solo administradores)
        const user = await requireAdmin(req, res)
        if (!user) return
        try {
            const { zone, level_cm, volume_m3, percentage, tank_count } = req.body

            if (!zone || level_cm === undefined || volume_m3 === undefined || percentage === undefined) {
                return res.status(400).json({
                    error: 'Faltan parámetros requeridos: zone, level_cm, volume_m3, percentage'
                })
            }

            const { data, error } = await supabase
                .from('water_measurements')
                .insert([{
                    timestamp: new Date().toISOString(),
                    zone,
                    level_cm,
                    volume_m3,
                    percentage,
                    tank_count: tank_count || 1
                }])
                .select()

            if (error) throw error

            return res.status(200).json({
                success: true,
                data: data[0]
            })

        } catch (error) {
            console.error('Error guardando datos:', error)
            return res.status(500).json({
                success: false,
                error: error.message
            })
        }

    } else {
        return res.status(405).json({ error: 'Method not allowed' })
    }
}
