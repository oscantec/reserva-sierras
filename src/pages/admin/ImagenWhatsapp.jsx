import { useEffect, useRef, useState } from 'react'
import { imagenReservas } from '../../utils/imagenReservas'

const Icono = ({ children }) => <span className="material-symbols-outlined" aria-hidden="true">{children}</span>

// Botón que vuelve a leer la hoja, arma la imagen y la deja lista para enviar
export default function ImagenWhatsapp({ actualizar }) {
    const caja = useRef(null), [foto, setFoto] = useState(null), [aviso, setAviso] = useState('')
    useEffect(() => () => { if (foto) URL.revokeObjectURL(foto.url) }, [foto])
    const abrir = async () => {
        setFoto(null); setAviso('Leyendo las reservas…'); caja.current.showModal()
        try { const archivo = await imagenReservas(await actualizar()); setFoto({ archivo, url: URL.createObjectURL(archivo) }); setAviso('') }
        catch (e) { console.error(e); setAviso('No se pudo leer la hoja de reservas. Cierra e intenta de nuevo.') }
    }
    const comparte = foto && navigator.canShare?.({ files: [foto.archivo] })
    const compartir = async () => { try { await navigator.share({ files: [foto.archivo] }) } catch (e) { if (e.name !== 'AbortError') setAviso('No se pudo compartir. Usa Copiar o Descargar.') } }
    const copiar = async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': foto.archivo })]); setAviso('Imagen copiada. Pégala en el chat de WhatsApp.') } catch { setAviso('Este navegador no deja copiar la imagen. Usa Descargar.') } }
    return <>
        <button type="button" className="tb-boton" onClick={abrir}><Icono>image</Icono>Imagen para WhatsApp</button>
        <dialog ref={caja} className="tb-dialogo" aria-label="Imagen para WhatsApp" onClick={e => e.target === caja.current && caja.current.close()}>
            <div>
                <header><h2>Imagen para WhatsApp</h2><button type="button" className="tb-redondo" aria-label="Cerrar" onClick={() => caja.current.close()}><Icono>close</Icono></button></header>
                {foto && <img src={foto.url} alt="Tabla de próximas reservas: huésped, teléfono, llegada, salida, noches y personas" />}
                {aviso && <p role="status">{aviso}</p>}
                {foto && <footer>
                    {comparte && <button type="button" className="tb-boton es-fuerte" onClick={compartir}><Icono>share</Icono>Enviar</button>}
                    <button type="button" className={'tb-boton' + (comparte ? '' : ' es-fuerte')} onClick={copiar}><Icono>content_copy</Icono>Copiar</button>
                    <a className="tb-boton" href={foto.url} download={foto.archivo.name}><Icono>download</Icono>Descargar</a>
                </footer>}
            </div>
        </dialog>
    </>
}
