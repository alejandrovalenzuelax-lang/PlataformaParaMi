import { useLayoutEffect, useRef, useState } from 'react';
import { prepararCodigoVistaPrevia } from '../../../lib/vista-previa';
import {
  ATRIBUTO_SANDBOX_SEGURO,
  EJEMPLOS_WEB,
} from './logica';

type PestanaCodigo = 'html' | 'css' | 'js';

export function EditorWeb() {
  const [ejemploId, setEjemploId] = useState(EJEMPLOS_WEB[0].id);
  const [html, setHtml] = useState(EJEMPLOS_WEB[0].html);
  const [css, setCss] = useState(EJEMPLOS_WEB[0].css);
  const [js, setJs] = useState(EJEMPLOS_WEB[0].js);
  const [pestana, setPestana] = useState<PestanaCodigo>('html');
  const [vistaActiva, setVistaActiva] = useState(false);
  const [version, setVersion] = useState(0);

  const cargarEjemplo = (id: string) => {
    const ej = EJEMPLOS_WEB.find((e) => e.id === id);
    if (!ej) return;
    setEjemploId(ej.id);
    setHtml(ej.html);
    setCss(ej.css);
    setJs(ej.js);
    setVersion((v) => v + 1);
  };

  const marco = useRef<HTMLIFrameElement>(null);
  useLayoutEffect(() => {
    const destino = marco.current?.contentWindow;
    if (!destino) return;

    let enviado = false;
    function enviarCodigo(evento: MessageEvent) {
      if (enviado || evento.source !== destino || evento.origin !== 'null' || evento.data !== 'vista-previa-lista') return;
      enviado = true;
      // El origen del iframe es opaco. Cada documento recibe el código una sola vez.
      destino?.postMessage(prepararCodigoVistaPrevia(html, css, js), '*');
    }

    window.addEventListener('message', enviarCodigo);
    return () => window.removeEventListener('message', enviarCodigo);
  }, [vistaActiva, version, html, css, js]);

  const valorActual = pestana === 'html' ? html : pestana === 'css' ? css : js;
  const cambiarActual = (valor: string) => {
    if (pestana === 'html') setHtml(valor);
    else if (pestana === 'css') setCss(valor);
    else setJs(valor);
    if (vistaActiva) setVersion((actual) => actual + 1);
  };

  return (
    <section
      aria-label="Editor HTML, CSS y JavaScript con vista previa aislada"
      className="rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-borde pb-3">
        <div>
          <h3 className="text-lg font-semibold text-texto">Editor web en vivo (sandbox)</h3>
          <p className="text-sm text-secundario">
            Edita HTML, CSS y JS. La vista previa corre en un <code>iframe</code> aislado sin acceso al sitio.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setVistaActiva(true);
              setVersion((v) => v + 1);
            }}
            className="btn btn-primario"
          >
            {vistaActiva ? 'Recargar vista' : 'Ejecutar vista previa'}
          </button>
          <button
            type="button"
            onClick={() => cargarEjemplo(ejemploId)}
            className="btn btn-secundario"
          >
            Reiniciar ejemplo
          </button>
        </div>
      </div>

      {/* Ejemplos */}
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Ejemplos iniciales">
        {EJEMPLOS_WEB.map((ej) => (
          <button
            key={ej.id}
            type="button"
            aria-pressed={ejemploId === ej.id}
            onClick={() => cargarEjemplo(ej.id)}
            className="chip"
          >
            {ej.nombre}
          </button>
        ))}
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        {/* Panel de código */}
        <div className="flex min-w-0 flex-col rounded-lg border border-borde bg-fondo">
          <div className="flex flex-wrap border-b border-borde" role="tablist" aria-label="Lenguaje a editar">
            {(
              [
                ['html', 'HTML'],
                ['css', 'CSS'],
                ['js', 'JavaScript'],
              ] as const
            ).map(([id, etiqueta]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={pestana === id}
                onClick={() => setPestana(id)}
                className={`min-h-toque flex-1 border-b-2 px-3 font-mono text-xs font-semibold ${
                  pestana === id
                    ? 'border-acento bg-superficie text-acento'
                    : 'border-transparent text-secundario'
                }`}
              >
                {etiqueta}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="editor-web-textarea">
            Código {pestana.toUpperCase()}
          </label>
          <textarea
            id="editor-web-textarea"
            value={valorActual}
            onChange={(e) => cambiarActual(e.target.value)}
            spellCheck={false}
            rows={11}
            className="w-full resize-y bg-transparent p-3 font-mono text-xs leading-relaxed text-texto focus:outline-none sm:text-sm"
          />
        </div>

        {/* Vista previa aislada en iframe sandbox sin allow-same-origin */}
        <div className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-borde bg-superficie">
          <div className="flex flex-wrap items-center justify-between gap-1 border-b border-borde bg-fondo px-3 py-2 text-xs text-secundario">
            <span className="font-semibold text-texto">Vista previa</span>
            <span className="break-all font-mono">sandbox=&quot;{ATRIBUTO_SANDBOX_SEGURO}&quot;</span>
          </div>
          {vistaActiva ? (
            <iframe
              key={version}
              title="Vista previa del editor web"
              sandbox={ATRIBUTO_SANDBOX_SEGURO}
              referrerPolicy="no-referrer"
              ref={marco}
              src="/vista-previa.html"
              className="min-h-[240px] w-full flex-1 bg-white"
            />
          ) : (
            <div className="flex min-h-[240px] flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="max-w-xs text-sm text-secundario">
                La vista previa aislada se carga al tocar el botón para ahorrar recursos y respetar la política CSP.
              </p>
              <button
                type="button"
                onClick={() => {
                  setVistaActiva(true);
                  setVersion((v) => v + 1);
                }}
                className="btn btn-primario"
              >
                Ejecutar vista previa
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
