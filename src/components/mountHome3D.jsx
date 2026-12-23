import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import House3D from './House3D'

export function mount(host) {
    host.replaceChildren()
    flushSync(() => createRoot(host).render(<House3D shot="casa3d" veil="/casa-3d.jpg" embedded home onOpenSpace={(id, i) => { window.location.href = `/galeria?espacio=${id}&foto=${i}` }} />))
}
