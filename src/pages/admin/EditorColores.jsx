import React, { useEffect, useRef, useState } from 'react'

// Los tres colores del sitio, con la página de verdad al lado para verlos en vivo
const TRES = [
    ['verde', 'Color oscuro', 'Hoy es el verde. Menú, fondos, filtro de la foto y pie de página.'],
    ['gris', 'Color claro', 'Hoy es el gris. Fondo de las secciones claras y de las otras páginas.'],
    ['naranja', 'Color de los botones', 'Hoy es el naranja. Botones, íconos y detalles.'],
]
const IDEAS = [
    ['Los de hoy', '#16291f', '#e6ebe3', '#f0913a'], ['Noche y arena', '#14253a', '#f3eee5', '#e0a458'], ['Azul piscina', '#0d3b47', '#eef4f4', '#f2b134'],
    ['Oliva y miel', '#33391f', '#f4f1e6', '#d9a22b'], ['Tierra y teja', '#3b241b', '#f6efe7', '#c95f36'], ['Grafito y turquesa', '#23272b', '#f3f4f4', '#22a39a'],
    ['Vino y crema', '#3f1626', '#f7f0ea', '#d98e73'], ['Negro y dorado', '#17171a', '#f5f3ee', '#c9a24a'],
]
const PAGINAS = [['/', 'Inicio'], ['/reservas', 'Reservas'], ['/galeria', 'Galería'], ['/registro', 'Registro'], ['/guia', 'Guía'], ['/como-llegar', 'Cómo llegar']]

export default function EditorColores({ tema, onChange, paginas = PAGINAS }) {
    const T = window.Tema, valor = T.limpio(tema), real = T.ajustar(valor)
    const [pagina, setPagina] = useState(paginas[0][0]), [celular, setCelular] = useState(false), [ancho, setAncho] = useState(0)
    const marco = useRef(null), caja = useRef(null), json = JSON.stringify(valor)
    const base = celular ? [390, 760] : [1280, 800], escala = Math.min(1, (ancho || base[0]) / base[0])
    const angosto = window.matchMedia('(max-width:1100px)').matches, alto = angosto ? Math.min(base[1], window.innerHeight * .4 / escala) : base[1]

    const pintar = () => marco.current?.contentWindow?.postMessage({ temaDePrueba: valor }, '*')
    useEffect(pintar, [json])
    useEffect(() => {
        const o = new ResizeObserver(() => setAncho(caja.current?.clientWidth || 0))
        o.observe(caja.current)
        return () => o.disconnect()
    }, [])
    const pon = (k, v) => onChange({ ...valor, [k]: v })

    return (
        <section className="ec" aria-label="Los tres colores del sitio">
            <style>{`
.ec{display:grid;grid-template-columns:minmax(280px,360px) minmax(0,1fr);gap:16px;align-items:start;color:#1b1f1d}
.ec-panel,.ec-vista{background:#fff;border:1px solid #e2e4e2;border-radius:20px;padding:20px}
.ec h3{margin:0;font-size:19px;font-weight:600;line-height:1.25}.ec p{margin:4px 0 0;font-size:14px;line-height:1.45;color:#59605c}
.ec-color{display:grid;grid-template-columns:56px minmax(0,1fr);gap:4px 14px;padding:16px 0;border-bottom:1px solid #eceeec}
.ec-color input[type=color]{grid-row:1/3;width:56px;height:56px;padding:0;border:1px solid #d5d8d6;border-radius:14px;background:none;cursor:pointer;overflow:hidden}
.ec-color input::-webkit-color-swatch-wrapper{padding:0}.ec-color input::-webkit-color-swatch{border:0}
.ec-color label{font-weight:600;font-size:16px}.ec-codigo{width:112px;min-height:40px;margin-top:6px;padding:0 12px;border:1px solid #cfd3d0;border-radius:10px;font-size:16px;background:#fff;color:#1b1f1d}
.ec-color>div{grid-column:2}.ec-nota{color:#7a4b00!important}
.ec-ideas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}
.ec-ideas button{display:grid;gap:7px;padding:8px;border:1px solid #dfe2e0;border-radius:14px;background:#fff;font-size:14px;text-align:left;color:#1b1f1d;cursor:pointer}
.ec-ideas button[aria-pressed=true]{border-color:#1b1f1d;box-shadow:inset 0 0 0 1px #1b1f1d}
.ec-ideas span{display:flex;height:34px;border-radius:8px;overflow:hidden}.ec-ideas i{flex:1}.ec-ideas i:first-child{flex:2}
.ec-barra{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.ec-barra select,.ec-barra button{min-height:44px;padding:0 16px;border:1px solid #cfd3d0;border-radius:12px;background:#fff;font-size:16px;color:#1b1f1d;cursor:pointer}
.ec-barra button[aria-pressed=true]{background:#1b1f1d;border-color:#1b1f1d;color:#fff}
.ec-caja{overflow:hidden;border-radius:14px;background:#eef0ee}.ec-caja iframe{display:block;border:0;transform-origin:0 0;background:#fff}
.ec :focus-visible{outline:2px solid #1b1f1d;outline-offset:2px}
@media(max-width:1100px){.ec{grid-template-columns:minmax(0,1fr)}.ec-vista{order:-1;position:sticky;top:0;z-index:5;padding:10px}.ec-barra{margin-bottom:8px}}
`}</style>
            <div className="ec-panel">
                <h3>Los tres colores del sitio</h3>
                <p>Cámbielos y mire el resultado en la página. Nada cambia para los visitantes hasta que toque Guardar.</p>
                {TRES.map(([k, titulo, nota]) => (
                    <div className="ec-color" key={k}>
                        <input id={`ec-${k}`} type="color" value={valor[k]} onChange={e => pon(k, e.target.value)} />
                        <label htmlFor={`ec-${k}`}>{titulo}</label>
                        <div>
                            <p style={{ marginTop: 0 }}>{nota}</p>
                            <Codigo id={`ec-codigo-${k}`} titulo={titulo} valor={valor[k]} onChange={v => pon(k, v)} />
                            {real[k] !== valor[k] && <p className="ec-nota">{k === 'verde' ? 'Lo oscurecí un poco para que las letras claras se lean.' : 'Lo aclaré un poco para que las letras oscuras se lean.'}</p>}
                        </div>
                    </div>
                ))}
                <h3 style={{ marginTop: 20 }}>Combinaciones listas</h3>
                <p>Toque una para probarla y ajústela a su gusto.</p>
                <div className="ec-ideas">
                    {IDEAS.map(([n, verde, gris, naranja]) => (
                        <button key={n} type="button" aria-pressed={json === JSON.stringify({ verde, gris, naranja })} onClick={() => onChange({ verde, gris, naranja })}>
                            <span aria-hidden="true">{[verde, gris, naranja].map(c => <i key={c} style={{ background: c }} />)}</span>{n}
                        </button>
                    ))}
                </div>
            </div>
            <div className="ec-vista">
                <div className="ec-barra">
                    {paginas.length > 1 && <select id="ec-pagina" aria-label="Página que se ve" value={pagina} onChange={e => setPagina(e.target.value)}>{paginas.map(([r, n]) => <option key={r} value={r}>{n}</option>)}</select>}
                    <button type="button" aria-pressed={!celular} onClick={() => setCelular(false)}>Computador</button>
                    <button type="button" aria-pressed={celular} onClick={() => setCelular(true)}>Celular</button>
                </div>
                <div className="ec-caja" ref={caja}>
                    <iframe ref={marco} title="Vista en vivo de la página" src={pagina} onLoad={pintar}
                        style={{ width: base[0], height: alto, transform: `scale(${escala})`, marginBottom: alto * (escala - 1), marginLeft: celular ? Math.max(0, (ancho - base[0]) / 2) : 0 }} />
                </div>
            </div>
        </section>
    )
}

function Codigo({ id, titulo, valor, onChange }) {
    const [texto, setTexto] = useState(valor)
    useEffect(() => setTexto(valor), [valor])
    return <input id={id} className="ec-codigo" aria-label={`Código de ${titulo}`} value={texto} maxLength={7} spellCheck={false} onBlur={() => setTexto(valor)}
        onChange={e => { const t = e.target.value.trim(), h = t.startsWith('#') ? t : `#${t}`; setTexto(t); if (/^#[0-9a-f]{6}$/i.test(h)) onChange(h.toLowerCase()) }} />
}
