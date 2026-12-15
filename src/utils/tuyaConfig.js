// Estado de Tuya desde la config pública: las credenciales viven solo en el servidor.
export async function getTuyaCredentials() {
    try {
        const response = await fetch('/api/config')
        const config = await response.json()
        const tuyaData = config.tuyaConfig || {}
        const status = config.secretsStatus || {}
        return {
            clientId: status.tuyaAccessId ? 'configurado' : '',
            clientSecret: status.tuyaAccessSecret ? 'configurado' : '',
            deviceIdAbajo: tuyaData.zonaBaja?.deviceId || config.tuyaDeviceIdAbajo || '',
            deviceIdArriba: tuyaData.zonaAlta?.deviceId || config.tuyaDeviceIdArriba || '',
            deviceIdCasa: tuyaData.zonaCasa?.deviceId || config.tuyaDeviceIdCasa || ''
        }
    } catch (error) {
        console.error('Error loading Tuya status:', error)
        return null
    }
}
