import { useState } from 'react'
import Visor from '../../diseno/Visor'
import { tablaStore } from '../../diseno/guardar'
import { supabase } from '../../utils/supabaseClient'

export default function Presupuesto() {
    const [s] = useState(() => ['proyectos', 'ajustes'].map(n => tablaStore(supabase, n)))
    return <Visor proyectos={s[0]} ajustes={s[1]} />
}
