import { terraza, acabado } from './terraza'
import { soporte, techoPiscina } from './piscina'
import { via } from './via'
import { portada } from './portada'
import { traslado } from './traslado'
import { lindero } from './lindero'
import { malla } from './malla'
import { caja, techoCaja } from './caja'
import { tanque, tapaTanque } from './tanque'
import { publica } from './publica'
import { cabana, cabanaTecho } from './cabana'
import { empalmeGeo, empalmeHuella } from './empalme'
import { pergola, marco, cubierta } from './pergola'

// Capas dibujadas sobre la copia del 3D. Cada una es de una obra; "opcion" dice con cuál botón se ve.
export const CAMBIOS = [
    { id: 'empalme3', obra: 'empalme', opcion: 'geo', hacer: empalmeGeo }, { id: 'huella', obra: 'huella', hacer: empalmeHuella }, { id: 'publica', obra: 'publica', hacer: publica },
    { id: 'via', obra: 'via', hacer: via }, { id: 'portada', obra: 'portada', hacer: portada }, { id: 'traslado', obra: 'traslado', hacer: traslado }, { id: 'lindero', obra: 'lindero', hacer: lindero }, { id: 'malla', obra: 'malla', hacer: malla }, { id: 'caja', obra: 'caja', hacer: caja }, { id: 'cajaT', obra: 'caja', opcion: 'completa', hacer: techoCaja }, { id: 'tanque', obra: 'tanque', hacer: tanque }, { id: 'tanqueT', obra: 'tanque', opcion: 'completa', hacer: tapaTanque }, { id: 'cabana', obra: 'cabana', hacer: cabana }, { id: 'cabanaT', obra: 'cabana', opcion: 'completa', hacer: cabanaTecho },
    { id: 'acero', obra: 'terraza', hacer: terraza }, { id: 'acabado', obra: 'terraza', opcion: 'completa', hacer: acabado },
    { id: 'pergola', obra: 'pergola', hacer: pergola }, { id: 'marco', obra: 'pergola', opcion: 'completa', hacer: marco }, { id: 'cubierta', obra: 'pergola', opcion: 'completa', hacer: cubierta },
    { id: 'piscina', obra: 'piscina', hacer: soporte }, { id: 'piscinaT', obra: 'piscina', opcion: 'completa', hacer: techoPiscina },
]
