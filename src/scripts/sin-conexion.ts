const manifiesto = document.createElement('link');
manifiesto.rel = 'manifest';
manifiesto.href = '/app.webmanifest';
document.head.append(manifiesto);

const icono = document.createElement('link');
icono.rel = 'apple-touch-icon';
icono.href = '/iconos/pwa-192.png';
document.head.append(icono);

const destino = document.querySelector('main');
if (destino && !document.querySelector('h1')?.textContent?.includes('Sin conexión')) {
  const aviso = document.createElement('p');
  aviso.setAttribute('role', 'status');
  aviso.className = 'mb-4 rounded-control bg-seleccion p-3 font-medium text-acento';

  const actualizar = () => {
    aviso.hidden = navigator.onLine;
    aviso.textContent = navigator.onLine ? '' : 'Sin conexión';
  };

  destino.prepend(aviso);
  window.addEventListener('online', actualizar);
  window.addEventListener('offline', actualizar);
  actualizar();
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  void registrar().catch(() => {
    // El contenido sigue disponible con conexión si el navegador rechaza el service worker.
  });
}

async function registrar() {
  await navigator.serviceWorker.register('/servicio.js');
  const { active } = await navigator.serviceWorker.ready;
  if (!active || !navigator.onLine) return;

  const urls = new Set<string>();
  function agregar(enlace: string) {
    if (!enlace) return;
    const url = new URL(enlace, location.href);
    if (url.origin === location.origin) urls.add(url.pathname + url.search);
  }

  if (document.querySelector('[data-lectura]')) agregar(location.pathname);
  for (const elemento of document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"], link[rel="modulepreload"]')) agregar(elemento.href);
  for (const elemento of document.querySelectorAll<HTMLScriptElement>('script[src]')) agregar(elemento.src);
  for (const elemento of document.querySelectorAll<HTMLImageElement>('img')) agregar(elemento.currentSrc || elemento.src);
  for (const elemento of document.querySelectorAll<HTMLImageElement | HTMLSourceElement>('img[srcset], picture source[srcset]')) {
    for (const variante of elemento.srcset.split(',')) agregar(variante.trim().split(/\s+/)[0]);
  }

  active.postMessage({ type: 'CACHE_URLS', payload: { urlsToCache: [...urls] } });
}
