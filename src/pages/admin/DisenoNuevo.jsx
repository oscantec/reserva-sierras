import { useState } from 'react'
import Diseno from '../../diseno/DisenoNuevo'
import { tablaStore } from '../../diseno/guardar'
import { supabase } from '../../utils/supabaseClient'

export default function DisenoNuevo() {
    const [s] = useState(() => ['sitios', 'ajustes', 'proyectos'].map(n => tablaStore(supabase, n)))
    return <Diseno store={s[0]} ajustes={s[1]} proyectos={s[2]} />
}
