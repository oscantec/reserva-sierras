// Imagen de las próximas reservas para enviar por WhatsApp. Se dibuja en el navegador.
import { fecha, telefono } from './tablero'

const A = 1080, M = 40, FILA = 116, T = 150, H = 72
const F = (peso, px) => `${peso} ${px}px Archivo, system-ui, sans-serif`
const COLS = [['Huésped', 64, 'left'], ['Llegada', 414, 'left'], ['Salida', 622, 'left'], ['Noches', 838, 'center'], ['Personas', 968, 'center']]

const cortar = (g, t, ancho) => { while (g.measureText(t).width > ancho && t.length > 2) t = t.replace(/…$/, '').slice(0, -1).trimEnd() + '…'; return t }

export async function imagenReservas(reservas) {
    await Promise.all([F(400, 28), F(600, 28)].map(f => document.fonts.load(f))).catch(() => {})
    const c = document.createElement('canvas'), g = c.getContext('2d'), ya = new Date()
    c.width = A; c.height = T + H + Math.max(1, reservas.length) * FILA + 28
    g.fillStyle = '#fff'; g.fillRect(0, 0, A, c.height); g.textBaseline = 'middle'
    const pon = (t, x, y, f, color, a = 'left') => { g.font = f; g.fillStyle = color; g.textAlign = a; g.fillText(t, x, y) }
    pon('Próximas reservas', M, 56, F(600, 46), window.Tema?.color('ti') || '#15201a')
    pon(`Actualizado: ${fecha(ya)}, ${ya.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })}`, M, 106, F(400, 27), window.Tema?.color('tl') || '#55645a')
    g.fillStyle = window.Tema?.color('tv') || '#16291f'; g.beginPath(); g.roundRect(M, T, A - 2 * M, H, [22, 22, 0, 0]); g.fill()
    COLS.forEach(([t, x, a]) => pon(t, x, T + H / 2 + 1, F(600, 27), window.Tema?.color('th') || '#fff', a))
    reservas.forEach((r, i) => {
        const y = T + H + i * FILA, m = y + FILA / 2
        if (i % 2) { g.fillStyle = '#dedede'; g.fillRect(M, y, A - 2 * M, FILA) }
        g.font = F(600, 32); pon(cortar(g, r.nombre, 330), 64, m - 18, F(600, 32), window.Tema?.color('ti') || '#15201a')
        pon(telefono(r.telefono) || 'Sin teléfono', 64, m + 24, F(400, 30), window.Tema?.color('ti') || '#15201a')
        ;[[r.entra, r.horaEntra, 414], [r.sale, r.horaSale, 622]].forEach(([d, h, x]) => { pon(fecha(d), x, m - 18, F(400, 30), window.Tema?.color('ti') || '#15201a'); pon(h, x, m + 24, F(400, 27), window.Tema?.color('tl') || '#55645a') })
        pon(r.noches, 838, m, F(600, 33), window.Tema?.color('ti') || '#15201a', 'center'); pon(r.huespedes || '-', 968, m, F(600, 33), window.Tema?.color('ti') || '#15201a', 'center')
    })
    if (!reservas.length) pon('No hay reservas próximas', A / 2, T + H + FILA / 2, F(400, 30), window.Tema?.color('tl') || '#55645a', 'center')
    const blob = await new Promise((si, no) => c.toBlob(b => (b ? si(b) : no(new Error('imagen'))), 'image/png'))
    return new File([blob], `Reservas ${ya.getFullYear()}-${String(ya.getMonth() + 1).padStart(2, '0')}-${String(ya.getDate()).padStart(2, '0')}.png`, { type: 'image/png' })
}
