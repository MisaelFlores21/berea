// BEREA · web de descarga
// El botón ya apunta al instalador de la versión 1.0.1, así que funciona sin JavaScript.
// Acá se cambia por el de la versión más nueva publicada en GitHub.
(() => {
  const REPO = 'MisaelFlores21/berea'
  const ua = navigator.userAgent
  const esAndroid = /Android/i.test(ua)
  // En Android el botón de la barra baja el APK, así que no es un botón de Windows
  const botones = [...document.querySelectorAll('[data-descarga]')].filter((b) => !(esAndroid && b.classList.contains('barra-descargar')))
  const botonesAndroid = [...document.querySelectorAll('[data-descarga-android]')]
  const esWindows = /Windows/i.test(ua) && !/Windows Phone/i.test(ua)

  fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((rel) => {
      const exe = (rel.assets || []).find((a) => /\.exe$/i.test(a.name))
      if (!exe) return
      botones.forEach((b) => { b.href = exe.browser_download_url })
      const version = String(rel.tag_name || '').replace(/^v/, '')
      if (version) document.querySelectorAll('[data-version]').forEach((e) => { e.textContent = `Windows ${version}` })
      document.querySelectorAll('[data-peso]').forEach((e) => { e.textContent = `${Math.round(exe.size / 1e6)} MB` })
      document.querySelectorAll('[data-archivo]').forEach((e) => { e.textContent = exe.name })
    })
    .catch(() => { /* sin conexión con GitHub: queda el enlace a la 1.0.1 */ })

  // Android: la versión más nueva es la release «android-vX.Y.Z» más alta (nunca es la «latest», que es la de Windows)
  const num = (t) => t.replace('android-v', '').split('.').map(Number)
  const mayor = (a, b) => { const x = num(a), y = num(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false }
  fetch(`https://api.github.com/repos/${REPO}/releases?per_page=50`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((rels) => {
      let mejor = null
      for (const r of rels) {
        if (r.draft || r.prerelease || !/^android-v\d+\.\d+\.\d+$/.test(r.tag_name || '')) continue
        if (!(r.assets || []).some((a) => /\.apk$/i.test(a.name))) continue
        if (!mejor || mayor(r.tag_name, mejor.tag_name)) mejor = r
      }
      if (!mejor) return
      const apk = mejor.assets.find((a) => /\.apk$/i.test(a.name))
      botonesAndroid.forEach((b) => { b.href = apk.browser_download_url })
      document.querySelectorAll('[data-version-android]').forEach((e) => { e.textContent = `Android ${mejor.tag_name.replace('android-v', '')}` })
      document.querySelectorAll('[data-peso-android]').forEach((e) => { e.textContent = `${Math.round(apk.size / 1e6)} MB` })
      document.querySelectorAll('[data-archivo-android]').forEach((e) => { e.textContent = apk.name })
      if (esAndroid) document.querySelector('.barra-descargar')?.setAttribute('href', apk.browser_download_url)
    })
    .catch(() => { /* sin conexión con GitHub: queda el enlace a la android 1.0.1 */ })

  // En un celular Android, su botón va primero y relleno, y la barra descarga el APK
  if (esAndroid) {
    document.querySelectorAll('.botones').forEach((c) => { const a = c.querySelector('[data-sistema="android"]'); if (a) c.prepend(a) })
    const datosAndroid = document.querySelector('[data-version-android]')?.closest('.accion-datos')
    if (datosAndroid?.previousElementSibling?.classList.contains('accion-datos')) datosAndroid.after(datosAndroid.previousElementSibling)
    const barraBoton = document.querySelector('.barra-descargar')
    if (barraBoton) { barraBoton.removeAttribute('data-descarga'); barraBoton.href = botonesAndroid[0]?.href || barraBoton.href }
  }
  // iPhone, iPad y Mac: avisar en qué funciona
  if (!esWindows && !esAndroid) document.querySelector('[data-aviso-equipo]')?.removeAttribute('hidden')

  // Al descargar desde arriba: mostrar cómo instalarlo mientras baja
  const instalar = document.getElementById('instalar')
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ;[...botones, ...botonesAndroid].forEach((b) => b.addEventListener('click', () => {
    b.classList.add('bajando')
    setTimeout(() => b.classList.remove('bajando'), 1900)
    if (instalar.contains(b)) return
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
