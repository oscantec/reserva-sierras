import { appendSheetData } from '../lib/sheets-utils.js';
import { getServerConfig, normalizePrivateKey } from '../lib/server-config.js';
import { findReservation } from '../lib/reservas.js';

// Registro de huéspedes (público), pero solo para una reserva válida (número + código único).
export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    try {
        const { rowData, codigoUnico } = req.body || {};
        if (!Array.isArray(rowData) || rowData.length < 2 || rowData.length > 20) {
            return res.status(400).json({ error: 'Datos incompletos' });
        }
        const reserva = await findReservation(rowData[0], codigoUnico);
        if (!reserva) return res.status(403).json({ error: 'Reserva no válida' });

        const config = await getServerConfig();
        const clean = rowData.map((v) => String(v ?? '').slice(0, 200));
        const data = await appendSheetData(
            config.googleSheetsId,
            config.sheetNameHuespedes || '2. BH',
            config.googleServiceAccountEmail,
            normalizePrivateKey(config.googlePrivateKey),
            clean
        );
        res.status(200).json({ success: true, data: { updates: data?.updates?.updatedRows || 1 } });
    } catch (error) {
        console.error('API Append Error:', error.message);
        res.status(500).json({ success: false, error: 'No se pudo registrar' });
    }
}
