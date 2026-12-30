/**
 * PageLoader - Componente de carga para Code Splitting
 * Muestra un spinner mientras se cargan las páginas lazy-loaded
 */

import logoBrand from '../images/Logo.webp'

// El fondo sigue el color oscuro del sitio (Admin > Contenido > Colores)
export default function PageLoader({ texto = 'Cargando…' }) {
    return (
        <div className="sierra-carga" role="status">
            <img src={logoBrand} alt="" width="136" height="60" />
            <i aria-hidden="true" />
            <p>{texto}</p>
        </div>
    )
}

// Dentro del panel: el menú se queda y solo espera el contenido
export function CargaPanel() {
    return <div className="sierra-carga sierra-carga--panel" role="status"><i aria-hidden="true" /><p>Cargando…</p></div>
}

/**
 * ErrorBoundary para errores de carga de chunks
 */
export function ChunkErrorFallback({ error, resetErrorBoundary }) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
                <span className="material-symbols-outlined text-6xl text-red-500 mb-4">error</span>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Error al cargar la página</h2>
                <p className="text-gray-600 mb-6">
                    {error?.message || 'Hubo un problema al cargar esta sección.'}
                </p>
                <div className="flex gap-3 justify-center">
                    <button
                        onClick={() => window.location.reload()}
                        className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                        Recargar página
                    </button>
                    <button
                        onClick={resetErrorBoundary}
                        className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Intentar de nuevo
                    </button>
                </div>
            </div>
        </div>
    )
}
