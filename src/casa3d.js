// Portada: carga el 3D solo cuando la persona se acerca a esa sección
const host = document.getElementById('casa-3d')
if (host) {
    const io = new IntersectionObserver((e) => {
        if (!e.some(x => x.isIntersecting)) return
        io.disconnect()
        import('./components/mountHome3D.jsx').then(m => m.mount(host)).catch(() => { host.classList.add('is-static') })
    }, { rootMargin: '250px' })
    io.observe(host)
}
