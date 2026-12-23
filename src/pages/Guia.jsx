import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import RulesSection from '../components/RulesSection'
import WaterConservationSection from '../components/WaterConservationSection'
import AntesDePartirSection from '../components/AntesDePartirSection'
import ZonasHumedasSection from '../components/ZonasHumedasSection'
import HouseHelp from '../components/HouseHelp'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { DEFAULT_CONFIG } from '../utils/config'
import guideHeroImage from '../images/Exterior 2.webp'

const TEMAS = [['normas', 'gavel', 'Normas'], ['agua', 'water_drop', 'Agua'], ['piscina', 'pool', 'Piscina y jacuzzi'], ['salida', 'logout', 'Al salir']]

export default function Guia() {
    const [pageContent, setPageContent] = useState({
        pageTitle: DEFAULT_CONFIG.guiaContent?.pageTitle || 'Guía de la casa',
        pageSubtitle: DEFAULT_CONFIG.guiaContent?.pageSubtitle || 'Lo que necesitas saber mientras estás en la casa y al momento de salir.'
    })

    // Load custom content from API (overrides defaults and localStorage)
    useEffect(() => {
        const loadConfig = async () => {
            // 1. Try API first
            try {
                const response = await fetch('/api/config')
                if (response.ok) {
                    const config = await response.json()
                    if (Object.keys(config).length > 0) {
                        applyConfig(config)
                        localStorage.setItem('casacampestre_config', JSON.stringify(config))
                        return
                    }
                }
            } catch (e) {
                console.log('API not available, using localStorage')
            }

            // 2. Fallback to localStorage
            const saved = localStorage.getItem('casacampestre_config')
            if (saved) {
                applyConfig(JSON.parse(saved))
            }
        }

        const applyConfig = (config) => {
            if (config.guiaContent) {
                setPageContent(prev => ({ ...prev, ...config.guiaContent }))
            }
        }

        loadConfig()
    }, [])

    return (
        <div className="guide-page guide-shell-page flex flex-col min-h-screen bg-premium-cream text-premium-ink font-premium-body">
            <Navbar />

            <main className="guide-main">
                <section className="guide-hero" aria-label="Guía de la casa">
                    <div className="guide-hero__copy">
                        <PageHeader
                            eyebrow="Durante tu estadía"
                            title={pageContent.pageTitle}
                            subtitle={pageContent.pageSubtitle}
                            progress={100}
                            className="guide-page-heading"
                        />
                    </div>
                    <div className="guide-hero__visual">
                        <img src={guideHeroImage} alt="Paisaje de las sierras desde la finca" />
                        <span className="guide-hero__stamp" aria-hidden="true">Reserva de las Sierras</span>
                    </div>
                </section>

                <nav className="guide-topics" aria-label="Temas de la guía">
                    {TEMAS.map(([id, icon, label]) => <a key={id} href={`#${id}`}><span className="material-symbols-outlined" aria-hidden="true">{icon}</span>{label}</a>)}
                </nav>
                <div className="guide-flow">
                    <div id="normas" className="guide-flow__section guide-flow__section--rules"><RulesSection /></div>
                    <div id="agua" className="guide-flow__section guide-flow__section--water"><WaterConservationSection /></div>
                    <div id="piscina" className="guide-flow__section guide-flow__section--wellness"><ZonasHumedasSection /></div>
                    <div id="salida" className="guide-flow__section guide-flow__section--checkout"><AntesDePartirSection /></div>
                    <HouseHelp />
                    <p className="guide-before">¿Todavía no llegas? <Link to="/como-llegar">Mira cómo llegar</Link></p>
                </div>
            </main>

            <Footer />
        </div>
    )
}
