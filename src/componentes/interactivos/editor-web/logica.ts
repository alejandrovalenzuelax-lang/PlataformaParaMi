export interface EjemploWeb {
  id: string;
  nombre: string;
  html: string;
  css: string;
  js: string;
}

export const ATRIBUTO_SANDBOX_SEGURO = 'allow-scripts' as const;
export const TAMANO_MAXIMO_CODIGO = 20_000;

export const EJEMPLOS_WEB: EjemploWeb[] = [
  {
    id: 'tarjeta',
    nombre: 'Tarjeta semántica',
    html: `<article class="tarjeta">
  <h2>Semántica HTML</h2>
  <p>Usa etiquetas con significado real: article, header, main y nav.</p>
  <button id="btn">Saludar</button>
  <p id="salida"></p>
</article>`,
    css: `body { font-family: system-ui, sans-serif; padding: 16px; color: #141923; }
.tarjeta { border: 1px solid #cbd3df; border-radius: 10px; padding: 16px; max-width: 320px; }
button { background: #1652c9; color: #fff; border: 0; border-radius: 6px; padding: 8px 14px; cursor: pointer; }`,
    js: `document.getElementById('btn')?.addEventListener('click', () => {
  const out = document.getElementById('salida');
  if (out) out.textContent = 'Evento ejecutado dentro del sandbox.';
});`,
  },
  {
    id: 'flexbox',
    nombre: 'Cuadrícula Flexbox',
    html: `<div class="fila">
  <div class="caja">1</div>
  <div class="caja">2</div>
  <div class="caja">3</div>
</div>`,
    css: `body { font-family: system-ui, sans-serif; padding: 16px; }
.fila { display: flex; gap: 12px; flex-wrap: wrap; }
.caja { flex: 1 1 80px; background: #e6eefc; color: #1652c9; border: 1px solid #1652c9; border-radius: 8px; padding: 20px; text-align: center; font-weight: 700; }`,
    js: `// Prueba cambiar gap o flex-direction en la pestaña CSS`,
  },
  {
    id: 'contador',
    nombre: 'Contador en JS',
    html: `<main>
  <p>Clics: <strong id="cuenta">0</strong></p>
  <button id="sumar">+1</button>
  <button id="cero">Reiniciar</button>
</main>`,
    css: `body { font-family: system-ui, sans-serif; padding: 16px; color: #141923; }
button { margin-right: 8px; padding: 8px 14px; border-radius: 6px; border: 1px solid #6d7a8f; background: #fff; cursor: pointer; }`,
    js: `let n = 0;
const cuenta = document.getElementById('cuenta');
document.getElementById('sumar')?.addEventListener('click', () => { n++; if (cuenta) cuenta.textContent = String(n); });
document.getElementById('cero')?.addEventListener('click', () => { n = 0; if (cuenta) cuenta.textContent = '0'; });`,
  },
];

function recortar(texto: string): string {
  return texto.slice(0, TAMANO_MAXIMO_CODIGO);
}

/**
 * Construye un documento HTML aislado para `iframe[srcDoc]` con CSP interna
 * estricta (`default-src 'none'`) y escape de etiquetas de cierre.
 */
export function construirDocumentoSeguro(html: string, css: string, js: string): string {
  const cssSeguro = recortar(css).replace(/<\/style/gi, '<\\/style');
  const jsSeguro = recortar(js).replace(/<\/script/gi, '<\\/script');
  const htmlSeguro = recortar(html);

  return `<!doctype html>
<html lang="es-MX">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:;" />
  <style>${cssSeguro}</style>
</head>
<body>
${htmlSeguro}
<script>
try {
${jsSeguro}
} catch (err) {
  const pre = document.createElement('pre');
  pre.style.color = '#b91c1c';
  pre.textContent = 'Error JS: ' + (err && err.message ? err.message : String(err));
  document.body.appendChild(pre);
}
</script>
</body>
</html>`;
}
