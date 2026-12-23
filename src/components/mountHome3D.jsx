import { createRoot } from 'react-dom/client'
import House3D from './House3D'

export function mount(host) {
    host.replaceChildren()
    createRoot(host).render(<House3D start="lote" embedded home onOpenSpace={(id, i) => { window.location.href = `/galeria?espacio=${id}&foto=${i}` }} />)
}
