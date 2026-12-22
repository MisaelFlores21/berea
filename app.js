// BEREA · web de descarga
// El botón ya apunta al instalador de la versión 1.0.1, así que funciona sin JavaScript.
// Acá se cambia por el de la versión más nueva publicada en GitHub.
(() => {
  const REPO = 'MisaelFlores21/berea'
  const botones = document.querySelectorAll('[data-descarga]')

  fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((rel) => {
      const exe = (rel.assets || []).find((a) => /\.exe$/i.test(a.name))
      if (!exe) return
      botones.forEach((b) => { b.href = exe.browser_download_url })
      const version = String(rel.tag_name || '').replace(/^v/, '')
      if (version) document.querySelectorAll('[data-version]').forEach((e) => { e.textContent = `Versión ${version}` })
      document.querySelectorAll('[data-peso]').forEach((e) => { e.textContent = `${Math.round(exe.size / 1e6)} MB` })
      document.querySelectorAll('[data-archivo]').forEach((e) => { e.textContent = exe.name })
    })
    .catch(() => { /* sin conexión con GitHub: queda el enlace a la 1.0.1 */ })

  // Celulares, tablets y Mac: avisar que BEREA es para Windows
  const ua = navigator.userAgent
  const esWindows = /Windows/i.test(ua) && !/Windows Phone/i.test(ua)
  if (!esWindows) document.querySelector('[data-aviso-equipo]')?.removeAttribute('hidden')

  // Al descargar desde arriba: mostrar cómo instalarlo mientras baja
  const instalar = document.getElementById('instalar')
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  botones.forEach((b) => b.addEventListener('click', () => {
    b.classList.add('bajando')
    setTimeout(() => b.classList.remove('bajando'), 1900)
    if (!esWindows || instalar.contains(b)) return
    setTimeout(() => {
      instalar.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' })
      instalar.classList.add('resaltado')
    }, quieto ? 0 : 700)
  }))

  // La barra muestra su botón cuando el grande ya no se ve
  const barra = document.querySelector('.barra')
  const accion = document.querySelector('.accion')
  if ('IntersectionObserver' in window && accion) {
    new IntersectionObserver(([e]) => barra.classList.toggle('con-borde', !e.isIntersecting), { rootMargin: '-72px 0px 0px 0px' }).observe(accion)
  }
})()
