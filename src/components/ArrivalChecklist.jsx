import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DEFAULT_CONFIG } from '../utils/config'

const HOST = 'Marcela'
const KEY = 'rs_llegada'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }

// Lo que el huésped debe hacer antes de salir: escribir a la anfitriona, abrir Waze y leer la guía
export default function ArrivalChecklist() {
    const [info, setInfo] = useState({
        message: DEFAULT_CONFIG.inicioContent?.contactoInicial?.whatsappMessage || `Hola ${HOST}, tengo una reserva y quiero coordinar la llegada.`,
        phone: DEFAULT_CONFIG.whatsappNumber || '573115565483',
        waze: DEFAULT_CONFIG.inicioContent?.location?.wazeUrl || 'https://waze.com/ul/hd2g40b20f',
    })
    const [done, setDone] = useState(read)

    useEffect(() => {
        fetch('/api/config').then(r => (r.ok ? r.json() : null)).then(c => {
            if (!c) return
            setInfo(p => ({ message: c.inicioContent?.contactoInicial?.whatsappMessage || p.message, phone: c.whatsappNumber || p.phone, waze: c.inicioContent?.location?.wazeUrl || p.waze }))
        }).catch(() => { /* sin conexión quedan los datos de siempre */ })
    }, [])

    const mark = (id) => {
        const n = { ...done, [id]: true }
        try { localStorage.setItem(KEY, JSON.stringify(n)) } catch { /* sin almacenamiento */ }
        setDone(n)
    }
    const wa = `https://wa.me/${String(info.phone).replace(/\D/g, '')}?text=${encodeURIComponent(info.message)}`
    const count = ['wa', 'waze', 'guia'].filter(k => done[k]).length
    const badge = (id, n) => <span className={`arrival__num${done[id] ? ' is-done' : ''}`}>{done[id] ? <span className="material-symbols-outlined" aria-label="Listo">check</span> : n}</span>

    return (
        <section className="arrival" aria-label="Antes de llegar">
            <div className="arrival__head">
                <h1>Prepara tu llegada</h1>
                <p>{count === 3 ? '¡Todo listo! Te esperamos en la Reserva.' : 'Haz estas tres cosas antes de salir. El recorrido en 3D está justo abajo.'}</p>
            </div>
            <ol className="arrival__list">
                <li>
                    {badge('wa', 1)}
                    <div className="arrival__body">
                        <h2>Escríbele a {HOST}</h2>
                        <p>Ella coordina contigo la hora de llegada y la entrega de la casa.</p>
                        <a className="arrival__cta arrival__cta--main" href={wa} target="_blank" rel="noopener noreferrer" onClick={() => mark('wa')}><span className="material-symbols-outlined" aria-hidden="true">chat</span>Escribir por WhatsApp</a>
                    </div>
                </li>
                <li>
                    {badge('waze', 2)}
                    <div className="arrival__body">
                        <h2>Guarda la ruta en Waze</h2>
                        <p>Te lleva hasta la entrada. De ahí son unos 100 metros al parqueadero.</p>
                        <a className="arrival__cta arrival__cta--mainze" href={info.waze} target="_blank" rel="noopener noreferrer" onClick={() => mark('waze')}><span className="material-symbols-outlined" aria-hidden="true">navigation</span>Abrir en Waze</a>
                    </div>
                </li>
                <li>
                    {badge('guia', 3)}
                    <div className="arrival__body">
                        <h2>Lee la guía de la casa</h2>
                        <p>Acceso, normas y uso de la piscina, el jacuzzi y la casa.</p>
                        <Link className="arrival__cta" to="/guia" onClick={() => mark('guia')}><span className="material-symbols-outlined" aria-hidden="true">menu_book</span>Ver la guía</Link>
                    </div>
                </li>
            </ol>
        </section>
    )
}
