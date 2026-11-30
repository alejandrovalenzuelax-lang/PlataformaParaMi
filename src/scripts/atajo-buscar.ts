document.addEventListener('keydown', (evento) => {
  if (evento.key !== '/' || evento.defaultPrevented || evento.repeat
    || evento.altKey || evento.ctrlKey || evento.metaKey || evento.isComposing) return;

  const destino = evento.composedPath()[0];
  if (destino instanceof HTMLElement && (destino.isContentEditable || destino.closest('input, textarea, select, [role="textbox"]'))) return;

  evento.preventDefault();
  const campo = document.querySelector<HTMLInputElement>('[data-campo-busqueda]');
  if (campo) campo.focus();
  else window.location.assign('/buscar/?atajo=1');
});
