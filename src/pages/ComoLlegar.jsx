import { lazy, Suspense } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ArrivalChecklist from '../components/ArrivalChecklist'
import ArrivalDetails from '../components/ArrivalDetails'
import PaymentSection from '../components/PaymentSection'

const House3D = lazy(() => import('../components/House3D'))

export default function ComoLlegar() {
    return (
        <div className="guide-page guide-shell-page flex flex-col min-h-screen bg-premium-cream text-premium-ink font-premium-body">
            <Navbar />
            <main className="guide-main como-llegar">
                <ArrivalChecklist />
                <Suspense fallback={<div className="house3d house3d--embedded house3d--loading">Cargando el recorrido en 3D…</div>}>
                    <House3D start="llegar" embedded views={['llegar']} />
                </Suspense>
                <div className="guide-flow">
                    <ArrivalDetails />
                    <div className="guide-flow__section guide-flow__section--payment"><PaymentSection /></div>
                </div>
            </main>
            <Footer />
        </div>
    )
}
