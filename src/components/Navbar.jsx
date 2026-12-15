import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import logoBrand from '../images/Logo.webp'
import NavigationDrawer from './NavigationDrawer'

const navLinks = [
    { path: '/', label: 'Inicio', icon: 'home' },
    { path: '/reservas', label: 'Reservas', icon: 'calendar_month' },
    { path: '/registro', label: 'Registro', icon: 'edit_document' },
    { path: '/galeria', label: 'Galería', icon: 'photo_library' },
    { path: '/guia', label: 'Guía', icon: 'info' },
]

// Silueta de la sierra que cierra la franja del menú (mismo motivo de la portada).
const RIDGE = 'M0 46 C60 46 90 14 150 14 C210 14 230 38 300 38 C370 38 390 6 470 6 C550 6 570 34 640 34 C710 34 740 18 810 18 C880 18 900 40 980 40 C1060 40 1080 10 1160 10 C1200 10 1200 30 1200 30'

export default function Navbar() {
    const { pathname } = useLocation()
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    useEffect(() => { setIsMenuOpen(false) }, [pathname])

    const renderLink = (link, extra = {}) => link.path === '/'
        ? <a key={link.path} href="/" aria-current={pathname === '/' ? 'page' : undefined} {...extra}>{extra.children || link.label}</a>
        : <Link key={link.path} to={link.path} aria-current={pathname === link.path ? 'page' : undefined} {...extra}>{extra.children || link.label}</Link>

    return (
        <>
            <header className="sierra-nav">
                <div className="sierra-nav__inner">
                    <a href="/" className="sierra-nav__brand" aria-label="Reserva de las Sierras, Inicio">
                        <img src={logoBrand} alt="Reserva de las Sierras" width="104" height="46" />
                    </a>
                    <nav className="sierra-nav__links" aria-label="Navegación principal">
                        {navLinks.map(link => renderLink(link))}
                    </nav>
                    <button type="button" onClick={() => setIsMenuOpen(true)} className="sierra-nav__btn sierra-nav__toggle" aria-label="Abrir menú" aria-expanded={isMenuOpen} aria-haspopup="dialog">
                        <span className="material-symbols-outlined" aria-hidden="true">menu</span>
                    </button>
                    <Link to="/admin" className="sierra-nav__btn" aria-label="Panel Admin">
                        <span className="material-symbols-outlined" aria-hidden="true">key</span>
                    </Link>
                </div>
                <svg className="sierra-nav__ridge" viewBox="0 0 1200 50" preserveAspectRatio="none" aria-hidden="true">
                    <path className="sierra-nav__ridge-fill" d={`${RIDGE} L1200 50 L0 50 Z`} />
                    <path className="sierra-nav__ridge-line" d={RIDGE} />
                </svg>
            </header>
            <NavigationDrawer open={isMenuOpen} onClose={() => setIsMenuOpen(false)}>
                <nav className="drawer-links" aria-label="Navegación móvil">
                    {navLinks.map(link => renderLink(link, {
                        onClick: () => setIsMenuOpen(false),
                        children: <><span className="material-symbols-outlined" aria-hidden="true">{link.icon}</span>{link.label}</>
                    }))}
                    <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="drawer-links__admin">
                        <span className="material-symbols-outlined" aria-hidden="true">key</span>
                        Panel Admin
                    </Link>
                </nav>
            </NavigationDrawer>
        </>
    )
}
