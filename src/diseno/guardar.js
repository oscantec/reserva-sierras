// Dónde se guardan los sitios marcados y los presupuestos (name: 'sitios' o 'proyectos'). Las dos formas ofrecen lo mismo: watch(aviso, error), save(proyecto), remove(id)
const KEY = 'reserva_diseno_'

export function localStore(name) {
    let data = {}
    try { data = JSON.parse(localStorage.getItem(KEY + name) || '{}') } catch (e) { /* sin guardado */ }
    const keep = () => localStorage.setItem(KEY + name, JSON.stringify(data))
    return {
        where: 'en este navegador',
        watch(cb) { cb(Object.values(data)); return () => {} },
        async save(p) { data[p.id] = p; keep() },
        async remove(id) { delete data[id]; keep() },
    }
}

// Vista previa privada: queda en su base de datos, para que Claude también pueda llenar los presupuestos
export function cloudStore(db, name) {
    const chain = {}, queue = (k, fn) => (chain[k] = (chain[k] || Promise.resolve()).catch(() => {}).then(fn))
    return {
        where: 'en tu página privada',
        watch: (cb, error) => db.collection(name).onSnapshot(s => cb(s.docs.map(d => ({ ...d.data(), id: d.id }))), error),
        save: (p) => queue(p.id, () => { const { id, ...rest } = p; return db.doc(name + '/' + id).set(rest) }),
        remove: (id) => queue(id, () => db.doc(name + '/' + id).delete()),
    }
}

// Página pública, Admin: tabla privada diseno_datos de Supabase. Solo leen y escriben los administradores
export function tablaStore(sb, name) {
    const chain = {}, avisos = new Set(), T = () => sb.from('diseno_datos')
    const leer = async () => { const { data, error } = await T().select('id, data').eq('coleccion', name); if (error) throw error; return data.map(d => ({ ...d.data, id: d.id })) }
    const queue = (k, fn) => (chain[k] = (chain[k] || Promise.resolve()).catch(() => {}).then(async () => { const { error } = await fn(); if (error) throw error; const l = await leer(); avisos.forEach(f => f(l)) }))
    return {
        where: 'en tu página',
        watch(cb, error) { avisos.add(cb); leer().then(l => avisos.has(cb) && cb(l)).catch(e => error?.(e)); return () => avisos.delete(cb) },
        save: (p) => queue(p.id, () => { const { id, ...data } = p; return T().upsert({ coleccion: name, id, data, updated_at: new Date().toISOString() }) }),
        releer: () => { if (avisos.size) leer().then(l => avisos.forEach(f => f(l))).catch(() => {}) },
        remove: (id) => queue(id, () => T().delete().eq('coleccion', name).eq('id', id)),
    }
}
