// Paleta de la página: gris oscuro #262928, verde #afe051 y naranja #e8581c. Letra: Figtree.
// El panel todavía guarda los verdes y la letra anteriores; aquí se cambian por los nuevos al mostrarlos.
export const LETRA = 'Figtree'
const NUEVO = {
    '#1b4332': '#262928',
    '#2d6a4f': '#3d4240',
    '#214d3a': '#323634',
    '#182c25': '#1b1d1c',
    '#577767': '#5b605c',
    '#111b0e': '#1b1d1c',
    '#e7f0ea': '#eef0ec',
    '#bfd3c5': '#cfd2cd',
    '#f0f6f2': '#f5f6f4',
    '#b7d8c2': '#cfd2cd',
    '#40916c': '#5c8a12',
    '#74c69d': '#afe051',
    '#95d5b2': '#c3ea7a',
    '#b7e4c7': '#d3f09b',
    '#d8f3dc': '#e9f8cc',
    '#f8fcf6': '#f0f1ef',
    '#f8fbf9': '#f8f9f7',
    '#eef4f0': '#f0f1ef',
    '#3a624c': '#3d4240',
}
export const colorNuevo = (c) => (c && NUEVO[String(c).toLowerCase()]) || c
export const coloresNuevos = (colores) => Object.fromEntries(Object.entries(colores).map(([k, v]) => [k, colorNuevo(v)]))
export const letraNueva = (f) => (f === 'Inter' ? LETRA : f)
