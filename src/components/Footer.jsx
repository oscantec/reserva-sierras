import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import logoBrand from '../images/Logo.webp'
import nextLogo from '../images/NextLogo.png'

export default function Footer() {
    const [copyright, setCopyright] = useState('© 2026 Reserva de las Sierras')

    useEffect(() => {
        const apply = (data) => {
            const text = data?.inicioContent?.footer?.copyright
            if (text) setCopyright(text)
        }
        const loadConfig = async () => {
            try {
                const response = await fetch('/api/config')
                if (response.ok) { apply(await response.json()); return }
            } catch (e) { /* sin conexión: usar copia local */ }
            try { apply(JSON.parse(localStorage.getItem('casacampestre_config') || '{}')) } catch (e) { /* sin copia local */ }
        }
        loadConfig()
    }, [])

    return (
        <footer className="sierra-footer">
            <div className="sierra-footer__inner">
                <a href="/" className="sierra-footer__brand" aria-label="Reserva de las Sierras, Inicio">
                    <img src={logoBrand} alt="Reserva de las Sierras" width="104" height="46" loading="lazy" />
                </a>
                <nav className="sierra-footer__nav" aria-label="Navegación del sitio">
                    <a href="/">Inicio</a>
                    <Link to="/reservas">Reservas</Link>
                    <Link to="/registro">Registro</Link>
                    <Link to="/galeria">Galería</Link>
                    <Link to="/como-llegar">Cómo llegar</Link>
                    <Link to="/guia">Guía</Link>
                </nav>
                <div className="sierra-footer__meta">
                    <span>{copyright}</span>
                    <span className="sierra-footer__powered">Desarrollado por <span className="sierra-footer__nc"><img src={nextLogo} alt="NextCan" width="80" height="24" /></span></span>
                </div>
            </div>
        </footer>
    )
}
