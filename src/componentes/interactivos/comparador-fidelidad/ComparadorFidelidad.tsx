import { useState } from 'react';
import {
  calcularAvanceChecklist,
  CHECKLIST_PRUEBA_USUARIOS,
  ETAPAS_PROTOTIPO,
  obtenerEtapaPorId,
  type NivelFidelidad,
} from './logica';

export function ComparadorFidelidad() {
  const [etapa, setEtapa] = useState<NivelFidelidad>('boceto');
  const [marcados, setMarcados] = useState<Record<string, boolean>>({});

  const info = obtenerEtapaPorId(etapa);
  const avance = calcularAvanceChecklist(marcados);

  const alternarPaso = (id: string) => {
    setMarcados((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-label="Comparador de fidelidad de prototipos y guía de pruebas con usuarios"
      className="rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="mb-4 border-b border-borde pb-3">
        <h3 className="text-lg font-semibold text-texto">Del boceto a la alta fidelidad</h3>
        <p className="text-sm text-secundario">
          Cambia el nivel de fidelidad para comparar la misma pantalla de lección en tres etapas reales.
        </p>
      </div>

      {/* Selector de etapa */}
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Nivel de fidelidad">
        {ETAPAS_PROTOTIPO.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={etapa === item.id}
            onClick={() => setEtapa(item.id)}
            className={`min-h-toque rounded-control border px-3 text-xs font-semibold sm:text-sm ${
              etapa === item.id
                ? 'border-acento bg-seleccion text-acento'
                : 'border-borde bg-fondo text-secundario'
            }`}
          >
            {item.titulo}
          </button>
        ))}
      </div>

      {/* Galería comparativa + ficha */}
      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <div className="rounded-lg border border-borde bg-fondo p-4">
          {etapa === 'boceto' && (
            <div className="space-y-3 rounded-lg border-2 border-dashed border-borde bg-superficie p-4 font-mono text-xs text-secundario">
              <div className="flex justify-between border-b border-dashed border-borde pb-2">
                <span>[Logo]</span>
                <span>[≡ Menú]</span>
              </div>
              <div className="h-5 w-3/4 rounded-sm border border-dashed border-borde px-2 leading-5">
                Título de la lección
              </div>
              <div className="flex h-24 items-center justify-center border border-dashed border-borde">
                [X] Foto o diagrama
              </div>
              <div className="space-y-1.5">
                <div className="h-2.5 w-full bg-borde/50" />
                <div className="h-2.5 w-5/6 bg-borde/50" />
              </div>
              <div className="inline-block border-2 border-dashed border-borde px-3 py-1">
                [ Botón siguiente ]
              </div>
            </div>
          )}

          {etapa === 'wireframe' && (
            <div className="space-y-3 rounded-lg border border-borde bg-superficie p-4 text-xs text-secundario">
              <div className="flex items-center justify-between border-b border-borde pb-2 font-medium">
                <span>PlataformaParaMi</span>
                <span>Materias · Ruta · Noticias</span>
              </div>
              <div className="text-base font-semibold text-texto">La caché: por qué es rápida y pequeña</div>
              <div className="flex h-24 items-center justify-center rounded-control border border-borde bg-fondo">
                Simulador interactivo de caché (4 líneas)
              </div>
              <p className="text-secundario">
                Texto real de prueba para validar ancho de lectura y saltos en pantalla de 360 px.
              </p>
              <div className="flex items-center justify-between pt-1">
                <span className="font-mono">Avance: 45%</span>
                <span className="rounded-control border border-borde bg-fondo px-3 py-1.5 font-medium text-texto">
                  Siguiente lección
                </span>
              </div>
            </div>
          )}

          {etapa === 'alta-fidelidad' && (
            <div className="space-y-3 rounded-xl border border-borde bg-superficie p-4 text-xs">
              <div className="flex items-center justify-between border-b border-borde pb-2">
                <span className="font-bold text-texto">PlataformaParaMi</span>
                <span className="rounded-control bg-seleccion px-2 py-0.5 font-semibold text-acento">FP27</span>
              </div>
              <div className="text-base font-bold text-texto">La caché: por qué es rápida y pequeña</div>
              <div className="rounded-lg border border-acento bg-seleccion p-3 text-acento">
                <div className="font-semibold">Idea clave</div>
                <div className="mt-0.5 text-texto">La caché funciona porque los programas repiten y se mueven poco.</div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px] text-secundario">
                  <span>Progreso de lectura</span>
                  <span>45%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-fondo">
                  <div className="h-full w-[45%] rounded-full bg-acento" />
                </div>
              </div>
              <div className="flex justify-end pt-1">
                <span className="rounded-control bg-acento px-3 py-1.5 font-semibold text-white">
                  Continuar a Pipeline
                </span>
              </div>
            </div>
          )}
        </div>

        <article aria-live="polite" className="rounded-lg border border-borde bg-fondo p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-secundario">
            <span>Tiempo típico: <strong className="font-mono text-texto">{info.tiempoTipico}</strong></span>
            <span>Herramienta: <strong className="text-texto">{info.herramienta}</strong></span>
          </div>
          <p className="mt-2 font-medium text-texto">{info.objetivo}</p>
          <p className="mt-3 text-xs font-semibold text-acento">Qué se valida en esta etapa:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-texto">
            {info.queSeValida.map((punto) => (
              <li key={punto}>{punto}</li>
            ))}
          </ul>
          <p className="mt-3 rounded-control border border-borde bg-superficie px-3 py-2 text-xs text-secundario">
            <strong className="text-texto">Evita:</strong> {info.queEvitar}
          </p>
        </article>
      </div>

      {/* Checklist interactivo de pruebas con usuarios */}
      <div className="mt-5 rounded-lg border border-borde bg-fondo p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-texto">Guía práctica de pruebas con usuarios</h4>
          <span className="font-mono text-xs font-semibold text-acento" aria-live="polite">
            {avance.completados}/{avance.total} ({avance.porcentaje}%)
          </span>
        </div>
        <ul className="space-y-1.5">
          {CHECKLIST_PRUEBA_USUARIOS.map((paso) => (
            <li key={paso.id}>
              <label className="flex min-h-toque cursor-pointer items-start gap-2.5 rounded-control border border-borde bg-superficie px-3 py-2 text-xs text-texto">
                <input
                  type="checkbox"
                  checked={Boolean(marcados[paso.id])}
                  onChange={() => alternarPaso(paso.id)}
                  className="mt-0.5 h-4 w-4 accent-acento"
                />
                <span>
                  <strong className="font-mono text-acento">[{paso.fase}]</strong> {paso.texto}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
