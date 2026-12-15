import { publicClient, relay } from '../lib/rs-api.js'

export default async function handler(req, res) {
    if (req.method === 'POST') {
        const { zone, volume_m3, percentage, tuya_percent, level_cm, timestamp } = req.body || {}
        return relay(res, 'add-measurement', { measurement: { zone, volume_m3, percentage: percentage ?? tuya_percent, level_cm, timestamp } }, req)
    }
    if (req.method === 'GET') {
        try {
            const days = Math.min(Math.max(parseInt(req.query.days || '7', 10) || 7, 1), 90)
            const since = new Date()
            since.setDate(since.getDate() - days)
            const { data, error } = await publicClient()
                .from('water_measurements').select('*')
                .gte('timestamp', since.toISOString())
                .order('timestamp', { ascending: true }).limit(3000)
            if (error) throw error
            return res.status(200).json({ success: true, measurements: data || [] })
        } catch (error) {
            console.error('Error fetching measurements:', error.message)
            return res.status(500).json({ success: false, error: 'No se pudieron leer las mediciones' })
        }
    }
    return res.status(405).json({ success: false, error: 'Método no permitido' })
}
