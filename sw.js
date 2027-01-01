// Guarda la app completa para abrirla sin internet. Las salas siguen necesitando conexión.
const CACHE = 'loteria-mx-88a33760ff6a'
const FILES = ["./","assets/bowlby-one-extra-400-normal-Iwj3VdvT.woff2","assets/bowlby-one-latin-400-normal-U3zhXY4D.woff2","assets/figtree-latin-ext-wght-normal-Bvw4GXKz.woff2","assets/figtree-latin-wght-normal-BotCrtXF.woff2","assets/index-CktfAOsO.css","assets/index-x7LLuHm5.js","manifest.webmanifest","icon.svg","icon-192.png","icon-512.png"]
// Las grabaciones no cambian: se conservan entre versiones.
const VOICE = 'voz-loteria'

self.addEventListener('install', (e) => {
  // «reload» evita guardar una versión vieja de la caché del navegador.
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('loteria-mx-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})
self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  // La página se busca primero en internet; «no-cache» evita que el navegador entregue una versión vieja.
  if (request.mode === 'navigate') e.respondWith(fetch(request.url, { cache: 'no-cache' }).catch(() => caches.match('./')))
  else if (request.url.includes('/voz/')) e.respondWith(voice(request))
  else e.respondWith(caches.match(request).then((hit) => hit ?? fetch(request)))
})

async function voice(request) {
  const cache = await caches.open(VOICE)
  const hit = await cache.match(request)
  if (hit) return hit
  const response = await fetch(request)
  // Sin espacio en el teléfono igual debe sonar.
  if (response.status === 200) await cache.put(request, response.clone()).catch(() => {})
  return response
}
