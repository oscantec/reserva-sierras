import { DEFAULT_CONFIG } from '../utils/config'

const wa = `https://wa.me/${DEFAULT_CONFIG.whatsappNumber}?text=${encodeURIComponent('Hola Marcela, estoy en la casa y necesito ayuda con ')}`

export default function HouseHelp() {
    return (
        <aside className="househelp">
            <div>
                <h2>¿Necesitas ayuda en la casa?</h2>
                <p>Escríbele a Marcela. La clave del internet está en el mensaje que te enviamos antes de llegar.</p>
            </div>
            <a className="arrival__cta arrival__cta--main" href={wa} target="_blank" rel="noopener noreferrer"><span className="material-symbols-outlined" aria-hidden="true">chat</span>Escribir por WhatsApp</a>
        </aside>
    )
}
