import { useEffect, useRef, useState } from 'react';
import { calcularDimensionesCaja, type ModoBoxSizing } from './logica';

export function ModeloCajas() {
  const [anchoDeclarado, setAnchoDeclarado] = useState(200);
  const [padding, setPadding] = useState(16);
  const [borde, setBorde] = useState(4);
  const [margen, setMargen] = useState(16);
  const [boxSizing, setBoxSizing] = useState<ModoBoxSizing>('border-box');

  const vistaRef = useRef<HTMLDivElement>(null);

  const dim = calcularDimensionesCaja({
    anchoDeclarado,
    padding,
    borde,
    margen,
    boxSizing,
  });

  useEffect(() => {
    const el = vistaRef.current;
    if (!el) return;
    el.style.setProperty('--caja-margen', `${margen}px`);
    el.style.setProperty('--caja-ancho', `${dim.anchoVisible}px`);
    el.style.setProperty('--caja-borde', `${borde}px`);
    el.style.setProperty('--caja-padding', `${padding}px`);
  }, [margen, dim.anchoVisible, borde, padding]);

  return (
    <section
      aria-label="Explorador del modelo de cajas CSS"
      className="rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-borde pb-3">
        <div>
          <h3 className="text-lg font-semibold text-texto">Explorador del modelo de cajas CSS</h3>
          <p className="text-sm text-secundario">
            Compara <code>content-box</code> contra <code>border-box</code> al cambiar relleno, borde y margen.
          </p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Modo de box-sizing">
          {(['border-box', 'content-box'] as const).map((modo) => (
            <button
              key={modo}
              type="button"
              aria-pressed={boxSizing === modo}
              onClick={() => setBoxSizing(modo)}
              className={`min-h-toque rounded-control border px-3 font-mono text-xs font-semibold ${
                boxSizing === modo
                  ? 'border-acento bg-seleccion text-acento'
                  : 'border-borde bg-fondo text-secundario'
              }`}
            >
              {modo}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr] lg:items-center">
        {/* Visualización concéntrica sin atributo style en el marcado */}
        <div
          ref={vistaRef}
          className="flex min-h-[240px] items-center justify-center overflow-x-auto rounded-lg border border-borde bg-fondo p-4"
        >
          <div className="rounded-control border border-dashed border-borde bg-superficie p-[var(--caja-margen)] text-center font-mono text-xs">
            <div className="mb-1 text-[10px] font-semibold text-secundario">
              margin ({margen}px)
            </div>
            <div className="mx-auto box-border w-[var(--caja-ancho)] rounded-control border-[length:var(--caja-borde)] border-solid border-texto bg-seleccion p-[var(--caja-padding)]">
              <div className="rounded-sm bg-superficie px-2 py-3 text-texto">
                <div className="font-semibold">Contenido</div>
                <div className="text-[11px] text-secundario">{dim.anchoContenido}px</div>
              </div>
            </div>
          </div>
        </div>

        {/* Deslizadores y cálculo */}
        <div className="space-y-3">
          <div className="space-y-2.5 rounded-lg border border-borde bg-fondo p-3 text-xs">
            {(
              [
                ['width declarado', anchoDeclarado, setAnchoDeclarado, 120, 280],
                ['padding (por lado)', padding, setPadding, 0, 36],
                ['border (por lado)', borde, setBorde, 0, 14],
                ['margin (por lado)', margen, setMargen, 0, 32],
              ] as const
            ).map(([etiqueta, val, setter, min, max]) => (
              <label key={etiqueta} className="block text-secundario">
                <div className="flex justify-between">
                  <span>{etiqueta}</span>
                  <strong className="font-mono text-texto">{val}px</strong>
                </div>
                <input
                  type="range"
                  min={min}
                  max={max}
                  value={val}
                  onChange={(e) => setter(Number(e.target.value))}
                  className="mt-1 w-full accent-acento"
                />
              </label>
            ))}
          </div>

          <dl aria-live="polite" className="rounded-lg border border-borde bg-fondo p-3 font-mono text-xs">
            <div className="flex justify-between">
              <dt className="font-sans text-secundario">Ancho del contenido:</dt>
              <dd className="font-semibold text-texto">{dim.anchoContenido} px</dd>
            </div>
            <div className="mt-1 flex justify-between">
              <dt className="font-sans text-secundario">Ancho visible (caja):</dt>
              <dd className="font-semibold text-acento">{dim.anchoVisible} px</dd>
            </div>
            <div className="mt-1 flex justify-between">
              <dt className="font-sans text-secundario">Espacio total c/margen:</dt>
              <dd className="font-semibold text-texto">{dim.anchoTotalConMargen} px</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
