import { publicClient, relay } from '../lib/rs-api.js'

export default async function handler(req, res) {
    if (req.method === 'GET') {
        try {
            const days = Math.min(Math.max(parseInt(req.query.days || '7', 10) || 7, 1), 90)
            const startDate = new Date()
            startDate.setDate(startDate.getDate() - days)
            let query = publicClient().from('water_measurements').select('*')
                .gte('timestamp', startDate.toISOString()).order('timestamp', { ascending: true })
            if (req.query.zone) query = query.eq('zone', String(req.query.zone))
            const { data, error } = await query
            if (error) throw error
            return res.status(200).json({ success: true, data, count: data.length })
        } catch (error) {
            console.error('Error obteniendo datos:', error.message)
            return res.status(500).json({ success: false, error: 'No se pudieron leer los datos' })
        }
    }
    if (req.method === 'POST') {
        const { zone, level_cm, volume_m3, percentage, tank_count } = req.body || {}
        return relay(res, 'add-measurement', { measurement: { zone, level_cm, volume_m3, percentage, tank_count } }, req)
    }
    return res.status(405).json({ error: 'Method not allowed' })
}
