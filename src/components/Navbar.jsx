import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import logoBrand from '../images/Logo.webp'
import NavigationDrawer from './NavigationDrawer'

const navLinks = [
    { path: '/', label: 'Inicio', icon: 'home' },
    { path: '/reservas', label: 'Reservas', icon: 'calendar_month' },
    { path: '/registro', label: 'Registro', icon: 'edit_document' },
    { path: '/galeria', label: 'Galería', icon: 'photo_library' },
    { path: '/como-llegar', label: 'Cómo llegar', icon: 'directions' },
    { path: '/guia', label: 'Guía de la casa', icon: 'menu_book' },
]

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
