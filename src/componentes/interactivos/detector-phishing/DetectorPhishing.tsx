import { useMemo, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import { CASOS_CORREO, evaluarAnalisisCorreo } from './logica';

export function DetectorPhishing() {
  const reducirMovimiento = usarReducirMovimiento();
  const [indiceCaso, setIndiceCaso] = useState(0);
  const [marcados, setMarcados] = useState<string[]>([]);
  const [revisado, setRevisado] = useState(false);

  const caso = CASOS_CORREO[indiceCaso];
  const evaluacion = useMemo(() => evaluarAnalisisCorreo(caso, marcados), [caso, marcados]);

  const cambiarCaso = (nuevoIndice: number) => {
    setIndiceCaso(nuevoIndice);
    setMarcados([]);
    setRevisado(false);
  };

  const alternarElemento = (id: string) => {
    setMarcados((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setRevisado(false);
  };

  const transicion = reducirMovimiento ? '' : 'transition-opacity duration-150';

  return (
    <section
      className={`my-6 grid gap-4 rounded-control border border-borde bg-superficie p-5 ${transicion}`}
      aria-labelledby="titulo-detector-phishing"
    >
      <div>
        <h3 id="titulo-detector-phishing" className="text-lg font-semibold">
          Entrenador defensivo: detecta las señales de phishing
        </h3>
        <p className="mt-1 text-sm text-secundario">
          Correos 100 % ficticios. Marca las partes que muestran señales de alerta (o no marques ninguna si crees que el mensaje es legítimo) y luego comprueba tu análisis.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Seleccionar correo de práctica">
        {CASOS_CORREO.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={idx === indiceCaso}
            onClick={() => cambiarCaso(idx)}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 py-2 text-sm font-medium aria-pressed:border-acento aria-pressed:bg-seleccion aria-pressed:text-acento"
          >
            {c.titulo}
          </button>
        ))}
      </div>

      <div className="grid gap-2 rounded-control border border-borde bg-fondo p-4">
        {caso.elementos.map((el) => {
          const seleccionado = marcados.includes(el.id);
          return (
            <div key={el.id} className="grid gap-1">
              <button
                type="button"
                aria-pressed={seleccionado}
                onClick={() => alternarElemento(el.id)}
                className="w-full min-h-toque rounded-control border border-borde px-3 py-2 text-start text-sm hover:border-acento aria-pressed:border-acento aria-pressed:bg-seleccion"
              >
                <span className="font-semibold">{el.zona}:</span> {el.texto}
              </button>
              {revisado && (
                <p className="ps-3 text-xs text-secundario">
                  <strong>{el.esSenal ? 'Señal de alerta:' : 'Sin señal de alerta:'}</strong> {el.explicacion}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setRevisado(true)}
          className="min-h-toque rounded-control border border-acento bg-seleccion px-4 py-2 font-semibold text-acento"
        >
          Comprobar análisis
        </button>
        <button
          type="button"
          onClick={() => {
            setMarcados([]);
            setRevisado(false);
          }}
          className="min-h-toque rounded-control border border-borde px-4 py-2 text-sm"
        >
          Reiniciar marcas
        </button>
      </div>

      <p role="status" className="text-sm text-secundario">
        {revisado
          ? evaluacion.perfecto
            ? `Análisis perfecto. ${caso.resumen}`
            : `Identificaste ${evaluacion.aciertos} de ${evaluacion.totalSenales} señales reales (faltantes: ${evaluacion.faltantes}, falsos positivos: ${evaluacion.falsosPositivos}). ${caso.resumen}`
          : `Elementos marcados: ${marcados.length}. Pulsa «Comprobar análisis» para ver la retroalimentación.`}
      </p>
    </section>
  );
}
