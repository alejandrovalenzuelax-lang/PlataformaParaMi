if (window.parent !== window && window.origin === 'null') {
  window.addEventListener('message', recibirCodigo);
  // El documento padre se identifica en el receptor mediante la ventana de origen.
  window.parent.postMessage('vista-previa-lista', '*');
}

function recibirCodigo(evento) {
  if (evento.source !== window.parent) return;
  const datos = evento.data;
  if (!datos || typeof datos.html !== 'string' || typeof datos.css !== 'string' || typeof datos.js !== 'string') return;

  document.open();
  document.write(`<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><title>Vista previa del editor web</title></head><body>${datos.html}</body></html>`);
  document.close();

  const estilos = document.createElement('style');
  estilos.textContent = datos.css;
  document.head.append(estilos);

  window.addEventListener('error', (error) => {
    const mensaje = document.createElement('pre');
    mensaje.textContent = `Error JS: ${error.message}`;
    document.body.append(mensaje);
  });

  const script = document.createElement('script');
  script.textContent = datos.js;
  document.body.append(script);
}
