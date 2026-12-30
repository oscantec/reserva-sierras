/* Los tres colores del sitio (se cambian en Admin > Contenido > Colores).
   De ellos salen los demás tonos. Si no se ha guardado ninguno, quedan los del diseño. */
(function () {
  var DEFECTO = { verde: '#16291f', gris: '#e6ebe3', naranja: '#f0913a' }
  // Tonos exactos del diseño: --tv verde, --tn noche, --tm musgo, --tf y --te filtro de la foto, --tl texto de apoyo,
  // --ti tinta, --tg gris, --tgd y --tgl gris más oscuro y más claro, --th texto sobre fondo oscuro,
  // --ta naranja, --tb naranja sobre fondo oscuro, --tad, --tah, --tat y --tap sus variantes, --ts texto sobre el botón
  var BASE = { tv: '22 41 31', tn: '15 29 22', tm: '47 74 56', tf: '14 66 42', te: '12 46 30', tl: '85 100 90', ti: '21 32 26',
    tg: '230 235 227', tgd: '221 227 218', tgl: '238 241 236', th: '239 232 220',
    ta: '240 145 58', tb: '240 145 58', tad: '217 118 31', tah: '245 164 87', tat: '163 83 15', tap: '253 240 227', ts: '21 32 26' }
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
    for (var k in DEFECTO) o[k] = esHex(t[k]) ? t[k].toLowerCase() : DEFECTO[k]
    return o
  }
  // Colores que de verdad se usan: el oscuro se oscurece y el claro se aclara lo justo para que las letras se lean
  function ajustar(t) {
    t = limpio(t)
    return {
      verde: hex(hasta(rgb(t.verde), NEGRO, function (c) { return contraste(c, [239, 232, 220]) >= 7 })),
      gris: hex(hasta(rgb(t.gris), BLANCO, function (c) { return contraste(c, [21, 32, 26]) >= 11 })),
      naranja: t.naranja
    }
  }
  function derivar(t) {
    t = ajustar(t); var o = {}, k; for (k in BASE) o[k] = BASE[k]
    var pon = function (n, c) { o[n] = c.map(Math.round).join(' ') }, h
    if (t.verde !== DEFECTO.verde) {
      var v = rgb(t.verde); h = hsl(v)
      pon('tv', v); pon('tn', mezcla(v, NEGRO, .3)); pon('tm', mezcla(v, BLANCO, .14))
      pon('tf', deHsl(h[0], Math.min(.65, h[1] * 1.7), Math.min(.24, h[2] * 1.25 + .01))); pon('te', deHsl(h[0], Math.min(.6, h[1] * 1.6), h[2] * .9))
      pon('tl', deHsl(h[0], Math.min(.14, h[1] * .4), .36)); pon('ti', deHsl(h[0], Math.min(.3, h[1] * .7), .1))
    }
    if (t.gris !== DEFECTO.gris) {
      var g = rgb(t.gris)
      pon('tg', g); pon('tgd', mezcla(g, NEGRO, .05)); pon('tgl', mezcla(g, BLANCO, .4)); pon('th', mezcla(g, BLANCO, .35))
    }
    if (t.naranja !== DEFECTO.naranja || t.verde !== DEFECTO.verde) {
      var a = rgb(t.naranja), v2 = rgb(t.verde), claro = contraste(a, BLANCO)
      pon('ta', a); pon('tb', hasta(a, BLANCO, function (c) { return contraste(c, v2) >= 4.5 }))
      if (t.naranja !== DEFECTO.naranja) {
        pon('tad', hasta(mezcla(a, NEGRO, .1), NEGRO, function (c) { return contraste(c, BLANCO) >= 3 })); pon('tah', mezcla(a, BLANCO, .18))
        pon('tat', hasta(a, NEGRO, function (c) { return contraste(c, rgb(t.gris)) >= 4.8 })); pon('tap', mezcla(a, BLANCO, .87))
      }
      pon('ts', claro >= 4 ? BLANCO : o.ti.split(' ').map(Number))
    }
    return o
  }
  // Los verdes viejos que aún guarda la configuración siguen al color nuevo; los que se hayan cambiado a mano no se tocan
  function adaptar(colores, tema) {
    if (!colores || !tema || limpio(tema).verde === DEFECTO.verde) return colores
    var o = derivar(tema), v = o.tv.split(' ').map(Number), m = o.tm.split(' ').map(Number), M = {
      '#1b4332': v, '#214d3a': mezcla(v, BLANCO, .06), '#182c25': o.ti.split(' ').map(Number), '#2d6a4f': m, '#40916c': mezcla(m, BLANCO, .15), '#3a624c': mezcla(m, BLANCO, .1),
      '#577767': o.tl.split(' ').map(Number), '#74c69d': mezcla(m, BLANCO, .5), '#95d5b2': mezcla(m, BLANCO, .6), '#b7e4c7': mezcla(m, BLANCO, .72), '#b7d8c2': mezcla(m, BLANCO, .72), '#bfd3c5': mezcla(m, BLANCO, .75), '#d8f3dc': mezcla(m, BLANCO, .85),
      '#e7f0ea': mezcla(m, BLANCO, .9), '#eef4f0': mezcla(m, BLANCO, .94), '#f0f6f2': mezcla(m, BLANCO, .95) }, r = {}
    for (var k in colores) { var c = String(colores[k]).toLowerCase(); r[k] = M[c] ? hex(M[c]) : colores[k] }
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
