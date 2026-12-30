import { useState, useEffect, Suspense } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import nextLogo from '../../images/NextLogo.png'
import logoBrand from '../../images/Logo.webp'
import NavigationDrawer from '../../components/NavigationDrawer'
import { CargaPanel } from '../../components/PageLoader'

export default function AdminLayout() {
    const location = useLocation()
    const navigate = useNavigate()
    const { logout } = useAuth()
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [adminLogoHeight, setAdminLogoHeight] = useState(24)

    useEffect(() => { setMobileMenuOpen(false) }, [location.pathname])

    useEffect(() => {
        const loadConfig = async () => {
            try {
                // Try API first
                const response = await fetch('/api/config')
                if (response.ok) {
                    const data = await response.json()
                    if (data.inicioContent?.footer?.adminLogoHeight) {
                        setAdminLogoHeight(data.inicioContent.footer.adminLogoHeight)
                        return
                    }
                }

                // Fallback to localStorage
                const saved = localStorage.getItem('casacampestre_config')
                if (saved) {
                    const data = JSON.parse(saved)
                    if (data.inicioContent?.footer?.adminLogoHeight) {
                        setAdminLogoHeight(data.inicioContent.footer.adminLogoHeight)
                    }
                }
            } catch (e) {
                console.log('Error loading admin logo height')
            }
        }
        loadConfig()
    }, [])

    const handleLogout = () => {
        logout()
        navigate('/admin/login')
    }

    const currentPath = location.pathname.replace(/\/+$/, '') || '/'
    const isActive = (path) => {
        if (path === '/') return currentPath === '/'
        if (path === '/admin') return currentPath === '/admin'
        if (path === '/admin/agua/stats') return currentPath.startsWith('/admin/agua')
        return currentPath.startsWith(path)
    }

    const navItems = [
        { path: '/admin', label: 'Dashboard', icon: 'dashboard' },
        { path: '/admin/calendario', label: 'Calendario', icon: 'calendar_month' },
        { path: '/admin/conexiones', label: 'Conexiones', icon: 'sync' },
        { path: '/admin/base-datos', label: 'Base de Datos', icon: 'database' },
        { path: '/admin/tarifas', label: 'Tarifas', icon: 'sell' },
        { path: '/admin/contenido', label: 'Contenido', icon: 'edit_note' },
        { path: '/admin/diseno-nuevo', label: 'Diseño Nuevo', icon: 'view_in_ar' },
        { path: '/admin/presupuesto', label: 'Presupuesto', icon: 'request_quote' },
        { path: '/admin/seguridad', label: 'Seguridad', icon: 'shield' },
        { path: '/admin/agua/stats', label: 'Agua', icon: 'water_drop' }
    ]

    // Mobile bottom navigation items - includes home to exit admin
    const mobileNavItems = [
        { path: '/', label: 'Inicio', icon: 'home' },
        { path: '/admin', label: 'Dashboard', icon: 'dashboard' },
        { path: '/admin/calendario', label: 'Calendario', icon: 'calendar_month' },
        { path: '/admin/agua/stats', label: 'Agua', icon: 'water_drop' },
        { path: '/admin/conexiones', label: 'Conexiones', icon: 'sync' },
        { path: '/admin/base-datos', label: 'Base Datos', icon: 'database' },
        { path: '/admin/tarifas', label: 'Tarifas', icon: 'sell' },
        { path: '/admin/contenido', label: 'Contenido', icon: 'edit_note' },
        { path: '/admin/diseno-nuevo', label: 'Diseño Nuevo', icon: 'view_in_ar' },
        { path: '/admin/presupuesto', label: 'Presupuesto', icon: 'request_quote' },
        { path: '/admin/seguridad', label: 'Seguridad', icon: 'shield' },
    ]

    return (
        <div className="admin-shell flex h-screen overflow-hidden bg-background-light dark:bg-background-dark">
            {/* Desktop Sidebar */}
            <aside className="admin-sidebar w-64 flex-shrink-0 border-r border-border-card dark:border-border-card-dark bg-surface-card dark:bg-surface-card-dark hidden lg:flex flex-col justify-between">
                <div className="flex flex-col min-h-0 h-full p-4 overflow-y-auto">
                    <a href="/" className="admin-brand flex items-center gap-3 mb-8 px-2 mt-2" aria-label="Reserva de las Sierras, Inicio">
                        <img src={logoBrand} alt="Reserva de las Sierras" width="104" height="46" />
                    </a>

                    <nav className="flex flex-col gap-1 flex-1" aria-label="Administración">
                        {navItems.map((item) => (
                            item.submenu ? (
                                // Item with submenu
                                <div key={item.label}>
                                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-main-light dark:text-text-main-dark">
                                        <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark">
                                            {item.icon}
                                        </span>
                                        <span className="text-sm font-medium">{item.label}</span>
                                    </div>
                                    <div className="ml-6 mt-1 space-y-1">
                                        {item.submenu.map((subitem) => (
                                            <Link
                                                key={subitem.path}
                                                to={subitem.path}
                                                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-sm ${isActive(subitem.path)
                                                    ? 'bg-icon-bg-primary text-icon-color font-semibold'
                                                    : 'text-text-muted hover:bg-background-light dark:hover:bg-background-dark/50'
                                                    }`}
                                            >
                                                <span className={`material-symbols-outlined text-lg ${isActive(subitem.path) ? 'filled-icon' : ''}`}>
                                                    {subitem.icon}
                                                </span>
                                                <span>{subitem.label}</span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                // Regular item
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    aria-current={isActive(item.path) ? 'page' : undefined}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${isActive(item.path)
                                        ? 'bg-icon-bg-primary text-icon-color'
                                        : 'text-text-main-light dark:text-text-main-dark hover:bg-background-light dark:hover:bg-background-dark/50'
                                        }`}
                                >
                                    <span className={`material-symbols-outlined ${isActive(item.path) ? 'filled-icon' : 'text-text-secondary-light dark:text-text-secondary-dark'}`}>
                                        {item.icon}
                                    </span>
                                    <span className={`text-sm ${isActive(item.path) ? 'font-semibold' : 'font-medium'}`}>{item.label}</span>
                                </Link>
                            )
                        ))}

                        <div className="border-t border-border-card dark:border-border-card-dark my-4"></div>

                        {/* Links to public pages */}
                        <p className="px-3 text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Páginas</p>
                        <a href="/" className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-main-light dark:text-text-main-dark hover:bg-background-light dark:hover:bg-background-dark/50 transition-all">
                            <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark text-xl">home</span>
                            <span className="text-sm font-medium">Inicio</span>
                        </a>
                        <Link to="/galeria" className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-main-light dark:text-text-main-dark hover:bg-background-light dark:hover:bg-background-dark/50 transition-all">
                            <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark text-xl">photo_library</span>
                            <span className="text-sm font-medium">Galería</span>
                        </Link>
                        <Link to="/reservas" className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-main-light dark:text-text-main-dark hover:bg-background-light dark:hover:bg-background-dark/50 transition-all">
                            <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark text-xl">calendar_month</span>
                            <span className="text-sm font-medium">Reservas</span>
                        </Link>
                        <Link to="/registro" className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-main-light dark:text-text-main-dark hover:bg-background-light dark:hover:bg-background-dark/50 transition-all">
                            <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark text-xl">how_to_reg</span>
                            <span className="text-sm font-medium">Registro</span>
                        </Link>
                        <Link to="/guia" className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-main-light dark:text-text-main-dark hover:bg-background-light dark:hover:bg-background-dark/50 transition-all">
                            <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark text-xl">menu_book</span>
                            <span className="text-sm font-medium">Guía</span>
                        </Link>

                        <div className="border-t border-border-card dark:border-border-card-dark my-4"></div>

                        {/* Logout Button */}
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all w-full"
                        >
                            <span className="material-symbols-outlined text-xl">logout</span>
                            <span className="text-sm font-medium">Cerrar Sesión</span>
                        </button>
                        <div className="admin-powered">
                            <span>Powered by</span>
                            <span className="admin-powered__pill"><img src={nextLogo} alt="NextCan" width="80" height="24" /></span>
                        </div>
                    </nav>
                </div>
            </aside>

            {/* Main content - with bottom padding for mobile nav */}
            <main className="admin-workspace flex-1 flex flex-col min-w-0 h-full overflow-x-hidden overflow-y-auto relative pb-16 lg:pb-0">
                <header className="admin-topbar">
                    <div className="flex items-center gap-3 min-w-0">
                        <span className="material-symbols-outlined text-primary" aria-hidden="true">{navItems.find(item => isActive(item.path))?.icon || 'water_drop'}</span>
                        <span className="font-semibold truncate">{navItems.find(item => isActive(item.path))?.label || 'Agua'}</span>
                    </div>
                    <a href="/" className="flex items-center gap-2 text-sm text-text-muted">
                        <span className="hidden sm:inline">Reserva de las Sierras</span>
                        <span className="material-symbols-outlined" aria-hidden="true">home</span>
                        <span className="sr-only">Inicio</span>
                    </a>
                </header>
                <Suspense fallback={<CargaPanel />}><Outlet /></Suspense>
            </main>

            {/* Mobile Bottom Navigation - Compact */}
            <nav aria-label="Accesos de administración" className="admin-mobile-nav lg:hidden fixed bottom-0 left-0 right-0 bg-surface-card dark:bg-surface-card-dark border-t border-border-card dark:border-border-card-dark z-50">
                <div className="flex justify-around items-center h-16">
                    {mobileNavItems.slice(0, 4).map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            aria-current={isActive(item.path) ? 'page' : undefined}
                            className={`flex flex-col items-center justify-center flex-1 h-full py-0.5 transition-colors ${isActive(item.path)
                                ? 'text-primary'
                                : 'text-text-muted dark:text-text-muted'
                                }`}
                        >
                            <span className={`material-symbols-outlined text-lg ${isActive(item.path) ? 'filled-icon' : ''}`}>
                                {item.icon}
                            </span>
                            <span className="text-xs font-medium leading-tight">{item.label}</span>
                        </Link>
                    ))}
                    <button type="button" onClick={() => setMobileMenuOpen(true)} aria-expanded={mobileMenuOpen} aria-haspopup="dialog" className="flex flex-col items-center justify-center flex-1 h-full gap-1 text-text-muted">
                        <span className="material-symbols-outlined" aria-hidden="true">menu</span>
                        <span className="text-xs font-medium">Menú</span>
                    </button>
                </div>
            </nav>
            <NavigationDrawer open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} title="Panel Admin">
                <img src={nextLogo} alt="NextLogo" style={{ height: `${adminLogoHeight}px` }} className="w-auto object-contain mb-6" />
                <nav className="drawer-links" aria-label="Menú de administración">
                    {mobileNavItems.map(item => (
                        <Link key={item.path} to={item.path} onClick={() => setMobileMenuOpen(false)} aria-current={isActive(item.path) ? 'page' : undefined}>
                            <span className="material-symbols-outlined" aria-hidden="true">{item.icon}</span>{item.label}
                        </Link>
                    ))}
                    <button type="button" onClick={handleLogout}>
                        <span className="material-symbols-outlined" aria-hidden="true">logout</span>Cerrar Sesión
                    </button>
                </nav>
            </NavigationDrawer>
        </div>
    )
}
