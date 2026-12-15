import { useState, useEffect } from 'react'
import { authFetch } from '../../utils/authFetch'

/**
 * Componente para configurar dimensiones de tanques y credenciales API de Tuya
 */
export default function AdminWaterConfig() {
    // Estado para configuración de Tuya API (precargado con tus datos)
    const [tuyaConfig, setTuyaConfig] = useState({
        clientId: '',
        clientSecret: '',
        zonaBaja: { deviceId: 'ebd09863004e52db0ehcrq' },  // Tanque Abajo
        zonaAlta: { deviceId: 'ebc4697fd7293917feksfa' },  // Tanque Arriba
        zonaCasa: { deviceId: 'eb04c0fcf71d11da80m8rm' }   // Tanque Casa
    })

    // Estado para configuración de tanques (con alturas reales de liquid_depth_max)
    const [tankConfigs, setTankConfigs] = useState({
        zonaBaja: {
            name: 'Tanque Abajo',
            type: 'conic',
            tankCount: 3,
            height: 155,       // REAL: 155 cm
            topRadius: 70.25,  // REAL: 70.25 cm
            bottomRadius: 57.25 // REAL: 57.25 cm
        },
        zonaAlta: {
            name: 'Tanque Arriba',
            type: 'conic',
            tankCount: 2,
            height: 155,       // REAL: 155 cm
            topRadius: 70.25,  // REAL: 70.25 cm
            bottomRadius: 57.25 // REAL: 57.25 cm
        },
        zonaCasa: {
            name: 'Zona Casa - Tanque Casa',
            type: 'cubic',
            tankCount: 1,
            height: 140,    // REAL: 140 cm
            length: 280,    // REAL: 280 cm
            width: 240      // REAL: 240 cm
        }
    })

    // Estado para configuración de alertas
    const [alertConfig, setAlertConfig] = useState({
        criticalThreshold: 20, // Porcentaje crítico
        warningThreshold: 40   // Porcentaje de advertencia
    })

    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [secretsStatus, setSecretsStatus] = useState({})

    // Cargar configuración desde API (Supabase) primero
    useEffect(() => {
        const loadConfig = async () => {
            try {
                // 1. Intentar cargar desde API (Supabase)
                const response = await fetch('/api/config')
                if (response.ok) {
                    const data = await response.json()

                    // Credenciales: solo sabemos si están guardadas (viven en el servidor)
                    setSecretsStatus(data.secretsStatus || {})
                    {
                        setTuyaConfig(prev => ({
                            ...prev,
                            zonaBaja: { deviceId: data.tuyaDeviceIdAbajo || prev.zonaBaja.deviceId },
                            zonaAlta: { deviceId: data.tuyaDeviceIdArriba || prev.zonaAlta.deviceId },
                            zonaCasa: { deviceId: data.tuyaDeviceIdCasa || prev.zonaCasa.deviceId }
                        }))
                    }

                    // Cargar configuración de tanques
                    if (data.tankConfigs) {
                        setTankConfigs(prev => ({ ...prev, ...data.tankConfigs }))
                    }

                    // Cargar configuración de alertas
                    if (data.alertConfig) {
                        setAlertConfig(prev => ({ ...prev, ...data.alertConfig }))
                    }

                    console.log('✅ Config de agua cargada desde Supabase')
                    return
                }
            } catch (error) {
                console.warn('No se pudo cargar config desde API:', error)
            }

            // 2. Fallback: usar valores por defecto (ya están en el estado inicial)
            console.log('⚠️ Usando configuración por defecto')
        }
        loadConfig()
    }, [])

    // Guardar configuración en Supabase (sin localStorage)
    const saveConfig = async () => {
        setSaving(true)
        const newConfig = {
            tuyaConfig,
            tankConfigs,
            alertConfig,
            lastUpdated: new Date().toISOString()
        }

        // Guardar en Supabase
        try {
            const response = await authFetch('/api/save-water-config', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newConfig)
            })
            if (!response.ok) throw new Error('respuesta ' + response.status)
            if (tuyaConfig.clientId || tuyaConfig.clientSecret) {
                setSecretsStatus(prev => ({ ...prev, tuyaAccessId: prev.tuyaAccessId || !!tuyaConfig.clientId, tuyaAccessSecret: prev.tuyaAccessSecret || !!tuyaConfig.clientSecret }))
                setTuyaConfig(prev => ({ ...prev, clientId: '', clientSecret: '' }))
            }
        } catch (error) {
            console.error('Error syncing config to server:', error)
            alert('⚠️ No se pudo guardar. Verifica que tu sesión de administrador siga activa.')
            setSaving(false)
            return
        }

        setSaving(false)
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
    }

    // Actualizar configuración de Tuya
    const updateTuyaConfig = (field, value) => {
        setTuyaConfig(prev => ({ ...prev, [field]: value }))
    }

    const updateZoneDevice = (zone, deviceId) => {
        setTuyaConfig(prev => ({
            ...prev,
            [zone]: { deviceId }
        }))
    }

    // Actualizar configuración de tanques
    const updateTankConfig = (zone, field, value) => {
        setTankConfigs(prev => ({
            ...prev,
            [zone]: {
                ...prev[zone],
                [field]: parseFloat(value) || value
            }
        }))
    }

    return (
        <div className="min-h-screen bg-page-bg-admin p-3 md:p-8 pb-24 md:pb-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-text-title mb-2">
                        Configuración de Monitoreo de Agua
                    </h1>
                    <p className="text-text-muted">
                        Configura las dimensiones de los tanques y las credenciales de API de Tuya
                    </p>
                </div>

                {/* Sección de Credenciales Tuya API */}
                <section className="bg-surface-card rounded-2xl shadow-lg p-6 mb-6 border border-border-card">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="material-symbols-outlined text-3xl text-icon-color">cloud</span>
                        <h2 className="text-xl font-bold text-text-title">Credenciales API Tuya</h2>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-text-main mb-2">
                                Access ID (Client ID)
                            </label>
                            <input
                                type="text"
                                value={tuyaConfig.clientId}
                                onChange={(e) => updateTuyaConfig('clientId', e.target.value)}
                                className="w-full px-4 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                placeholder={secretsStatus.tuyaAccessId ? "✓ Guardado de forma segura. Escribe solo para reemplazarlo" : "Ingresa tu Client ID de Tuya"}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-main mb-2">
                                Access Secret (Client Secret)
                            </label>
                            <input
                                type="password"
                                value={tuyaConfig.clientSecret}
                                onChange={(e) => updateTuyaConfig('clientSecret', e.target.value)}
                                className="w-full px-4 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                placeholder={secretsStatus.tuyaAccessSecret ? "✓ Guardado de forma segura. Escribe solo para reemplazarlo" : "Ingresa tu Client Secret de Tuya"}
                            />
                        </div>
                    </div>

                    <div className="bg-surface-section rounded-lg p-4">
                        <h3 className="font-semibold text-text-title mb-3">Device IDs por Zona</h3>
                        <div className="grid md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Zona Baja
                                </label>
                                <input
                                    type="text"
                                    value={tuyaConfig.zonaBaja.deviceId}
                                    onChange={(e) => updateZoneDevice('zonaBaja', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary text-sm"
                                    placeholder="Device ID Zona Baja"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Zona Alta
                                </label>
                                <input
                                    type="text"
                                    value={tuyaConfig.zonaAlta.deviceId}
                                    onChange={(e) => updateZoneDevice('zonaAlta', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary text-sm"
                                    placeholder="Device ID Zona Alta"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Zona Casa
                                </label>
                                <input
                                    type="text"
                                    value={tuyaConfig.zonaCasa.deviceId}
                                    onChange={(e) => updateZoneDevice('zonaCasa', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary text-sm"
                                    placeholder="Device ID Zona Casa"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Sección de Configuración de Tanques */}
                <section className="bg-surface-card rounded-2xl shadow-lg p-6 mb-6 border border-border-card">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="material-symbols-outlined text-3xl text-icon-color">water_drop</span>
                        <h2 className="text-xl font-bold text-text-title">Dimensiones de Tanques</h2>
                    </div>

                    {/* Zona Baja */}
                    <div className="mb-6 p-4 bg-surface-section rounded-lg">
                        <h3 className="font-semibold text-text-title mb-3 flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">water</span>
                            {tankConfigs.zonaBaja.name}
                        </h3>
                        <div className="grid md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Cantidad de Tanques
                                </label>
                                <input
                                    type="number"
                                    value={tankConfigs.zonaBaja.tankCount}
                                    onChange={(e) => updateTankConfig('zonaBaja', 'tankCount', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                    min="1"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Altura Total (cm)
                                </label>
                                <input
                                    type="number"
                                    value={tankConfigs.zonaBaja.height}
                                    onChange={(e) => updateTankConfig('zonaBaja', 'height', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                    step="0.1"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Radio Superior (cm)
                                </label>
                                <input
                                    type="number"
                                    value={tankConfigs.zonaBaja.topRadius}
                                    onChange={(e) => updateTankConfig('zonaBaja', 'topRadius', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                    step="0.1"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Radio Inferior (cm)
                                </label>
                                <input
                                    type="number"
                                    value={tankConfigs.zonaBaja.bottomRadius}
                                    onChange={(e) => updateTankConfig('zonaBaja', 'bottomRadius', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                    step="0.1"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Zona Alta */}
                    <div className="mb-6 p-4 bg-surface-section rounded-lg">
                        <h3 className="font-semibold text-text-title mb-3 flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">water</span>
                            {tankConfigs.zonaAlta.name}
                        </h3>
                        <div className="grid md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Cantidad de Tanques
                                </label>
                                <input
                                    type="number"
                                    value={tankConfigs.zonaAlta.tankCount}
                                    onChange={(e) => updateTankConfig('zonaAlta', 'tankCount', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                    min="1"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Altura Total (cm)
                                </label>
                                <input
                                    type="number"
                                    value={tankConfigs.zonaAlta.height}
                                    onChange={(e) => updateTankConfig('zonaAlta', 'height', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                    step="0.1"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Radio Superior (cm)
                                </label>
                                <input
                                    type="number"
                                    value={tankConfigs.zonaAlta.topRadius}
                                    onChange={(e) => updateTankConfig('zonaAlta', 'topRadius', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                    step="0.1"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Radio Inferior (cm)
                                </label>
                                <input
                                    type="number"
                                    value={tankConfigs.zonaAlta.bottomRadius}
                                    onChange={(e) => updateTankConfig('zonaAlta', 'bottomRadius', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                    step="0.1"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Zona Casa */}
                    <div className="mb-4 p-4 bg-surface-section rounded-lg">
                        <h3 className="font-semibold text-text-title mb-3 flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">home</span>
                            {tankConfigs.zonaCasa.name}
                        </h3>
                        <div className="grid md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Cantidad de Tanques
                                </label>
                                <input
                                    type="number"
                                    value={tankConfigs.zonaCasa.tankCount}
                                    onChange={(e) => updateTankConfig('zonaCasa', 'tankCount', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                    min="1"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Altura Total (cm)
                                </label>
                                <input
                                    type="number"
                                    value={tankConfigs.zonaCasa.height}
                                    onChange={(e) => updateTankConfig('zonaCasa', 'height', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                    step="0.1"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Largo (cm)
                                </label>
                                <input
                                    type="number"
                                    value={tankConfigs.zonaCasa.length}
                                    onChange={(e) => updateTankConfig('zonaCasa', 'length', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                    step="0.1"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-main mb-2">
                                    Ancho (cm)
                                </label>
                                <input
                                    type="number"
                                    value={tankConfigs.zonaCasa.width}
                                    onChange={(e) => updateTankConfig('zonaCasa', 'width', e.target.value)}
                                    className="w-full px-3 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                    step="0.1"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Sección de Alertas */}
                <section className="bg-surface-card rounded-2xl shadow-lg p-6 mb-6 border border-border-card">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="material-symbols-outlined text-3xl text-icon-color">notifications</span>
                        <h2 className="text-xl font-bold text-text-title">Configuración de Alertas</h2>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-text-main mb-2">
                                Umbral Crítico (%)
                            </label>
                            <input
                                type="number"
                                value={alertConfig.criticalThreshold}
                                onChange={(e) => setAlertConfig(prev => ({ ...prev, criticalThreshold: parseFloat(e.target.value) }))}
                                className="w-full px-4 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                min="0"
                                max="100"
                            />
                            <p className="text-xs text-text-muted mt-1">
                                El sistema marcará en rojo cuando esté por debajo de este porcentaje
                            </p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-main mb-2">
                                Umbral de Advertencia (%)
                            </label>
                            <input
                                type="number"
                                value={alertConfig.warningThreshold}
                                onChange={(e) => setAlertConfig(prev => ({ ...prev, warningThreshold: parseFloat(e.target.value) }))}
                                className="w-full px-4 py-2 border border-border-card rounded-lg focus:ring-2 focus:ring-primary"
                                min="0"
                                max="100"
                            />
                            <p className="text-xs text-text-muted mt-1">
                                El sistema marcará en amarillo cuando esté por debajo de este porcentaje
                            </p>
                        </div>
                    </div>
                </section>

                {/* Botón de Guardar - Fijo en móvil, normal en desktop */}
                <div className="fixed md:relative bottom-0 left-0 right-0 md:bottom-auto md:left-auto md:right-auto bg-white md:bg-transparent p-4 md:p-0 border-t md:border-t-0 border-border-card md:border-none shadow-lg md:shadow-none z-50 flex justify-center md:justify-end">
                    <button
                        onClick={saveConfig}
                        disabled={saving}
                        className="w-full md:w-auto px-8 py-3 bg-btn-primary hover:bg-btn-primary-hover text-white font-semibold rounded-lg shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {saving ? (
                            <>
                                <span className="material-symbols-outlined animate-spin">refresh</span>
                                Guardando...
                            </>
                        ) : saved ? (
                            <>
                                <span className="material-symbols-outlined">check</span>
                                Guardado
                            </>
                        ) : (
                            <>
                                <span className="material-symbols-outlined">save</span>
                                Guardar Configuración
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    )
}
