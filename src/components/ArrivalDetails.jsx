import { useEffect, useState } from 'react'
import { DEFAULT_CONFIG } from '../utils/config'

const DISTANCIAS = [
    ['directions_car', 'De la vía pavimentada al parqueadero', '100 m'],
    ['directions_walk', 'Del parqueadero a la casa, a pie. Tiene escalones y sube unos 15 m', '90 m'],
    ['warning', 'Del parqueadero a la casa, en carro. No lo recomendamos', '95 m'],
]

// Lo que complementa el recorrido 3D: mapa, distancias y cómo llegar en bus
export default function ArrivalDetails() {
    const [loc, setLoc] = useState(DEFAULT_CONFIG.inicioContent.location)
    useEffect(() => {
        fetch('/api/config').then(r => (r.ok ? r.json() : null)).then(c => { if (c?.inicioContent?.location) setLoc(p => ({ ...p, ...c.inicioContent.location })) }).catch(() => {})
    }, [])
    return (
        <section className="details" aria-label="Mapa, distancias y bus">
            <div className="details__map">
                <iframe src={loc.mapUrl} title="Mapa de la Reserva" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade"></iframe>
                <a className="arrival__cta" href={loc.mapsUrl} target="_blank" rel="noopener noreferrer"><span className="material-symbols-outlined" aria-hidden="true">location_on</span>Abrir en Google Maps</a>
            </div>
            <div className="details__card">
                <h2>Distancias</h2>
                <ul className="details__dist">
                    {DISTANCIAS.map(([icon, text, m]) => <li key={text}><span className="material-symbols-outlined" aria-hidden="true">{icon}</span><span>{text}</span><strong>{m}</strong></li>)}
                </ul>
                <details>
                    <summary><span className="material-symbols-outlined" aria-hidden="true">directions_bus</span>¿Vienes en bus?</summary>
                    <ol>{(loc.stepsBus || []).map(s => <li key={s.title}><strong>{s.title}</strong><span>{s.desc}</span></li>)}</ol>
                </details>
            </div>
        </section>
    )
}
