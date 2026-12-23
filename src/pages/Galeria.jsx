import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { DEFAULT_CONFIG } from '../utils/config'
// Load placeholders
import placeholders from '../images/placeholders.json'
const House3D = lazy(() => import('../components/House3D'))

// 1. Bulk import all original and medium images to establish mapping
const originalGlob = import.meta.glob('../images/*.webp', { eager: true, import: 'default' })
const mediumGlob = import.meta.glob('../images/medium/*.webp', { eager: true, import: 'default' })

// 2. Build a map: FullURL -> MediumURL
const mediumImageMap = {}

Object.keys(originalGlob).forEach(originalPath => {
    const fullUrl = originalGlob[originalPath]
    // Construct expected medium path: ../images/File.webp -> ../images/medium/File.webp
    const mediumPath = originalPath.replace('../images/', '../images/medium/')

    // Check if medium exists
    if (mediumGlob[mediumPath]) {
        mediumImageMap[fullUrl] = mediumGlob[mediumPath]
    }
})

// Helper to get medium quality image path
const getMediumSrc = (fullSrc) => {
    return mediumImageMap[fullSrc] || fullSrc
}

// Helper to get placeholder from filename
// We can also improve this by mapping fullURL -> placeholder if needed, 
// but existing filename extraction might work if we are careful.
// A better way is to iterate keys again.
const placeholderMap = {}
Object.keys(originalGlob).forEach(originalPath => {
    const fullUrl = originalGlob[originalPath]
    const filename = originalPath.split('/').pop()
    if (placeholders[filename]) {
        placeholderMap[fullUrl] = placeholders[filename]
    }
})

const getPlaceholder = (fullSrc) => {
    return placeholderMap[fullSrc] || ''
}

// Progressive loading: placeholder → medium → full (on lightbox)
function LazyImage({ placeholder, mediumSrc, fullSrc, alt, className, priority = false, onImageClick }) {
    const [mediumLoaded, setMediumLoaded] = useState(false)

    return (
        <div
            className="relative w-full h-full overflow-hidden bg-premium-sand cursor-pointer"
            onClick={onImageClick}
        >
            {/* Phase 1: Tiny blur placeholder (Base64 - loads instantly) */}
            <div className={`absolute inset-0 transition-opacity duration-700 ${mediumLoaded ? 'opacity-0' : 'opacity-100'}`}>
                <img
                    src={placeholder}
                    alt=""
                    className={`${className} blur-xl scale-110`}
                    aria-hidden="true"
                />
            </div>

            {/* Phase 2: Medium quality for gallery (lazy loaded) */}
            <img
                src={mediumSrc}
                alt={alt}
                className={`${className} transition-all duration-700 ease-out ${mediumLoaded
                    ? 'opacity-100 blur-0 scale-100'
                    : 'opacity-0 blur-md scale-105'
                    }`}
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority ? "high" : "auto"}
                onLoad={() => setMediumLoaded(true)}
                style={{
                    backfaceVisibility: 'hidden'
                }}
            />

            {/* Phase 3: Full quality loaded only when lightbox opens (handled by parent) */}
        </div>
    )
}


// Medium quality images for gallery

// Import all images - EXTERNAS (removed accesoCasa2 - only for Inicio)
import exterior1 from '../images/Exterior1.webp'
import exterior2 from '../images/Exterior 2.webp'
import exterior3 from '../images/Exterior 3.webp'
import exterior4 from '../images/Exterior 4.webp'
import casa1 from '../images/Casa 1.webp'
import casa2 from '../images/Casa 2.webp'
import casa3 from '../images/Casa 3.webp'
import bbq1 from '../images/BBQ 1.webp'
import bbq2 from '../images/BBQ 2.webp'
import frutales1 from '../images/Frutales 1.webp'
import frutales2 from '../images/Frutales 2.webp'
import sendero1 from '../images/Sendero 1.webp'
import sendero2 from '../images/Sendero 2.webp'

import garaje from '../images/garaje.webp'
import portada1 from '../images/Portada 1.webp'
import portada2 from '../images/Portada 2.webp'
import portada3 from '../images/Portada 3.webp'

// Import all images - INTERNAS
import balcon from '../images/Balcon.webp'
import bano1 from '../images/Bano 1.webp'
import bano2 from '../images/Bano 2.webp'
import cocina1 from '../images/Cocina 1.webp'
import cocina2 from '../images/Cocina 2.webp'
import habitacion11 from '../images/Habitacion 1 1.webp'
import habitacion12 from '../images/Habitacion 1 2.webp'
import habitacion21 from '../images/Habitacion 2 1.webp'
import habitacion22 from '../images/Habitacion 2 2.webp'
import habitacion31 from '../images/Habitacion 3 1.webp'
import habitacion32 from '../images/Habitacion 3 2.webp'
import habitacion41 from '../images/Habitacion 4 1.webp'
import habitacion42 from '../images/Habitacion 4 2.webp'
import habitacion52 from '../images/Habitacion 5 2.webp'
import sala11 from '../images/Sala 1 1.webp'
import sala12 from '../images/Sala 1 2.webp'
import sala21 from '../images/Sala 2 1.webp'
import sala22 from '../images/Sala 2 2.webp'
import tv1 from '../images/TV 1.webp'


// Import all images - ZONAS HUMEDAS
import piscina1 from '../images/Piscina 1.webp'
import piscina2 from '../images/Piscina 2.webp'
import piscina3 from '../images/Piscina 3.webp'
import piscina4 from '../images/Piscina 4.webp'
import piscina5 from '../images/Piscina 5.webp'
import jac1 from '../images/Jac 1.webp'
import jac2 from '../images/Jac 2.webp'
import jac3 from '../images/Jac 3.webp'
import jac4 from '../images/Jac 4.webp'
import jac5 from '../images/Jac 5.webp'

// Espacios del recorrido, en el orden en que un huésped vive la finca.
const SPACES = [
    { id: 'entorno', text: '2.300 m² entre bosque y jardines, con vista al valle.', view: 'lote', room: '', name: 'La casa y el entorno', icon: 'landscape', ids: ['portada2', 'portada1', 'casa1', 'exterior1', 'casa2', 'casa3', 'exterior2', 'exterior3', 'exterior4', 'portada3', 'garaje'] },
    { id: 'piscina', text: 'Terraza con asoleadora y vista a las montañas. De noche se ilumina.', view: 'fachadas', room: 'piscina', name: 'Piscina', icon: 'pool', ids: ['piscina2', 'piscina1', 'piscina3', 'piscina4', 'piscina5'] },
    { id: 'jacuzzi', text: 'Privado y con luces de colores.', view: 'p1', room: 'jacuzzi', name: 'Jacuzzi', icon: 'hot_tub', ids: ['jac5', 'jac1', 'jac3', 'jac4', 'jac2'] },
    { id: 'habitaciones', text: 'Repartidas en los dos pisos. La principal tiene balcón.', view: 'p2', room: 'principal', name: 'Habitaciones', icon: 'bed', ids: ['habitacion12', 'habitacion11', 'habitacion21', 'habitacion22', 'habitacion32', 'habitacion41', 'habitacion42', 'habitacion52'] },
    { id: 'salas', text: 'Una sala abierta a la cocina y otra arriba, con balcón.', view: 'p1', room: 'sala', name: 'Salas y balcón', icon: 'chair', ids: ['sala11', 'sala21', 'sala12', 'sala22', 'balcon', 'tv1'] },
    { id: 'cocina', text: 'Abierta a la sala, con barra, nevera y estufa.', view: 'p1', room: 'cocina', name: 'Cocina', icon: 'skillet', ids: ['cocina1', 'cocina2'] },
    { id: 'banos', text: 'Uno en cada piso, con ducha en vidrio.', view: 'p1', room: 'bano1', name: 'Baños', icon: 'shower', ids: ['bano1', 'bano2'] },
    { id: 'bbq', text: 'Asador de ladrillo y kiosco con sillas, al lado de la casa.', view: 'fachadas', room: 'bbq', name: 'Zona BBQ', icon: 'outdoor_grill', ids: ['bbq2', 'bbq1'] },
    { id: 'naturaleza', text: 'Mangos, papayos y plátanos, y un sendero que cruza un puente.', view: 'lote', room: 'sendero', name: 'Frutales y sendero', icon: 'park', ids: ['frutales2', 'frutales1', 'sendero1', 'sendero2'] },
]


// ---------- Un espacio: foto protagonista y, debajo, todas sus fotos ----------
function SpaceStage({ space, onOpen, onPlan }) {
    const [i, setI] = useState(0)
    const x = useRef(null), ph = space.photos[i], n = space.photos.length
    const go = (d) => setI(v => (v + d + n) % n)
    return (
        <>
            <div className="gs__stage" onTouchStart={e => { x.current = e.touches[0].clientX }} onTouchEnd={e => {
                const dx = e.changedTouches[0].clientX - (x.current ?? 0)
                if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1)
            }}>
                <button type="button" className="gs__img" onClick={() => onOpen(space.id, i)} aria-label={`Ver ${ph.title} en pantalla completa`}>
                    <LazyImage key={ph.id} placeholder={getPlaceholder(ph.src)} mediumSrc={getMediumSrc(ph.src)} fullSrc={ph.src} alt={ph.title} priority={space.id === 'entorno'} className="absolute inset-0 w-full h-full object-cover" />
                </button>
                <div className="gs__text">
                    <h2 id={`t-${space.id}`}>{space.name}</h2>
                    <p>{space.text}</p>
                    <button type="button" className="gs__plan" onClick={onPlan}><span className="material-symbols-outlined" aria-hidden="true">view_in_ar</span>Ver en 3D</button>
                </div>
                <div className="gs__nav">
                    <span aria-live="polite">{ph.title}, {i + 1} de {n}</span>
                    <button type="button" onClick={() => go(-1)} aria-label="Foto anterior"><span className="material-symbols-outlined">chevron_left</span></button>
                    <button type="button" onClick={() => go(1)} aria-label="Foto siguiente"><span className="material-symbols-outlined">chevron_right</span></button>
                </div>
            </div>
            <div className="gs__thumbs">
                {space.photos.map((q, k) => (
                    <button key={q.id} type="button" onClick={() => setI(k)} aria-current={k === i ? 'true' : undefined} aria-label={`Mostrar ${q.title}`}>
                        <img src={getMediumSrc(q.src)} alt="" loading="lazy" />
                    </button>
                ))}
            </div>
        </>
    )
}

// ---------- Recorrido 3D: las fotos en profundidad, se pasan arrastrando ----------
function Gallery3D({ spaces, onOpen, onClose }) {
    const flat = []
    spaces.forEach(sp => sp.photos.forEach((ph, i) => flat.push({ ...ph, spaceId: sp.id, spaceName: sp.name, index: i })))
    const n = flat.length
    const [pos, setPos] = useState(0)           // posición actual (puede ser decimal mientras se arrastra)
    const posRef = useRef(0)
    const target = useRef(0)
    const drag = useRef(null)
    const raf = useRef(0)
    const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024)
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    useEffect(() => {
        const onResize = () => setWidth(window.innerWidth)
        window.addEventListener('resize', onResize)
        document.body.style.overflow = 'hidden'
        return () => { window.removeEventListener('resize', onResize); document.body.style.overflow = '' }
    }, [])

    const clamp = (v) => Math.max(0, Math.min(n - 1, v))
    const animate = useCallback(() => {
        cancelAnimationFrame(raf.current)
        const tick = () => {
            const d = target.current - posRef.current
            if (Math.abs(d) < 0.002 || reduce) { posRef.current = target.current; setPos(posRef.current); return }
            posRef.current += d * 0.16
            setPos(posRef.current)
            raf.current = requestAnimationFrame(tick)
        }
        raf.current = requestAnimationFrame(tick)
    }, [reduce])
    const goTo = useCallback((i) => { target.current = clamp(Math.round(i)); animate() }, [animate, n])
    useEffect(() => () => cancelAnimationFrame(raf.current), [])

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'ArrowLeft') goTo(target.current - 1)
            if (e.key === 'ArrowRight') goTo(target.current + 1)
            if (e.key === 'Escape') onClose()
            if (e.key === 'Enter') { const f = flat[Math.round(posRef.current)]; if (f) onOpen(f.spaceId, f.index) }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [goTo, onClose, onOpen])

    const mobile = width < 640
    const panelW = Math.min(width * (mobile ? 0.8 : 0.42), 560)
    const panelH = panelW * (mobile ? 1.15 : 0.72)
    const spacing = panelW * (mobile ? 0.6 : 0.55)

    const onDown = (e) => {
        cancelAnimationFrame(raf.current)
        drag.current = { x: e.clientX, start: posRef.current, moved: false, t: performance.now() }
        e.currentTarget.setPointerCapture?.(e.pointerId)
    }
    const onMove = (e) => {
        if (!drag.current) return
        const dx = e.clientX - drag.current.x
        if (Math.abs(dx) > 6) drag.current.moved = true
        posRef.current = Math.max(-0.4, Math.min(n - 0.6, drag.current.start - dx / spacing))
        setPos(posRef.current)
    }
    const onUp = (e) => {
        if (!drag.current) return
        const { moved, x, t } = drag.current
        drag.current = null
        if (!moved) return
        const v = (e.clientX - x) / Math.max(performance.now() - t, 1) // px/ms
        goTo(posRef.current - v * 220 / spacing)
    }
    const onWheel = (e) => {
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
        if (Math.abs(d) < 4) return
        goTo(target.current + (d > 0 ? 1 : -1))
    }

    const current = flat[clamp(Math.round(pos))]
    return (
        <div className="g3d" role="dialog" aria-modal="true" aria-label="Fotos de la finca en 3D">
            <div className="g3d__top">
                <div>
                    {current?.spaceName !== current?.title && <p className="g3d__space">{current?.spaceName}</p>}
                    <p className="g3d__title">{current?.title}</p>
                </div>
                <button type="button" className="galeria-viewer__btn" onClick={onClose} aria-label="Salir de la vista 3D">
                    <span className="material-symbols-outlined">close</span>
                </button>
            </div>

            <div className="g3d__stage" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onWheel={onWheel}>
                <div className="g3d__floor" aria-hidden="true"></div>
                <div className="g3d__scene">
                    {flat.map((ph, i) => {
                        const d = i - pos
                        if (Math.abs(d) > 5.5) return null
                        const ad = Math.abs(d)
                        const side = Math.sign(d)
                        const x = d * spacing + side * Math.min(ad, 1) * panelW * 0.22
                        const rot = -side * Math.min(ad, 1) * 52
                        const z = -Math.min(ad, 1) * 180 - Math.max(ad - 1, 0) * 60
                        const isFront = ad < 0.5
                        return (
                            <button key={ph.id} type="button" tabIndex={isFront ? 0 : -1}
                                className={`g3d__panel${isFront ? ' is-front' : ''}`}
                                aria-label={isFront ? `Ver ${ph.title} en pantalla completa` : `Ir a ${ph.title}`}
                                style={{
                                    width: panelW, height: panelH,
                                    marginLeft: -panelW / 2, marginTop: -panelH / 2,
                                    transform: `translate3d(${x}px,0,${z}px) rotateY(${rot}deg)`,
                                    zIndex: 100 - Math.round(ad * 10),
                                    filter: `brightness(${1 - Math.min(ad, 3) * 0.16})`,
                                }}
                                onClick={() => { if (drag.current?.moved) return; isFront ? onOpen(ph.spaceId, ph.index) : goTo(i) }}>
                                <img src={getMediumSrc(ph.src)} alt={ph.title} draggable="false" loading={ad < 2 ? 'eager' : 'lazy'} />
                            </button>
                        )
                    })}
                </div>
            </div>

            <div className="g3d__bottom">
                <p className="g3d__hint">Arrastra para pasar las fotos · toca la foto del centro para verla grande</p>
                <div className="g3d__progress" aria-hidden="true"><span style={{ width: `${((clamp(Math.round(pos)) + 1) / n) * 100}%` }}></span></div>
                <div className="g3d__chips">
                    {spaces.map(sp => {
                        const start = flat.findIndex(f => f.spaceId === sp.id)
                        return (
                            <button key={sp.id} type="button" className="g3d__chip" aria-current={current?.spaceId === sp.id ? 'true' : undefined}
                                onClick={() => goTo(start)}>{sp.name}</button>
                        )
                    })}
                </div>
                <div className="g3d__arrows">
                    <button type="button" className="galeria-viewer__btn" onClick={() => goTo(target.current - 1)} aria-label="Foto anterior">
                        <span className="material-symbols-outlined">chevron_left</span>
                    </button>
                    <span className="g3d__count">{clamp(Math.round(pos)) + 1} / {n}</span>
                    <button type="button" className="galeria-viewer__btn" onClick={() => goTo(target.current + 1)} aria-label="Foto siguiente">
                        <span className="material-symbols-outlined">chevron_right</span>
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function Gallery() {
    const [customLabels, setCustomLabels] = useState(DEFAULT_CONFIG.galeriaLabels || {})
    const [pageContent, setPageContent] = useState({
        pageTitle: DEFAULT_CONFIG.galeriaContent?.pageTitle || 'Nuestra Galería',
        pageSubtitle: DEFAULT_CONFIG.galeriaContent?.pageSubtitle || 'Explora cada rincón de Reserva de las Sierras.',
    })
    const [viewer, setViewer] = useState(null) // { space, index }
    const [activeSpace, setActiveSpace] = useState(SPACES[0].id)
    const [show3D, setShow3D] = useState(false)
    const [showPlan, setShowPlan] = useState(null) // espacio que se abre en el plano 3D
    const chipBarRef = useRef(null)
    const touchX = useRef(null)

    useEffect(() => {
        const applyConfig = (config) => {
            if (config.galeriaLabels) setCustomLabels(prev => ({ ...prev, ...config.galeriaLabels }))
            if (config.galeriaContent) setPageContent(prev => ({ ...prev, ...config.galeriaContent }))
        }
        const loadConfig = async () => {
            try {
                const response = await fetch('/api/config')
                if (response.ok) {
                    const config = await response.json()
                    if (Object.keys(config).length > 0) {
                        applyConfig(config)
                        localStorage.setItem('casacampestre_config', JSON.stringify(config))
                        return
                    }
                }
            } catch (e) { /* sin conexión: usar copia local */ }
            try {
                const saved = localStorage.getItem('casacampestre_config')
                if (saved) applyConfig(JSON.parse(saved))
            } catch (e) { /* copia local no disponible */ }
        }
        loadConfig()
    }, [])

    const sources = {
        portada1, portada2, portada3, exterior1, exterior2, exterior3, exterior4, casa1, casa2, casa3, garaje,
        bbq1, bbq2, frutales1, frutales2, sendero1, sendero2,
        habitacion11, habitacion12, habitacion21, habitacion22, habitacion31, habitacion32, habitacion41, habitacion42, habitacion52,
        sala11, sala12, sala21, sala22, cocina1, cocina2, bano1, bano2, balcon, tv1,
        piscina1, piscina2, piscina3, piscina4, piscina5, jac1, jac2, jac3, jac4, jac5,
    }
    const defaultTitles = {
        portada1: 'Vista aérea', portada2: 'La finca desde el aire', portada3: 'Paisaje', exterior1: 'Vista al valle', exterior2: 'Jardines',
        exterior3: 'Zonas verdes', exterior4: 'Camino de entrada', casa1: 'La casa de noche', casa2: 'Casa y piscina', casa3: 'Fachada', garaje: 'Garaje',
        bbq1: 'Asadero', bbq2: 'Kiosco', frutales1: 'Árbol de mango', frutales2: 'Papayos y plátanos', sendero1: 'Sendero', sendero2: 'Escaleras del sendero',
        habitacion11: 'Habitación 1', habitacion12: 'Habitación 1', habitacion21: 'Habitación 2', habitacion22: 'Habitación 2', habitacion31: 'Habitación 3',
        habitacion32: 'Habitación 3', habitacion41: 'Habitación 4', habitacion42: 'Habitación 4', habitacion52: 'Habitación 5',
        sala11: 'Sala principal', sala12: 'Sala principal', sala21: 'Sala del segundo piso', sala22: 'Sala del segundo piso', balcon: 'Balcón', tv1: 'Televisor',
        cocina1: 'Cocina', cocina2: 'Cocina y barra', bano1: 'Baño', bano2: 'Baño',
        piscina1: 'Piscina de noche', piscina2: 'Piscina', piscina3: 'Terraza de la piscina', piscina4: 'Piscina iluminada', piscina5: 'Piscina al atardecer',
        jac1: 'Jacuzzi', jac2: 'Jacuzzi con luces', jac3: 'Jacuzzi con luces', jac4: 'Jacuzzi con luces', jac5: 'Jacuzzi',
    }
    const photo = (id) => ({ id, src: sources[id], title: customLabels[id]?.title || defaultTitles[id] || '' })
    const spaces = SPACES.map(sp => ({ ...sp, photos: sp.ids.filter(id => sources[id]).map(photo) }))
    const totalPhotos = spaces.reduce((n, sp) => n + sp.photos.length, 0)

    // Resalta el espacio que se está viendo en la barra de espacios
    useEffect(() => {
        const els = SPACES.map(sp => document.getElementById(`espacio-${sp.id}`)).filter(Boolean)
        const io = new IntersectionObserver(entries => {
            const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
            if (visible) setActiveSpace(visible.target.id.replace('espacio-', ''))
        }, { rootMargin: '-140px 0px -55% 0px' })
        els.forEach(el => io.observe(el))
        return () => io.disconnect()
    }, [])
    useEffect(() => {
        const chip = chipBarRef.current?.querySelector(`[data-space="${activeSpace}"]`)
        if (chip && chipBarRef.current) {
            const bar = chipBarRef.current
            bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.clientWidth / 2, behavior: 'smooth' })
        }
    }, [activeSpace])

    const goTo = (id) => {
        const el = document.getElementById(`espacio-${id}`)
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 128, behavior: 'smooth' })
    }

    // Visor a pantalla completa
    const current = viewer ? spaces.find(sp => sp.id === viewer.space) : null
    const open = (spaceId, index) => { setViewer({ space: spaceId, index }); document.body.style.overflow = 'hidden' }
    // desde el 3D de la portada se llega directo a las fotos de un espacio
    useEffect(() => {
        const q = new URLSearchParams(window.location.search), id = q.get('espacio')
        if (SPACES.some(s => s.id === id)) open(id, Number(q.get('foto')) || 0)
    }, [])
    const close = useCallback(() => { setViewer(null); if (!show3D && !showPlan) document.body.style.overflow = '' }, [show3D, showPlan])
    const step = useCallback((dir) => {
        setViewer(v => {
            if (!v) return v
            const sp = spaces.find(s => s.id === v.space)
            const next = v.index + dir
            if (next >= 0 && next < sp.photos.length) return { ...v, index: next }
            // Al terminar un espacio, sigue con el siguiente
            const si = spaces.findIndex(s => s.id === v.space) + (dir > 0 ? 1 : -1)
            if (si < 0 || si >= spaces.length) return v
            return { space: spaces[si].id, index: dir > 0 ? 0 : spaces[si].photos.length - 1 }
        })
    }, [spaces])
    useEffect(() => {
        if (!viewer) return
        const onKey = (e) => {
            if (e.key === 'ArrowLeft') step(-1)
            if (e.key === 'ArrowRight') step(1)
            if (e.key === 'Escape') close()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [viewer, step, close])

    const hero = sources.portada2
    const shown = current ? current.photos[viewer.index] : null

    return (
        <div className="galeria-page flex flex-col min-h-screen">
            <Navbar />

            {/* Portada: la finca desde el aire */}
            <header className="galeria-hero">
                <img src={hero} alt="Vista aérea de la casa y la piscina rodeadas de bosque" className="galeria-hero__img" fetchPriority="high" />
                <div className="galeria-hero__shade" aria-hidden="true"></div>
                <div className="galeria-hero__text">
                    <h1>{pageContent.pageTitle}</h1>
                    <p>{pageContent.pageSubtitle}</p>
                    <p className="galeria-hero__meta">{totalPhotos} fotos · {spaces.length} espacios</p>
                    <div className="galeria-hero__actions">
                        <button type="button" className="galeria-hero__cta" onClick={() => setShowPlan({ view: 'fachadas' })}>
                            <span className="material-symbols-outlined" aria-hidden="true">view_in_ar</span>
                            Plano 3D de la casa
                        </button>
                        <button type="button" className="galeria-hero__cta galeria-hero__cta--ghost" onClick={() => setShow3D(true)}>
                            <span className="material-symbols-outlined" aria-hidden="true">auto_awesome_motion</span>
                            Ver fotos en 3D
                        </button>
                    </div>
                </div>
            </header>

            {/* Espacios: tarjetas para saltar a cada uno */}
            <nav className="galeria-spaces" aria-label="Espacios de la finca">
                <div className="galeria-spaces__bar" ref={chipBarRef}>
                    {spaces.map(sp => (
                        <button key={sp.id} type="button" data-space={sp.id} onClick={() => goTo(sp.id)}
                            aria-current={activeSpace === sp.id ? 'true' : undefined}
                            className="galeria-chip">
                            <img src={getMediumSrc(sp.photos[0].src)} alt="" />
                            <span>{sp.name}</span>
                        </button>
                    ))}
                </div>
            </nav>

            <main className="galeria-main">
                {spaces.map(sp => (
                    <section key={sp.id} id={`espacio-${sp.id}`} className="galeria-section" aria-labelledby={`t-${sp.id}`}>
                        <SpaceStage space={sp} onOpen={open} onPlan={() => setShowPlan(sp)} />
                    </section>
                ))}
            </main>

            {showPlan && (
                <Suspense fallback={<div className="house3d house3d--loading" role="status">Cargando el plano 3D…</div>}>
                    <House3D start={showPlan.view} room={showPlan.room} onClose={() => setShowPlan(null)} onOpenSpace={(spaceId, index) => open(spaceId, index)} />
                </Suspense>
            )}

            {show3D && (
                <Gallery3D spaces={spaces} onClose={() => setShow3D(false)} onOpen={(spaceId, index) => open(spaceId, index)} />
            )}

            {/* Visor */}
            {shown && (
                <div className="galeria-viewer" role="dialog" aria-modal="true" aria-label={`${current.name}: ${shown.title}`}
                    onTouchStart={e => { touchX.current = e.touches[0].clientX }}
                    onTouchEnd={e => {
                        if (touchX.current == null) return
                        const dx = e.changedTouches[0].clientX - touchX.current
                        if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1)
                        touchX.current = null
                    }}>
                    <div className="galeria-viewer__top">
                        <div>
                            <p className="galeria-viewer__space">{current.name}</p>
                            <p className="galeria-viewer__title">{shown.title} <span>{viewer.index + 1} de {current.photos.length}</span></p>
                        </div>
                        <button type="button" onClick={close} className="galeria-viewer__btn" aria-label="Cerrar">
                            <span className="material-symbols-outlined">close</span>
                        </button>
                    </div>
                    <div className="galeria-viewer__stage" onClick={close}>
                        <img key={shown.id} src={shown.src} alt={shown.title} onClick={e => e.stopPropagation()} />
                    </div>
                    <div className="galeria-viewer__nav">
                        <button type="button" onClick={() => step(-1)} className="galeria-viewer__btn" aria-label="Foto anterior">
                            <span className="material-symbols-outlined">chevron_left</span>
                        </button>
                        <div className="galeria-viewer__thumbs">
                            {current.photos.map((ph, i) => (
                                <button key={ph.id} type="button" onClick={() => setViewer({ space: current.id, index: i })}
                                    aria-label={`Foto ${i + 1}`} aria-current={i === viewer.index ? 'true' : undefined}>
                                    <img src={getMediumSrc(ph.src)} alt="" />
                                </button>
                            ))}
                        </div>
                        <button type="button" onClick={() => step(1)} className="galeria-viewer__btn" aria-label="Foto siguiente">
                            <span className="material-symbols-outlined">chevron_right</span>
                        </button>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    )
}
