// Festivos de Colombia, calculados para cualquier año (Ley Emiliani: los móviles pasan al lunes)
const day = (y, m, d) => new Date(y, m - 1, d)
const add = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n)
const monday = (date) => add(date, (8 - date.getDay()) % 7)
const iso = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')

function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3)
    const h = (19 * a + b - d - g + 15) % 30, l = (32 + 2 * e + 2 * (c >> 2) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114
    return day(y, Math.floor(n / 31), (n % 31) + 1)
}

const cache = {}
export function holidaysOf(y) {
    if (cache[y]) return cache[y]
    const p = easter(y)
    return (cache[y] = [
        [day(y, 1, 1), 'Año Nuevo'], [monday(day(y, 1, 6)), 'Día de los Reyes Magos'], [monday(day(y, 3, 19)), 'Día de San José'],
        [add(p, -3), 'Jueves Santo'], [add(p, -2), 'Viernes Santo'], [day(y, 5, 1), 'Día del Trabajo'],
        [add(p, 43), 'Ascensión del Señor'], [add(p, 64), 'Corpus Christi'], [add(p, 71), 'Sagrado Corazón de Jesús'],
        [monday(day(y, 6, 29)), 'San Pedro y San Pablo'], [day(y, 7, 20), 'Día de la Independencia'], [day(y, 8, 7), 'Batalla de Boyacá'],
        [monday(day(y, 8, 15)), 'La Asunción de la Virgen'], [monday(day(y, 10, 12)), 'Día de la Raza'], [monday(day(y, 11, 1)), 'Día de Todos los Santos'],
        [monday(day(y, 11, 11)), 'Independencia de Cartagena'], [day(y, 12, 8), 'Día de la Inmaculada Concepción'], [day(y, 12, 25), 'Navidad'],
    ].map(([d, name]) => ({ date: iso(d), day: d, name })))
}

export const isHoliday = (date) => holidaysOf(date.getFullYear()).find(h => h.date === iso(date)) || null
export const getHolidayName = (date) => isHoliday(date)?.name || null

// Fechas con recargo de un año: puentes, Semana Santa, Navidad y fin de año
export function holidayRates(y, multiplier = 1.4) {
    const p = easter(y), xmas = day(y, 12, 25), sunday = add(xmas, (7 - xmas.getDay()) % 7)
    const list = holidaysOf(y).filter(h => !/Santo$|Navidad|Año Nuevo/.test(h.name)).map(({ day: d, name }) => {
        const w = d.getDay() // lunes: viernes a lunes; martes: lunes y martes; viernes: jueves a domingo; otro día: solo el festivo
        return [name, add(d, w === 1 ? -3 : w === 2 || w === 5 ? -1 : 0), add(d, w === 5 ? 2 : 0)]
    })
    list.push(['Semana Santa', add(p, -7), p], ['Navidad', day(y, 12, 24), sunday <= day(y, 12, 27) ? sunday : xmas], ['Fin de año', day(y, 12, 31), day(y + 1, 1, 1)])
    return list.sort((a, b) => a[1] - b[1]).map(([label, a, b]) => ({ label: `${label} ${y}`, startDate: iso(a), endDate: iso(b), multiplier }))
}
