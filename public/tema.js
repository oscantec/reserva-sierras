/* Los tres colores del sitio (se cambian en Admin > Contenido > Colores).
   De ellos salen los demás tonos. Si no se ha guardado ninguno, quedan los del diseño. */
(function () {
  var DEFECTO = { verde: '#16291f', gris: '#f7f7f7', naranja: '#f0913a' }
  // Con estos arranca quien entra por primera vez, mientras llega lo guardado
  var INICIAL = { verde: '#191b1a', gris: '#efeee8', naranja: '#5ee74d' }
  var FLECHA = function (h) { return 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23' + h + '\' stroke-width=\'2\' stroke-linecap=\'round\'%3E%3Cpath d=\'M7 17 17 7M8 7h9v9\'/%3E%3C/svg%3E")' }
  // Tonos exactos del diseño: --tv verde, --tn noche, --tm musgo, --tf y --te filtro de la foto, --tl texto de apoyo,
  // --ti tinta, --tg gris, --tgd y --tgl gris más oscuro y más claro, --th texto sobre fondo oscuro,
  // --tvt y --tmt el color principal cuando es letra sobre blanco, --p* lo que va encima de fotos (siempre oscuro con letra clara),
  // --tc, --tk y --tp el principal cada vez más claro, --tq mitad letra mitad principal,
  // --s* lo que va sobre el color principal, --li logo claro u oscuro, --am opacidad mínima de las letras suaves,
  // --ta naranja, --tb naranja sobre fondo oscuro, --tad, --tah, --tat y --tap sus variantes, --ts texto sobre el botón
  var BASE = { tv: '22 41 31', tn: '15 29 22', tm: '47 74 56', tf: '14 66 42', te: '12 46 30', tl: '85 100 90', ti: '21 32 26',
    tg: '247 247 247', tgd: '235 235 235', tgl: '250 250 250', th: '250 250 250',
    ta: '240 145 58', tb: '240 145 58', tad: '217 118 31', tah: '245 164 87', tat: '163 83 15', tap: '253 240 227', ts: '21 32 26',
    tvt: '22 41 31', tc: '143 174 148', tk: '195 205 191', tp: '228 239 227', tq: '121 189 131', tdt: '217 118 31', tmt: '47 74 56', ph: '250 250 250', pn: '15 29 22', pb: '240 145 58', sh: '250 250 250', sn: '15 29 22', sb: '240 145 58', li: '.94', am: '0', sam: '0', flecha: FLECHA('0f1d16') }
  var esHex = function (h) { return /^#[0-9a-f]{6}$/i.test(h || '') }
  var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16) }) }
  var hex = function (c) { return '#' + c.map(function (n) { return ('0' + Math.round(n).toString(16)).slice(-2) }).join('') }
  var mezcla = function (a, b, t) { return a.map(function (n, i) { return n + (b[i] - n) * t }) }
  var luz = function (c) { var l = c.map(function (n) { n /= 255; return n <= .03928 ? n / 12.92 : Math.pow((n + .055) / 1.055, 2.4) }); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2] }
  var contraste = function (a, b) { var x = luz(a), y = luz(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) }
  var hsl = function (c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2, h = 0
    if (d) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4
    return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]
  }
  var deHsl = function (h, s, l) {
    s = Math.min(1, Math.max(0, s)); l = Math.min(1, Math.max(0, l))
    var a = s * Math.min(l, 1 - l), f = function (n) { var k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) }
    return [f(0), f(8), f(4)]
  }
  var hasta = function (c, fin, ok) { for (var i = 0; i < 60 && !ok(c); i++) c = mezcla(c, fin, .05); return c }
  var NEGRO = [0, 0, 0], BLANCO = [255, 255, 255]

  function limpio(t) {
    t = t || {}; var o = {}
    for (var k in DEFECTO) o[k] = esHex(t[k]) ? t[k].toLowerCase() : INICIAL[k]
    return o
  }
  // El principal y el de los botones se usan TAL CUAL. Solo el claro se aclara si no deja leer
  function ajustar(t) {
    t = limpio(t)
    return { verde: t.verde, naranja: t.naranja, gris: hex(hasta(rgb(t.gris), BLANCO, function (c) { return contraste(c, [21, 32, 26]) >= 11 })) }
  }
  var num = function (x) { return x.split(' ').map(Number) }
  function derivar(t) {
    t = ajustar(t); var o = {}, k; for (k in BASE) o[k] = BASE[k]
    var pon = function (n, c) { o[n] = c.map(Math.round).join(' ') }
    var v = rgb(t.verde), g = rgb(t.gris), a = rgb(t.naranja), h = hsl(v), otro = t.verde !== DEFECTO.verde
    // versión oscura del principal, para poner encima de las fotos
    var p = hasta(v, NEGRO, function (c) { return contraste(c, [239, 232, 220]) >= 7 }), hp = hsl(p)
    if (t.gris !== DEFECTO.gris) { pon('tg', g); pon('tgd', mezcla(g, NEGRO, .05)); pon('tgl', mezcla(g, BLANCO, .4)); pon('th', mezcla(g, BLANCO, .35)) }
    pon('ph', num(o.th))
    if (otro) {
      var tinta = deHsl(h[0], Math.min(.3, h[1] * .7), .05), claras = contraste(v, num(o.th)), oscuras = claras < 4 && contraste(v, tinta) > claras
      if (oscuras) { pon('th', tinta); o.li = '.06' }
      var f = num(o.th); for (k = .5; k < 1 && contraste(mezcla(v, f, k), v) < 4.5; k += .05); if (k > .5) o.am = String(Math.min(1, +k.toFixed(2)))
      var m = mezcla(v, BLANCO, oscuras ? .2 : .14); if (contraste(m, f) < 4.5) m = mezcla(v, NEGRO, .1)
      pon('tv', v); pon('tn', oscuras ? mezcla(v, BLANCO, .18) : mezcla(v, NEGRO, .3)); pon('tm', m); pon('pn', mezcla(p, NEGRO, .3))
      pon('tf', deHsl(hp[0], Math.min(.65, hp[1] * 1.7), Math.min(.24, hp[2] * 1.25 + .01))); pon('te', oscuras ? v : deHsl(hp[0], Math.min(.6, hp[1] * 1.6), hp[2] * .9))
      pon('tl', deHsl(hp[0], Math.min(.14, hp[1] * .4), .36)); pon('ti', deHsl(hp[0], Math.min(.3, hp[1] * .7), .1))
      var lee = function (c) { return contraste(c, g) >= 4.5 }; pon('tvt', hasta(v, NEGRO, lee)); pon('tmt', hasta(m, NEGRO, lee))
      var b = num(o.tvt); pon('tc', mezcla(b, BLANCO, .5)); pon('tk', mezcla(b, BLANCO, .75)); pon('tp', mezcla(b, BLANCO, .88)); pon('tq', mezcla(f, v, .5))
    }
    if (otro || t.naranja !== DEFECTO.naranja) {
      var blanca = contraste(a, BLANCO), tono = function (fondo, fin) { return hasta(a, fin, function (c) { return contraste(c, fondo) >= 5.5 }) }
      pon('ta', a); pon('pb', tono(p, BLANCO)); pon('tb', o.li === '.06' ? tono(v, NEGRO) : tono(v, BLANCO))
      pon('ts', blanca >= 4 ? BLANCO : num(o.ti)); o.flecha = FLECHA(blanca >= 4 ? 'ffffff' : '0f1d16')
      if (t.naranja !== DEFECTO.naranja) {
        pon('tad', hasta(mezcla(a, NEGRO, .1), NEGRO, function (c) { return contraste(c, BLANCO) >= 3 })); pon('tah', blanca >= 4 && blanca < 7 ? mezcla(a, NEGRO, .12) : mezcla(a, BLANCO, .18))
        pon('tat', hasta(a, NEGRO, function (c) { return contraste(c, g) >= 4.8 })); pon('tap', mezcla(a, BLANCO, .87)); o.tdt = o.tat
      }
    }
    o.sh = o.th; o.sn = o.tn; o.sb = o.tb; o.sam = o.am
    return o
  }
  // Los verdes viejos que aún guarda la configuración siguen a los tres colores
  var FONDO = { '#1b4332': 'tv', '#214d3a': 'tv', '#2d6a4f': 'tm', '#40916c': 'tm', '#3a624c': 'tm', '#081c15': 'tv', '#111b0e': 'tv', '#2a3d24': 'tm', '#00a658': 'ta', '#16382a': 'tv', '#0a2429': 'tv', '#74c69d': 'tc', '#95d5b2': 'tc', '#b7e4c7': 'tk', '#b7d8c2': 'tk', '#bfd3c5': 'tk', '#c5e5d3': 'tk', '#d8f3dc': 'tp', '#e7f0ea': 'tp', '#eef4f0': 'tgl', '#f0f6f2': 'tgl', '#f8fbf9': 'tgl', '#f8fcf6': 'tgl' }
  var LETRA = { '#1b4332': 'tvt', '#214d37': 'tvt', '#16382a': 'tvt', '#182c25': 'ti', '#2d6a4f': 'tmt', '#40916c': 'tmt', '#577767': 'tl', '#ffffff': 'th', '#d8f3dc': 'th', '#b7d8c2': 'th', '#f3fbf5': 'th' }
  var PLATAFORMA = { platformAirbnb: 'tc', platformBooking: 'tm', platformGoogle: 'ta', platformDirecta: 'ta' }
  function adaptar(colores) {
    if (!colores) return colores
    var r = {}
    for (var k in colores) {
      var c = String(colores[k]).toLowerCase(), letra = /(Text|Title|Icon|Muted)$|^text|^iconColor/.test(k), x = PLATAFORMA[k] || (letra ? LETRA : FONDO)[c]
      r[k] = x ? 'rgb(var(--' + x + '))' : colores[k]
    }
    return r
  }
  var prueba = null
  function aplicar(tema) {
    var o = derivar(prueba || tema), n = document.documentElement
    for (var k in o) n.style.setProperty('--' + k, o[k])
  }
  window.Tema = { DEFECTO: DEFECTO, limpio: limpio, ajustar: ajustar, derivar: derivar, adaptar: adaptar, aplicar: aplicar,
    color: function (n) { return 'rgb(' + ((getComputedStyle(document.documentElement).getPropertyValue('--' + n) || BASE[n]).trim()) + ')' } }
  // Dentro de la vista previa del panel mandan los colores que se están probando
  if (window.parent !== window) window.addEventListener('message', function (e) {
    if (e.source === window.parent && e.data && e.data.temaDePrueba) { prueba = limpio(e.data.temaDePrueba); aplicar() }
  })
  try { aplicar((JSON.parse(localStorage.getItem('casacampestre_config') || '{}') || {}).siteTheme) } catch (e) { aplicar() }
})()
