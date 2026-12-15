import { fetchSheetData } from '../lib/sheets-utils.js';
import { getServerConfig, normalizePrivateKey } from '../lib/server-config.js';
import { requireAdmin } from '../lib/supabase-admin.js';

// Lectura completa de la hoja de Google: SOLO administradores (contiene datos personales).
export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const user = await requireAdmin(req, res);
    if (!user) return;

    try {
        const config = await getServerConfig();
        const sheetId = config.googleSheetsId;
        const allowed = [config.sheetNameReservas || '1. BD', config.sheetNameHuespedes || '2. BH'];
        const sheetName = allowed.includes(req.body?.sheetName) ? req.body.sheetName : allowed[0];
        if (!sheetId) return res.status(400).json({ error: 'Falta el ID de la hoja de Google' });

        const email = config.googleServiceAccountEmail;
        const privateKey = normalizePrivateKey(config.googlePrivateKey);
        if (!email || !privateKey) return res.status(500).json({ error: 'Credenciales de Google no configuradas' });

        const data = await fetchSheetData(sheetId, sheetName, email, privateKey);
        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error('API Error:', error.message);
        res.status(500).json({ success: false, error: 'No se pudo leer la hoja' });
    }
}
